// Bill maker for the shop. When the shop is logged in to the admin page, the sale is saved first and counts in the totals.
// Without a login nothing is saved: the bill only opens in the shop's own WhatsApp or SMS app.
(() => {
  const C = window.SHOP, $ = (id) => document.getElementById(id), zones = C.delivery || [];
  const W = {
    hi: { on: "सेव की हुई बिक्री कुल हिसाब में जुड़ती है। नकद या UPI से पूरा पेमेंट मिल गया हो, तो नाम और नंबर ज़रूरी नहीं।", out: "यह बिल हिसाब में नहीं जुड़ेगा। जोड़ने के लिए पहले ", login: "एडमिन में लॉगिन कीजिए", noNum: "सेव करने पर मिलेगा", saving: "सेव हो रहा है…", saved: (r) => `बिक्री सेव हो गई। बिल नंबर: ${r}`, already: (r) => `ऑर्डर ${r} पहले से सेव है। इसे दोबारा नहीं जोड़ा गया।`, other: (r) => `ऑर्डर ${r} पहले से अलग रकम के साथ सेव है। एडमिन में देखिए।`, fail: "सेव नहीं हुआ। इंटरनेट देखकर फिर दबाइए। बिक्री दो बार नहीं जुड़ेगी।", addr: "डिलीवरी का पता लिखिए।", pick: "दुकान से लेंगे", z: (z) => `${z.km} किमी तक (₹${z.charge})`, ok: "ऑर्डर भर गया। एक बार जाँच लीजिए।", bad: "ऑर्डर पूरा नहीं पढ़ा गया। नीचे खुद भर लीजिए।", hint: "या नीचे खुद भर लीजिए।", diff: (a, b) => `ध्यान दीजिए: ग्राहक के मैसेज में कुल ${a} लिखा है, पर सही रकम ${b} है।`, name: "नाम लिखिए।", phone: "10 अंकों का मोबाइल नंबर लिखिए।", qty: "सही मात्रा लिखिए।", wa: "WhatsApp खुल रहा है। वहाँ 'भेजें' दबाइए।", sms: "SMS ऐप खुल रहा है। वहाँ 'भेजें' दबाइए।" },
    en: { on: "Saved sales are added to your totals. If the customer has paid in full, the name and number are optional.", out: "This bill will not be added to your totals. To add it, first ", login: "log in to admin", noNum: "given when saved", saving: "Saving…", saved: (r) => `Sale saved. Bill number: ${r}`, already: (r) => `Order ${r} is already saved. It was not counted again.`, other: (r) => `Order ${r} is already saved with a different amount. Check it in admin.`, fail: "Not saved. Check the internet and press again. The sale will not be counted twice.", addr: "Enter the delivery address.", pick: "Pickup from the shop", z: (z) => `Up to ${z.km} km (₹${z.charge})`, ok: "Order filled in. Please check it once.", bad: "The order could not be read fully. Fill in the details below.", hint: "Or fill in the details below yourself.", diff: (a, b) => `Careful: the customer's message says the total is ${a}, but the correct amount is ${b}.`, name: "Enter the name.", phone: "Enter a 10-digit mobile number.", qty: "Enter a valid quantity.", wa: "Opening WhatsApp. Press send there.", sms: "Opening your text message app. Press send there." }
  };
  let lang = "hi", claimed = null, read = "hint", inside = false, done = null, busy = false, pasted = "", id = "";
  const newId = () => { const h = [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, "0")).join(""); return [h.slice(0, 8), h.slice(8, 12), h.slice(12, 16), h.slice(16, 20), h.slice(20)].join("-"); };
  id = newId();
  const newRef = () => { const d = new Date(); return "DP" + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0") + "-" + (Math.floor(Math.random() * 9000) + 1000); };
  let ref = newRef();
  const t = () => W[lang], rupee = (n) => "₹" + n.toLocaleString("en-IN");
  const cleanPhone = (s) => s.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
  const calc = () => {
    const pc = $("unit").value === "pc", raw = $("qty").value.trim(), n = pc ? (/^\d+$/.test(raw) ? +raw : NaN) : /^\d*\.?\d+$/.test(raw) ? Math.round(raw * 1000) : NaN;
    const ok = n > 0 && n <= (pc ? C.maxPieces : C.maxKg * 1000), z = zones[+$("how").value - 1], peda = ok ? (pc ? n * C.pricePerPiece : Math.round(n * C.pricePerKg / 1000)) : 0;
    return { ok, pc, n, z, peda, fee: z ? z.charge : 0, total: peda + (z ? z.charge : 0) };
  };
  const no = () => inside && !done && !pasted ? t().noNum : ref;
  const bill = () => {
    const b = calc(), hi = $("bl").value === "hi", v = (id) => $(id).value.trim(), paid = $("paid").value, d = new Date();
    const day = [d.getDate(), d.getMonth() + 1].map((x) => String(x).padStart(2, "0")).join("-") + "-" + d.getFullYear();
    const q = b.pc ? `${b.n.toLocaleString("en-IN")} ${hi ? "पीस" : "pieces"} x ${rupee(C.pricePerPiece)}` : b.n < 1000 ? `${b.n} ${hi ? "ग्राम" : "g"} (${rupee(C.pricePerKg)}/${hi ? "किलो" : "kg"})` : `${b.n / 1000} ${hi ? "किलो" : "kg"} x ${rupee(C.pricePerKg)}`;
    const way = { upi: "UPI", cash: hi ? "नकद" : "cash", card: hi ? "कार्ड" : "card" }[paid], tel = C.phones[0];
    const P = C.payment || {}, upi = !paid && /^[\w.\-]{2,}@[A-Za-z][A-Za-z0-9.\-]+$/.test(P.upiId || "") ? P.upiId : "";
    return (hi ? ["*दुबे पेड़ा पैलेश*", "सलेमपुर बाज़ार, आरा, भोजपुर", ...(C.fssai ? [`FSSAI: ${C.fssai}`] : []), "", `बिल नंबर: ${no()}`, `तारीख: ${day}`, ...(v("name") ? [`ग्राहक: ${v("name")}`] : []), "", `पेड़ा: ${q} = ${rupee(b.peda)}`, ...(b.z ? [`डिलीवरी: ${rupee(b.fee)}`] : []), `*कुल: ${rupee(b.total)}*`, paid ? `पेमेंट: ${way} से मिल गया` : "पेमेंट: बाकी है", ...(upi ? [`UPI ID: ${upi}`] : []), "", b.z ? `डिलीवरी का पता: ${v("addr")}` : "दुकान से लेंगे", "", "धन्यवाद!", `मदद: ${tel}`]
      : ["*Dubey Peda Palace*", "Salempur Bazar, Arrah, Bhojpur", ...(C.fssai ? [`FSSAI: ${C.fssai}`] : []), "", `Bill number: ${no()}`, `Date: ${day}`, ...(v("name") ? [`Customer: ${v("name")}`] : []), "", `Peda: ${q} = ${rupee(b.peda)}`, ...(b.z ? [`Delivery: ${rupee(b.fee)}`] : []), `*Total: ${rupee(b.total)}*`, paid ? `Payment: received by ${way}`.replace("by cash", "in cash") : "Payment: not paid yet", ...(upi ? [`UPI ID: ${upi}`] : []), "", b.z ? `Deliver to: ${v("addr")}` : "Pickup from the shop", "", "Thank you!", `Help: ${tel}`]).join("\n");
  };
  // Plain English letters keep the text message short, so it costs less to send
  const sms = () => { const b = calc(); return `Dubey Peda Palace: Bill ${ref}. Peda ${b.pc ? b.n + " pcs" : b.n < 1000 ? b.n + " g" : b.n / 1000 + " kg"} Rs ${b.peda}${b.z ? `, delivery Rs ${b.fee}` : ""}. Total Rs ${b.total}, ${$("paid").value ? "PAID" : "NOT PAID"}. Thank you! Help: ${C.phones[0]}`; };
  const draw = () => {
    const b = calc(); $("addr-f").hidden = !b.z;
    $("view").textContent = b.ok ? bill().replace(/\*/g, "") : "…";
    const diff = b.ok && claimed !== null && claimed !== b.total;
    $("warn").hidden = !diff; $("warn").textContent = diff ? t().diff(rupee(claimed), rupee(b.total)) : "";
    $("status").textContent = "";
    const lock = !!done || busy, phone = /^[6-9]\d{9}$/.test(cleanPhone($("phone").value));
    document.querySelectorAll("#f > div input, #f > div select, #f > div textarea, #chips button").forEach((e) => { e.disabled = lock; });
    $("save").hidden = !inside || !!done; $("save").disabled = busy; $("wa").hidden = $("sms").hidden = inside && !(done && phone); $("next").hidden = !done; $("back").hidden = !inside;
    $("can").hidden = false; $("can").textContent = inside ? t().on : t().out; if (!inside) { const a = document.createElement("a"); a.href = "admin.html"; a.textContent = t().login; $("can").append(a, lang === "hi" ? "।" : "."); }
    [...$("chips").children].forEach((x) => x.setAttribute("aria-pressed", !b.pc && b.n === +x.dataset.g));
    if (done) $("status").textContent = done.already ? (done.order.total === b.total ? t().already(ref) : t().other(ref)) : t().saved(ref);
  };
  const mark = (id, bad) => { $(id + "-e").textContent = bad ? t()[id] : ""; $(id).setAttribute("aria-invalid", !!bad); $(id).setAttribute("aria-describedby", id + "-e"); };
  const check = () => {
    const b = calc(), num = cleanPhone($("phone").value), need = !inside || !$("paid").value || b.z || pasted, bad = { name: need && !$("name").value.trim(), phone: (need || num) && !/^[6-9]\d{9}$/.test(num), qty: !b.ok, addr: b.z && !$("addr").value.trim() };
    let first; for (const k in bad) { mark(k, bad[k]); if (bad[k] && !first) first = $(k); }
    if (first) first.focus(); return !first;
  };
  $("paste").oninput = () => {
    const s = $("paste").value, get = (re) => (s.match(re) || [])[1]?.trim();
    claimed = null; pasted = ""; id = newId(); ref = newRef(); $("paid").value = ""; ["name", "phone", "qty"].forEach((k) => mark(k));
    ["name", "phone", "addr"].forEach((k) => { $(k).value = ""; }); $("qty").value = ""; $("how").value = "0"; $("unit").value = "kg";
    if (!s.trim()) { read = "hint"; $("qty").value = "1"; if (inside) $("paid").value = "cash"; $("paste-m").textContent = t().hint; return draw(); }
    const q = s.match(/^(?:मात्रा|Quantity): *([\d,.]+) *(किलो|kg|ग्राम|g|पीस|pieces)\s*$/m), z = get(/^(?:डिलीवरी|Delivery) \((?:up to )?(\d+)/m), sum = get(/^(?:कुल|Total): *₹([\d,]+)/m);
    if (q) { const n = +q[1].replace(/,/g, ""), pc = /पीस|pieces/.test(q[2]); $("unit").value = pc ? "pc" : "kg"; $("qty").value = /ग्राम|^g$/.test(q[2]) ? n / 1000 : n; }
    const zi = zones.findIndex((x) => x.km === +z); $("how").value = String(zi + 1);
    pasted = get(/^(?:ऑर्डर नंबर|Order number): *(DP\d{4}-\d{4})\s*$/m) || ""; ref = pasted || ref;
    $("name").value = (get(/^(?:नाम|Name): *(.+)$/m) || "").replace(/\*/g, ""); $("phone").value = get(/^(?:मोबाइल|Mobile): *(.+)$/m) || ""; $("addr").value = get(/^(?:पता|Deliver to): *(.+)$/m) || "";
    if (sum) claimed = +sum.replace(/,/g, "");
    $("bl").value = /मात्रा:/.test(s) ? "hi" : "en";
    read = q && $("name").value && $("phone").value && !(z && zi < 0) ? "ok" : "bad"; $("paste-m").textContent = t()[read]; draw();
  };
  const words = () => {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-en]").forEach((e) => { e.dataset.hi ??= e.textContent; e.textContent = e.dataset[lang]; });
    $("lang").textContent = lang === "hi" ? "English" : "हिन्दी"; $("lang").lang = lang === "hi" ? "en" : "hi";
    const keep = $("how").value || "0"; $("how").replaceChildren(...[t().pick, ...zones.map(t().z)].map((x, i) => new Option(x, i))); $("how").value = keep;
    $("paste-m").textContent = t()[read]; ["name", "phone", "qty", "addr"].forEach((k) => mark(k)); draw();
    [...$("chips").children].forEach((x) => { const g = +x.dataset.g; x.querySelector("b").textContent = g < 1000 ? `${g} ${lang === "hi" ? "ग्राम" : "g"}` : `${g / 1000} ${lang === "hi" ? "किलो" : "kg"}`; });
  };
  ["name", "phone", "qty", "addr"].forEach((k) => { $(k).oninput = draw; }); ["unit", "how", "paid", "bl"].forEach((k) => { $(k).onchange = draw; });
  $("lang").onclick = () => { lang = lang === "hi" ? "en" : "hi"; words(); };
  $("f").onsubmit = (e) => { e.preventDefault(); if (!check()) return; window.open(`https://wa.me/91${cleanPhone($("phone").value)}?text=${encodeURIComponent(bill())}`, "_blank", "noopener"); $("status").textContent = t().wa; };
  $("sms").onclick = () => { if (!check()) return; const a = document.createElement("a"); a.href = `sms:+91${cleanPhone($("phone").value)}?body=${encodeURIComponent(sms())}`; a.click(); $("status").textContent = t().sms; };
  C.sizes.forEach((g) => { const b = document.createElement("button"); b.type = "button"; b.dataset.g = g; b.append(document.createElement("b"), rupee(Math.round(g * C.pricePerKg / 1000))); b.onclick = () => { $("unit").value = "kg"; $("qty").value = g / 1000; mark("qty"); draw(); }; $("chips").append(b); });
  $("save").onclick = async () => {
    if (busy || done || !check()) return; const b = calc(); busy = true; draw(); $("status").textContent = t().saving; let r, error = "";
    try {
      r = await fetch("/api/admin/sale", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id, ref: pasted, mode: b.pc ? "pc" : "kg", n: b.n, zone: +$("how").value, name: $("name").value.trim(), phone: cleanPhone($("phone").value), addr: $("addr").value.trim(), paid: $("paid").value, lang: $("bl").value }) });
      if (r.status === 401) inside = false; else if (!r.ok) throw new Error(r.status); else { done = await r.json(); ref = done.order.ref; }
    } catch { done = null; error = t().fail; }
    busy = false; draw(); if (error) $("status").textContent = error; if (done) $("next").focus();
  };
  $("next").onclick = () => { done = null; $("paste").value = ""; $("bl").value = lang; $("paste").oninput(); scrollTo(0, 0); };
  words();
  // Saving needs the shop's login. Without it the page still makes bills.
  fetch("/api/admin/check", { cache: "no-store" }).then((r) => { if (r.ok) { inside = true; if (!$("paste").value && !$("paid").value) $("paid").value = "cash"; draw(); } }).catch(() => {});
})();
