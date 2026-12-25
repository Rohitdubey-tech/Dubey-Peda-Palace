(() => {
  const C = window.SHOP, $ = (id) => document.getElementById(id), zones = C.delivery || [];
  // amt = grams when mode is "kg", number of pieces when mode is "pc"
  let lang = "hi", mode = "kg", amt = 1000, bad = false;
  const T = {
    hi: { ask: "नमस्ते! मुझे पेड़े के बारे में कुछ पूछना है।", now: "QR कोड स्कैन कीजिए, या नीचे दी UPI ID या मोबाइल नंबर पर भेजिए।", checkNow: `पेमेंट से पहले ऐप में ${C.payment.upiName ? `“${C.payment.upiName}”` : "दुकान का"} नाम और रकम ज़रूर देख लीजिए।`, go: (x) => `${x} का पेमेंट कीजिए`, goWa: "WhatsApp पर ऑर्डर करें", goSave: "ऑर्डर भेजिए", tipSave: "ऑर्डर सीधे दुकान को जाएगा और आपका बिल यहीं बन जाएगा।", tip: "पेमेंट होते ही आपका बिल यहीं बन जाएगा।", tipWa: "WhatsApp पर ऑर्डर लिखा हुआ खुलेगा। बस भेज दीजिए, दुकान समय और पेमेंट बता देगी।", payNow: "पेमेंट कीजिए", wait: "पहले WhatsApp पर दुकान से ऑर्डर पक्का कर लीजिए, फिर पेमेंट कीजिए।", ref: "ऑर्डर नंबर", scan: "किसी भी UPI ऐप से स्कैन कीजिए", app: "UPI ऐप खोलिए", id: "UPI ID", num: "पेमेंट के लिए मोबाइल नंबर", copy: "कॉपी करें", copied: "कॉपी हो गया", check: "पेमेंट से पहले ऐप में दुकान का नाम और रकम देख लीजिए। फिर स्क्रीनशॉट WhatsApp पर भेजिए।", card: "कार्ड से पेमेंट कीजिए", cardNote: "सुरक्षित पेमेंट पेज खुलेगा। वहाँ यही रकम भरिए और ऑर्डर नंबर लिखिए।", ways: { upi: "UPI", card: "कार्ड", cash: "नकद" }, pay: "पेमेंट", todoUpi: "ड्राफ़्ट: दुकान की UPI ID जोड़ने पर यहाँ QR कोड आएगा।", todoNum: "ड्राफ़्ट: पेमेंट का मोबाइल नंबर अभी जोड़ना है।", todoCard: "ड्राफ़्ट: कार्ड पेमेंट पेज का लिंक अभी जोड़ना है।", kg: "किलो", g: "ग्राम", pc: "पीस", or: "या मात्रा लिखिए", name: "अपना नाम लिखिए।", phone: "10 अंकों का मोबाइल नंबर लिखिए।", date: "आज या आगे की तारीख चुनिए।", addr: "डिलीवरी का पता लिखिए।", less: "कम करें", more: "बढ़ाएँ",
      range: (a, b) => `${a} से ${b} के बीच लिखिए।`, big: "इतने बड़े ऑर्डर के लिए दुकान पर कॉल कीजिए।", fill: "संख्या लिखिए।", small: (a) => `कम से कम ${a} लीजिए।`, call: "कॉल:", pickup: "दुकान से लेंगे", home: "होम डिलीवरी", free: "मुफ़्त",
      zone: (a, b, c) => a ? `होम डिलीवरी, ${a} से ${b} किमी (${c})` : `होम डिलीवरी, ${b} किमी से कम (${c})`, far: (k) => `${k} किमी से दूर हैं? पहले दुकान पर कॉल कीजिए।`, open: "WhatsApp खुल रहा है। वहाँ 'भेजें' दबाइए।" },
    en: { now: "Scan the QR code, or pay to the UPI ID or mobile number below.", checkNow: `Check that your app shows ${C.payment.upiName ? `“${C.payment.upiName}”` : "the shop's name"} and the right amount before you pay.`, go: (x) => `Pay ${x}`, goWa: "Order on WhatsApp", goSave: "Place order", tipSave: "Your order goes straight to the shop, and your bill appears here.", tip: "Your bill appears here as soon as you pay.", tipWa: "WhatsApp opens with your order written. Press send, and the shop will confirm the time and payment.", payNow: "Pay for your order", wait: "Wait for the shop to confirm your order on WhatsApp, then pay.", ref: "Order number", scan: "Scan with any UPI app", app: "Open UPI app", id: "UPI ID", num: "Mobile number for payment", copy: "Copy", copied: "Copied", check: "Check the shop's name and the amount in your app before you pay. Then send the screenshot on WhatsApp.", card: "Pay by card", cardNote: "A secure payment page opens. Enter this amount and your order number there.", ways: { upi: "UPI", card: "Card", cash: "Cash" }, pay: "Payment", todoUpi: "Draft: the QR code appears here once the shop's UPI ID is added.", todoNum: "Draft: the mobile number for payment still needs to be added.", todoCard: "Draft: the card payment page link still needs to be added.", kg: "kg", g: "g", pc: "pieces", or: "Or type the amount", name: "Enter your name.", phone: "Enter a 10-digit mobile number.", date: "Choose today or a later date.", addr: "Enter the delivery address.", less: "Less", more: "More",
      range: (a, b) => `Enter an amount from ${a} to ${b}.`, big: "For an order this large, please call the shop.", fill: "Enter a number.", small: (a) => `The smallest order is ${a}.`, call: "Call", ask: "Namaste! I have a question about your peda.", pickup: "Pick up from the shop", home: "Home delivery", free: "Free",
      zone: (a, b, c) => a ? `Home delivery, ${a} to ${b} km (${c})` : `Home delivery, under ${b} km (${c})`, far: (k) => `More than ${k} km away? Please call the shop first.`, open: "Opening WhatsApp. Press send there to place your order." }
  };
  const t = () => T[lang], rupee = (n) => "₹" + n.toLocaleString("en-IN");
  const lim = (m) => m === "kg" ? [C.minGrams, C.maxKg * 1000] : [C.minPieces, C.maxPieces];
  const cost = (m, n) => m === "kg" ? Math.round(n * C.pricePerKg / 1000) : n * C.pricePerPiece;
  const label = (m, n) => m === "pc" ? `${n.toLocaleString("en-IN")} ${t().pc}` : n < 1000 ? `${n} ${t().g}` : `${n / 1000} ${t().kg}`;
  const zone = () => zones[+$("how").value - 1], fee = () => zone() ? zone().charge : 0;
  const today = () => { const d = new Date(); if (d.getHours() >= C.closesAt) d.setDate(d.getDate() + 1); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
  const parse = (m, v) => m === "kg" ? Math.round(parseFloat(v) * 1000) : /^\d+$/.test(v.trim()) ? +v : NaN;
  const mark = (id, msg) => { $(id + "-e").textContent = msg || ""; $(id).setAttribute("aria-invalid", !!msg); $(id).setAttribute("aria-describedby", id + "-e"); };
  document.querySelectorAll("[data-en]").forEach((e) => { e.dataset.hi = e.textContent; });

  const draw = (typing) => {
    const [lo, hi] = lim(mode);
    if (!typing) { bad = false; mark("amt"); $("amt").value = mode === "kg" ? amt / 1000 : amt; }
    $("amt-u").textContent = mode === "kg" ? t().kg : t().pc; $("amt-l").textContent = t().or;
    $("less").disabled = amt <= lo; $("more").disabled = amt >= hi;
    const list = mode === "kg" ? C.sizes : C.pieceSizes;
    $("chips").innerHTML = list.map((n) => `<button type="button" data-n="${n}" aria-pressed="${!bad && n === amt}"><b>${label(mode, n)}</b>${rupee(cost(mode, n))}</button>`).join("");
    const p = cost(mode, amt), z = zone();
    if (placed && !placed.saved && (bad || placed.total !== p + fee())) { placed = null; payPanel(); }
    $("b-q").textContent = bad ? "…" : label(mode, amt); $("b-p").textContent = bad ? "" : rupee(p);
    $("b-h").textContent = z ? t().home : t().pickup; $("b-d").textContent = z ? rupee(z.charge) : t().free;
    const on = way() === "online"; $("go").textContent = on ? t().go(bad ? "" : rupee(p + fee())) : C.saveOrders ? t().goSave : t().goWa; $("status").textContent = on ? t().tip : C.saveOrders ? t().tipSave : t().tipWa;
    $("sum").textContent = bad ? "…" : rupee(p + fee()); $("bar-t").textContent = bad ? "" : `${label(mode, amt)}, ${rupee(p + fee())}`;
  };
  // Payment: shown after the order is sent, for the exact total of that order
  const P = C.payment, okId = /^[\w.\-]{2,}@[A-Za-z][A-Za-z0-9.\-]+$/.test(P.upiId), okNum = /^[6-9]\d{9}$/.test(P.upiNumber), okCard = /^https:\/\//.test(P.cardLink);
  let placed = null;
  const way = () => (document.querySelector("[name=pay]:checked") || {}).value;
  const upiLink = () => `upi://pay?pa=${encodeURIComponent(P.upiId).replace("%40", "@")}&pn=${encodeURIComponent(P.upiName)}&am=${placed.total.toFixed(2)}&cu=INR&tn=${encodeURIComponent("Peda order " + placed.ref)}`;
  const payPanel = () => {
    const box = $("paybox"); box.hidden = !placed || placed.way === "cash" || placed.way === "online"; box.textContent = ""; if (box.hidden) return;
    const add = (to, tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; to.append(e); return e; };
    const info = add(box, "div"), side = add(box, "div", "", "side");
    add(info, "h2", t().payNow); add(info, "p", rupee(placed.total), "due"); add(info, "p", `${t().ref}: ${placed.ref}`, "ref"); add(info, "p", placed.saved ? t().now : t().wait, "wait");
    const row = (name, val) => { const r = add(info, "div", "", "copy"), d = add(r, "div"); add(d, "span", name); add(d, "b", val); const b = add(r, "button", t().copy); b.type = "button"; b.onclick = async () => { try { await navigator.clipboard.writeText(val); b.textContent = t().copied; } catch { getSelection().selectAllChildren(d.lastChild); } }; };
    if (placed.way === "upi") {
      if (okId) {
        const q = window.qrcode(0, "M"); q.addData(upiLink()); q.make();
        const im = add(side, "img"); im.src = q.createDataURL(8, 32); im.alt = `UPI QR, ${rupee(placed.total)}`; add(side, "p", t().scan);
        const a = add(info, "a", t().app, "btn"); a.href = upiLink(); row(t().id, P.upiId);
      } else if (C.draft) add(side, "p", t().todoUpi, "todo");
      if (okNum) row(t().num, P.upiNumber); else if (C.draft) add(info, "p", t().todoNum, "todo");
      add(info, "p", placed.saved ? t().checkNow : t().check, "small"); if (placed.saved) window.PAY.claimForm(box, () => { placed = null; payPanel(); });
    } else {
      if (okCard) { const a = add(info, "a", t().card, "btn"); a.href = P.cardLink; a.target = "_blank"; a.rel = "noopener"; add(info, "p", t().cardNote, "small"); }
      else if (C.draft) add(info, "p", t().todoCard, "todo");
    }
  };
  const toPay = (b, quiet) => {
    placed = { total: b.total, ref: b.ref, way: b.pay, saved: b.pay === "upi" }; payPanel();
    if (!$("paybox").hidden && quiet !== true) { $("paybox").scrollIntoView({ block: "start" }); $("paybox").focus({ preventScroll: true }); }
  };
  const typed = () => {
    const [lo, hi] = lim(mode), n = parse(mode, $("amt").value);
    bad = !(n >= lo && n <= hi); if (!bad) amt = n;
    mark("amt", bad ? t().range(label(mode, lo), label(mode, hi)) : ""); draw(true);
  };
  const setMode = (m, n) => { mode = m; amt = n; document.querySelector(`[name=mode][value=${m}]`).checked = true; draw(); };

  // Weddings and pujas
  const fm = () => document.querySelector("[name=fm]:checked").value;
  let feastN = 0;
  const feast = () => {
    const m = fm(), [lo, hi] = lim(m), n = m === "pc" ? parse("pc", $("ppl").value) * parse("pc", $("each").value) : parse("kg", $("fkg").value);
    $("f-pc").hidden = m !== "pc"; $("f-kg").hidden = m !== "kg";
    const no = !(n > 0) ? t().fill : n < lo ? t().small(label(m, lo)) : n > hi ? t().big : "";
    $("f-q").textContent = no || label(m, n); $("f-p").textContent = no ? "" : rupee(cost(m, n)); $("use").disabled = !!no; feastN = n;
  };
  const words = () => {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-en]").forEach((e) => { e.textContent = e.dataset[lang]; });
    $("lang").textContent = lang === "hi" ? "English" : "हिन्दी"; $("lang").lang = lang === "hi" ? "en" : "hi";
    $("less").setAttribute("aria-label", t().less); $("more").setAttribute("aria-label", t().more);
    $("hours").textContent = C.hours[lang];
    const keep = $("how").value || "0";
    $("how").innerHTML = [t().pickup, ...zones.map((z, i) => t().zone(i ? zones[i - 1].km : 0, z.km, rupee(z.charge)))].map((x, i) => `<option value="${i}">${x}</option>`).join(""); $("how").value = keep;
    $("far").textContent = zones.length ? t().far(zones[zones.length - 1].km) : "";
    ["chat", "chat-2"].forEach((k) => { $(k).href = `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(t().ask)}`; });
    $("calls").innerHTML = C.phones.map((p) => `<a href="tel:+91${p}">${t().call} ${p.slice(0, 5)} ${p.slice(5)}</a>`).join("");
    ["addr", "name", "phone", "date"].forEach((k) => mark(k)); draw(); feast(); payPanel(); window.PAY.lang(lang); window.ME.lang(lang);
  };

  document.querySelectorAll("[name=mode]").forEach((r) => { r.onchange = () => setMode(r.value, r.value === "kg" ? 1000 : 25); });
  $("chips").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; amt = +b.dataset.n; draw(); $("chips").querySelector(`[data-n="${amt}"]`).focus(); };
  const bump = (s) => { const [lo, hi] = lim(mode); amt = Math.min(hi, Math.max(lo, amt + s * (mode === "kg" ? 250 : 5))); draw(); };
  $("less").onclick = () => bump(-1); $("more").onclick = () => bump(1);
  $("amt").oninput = typed;
  $("lang").onclick = () => { lang = lang === "hi" ? "en" : "hi"; words(); };
  $("how").onchange = () => { $("addr-f").hidden = !zone(); draw(bad); };
  document.querySelectorAll("[name=fm]").forEach((r) => { r.onchange = feast; });
  ["ppl", "each", "fkg"].forEach((k) => { $(k).oninput = feast; });
  $("use").onclick = () => { setMode(fm(), feastN); $("order").scrollIntoView(); $("name").focus({ preventScroll: true }); };
  const usable = { online: P.online && C.saveOrders, upi: !(P.online && C.saveOrders) && (okId || okNum || C.draft), card: !(P.online && C.saveOrders) && okCard, cash: P.cash };
  document.querySelectorAll("#pay label").forEach((l) => { l.hidden = !usable[l.dataset.m]; });
  const firstWay = ["online", "upi", "card", "cash"].find((k) => usable[k]); $("pay").hidden = !firstWay;
  if (firstWay) document.querySelector(`[name=pay][value=${firstWay}]`).checked = true;
  document.querySelectorAll("[name=pay]").forEach((r) => { r.onchange = () => { if (!placed?.saved) { placed = null; payPanel(); } draw(bad); }; });
  $("deliv").hidden = !zones.length; $("date").min = $("date").value = today();
  $("p-kg").textContent = rupee(C.pricePerKg); $("p-pc").textContent = rupee(C.pricePerPiece);
  $("fssai").textContent = C.fssai ? "FSSAI: " + C.fssai : "";
  C.photos.forEach((p) => { const i = new Image(); i.src = p; i.alt = ""; i.loading = "lazy"; $("pics").append(i); $("photos").hidden = false; });
  if ("IntersectionObserver" in window) {
    const seen = new Set();
    const io = new IntersectionObserver((es) => { es.forEach((e) => seen[e.isIntersecting ? "add" : "delete"](e.target)); $("bar").classList.toggle("on", !seen.size); });
    io.observe($("order")); io.observe($("top"));
  }

  $("order").onsubmit = (e) => {
    e.preventDefault();
    const v = (id) => $(id).value.trim(), z = zone(), phone = v("phone").replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
    const no = { addr: z && !v("addr"), name: !v("name"), phone: !/^[6-9]\d{9}$/.test(phone), date: !v("date") || v("date") < today() };
    typed(); let first = bad ? $("amt") : null;
    for (const k in no) { mark(k, no[k] ? t()[k] : ""); if (no[k] && !first) first = $(k); }
    if (first) return first.focus();
    const order = { mode, n: amt, zone: +$("how").value, name: v("name"), phone, addr: z ? v("addr") : "", date: v("date"), pay: way() }, say = (m) => { $("status").textContent = m; };
    if (way() === "online") return window.PAY.start(order, say);
    if (C.saveOrders) return window.PAY.place(order, say, toPay);
    const day = v("date").split("-").reverse().join("-"), p = cost(mode, amt), q = label(mode, amt), sum = rupee(p + fee());
    const ref = "DP" + v("date").slice(5).replace("-", "") + "-" + String(Math.floor(Math.random() * 9000) + 1000);
    const msg = (lang === "hi"
      ? ["नमस्ते! मुझे पेड़ा ऑर्डर करना है।", `ऑर्डर नंबर: ${ref}`, `मात्रा: ${q}`, `पेड़ा: ${rupee(p)}`, ...(z ? [`डिलीवरी (${z.km} किमी तक): ${rupee(z.charge)}`] : []), `कुल: ${sum}`, `नाम: ${v("name")}`, `मोबाइल: ${phone}`, `तारीख: ${day}`, z ? `पता: ${v("addr")}` : "दुकान से लेंगे", `पेमेंट: ${t().ways[way()]}`]
      : ["Namaste! I'd like to order peda.", `Order number: ${ref}`, `Quantity: ${q}`, `Peda: ${rupee(p)}`, ...(z ? [`Delivery (up to ${z.km} km): ${rupee(z.charge)}`] : []), `Total: ${sum}`, `Name: ${v("name")}`, `Mobile: ${phone}`, `Date: ${day}`, z ? `Deliver to: ${v("addr")}` : "Pick up from the shop", `Payment: ${t().ways[way()]}`]).join("\n");
    $("status").textContent = t().open;
    placed = { total: p + fee(), ref, way: way() }; payPanel();
    if (!$("paybox").hidden) { $("paybox").scrollIntoView({ block: "nearest" }); $("paybox").focus({ preventScroll: true }); }
    window.open(`https://wa.me/${C.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  };
  if (C.preview) { const p = document.createElement("p"); p.className = "preview"; p.dataset.hi = p.textContent = "यह नमूना वेबसाइट है। यहाँ किए गए ऑर्डर असली नहीं हैं।"; p.dataset.en = "This is a sample website. Orders placed here are not real."; document.body.prepend(p); }
  // Returning customers: details filled in, order again, and past bills
  const setZone = (i) => { $("how").value = zones[i - 1] ? i : 0; $("addr-f").hidden = !zone(); };
  const closePay = () => { placed = null; payPanel(); };
  words();
  window.ME.start({
    fill: (m) => { $("name").value = m.name; $("phone").value = m.phone; $("addr").value = m.addr; setZone(m.zone); draw(); },
    again: (o) => { const [lo, hi] = lim(o.mode); setZone(o.zone); setMode(o.mode, Math.min(hi, Math.max(lo, o.n))); $("order").scrollIntoView(); $("go").focus({ preventScroll: true }); },
    see: (m, b) => { closePay(); window.PAY.view(m, b, b.date >= today() ? (x) => toPay(x) : null); }
  });
  if (C.saveOrders) window.PAY.restore((b) => toPay(b, true));
})();
