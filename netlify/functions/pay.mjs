// Customer side. /api/pay/start saves an order (and opens a Razorpay payment if they pay online).
// /api/pay/claim: the customer says they paid by UPI. Only the shop can mark it as received, on the admin page.
// /api/pay/status: the customer's own bill, opened with the secret token made for that order.
// /api/pay/bill returns the bill once a Razorpay payment is confirmed (only used if payment.online is on). Prices always come from the shop's saved settings, never from the browser.
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { shop, basket, env, json, text, indiaDay, razorOn, razorpay, addOrder, getOrder, changeOrder, setPaid, tooMany, isPicture, saveProof, RULES, foreign, KEY } from "../lib/core.mjs";
import { link } from "../lib/accounts.mjs";
import { pushKey, goodEndpoint } from "../lib/push.mjs";

export const view = (o) => ({ ref: o.ref, mode: o.mode, n: o.n, items: o.items, peda: o.peda, fee: o.fee, km: o.km, name: o.name, phone: o.phone, addr: o.addr, at: o.at || null, date: o.date, total: o.total, pay: o.pay, paid: o.paid, claim: o.claim || null, denied: !!o.denied, cancelled: o.status === "cancelled", stage: o.status, bell: !!o.push?.length, created: o.created });
const mine = (o, token) => { const a = Buffer.from(o?.token || ""), b = Buffer.from(token); return a.length === 48 && a.length === b.length && timingSafeEqual(a, b); };
const start = async (b, ip, req) => {
  const S = await shop();
  const z = b.zone === 0 ? null : Number.isInteger(b.zone) ? S.delivery[b.zone - 1] : undefined, online = b.pay === "online";
  const name = text(b.name, 60), phone = text(b.phone, 10), addr = text(b.addr, 160), date = text(b.date, 10);
  // Landmark and PIN code join the address, so every bill and screen shows them. The map location is kept only with this order.
  const near = z ? text(b.near, 80) : "", pin = z ? text(b.pin, 6) : "", p = z && b.at && typeof b.at === "object" ? b.at : null, at = p && { lat: p.lat, lng: p.lng, acc: p.acc };
  if ((z && !(RULES.ok("near", near) && RULES.ok("pin", pin))) || (at && !(Number.isFinite(at.lat) && at.lat > 6 && at.lat < 38 && Number.isFinite(at.lng) && at.lng > 68 && at.lng < 98 && Number.isInteger(at.acc) && at.acc >= 0 && at.acc < 1e5))) return json(400, { error: "invalid" });
  const full = z ? [addr, b.lang === "en" ? `Near: ${near}` : `पास में: ${near}`, `PIN ${pin}`].join(", ") : "";
  const realDate = /^\d{4}-\d\d-\d\d$/.test(date) && !isNaN(Date.parse(date)) && new Date(date).toISOString().slice(0, 10) === date;
  if (!["online", "upi", "card", "cash"].includes(b.pay) || z === undefined || !RULES.ok("name", name) || !RULES.ok("phone", phone) || (z && !RULES.ok("addr", addr)) || !realDate || date < indiaDay() || date > indiaDay(366)) return json(400, { error: "invalid" });
  if (!S.open) return json(409, { error: "closed" });
  if (online && !razorOn()) return json(503, { error: "off" });
  const { error, items, goods: peda, mode, n } = basket(S, b); if (error) return json(error === "stock" ? 409 : 400, { error });
  const fee = z ? z.charge : 0;
  // The customer saw an older price: show them the new one before saving anything
  if (b.total !== undefined && b.total !== peda + fee) return json(409, { error: "price" });
  if (await tooMany("order", ip, 15, 60)) return json(429, { error: "slow" });
  const o = await addOrder({ mode, n, items, peda, fee, km: z ? z.km : 0, total: peda + fee, name, phone, addr: full, at: at || null, date, lang: b.lang === "en" ? "en" : "hi", pay: b.pay, paid: null, token: randomBytes(24).toString("hex"), status: "new", created: Math.floor(Date.now() / 1000) });
  await link(req, o, { zone: b.zone, ...(z ? { addr, near, pin } : {}) }).catch((e) => console.error(e.message)); // the order counts even if this fails
  if (!online) return json(200, { status: "placed", bill: view(o), key: o.key, token: o.token });
  const r = await razorpay("/orders", { amount: o.total * 100, currency: "INR", receipt: o.ref, notes: { key: o.key, name, phone } });
  await changeOrder(o.key, (x) => ({ ...x, razorpay: r.id }));
  return json(200, { status: "pay", key: env("RAZORPAY_KEY_ID"), order: r.id, amount: r.amount, ref: o.ref });
};
const own = async (b, claim, ip) => {
  const key = text(b.key, 40), token = text(b.token, 48), utr = text(b.utr, 20);
  if (!KEY.test(key) || (claim && !RULES.ok("utr", utr)) || (claim && b.proof && !isPicture(b.proof))) return json(400, { error: "invalid" });
  let o = await getOrder(key); if (!mine(o, token)) return json(404, { error: "missing" });
  if (claim) {
    if (await tooMany("claim", ip, 30, 60)) return json(429, { error: "slow" });
    const shot = b.proof && !o.paid && o.status !== "cancelled" ? await saveProof(key, b.proof) : "";
    o = await changeOrder(key, (x) => x.paid || x.status === "cancelled" ? null : { ...x, pay: "upi", denied: false, claim: { utr, shot: shot || x.claim?.shot || "", at: Math.floor(Date.now() / 1000) } });
  }
  return json(200, { bill: view(o) });
};
// The customer asks to be told when the order is ready. Without an address it only gives the key the browser needs.
const notify = async (b, ip) => {
  const key = text(b.key, 40), token = text(b.token, 48); if (!KEY.test(key) || (b.endpoint !== undefined && !goodEndpoint(b.endpoint))) return json(400, { error: "invalid" });
  if (!mine(await getOrder(key), token)) return json(404, { error: "missing" });
  if (b.off !== true && b.endpoint === undefined) return json(200, { pub: await pushKey() });
  if (await tooMany("bell", ip, 40, 60)) return json(429, { error: "slow" });
  const o = await changeOrder(key, (x) => b.off === true ? { ...x, push: [] } : ["new", "accepted"].includes(x.status) ? { ...x, push: [...new Set([b.endpoint, ...(x.push || [])])].slice(0, 3) } : null);
  return json(200, { bill: view(o) });
};
const bill = async (b) => {
  const order = text(b.razorpay_order_id, 40), payment = text(b.razorpay_payment_id, 40), given = Buffer.from(text(b.razorpay_signature, 128));
  const right = Buffer.from(createHmac("sha256", env("RAZORPAY_KEY_SECRET")).update(order + "|" + payment).digest("hex"));
  if (!/^order_\w+$/.test(order) || !/^pay_\w+$/.test(payment) || given.length !== right.length || !timingSafeEqual(given, right)) return json(400, { error: "invalid" });
  const [r, p] = await Promise.all([razorpay("/orders/" + order), razorpay("/payments/" + payment)]);
  if (p.order_id !== order || p.amount !== r.amount || p.currency !== "INR" || !KEY.test(r.notes?.key)) return json(400, { error: "invalid" });
  if (p.status !== "captured") return json(202, { status: "waiting" });
  const o = await setPaid(r.notes.key, { method: p.method, id: payment, at: p.created_at });
  return o ? json(200, { status: "paid", bill: view(o) }) : json(404, { error: "missing" });
};
export default async (req, context) => {
  if (req.method !== "POST") return json(405, { error: "method" });
  if (foreign(req)) return json(403, { error: "origin" });
  const path = new URL(req.url).pathname;
  if (path.endsWith("/bill") && !razorOn()) return json(503, { error: "off" });
  let body; try { body = await req.json(); } catch { return json(400, { error: "invalid" }); }
  if (!body || typeof body !== "object") return json(400, { error: "invalid" });
  try { return await (path.endsWith("/start") ? start(body, context?.ip, req) : path.endsWith("/bill") ? bill(body) : path.endsWith("/notify") ? notify(body, context?.ip) : own(body, path.endsWith("/claim"), context?.ip)); }
  catch (e) { console.error(e.message); return json(502, { error: "failed" }); }
};
export const config = { path: ["/api/pay/start", "/api/pay/bill", "/api/pay/claim", "/api/pay/status", "/api/pay/notify"] };
