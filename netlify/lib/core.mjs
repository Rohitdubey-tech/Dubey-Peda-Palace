// Shared by the customer and admin functions: order storage, Razorpay and rate limits.
import { createHash, createHmac } from "node:crypto";
import { getStore } from "@netlify/blobs";
import "../../Website/config.js";
export const S = globalThis.SHOP;
export const env = (k) => process.env[k] || "";
export const json = (status, body, headers) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store", ...headers } });
export const text = (v, max) => typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "";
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
const store = (name) => getStore({ name, consistency: "strong" });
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
export const ordersMark = async (from) => createHash("sha256").update((await store("orders").list()).blobs.filter((b) => KEY.test(b.key) && b.key >= from).map((b) => b.key + b.etag).sort().join("|")).digest("hex").slice(0, 24);
// Sales history for the analysis page. Each month keeps a short copy of its orders, and only orders that changed are read again.
const brief = (o) => { const at = new Date((o.created + 19800) * 1000).toISOString(); return { ref: o.ref, day: at.slice(0, 10), hour: +at.slice(11, 13), created: o.created, date: o.date, mode: o.mode, n: o.n, peda: o.peda, fee: o.fee, km: o.km, total: o.total, name: o.name, phone: o.phone, status: o.status, src: o.source === "shop" ? "shop" : "web", paid: o.paid?.method || null, open: o.pay === "online" && !o.paid }; };
export const history = async (from) => {
  const months = {}, rows = [];
  for (const b of (await store("orders").list()).blobs) if (KEY.test(b.key) && b.key.slice(0, 7) >= from.slice(0, 7)) (months[b.key.slice(0, 7)] ??= []).push(b);
  for (const [m, blobs] of Object.entries(months)) {
    const old = await store("history").get("v2/" + m, { type: "json" }) || {}, now = {}, read = [];
    for (const b of blobs) if (old[b.key]?.[0] === b.etag) now[b.key] = old[b.key]; else read.push(b);
    for (let i = 0; i < read.length; i += 25) await Promise.all(read.slice(i, i + 25).map(async (b) => { const o = await getOrder(b.key); if (o) now[b.key] = [b.etag, brief(o)]; }));
    if (read.length || Object.keys(old).length !== Object.keys(now).length) await store("history").setJSON("v2/" + m, now);
    rows.push(...Object.values(now).map((x) => x[1]));
  }
  // A started online payment that never finished is not an order
  return rows.filter((o) => !o.open && o.day >= from).map(({ open, ...o }) => o);
};
// Deletes one customer's personal details. Amounts and quantities stay, so the shop's accounts still add up.
export const forget = async (phone) => {
  const list = (await listOrders("2020-01-01")).filter((o) => o.phone === phone), busy = (o) => !["done", "cancelled"].includes(o.status) || (o.status === "done" && !o.paid);
  if (!list.length) return { missing: true }; if (list.some(busy)) return { busy: true };
  for (const o of list) await changeOrder(o.key, (x) => ({ ...x, name: "", phone: "", addr: "", claim: null, token: "", forgotten: true }));
  await history("2020-01-01"); // also clears the short copies used by the analysis
  return { count: list.length };
};
export const setPaid = (key, paid) => changeOrder(key, (o) => o.paid ? null : { ...o, paid });
// True when this visitor has done something too often. Counts sit in fixed time windows.
export const tooMany = async (what, ip, max, minutes, add = true) => {
  const slot = Math.floor(Date.now() / 6e4 / minutes), key = what + "/" + createHmac("sha256", "peda-limit:" + env("ADMIN_PASSWORD")).update(ip || "none").digest("hex").slice(0, 32), cur = await store("limits").get(key, { type: "json" }), n = cur && cur.slot === slot ? cur.n : 0;
  if (n >= max) return true; if (add) await store("limits").setJSON(key, { slot, n: n + 1 }); return false;
};
