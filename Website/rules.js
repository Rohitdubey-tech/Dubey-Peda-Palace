// One set of rules for everything customers type. The pages show the message; the server uses the same rules, so they cannot be skipped.
globalThis.RULES = (() => {
  const T = {
    hi: { need: { name: "अपना नाम लिखिए।", phone: "अपना मोबाइल नंबर लिखिए।", email: "अपना ईमेल लिखिए।", addr: "डिलीवरी का पता लिखिए।", near: "पास की कोई जानी-पहचानी जगह लिखिए।", pin: "पिन कोड लिखिए।", message: "अपना संदेश लिखिए।", password: "पासवर्ड बनाइए।" },
      name: "नाम में सिर्फ़ अक्षर लिखिए, कम से कम 2।", phone: "10 अंकों का मोबाइल नंबर लिखिए, जो 6, 7, 8 या 9 से शुरू हो।", fake: "यह असली नंबर नहीं लगता। अपना नंबर लिखिए।", email: "पूरा ईमेल लिखिए, जैसे naam@gmail.com", typo: (x) => `क्या आपका मतलब ${x} है?`, addr: "पूरा पता लिखिए: मकान, गली और गाँव या मोहल्ला।", near: "जगह का नाम लिखिए, जैसे शिव मंदिर।", pin: "6 अंकों का पिन कोड लिखिए।", far: "यह पिन कोड बिहार का नहीं लगता। होम डिलीवरी सिर्फ़ आरा के आसपास है।", message: "संदेश थोड़ा और साफ़ लिखिए।", password: "कम से कम 8 अक्षर रखिए।", easy: "यह पासवर्ड आसानी से पकड़ा जा सकता है। कोई और रखिए।", own: "पासवर्ड में अपना मोबाइल नंबर या ईमेल मत रखिए।", utr: "UPI ट्रांज़ैक्शन नंबर 12 अंकों का होना चाहिए। न मिले तो खाली छोड़ दीजिए।" },
    en: { need: { name: "Enter your name.", phone: "Enter your mobile number.", email: "Enter your email.", addr: "Enter the delivery address.", near: "Enter a nearby landmark.", pin: "Enter your PIN code.", message: "Write your message.", password: "Choose a password." },
      name: "Use letters only in the name, at least 2.", phone: "Enter a 10-digit mobile number starting with 6, 7, 8 or 9.", fake: "This does not look like a real number. Enter your own number.", email: "Enter a full email, like name@gmail.com", typo: (x) => `Did you mean ${x}?`, addr: "Enter the full address: house, street, and village or area.", near: "Enter the name of a place, like Shiv Mandir.", pin: "Enter a 6-digit PIN code.", far: "This PIN code does not look like Bihar. Home delivery is only near Arrah.", message: "Please write a little more.", password: "Use at least 8 characters.", easy: "This password is easy to guess. Choose another.", own: "Do not use your mobile number or email in the password.", utr: "The UPI transaction number has 12 digits. Leave it empty if you cannot find it." }
  };
  const letters = (v) => (v.match(/\p{L}/gu) || []).length, silly = (v) => /(.)\1{5,}/u.test(v), link = (v) => /https?:|www\.|[<>]/i.test(v), trim = (v) => typeof v === "string" ? v.replace(/\s+/g, " ").trim() : "";
  // Hindi digits count as digits
  const digits = (v) => String(v ?? "").replace(/[०-९]/g, (c) => c.charCodeAt(0) - 0x966);
  const clean = { phone: (v) => digits(v).replace(/[\s()+-]/g, "").replace(/^(0091|91|0)(?=\d{10}$)/, ""), pin: (v) => digits(v).replace(/\s/g, ""), utr: (v) => digits(v).replace(/\s/g, ""), email: (v) => trim(v).toLowerCase() };
  const TYPO = { "gmail.con": "gmail.com", "gmail.co": "gmail.com", "gmail.cm": "gmail.com", "gmail.om": "gmail.com", "gmail.in": "gmail.com", "gmial.com": "gmail.com", "gmai.com": "gmail.com", "gamil.com": "gmail.com", "gmal.com": "gmail.com", "gnail.com": "gmail.com", "gmail.comm": "gmail.com", "yahoo.con": "yahoo.com", "yaho.com": "yahoo.com", "hotmail.con": "hotmail.com", "outlook.con": "outlook.com", "rediffmail.con": "rediffmail.com" };
  const EASY = /^(.)\1+$|^(password|qwerty|admin|dubey|peda|abcd)\W*\d*$|^0?1234567\d*$|^9?87654321\d*$/i;
  // Each gives "" when fine, or the name of what is wrong
  const R = {
    name: (v) => v.length > 60 || letters(v) < 2 || !/^[\p{L}\p{M}\u200c\u200d\s.'’&,()-]+$/u.test(v) || /^(.)\1{3,}$/u.test(v) ? "name" : "",
    phone: (v) => !/^[6-9]\d{9}$/.test(v) ? "phone" : /^(\d)\1{9}$/.test(v) ? "fake" : "",
    email: (v) => { if (v.length > 120 || !/^[^\s@<>"'(),:;\\]+@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/.test(v) || /\.\.|^\.|\.@/.test(v)) return "email"; return TYPO[v.split("@")[1]] ? "typo" : ""; },
    addr: (v) => v.length < 5 || v.length > 160 || letters(v) < 3 || silly(v) || link(v) ? "addr" : "",
    near: (v) => v.length < 3 || v.length > 80 || letters(v) < 2 || silly(v) || link(v) ? "near" : "",
    pin: (v) => !/^[1-9]\d{5}$/.test(v) || /^(\d)\1{5}$/.test(v) ? "pin" : /^8[0-5]/.test(v) ? "" : "far",
    message: (v) => v.length < 5 || v.length > 1000 || letters(v) < 3 || silly(v.replace(/[.\s]+/g, " ")) ? "message" : "",
    password: (v, a = {}) => v.length < 8 || v.length > 72 ? "password" : EASY.test(v) ? "easy" : (a.phone && v.includes(a.phone)) || (a.email && v.toLowerCase() === a.email) ? "own" : "",
    utr: (v) => !v ? "" : !/^\d{12}$/.test(v) || /^(\d)\1{11}$/.test(v) ? "utr" : ""
  };
  const wrong = (kind, v, more) => typeof v !== "string" ? kind : R[kind](kind === "password" ? v : trim(v), more);
  // The message to show, or "". need = false lets an empty box pass.
  const say = (kind, raw, lang, need = true, more) => {
    const v = clean[kind] ? clean[kind](raw) : raw, t = T[lang]; if (kind !== "utr" && !String(v).trim()) return need ? t.need[kind] : "";
    const w = wrong(kind, v, more); return !w ? "" : w === "typo" ? t.typo(v.replace(/@.*/, "@" + TYPO[v.split("@")[1]])) : t[w];
  };
  // Checks a box when the customer leaves it, and clears the message as soon as it is right. boxes = { id: () => message }
  const watch = (boxes, mark) => Object.entries(boxes).forEach(([id, msg]) => {
    const e = document.getElementById(id); if (!e) return; const kind = id.split("-").pop();
    e.addEventListener("input", () => { const v = kind === "pin" ? digits(e.value).replace(/\D/g, "").slice(0, 6) : kind === "phone" ? digits(e.value).replace(/[^\d\s()+-]/g, "") : e.value; if (v !== e.value) e.value = v; if (e.getAttribute("aria-invalid") === "true" && !msg()) mark(id, ""); });
    e.addEventListener("change", () => { if (e.value.trim()) mark(id, msg()); });
  });
  return { clean, digits, wrong, say, watch, ok: (kind, v, more) => !wrong(kind, v, more) };
})();
