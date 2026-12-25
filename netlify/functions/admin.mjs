// Shop side: everything except login needs a signed session cookie.
import { createHmac, createHash, timingSafeEqual } from "node:crypto";
import { S, env, json, text, indiaDay, addSale, addPasted, razorOn, razorpay, listOrders, history, ordersMark, forget, changeOrder, setPaid, tooMany, KEY } from "../lib/core.mjs";

const safe = ({ token, ...o }) => o, HOURS = 12, same = (a, b) => timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());
// Changing the password signs everyone out, because the session key is made from it
const sign = (exp) => createHmac("sha256", "peda-session:" + env("ADMIN_PASSWORD")).update(String(exp)).digest("hex");
const cookie = (value, age) => ({ "set-cookie": `peda_admin=${value}; Path=/api/admin; HttpOnly; Secure; SameSite=Strict; Max-Age=${age}` });
const signedIn = (req) => { const m = (req.headers.get("cookie") || "").match(/(?:^|; )peda_admin=(\d+)\.([0-9a-f]{64})/); return !!m && +m[1] > Date.now() && same(m[2], sign(m[1])); };
const STEPS = { new: ["accepted", "cancelled"], accepted: ["ready", "cancelled"], ready: ["done", "cancelled"], done: [], cancelled: ["new"] };

// Saves a sale made at the shop, or a website order pasted from WhatsApp. The price always comes from config.js.
const sale = async (b) => {
  const kg = b.mode === "kg", n = b.n, z = b.zone === 0 ? null : S.delivery[b.zone - 1], name = text(b.name, 60), phone = text(b.phone, 10), addr = text(b.addr, 160), ref = text(b.ref, 12), paid = b.paid || "";
  if (!["kg", "pc"].includes(b.mode) || !Number.isInteger(n) || n < 1 || n > (kg ? S.maxKg * 1000 : S.maxPieces) || z === undefined || !["", "upi", "cash", "card"].includes(paid) || (phone && !/^[6-9]\d{9}$/.test(phone)) || (z && !addr) || ((!paid || z || ref) && (!name || !phone)) || !/^[0-9a-f-]{36}$/.test(b.id) || (ref && !/^DP\d{4}-\d{4}$/.test(ref))) return json(400, { error: "invalid" });
  let date = indiaDay();
  if (ref) { // the number holds the day and month; pick the year that puts it nearest to today
    const y = +date.slice(0, 4), md = `-${ref.slice(2, 4)}-${ref.slice(4, 6)}`, far = (d) => Math.abs(Date.parse(d) - Date.parse(date));
    date = [y, y + 1, y - 1].map((x) => x + md).filter((d) => !isNaN(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d).sort((p, q) => far(p) - far(q))[0]; if (!date) return json(400, { error: "invalid" });
  }
  const peda = kg ? Math.round(n * S.pricePerKg / 1000) : n * S.pricePerPiece, fee = z ? z.charge : 0, now = Math.floor(Date.now() / 1000);
  const o = { mode: b.mode, n, peda, fee, km: z ? z.km : 0, total: peda + fee, name, phone, addr: z ? addr : "", date, lang: b.lang === "en" ? "en" : "hi", pay: paid || "cash", paid: paid ? { method: paid, at: now } : null, token: "", status: z || ref ? "accepted" : "done", source: ref ? "web" : "shop", created: now };
  if (!ref) return json(200, { order: safe(await addSale(o, b.id)), already: false });
  const r = await addPasted(o, ref); return json(200, { order: safe(r.o), already: r.already });
};
// Finds payments that went through although the customer closed the page before the bill appeared
const catchUp = async (list) => {
  if (!razorOn()) return list;
  const open = list.filter((o) => o.razorpay && !o.paid && o.created > Date.now() / 1000 - 4 * 86400).sort((a, b) => b.created - a.created).slice(0, 15);
  await Promise.all(open.map(async (o) => {
    try {
      const p = (await razorpay(`/orders/${o.razorpay}/payments`)).items.find((x) => x.status === "captured" && x.amount === o.total * 100);
      if (p) Object.assign(o, await setPaid(o.key, { method: p.method, id: p.id, at: p.created_at }));
    } catch (e) { console.error(e.message); }
  }));
  return list;
};
export default async (req, context) => {
  if (env("ADMIN_PASSWORD").length < 12) return json(503, { error: "off" });
  const what = new URL(req.url).pathname.split("/").pop();
  try {
    if (what === "orders" && req.method === "GET") return signedIn(req) ? json(200, { today: indiaDay(), orders: (await catchUp(await listOrders(indiaDay(-30)))).map(safe) }) : json(401, { error: "login" });
    if (what === "check" && req.method === "GET") return signedIn(req) ? json(200, { mark: indiaDay() + await ordersMark(indiaDay(-30)) }) : json(401, { error: "login" });
    if (what === "report" && req.method === "GET") {
      if (!signedIn(req)) return json(401, { error: "login" });
      const from = new URL(req.url).searchParams.get("from") || ""; if (!/^20\d\d-\d\d-\d\d$/.test(from)) return json(400, { error: "invalid" });
      return json(200, { today: indiaDay(), rows: await history(from) });
    }
    if (req.method !== "POST") return json(405, { error: "method" });
    if (req.headers.get("origin") !== new URL(req.url).origin) return json(403, { error: "origin" });
    if (what === "logout") return json(200, {}, cookie("", 0));
    const b = await req.json().catch(() => null); if (!b || typeof b !== "object") return json(400, { error: "invalid" });
    if (what === "login") {
      if (await tooMany("login", context?.ip, 8, 15, false)) return json(429, { error: "slow" });
      if (typeof b.password !== "string" || !same(b.password, env("ADMIN_PASSWORD"))) { await tooMany("login", context?.ip, 8, 15); return json(401, { error: "password" }); }
      const exp = Date.now() + HOURS * 36e5; return json(200, {}, cookie(exp + "." + sign(exp), HOURS * 3600));
    }
    if (!signedIn(req)) return json(401, { error: "login" });
    if (what === "forget") { if (!/^[6-9]\d{9}$/.test(b.phone)) return json(400, { error: "invalid" }); const r = await forget(b.phone); return json(r.missing ? 404 : r.busy ? 409 : 200, r); }
    if (what === "sale") return await sale(b);
    if (what !== "update" || !KEY.test(b.key)) return json(400, { error: "invalid" });
    let ok = true;
    const o = await changeOrder(b.key, (x) => {
      ok = true;
      if (b.received === "cash" || b.received === "upi") { if (x.paid || x.status === "cancelled") { ok = false; return null; } return { ...x, paid: { method: b.received, at: Math.floor(Date.now() / 1000) } }; }
      if (b.received === "none") { if (x.paid || !x.claim) { ok = false; return null; } return { ...x, claim: null, denied: true }; }
      // A shop sale typed by mistake can be taken out, and put back as it was
      if (x.source === "shop" && b.status === "cancelled" && x.status === "done") return { ...x, status: "cancelled" };
      if (x.source === "shop" && b.status === "new" && x.status === "cancelled") return { ...x, status: x.km ? "accepted" : "done" };
      if (!STEPS[x.status].includes(b.status)) { ok = false; return null; }
      return { ...x, status: b.status };
    });
    return !o ? json(404, { error: "missing" }) : json(ok ? 200 : 409, { order: safe(o) });
  } catch (e) { console.error(e.message); return json(502, { error: "failed" }); }
};
export const config = { path: ["/api/admin/login", "/api/admin/logout", "/api/admin/orders", "/api/admin/report", "/api/admin/check", "/api/admin/sale", "/api/admin/forget", "/api/admin/update"] };
