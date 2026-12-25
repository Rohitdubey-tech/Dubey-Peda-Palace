// Shop side: everything except login needs a signed session cookie.
import { createHmac, createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { shop, saveShop, basket, savePhoto, getProof, dropProof, PHOTO, listEnquiries, changeEnquiry, dropEnquiry, ENQ, getOrder, env, json, text, indiaDay, addSale, addPasted, razorOn, razorpay, listOrders, history, ordersMark, forget, changeOrder, setPaid, tooMany, giveBack, endSession, isEnded, KEY } from "../lib/core.mjs";
import { makeCode, removeByPhone } from "../lib/accounts.mjs";
import { pushAll } from "../lib/push.mjs";

const safe = ({ token, push, ...o }) => o, HOURS = 12, same = (a, b) => timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());
// Changing the password signs everyone out, because the session key is made from it
const sign = (exp) => createHmac("sha256", "peda-session:" + env("ADMIN_PASSWORD")).update(String(exp)).digest("hex");
const cookie = (value, age) => ({ "set-cookie": `peda_admin=${value}; Path=/api/admin; HttpOnly; Secure; SameSite=Strict; Max-Age=${age}` });
// Each login has its own number, so logging out ends that login on the server too. Gives back the number, or "".
const session = async (req) => { const m = (req.headers.get("cookie") || "").match(/(?:^|; )peda_admin=(\d{13}\.([0-9a-f]{32}))\.([0-9a-f]{64})(?:;|$)/); return m && +m[1].slice(0, 13) > Date.now() && same(m[3], sign(m[1])) && !(await isEnded(m[2])) ? m[2] : ""; };
const STEPS = { new: ["accepted", "cancelled"], accepted: ["ready", "cancelled"], ready: ["done", "cancelled"], done: [], cancelled: ["new"] };

const words = (v, max) => typeof v === "string" ? v.replace(/\r/g, "").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, max) : "";
const both = (v, max) => ({ hi: words(v?.hi, max), en: words(v?.en, max) });
const whole = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi, rising = (l, lo, hi, max) => Array.isArray(l) && l.length > 0 && l.length <= max && l.every((n, i) => whole(n, lo, hi) && (!i || n > l[i - 1])), mobile = (p) => typeof p === "string" && /^[6-9]\d{9}$/.test(p);
// Checks each settings form. Returns null if something is not right. UPI details are not here on purpose: they can only be changed in config.js.
const PARTS = {
  open: (b) => typeof b.open === "boolean" ? { open: b.open } : null,
  // Adds a product (no id) or changes one
  product: (b, s) => {
    const at = b.id ? s.products.findIndex((p) => p.id === b.id) : s.products.length, name = both(b.name, 60); if (at < 0 || at >= 40) return null;
    if (!name.hi || !name.en || !whole(b.kg, 0, 20000) || !whole(b.pc, 0, 5000) || !(b.kg || b.pc) || typeof b.out !== "boolean" || typeof b.hidden !== "boolean" || !(b.photo === "" || PHOTO.test(b.photo))) return null;
    if (b.kg ? !rising(b.sizes, s.minGrams, s.maxKg * 1000, 8) : false) return null;
    const sizes = b.kg ? b.sizes : [], outSizes = Array.isArray(b.outSizes) ? sizes.filter((g) => b.outSizes.includes(g)) : [];
    const p = { id: b.id || randomBytes(5).toString("hex"), name, kg: b.kg, pc: b.pc, sizes, outSizes, out: b.out, hidden: b.hidden, photo: b.photo, text: both(b.text, 800), ingredients: both(b.ingredients, 600), storage: both(b.storage, 600) };
    const products = [...s.products]; products[at] = p; return products.some((x) => !x.hidden) ? { products } : null;
  },
  stock: (b, s) => s.products.some((p) => p.id === b.id) && typeof b.out === "boolean" ? { products: s.products.map((p) => p.id === b.id ? { ...p, out: b.out } : p) } : null,
  remove: (b, s) => { const products = s.products.filter((p) => p.id !== b.id); return products.length < s.products.length && products.some((p) => !p.hidden) ? { products } : null; },
  delivery: (b, s) => {
    const d = b.delivery, h = both(b.hours, 80);
    if (!Array.isArray(d) || d.length > 5 || !d.every((z, i) => whole(z?.km, 1, 200) && whole(z?.charge, 0, 5000) && (!i || z.km > d[i - 1].km)) || !h.hi || !h.en || !whole(b.maxKg, 1, 2000) || !whole(b.maxPieces, 1, 50000) || b.maxKg * 1000 < Math.max(0, ...s.products.flatMap((p) => p.sizes)) || b.maxPieces < s.pieceSizes.at(-1)) return null;
    return { delivery: d.map((z) => ({ km: z.km, charge: z.charge })), hours: h, maxKg: b.maxKg, maxPieces: b.maxPieces };
  },
  contact: (b) => { const p = both(b.place, 200); return mobile(b.whatsapp) && Array.isArray(b.phones) && b.phones.length > 0 && b.phones.length <= 4 && b.phones.every(mobile) && p.hi && p.en && /^(\d{14})?$/.test(b.fssai) ? { whatsapp: "91" + b.whatsapp, phones: [...new Set(b.phones)], place: p, fssai: b.fssai } : null; },
  content: (b) => {
    const max = { notice: 120, heroLine: 80, heroText: 240, about: 2500 }, c = {};
    for (const k in max) if (b[k] !== undefined) { c[k] = both(b[k], max[k]); if (["heroLine", "heroText", "about"].includes(k) && !(c[k].hi && c[k].en)) return null; }
    if (b.faq !== undefined) { if (!Array.isArray(b.faq) || b.faq.length > 10) return null; c.faq = b.faq.map((f) => ({ q: both(f?.q, 160), a: both(f?.a, 600) })); if (!c.faq.every((f) => f.q.hi && f.q.en && f.a.hi && f.a.en)) return null; }
    return Object.keys(c).length ? { content: c } : null;
  }
};
const forAdmin = ({ payment, ...s }) => ({ ...s, upi: { id: payment.upiId, name: payment.upiName } });

