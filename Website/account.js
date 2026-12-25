// Log in, register, and the customer's own page. The password goes only to this website's server, which keeps a scrambled form of it.
(() => {
  const S = window.SITE, C = window.SHOP, $ = (id) => document.getElementById(id);
  const T = {
    hi: { wait: "खुल रहा है…", guest: "लॉग इन या नया अकाउंट", hello: (n) => n ? `नमस्ते, ${n}` : "नमस्ते", net: "अभी नहीं हो पाया। इंटरनेट देखकर फिर कोशिश कीजिए।", slow: "बहुत बार कोशिश हुई। थोड़ी देर बाद फिर कोशिश कीजिए।", wrong: "मोबाइल, ईमेल या पासवर्ड सही नहीं है।", old: "अभी का पासवर्ड सही नहीं है।", code: "कोड सही नहीं है या पुराना हो गया। दुकान से नया कोड लीजिए।", google: "Google से लॉग इन नहीं हुआ। फिर कोशिश कीजिए।", weak: "8 या ज़्यादा अक्षर का ऐसा पासवर्ड रखिए जो आसानी से न पकड़ा जाए।", taken: { phone: "इस मोबाइल नंबर का अकाउंट पहले से है। लॉग इन कीजिए।", email: "इस ईमेल का अकाउंट पहले से है। लॉग इन कीजिए।", google: "यह Google अकाउंट पहले से जुड़ा है।" }, name: "अपना नाम लिखिए।", phone: "10 अंकों का मोबाइल नंबर लिखिए।", email: "सही ईमेल लिखिए, जैसे naam@gmail.com", id: "मोबाइल नंबर या ईमेल लिखिए।", pw: "पासवर्ड लिखिए।", c6: "6 अंकों का कोड लिखिए।", pin: "6 अंकों का सही पिन कोड लिखिए, या खाली छोड़िए।", join: (e) => `${e} का अकाउंट पासवर्ड से बना है। Google जोड़ने के लिए उसका पासवर्ड एक बार लिखिए।`, saved: "सेव हो गया।", fix: "लॉग इन का नंबर बदलने के लिए दुकान से कहिए।", none: "अभी कोई ऑर्डर नहीं है। लॉग इन करके किए गए ऑर्डर यहाँ दिखेंगे।", shop: "पेड़ा ऑर्डर कीजिए", again: "फिर से ऑर्डर", pay: "पेमेंट कीजिए", paid: "पेमेंट मिल गया", due: "पेमेंट बाकी है", ready: "ऑर्डर तैयार है", check: "पेमेंट जाँची जा रही है", off: "रद्द", change: "पासवर्ड बदलिए", make: "पासवर्ड बनाइए", email1: "ईमेल", linked: "Google जुड़ा है", out: "आप लॉग आउट हो गए।" },
    en: { wait: "Opening…", guest: "Log in or register", hello: (n) => n ? `Namaste, ${n}` : "Namaste", net: "That did not work. Check the internet and try again.", slow: "Too many tries. Please wait a while and try again.", wrong: "The mobile number, email or password is not right.", old: "The current password is not right.", code: "The code is wrong or too old. Ask the shop for a new one.", google: "Google login did not work. Please try again.", weak: "Use 8 or more characters that are not easy to guess.", taken: { phone: "This mobile number already has an account. Please log in.", email: "This email already has an account. Please log in.", google: "This Google account is already connected." }, name: "Enter your name.", phone: "Enter a 10-digit mobile number.", email: "Enter a full email, like name@gmail.com", id: "Enter your mobile number or email.", pw: "Enter your password.", c6: "Enter the 6-digit code.", pin: "Enter a 6-digit PIN code, or leave it empty.", join: (e) => `The account for ${e} was made with a password. Enter that password once to connect Google.`, saved: "Saved.", fix: "Ask the shop if you need to change your login number.", none: "No orders yet. Orders you place while logged in appear here.", shop: "Order peda", again: "Order again", pay: "Pay now", paid: "Payment received", due: "Payment due", ready: "Order is ready", check: "Payment being checked", off: "Cancelled", change: "Change password", make: "Set a password", email1: "Email", linked: "Google connected", out: "You are logged out." }
  };
  const t = () => T[S.lang], FORMS = ["login", "signup", "reset", "join"]; let me, orders = [], open = "login", cred = null, note = "", ready = false, filled = false;
  const num = (v) => { const d = v.replace(/[\s()+-]/g, "").replace(/^(91|0)(?=\d{10}$)/, ""); return d; }, okNum = (p) => /^[6-9]\d{9}$/.test(p), okMail = (e) => /^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i.test(e);
  const post = async (path, body) => { const r = await fetch("/api/me/" + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }); return { code: r.status, ...await r.json().catch(() => ({})) }; };
  // Orders this phone already remembers can move into the account
  const kept = () => { const l = S.store.get("peda-me")?.orders || [], last = S.store.get("peda-order"); return [...(last ? [last] : []), ...l].map(({ key, token }) => ({ key, token })).slice(0, 20); };
  const mark = (id, msg) => { $(id + "-e").textContent = msg || ""; $(id).setAttribute("aria-invalid", !!msg); $(id).setAttribute("aria-describedby", id + "-e"); };
  const el = (to, tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; to.append(e); return e; };
  const why = (r, wrong) => r.error === "taken" ? t().taken[r.what] || t().net : r.error === "wrong" ? wrong || t().wrong : t()[{ slow: "slow", code: "code", weak: "weak", google: "google" }[r.error]] || t().net;
  // checks: [field id, message or ""]. Sends the form if all are fine.
  const form = (id, checks, send, wrong) => {
    const f = $(id), err = f.querySelector(".form-e"), ok = f.querySelector(".ok"), b = f.querySelector("button.btn");
    f.onsubmit = async (e) => {
      e.preventDefault(); if (b.disabled) return; err.textContent = ""; if (ok) ok.textContent = ""; let bad; checks().forEach(([k, m]) => { mark(k, m); if (m) bad ??= $(k); }); if (bad) return bad.focus();
      b.disabled = true; try { const r = await send(); if (r.code === 200) { f.querySelectorAll("[type=password]").forEach((x) => { x.value = ""; }); if (ok) ok.textContent = t().saved; } else if (r.code === 401 && r.error === "login") await load(); else err.textContent = why(r, wrong?.()); } catch { err.textContent = t().net; } b.disabled = false;
    };
  };
  const show = (k) => { open = k; FORMS.forEach((f) => { $(f).hidden = f !== k; }); $("tabs").hidden = k === "reset" || k === "join"; $("tabs").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.go === k)); $("g-box").hidden = !$("g-btn").childElementCount || k === "join" || k === "reset"; };
  const enter = async (r) => { if (r.code !== 200) return r; cred = null; note = ""; const next = new URLSearchParams(location.search).get("next"); S.inside(true); if (next === "checkout") { location.href = "checkout.html"; return r; } await load(); scrollTo(0, 0); $("title").focus(); return r; };
  const state = (b) => b.cancelled ? t().off : b.paid ? t().paid : b.claim ? t().check : t().due;
  const list = () => {
    const ul = $("orders"), was = new Set([...ul.querySelectorAll("details[open]")].map((d) => d.dataset.k)); ul.textContent = "";
    if (!orders.length) { const li = el(ul, "li"); li.style.padding = "18px 0"; el(li, "p", t().none); el(li, "a", t().shop, "btn dark").href = "peda.html"; return; }
    orders.forEach((o) => {
      const b = o.bill, d = el(el(ul, "li"), "details"), s = el(d, "summary"); d.dataset.k = o.key; d.open = was.has(o.key);
      el(s, "b", window.PAY.qty(b, S.lang)); el(s, "span", S.rupee(b.total)); el(s, "span", `${b.date.split("-").reverse().join("-")}, ${b.ref}`); el(s, "span", b.stage === "ready" ? t().ready : state(b));
      window.PAY.progress(d, b, S.lang); window.PAY.bell(el(d, "div", "", "bell"), o, b, (n) => { o.bill = n; list(); }, S.lang);
      el(d, "pre", window.PAY.bill(b, S.lang).replace(/\*/g, "")); const row = el(d, "div", "", "row"), again = el(row, "button", t().again, "btn dark"); again.type = "button";
      again.onclick = () => { S.clear(); (b.items || [{ id: S.products()[0].id, mode: b.mode, n: b.n }]).forEach((x) => S.add(x.id, x.mode, x.n)); location.href = "checkout.html"; };
      if (b.pay === "upi" && !b.paid && !b.claim && !b.denied && !b.cancelled && b.date >= new Date(Date.now() + 198e5).toISOString().slice(0, 10)) { const p = el(row, "button", t().pay, "btn"); p.type = "button"; p.onclick = () => { S.store.set("peda-order", { key: o.key, token: o.token, at: Date.now() }); location.href = "checkout.html"; }; }
    });
  };
  const draw = () => {
    $("title").textContent = me ? t().hello(me.name) : t().guest; $("wait").textContent = !ready ? t().wait : note ? t()[note] : ""; $("guest").hidden = !ready || !!me; $("home").hidden = !ready || !me; if (!me) { show(open); if (cred) $("join-t").textContent = t().join(cred.email); return; }
    list(); $("ask-phone").hidden = !!me.phone; $("d-phone").readOnly = !!me.phone; $("d-fix").textContent = me.phone ? t().fix : "";
    $("d-email").textContent = me.email ? `${t().email1}: ${me.email}${me.google ? ` (${t().linked})` : ""}` : ""; $("pass-h").textContent = me.password ? t().change : t().make; $("p-old-f").hidden = $("x-old-f").hidden = !me.password; $("p-user").value = me.phone || me.email;
    const z = $("d-zone"), at = filled ? z.value : me.zone; z.textContent = ""; [S.t().pickup, ...C.delivery.map((x, i) => `${S.t().home}, ${i ? C.delivery[i - 1].km : 0}-${x.km} km (${S.rupee(x.charge)})`)].forEach((x, i) => z.add(new Option(x, i))); z.value = C.delivery[at - 1] ? at : 0;
    if (!filled) { filled = true; $("d-name").value = me.name; $("d-phone").value = me.tel; $("d-addr").value = me.addr; $("d-near").value = me.near; $("d-pin").value = me.pin; }
  };
  const load = async () => {
    try { const r = await fetch("/api/me/get", { cache: "no-store", signal: AbortSignal.timeout(10000) }); if (!r.ok) throw new Error(r.status); const d = await r.json(); me = d.me; orders = d.orders || []; filled = false; if (note === "net") note = ""; S.inside(!!me); } catch { me = null; note = "net"; }
    ready = true; draw(); if (!me) google();
  };
  const viaGoogle = async (more) => { const r = await post("google", { credential: cred.credential, orders: kept(), ...more }); if (r.error === "link") { cred.email = r.email; show("join"); draw(); $("j-pw").focus(); } return enter(r); };
  // Google's own button. It is only loaded on this page, and only when the shop has set up a Google client ID.
  let asked = false;
  const google = () => {
    if (!C.googleClientId || asked) return; asked = true; const s = document.createElement("script"); s.src = "https://accounts.google.com/gsi/client"; s.onload = () => {
      const g = window.google?.accounts?.id; if (!g) return; $("g-box").hidden = false;
      g.initialize({ client_id: C.googleClientId, callback: async (x) => { cred = { credential: x.credential, email: "" }; note = ""; draw(); try { const r = await viaGoogle({}); if (r.code !== 200 && r.error !== "link") { cred = null; note = ["google", "slow"].includes(r.error) ? r.error : "net"; draw(); } } catch { cred = null; note = "net"; draw(); } } });
      const width = Math.min(400, Math.max(200, $("g-btn").clientWidth)); g.renderButton($("g-btn"), { theme: "outline", size: "large", text: "continue_with", locale: S.lang, width });
    }; document.head.append(s);
  };
  form("login", () => { const v = $("l-id").value.trim(); return [["l-id", okNum(num(v)) || okMail(v) ? "" : t().id], ["l-pw", $("l-pw").value ? "" : t().pw]]; }, async () => { const v = $("l-id").value.trim(); return enter(await post("login", { login: okNum(num(v)) ? num(v) : v, password: $("l-pw").value, orders: kept() })); });
  form("signup", () => [["s-name", $("s-name").value.trim() ? "" : t().name], ["s-phone", okNum(num($("s-phone").value)) ? "" : t().phone], ["s-email", okMail($("s-email").value.trim()) ? "" : t().email], ["s-pw", $("s-pw").value.length >= 8 ? "" : t().weak]], async () => enter(await post("signup", { name: $("s-name").value.trim(), phone: num($("s-phone").value), email: $("s-email").value.trim(), password: $("s-pw").value, orders: kept() })));
  form("reset", () => [["r-phone", okNum(num($("r-phone").value)) ? "" : t().phone], ["r-code", /^\d{6}$/.test($("r-code").value.trim()) ? "" : t().c6], ["r-pw", $("r-pw").value.length >= 8 ? "" : t().weak]], async () => enter(await post("reset", { phone: num($("r-phone").value), code: $("r-code").value.trim(), password: $("r-pw").value })));
  form("join", () => [["j-pw", $("j-pw").value ? "" : t().pw]], () => viaGoogle({ password: $("j-pw").value }), () => t().old);
  form("details", () => [["d-name", $("d-name").value.trim() ? "" : t().name], ["d-phone", me.phone || !$("d-phone").value.trim() || okNum(num($("d-phone").value)) ? "" : t().phone], ["d-pin", /^([1-9]\d{5})?$/.test($("d-pin").value.replace(/\s/g, "")) ? "" : t().pin]], async () => { const r = await post("save", { name: $("d-name").value.trim(), addr: $("d-addr").value.trim(), near: $("d-near").value.trim(), pin: $("d-pin").value.replace(/\s/g, ""), zone: +$("d-zone").value, phone: me.phone ? "" : num($("d-phone").value), orders: kept() }); if (r.code === 200) { me = r.me; filled = false; draw(); } return r; });
  form("pass", () => [["p-old", !me.password || $("p-old").value ? "" : t().pw], ["p-new", $("p-new").value.length >= 8 ? "" : t().weak]], async () => { const r = await post("password", { old: $("p-old").value, password: $("p-new").value }); if (r.code === 200) { me.password = true; draw(); } return r; }, () => t().old);
  form("del", () => [["x-old", !me.password || $("x-old").value ? "" : t().pw]], async () => { const r = await post("remove", { old: $("x-old").value }); if (r.code === 200) left(); return r; }, () => t().old);
  const left = () => { try { localStorage.removeItem("peda-order"); } catch { /* nothing saved */ } me = null; orders = []; $("orders").textContent = ""; document.querySelectorAll("#home input:not([type=checkbox]),#home textarea").forEach((x) => { x.value = ""; }); $("del").hidden = true; open = "login"; note = "out"; S.inside(false); draw(); google(); scrollTo(0, 0); };
  $("logout").onclick = async () => { try { const r = await post("logout", {}); if (r.code !== 200 && r.code !== 401) throw new Error(r.code); left(); } catch { note = "net"; draw(); scrollTo(0, 0); } };
  $("mine-new").onclick = async () => { const e = $("join").querySelector(".form-e"); e.textContent = ""; try { const r = await viaGoogle({ mine: true }); if (r.code !== 200) e.textContent = why(r); } catch { e.textContent = t().net; } };
  $("del-open").onclick = () => { $("del").hidden = !$("del").hidden; $("del-open").setAttribute("aria-expanded", !$("del").hidden); };
  document.querySelectorAll("[data-go]").forEach((b) => { b.onclick = () => { note = ""; show(b.dataset.go); draw(); $(b.dataset.go).querySelector("input").focus(); }; });
  document.querySelectorAll("[data-show]").forEach((c) => { c.onchange = () => { c.closest("form").querySelectorAll("input[autocomplete$=password]").forEach((x) => { x.type = c.checked ? "text" : "password"; }); }; });
  // Coming back to this page shows the newest order status
  const again = async () => { if (document.hidden || !me || !orders.some((o) => ["new", "accepted", "ready"].includes(o.bill.stage))) return; try { const d = await (await fetch("/api/me/get", { cache: "no-store" })).json(); if (!me || !d.me) return; const was = JSON.stringify(orders); orders = d.orders; if (JSON.stringify(orders) !== was) list(); } catch { /* next time */ } };
  document.addEventListener("visibilitychange", again); setInterval(again, 60000);
  $("title").tabIndex = -1; let was = ""; S.on(() => { if (was !== S.lang) { was = S.lang; document.querySelectorAll(".acct .err,.acct .ok").forEach((e) => { e.textContent = ""; }); } draw(); }); load();
})();
