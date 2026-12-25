(() => {
  const $ = (id) => document.getElementById(id), rupee = (n) => "₹" + n.toLocaleString("en-IN");
  const T = {
    hi: { gone: "जानकारी हटाई गई", walk: "दुकान पर आए ग्राहक", shop: "दुकान की बिक्री", wrong: "गलत एंट्री हटाइए", sureWrong: "यह बिक्री जोड़ से हटानी है?", says: "ग्राहक ने कहा: पेमेंट कर दिया", noUtr: "UTR नहीं दिया", look: "पहले बैंक या UPI ऐप में रकम देखिए।", dup: "ध्यान दीजिए: यही UTR दूसरे ऑर्डर में भी है।", nopay: "पैसे नहीं मिले", sureNo: "ग्राहक को दिखेगा कि पेमेंट नहीं मिला। आगे बढ़ें?", denied: "पेमेंट नहीं मिला", today: "आज", next: "आगे के", past: "पुराने", none: "यहाँ कोई ऑर्डर नहीं है।", bad: "पासवर्ड सही नहीं है।", slow: "बहुत बार गलत पासवर्ड डाला गया। 15 मिनट बाद कोशिश कीजिए।", off: "एडमिन अभी चालू नहीं है। Netlify में ADMIN_PASSWORD जोड़िए।", net: "इंटरनेट या सर्वर में दिक्कत है। फिर कोशिश कीजिए।", again: "यह ऑर्डर पहले ही बदल चुका है। नई जानकारी दिखाई गई है।", due: "पेमेंट बाकी", paid: "मिल गया", late: "तारीख निकल गई", pick: "दुकान से लेंगे", need: "कब चाहिए", accept: "ऑर्डर लीजिए", ready: "तैयार है", gave: "दे दिया", cash: "नकद मिला", upi: "UPI से मिला", wa: "WhatsApp पर बिल", sms: "SMS से बिल", call: "कॉल", cancel: "रद्द कीजिए", undo: "वापस लाइए", sure: "यह ऑर्डर रद्द करना है?", refund: "इसका पेमेंट मिल चुका है। पैसे ग्राहक को वापस करने होंगे। फिर भी रद्द करना है?", kg: "किलो", pc: "पीस", nil: "कुछ नहीं", st: { new: "नया", accepted: "ले लिया", ready: "तैयार", done: "दे दिया", cancelled: "रद्द" } },
    en: { gone: "Details deleted", walk: "Walk-in customer", shop: "Shop sale", wrong: "Remove wrong entry", sureWrong: "Remove this sale from the totals?", says: "Customer says they have paid", noUtr: "no UTR given", look: "Check the amount in your bank or UPI app first.", dup: "Careful: another order has the same UTR.", nopay: "Money not received", sureNo: "The customer will see that the payment was not received. Continue?", denied: "Payment not received", today: "Today", next: "Upcoming", past: "Past", none: "No orders here.", bad: "That password is not right.", slow: "Too many wrong passwords. Try again in 15 minutes.", off: "Admin is not switched on yet. Add ADMIN_PASSWORD in Netlify.", net: "There is a problem with the internet or server. Try again.", again: "This order had already changed. The latest details are shown.", due: "Payment due", paid: "Paid", late: "Date has passed", pick: "Pickup from the shop", need: "Needed", accept: "Accept order", ready: "Mark as ready", gave: "Mark as given", cash: "Cash received", upi: "UPI received", wa: "Bill on WhatsApp", sms: "Bill by SMS", call: "Call", cancel: "Cancel", undo: "Bring back", sure: "Cancel this order?", refund: "This order is already paid. You will need to return the money to the customer. Cancel anyway?", kg: "kg", pc: "pieces", nil: "Nothing", st: { new: "New", accepted: "Accepted", ready: "Ready", done: "Given", cancelled: "Cancelled" } }
  };
  const LIVE = window.ALERTS;
  let mark = "", checks = 0;
  let lang = "hi", tab = "today", orders = [], today = "", note = "", timer;
  try { if (localStorage.getItem("peda-lang") === "en") lang = "en"; } catch { /* private browsing */ }
  const t = () => T[lang], dmy = (s) => s.split("-").reverse().join("-");
  const api = async (what, body) => { const r = await fetch("/api/admin/" + what, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : { cache: "no-store" }); return { code: r.status, data: await r.json().catch(() => ({})) }; };
  const open = (o) => !["done", "cancelled"].includes(o.status);
  // A started online payment that never finished is not an order yet
  const real = () => orders.filter((o) => o.pay !== "online" || o.paid);
  const group = (o) => o.date > today ? "next" : o.date === today || open(o) ? "today" : "past";
  const el = (to, tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; to.append(e); return e; };
  const draw = () => {
    const all = real(), mine = all.filter((o) => group(o) === tab), live = mine.filter((o) => o.status !== "cancelled"), add = (l, f) => l.reduce((s, o) => s + f(o), 0);
    const make = all.filter((o) => group(o) === "today" && ["new", "accepted"].includes(o.status)), g = add(make, (o) => o.mode === "kg" ? o.n : 0), p = add(make, (o) => o.mode === "pc" ? o.n : 0);
    $("s-make").textContent = [g && `${g / 1000} ${t().kg}`, p && `${p.toLocaleString("en-IN")} ${t().pc}`].filter(Boolean).join(" + ") || t().nil;
    $("s-got").textContent = rupee(add(live, (o) => o.paid ? o.total : 0)); $("s-due").textContent = rupee(add(live, (o) => o.paid ? 0 : o.total));
    document.querySelectorAll("#tabs button").forEach((b) => { const k = b.dataset.t; b.textContent = `${t()[k]} (${all.filter((o) => group(o) === k).length})`; b.setAttribute("aria-pressed", k === tab); });
    const fresh = all.filter((o) => o.status === "new").length; document.title = (fresh ? `(${fresh}) ` : "") + "Admin | Dubey Peda Palace";
    $("msg").textContent = note || (mine.length ? "" : t().none); $("list").textContent = "";
    mine.sort((a, b) => tab === "past" ? b.key.localeCompare(a.key) : (b.status === "new") - (a.status === "new") || (a.status === "new" ? b.created - a.created : open(b) - open(a) || a.date.localeCompare(b.date) || a.created - b.created)).forEach((o) => {
      const a = el($("list"), "article", "", "o" + (open(o) ? "" : " off")), l = el(a, "div"), i = el(a, "div", "", "info"), s = el(a, "div", "", "sum"), d = el(a, "div", "", "do");
      a.dataset.key = o.key;       el(l, "h2", window.PAY.qty(o, lang)); el(l, "p", `${o.ref}, ${o.source === "shop" ? t().shop + ", " : ""}${t().st[o.status]}`, "no");
      el(i, "p", o.name || (o.source === "shop" ? t().walk : t().gone), "who"); if (o.phone) el(i, "p", `${o.phone.slice(0, 5)} ${o.phone.slice(5)}`); el(i, "p", `${t().need}: ${dmy(o.date)}`); if (o.date < today && open(o)) el(i, "p", t().late, "late"); el(i, "p", o.km ? o.addr : t().pick);
      if (o.claim && !o.paid) {
        const c = el(i, "div", "", "claimed"); el(c, "b", `${t().says} (${o.claim.utr ? "UTR " + o.claim.utr : t().noUtr})`); el(c, "p", t().look);
        if (o.claim.utr && orders.some((x) => x.key !== o.key && x.claim?.utr === o.claim.utr)) el(c, "p", t().dup, "late");
      } else if (o.denied && !o.paid) el(i, "p", t().denied, "late");
      el(s, "b", rupee(o.total)); el(s, "span", o.paid ? `${t().paid}: ${window.PAY.way(o.paid.method, lang)}` : t().due, "tag" + (o.paid ? " ok" : ""));
      const act = (text, body, cls, ask) => { const b = el(d, "button", text, cls); b.type = "button"; b.onclick = async () => { if (ask && !window.confirm(ask)) return; d.querySelectorAll("button").forEach((x) => { x.disabled = true; }); await update({ key: o.key, ...body }); }; };
      const step = { new: ["accept", "accepted"], accepted: ["ready", "ready"], ready: ["gave", "done"] }[o.status]; if (step) act(t()[step[0]], { status: step[1] }, "main");
      if (o.status !== "cancelled") {
        if (!o.paid) { act(t().cash, { received: "cash" }); act(t().upi, { received: "upi" }, o.claim ? "main" : ""); if (o.claim) act(t().nopay, { received: "none" }, "", t().sureNo); }
        if (o.phone) { const wa = el(d, "a", t().wa); wa.href = `https://wa.me/91${o.phone}?text=${encodeURIComponent(window.PAY.bill(o, o.lang))}`; wa.target = "_blank"; wa.rel = "noopener noreferrer";
        el(d, "a", t().sms).href = `sms:+91${o.phone}?body=${encodeURIComponent(window.PAY.sms(o))}`; }
      }
      if (o.phone) el(d, "a", t().call).href = "tel:+91" + o.phone;
      if (o.source === "shop" && o.status === "done") act(t().wrong, { status: "cancelled" }, "no-go", t().sureWrong);
      if (open(o)) act(t().cancel, { status: "cancelled" }, "no-go", o.paid ? t().refund : t().sure); if (o.status === "cancelled") act(t().undo, { status: "new" });
    });
  };
  const show = (inside) => { $("login").hidden = inside; $("desk").hidden = !inside; $("out").hidden = !inside; clearInterval(timer); if (inside) timer = setInterval(check, 30000); else { LIVE.clear(); mark = ""; window.OWNER.clear(); orders = []; $("list").textContent = ""; document.title = "Admin | Dubey Peda Palace"; } };
  const load = async () => {
    try {
      const r = await api("orders"); if (r.code === 401) return show(false);
      if (r.code === 503) { show(false); $("pw-e").textContent = t().off; return; } if (r.code !== 200) throw new Error(r.code);
      ({ orders, today } = r.data); note = ""; if ($("desk").hidden) show(true); LIVE.orders(real()); LIVE.checked(true); draw(); return true;
    } catch { note = t().net; if ($("desk").hidden) { show(false); $("pw-e").textContent = note; } else draw(); }
  };
  // Every 30 seconds, also when another tab is in front. Orders are loaded only if something changed.
  const check = async () => {
    if ($("desk").hidden) return;
    try {
      const r = await api("check"); if (r.code === 401) return show(false); if (r.code !== 200) throw new Error(r.code);
      if (r.data.mark !== mark || ++checks % 20 === 0) { if (await load()) { mark = r.data.mark; if (!document.hidden) window.OWNER.refresh(); } } else { LIVE.checked(true); if (note === t().net) { note = ""; draw(); } }
    } catch { LIVE.checked(false); }
    LIVE.again();
  };
  document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });
  LIVE.onSee((o) => { document.querySelector("#views [data-v=work]").click(); tab = group(o); note = ""; draw(); const a = [...document.querySelectorAll(".o")].find((x) => x.dataset.key === o.key); if (a) { a.scrollIntoView({ block: "center" }); a.classList.add("fresh"); } });
  const update = async (body) => {
    try { const r = await api("update", body); if (r.code === 401) return show(false); if (!r.data.order) throw new Error(r.code); orders = orders.map((o) => o.key === body.key ? r.data.order : o); note = r.code === 409 ? t().again : ""; } catch { note = t().net; }
    draw();
  };
  const words = () => { document.documentElement.lang = lang; document.querySelectorAll("[data-en]").forEach((e) => { e.dataset.hi ??= e.textContent; e.textContent = e.dataset[lang]; }); $("lang").textContent = lang === "hi" ? "English" : "हिन्दी"; $("pw-e").textContent = ""; note = ""; draw(); window.OWNER.lang(lang); LIVE.lang(lang); };
  $("lang").onclick = () => { lang = lang === "hi" ? "en" : "hi"; try { localStorage.setItem("peda-lang", lang); } catch { /* private browsing */ } words(); };
  $("tabs").onclick = (e) => { const b = e.target.closest("button"); if (b) { tab = b.dataset.t; note = ""; draw(); } };
  $("out").onclick = async () => { try { await api("logout", {}); show(false); } catch { note = t().net; draw(); } };
  $("login").onsubmit = async (e) => { e.preventDefault(); $("pw-e").textContent = ""; try { const r = await api("login", { password: $("pw").value }); $("pw").value = ""; if (r.code === 200) return load(); $("pw-e").textContent = r.code === 429 ? t().slow : r.code === 503 ? t().off : r.code === 401 ? t().bad : t().net; } catch { $("pw-e").textContent = t().net; } $("pw").focus(); };
  window.OWNER.onOut(() => show(false)); window.name = "peda-admin"; words(); load();
})();
