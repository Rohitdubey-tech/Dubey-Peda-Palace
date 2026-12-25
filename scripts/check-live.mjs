// Runs before every publish. Stops the site going online while something important is missing.
import { readFileSync, existsSync } from "node:fs";
await import("../Website/config.js");
const S = globalThis.SHOP, P = S.payment, stop = [], note = [], read = (f) => readFileSync(new URL("../" + f, import.meta.url), "utf8"), pw = process.env.ADMIN_PASSWORD || "";
const no = (bad, text) => { if (bad) stop.push(text); };
no(!/^[\w.\-]{2,}@[A-Za-z][A-Za-z0-9.\-]+$/.test(P.upiId), "config.js needs the UPI ID that receives payments..");
no(P.upiNumber && !/^[6-9]\d{9}$/.test(P.upiNumber), "The payment mobile number in config.js should have 10 digits.");
no(!P.upiName.trim(), "config.js needs the account name customers will see.");
no(!S.saveOrders, "Set saveOrders to true in config.js, or orders will not reach the admin page.");
no(P.online, "payment.online should be false for direct UPI.");
no(pw.length < 12, "Add ADMIN_PASSWORD (12 or more characters) in Netlify > Project configuration > Environment variables.");
no(/demo-password/i.test(pw) || S.phones.some((x) => pw.includes(x)) || /^(.)\1+$/.test(pw), "Choose a different ADMIN_PASSWORD. This one is easy to guess.");
no(!existsSync(new URL("../Website/privacy.html", import.meta.url)), "privacy.html is missing.");
const hidden = /name="robots" content="noindex"/.test(read("Website/index.html"));
if (!S.fssai) note.push("No FSSAI number in config.js yet.");
if (!S.photos.length) note.push("No real peda photos yet.");
if (hidden) note.push("Hidden from Google: remove the noindex line in index.html when the owner approves.");
note.forEach((x) => console.log("NOTE  " + x)); stop.forEach((x) => console.log("STOP  " + x));
console.log(stop.length ? `\nNot ready: ${stop.length} to fix.` : "\nReady to publish."); process.exitCode = stop.length ? 1 : 0;
