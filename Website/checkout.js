// Checkout: details, delivery and payment for what is in the cart. The server works out the final price again.
(() => {
  const S = window.SITE, C = window.SHOP, P = C.payment, $ = (id) => document.getElementById(id);
  const T = {
    hi: { cart: "कार्ट में कुछ बदलना है। कार्ट खोलकर देखिए।", nowNum: "अपने UPI ऐप से नीचे दिए मोबाइल नंबर पर भेजिए।", now: "QR कोड स्कैन कीजिए, या नीचे दी UPI ID या मोबाइल नंबर पर भेजिए।", check: `पेमेंट से पहले ऐप में ${P.upiName ? `“${P.upiName}”` : "दुकान का"} नाम और रकम ज़रूर देख लीजिए।`, go: "ऑर्डर भेजिए", pay: (x) => `${x} का पेमेंट कीजिए`, tip: "ऑर्डर सीधे दुकान को जाएगा और आपका बिल यहीं बन जाएगा।", payNow: "पेमेंट कीजिए", ref: "ऑर्डर नंबर", scan: "किसी भी UPI ऐप से स्कैन कीजिए", app: "UPI ऐप खोलिए", id: "UPI ID", num: "पेमेंट के लिए मोबाइल नंबर", copy: "कॉपी करें", copied: "कॉपी हो गया", date: "आज या आगे की तारीख चुनिए।", dateFar: "अगले एक साल के अंदर की तारीख चुनिए।", loc: "मेरी अभी की लोकेशन जोड़िए", loc2: "लोकेशन फिर से लीजिए", locHint: "डिलीवरी वहीं चाहिए जहाँ आप अभी हैं, तभी दबाइए।", locWait: "लोकेशन देखी जा रही है…", locOk: (m) => `लोकेशन जुड़ गई, करीब ${m} मीटर तक सही। दुकान को नक्शे का लिंक मिलेगा।`, locFar: "लोकेशन सिर्फ़ मोटे तौर पर मिली। पता और पास की जगह ज़रूर लिखिए।", locNo: "लोकेशन की अनुमति नहीं मिली। ब्राउज़र की सेटिंग में अनुमति दीजिए, या पता और पास की जगह लिखिए।", locBad: "लोकेशन नहीं मिली। फोन की लोकेशन चालू करके फिर दबाइए, या पता और पास की जगह लिखिए।", peda: "पेड़ा", zone: (a, b, c) => a ? `होम डिलीवरी, ${a} से ${b} किमी (${c})` : `होम डिलीवरी, ${b} किमी से कम (${c})`, far: (k) => `${k} किमी से दूर हैं? पहले दुकान पर कॉल कीजिए।` },
    en: { cart: "Something in your cart needs changing. Please open the cart.", nowNum: "Use your UPI app to pay the mobile number below.", now: "Scan the QR code, or pay to the UPI ID or mobile number below.", check: `Check that your app shows ${P.upiName ? `“${P.upiName}”` : "the shop's name"} and the right amount before you pay.`, go: "Place order", pay: (x) => `Pay ${x}`, tip: "Your order goes straight to the shop, and your bill appears here.", payNow: "Pay for your order", ref: "Order number", scan: "Scan with any UPI app", app: "Open UPI app", id: "UPI ID", num: "Mobile number for payment", copy: "Copy", copied: "Copied", date: "Choose today or a later date.", dateFar: "Choose a date within the next year.", loc: "Add my current location", loc2: "Get my location again", locHint: "Use this only if you want the delivery where you are now.", locWait: "Finding your location…", locOk: (m) => `Location added, accurate to about ${m} m. The shop gets a map link.`, locFar: "Only a rough location was found. Please also enter your address and a landmark.", locNo: "Location is not allowed. Allow it in your browser settings, or enter your address and a landmark.", locBad: "Your location was not found. Turn on location on your phone and try again, or enter your address and a landmark.", peda: "Peda", zone: (a, b, c) => a ? `Home delivery, ${a} to ${b} km (${c})` : `Home delivery, under ${b} km (${c})`, far: (k) => `More than ${k} km away? Please call the shop first.` }
  };
  const t = () => T[S.lang], rupee = S.rupee, zone = () => C.delivery[+$("how").value - 1], fee = () => zone()?.charge || 0, way = () => document.querySelector("[name=pay]:checked")?.value;
  const today = () => { const d = new Date(); if (d.getHours() >= C.closesAt) d.setDate(d.getDate() + 1); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
  const mark = (id, msg) => { $(id + "-e").textContent = msg || ""; $(id).setAttribute("aria-invalid", !!msg); $(id).setAttribute("aria-describedby", id + "-e"); };
  const okId = /^[\w.\-]{2,}@[A-Za-z][A-Za-z0-9.\-]+$/.test(P.upiId), okNum = /^[6-9]\d{9}$/.test(P.upiNumber), usable = { online: P.online, upi: !P.online && (okId || okNum), cash: P.cash };
  let placed = null, at = null, spot = "";
  // The customer's position is read only when they press the button, and goes only with this order
  const place = () => { $("loc-b").textContent = at ? t().loc2 : t().loc; $("loc-m").textContent = !spot ? t().locHint : spot === "locOk" ? t().locOk(Math.max(5, Math.round(at.acc / 5) * 5)) : t()[spot]; $("loc-a").hidden = !at; if (at) $("loc-see").href = window.PAY.map(at); };
  $("loc").onclick = () => {
    if (spot === "locWait") return; if (!navigator.geolocation) { spot = "locBad"; return place(); } spot = "locWait"; place();
    navigator.geolocation.getCurrentPosition(({ coords: c }) => { const ok = c.latitude > 6 && c.latitude < 38 && c.longitude > 68 && c.longitude < 98; at = ok ? { lat: +c.latitude.toFixed(6), lng: +c.longitude.toFixed(6), acc: Math.min(99999, Math.round(c.accuracy)) } : null; spot = !ok ? "locBad" : at.acc > 300 ? "locFar" : "locOk"; place(); }, (e) => { at = null; spot = e.code === 1 ? "locNo" : "locBad"; place(); }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
  };
  $("loc-x").onclick = () => { at = null; spot = ""; place(); $("loc").focus(); };
  const fits = () => !S.trouble();
  const stage = () => {
    const paying = !$("paybox").hidden, billed = !$("receipt").hidden, some = S.cart.length > 0;
    $("order").hidden = !some; $("none").hidden = some || paying || billed; const at = some ? 1 : billed ? 3 : paying ? 2 : 1;
    document.querySelectorAll(".steps li").forEach((l, i) => { l.classList.toggle("on", i < at); if (i === at - 1) l.setAttribute("aria-current", "step"); else l.removeAttribute("aria-current"); });
  };
  const draw = () => {
    const z = zone(), sum = rupee(S.total() + fee());
    $("items").innerHTML = ""; S.cart.forEach((l) => { const { p, gone, price } = S.line(l), d = document.createElement("div"), a = document.createElement("dt"), b = document.createElement("dd"); a.textContent = `${p ? S.say(p.name) + ", " : ""}${S.label(l.mode, l.s)}${l.q > 1 ? ` × ${l.q}` : ""}`; b.textContent = gone ? S.t().gone : rupee(price); d.append(a, b); $("items").append(d); });
    const no = S.cart.length > 0 && !!S.trouble(); $("c-no").hidden = !no; $("c-no").textContent = t().cart;
    $("b-h").textContent = z ? S.t().home : S.t().pickup; $("b-d").textContent = z ? rupee(z.charge) : S.t().free; $("sum").textContent = sum; $("go").textContent = way() === "online" ? t().pay(sum) : t().go; $("go").disabled = !C.open || !fits(); $("addr-f").hidden = !z; stage();
  };
  const zones = () => {
    const keep = $("how").value || "0"; $("how").innerHTML = ""; [S.t().pickup, ...C.delivery.map((z, i) => t().zone(i ? C.delivery[i - 1].km : 0, z.km, rupee(z.charge)))].forEach((x, i) => $("how").add(new Option(x, i)));
    $("how").value = C.delivery[keep - 1] ? keep : "0"; $("far").textContent = C.delivery.length ? t().far(C.delivery.at(-1).km) : ""; $("deliv").hidden = !C.delivery.length;
  };
  const upiLink = () => `upi://pay?pa=${encodeURIComponent(P.upiId).replace("%40", "@")}&pn=${encodeURIComponent(P.upiName)}&am=${placed.total.toFixed(2)}&cu=INR&tn=${encodeURIComponent("Peda order " + placed.ref)}`;
  const payPanel = () => {
    const box = $("paybox"); box.hidden = !placed; box.textContent = ""; if (!placed) return stage();
    const add = (to, tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; to.append(e); return e; }, info = add(box, "div"), side = add(box, "div", "", "side");
    add(info, "h2", t().payNow); add(info, "p", rupee(placed.total), "due"); add(info, "p", `${t().ref}: ${placed.ref}`, "ref"); add(info, "p", okId ? t().now : t().nowNum, "wait");
    const row = (name, val) => { const r = add(info, "div", "", "copy"), d = add(r, "div"); add(d, "span", name); add(d, "b", val); const b = add(r, "button", t().copy); b.type = "button"; b.onclick = async () => { try { await navigator.clipboard.writeText(val); b.textContent = t().copied; } catch { getSelection().selectAllChildren(d.lastChild); } }; };
    if (okId) { const q = window.qrcode(0, "M"); q.addData(upiLink()); q.make(); const im = add(side, "img"); im.src = q.createDataURL(8, 32); im.alt = `UPI QR, ${rupee(placed.total)}`; add(side, "p", t().scan); add(info, "a", t().app, "btn").href = upiLink(); row(t().id, P.upiId); }
    if (okNum) row(t().num, P.upiNumber); add(info, "p", t().check, "small"); window.PAY.claimForm(box, () => { placed = null; payPanel(); }); stage();
  };
  const toPay = (b, quiet) => { placed = b.pay === "upi" ? { total: b.total, ref: b.ref } : null; payPanel(); if (placed && quiet !== true) { $("paybox").scrollIntoView(); $("paybox").focus({ preventScroll: true }); } };

  document.querySelectorAll("#pay label").forEach((l) => { l.hidden = !usable[l.dataset.m]; });
  const first = ["online", "upi", "cash"].find((k) => usable[k]); document.querySelector(`[name=pay][value=${first}]`).checked = true;
  document.querySelectorAll("[name=pay]").forEach((r) => { r.onchange = draw; }); $("how").onchange = draw; $("date").min = $("date").value = today();
  // Address boxes count only for home delivery
  const R = window.RULES, says = (k) => R.say(k, $(k).value, S.lang), last = () => new Date(Date.parse(today()) + 365 * 864e5).toISOString().slice(0, 10);
  const CHECKS = { name: () => says("name"), phone: () => says("phone"), date: () => { const d = $("date").value; return !d || d < today() ? t().date : d > last() ? t().dateFar : ""; }, addr: () => zone() ? says("addr") : "", near: () => zone() ? says("near") : "", pin: () => zone() ? says("pin") : "" };
  $("date").max = last(); R.watch(CHECKS, mark);
  $("order").onsubmit = (e) => {
    e.preventDefault(); if ($("go").disabled) return;
    const v = (id) => $(id).value.trim(), z = zone(), phone = R.clean.phone(v("phone")), pin = R.clean.pin(v("pin")); let bad;
    for (const k in CHECKS) { const m = CHECKS[k](); mark(k, m); if (m) bad ??= $(k); } if (bad) return bad.focus();
    const order = { items: S.cart.map(({ id, mode, s, q }) => ({ id, mode, s, q })), zone: +$("how").value, name: v("name"), phone, addr: z ? v("addr") : "", ...(z ? { near: v("near"), pin, ...(at ? { at } : {}) } : {}), date: v("date"), pay: way(), total: S.total() + fee() }, say = (m) => { $("status").textContent = m; };
    if (way() === "online") return window.PAY.start(order, say);
    placed = null; payPanel(); window.PAY.place(order, say, (b) => { S.clear(); at = null; spot = ""; place(); toPay(b); window.FEST?.petals(); });
  };
  const words = () => { zones(); place(); Object.keys(CHECKS).forEach((k) => mark(k)); if (!$("status").textContent) $("tip").textContent = t().tip; $("tip").textContent = t().tip; window.PAY.lang(S.lang); window.ME.lang(S.lang); payPanel(); draw(); };
  new MutationObserver(stage).observe($("receipt"), { attributes: true, attributeFilter: ["hidden"] });
  let was = ""; S.on(() => { const now = S.lang + JSON.stringify([C.delivery, C.open]); if (now !== was) { was = now; words(); } else draw(); });
  window.ME.start({
    fill: (m) => { $("name").value = m.name; $("phone").value = m.phone; $("addr").value = m.addr; $("near").value = m.near || ""; $("pin").value = m.pin || ""; $("how").value = C.delivery[m.zone - 1] ? m.zone : 0; draw(); },
    again: (o) => { S.clear(); (o.items || [{ id: S.products()[0].id, mode: o.mode, n: o.n }]).forEach((x) => S.add(x.id, x.mode, x.n)); $("how").value = C.delivery[o.zone - 1] ? o.zone : 0; draw(); $("order").scrollIntoView(); $("go").focus({ preventScroll: true }); },
    see: (m, b) => { placed = null; payPanel(); window.PAY.view(m, b, b.date >= today() ? (x) => toPay(x) : null); }
  });
  window.PAY.restore((b) => toPay(b, true));
})();
