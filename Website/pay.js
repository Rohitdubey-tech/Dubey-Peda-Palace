// Online payment and automatic bill. The bill only shows after the server confirms the payment.
window.PAY = (() => {
  const C = window.SHOP, $ = (id) => document.getElementById(id);
  const T = {
    hi: { stock: "आपकी चुनी हुई कोई चीज़ अभी ख़त्म हो गई। कार्ट खोलकर उसे हटाइए।", newPrice: "कीमत अभी बदली है। नई कुल रकम देखकर फिर से ऑर्डर भेजिए।", shut: "अभी वेबसाइट से ऑर्डर बंद हैं। दुकान पर कॉल कीजिए।", claimT: "पेमेंट करने के बाद", utr: "12 अंकों का UPI ट्रांज़ैक्शन नंबर (मिल जाए तो)", utrBad: "नंबर 12 अंकों का होना चाहिए। न मिले तो खाली छोड़ दीजिए।", steps: { new: "ऑर्डर मिला", accepted: "बन रहा है", ready: "तैयार", done: "दे दिया" }, isReady: (h) => h ? "आपका ऑर्डर तैयार है। दुकान इसे आपके पते पर पहुँचाएगी।" : "आपका ऑर्डर तैयार है। दुकान से ले जाइए।", bell: "तैयार होने पर मुझे बताइए", bellOn: "तैयार होते ही इस ऑर्डर की सूचना आएगी।", bellOff: "सूचना बंद कीजिए", bellNo: "सूचना की अनुमति बंद है। ब्राउज़र की सेटिंग में इसे चालू कीजिए, या यह पेज खुला रखिए।", bellNone: "यह ब्राउज़र बंद होने पर सूचना नहीं दे सकता। यह पेज खुला रखिए या बाद में फिर देखिए।", bellBad: "सूचना चालू नहीं हुई। फिर कोशिश कीजिए, या यह पेज खुला रखिए।", claimGo: "मैंने पेमेंट कर दिया", claimAny: "स्क्रीनशॉट के बिना भेजिए", shotT: "पेमेंट का स्क्रीनशॉट", shot: "स्क्रीनशॉट चुनिए", shotNew: "दूसरा स्क्रीनशॉट चुनिए", shotHint: "जिसमें रकम, तारीख और UPI ट्रांज़ैक्शन नंबर दिखे। इसे सिर्फ़ दुकान और वेबसाइट सँभालने वाले देख सकते हैं।", shotWait: "तस्वीर तैयार हो रही है…", shotOk: "स्क्रीनशॉट जुड़ गया। अब नीचे का बटन दबाइए।", shotBad: "यह तस्वीर नहीं खुली। कोई और स्क्रीनशॉट चुनिए।", shotAsk: "पेमेंट का स्क्रीनशॉट जोड़िए, ताकि दुकान जल्दी जाँच सके। न हो तो बटन फिर से दबाइए।", claimBad: "जानकारी नहीं पहुँची। फिर कोशिश कीजिए।", checking: "पेमेंट जाँची जा रही है", checkNote: "दुकान पैसे देखकर पुष्टि करेगी। फिर यह बिल अपने आप बदल जाएगा। दोबारा पेमेंट मत कीजिए।", denied: "दुकान को पेमेंट नहीं मिला। कृपया दुकान पर कॉल कीजिए।", gone: "ऑर्डर रद्द हो गया", saving: "ऑर्डर भेजा जा रहा है…", noSave: "ऑर्डर नहीं पहुँचा। फिर कोशिश कीजिए या दुकान पर कॉल कीजिए।", placed: "ऑर्डर मिल गया", due: "पेमेंट बाकी है", on: "बिल की तारीख", helloCash: "नमस्ते! मैंने ऑर्डर दिया है।", noteCash: "दुकान को आपका ऑर्डर मिल गया है। चाहें तो बिल WhatsApp पर भी भेज दीजिए।", busy: "पेमेंट पेज खुल रहा है…", fail: "पेमेंट पेज नहीं खुला। फिर कोशिश कीजिए या दुकान पर कॉल कीजिए।", closed: "पेमेंट नहीं हुआ। आप फिर कोशिश कर सकते हैं।", check: "पेमेंट की पुष्टि हो रही है…", wait: "पेमेंट की पुष्टि अभी नहीं हुई है।", again: "दोबारा पेमेंट मत कीजिए। थोड़ी देर में फिर जाँचिए, या यह पेमेंट ID लेकर दुकान पर कॉल कीजिए:", retry: "फिर जाँचिए", done: "पेमेंट मिल गया", bill: "बिल", no: "बिल नंबर", paidOn: "पेमेंट की तारीख", need: "ऑर्डर की तारीख", name: "नाम", phone: "मोबाइल", addr: "डिलीवरी का पता", spot: "लोकेशन", open: "नक्शे पर देखिए", pick: "दुकान से लेंगे", peda: "पेड़ा", fee: "डिलीवरी", total: "कुल", paid: "पेमेंट मिल गया", id: "पेमेंट ID", wa: "बिल WhatsApp पर भेजिए", save: "बिल सेव या प्रिंट कीजिए", note: "दुकान को आपका ऑर्डर मिल गया है। WhatsApp पर भेजने से बिल आपकी चैट में रहेगा।", kg: "किलो", g: "ग्राम", pc: "पीस", shop: "दुबे पेड़ा पैलेश", place: "सलेमपुर बाज़ार, आरा, भोजपुर, बिहार", hello: "नमस्ते! मैंने ऑर्डर देकर पेमेंट कर दिया है।", card: "कार्ड" },
    en: { stock: "Something you chose has just gone out of stock. Open the cart and remove it.", newPrice: "The price has just changed. Check the new total, then place your order again.", shut: "Online orders are closed right now. Please call the shop.", claimT: "After you pay", utr: "12-digit UPI transaction number (if you can find it)", utrBad: "The number should have 12 digits. Leave it empty if you cannot find it.", steps: { new: "Received", accepted: "Being made", ready: "Ready", done: "Given" }, isReady: (h) => h ? "Your order is ready. The shop will bring it to your address." : "Your order is ready. Please collect it from the shop.", bell: "Tell me when it is ready", bellOn: "You will get a notification when this order is ready.", bellOff: "Turn off", bellNo: "Notifications are blocked. Allow them in your browser settings, or keep this page open.", bellNone: "This browser cannot notify you once it is closed. Keep this page open, or check again later.", bellBad: "Notifications did not turn on. Try again, or keep this page open.", claimGo: "I have paid", claimAny: "Send without a screenshot", shotT: "Payment screenshot", shot: "Choose screenshot", shotNew: "Choose another screenshot", shotHint: "It should show the amount, date and UPI transaction number. Only the shop and its website manager can see it.", shotWait: "Preparing the picture…", shotOk: "Screenshot added. Now press the button below.", shotBad: "This picture did not open. Choose another screenshot.", shotAsk: "Add your payment screenshot so the shop can check faster. If you do not have one, press the button again.", claimBad: "That did not go through. Please try again.", checking: "Payment being checked", checkNote: "The shop will check the money and confirm. This bill then updates by itself. Do not pay again.", denied: "The shop has not received your payment. Please call the shop.", gone: "Order cancelled", saving: "Sending your order…", noSave: "Your order did not go through. Please try again or call the shop.", placed: "Order received", due: "Payment due", on: "Bill date", helloCash: "Namaste! I have placed an order.", noteCash: "The shop has your order. You can also send the bill on WhatsApp.", busy: "Opening the payment page…", fail: "The payment page did not open. Please try again or call the shop.", closed: "Payment was not made. You can try again.", check: "Confirming your payment…", wait: "Your payment is not confirmed yet.", again: "Do not pay again. Check again in a little while, or call the shop with this payment ID:", retry: "Check again", done: "Payment received", bill: "Bill", no: "Bill number", paidOn: "Paid on", need: "Order for", name: "Name", phone: "Mobile", addr: "Deliver to", spot: "Location", open: "Open on the map", pick: "Pickup from the shop", peda: "Peda", fee: "Delivery", total: "Total", paid: "Paid", id: "Payment ID", wa: "Send bill on WhatsApp", save: "Save or print bill", note: "The shop has your order. Send it on WhatsApp to keep the bill in your chat.", kg: "kg", g: "g", pc: "pieces", shop: "Dubey Peda Palace", place: "Salempur Bazar, Arrah, Bhojpur, Bihar", hello: "Namaste! I have placed an order and paid online.", card: "Card" }
  };
  let lang = "hi", state = null, busy = false;
  const t = () => T[lang], rupee = (n) => "₹" + n.toLocaleString("en-IN"), dmy = (s) => s.split("-").reverse().join("-");
  const post = async (path, body) => { const r = await fetch("/api/pay/" + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }); if (!r.ok) throw Object.assign(new Error(r.status), { why: r.status === 409 ? (await r.json().catch(() => ({}))).error : "" }); return r.json(); };
  const load = () => window.Razorpay ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement("script"); s.src = "https://checkout.razorpay.com/v1/checkout.js"; s.onload = ok; s.onerror = () => { s.remove(); no(new Error("script")); }; document.head.append(s); });
  const one = (b) => b.mode === "pc" ? `${b.n.toLocaleString("en-IN")} ${t().pc}` : b.n < 1000 ? `${b.n} ${t().g}` : `${b.n / 1000} ${t().kg}`;
  // Older orders have no product list: they are all peda
  const parts = (b) => b.items?.length ? b.items.map((x) => ({ ...x, name: x.name?.[lang] || x.name?.hi || t().peda })) : [{ mode: b.mode, n: b.n, price: b.peda, name: t().peda }];
  const qty = (b) => b.items?.length ? parts(b).map((x) => `${x.name} ${one(x)}`).join(" + ") : one(b);
  const way = (m) => ({ upi: "UPI", card: t().card }[m] || (m || "").replace(/^./, (c) => c.toUpperCase()));
  const rows = (b) => [[t().no, b.ref], [b.paid ? t().paidOn : t().on, new Date((b.paid ? b.paid.at : b.created) * 1000).toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata" }).replace(/\//g, "-")], [t().need, dmy(b.date)], [t().name, b.name], [t().phone, b.phone], b.km ? [t().addr, b.addr] : ["", t().pick]];
  const costs = (b) => [...parts(b).map((x) => [`${x.name}, ${one(x)}`, rupee(x.price)]), ...(b.km ? [[t().fee, rupee(b.fee)]] : [])];
  const status = (b) => b.paid ? `${t().paid}: ${way(b.paid.method)}${b.paid.id ? `. ${t().id}: ${b.paid.id}` : ""}` : b.claim ? t().checking + (b.claim.utr ? `. UTR: ${b.claim.utr}` : "") : t().due;
  // Opens the customer's spot in any maps app
  const map = (at) => `https://www.google.com/maps/search/?api=1&query=${at.lat},${at.lng}`;
  const bill = (b) => [`*${t().shop}*`, ...rows(b).map(([k, v]) => k ? `${k}: ${v}` : v), ...(b.at && b.km ? [`${t().spot}: ${map(b.at)}`] : []), "", ...costs(b).map(([k, v]) => `${k}: ${v}`), `*${t().total}: ${rupee(b.total)}*`, status(b)].join("\n");
  const words = (b) => (b.paid ? t().hello : t().helloCash) + "\n\n" + bill(b);
  const sms = (b) => `Dubey Peda Palace: Bill ${b.ref}. ${as("en", () => parts(b)).map((x) => `${x.name} ${x.mode === "pc" ? x.n + " pcs" : x.n < 1000 ? x.n + " g" : x.n / 1000 + " kg"} Rs ${x.price}`).join(", ")}${b.km ? `, delivery Rs ${b.fee}` : ""}. Total Rs ${b.total}, ${b.paid ? "PAID" : "NOT PAID"}. Thank you! Help: ${C.phones[0]}`;
  const as = (l, fn) => { const old = lang; lang = l; const r = fn(); lang = old; return r; };
  // How far the order has got. The shop moves it along in admin.
  const STAGES = ["new", "accepted", "ready", "done"];
  const progress = (to, b) => {
    const at = STAGES.indexOf(b.stage); if (at < 0) return; const ol = document.createElement("ol"); ol.className = "prog";
    STAGES.forEach((k, i) => { const li = document.createElement("li"); li.textContent = t().steps[k]; if (i <= at) li.className = "on"; if (i === at) li.setAttribute("aria-current", "step"); ol.append(li); }); to.append(ol);
    if (b.stage === "ready") { const p = document.createElement("p"); p.className = "is-ready"; p.textContent = t().isReady(b.km); to.append(p); }
  };
  // Asks the browser for permission only when the customer presses the button
  const bytes = (x) => Uint8Array.from(atob(x.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
  const bell = (box, m, b, done) => {
    if (!["new", "accepted"].includes(b.stage)) return box.remove(); const l = lang, who = { key: m.key, token: m.token };
    const p = (text) => { const e = document.createElement("p"); e.textContent = text; box.append(e); return e; }, btn = (text, cls, fn) => { const e = document.createElement("button"); e.type = "button"; e.className = cls; e.textContent = text; e.onclick = async () => { e.disabled = true; msg.textContent = ""; try { await fn(); } catch { msg.textContent = as(l, () => t().bellBad); } e.disabled = false; }; box.append(e); return e; };
    let msg; const line = () => { msg = p(""); msg.setAttribute("role", "status"); };
    if (b.bell) { p(t().bellOn); btn(t().bellOff, "plainb", async () => done((await post("notify", { ...who, off: true })).bill)); return line(); }
    if (!("serviceWorker" in navigator && "PushManager" in window && "Notification" in window)) return p(t().bellNone); if (Notification.permission === "denied") return p(t().bellNo);
    btn(t().bell, "btn line", async () => {
      if (await Notification.requestPermission() !== "granted") { msg.textContent = as(l, () => t().bellNo); return; }
      const [reg, { pub }] = await Promise.all([navigator.serviceWorker.register("sw.js?lang=" + l).then(() => navigator.serviceWorker.ready), post("notify", who)]), opt = { userVisibleOnly: true, applicationServerKey: bytes(pub) };
      let sub; try { sub = await reg.pushManager.subscribe(opt); } catch { await (await reg.pushManager.getSubscription())?.unsubscribe(); sub = await reg.pushManager.subscribe(opt); }
      done((await post("notify", { ...who, endpoint: sub.endpoint })).bill);
    }); line();
  };
  const draw = () => {
    const box = $("receipt"); box.hidden = !state; box.textContent = ""; if (!state) return; if (state.bill) window.ME?.update(state.bill);
    const add = (to, tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; to.append(e); return e; };
    const button = (to, text, cls, fn) => { const b = add(to, "button", text, "btn " + cls); b.type = "button"; b.onclick = fn; return b; };
    if (!state.bill) {
      const w = add(box, "div", "", "slip"); add(w, "h2", state.waiting ? t().wait : t().check); if (!state.waiting) return;
      add(w, "p", t().again, "wait"); add(w, "p", state.proof.razorpay_payment_id, "ref"); button(w, t().retry, "", confirm); return;
    }
    const b = state.bill, s = add(box, "div", "", "slip"), h = add(s, "div", "", "slip-h"), l = add(h, "div");
    add(l, "h2", t().shop); add(l, "p", t().place); if (C.fssai) add(l, "p", "FSSAI: " + C.fssai); add(h, "b", b.cancelled ? t().gone : b.paid ? t().done : b.claim ? t().checking : ["accepted", "ready", "done"].includes(b.stage) ? t().steps[b.stage] : t().placed, "stamp" + (b.paid ? "" : " wait"));
    progress(s, b); if (mine?.key === `${b.date}/${b.ref}`) bell(add(s, "div", "", "bell"), mine, b, (n) => { state = { bill: n }; draw(); });
    const line = (d, [k, v], cls) => { const r = add(d, "div", "", cls); add(r, "dt", k); add(r, "dd", v); };
    const d1 = add(s, "dl", "", "who"); rows(b).forEach((r) => line(d1, r)); if (b.at && b.km) { line(d1, [t().spot, ""]); const m = add(d1.lastChild.lastChild, "a", t().open); m.href = map(b.at); m.target = "_blank"; m.rel = "noopener"; }
    const d2 = add(s, "dl", "", "cost"); costs(b).forEach((r) => line(d2, r)); line(d2, [t().total, rupee(b.total)], "sum");
    add(s, "p", status(b), "pid");
    const a = add(box, "div", "", "acts");
    button(a, t().wa, "", () => window.open(`https://wa.me/${C.whatsapp}?text=${encodeURIComponent(words(b))}`, "_blank", "noopener"));
    button(a, t().save, "dark", () => window.print()); add(a, "p", b.paid ? t().note : b.claim ? t().checkNote : b.denied ? t().denied : t().noteCash);
  };
  const show = () => { draw(); $("receipt").scrollIntoView({ block: "start" }); $("receipt").focus({ preventScroll: true }); };
  const confirm = async () => {
    state.waiting = false; show();
    for (let i = 0; i < 4; i++) {
      try { const r = await post("bill", state.proof); if (r.status === "paid") { state.bill = r.bill; return show(); } } catch { /* try again below */ }
      if (i < 3) await new Promise((r) => setTimeout(r, 1500));
    }
    state.waiting = true; show();
  };
  const start = async (order, say) => {
    if (busy) return; busy = true; state = null; draw(); say(t().busy);
    try {
      const [o] = await Promise.all([post("start", { ...order, lang }), load()]);
      new window.Razorpay({
        key: o.key, order_id: o.order, amount: o.amount, currency: "INR", name: "Dubey Peda Palace", description: "Peda order " + o.ref,
        prefill: { name: order.name, contact: "+91" + order.phone }, theme: { color: "#661520" },
        handler: (proof) => { busy = false; say(""); state = { proof }; confirm(); },
        modal: { ondismiss: () => { busy = false; say(t().closed); } }
      }).open();
    } catch { busy = false; say(t().fail); }
  };
  // Orders paid in cash or directly by UPI: saved for the shop, with a bill marked as due
  const place = async (order, say, done) => {
    if (busy) return; busy = true; state = null; draw(); say(t().saving);
    try { const r = await post("start", { ...order, lang }); say(""); remember({ key: r.key, token: r.token, at: Date.now() }); window.ME?.add(order, r);
      if (order.pay === "upi") done(r.bill); else { state = { bill: r.bill }; done(r.bill); show(); tries = 0; later(20000); } } catch (e) { if (e.why && window.SITE) await window.SITE.load(); say(e.why === "price" ? t().newPrice : e.why === "closed" ? t().shut : e.why === "stock" ? t().stock : t().noSave); }
    busy = false;
  };
  // The customer's own order is remembered on their phone, so the bill is still there after they switch to the UPI app
  let mine = null, timer, tries = 0;
  const remember = (m) => { mine = m; try { localStorage.setItem("peda-order", JSON.stringify(m)); } catch { /* private browsing */ } };
  const live = (b) => b && !b.cancelled && (["new", "accepted", "ready"].includes(b.stage) || (b.claim && !b.paid)), title = document.title;
  const later = (ms) => { clearTimeout(timer); if (mine && live(state?.bill)) timer = setTimeout(refresh, ms); };
  const refresh = async () => {
    clearTimeout(timer); if (!mine || document.hidden || !live(state?.bill)) return; const m = mine, was = state.bill;
    try { const r = await post("status", m); if (mine !== m || state?.bill !== was) return later(20000); if (JSON.stringify(r.bill) !== JSON.stringify(was)) { state.bill = r.bill; draw(); if (r.bill.stage === "ready" && was.stage !== "ready") { document.title = "✓ " + t().steps.ready + " | " + title; $("receipt").scrollIntoView({ block: "start" }); } } } catch { /* next try */ }
    if (++tries < 120) later(20000);
  };
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { tries = 0; refresh(); } });
  const claimForm = (box, after) => {
    const mk = (tag, o, ...kids) => { const e = Object.assign(document.createElement(tag), o); e.append(...kids); return e; };
    const err = mk("p", { className: "err", id: "utr-e" }), inp = mk("input", { id: "utr", inputMode: "numeric", autocomplete: "off", maxLength: 16 }), go = mk("button", { className: "btn dark", type: "submit", textContent: t().claimGo });
    inp.setAttribute("aria-describedby", "utr-e");
    const f = mk("form", { className: "claim", noValidate: true }, mk("h3", { textContent: t().claimT }), mk("label", { htmlFor: "utr", className: "lab", textContent: t().utr }), inp, err, go);
    // The picture is made smaller on this phone before it is sent. Only the shop can open it.
    let proof = "", asked = false; const file = mk("input", { id: "shot", type: "file", accept: "image/*", className: "vh" }), pick = mk("label", { htmlFor: "shot", className: "btn line", textContent: t().shot }), seen = mk("img", { hidden: true, alt: "" }), say = mk("p", { className: "hint", id: "shot-m", textContent: t().shotHint }); say.setAttribute("role", "status"); file.setAttribute("aria-describedby", "shot-m");
    file.onchange = async () => {
      const x = file.files[0]; if (!x) return; proof = ""; say.textContent = t().shotWait; go.disabled = true;
      try {
        const im = await createImageBitmap(x), k = Math.min(1, 1000 / im.width, 1800 / im.height), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k)); const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
        let url = c.toDataURL("image/jpeg", .82); if (url.length > 1300000) url = c.toDataURL("image/jpeg", .5); if (url.length > 1300000) throw new Error("size");
        proof = url.split(",")[1]; seen.src = url; seen.hidden = false; pick.textContent = t().shotNew; say.textContent = t().shotOk;
      } catch { seen.hidden = true; pick.textContent = t().shot; say.textContent = t().shotBad; }
      go.disabled = false; go.textContent = t().claimGo; asked = false; err.textContent = "";
    };
    f.insertBefore(mk("div", { className: "shot-f" }, mk("p", { className: "lab", textContent: t().shotT }), seen, file, pick, say), f.children[1]);
    f.onsubmit = async (e) => {
      e.preventDefault(); const utr = inp.value.replace(/\s/g, ""), bad = utr && !/^\d{12}$/.test(utr);
      err.textContent = bad ? t().utrBad : ""; inp.setAttribute("aria-invalid", !!bad); if (bad) return inp.focus();
      // Someone who cannot attach a picture can still go on, after being asked once
      if (!proof && !asked) { asked = true; err.textContent = t().shotAsk; go.textContent = t().claimAny; return file.focus(); }
      go.disabled = true;
      try { const r = await post("claim", { key: mine.key, token: mine.token, utr, ...(proof ? { proof } : {}) }); state = { bill: r.bill }; after(); show(); tries = 0; later(8000); } catch { err.textContent = t().claimBad; go.disabled = false; }
    };
    box.append(f);
  };
  const restore = async (toPay) => {
    try { mine = JSON.parse(localStorage.getItem("peda-order")); } catch { mine = null; }
    if (!mine || Date.now() - Math.max(mine.at, Date.parse(String(mine.key).slice(0, 10)) || 0) > 3 * 864e5) { mine = null; try { localStorage.removeItem("peda-order"); } catch { /* private browsing */ } return; }
    try { const { bill: b } = await post("status", mine); if (busy || state) return; if (b.pay === "upi" && !b.paid && !b.claim && !b.denied && !b.cancelled) return toPay(b); state = { bill: b }; draw(); if (location.hash === "#bill") $("receipt").scrollIntoView({ block: "start" }); later(20000); } catch { /* the page works without it */ }
  };
  // Opens a past order: its bill, or the payment panel if it is still waiting for a UPI payment
  const view = (m, b, toPay) => {
    remember(m); if (toPay && b.pay === "upi" && !b.paid && !b.claim && !b.denied && !b.cancelled) { state = null; draw(); return toPay(b); }
    state = { bill: b }; show(); tries = 0; refresh();
  };
  const ready = (b) => `${t().isReady(b.km)}\n${t().no}: ${b.ref}\n${qty(b)}, ${rupee(b.total)}\n${status(b)}\n\n${t().shop}\n${C.phones[0]}`;
  return { map, progress: (to, b, l) => as(l, () => progress(to, b)), bell: (to, m, b, done, l) => as(l, () => bell(to, m, b, done)), ready: (b, l) => as(l, () => ready(b)), start, place, view, claimForm, restore, bill: (b, l) => as(l, () => bill(b)), sms, one: (b, l) => as(l, () => one(b)), qty: (b, l) => as(l, () => qty(b)), way: (m, l) => as(l, () => way(m)), lang: (l) => { lang = l; draw(); } };
})();
