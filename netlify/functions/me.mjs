// Customer accounts. Every change needs a request from this website itself; everything except joining and logging in needs the session cookie.
import { json, text, shop, tooMany, giveBack, RULES } from "../lib/core.mjs";
import { mobile, cleanEmail, goodPassword, signup, byLogin, checkPassword, enter, who, logout, details, newPassword, remove, orders, useCode, googleUser, viaGoogle, cookie } from "../lib/accounts.mjs";
import { view } from "./pay.mjs";
const about = (a) => ({ name: a.name, phone: a.phone, tel: a.phone || a.tel, email: a.email, addr: a.addr, near: a.near || "", pin: a.pin || "", zone: a.zone, google: !!a.google, password: !!a.hash });
const inside = (r) => json(200, { ok: true }, cookie(r.id, r.token)), str = (v) => typeof v === "string" && v.length <= 200;
// Every try is counted for the visitor and for the account being tried. A correct password gives the try back.
const tries = async (ip, login) => await tooMany("me-in", ip, 12, 15) || await tooMany("me-num", login, 12, 30);
const fine = (ip, login) => Promise.all([giveBack("me-in", ip, 15), giveBack("me-num", login, 30)]);
const JOIN = {
  login: async (b, ip) => {
    const id = mobile(b.login) ? b.login : cleanEmail(b.login); if (!id || !str(b.password)) return json(400, { error: "invalid" });
    if (await tries(ip, id)) return json(429, { error: "slow" });
    const a = await byLogin(id); if (!await checkPassword(a, b.password)) return json(401, { error: "wrong" });
    await fine(ip, id); return inside(await enter(a, b.orders));
  },
  signup: async (b, ip) => {
    const email = cleanEmail(b.email), name = text(b.name, 60); if (!mobile(b.phone) || !RULES.ok("email", email) || !RULES.ok("name", name)) return json(400, { error: "invalid" });
    if (!goodPassword(b.password, { phone: b.phone, email })) return json(400, { error: "weak" });
    if (await tooMany("me-signup", ip, 8, 60)) return json(429, { error: "slow" });
    const r = await signup({ phone: b.phone, email, name, password: b.password, orders: b.orders }); return r.taken ? json(409, { error: "taken", what: r.taken }) : inside(r);
  },
  reset: async (b, ip) => {
    if (!mobile(b.phone) || !/^\d{6}$/.test(b.code)) return json(400, { error: "invalid" }); if (!goodPassword(b.password, { phone: b.phone, email: "" })) return json(400, { error: "weak" });
    if (await tooMany("me-reset", ip, 15, 60)) return json(429, { error: "slow" });
    const r = await useCode(b.phone, b.code, b.password); return r ? inside(r) : json(401, { error: "code" });
  },
  google: async (b, ip) => {
    if (await tooMany("me-google", ip, 30, 60)) return json(429, { error: "slow" });
    const g = await googleUser(b.credential); if (!g) return json(401, { error: "google" });
    if (b.password !== undefined && (!str(b.password) || await tries(ip, g.email))) return json(429, { error: "slow" });
    const r = await viaGoogle(g, { password: b.password, mine: b.mine === true, orders: b.orders });
    if (r?.ask) return json(409, { error: "link", email: g.email }); if (r?.wrong) return json(401, { error: "wrong" }); if (b.password !== undefined) await fine(ip, g.email); if (!r || r.taken) return json(409, { error: "taken", what: r?.taken });
    return inside(r);
  }
};
export default async (req, context) => {
  const what = new URL(req.url).pathname.split("/").pop(), ip = context?.ip;
  try {
    if (what === "get" && req.method === "GET") { const a = await who(req); return a ? json(200, { me: about(a), orders: (await orders(a)).map((o) => ({ key: o.key, token: o.token, bill: view(o) })) }) : json(200, { me: null }); }
    if (req.method !== "POST") return json(405, { error: "method" });
    if (req.headers.get("origin") !== new URL(req.url).origin) return json(403, { error: "origin" });
    const b = await req.json().catch(() => null); if (!b || typeof b !== "object") return json(400, { error: "invalid" });
    if (Object.hasOwn(JOIN, what)) return await JOIN[what](b, ip);
    const me = await who(req); if (!me) return json(401, { error: "login" }, cookie());
    if (what === "logout") { await logout(me); return json(200, {}, cookie()); }
    if (what === "save") {
      const name = text(b.name, 60), addr = text(b.addr, 160), near = text(b.near, 80), pin = text(b.pin, 6), n = (await shop()).delivery.length; if (!RULES.ok("name", name) || (addr && !RULES.ok("addr", addr)) || (near && !RULES.ok("near", near)) || !Number.isInteger(b.zone) || b.zone < 0 || b.zone > n || (pin && !RULES.ok("pin", pin)) || (b.phone && !mobile(b.phone))) return json(400, { error: "invalid" });
      const r = await details(me, { name, addr, near, pin, zone: b.zone, phone: b.phone, orders: b.orders }); return r?.taken ? json(409, { error: "taken", what: r.taken }) : json(200, { me: about(r) });
    }
    if (what === "password" || what === "remove") {
      if (me.hash) { if (await tooMany("me-num", me.id, 12, 30)) return json(429, { error: "slow" }); if (!str(b.old) || !await checkPassword(me, b.old)) return json(403, { error: "wrong" }); await giveBack("me-num", me.id, 30); }
      if (what === "remove") { await remove(me); return json(200, {}, cookie()); }
      return goodPassword(b.password, me) ? inside(await newPassword(me.id, b.password)) : json(400, { error: "weak" });
    }
    return json(404, { error: "missing" });
  } catch (e) { console.error(e.message); return json(502, { error: "failed" }); }
};
export const config = { path: ["/api/me/get", "/api/me/signup", "/api/me/login", "/api/me/google", "/api/me/reset", "/api/me/logout", "/api/me/save", "/api/me/password", "/api/me/remove"] };
