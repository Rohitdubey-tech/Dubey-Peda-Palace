// Shared by the customer and admin functions: order storage, Razorpay and rate limits.
import { createHash, createHmac } from "node:crypto";
import { getStore } from "@netlify/blobs";
import "../../Website/config.js";
import "../../Website/rules.js";
export const S = globalThis.SHOP, RULES = globalThis.RULES;
export const env = (k) => process.env[k] || "";
export const json = (status, body, headers) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store", "x-content-type-options": "nosniff", ...headers } });
// Control characters and marks that flip or hide text are taken out (the two joiners Hindi needs stay)
export const plain = (v) => v.replace(/[\u0000-\u0008\u000b-\u001f\u007f-\u009f\u200b\u200e\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, "");
export const text = (v, max) => typeof v === "string" ? plain(v.slice(0, 5000)).replace(/\s+/g, " ").trim().slice(0, max) : "";
export const indiaDay = (plus = 0) => new Date(Date.now() + 5.5 * 36e5 + plus * 864e5).toISOString().slice(0, 10);
export const razorOn = () => !!(env("RAZORPAY_KEY_ID") && env("RAZORPAY_KEY_SECRET"));
export const razorpay = async (path, body) => {
  const r = await fetch("https://api.razorpay.com/v1" + path, {
    method: body ? "POST" : "GET", signal: AbortSignal.timeout(8000),
    headers: { authorization: "Basic " + Buffer.from(env("RAZORPAY_KEY_ID") + ":" + env("RAZORPAY_KEY_SECRET")).toString("base64"), "content-type": "application/json" },
    body: body ? JSON.stringify(body) : undefined
  });
  if (!r.ok) throw new Error("Razorpay " + path.split("/")[1] + " " + r.status);
  return r.json();
};
export const store = (name) => getStore({ name, consistency: "strong" });
// Prices, delivery, contact details and website text saved in admin. Anything not saved there comes from config.js.
export const saved = async () => (await store("settings").get("shop", { type: "json" })) || {};
export const shop = async () => { const x = await saved(); return { ...S, ...x, content: { ...S.content, ...x.content } }; };
// make(current) gives the part to save, or null if something is not right. It runs again if someone else saved meanwhile.
export const saveShop = async (make) => {
  for (let i = 0; i < 6; i++) {
    const cur = await store("settings").getWithMetadata("shop", { type: "json" }), old = cur?.data || {}, part = make({ ...S, ...old, content: { ...S.content, ...old.content } }); if (!part) return null; const next = { ...old, ...part, content: { ...old.content, ...part.content } };
    if ((await store("settings").setJSON("shop", next, cur ? { onlyIfMatch: cur.etag } : { onlyIfNew: true })).modified) return next;
  }
  throw new Error("Settings are busy");
};
// Works out what is being ordered. Prices and names always come from the shop's saved products, never from the browser.
// The shop itself can still sell something marked as out of stock (atShop).
export const basket = (S, b, atShop = false) => {
  const list = Array.isArray(b.items) ? b.items : [{ id: S.products[0].id, mode: b.mode, s: b.n, q: 1 }], out = [], sum = { kg: 0, pc: 0 }; if (!list.length || list.length > 40) return { error: "invalid" };
  for (const x of list) {
    const p = S.products.find((y) => y.id === x?.id), n = x?.s * x?.q; if (!["kg", "pc"].includes(x?.mode) || !Number.isInteger(x.s) || !Number.isInteger(x.q) || x.s < 1 || x.q < 1 || !Number.isSafeInteger(n)) return { error: "invalid" };
    if (!p || !p[x.mode] || (!atShop && (p.hidden || p.out || (x.mode === "kg" && p.outSizes.includes(x.s))))) return { error: "stock" };
    const same = out.find((y) => y.id === p.id && y.mode === x.mode); if (same) same.n += n; else out.push({ id: p.id, name: p.name, mode: x.mode, n }); sum[x.mode] += n;
  }
  if (sum.kg > S.maxKg * 1000 || sum.pc > S.maxPieces || (!atShop && out.some((y) => y.n < (y.mode === "kg" ? S.minGrams : S.minPieces)))) return { error: "invalid" };
  for (const y of out) { const p = S.products.find((z) => z.id === y.id); y.price = y.mode === "kg" ? Math.round(y.n * p.kg / 1000) : y.n * p.pc; }
  return { items: out, goods: out.reduce((a, y) => a + y.price, 0), ...(out.length === 1 ? { mode: out[0].mode, n: out[0].n } : { mode: "mix", n: 0 }) };
};
// Product photos, already made small by the admin page. The name is a fingerprint of the picture itself.
export const PHOTO = /^[0-9a-f]{24}$/;
const kind = (b) => b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP" ? "image/webp" : b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff ? "image/jpeg" : "";
const picture = (data) => { if (typeof data !== "string" || data.length > 1400000 || !/^[A-Za-z0-9+/]+={0,2}$/.test(data)) return null; const b = Buffer.from(data, "base64"); return kind(b) ? { b, id: createHash("sha256").update(b).digest("hex").slice(0, 24) } : null; };
export const savePhoto = async (data) => { const p = picture(data); if (!p) return null; const { b, id } = p; await store("photos").set(id, new Blob([b])); return id; };
export const getPhoto = async (id) => { const a = PHOTO.test(id) && await store("photos").get(id, { type: "arrayBuffer" }); if (!a) return null; const b = Buffer.from(a); return { b, type: kind(b) }; };
// Reads a JPEG's real size from its own header, so a damaged file or a giant picture that could freeze the shop's phone is refused
const jpegOk = (b) => {
  if (b.length < 100 || b[0] !== 0xff || b[1] !== 0xd8) return false;
  for (let i = 2; i + 9 < b.length;) {
    if (b[i] !== 0xff) return false; const m = b[i + 1], n = b.readUInt16BE(i + 2); if (m === 0xff) { i++; continue; }
    if (m >= 0xc0 && m <= 0xc2) { const h = b.readUInt16BE(i + 5), w = b.readUInt16BE(i + 7); return w >= 20 && h >= 20 && w <= 5000 && h <= 5000; }
    if (n < 2 || m === 0xda || m === 0xd9) return false; i += 2 + n;
  }
  return false;
};
// Payment screenshots. Kept apart from the product photos: only the shop can open them, on the admin page. One for each order.
export const isPicture = (data) => { const p = picture(data); return !!p && jpegOk(p.b); };
export const saveProof = async (key, data) => { const { b, id } = picture(data); await store("proofs").set(key, new Blob([b])); return id; };
export const getProof = async (key) => { const a = await store("proofs").get(key, { type: "arrayBuffer" }); if (!a) return null; const b = Buffer.from(a); return { b, type: kind(b) }; };
export const dropProof = (key) => store("proofs").delete(key);
// Messages from the contact form
export const ENQ = /^\d{13}-[0-9a-f]{8}$/;
const enqBlobs = async () => (await store("enquiries").list()).blobs.filter((b) => ENQ.test(b.key)).sort((a, b) => b.key.localeCompare(a.key));
export const addEnquiry = (key, x) => store("enquiries").setJSON(key, x, { onlyIfNew: true });
export const listEnquiries = async (max = 200) => { const l = (await enqBlobs()).slice(0, max), out = []; for (let i = 0; i < l.length; i += 25) out.push(...await Promise.all(l.slice(i, i + 25).map(async (b) => { const x = await store("enquiries").get(b.key, { type: "json" }); return x && { ...x, key: b.key }; }))); return out.filter(Boolean); };
export const changeEnquiry = async (key, done) => { const x = await store("enquiries").get(key, { type: "json" }); if (!x) return null; const n = { ...x, done }; await store("enquiries").setJSON(key, n); return { ...n, key }; };
export const dropEnquiry = (key) => store("enquiries").delete(key);
export const KEY = /^\d{4}-\d\d-\d\d\/DP\d{4}-\d{4}$/;
export const addOrder = async (o) => {
  for (let i = 0; i < 8; i++) {
    const ref = "DP" + o.date.slice(5).replace("-", "") + "-" + Math.floor(1000 + Math.random() * 9000), full = { ...o, ref, key: o.date + "/" + ref };
    if ((await store("orders").setJSON(full.key, full, { onlyIfNew: true })).modified) return full;
  }
  throw new Error("No free order number");
};
// A sale made at the shop. The number comes from the sale's own id, so sending the same sale twice saves it once.
export const addSale = async (o, id) => {
  for (let i = 0; i < 12; i++) {
    const ref = "DP" + o.date.slice(5).replace("-", "") + "-" + (1000 + parseInt(createHash("sha256").update(id + ":" + i).digest("hex").slice(0, 8), 16) % 9000), full = { ...o, ref, key: o.date + "/" + ref, sale: id };
    if ((await store("orders").setJSON(full.key, full, { onlyIfNew: true })).modified) return full;
    const there = await getOrder(full.key); if (there?.sale === id) return there;
  }
  throw new Error("No free bill number");
};
// A pasted website order keeps its own number. Gives back the saved order if it is already here.
export const addPasted = async (o, ref) => { const full = { ...o, ref, key: o.date + "/" + ref }; return (await store("orders").setJSON(full.key, full, { onlyIfNew: true })).modified ? { o: full, already: false } : { o: await getOrder(full.key), already: true }; };
export const getOrder = (key) => store("orders").get(key, { type: "json" });
// Applies a change to the newest copy, and tries again if someone else changed the order meanwhile
export const changeOrder = async (key, fn) => {
  for (let i = 0; i < 6; i++) {
    const cur = await store("orders").getWithMetadata(key, { type: "json" }); if (!cur) return null;
    const next = fn(structuredClone(cur.data)); if (!next) return cur.data;
    if ((await store("orders").setJSON(key, next, { onlyIfMatch: cur.etag })).modified) return next;
  }
  throw new Error("Order is busy");
};
export const listOrders = async (from) => {
  const keys = (await store("orders").list()).blobs.map((b) => b.key).filter((k) => KEY.test(k) && k >= from), out = [];
  for (let i = 0; i < keys.length; i += 20) out.push(...await Promise.all(keys.slice(i, i + 20).map((k) => store("orders").get(k, { type: "json" }))));
  return out.filter(Boolean);
};
// Changes whenever any order from this day on is added or changed. Reads the list only, not the orders.
export const ordersMark = async (from) => { const [o, e] = await Promise.all([store("orders").list(), enqBlobs()]); return createHash("sha256").update([...o.blobs.filter((b) => KEY.test(b.key) && b.key >= from), ...e].map((b) => b.key + b.etag).sort().join("|")).digest("hex").slice(0, 24); };
// Sales history for the analysis page. Each month keeps a short copy of its orders, and only orders that changed are read again.
const brief = (o) => { const at = new Date((o.created + 19800) * 1000).toISOString(); return { key: o.key, ref: o.ref, day: at.slice(0, 10), hour: +at.slice(11, 13), created: o.created, date: o.date, mode: o.mode, n: o.n, items: o.items, peda: o.peda, fee: o.fee, km: o.km, total: o.total, name: o.name, phone: o.phone, status: o.status, src: o.source === "shop" ? "shop" : "web", paid: o.paid?.method || null, open: o.pay === "online" && !o.paid }; };
export const history = async (from) => {
  const months = {}, rows = [];
  for (const b of (await store("orders").list()).blobs) if (KEY.test(b.key) && b.key.slice(0, 7) >= from.slice(0, 7)) (months[b.key.slice(0, 7)] ??= []).push(b);
  for (const [m, blobs] of Object.entries(months)) {
    const old = await store("history").get("v3/" + m, { type: "json" }) || {}, now = {}, read = [];
    for (const b of blobs) if (old[b.key]?.[0] === b.etag) now[b.key] = old[b.key]; else read.push(b);
    for (let i = 0; i < read.length; i += 25) await Promise.all(read.slice(i, i + 25).map(async (b) => { const o = await getOrder(b.key); if (o) now[b.key] = [b.etag, brief({ ...o, key: b.key })]; }));
    if (read.length || Object.keys(old).length !== Object.keys(now).length) { await store("history").setJSON("v3/" + m, now); await store("history").delete("v2/" + m); } // the older short copy also held names
    rows.push(...Object.values(now).map((x) => x[1]));
  }
  // A started online payment that never finished is not an order
  return rows.filter((o) => !o.open && o.day >= from).map(({ open, ...o }) => o);
};
// Deletes one customer's personal details. Amounts and quantities stay, so the shop's accounts still add up.
export const forget = async (phone) => {
  const list = (await listOrders("2020-01-01")).filter((o) => o.phone === phone), busy = (o) => !["done", "cancelled"].includes(o.status) || (o.status === "done" && !o.paid);
  const asked = (await listEnquiries(5000)).filter((e) => e.phone === phone);
  if (!list.length && !asked.length) return { missing: true }; if (list.some(busy)) return { busy: true };
  for (const e of asked) await dropEnquiry(e.key);
  for (const o of list) await dropProof(o.key);
  for (const o of list) await changeOrder(o.key, (x) => ({ ...x, name: "", phone: "", addr: "", at: null, push: [], claim: null, token: "", forgotten: true }));
  await history("2020-01-01"); // also clears the short copies used by the analysis
  return { count: list.length + asked.length };
};
export const setPaid = (key, paid) => changeOrder(key, (o) => o.paid ? null : { ...o, paid });
// Counts one try and says whether that is too many. The count is taken before anything is checked, and each write must win its turn,
// so sending many tries at the same moment does not get past the limit. If it cannot count, the answer is "too many".
const limit = async (what, who, minutes, change) => {
  const slot = Math.floor(Date.now() / 6e4 / minutes), key = what + "/" + createHmac("sha256", "peda-limit:" + env("ADMIN_PASSWORD")).update(who || "none").digest("hex").slice(0, 32);
  for (let i = 0; i < 25; i++) {
    const cur = await store("limits").getWithMetadata(key, { type: "json" }), n = cur && cur.data.slot === slot ? cur.data.n : 0, next = change(n); if (next === null) return false;
    if ((await store("limits").setJSON(key, { slot, n: next }, cur ? { onlyIfMatch: cur.etag } : { onlyIfNew: true })).modified) return true;
    await new Promise((ok) => setTimeout(ok, 10 + Math.random() * 40));
  }
  return false;
};
export const tooMany = async (what, who, max, minutes) => !(await limit(what, who, minutes, (n) => n >= max ? null : n + 1));
// A correct password gives its try back, so ordinary logins are never counted against anyone
export const giveBack = (what, who, minutes) => limit(what, who, minutes, (n) => n > 0 ? n - 1 : null);
// Requests sent by other websites through a visitor's browser are refused
export const foreign = (req) => { const o = req.headers.get("origin"); return !!o && o !== new URL(req.url).origin; };
// Admin logins that were logged out before they ran out
export const endSession = async (id) => { await store("ended").setJSON(id, { at: Date.now() }); for (const b of (await store("ended").list()).blobs) { const x = await store("ended").get(b.key, { type: "json" }); if (x && x.at < Date.now() - 864e5) await store("ended").delete(b.key); } };
export const isEnded = async (id) => !!(await store("ended").get(id, { type: "json" }));
