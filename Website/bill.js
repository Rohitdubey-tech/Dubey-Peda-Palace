// Bill maker for the shop. When the shop is logged in to the admin page, the sale is saved first and counts in the totals.
// Without a login nothing is saved: the bill only opens in the shop's own WhatsApp or SMS app.
(() => {
  const C = window.SHOP, $ = (id) => document.getElementById(id), zones = C.delivery || [];
  const W = {
    hi: { on: "सेव की हुई बिक्री कुल हिसाब में जुड़ती है। नकद या UPI से पूरा पेमेंट मिल गया हो, तो नाम और नंबर ज़रूरी नहीं।", out: "यह बिल हिसाब में नहीं जुड़ेगा। जोड़ने के लिए पहले ", login: "एडमिन में लॉगिन कीजिए", noNum: "सेव करने पर मिलेगा", saving: "सेव हो रहा है…", saved: (r) => `बिक्री सेव हो गई। बिल नंबर: ${r}`, other: (r) => `ऑर्डर ${r} पहले से अलग रकम के साथ सेव है। एडमिन में देखिए।`, fail: "सेव नहीं हुआ। इंटरनेट देखकर फिर दबाइए। बिक्री दो बार नहीं जुड़ेगी।", addr: "डिलीवरी का पता लिखिए।", pick: "दुकान से लेंगे", z: (z) => `${z.km} किमी तक (₹${z.charge})`, name: "नाम लिखिए।", phone: "10 अंकों का मोबाइल नंबर लिखिए।", qty: "सही मात्रा लिखिए।", wa: "WhatsApp खुल रहा है। वहाँ 'भेजें' दबाइए।", sms: "SMS ऐप खुल रहा है। वहाँ 'भेजें' दबाइए।" },
    en: { on: "Saved sales are added to your totals. If the customer has paid in full, the name and number are optional.", out: "This bill will not be added to your totals. To add it, first ", login: "log in to admin", noNum: "given when saved", saving: "Saving…", saved: (r) => `Sale saved. Bill number: ${r}`, other: (r) => `Order ${r} is already saved with a different amount. Check it in admin.`, fail: "Not saved. Check the internet and press again. The sale will not be counted twice.", addr: "Enter the delivery address.", pick: "Pickup from the shop", z: (z) => `Up to ${z.km} km (₹${z.charge})`, name: "Enter the name.", phone: "Enter a 10-digit mobile number.", qty: "Enter a valid quantity.", wa: "Opening WhatsApp. Press send there.", sms: "Opening your text message app. Press send there." }
  };
  let lang = "hi", inside = false, done = null, busy = false, id = "", extra = [];
  const newId = () => { const h = [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, "0")).join(""); return [h.slice(0, 8), h.slice(8, 12), h.slice(12, 16), h.slice(16, 20), h.slice(20)].join("-"); };
  id = newId();
  const newRef = () => { const d = new Date(); return "DP" + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0") + "-" + (Math.floor(Math.random() * 9000) + 1000); };
  let ref = newRef();
  const t = () => W[lang], rupee = (n) => "₹" + n.toLocaleString("en-IN");
  const cleanPhone = (s) => s.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
  const prod = () => C.products.find((p) => p.id === $("prod").value), nm = (p, l) => p.name[l] || p.name.hi, cost = (p, mode, n) => mode === "pc" ? n * p.pc : Math.round(n * p.kg / 1000);
  // The item being typed, plus items already added to this bill. The same product twice is counted together, as the server does.
  const calc = () => {
    const p = prod(), mode = $("unit").value, raw = $("qty").value.trim(), n = !raw ? 0 : mode === "pc" ? (/^\d+$/.test(raw) ? +raw : NaN) : /^\d*\.?\d+$/.test(raw) ? Math.round(raw * 1000) : NaN;
    const list = []; [...extra, ...(n > 0 ? [{ p, mode, n }] : [])].forEach((x) => { const s = list.find((y) => y.p === x.p && y.mode === x.mode); if (s) s.n += x.n; else list.push({ ...x }); });
    const sum = (m) => list.reduce((a, x) => a + (x.mode === m ? x.n : 0), 0), ok = n >= 0 && list.length > 0 && sum("kg") <= C.maxKg * 1000 && sum("pc") <= C.maxPieces, z = zones[+$("how").value - 1], goods = ok ? list.reduce((a, x) => a + cost(x.p, x.mode, x.n), 0) : 0;
    return { ok, n, mode, list, z, goods, fee: z ? z.charge : 0, total: goods + (z ? z.charge : 0) };
  };
  const amt = (x, l) => x.mode === "pc" ? `${x.n.toLocaleString("en-IN")} ${l === "hi" ? "पीस" : "pieces"}` : x.n < 1000 ? `${x.n} ${l === "hi" ? "ग्राम" : "g"}` : `${x.n / 1000} ${l === "hi" ? "किलो" : "kg"}`;
  const no = () => inside && !done ? t().noNum : ref;
  const bill = () => {
    const b = calc(), hi = $("bl").value === "hi", v = (id) => $(id).value.trim(), paid = $("paid").value, d = new Date();
    const day = [d.getDate(), d.getMonth() + 1].map((x) => String(x).padStart(2, "0")).join("-") + "-" + d.getFullYear();
    const l = hi ? "hi" : "en", rows = b.list.map((x) => `${nm(x.p, l)}: ${amt(x, l)}${x.mode === "kg" && x.n < 1000 ? ` (${rupee(x.p.kg)}/${hi ? "किलो" : "kg"})` : ` x ${rupee(x.mode === "pc" ? x.p.pc : x.p.kg)}`} = ${rupee(cost(x.p, x.mode, x.n))}`);
    const way = { upi: "UPI", cash: hi ? "नकद" : "cash", card: hi ? "कार्ड" : "card" }[paid], tel = C.phones[0];
    const P = C.payment || {}, upi = !paid && /^[\w.\-]{2,}@[A-Za-z][A-Za-z0-9.\-]+$/.test(P.upiId || "") ? P.upiId : "";
    return (hi ? ["*दुबे पेड़ा पैलेश*", "सलेमपुर बाज़ार, आरा, भोजपुर", ...(C.fssai ? [`FSSAI: ${C.fssai}`] : []), "", `बिल नंबर: ${no()}`, `तारीख: ${day}`, ...(v("name") ? [`ग्राहक: ${v("name")}`] : []), "", ...rows, ...(b.z ? [`डिलीवरी: ${rupee(b.fee)}`] : []), `*कुल: ${rupee(b.total)}*`, paid ? `पेमेंट: ${way} से मिल गया` : "पेमेंट: बाकी है", ...(upi ? [`UPI ID: ${upi}`] : []), "", b.z ? `डिलीवरी का पता: ${v("addr")}` : "दुकान से लेंगे", "", "धन्यवाद!", `मदद: ${tel}`]
      : ["*Dubey Peda Palace*", "Salempur Bazar, Arrah, Bhojpur", ...(C.fssai ? [`FSSAI: ${C.fssai}`] : []), "", `Bill number: ${no()}`, `Date: ${day}`, ...(v("name") ? [`Customer: ${v("name")}`] : []), "", ...rows, ...(b.z ? [`Delivery: ${rupee(b.fee)}`] : []), `*Total: ${rupee(b.total)}*`, paid ? `Payment: received by ${way}`.replace("by cash", "in cash") : "Payment: not paid yet", ...(upi ? [`UPI ID: ${upi}`] : []), "", b.z ? `Deliver to: ${v("addr")}` : "Pickup from the shop", "", "Thank you!", `Help: ${tel}`]).join("\n");
  };
  // Plain English letters keep the text message short, so it costs less to send
  const sms = () => { const b = calc(); return `Dubey Peda Palace: Bill ${ref}. ${b.list.map((x) => `${nm(x.p, "en")} ${amt(x, "en").replace("pieces", "pcs")} Rs ${cost(x.p, x.mode, x.n)}`).join(", ")}${b.z ? `, delivery Rs ${b.fee}` : ""}. Total Rs ${b.total}, ${$("paid").value ? "PAID" : "NOT PAID"}. Thank you! Help: ${C.phones[0]}`; };
  const draw = () => {
    const b = calc(); $("addr-f").hidden = !b.z;
    $("view").textContent = b.ok ? bill().replace(/\*/g, "") : "…";
    $("status").textContent = "";
    const lock = !!done || busy, phone = /^[6-9]\d{9}$/.test(cleanPhone($("phone").value));
    document.querySelectorAll("#f > div input, #f > div select, #f > div textarea, #chips button, #more, #items button").forEach((e) => { e.disabled = lock; });
    $("save").hidden = !inside || !!done; $("save").disabled = busy; $("wa").hidden = $("sms").hidden = inside && !(done && phone); $("next").hidden = !done; $("back").hidden = !inside;
    $("can").hidden = false; $("can").textContent = inside ? t().on : t().out; if (!inside) { const a = document.createElement("a"); a.href = "admin.html"; a.textContent = t().login; $("can").append(a, lang === "hi" ? "।" : "."); }
    [...$("chips").children].forEach((x) => x.setAttribute("aria-pressed", b.mode === "kg" && b.n === +x.dataset.g));
    if (done) $("status").textContent = done.order.total === b.total ? t().saved(ref) : t().other(ref);
  };
  const mark = (id, bad) => { $(id + "-e").textContent = bad ? t()[id] : ""; $(id).setAttribute("aria-invalid", !!bad); $(id).setAttribute("aria-describedby", id + "-e"); };
  const check = () => {
    const b = calc(), num = cleanPhone($("phone").value), need = !inside || !$("paid").value || b.z, bad = { name: need && !$("name").value.trim(), phone: (need || num) && !/^[6-9]\d{9}$/.test(num), qty: !b.ok, addr: b.z && !$("addr").value.trim() };
    let first; for (const k in bad) { mark(k, bad[k]); if (bad[k] && !first) first = $(k); }
    if (first) first.focus(); return !first;
  };
  const fresh = () => { id = newId(); ref = newRef(); ["name", "phone", "addr"].forEach((k) => { $(k).value = ""; }); $("qty").value = "1"; $("how").value = "0"; $("bl").value = lang; $("paid").value = inside ? "cash" : ""; ["name", "phone", "qty", "addr"].forEach((k) => mark(k)); draw(); };
  // Pack buttons for the chosen product, and only the ways it is sold
  const chips = () => {
    const p = prod(); [...$("unit").options].forEach((o) => { o.hidden = o.disabled = !p[o.value]; }); if (!p[$("unit").value]) $("unit").value = p.kg ? "kg" : "pc"; $("chips").textContent = "";
    p.sizes.forEach((g) => { const b = document.createElement("button"), x = document.createElement("b"); b.type = "button"; b.dataset.g = g; x.textContent = amt({ mode: "kg", n: g }, lang); b.append(x, rupee(cost(p, "kg", g))); b.onclick = () => { $("unit").value = "kg"; $("qty").value = g / 1000; mark("qty"); draw(); }; $("chips").append(b); });
  };
  const lines = () => { $("items").textContent = ""; extra.forEach((x, i) => { const li = document.createElement("li"), a = document.createElement("span"), b = document.createElement("button"); a.textContent = `${nm(x.p, lang)}, ${amt(x, lang)}: ${rupee(cost(x.p, x.mode, x.n))}`; b.type = "button"; b.textContent = lang === "hi" ? "हटाइए" : "Remove"; b.setAttribute("aria-label", `${b.textContent}: ${a.textContent}`); b.onclick = () => { if (done || busy) return; extra.splice(i, 1); lines(); draw(); $("more").focus(); }; li.append(a, b); $("items").append(li); }); };
  $("prod").onchange = () => { $("qty").value = "1"; mark("qty"); chips(); draw(); };
  $("more").onclick = () => { const b = calc(), bad = !(b.n > 0) || !b.ok; mark("qty", bad); if (bad) return $("qty").focus(); extra.push({ p: prod(), mode: b.mode, n: b.n }); $("qty").value = ""; lines(); draw(); $(C.products.length > 1 ? "prod" : "qty").focus(); };
  const words = () => {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-en]").forEach((e) => { e.dataset.hi ??= e.textContent; e.textContent = e.dataset[lang]; });
    $("lang").textContent = lang === "hi" ? "English" : "हिन्दी"; $("lang").lang = lang === "hi" ? "en" : "hi";
    const was = $("prod").value; $("prod").replaceChildren(...C.products.map((p) => new Option(nm(p, lang), p.id))); if (was) $("prod").value = was; $("prod-f").hidden = C.products.length < 2; chips(); lines();
    const keep = $("how").value || "0"; $("how").replaceChildren(...[t().pick, ...zones.map(t().z)].map((x, i) => new Option(x, i))); $("how").value = keep;
    ["name", "phone", "qty", "addr"].forEach((k) => mark(k)); draw();
  };
  ["name", "phone", "qty", "addr"].forEach((k) => { $(k).oninput = draw; }); ["unit", "how", "paid", "bl"].forEach((k) => { $(k).onchange = draw; });
  $("lang").onclick = () => { lang = lang === "hi" ? "en" : "hi"; words(); };
  $("f").onsubmit = (e) => { e.preventDefault(); if (!check()) return; window.open(`https://wa.me/91${cleanPhone($("phone").value)}?text=${encodeURIComponent(bill())}`, "_blank", "noopener"); $("status").textContent = t().wa; };
  $("sms").onclick = () => { if (!check()) return; const a = document.createElement("a"); a.href = `sms:+91${cleanPhone($("phone").value)}?body=${encodeURIComponent(sms())}`; a.click(); $("status").textContent = t().sms; };
  $("save").onclick = async () => {
    if (busy || done || !check()) return; const b = calc(); busy = true; draw(); $("status").textContent = t().saving; let r, error = "";
    try {
      r = await fetch("/api/admin/sale", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id, ref: "", items: b.list.map((x) => ({ id: x.p.id, mode: x.mode, s: x.n, q: 1 })), zone: +$("how").value, name: $("name").value.trim(), phone: cleanPhone($("phone").value), addr: $("addr").value.trim(), paid: $("paid").value, lang: $("bl").value }) });
      if (r.status === 401) inside = false; else if (!r.ok) throw new Error(r.status); else { done = await r.json(); ref = done.order.ref; }
    } catch { done = null; error = t().fail; }
    busy = false; draw(); if (error) $("status").textContent = error; if (done) $("next").focus();
  };
  $("next").onclick = () => { done = null; extra = []; fresh(); lines(); scrollTo(0, 0); };
  words();
  // Saving needs the shop's login. Without it the page still makes bills.
  fetch("/api/admin/check", { cache: "no-store" }).then((r) => { if (r.ok) { inside = true; if (!$("paid").value) $("paid").value = "cash"; draw(); } }).catch(() => {});
})();
