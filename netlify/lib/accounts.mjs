// Customer accounts. A mobile number, an email or a Google login each point to one account.
// An account shows only orders placed while logged in, or orders this phone already held the secret token for. A phone number alone never opens anything.
import { createHash, createPublicKey, randomBytes, randomInt, scrypt, timingSafeEqual, verify } from "node:crypto";
import { promisify } from "node:util";
import { store, getOrder, KEY, S } from "./core.mjs";
const run = promisify(scrypt), sha = (x) => createHash("sha256").update(x).digest("hex"), same = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
const DAYS = 90, MAXORDERS = 50, box = () => store("accounts"), names = () => store("logins"), nameKey = (kind, v) => sha(`peda-${kind}:${v}`);
export const mobile = (p) => typeof p === "string" && /^[6-9]\d{9}$/.test(p);
export const cleanEmail = (e) => { const x = typeof e === "string" ? e.trim().toLowerCase() : ""; return x.length <= 120 && /^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/.test(x) ? x : ""; };
const EASY = /^(.)\1+$|^(password|qwerty|admin|dubey|peda|abcd)\W*\d*$|^0?1234567\d*$|^9?87654321\d*$/i;
export const goodPassword = (w, a) => typeof w === "string" && w.length >= 8 && w.length <= 72 && !EASY.test(w) && !(a.phone && w.includes(a.phone)) && w.toLowerCase() !== a.email;
const hash = async (w, salt) => (await run(w.normalize("NFKC"), salt, 64)).toString("hex");
const secret = async (w) => { const salt = randomBytes(16).toString("hex"); return { salt, hash: await hash(w, salt) }; };
const get = (id) => box().get(id, { type: "json" });
const change = async (id, fn) => {
  for (let i = 0; i < 6; i++) { const cur = await box().getWithMetadata(id, { type: "json" }); if (!cur) return null; const next = fn(structuredClone(cur.data)); if (!next) return cur.data; if ((await box().setJSON(id, next, { onlyIfMatch: cur.etag })).modified) return next; }
  throw new Error("Account is busy");
};
// Which account a mobile, email or Google login belongs to
const find = async (kind, v) => { const x = v && await names().get(nameKey(kind, v), { type: "json" }), a = x && await get(x.id); return a ? { ...a, id: x.id } : null; };
const claim = async (kind, v, id) => {
  const k = nameKey(kind, v); if ((await names().setJSON(k, { id }, { onlyIfNew: true })).modified) return true;
  const cur = await names().getWithMetadata(k, { type: "json" }); if (cur?.data.id === id) return true;
  return !!cur && !(await get(cur.data.id)) && (await names().setJSON(k, { id }, { onlyIfMatch: cur.etag })).modified; // left over from a deleted account
};
const release = async (kind, v, id) => { if (v && (await names().get(nameKey(kind, v), { type: "json" }))?.id === id) await names().delete(nameKey(kind, v)); };
export const byLogin = (login) => mobile(login) ? find("phone", login) : find("email", cleanEmail(login));

const fresh = () => { const token = randomBytes(32).toString("hex"); return { token, saved: { h: sha(token), exp: Date.now() + DAYS * 864e5 } }; };
const withSession = (a, s) => ({ ...a, sessions: [s.saved, ...a.sessions.filter((x) => x.exp > Date.now())].slice(0, 6) });
export const cookie = (id, token) => ({ "set-cookie": `peda_user=${id ? id + "." + token : ""}; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=${id ? DAYS * 86400 : 0}` });
// Orders kept on this phone move into the account, only with their own secret token and the same mobile number
const proven = async (list, phone) => !phone ? [] : (await Promise.all((Array.isArray(list) ? list.slice(0, 20) : []).map(async (x) => { if (!KEY.test(x?.key) || typeof x.token !== "string" || x.token.length !== 48) return null; const o = await getOrder(x.key); return o && o.token.length === 48 && same(o.token, x.token) && o.phone === phone ? x.key : null; }))).filter(Boolean);
const join = (a, keys) => [...new Set([...keys, ...a])].slice(0, MAXORDERS);

