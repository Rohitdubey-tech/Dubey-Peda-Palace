// "Your order is ready" notifications for customers who asked for them. The message carries no details: the phone shows a fixed line (Website/sw.js).
// The signing key is made once, on first use, and kept in the shop's private storage.
import { createPrivateKey, generateKeyPairSync, sign } from "node:crypto";
import { store } from "./core.mjs";
let key;
const keys = async () => {
  if (key) return key; let k = await store("settings").get("push-key", { type: "json" });
  if (!k) { const made = generateKeyPairSync("ec", { namedCurve: "P-256" }).privateKey.export({ format: "jwk" }); k = (await store("settings").setJSON("push-key", made, { onlyIfNew: true })).modified ? made : await store("settings").get("push-key", { type: "json" }); }
  return key = k;
};
export const pushKey = async () => { const k = await keys(); return Buffer.concat([Buffer.from([4]), Buffer.from(k.x, "base64url"), Buffer.from(k.y, "base64url")]).toString("base64url"); };
// Only the notification services of real browsers, so this can never be used to call any other address
const HOSTS = /^(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*notify\.windows\.com|([a-z0-9-]+\.)*push\.apple\.com)$/;
export const goodEndpoint = (e) => { try { const u = new URL(e); return typeof e === "string" && e.length <= 1000 && u.protocol === "https:" && !u.port && !u.username && !u.password && HOSTS.test(u.hostname); } catch { return false; } };
// Gives back how many phones were told, and which addresses still work
export const pushAll = async (list) => {
  const pub = await pushKey(), k = createPrivateKey({ key: await keys(), format: "jwk" }), b = (x) => Buffer.from(JSON.stringify(x)).toString("base64url"); let told = 0; const keep = [];
  await Promise.all(list.map(async (endpoint) => {
    try {
      const body = b({ typ: "JWT", alg: "ES256" }) + "." + b({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: "https://dubeypedapalace.netlify.app" });
      const r = await fetch(endpoint, { method: "POST", redirect: "error", signal: AbortSignal.timeout(5000), headers: { authorization: `vapid t=${body}.${sign("sha256", Buffer.from(body), { key: k, dsaEncoding: "ieee-p1363" }).toString("base64url")}, k=${pub}`, ttl: "43200", urgency: "high" } });
      if (r.ok) told++; else console.error("Push " + r.status); if (r.status !== 404 && r.status !== 410) keep.push(endpoint);
    } catch (e) { console.error("Push " + e.name); keep.push(endpoint); }
  }));
  return { told, keep };
};