// Saves a sale made at the shop, or a website order pasted from WhatsApp. The price always comes from the shop's saved settings.
const sale = async (b) => {
  const S = await shop();
  const z = b.zone === 0 ? null : Number.isInteger(b.zone) ? S.delivery[b.zone - 1] : undefined, name = text(b.name, 60), phone = text(b.phone, 10), addr = text(b.addr, 160), ref = text(b.ref, 12), paid = b.paid || "";
  if (z === undefined || !["", "upi", "cash", "card"].includes(paid) || (phone && !/^[6-9]\d{9}$/.test(phone)) || (z && !addr) || ((!paid || z || ref) && (!name || !phone)) || !/^[0-9a-f-]{36}$/.test(b.id) || (ref && !/^DP\d{4}-\d{4}$/.test(ref))) return json(400, { error: "invalid" });
  const { error, items, goods: peda, mode, n } = basket(S, b, true); if (error) return json(400, { error });
  let date = indiaDay();
  if (ref) { // the number holds the day and month; pick the year that puts it nearest to today
    const y = +date.slice(0, 4), md = `-${ref.slice(2, 4)}-${ref.slice(4, 6)}`, far = (d) => Math.abs(Date.parse(d) - Date.parse(date));
    date = [y, y + 1, y - 1].map((x) => x + md).filter((d) => !isNaN(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d).sort((p, q) => far(p) - far(q))[0]; if (!date) return json(400, { error: "invalid" });
  }
  const fee = z ? z.charge : 0, now = Math.floor(Date.now() / 1000);
  const o = { mode, n, items, peda, fee, km: z ? z.km : 0, total: peda + fee, name, phone, addr: z ? addr : "", date, lang: b.lang === "en" ? "en" : "hi", pay: paid || "cash", paid: paid ? { method: paid, at: now } : null, token: "", status: z || ref ? "accepted" : "done", source: ref ? "web" : "shop", created: now };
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
    const inside = what === "login" ? "" : await session(req);
    if (what === "orders" && req.method === "GET") return inside ? json(200, await (async () => { const [o, e] = await Promise.all([listOrders(indiaDay(-30)).then(catchUp), listEnquiries()]); return { today: indiaDay(), orders: o.map(safe), enquiries: e }; })()) : json(401, { error: "login" });
    if (what === "settings" && req.method === "GET") return inside ? json(200, { shop: forAdmin(await shop()) }) : json(401, { error: "login" });
    if (what === "order" && req.method === "GET") { if (!inside) return json(401, { error: "login" }); const k = new URL(req.url).searchParams.get("key") || "", o = KEY.test(k) && await getOrder(k); return o ? json(200, { order: safe(o) }) : json(404, { error: "missing" }); }
    if (what === "proof" && req.method === "GET") {
      if (!inside) return json(401, { error: "login" }); const k = new URL(req.url).searchParams.get("key") || "", p = KEY.test(k) && await getProof(k);
      return p ? new Response(p.b, { headers: { "content-type": p.type, "cache-control": "private, max-age=600", "content-security-policy": "default-src 'none'; sandbox", "x-content-type-options": "nosniff" } }) : json(404, { error: "missing" });
    }
    if (what === "check" && req.method === "GET") return inside ? json(200, { mark: indiaDay() + await ordersMark(indiaDay(-30)) }) : json(401, { error: "login" });
    if (what === "report" && req.method === "GET") {
      if (!inside) return json(401, { error: "login" });
      const from = new URL(req.url).searchParams.get("from") || ""; if (!/^20\d\d-\d\d-\d\d$/.test(from)) return json(400, { error: "invalid" });
      return json(200, { today: indiaDay(), rows: await history(from) });
    }
    if (req.method !== "POST") return json(405, { error: "method" });
    if (req.headers.get("origin") !== new URL(req.url).origin) return json(403, { error: "origin" });
    if (what === "logout") { if (inside) await endSession(inside); return json(200, {}, cookie("", 0)); }
    const b = await req.json().catch(() => null); if (!b || typeof b !== "object") return json(400, { error: "invalid" });
    if (what === "login") {
      if (await tooMany("login", context?.ip, 8, 15)) return json(429, { error: "slow" });
      if (typeof b.password !== "string" || b.password.length > 200 || !same(b.password, env("ADMIN_PASSWORD"))) return json(401, { error: "password" });
      await giveBack("login", context?.ip, 15);
      const id = Date.now() + HOURS * 36e5 + "." + randomBytes(16).toString("hex"); return json(200, {}, cookie(id + "." + sign(id), HOURS * 3600));
    }
    if (!inside) return json(401, { error: "login" });
    if (what === "forget") { if (!/^[6-9]\d{9}$/.test(b.phone)) return json(400, { error: "invalid" }); const r = await forget(b.phone); if (!r.busy && await removeByPhone(b.phone) && r.missing) return json(200, { count: 0 }); return json(r.missing ? 404 : r.busy ? 409 : 200, r); }
    if (what === "code") { if (!/^[6-9]\d{9}$/.test(b.phone)) return json(400, { error: "invalid" }); const code = await makeCode(b.phone); return code ? json(200, { code }) : json(404, { error: "missing" }); }
    if (what === "sale") return await sale(b);
    if (what === "settings") { if (!Object.hasOwn(PARTS, b.part) || !b.data || typeof b.data !== "object" || !await saveShop((s) => PARTS[b.part](b.data, s))) return json(400, { error: "invalid" }); return json(200, { shop: forAdmin(await shop()) }); }
    if (what === "photo") { const id = await savePhoto(b.data); return id ? json(200, { id }) : json(400, { error: "invalid" }); }
    if (what === "enquiry") { if (!ENQ.test(b.key)) return json(400, { error: "invalid" }); if (b.remove === true) { await dropEnquiry(b.key); return json(200, { removed: true }); } const e = await changeEnquiry(b.key, b.done === true); return e ? json(200, { enquiry: e }) : json(404, { error: "missing" }); }
    if (what !== "update" || !KEY.test(b.key)) return json(400, { error: "invalid" });
    let ok = true, tell = false;
    let o = await changeOrder(b.key, (x) => {
      ok = true; tell = false;
      if (b.received === "cash" || b.received === "upi") { if (x.paid || x.status === "cancelled") { ok = false; return null; } return { ...x, paid: { method: b.received, at: Math.floor(Date.now() / 1000) } }; }
      if (b.received === "none") { if (x.paid || !x.claim) { ok = false; return null; } return { ...x, claim: null, denied: true }; }
      // A shop sale typed by mistake can be taken out, and put back as it was
      if (x.source === "shop" && b.status === "cancelled" && x.status === "done") return { ...x, status: "cancelled" };
      if (x.source === "shop" && b.status === "new" && x.status === "cancelled") return { ...x, status: x.km ? "accepted" : "done" };
      if (!STEPS[x.status].includes(b.status)) { ok = false; return null; }
      tell = b.status === "ready" && x.push?.length > 0; return { ...x, status: b.status };
    });
    if (o && ok && tell) try { const { told, keep } = await pushAll(o.push); o = await changeOrder(b.key, (x) => ({ ...x, push: keep, told })); } catch (e) { console.error(e.message); }
    if (o && ok && b.received === "none") await dropProof(b.key).catch((e) => console.error(e.message));
    return !o ? json(404, { error: "missing" }) : json(ok ? 200 : 409, { order: safe(o) });
  } catch (e) { console.error(e.message); return json(502, { error: "failed" }); }
};
export const config = { path: ["/api/admin/login", "/api/admin/logout", "/api/admin/orders", "/api/admin/report", "/api/admin/check", "/api/admin/sale", "/api/admin/forget", "/api/admin/update", "/api/admin/settings", "/api/admin/order", "/api/admin/enquiry", "/api/admin/photo", "/api/admin/code", "/api/admin/proof"] };