// The account is saved first and its logins after, so a login never points to nothing. Gives back what is already taken, if anything.
const create = async (a, orders) => {
  const id = randomBytes(32).toString("hex"), s = fresh(), got = [];
  await box().setJSON(id, { phone: "", tel: "", email: "", google: "", name: "", addr: "", near: "", pin: "", zone: 0, salt: "", hash: "", ...a, orders: await proven(orders, a.phone), sessions: [s.saved], reset: null, created: Date.now() }, { onlyIfNew: true });
  for (const k of ["phone", "email", "google"]) if (a[k]) { if (await claim(k, a[k], id)) got.push(k); else { for (const g of got) await release(g, a[g], id); await box().delete(id); return { taken: k }; } }
  return { id, token: s.token };
};
export const signup = async ({ phone, email, name, password, orders }) => create({ phone, email, name, ...await secret(password) }, orders);
export const checkPassword = async (a, password) => { const h = await hash(password, a?.salt || "0".repeat(32)); return !!a && same(h, a.hash); }; // the same work either way, so timing gives nothing away
export const enter = async (a, orders, more = {}) => { const s = fresh(), keys = await proven(orders, a.phone); return await change(a.id, (x) => ({ ...withSession(x, s), ...more, orders: join(x.orders, keys) })) ? { id: a.id, token: s.token } : null; };
export const who = async (req) => {
  const m = (req.headers.get("cookie") || "").match(/(?:^|; )peda_user=([0-9a-f]{64})\.([0-9a-f]{64})(?:;|$)/); if (!m) return null;
  const a = await get(m[1]), h = sha(m[2]); return a && a.sessions.some((x) => x.exp > Date.now() && same(x.h, h)) ? { ...a, id: m[1], h } : null;
};
export const logout = (me) => change(me.id, (a) => ({ ...a, sessions: a.sessions.filter((x) => x.h !== me.h) }));
// A Google account has no mobile number at first. Once it is added it can be used to log in too.
export const details = async (me, { phone, orders, ...d }) => {
  if (phone && !me.phone) { if (!await claim("phone", phone, me.id)) return { taken: "phone" }; d.phone = d.tel = phone; }
  const keys = await proven(orders, d.phone); return change(me.id, (a) => ({ ...a, ...d, orders: join(a.orders, keys) }));
};
export const newPassword = async (id, password, more = {}) => { const p = await secret(password), s = fresh(); return await change(id, (a) => ({ ...a, ...p, ...more, sessions: [s.saved], reset: null })) ? { id, token: s.token } : null; };
export const remove = async (a) => { for (const k of ["phone", "email", "google"]) await release(k, a[k], a.id); await box().delete(a.id); };
// The shop deletes a customer's details: their account goes, and the number is taken off any other account that only used it for an order
export const removeByPhone = async (phone) => {
  const own = await find("phone", phone); if (own) await remove(own); let n = own ? 1 : 0; const all = (await box().list()).blobs.map((b) => b.key);
  for (let i = 0; i < all.length; i += 25) await Promise.all(all.slice(i, i + 25).map(async (id) => { const a = await get(id); if (a?.tel === phone) { n++; await change(id, (x) => ({ ...x, tel: "", addr: "", near: "", pin: "", zone: 0 })); } }));
  return n > 0;
};
export const orders = async (me) => (await Promise.all(me.orders.map(getOrder))).filter((o) => o && !o.forgotten && o.token);
// Adds a new order to the account of whoever is logged in, and keeps their latest number and address
export const link = async (req, o, where) => { const me = await who(req); if (me) await change(me.id, (a) => ({ ...a, tel: o.phone, ...where, orders: join(a.orders, [o.key]) })); };
// The shop makes a code after calling the customer back on their own number. It works once, for 30 minutes and 5 tries.
export const makeCode = async (phone) => { const a = await find("phone", phone), code = String(randomInt(1e6)).padStart(6, "0"); return a && await change(a.id, (x) => ({ ...x, reset: { h: sha(a.id + ":" + code), exp: Date.now() + 18e5, tries: 0 } })) ? code : null; };
export const useCode = async (phone, code, password) => {
  const a = await find("phone", phone); if (!a) return null; let ok = false; const h = sha(a.id + ":" + code);
  await change(a.id, (x) => { ok = false; const r = x.reset; if (!r || r.exp < Date.now() || r.tries >= 5) return null; ok = same(r.h, h); return { ...x, reset: ok ? null : { ...r, tries: r.tries + 1 } }; });
  if (!ok) return null;
  await release("google", a.google, a.id); // whoever owns the number now decides who else gets in
  return newPassword(a.id, password, { google: "" });
};

// Google sign-in. Google signs a short note saying who the person is; every part of it is checked here before it is trusted.
let certs = { at: 0, keys: [] };
const certFor = async (kid) => {
  const old = Date.now() - certs.at; if (old > 36e5 || (old > 6e4 && !certs.keys.some((k) => k.kid === kid))) { const r = await fetch("https://www.googleapis.com/oauth2/v3/certs", { signal: AbortSignal.timeout(6000) }); if (!r.ok) throw new Error("Google keys " + r.status); certs = { at: Date.now(), keys: (await r.json()).keys }; }
  return certs.keys.find((k) => k.kid === kid && k.kty === "RSA");
};
export const googleUser = async (jwt) => {
  if (!S.googleClientId || typeof jwt !== "string" || jwt.length > 5000) return null; const part = jwt.split("."); if (part.length !== 3) return null;
  let head, x; try { [head, x] = part.slice(0, 2).map((p) => JSON.parse(Buffer.from(p, "base64url"))); } catch { return null; }
  if (head?.alg !== "RS256" || typeof head.kid !== "string") return null; const jwk = await certFor(head.kid), now = Date.now() / 1000;
  if (!jwk || !verify("RSA-SHA256", Buffer.from(part[0] + "." + part[1]), createPublicKey({ key: jwk, format: "jwk" }), Buffer.from(part[2], "base64url"))) return null;
  if (x.aud !== S.googleClientId || !["accounts.google.com", "https://accounts.google.com"].includes(x.iss) || !(x.exp > now) || !(x.iat > now - 900 && x.iat < now + 300) || typeof x.sub !== "string" || !x.sub) return null;
  return { google: x.sub, email: x.email_verified === true ? cleanEmail(x.email) : "", name: typeof x.name === "string" ? x.name.trim().slice(0, 60) : "" };
};
// Same Google login: straight in. An email someone registered with a password was never checked, so that password is asked for once,
// or the person Google confirmed can take their email back and start a new account.
export const viaGoogle = async (g, { password, mine, orders }) => {
  const known = await find("google", g.google); if (known) return enter(known, orders);
  const other = await find("email", g.email);
  if (other && !other.google && !mine) { if (password === undefined) return { ask: true }; if (!await checkPassword(other, password)) return { wrong: true }; return await claim("google", g.google, other.id) ? enter(other, orders, { google: g.google }) : { taken: "google" }; }
  if (other) { await release("email", g.email, other.id); await change(other.id, (a) => ({ ...a, email: "" })); }
  return create(g, orders);
};
