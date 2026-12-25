// "All orders" and "Analysis" on the admin page. Numbers come from report.js.
window.OWNER = (() => {
  const R = window.REPORT, $ = (id) => document.getElementById(id), num = (n) => n.toLocaleString("en-IN"), rupee = (n) => "₹" + num(n);
  const T = {
    hi: { gone: "जानकारी हटाई गई", forget: "इस ग्राहक की जानकारी हटाइए", sure: (p) => `${p} का नाम, नंबर और पता सभी ऑर्डर से हमेशा के लिए हट जाएगा। रकम हिसाब में रहेगी। यह वापस नहीं होगा। हटाएँ?`, busy: "इस ग्राहक का ऑर्डर या पेमेंट अभी बाकी है। पहले उसे पूरा कीजिए।", did: "ग्राहक की जानकारी हटा दी गई।", src: { "": "वेबसाइट और दुकान", web: "सिर्फ़ वेबसाइट", shop: "सिर्फ़ दुकान" }, web: "वेबसाइट", shop: "दुकान", walk: "दुकान पर आए ग्राहक", p: { today: "आज", week: "7 दिन", days30: "30 दिन", month: "इस महीने", all: "शुरू से", custom: "तारीख चुनिए" }, bad: "शुरू की तारीख, आखिरी तारीख से पहले रखिए।", net: "इंटरनेट या सर्वर में दिक्कत है। फिर कोशिश कीजिए।", none: "इस समय में कोई ऑर्डर नहीं है।", nomatch: "ऐसा कोई ऑर्डर नहीं मिला।", kg: "किलो", pc: "पीस", nil: "कुछ नहीं", orders: "कुल ऑर्डर", qty: "कुल मात्रा", sales: "कुल कीमत", got: "मिल गया", due: "लेना बाकी", avg: "औसत ऑर्डर", cancelled: "रद्द ऑर्डर", fee: "डिलीवरी चार्ज", not: (n) => `${n} रद्द ऑर्डर इस जोड़ में नहीं हैं।`, refund: (r) => `रद्द ऑर्डर के ${r} वापस करने हैं।`, head: ["ऑर्डर की तारीख", "ऑर्डर नंबर", "ग्राहक", "क्या लिया", "मिठाई", "डिलीवरी", "कुल", "पेमेंट", "स्थिति"], unpaid: "बाकी", more: "और दिखाइए", st: { new: "नया", accepted: "ले लिया", ready: "तैयार", done: "दे दिया", cancelled: "रद्द" }, any: "सभी", stUnpaid: "पेमेंट बाकी", total: "कुल बिक्री", up: "ज़्यादा", down: "कम", same: "बराबर", than: (a) => `${a} के मुकाबले`, nowas: (a) => `${a} में कोई बिक्री नहीं थी`, by: { day: "हर दिन की बिक्री", week: "हर हफ्ते की बिक्री", month: "हर महीने की बिक्री" }, best: { day: "सबसे अच्छा दिन", week: "सबसे अच्छा हफ्ता", month: "सबसे अच्छा महीना" }, wd: ["रवि", "सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि"], hour: ["सुबह 9 से पहले", "सुबह 9 से 12", "दोपहर 12 से 3", "दोपहर 3 से शाम 6", "शाम 6 से रात 9", "रात 9 के बाद"], none1: "अभी पेमेंट बाकी", cash: "नकद", card: "कार्ड", pick: "दुकान से लिया", km: (k) => `${k} किमी तक डिलीवरी`, kgs: "किलो से", pcs: "पीस से", ord: (n) => `${num(n)} ऑर्डर`, rep: (a, b) => `${num(b)} में से ${num(a)} ग्राहकों ने एक से ज़्यादा बार ऑर्डर किया।`, cust: ["ग्राहक", "मोबाइल", "ऑर्डर", "कुल"], tab: ["समय", "ऑर्डर", "बिक्री"], file: ["ऑर्डर की तारीख", "कब चाहिए", "ऑर्डर नंबर", "ग्राहक", "मोबाइल", "क्या लिया", "किलो", "पीस", "मिठाई (₹)", "डिलीवरी (₹)", "कुल (₹)", "पेमेंट", "स्थिति", "कहाँ से"] },
    en: { gone: "Details deleted", forget: "Delete this customer's details", sure: (p) => `The name, number and address for ${p} will be permanently deleted from all orders. Amounts stay in your accounts. This cannot be undone. Delete?`, busy: "This customer still has an open order or payment. Finish it first.", did: "The customer's details were deleted.", src: { "": "Website and shop", web: "Website only", shop: "Shop only" }, web: "Website", shop: "Shop", walk: "Walk-in customer", p: { today: "Today", week: "7 days", days30: "30 days", month: "This month", all: "All time", custom: "Choose dates" }, bad: "The start date must be before the end date.", net: "There is a problem with the internet or server. Try again.", none: "No orders in this period.", nomatch: "No orders match.", kg: "kg", pc: "pieces", nil: "None", orders: "Total orders", qty: "Total quantity", sales: "Total price", got: "Received", due: "Still to collect", avg: "Average order", cancelled: "Cancelled orders", fee: "Delivery charges", not: (n) => `${n} cancelled ${n === 1 ? "order is" : "orders are"} not included in these totals.`, refund: (r) => `${r} was paid on cancelled orders and needs to be returned.`, head: ["Ordered on", "Order number", "Customer", "Items", "Sweets", "Delivery", "Total", "Payment", "Status"], unpaid: "Due", more: "Show more", st: { new: "New", accepted: "Accepted", ready: "Ready", done: "Given", cancelled: "Cancelled" }, any: "All", stUnpaid: "Payment due", total: "Total sales", up: "more", down: "less", same: "The same", than: (a) => `than ${a}`, nowas: (a) => `No sales in ${a}`, by: { day: "Sales each day", week: "Sales each week", month: "Sales each month" }, best: { day: "Best day", week: "Best week", month: "Best month" }, wd: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], hour: ["Before 9 AM", "9 AM to 12 PM", "12 to 3 PM", "3 to 6 PM", "6 to 9 PM", "After 9 PM"], none1: "Not paid yet", cash: "Cash", card: "Card", pick: "Pickup from the shop", km: (k) => `Delivery up to ${k} km`, kgs: "By kilo", pcs: "By piece", ord: (n) => `${num(n)} ${n === 1 ? "order" : "orders"}`, rep: (a, b) => `${num(a)} of ${num(b)} customers ordered more than once.`, cust: ["Customer", "Mobile", "Orders", "Total"], tab: ["Period", "Orders", "Sales"], file: ["Ordered on", "Needed on", "Order number", "Customer", "Mobile", "Items", "Kilos", "Pieces", "Sweets (Rs)", "Delivery (Rs)", "Total (Rs)", "Payment", "Status", "From"] }
  };
  let lang = "hi", view = "", period = "days30", rows = [], today = "", ask = 0, shown = 50, note = "", ready = false, out = () => {};
  const t = () => T[lang], dmy = (s) => s.split("-").reverse().join("-"), short = (s) => `${+s.slice(8)}/${+s.slice(5, 7)}`, span = (a, b) => a === b ? dmy(a) : lang === "hi" ? `${dmy(a)} से ${dmy(b)}` : `${dmy(a)} to ${dmy(b)}`;
  const el = (to, tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined && text !== "") e.textContent = text; if (cls) e.className = cls; to.append(e); return e; };
  const amount = (x) => [x.grams && `${num(x.grams / 1000)} ${t().kg}`, x.pieces && `${num(x.pieces)} ${t().pc}`].filter(Boolean).join(" + ") || t().nil;
  const method = (m) => ({ cash: t().cash, card: t().card, upi: "UPI" })[m] || m;
  const now = () => R.range(period, today, $("from").value, $("to").value);
  const facts = (to, list) => { const d = el(to, "dl", "", "facts"); list.forEach(([k, v]) => { const x = el(d, "div"); el(x, "dt", k); el(x, "dd", v); }); };
  const table = (to, head, body, nums) => { const b = el(to, "table"), h = el(el(b, "thead"), "tr"); head.forEach((x, i) => { el(h, "th", x, nums.includes(i) ? "n" : "").scope = "col"; }); const g = el(b, "tbody"); body.forEach((r) => { const tr = el(g, "tr"); r.forEach((x, i) => el(tr, "td", x, nums.includes(i) ? "n" : "")); }); return b; };

  const all = (l) => {
    const box = $("own"), words = $("find").value.trim().toLowerCase(), st = $("st").value;
    const list = l.filter((o) => (!words || `${o.name} ${o.phone} ${o.ref}`.toLowerCase().includes(words)) && (!st || (st === "unpaid" ? !o.paid && o.status !== "cancelled" : o.status === st))).sort((a, b) => b.created - a.created), s = R.totals(list);
    facts(box, [[t().orders, num(s.orders)], [t().qty, amount(s)], [t().sales, rupee(s.sales)], [t().got, rupee(s.got)], [t().due, rupee(s.due)]]);
    if (s.cancelled) el(box, "p", t().not(s.cancelled), "note");
    $("save").disabled = !list.length; $("save").onclick = () => save(list);
    if (!list.length) return el(box, "p", l.length ? t().nomatch : t().none, "empty");
    if (/^[6-9]\d{9}$/.test(words)) { const b = el(box, "button", t().forget, "ghost danger"); b.type = "button"; b.onclick = () => forget(words, b); }
    const tb = table(el(box, "div", "", "scroll"), t().head, [], [4, 5, 6]), g = tb.tBodies[0]; tb.className = "orders";
    list.slice(0, shown).forEach((o) => {
      const tr = el(g, "tr", "", o.status === "cancelled" ? "off" : ""), c = (i, v, cls) => { const d = el(tr, "td", v, cls); d.dataset.k = t().head[i]; return d; };
      c(0, dmy(o.day)); const num1 = c(1, ""), go = el(num1, "button", o.ref, "ref"); go.type = "button"; go.onclick = () => window.ADMIN.detail(o.key); if (o.src === "shop") el(num1, "span", t().shop, "from"); const w = c(2, "", "who"); el(w, "b", o.name || (o.src === "shop" ? t().walk : t().gone)); if (o.phone) el(w, "span", o.phone); c(3, window.PAY.qty(o, lang), "q"); c(4, rupee(o.peda), "n"); c(5, rupee(o.fee), "n"); c(6, rupee(o.total), "n t"); c(7, o.paid ? method(o.paid) : t().unpaid, o.paid || o.status === "cancelled" ? "" : "owe"); c(8, t().st[o.status]);
    });
    if (list.length > shown) { const b = el(box, "button", `${t().more} (${num(list.length - shown)})`, "ghost"); b.type = "button"; b.onclick = () => { shown += 50; draw(); }; }
  };
  const save = (list) => {
    const f = [t().file, ...list.map((o) => [o.day, o.date, o.ref, o.name, o.phone, window.PAY.qty(o, lang), R.amount([o], "kg") / 1000 || "", R.amount([o], "pc") || "", o.peda, o.fee, o.total, o.paid ? method(o.paid) : t().unpaid, t().st[o.status], t()[o.src]])];
    const a = document.createElement("a"), r = now(); a.href = URL.createObjectURL(new Blob([R.csv(f)], { type: "text/csv;charset=utf-8" })); a.download = `peda-orders-${r.from}-to-${r.to}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };

  const forget = async (phone, b) => {
    if (!window.confirm(t().sure(phone))) return; b.disabled = true; let say = t().net;
    try { const r = await fetch("/api/admin/forget", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ phone }) }); if (r.status === 401) return out(); if (r.status === 409) say = t().busy; if (r.ok) { say = t().did; $("find").value = ""; await load(); } } catch { /* the message below says so */ }
    note = say; draw();
  };
  const step = (max) => { const raw = Math.max(max, 4) / 4, p = 10 ** Math.floor(Math.log10(raw)); return [1, 2, 2.5, 5, 10].map((x) => x * p).find((x) => x >= raw); };
  const columns = (box, c) => {
    const s = el(box, "section", "", "wide"), top = Math.max(...c.points.map((p) => p.sales)), best = c.points.find((p) => p.sales === top), name = (p) => span(p.from, p.to);
    el(s, "h2", t().by[c.by]); el(s, "p", `${t().best[c.by]}: ${name(best)}, ${rupee(top)}`, "note");
    const gap = step(top), lines = Math.ceil(top / gap), high = gap * lines, f = el(s, "div", "", "plot"), y = el(f, "div", "", "y"), area = el(f, "div", "", "area"), tip = el(area, "div", "", "tip"); tip.hidden = true;
    for (let i = 0; i <= lines; i++) { const v = i * gap, at = i / lines * 100 + "%"; el(y, "span", rupee(v)).style.bottom = at; el(area, "i").style.bottom = at; }
    area.tabIndex = 0; area.setAttribute("role", "img"); area.setAttribute("aria-label", `${t().by[c.by]}. ${t().best[c.by]}: ${name(best)}, ${rupee(top)}`);
    const every = Math.ceil(c.points.length / (box.clientWidth < 560 ? 6 : 12)); let on = -1;
    const cols = c.points.map((p, i) => { const b = el(area, "div", "", "col"); el(b, "span").style.height = p.sales / high * 100 + "%"; if (i % every === 0) el(b, "small", c.by === "month" ? `${+p.from.slice(5, 7)}/${p.from.slice(2, 4)}` : short(p.from)); b.onpointerenter = () => show(i); return b; });
    const show = (i) => { cols[on]?.classList.remove("on"); on = i; tip.hidden = i < 0; if (i < 0) return; const p = c.points[i]; cols[i].classList.add("on"); tip.textContent = ""; el(tip, "b", rupee(p.sales)); el(tip, "span", t().ord(p.orders)); el(tip, "span", name(p)); const w = area.clientWidth, x = cols[i].offsetLeft + cols[i].offsetWidth / 2; tip.style.left = Math.max(0, Math.min(w - tip.offsetWidth, x - tip.offsetWidth / 2)) + "px"; };
    area.onpointerleave = () => show(-1); area.onblur = () => show(-1);
    area.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); show(Math.max(0, Math.min(cols.length - 1, on + d))); } };
    const d = el(s, "details"); el(d, "summary", lang === "hi" ? "टेबल में देखिए" : "Show as a table"); table(d, t().tab, c.points.map((p) => [name(p), num(p.orders), rupee(p.sales)]), [1, 2]);
  };
  // One row per item: name, bar, value. Bars share a zero start.
  const bars = (box, title, list, fmt, extra) => { const s = el(box, "section"), top = Math.max(...list.map((x) => x.v), 0); el(s, "h2", title); const u = el(s, "ul", "", "bars"); list.forEach((x) => { const li = el(u, "li"); el(li, "span", x.k); const b = el(li, "div", "", "track"); el(b, "i").style.width = top ? x.v / top * 100 + "%" : "0"; el(li, "b", fmt(x.v)); if (x.tip) li.title = x.tip; }); if (extra) el(s, "p", extra, "note"); };
  const analysis = (l, r, mine) => {
    const box = $("own"), s = R.totals(l); if (!l.length) return el(box, "p", t().none, "empty");
    const start = period === "all" ? l.reduce((a, o) => o.day < a ? o.day : a, r.to) : r.from, end = r.to > today ? today : r.to;
    const h = el(box, "div", "", "hero-n"); el(h, "p", t().total); el(h, "strong", rupee(s.sales));
    if (r.was) { const w = R.totals(R.within(mine, r.was.from, r.was.to)).sales, d = s.sales - w, when = span(r.was.from, r.was.to); el(h, "p", !w ? t().nowas(when) : lang === "hi" ? `${when} के मुकाबले ${d ? `${rupee(Math.abs(d))} ${d > 0 ? t().up : t().down} (${num(Math.round(Math.abs(d) / w * 100))}%)` : t().same}` : d ? `${rupee(Math.abs(d))} ${d > 0 ? t().up : t().down} (${num(Math.round(Math.abs(d) / w * 100))}%) ${t().than(when)}` : `${t().same} as ${when}`, "was"); }
    facts(box, [[t().orders, num(s.orders)], [t().avg, rupee(s.average)], [t().qty, amount(s)], [t().got, rupee(s.got)], [t().due, rupee(s.due)], [t().cancelled, num(s.cancelled)]]);
    if (s.refund) el(box, "p", t().refund(rupee(s.refund)), "note owe"); if (!s.orders) return;
    if (start < end) columns(box, R.overTime(l, start, end));
    const g = el(box, "div", "", "grid"), hi = lang === "hi", n1 = (v) => v.toLocaleString("en-IN", { maximumFractionDigits: 1 }), by = (k) => R.count(l, k), pick = (list, k) => list.find((x) => x.k === k);
    const ring = el(g, "section"); el(ring, "h2", hi ? "ऑर्डर कहाँ तक पहुँचे" : "Orders by status"); window.CHART.ring(ring, ["new", "accepted", "ready", "done", "cancelled"].map((k) => ({ k, name: t().st[k], v: l.filter((o) => o.status === k).length })), hi ? "रद्द मिलाकर" : "with cancelled");
    if (R.gap(start, end) >= 6) bars(g, hi ? "किस दिन ज़्यादा ऑर्डर आते हैं (औसत)" : "Busiest days (average orders a day)", R.weekdays(l, start, end).map((x) => ({ k: t().wd[x.d], v: x.average, tip: t().ord(x.orders) })), n1);
    bars(g, hi ? "किस समय ऑर्डर आते हैं" : "When orders come in", R.hours(l).map((x, i) => ({ k: t().hour[i], v: x.orders })), num);
    const nm = (x) => x.name[lang] || x.name.hi, prods = R.items(l, (x) => x.id); bars(g, hi ? "कौन-सी मिठाई कितनी बिकी (डिलीवरी के बिना)" : "Sales by product (without delivery)", prods.slice(0, 10).map((x) => ({ k: nm(x), v: x.sales, tip: `${amount(x)}, ${t().ord(x.orders)}` })), rupee);
    const quant = R.items(l, (x) => `${x.id}/${x.mode}/${x.n}`).sort((a, b) => b.orders - a.orders || b.sales - a.sales).slice(0, 6); bars(g, hi ? "सबसे ज़्यादा ली गई मात्रा (ऑर्डर)" : "Most ordered quantities (orders)", quant.map((x) => ({ k: `${nm(x)}, ${window.PAY.one(x, lang)}`, v: x.orders, tip: rupee(x.sales) })), num);
    const pay = by((o) => o.paid || "none"); bars(g, hi ? "पेमेंट कैसे मिला" : "How customers paid", [...new Set(["upi", "cash", ...pay.map((x) => x.k).filter((k) => k !== "none"), "none"])].map((k) => ({ k: k === "none" ? t().none1 : method(k), v: pick(pay, k)?.sales || 0, tip: t().ord(pick(pay, k)?.orders || 0) })), rupee);
    const km = by((o) => o.km).sort((a, b) => a.k - b.k); bars(g, hi ? "दुकान से या डिलीवरी (ऑर्डर)" : "Pickup or delivery (orders)", km.map((x) => ({ k: x.k ? t().km(x.k) : t().pick, v: x.orders, tip: rupee(x.sales) })), num, s.fee ? `${t().fee}: ${rupee(s.fee)}` : "");
    const m = R.items(l, (x) => x.mode); bars(g, hi ? "किलो या पीस (डिलीवरी के बिना)" : "By kilo or by piece (without delivery)", ["kg", "pc"].map((k) => ({ k: k === "kg" ? t().kgs : t().pcs, v: pick(m, k)?.sales || 0, tip: t().ord(pick(m, k)?.orders || 0) })), rupee);
    const w = by((o) => o.src); if (!$("src").value) bars(g, hi ? "वेबसाइट या दुकान (बिक्री)" : "Website or shop (sales)", ["web", "shop"].map((k) => ({ k: t()[k], v: pick(w, k)?.sales || 0, tip: t().ord(pick(w, k)?.orders || 0) })), rupee);
    const p = R.people(l); if (!p.all.length) return; const c = el(box, "section", "", "wide"); el(c, "h2", hi ? "सबसे अच्छे ग्राहक" : "Best customers"); el(c, "p", t().rep(p.repeat, p.all.length), "note"); table(c, t().cust, p.all.slice(0, 5).map((x) => [x.name, x.phone, num(x.orders), rupee(x.sales)]), [2, 3]);
  };
  const draw = () => {
    $("owner").hidden = !view; if (!view) return;
    document.querySelectorAll("#period button").forEach((b) => { b.textContent = t().p[b.dataset.p]; b.setAttribute("aria-pressed", b.dataset.p === period); });
    $("dates").hidden = period !== "custom"; $("tools").hidden = view !== "all";
    [...$("st").options].forEach((o) => { o.textContent = !o.value ? t().any : o.value === "unpaid" ? t().stUnpaid : t().st[o.value]; });
    [...$("src").options].forEach((o) => { o.textContent = t().src[o.value]; });
    $("own-msg").textContent = note; const open = !!$("own").querySelector("details[open]"); $("own").textContent = ""; if (!ready || (period === "custom" && note)) return;
    const r = now(), from = $("src").value, mine = from ? rows.filter((o) => o.src === from) : rows, l = R.within(mine, r.from, r.to); view === "all" ? all(l) : analysis(l, r, mine); if (open) { const d = $("own").querySelector("details"); if (d) d.open = true; }
  };
  const load = async () => {
    if (!view) return; const mine = ++ask; note = "";
    if (period === "custom") { if (!$("from").value || !$("to").value) return; if ($("from").value > $("to").value) { note = t().bad; return draw(); } }
    $("own").classList.add("wait");
    try {
      const r0 = R.range(period, today || new Date(Date.now() + 198e5).toISOString().slice(0, 10), $("from").value, $("to").value), r = await fetch("/api/admin/report?from=" + (r0.was?.from || r0.from), { cache: "no-store" });
      if (mine !== ask) return; if (r.status === 401) return out(); if (!r.ok) throw new Error(r.status); const d = await r.json(); if (mine !== ask) return; rows = d.rows; today = d.today; ready = true;
    } catch { if (mine !== ask) return; note = t().net; }
    $("own").classList.remove("wait"); draw();
  };
    $("period").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.p === "custom" && period !== "custom" && today) { const r = now(); $("from").value ||= period === "all" ? R.add(today, -29) : r.from; $("to").value ||= r.to; } period = b.dataset.p; shown = 50; note = ""; document.querySelectorAll("#period button").forEach((x) => x.setAttribute("aria-pressed", x === b)); $("dates").hidden = period !== "custom"; load(); };
  $("from").onchange = $("to").onchange = () => { shown = 50; load(); }; $("find").oninput = $("src").onchange = $("st").onchange = () => { shown = 50; draw(); };
  let wide = innerWidth < 760; addEventListener("resize", () => { if (wide !== innerWidth < 760) { wide = !wide; draw(); } });
  return { show: (v) => { if (v === view) return; view = v; shown = 50; draw(); load(); }, find: (p) => { period = "all"; $("find").value = p; $("src").value = $("st").value = ""; shown = 50; view = "all"; draw(); load(); }, lang: (l) => { lang = l; note = ""; draw(); }, refresh: load, onOut: (f) => { out = f; }, clear: () => { ask++; rows = []; ready = false; view = ""; $("find").value = $("src").value = ""; $("own").textContent = ""; $("own").classList.remove("wait"); draw(); } };
})();
