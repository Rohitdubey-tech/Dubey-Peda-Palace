// Dashboard, customers, enquiries, prices, website text and settings on the admin page.
(() => {
  const A = window.ADMIN, R = window.REPORT, S = window.SHOP, $ = (id) => document.getElementById(id), { api, el, rupee } = A, num = (n) => n.toLocaleString("en-IN");
  const T = {
    hi: { range: { today: "आज", week: "पिछले 7 दिन", days30: "पिछले 30 दिन", month: "इस महीने" }, orders: "कुल ऑर्डर", fresh: "नए, लेना बाकी", doing: "बन रहे या तैयार", given: "दे दिए", sales: "कुल बिक्री", up: (p) => `पिछले समय से ${p}% ज़्यादा`, down: (p) => `पिछले समय से ${p}% कम`, same: "पिछले समय के बराबर", n: (n) => `${num(n)} ऑर्डर`, none: "इस समय में कोई ऑर्डर नहीं है।", head: ["ऑर्डर नंबर", "ग्राहक", "मात्रा", "कुल", "स्थिति"], walk: "दुकान पर आए ग्राहक", gone: "जानकारी हटाई गई", net: "इंटरनेट या सर्वर में दिक्कत है। फिर कोशिश कीजिए।", saving: "सेव हो रहा है…", saved: "सेव हो गया। वेबसाइट पर अब यही दिखेगा।", bad: "सेव नहीं हुआ। ऊपर भरी जानकारी एक बार देखिए।", busy: "सेव नहीं हुआ। फिर कोशिश कीजिए।", cust: ["ग्राहक", "मोबाइल", "ऑर्डर", "कुल खरीद", "पिछला ऑर्डर", ""], see: "ऑर्डर देखिए", nocust: "कोई ग्राहक नहीं मिला।", code: (c) => `कोड: ${c}। 30 मिनट तक चलेगा, एक ही बार।`, nocode: "इस नंबर का कोई अकाउंट नहीं है।", badnum: "10 अंकों का मोबाइल नंबर लिखिए।", noenq: "अभी कोई संदेश नहीं है।", call: "कॉल", done: "जवाब दे दिया", undo: "वापस नया कीजिए", del: "हटाइए", sure: "यह संदेश हमेशा के लिए हट जाएगा। हटाएँ?", isnew: "नया", isdone: "जवाब दिया", kg: "किलो", g: "ग्राम", size: "पैक का वज़न सही लिखिए। वही पैक दो बार नहीं हो सकता।", many: "ज़्यादा से ज़्यादा 8 पैक रख सकते हैं।", need: "हिन्दी और English, दोनों भरिए।", km: "कितने किमी तक", rs: "चार्ज (₹)", off: "हटाइए", qh: "सवाल (हिन्दी)", qe: "Question (English)", ah: "जवाब (हिन्दी)", ae: "Answer (English)", inStock: "स्टॉक में है", noStock: "ख़त्म", hid: "वेबसाइट पर नहीं", edit: "बदलिए", newP: "नई मिठाई", names: "नाम हिन्दी और English, दोनों में लिखिए।", price: "किलो या पीस, कम से कम एक दाम लिखिए।", onePack: "किलो से बेचने के लिए कम से कम एक पैक जोड़िए।", pic: "यह फ़ोटो नहीं खुली। JPG या PNG फ़ोटो चुनिए।", picUp: "फ़ोटो भेजी जा रही है…", picOk: "फ़ोटो आ गई। अब सेव कीजिए।", delP: (n) => `${n} हमेशा के लिए हट जाएगा। पुराने ऑर्डर बने रहेंगे। हटाएँ?`, delNo: "नहीं हटा। वेबसाइट पर कम से कम एक मिठाई दिखनी चाहिए।", delOk: "हट गया।", lose: "बदलाव सेव नहीं हुए हैं। छोड़ दें?", per: { kg: "प्रति किलो", pc: "प्रति पीस" }, unsaved: "बदलाव सेव नहीं हुए हैं।" },
    en: { range: { today: "Today", week: "Last 7 days", days30: "Last 30 days", month: "This month" }, orders: "Total orders", fresh: "New, to accept", doing: "Being made or ready", given: "Given", sales: "Total sales", up: (p) => `${p}% more than the period before`, down: (p) => `${p}% less than the period before`, same: "Same as the period before", n: (n) => `${num(n)} ${n === 1 ? "order" : "orders"}`, none: "No orders in this period.", head: ["Order number", "Customer", "Quantity", "Total", "Status"], walk: "Walk-in customer", gone: "Details deleted", net: "There is a problem with the internet or server. Try again.", saving: "Saving…", saved: "Saved. The website now shows this.", bad: "Not saved. Please check what you entered above.", busy: "Not saved. Please try again.", cust: ["Customer", "Mobile", "Orders", "Total bought", "Last order", ""], see: "See orders", nocust: "No customers found.", code: (c) => `Code: ${c}. Works once, for 30 minutes.`, nocode: "There is no account with this number.", badnum: "Enter a 10-digit mobile number.", noenq: "No messages yet.", call: "Call", done: "Mark as answered", undo: "Mark as new", del: "Delete", sure: "This message will be permanently deleted. Delete it?", isnew: "New", isdone: "Answered", kg: "kg", g: "g", size: "Enter a valid pack weight that is not already listed.", many: "You can have up to 8 packs.", need: "Fill in both Hindi and English.", km: "Up to how many km", rs: "Charge (₹)", off: "Remove", qh: "Question (Hindi)", qe: "Question (English)", ah: "Answer (Hindi)", ae: "Answer (English)", inStock: "In stock", noStock: "Out of stock", hid: "Not on the website", edit: "Edit", newP: "New product", names: "Enter the name in both Hindi and English.", price: "Enter at least one price, per kg or per piece.", onePack: "Add at least one pack size to sell by the kilo.", pic: "This photo did not open. Choose a JPG or PNG photo.", picUp: "Sending the photo…", picOk: "Photo added. Now press Save.", delP: (n) => `${n} will be permanently deleted. Past orders stay. Delete it?`, delNo: "Not deleted. At least one product must show on the website.", delOk: "Deleted.", lose: "Your changes are not saved. Leave them?", per: { kg: "per kg", pc: "per piece" }, unsaved: "You have changes that are not saved." }
  };
  const t = () => T[A.lang], day = (s) => new Date((s + 19800) * 1000).toISOString().slice(0, 10).split("-").reverse().join("-");
  let rows = null, people = null, range = "week", ask = 0, filled = false, sizes = [], off = [], fail = false, item = null, photo = ""; const dirty = new Set();

  /* Dashboard */
  const report = async (from) => { const r = await api("report?from=" + from); if (r.code === 401) { A.out(); return null; } if (r.code !== 200) throw new Error(r.code); return r.data.rows; };
  const dash = () => {
    [...$("d-range").options].forEach((o) => { o.textContent = t().range[o.value]; }); $("d-msg").textContent = fail ? t().net : ""; if (!rows) return;
    const x = R.range(range, A.today), l = R.within(rows, x.from, x.to), now = R.totals(l), was = R.totals(R.within(rows, x.was.from, x.was.to)), n = (...k) => l.filter((o) => k.includes(o.status)).length, cards = $("d-cards"); cards.textContent = "";
    const more = (a, b) => { if (!b) return ""; const p = Math.round(Math.abs(a - b) / b * 100); return !p ? t().same : a > b ? t().up(p) : t().down(p); };
    [[t().orders, num(now.orders), more(now.orders, was.orders)], [t().fresh, num(n("new"))], [t().doing, num(n("accepted", "ready"))], [t().given, num(n("done"))], [t().sales, rupee(now.sales), more(now.sales, was.sales)]].forEach(([k, v, m]) => { const c = el(cards, "div", "", "card"); el(c, "p", k); el(c, "strong", v); if (m) el(c, "small", m); });
    $("d-line").textContent = $("d-ring").textContent = $("d-last").textContent = "";
    const time = R.overTime(l, x.from, x.to).points; window.CHART.line($("d-line"), time.map((p) => ({ v: p.orders, short: `${+p.from.slice(8)}/${+p.from.slice(5, 7)}`, main: t().n(p.orders), more: rupee(p.sales), name: p.from.split("-").reverse().join("-") })), `${t().orders}: ${num(now.orders)}`);
    window.CHART.ring($("d-ring"), ["new", "accepted", "ready", "done", "cancelled"].map((k) => ({ k, name: A.st[k], v: n(k) })), A.lang === "hi" ? "रद्द मिलाकर" : "with cancelled");
    const last = [...rows].sort((a, b) => b.created - a.created).slice(0, 6); if (!last.length) { el($("d-last"), "p", t().none, "note"); return; }
    const g = table($("d-last"), t().head, [3]); last.forEach((o) => { const tr = el(g, "tr"), a = el(el(tr, "td"), "button", o.ref, "ref"); a.type = "button"; a.onclick = () => A.detail(o.key); el(tr, "td", o.name || (o.src === "shop" ? t().walk : t().gone)); el(tr, "td", window.PAY.qty(o, A.lang)); el(tr, "td", rupee(o.total), "n"); el(el(tr, "td"), "span", A.st[o.status], "pill " + o.status); });
  };
  const table = (to, head, nums) => { const b = el(el(to, "div", "", "scroll"), "table"), h = el(el(b, "thead"), "tr"); head.forEach((x, i) => { const c = el(h, x ? "th" : "td", x, nums.includes(i) ? "n" : ""); if (x) c.scope = "col"; }); return el(b, "tbody"); };
  const loadDash = async () => { const me = ++ask; try { const x = R.range(range, A.today), d = await report(x.was.from); if (me !== ask || !d) return; rows = d; fail = false; } catch { fail = true; } dash(); };

  /* Customers */
  const customers = () => {
    const box = $("c-list"); box.textContent = ""; if (!people) { if (fail) el(box, "p", t().net, "note owe"); return; } const w = $("c-find").value.trim().toLowerCase(), l = people.filter((p) => !w || `${p.name} ${p.phone}`.toLowerCase().includes(w));
    if (!l.length) return el(box, "p", t().nocust, "note"); const g = table(box, t().cust, [2, 3]);
    l.slice(0, 200).forEach((p) => { const tr = el(g, "tr"); el(tr, "td", p.name); el(el(tr, "td"), "a", p.phone).href = "tel:+91" + p.phone; el(tr, "td", num(p.orders), "n"); el(tr, "td", rupee(p.sales), "n"); el(tr, "td", day(p.at)); const b = el(el(tr, "td"), "button", t().see, "ref"); b.type = "button"; b.onclick = () => A.orders(p.phone); });
  };
  $("code").onsubmit = async (e) => {
    e.preventDefault(); const phone = $("code-p").value.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, ""), say = (m) => { $("code-m").textContent = m; }; if (!/^[6-9]\d{9}$/.test(phone)) return say(t().badnum); say("");
    try { const r = await fetch("/api/admin/code", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ phone }) }); if (r.status === 401) return A.out(); say(r.ok ? t().code((await r.json()).code) : r.status === 404 ? t().nocode : t().net); } catch { say(t().net); }
  };
  const loadPeople = async () => { try { const d = await report("2020-01-01"); if (!d) return; people = R.people(d).all.sort((a, b) => b.at - a.at); fail = false; } catch { fail = true; } customers(); };

  /* Enquiries */
  const enquiries = () => {
    const box = $("e-list"); box.textContent = ""; if (!A.enquiries.length) return el(box, "p", t().noenq, "note");
    [...A.enquiries].sort((a, b) => a.done - b.done || b.at - a.at).forEach((e) => {
      const a = el(box, "article", "", "enq"), h = el(a, "div", "", "enq-h"); el(h, "h2", e.name); el(h, "span", e.done ? t().isdone : t().isnew, "pill " + (e.done ? "done" : "new")); el(a, "p", `${e.phone}, ${day(e.at)}`, "note"); el(a, "p", e.message, "says"); const d = el(a, "div", "", "do");
      el(d, "a", t().call, e.done ? "" : "main").href = "tel:+91" + e.phone; const w = el(d, "a", "WhatsApp"); w.href = "https://wa.me/91" + e.phone; w.target = "_blank"; w.rel = "noopener noreferrer";
      const send = (text, body, cls, sure) => { const b = el(d, "button", text, cls); b.type = "button"; b.onclick = async () => { if (sure && !window.confirm(sure)) return; b.disabled = true; try { const r = await api("enquiry", { key: e.key, ...body }); if (r.code === 401) return A.out(); if (r.code !== 200) throw new Error(r.code); A.enquiry(r.data.enquiry, e.key); } catch { b.disabled = false; window.alert(t().net); } }; };
      send(e.done ? t().undo : t().done, { done: !e.done }); send(t().del, { remove: true }, "no-go", t().sure);
    });
  };

  /* Prices, text and settings. The forms are filled once, so a refresh never wipes what is being typed. */
  const v = (id) => $(id).value.trim(), int = (id) => /^\d+$/.test(v(id)) ? +v(id) : NaN, name = (g) => g < 1000 ? `${g} ${t().g}` : `${g / 1000} ${t().kg}`;
  const packs = () => {
    const box = $("p-sizes"), p = int("p-kg"); box.textContent = ""; $("p-packs").hidden = !(p > 0);
    sizes.forEach((g) => { const li = el(box, "li"); el(li, "b", name(g)); el(li, "span", p > 0 ? rupee(Math.round(g * p / 1000)) : ""); toggle(li, !off.includes(g), off.includes(g) ? t().noStock : t().inStock, (i) => { off = i.checked ? off.filter((x) => x !== g) : [...off, g]; touch("product"); packs(); $("p-sizes").children[sizes.indexOf(g)].querySelector("input").focus(); }).setAttribute("aria-label", `${name(g)}: ${t().inStock}`); const b = el(li, "button", t().off, "ref"); b.type = "button"; b.setAttribute("aria-label", `${t().off}: ${name(g)}`); b.onclick = () => { sizes = sizes.filter((x) => x !== g); off = off.filter((x) => x !== g); touch("product"); packs(); }; });
  };
  const say = (x) => x[A.lang] || x.hi, pic = (id, ph) => ph ? "/api/shop/photo/" + ph : id === "peda" ? "img/top.webp" : "img/none.svg";
  const toggle = (to, on, label, fn) => { const l = el(to, "label", "", "switch"), i = el(l, "input"); i.type = "checkbox"; i.setAttribute("role", "switch"); i.checked = on; el(l, "i"); el(l, "span", label); i.onchange = () => fn(i); return i; };
  // Saves one part and gives back 200 if it worked
  const send = async (m, part, data) => {
    m.textContent = t().saving;
    try { const r = await api("settings", { part, data }); if (r.code === 401) { A.out(); return 401; } if (r.code === 200) { const { upi, ...x } = r.data.shop; Object.assign(S, x); } m.textContent = r.code === 200 ? t().saved : r.code === 400 ? t().bad : t().busy; return r.code; } catch { m.textContent = t().net; return 0; }
  };
  const list = () => {
    const box = $("p-list"); box.textContent = "";
    S.products.forEach((p) => {
      const li = el(box, "li", "", p.out ? "out" : ""), im = el(li, "img"); im.src = pic(p.id, p.photo); im.alt = ""; im.width = im.height = 76; const w = el(li, "div"); el(w, "b", say(p.name)); el(w, "span", [p.kg && `${rupee(p.kg)} ${t().per.kg}`, p.pc && `${rupee(p.pc)} ${t().per.pc}`].filter(Boolean).join(", ")); if (p.hidden) el(w, "span", t().hid, "pill");
      toggle(li, !p.out, p.out ? t().noStock : t().inStock, async (i) => { i.disabled = true; const c = await send($("list-m"), "stock", { id: p.id, out: !i.checked }); if (c !== 200) i.checked = !i.checked; else if (item?.id === p.id) item.out = !i.checked; const at = S.products.findIndex((x) => x.id === p.id); list(); $("p-list").children[at]?.querySelector("input").focus(); }).setAttribute("aria-label", `${say(p.name)}: ${t().inStock}`);
      const b = el(li, "button", t().edit, "ghost"); b.type = "button"; b.setAttribute("aria-label", `${t().edit}: ${say(p.name)}`); b.onclick = () => edit(p);
    });
  };
  const PF = { "p-hi": ["name", "hi"], "p-en": ["name", "en"], "p-thi": ["text", "hi"], "p-ten": ["text", "en"], "p-ihi": ["ingredients", "hi"], "p-ien": ["ingredients", "en"], "p-shi": ["storage", "hi"], "p-sen": ["storage", "en"] };
  const head = () => { if (item) $("p-title").textContent = item.id ? say(item.name) : t().newP; $("p-img").src = pic(item?.id, photo); $("p-nophoto").hidden = !photo; };
  const edit = (p) => {
    if (dirty.has("product") && !window.confirm(t().lose)) return; dirty.delete("product");
    item = p ? { ...p } : { id: "", name: {}, kg: 0, pc: 0, sizes: [250, 500, 1000], outSizes: [], out: false, hidden: false, photo: "", text: {}, ingredients: {}, storage: {} };
    for (const k in PF) $(k).value = item[PF[k][0]]?.[PF[k][1]] || ""; $("p-kg").value = item.kg || ""; $("p-pc").value = item.pc || ""; sizes = [...item.sizes]; off = [...item.outSizes]; photo = item.photo; $("p-show").checked = !item.hidden; $("p-del").hidden = !item.id; $("p-e").textContent = $("product-m").textContent = $("list-m").textContent = ""; $("p-file").value = $("p-new").value = "";
    head(); packs(); $("product").hidden = false; $("p-title").focus({ preventScroll: true }); $("product").scrollIntoView({ block: "start" });
  };
  const shut = (msg) => { dirty.delete("product"); item = null; $("product").hidden = true; list(); $("list-m").textContent = msg || ""; $("p-h").focus({ preventScroll: true }); $("p-h").scrollIntoView({ block: "center" }); };
  const saveProduct = async () => {
    const m = $("product-m"), price = (id) => v(id) === "" ? 0 : int(id), kg = price("p-kg"), pc = price("p-pc"), d = { id: item.id, kg, pc, sizes, outSizes: off, out: item.out, hidden: !$("p-show").checked, photo, name: {}, text: {}, ingredients: {}, storage: {} }; for (const k in PF) d[PF[k][0]][PF[k][1]] = v(k);
    const no = !d.name.hi || !d.name.en ? t().names : !(kg > 0 || pc > 0) ? t().price : kg > 0 && !sizes.length ? t().onePack : [d.text, d.ingredients, d.storage].some((x) => !x.hi !== !x.en) ? t().need : ""; if (no) { m.textContent = no; return; }
    const b = $("product").querySelector(".save-r .btn"); b.disabled = true; const c = await send(m, "product", d); b.disabled = false; if (c === 200) shut(t().saved);
  };
  // Photos are cut to a square and made small on this device before they are sent
  const usePhoto = async () => {
    const f = $("p-file").files[0], m = $("product-m"), at = item; if (!f) return; m.textContent = t().picUp;
    try {
      const im = await createImageBitmap(f), n = Math.min(im.width, im.height), size = Math.min(900, n), c = document.createElement("canvas"); c.width = c.height = size; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, size, size); x.drawImage(im, (im.width - n) / 2, (im.height - n) / 2, n, n, 0, 0, size, size);
      const r = await api("photo", { data: c.toDataURL("image/jpeg", .85).split(",")[1] }); if (r.code === 401) return A.out(); if (r.code !== 200) { m.textContent = t().busy; return; } if (item !== at) return; photo = r.data.id; touch("product"); head(); m.textContent = t().picOk;
    } catch (e) { m.textContent = e instanceof TypeError ? t().net : t().pic; } finally { $("p-file").value = ""; }
  };
  const touch = (k) => { dirty.add(k); $(k + "-m").textContent = ""; };
  const field = (to, label, val, long, num) => { const l = el(to, "label"), s = el(l, "span", label), i = el(l, long ? "textarea" : "input"); if (long) i.rows = 3; if (num) { i.type = "number"; i.min = 0; } i.value = val; return i; };
  const zone = (z = { km: "", charge: "" }) => { const d = el($("s-zones"), "div", "", "zone"); field(d, t().km, z.km, false, true); field(d, t().rs, z.charge, false, true); const b = el(d, "button", t().off, "ghost"); b.type = "button"; b.onclick = () => { d.remove(); touch("delivery"); }; };
  const faq = (f = { q: {}, a: {} }) => { const d = el($("t-faq"), "div", "", "faq-i"); field(d, t().qh, f.q.hi || ""); field(d, t().qe, f.q.en || ""); field(d, t().ah, f.a.hi || "", true); field(d, t().ae, f.a.en || "", true); const b = el(d, "button", t().off, "ghost"); b.type = "button"; b.onclick = () => { d.remove(); touch("faq"); }; };
  const fill = () => {
    $("p-open").checked = S.open; list();
    if (!dirty.has("delivery")) { $("s-zones").textContent = ""; S.delivery.forEach(zone); $("s-hh").value = S.hours.hi; $("s-he").value = S.hours.en; $("s-maxkg").value = S.maxKg; $("s-maxpc").value = S.maxPieces; }
    if (!dirty.has("contact")) { $("s-wa").value = S.whatsapp.slice(2); $("s-ph").value = S.phones.join(", "); $("s-ah").value = S.place.hi; $("s-ae").value = S.place.en; $("s-fssai").value = S.fssai; }
    document.querySelectorAll("[data-c]").forEach((e) => { const [k, l] = e.dataset.c.split("."); if (!dirty.has(e.closest("form").id)) e.value = S.content[k][l]; }); if (!dirty.has("faq")) { $("t-faq").textContent = ""; S.content.faq.forEach(faq); }
    $("s-upi").textContent = [S.payment.upiId, S.payment.upiNumber, S.payment.upiName].filter(Boolean).join(", "); filled = true;
  };
  const loadShop = async () => { try { const r = await api("settings"); if (r.code === 401) return A.out(); if (r.code !== 200) throw new Error(r.code); const { upi, ...x } = r.data.shop; Object.assign(S, x); fill(); } catch { document.querySelectorAll(".save-m").forEach((p) => { p.textContent = t().net; }); } };
  const save = async (form, part, data) => {
    const m = $(form + "-m"), b = $(form).querySelector("button:not([type=button])"); m.textContent = t().saving; b.disabled = true;
    try { const r = await api("settings", { part, data }); if (r.code === 401) return A.out(); if (r.code === 200) { const { upi, ...x } = r.data.shop; Object.assign(S, x); dirty.delete(form); fill(); } m.textContent = r.code === 200 ? t().saved : r.code === 400 ? t().bad : t().busy; } catch { m.textContent = t().net; } finally { b.disabled = false; }
  };
  const forms = {
    product: saveProduct,
    delivery: () => save("delivery", "delivery", { delivery: [...$("s-zones").children].map((d) => { const [a, b] = d.querySelectorAll("input"); return { km: a.value === "" ? null : +a.value, charge: b.value === "" ? null : +b.value }; }), hours: { hi: v("s-hh"), en: v("s-he") }, maxKg: int("s-maxkg"), maxPieces: int("s-maxpc") }),
    contact: () => save("contact", "contact", { whatsapp: v("s-wa").replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, ""), phones: v("s-ph").split(",").map((p) => p.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "")).filter(Boolean), place: { hi: v("s-ah"), en: v("s-ae") }, fssai: v("s-fssai").replace(/\s/g, "") }),
    faq: () => save("faq", "content", { faq: [...$("t-faq").children].map((d) => { const [a, b, c, e] = [...d.querySelectorAll("input,textarea")].map((i) => i.value.trim()); return { q: { hi: a, en: b }, a: { hi: c, en: e } }; }) })
  };
  ["hero", "about"].forEach((f) => { forms[f] = () => { const d = {}; $(f).querySelectorAll("[data-c]").forEach((e) => { const [k, l] = e.dataset.c.split("."); (d[k] ??= {})[l] = e.value.trim(); }); if (Object.values(d).some((x) => !x.hi !== !x.en)) { $(f + "-m").textContent = t().need; return; } save(f, "content", d); }; });
  for (const k in forms) { $(k).onsubmit = (e) => { e.preventDefault(); forms[k](); }; $(k).addEventListener("input", (e) => { if (!["p-new", "p-file"].includes(e.target.id)) touch(k); }); }
  $("p-open").onchange = async () => { const i = $("p-open"); i.disabled = true; if (await send($("open-m"), "open", { open: i.checked }) !== 200) i.checked = !i.checked; i.disabled = false; i.focus(); };
  $("p-make").onclick = () => edit(null); $("p-file").onchange = usePhoto; $("p-nophoto").onclick = () => { photo = ""; touch("product"); head(); }; $("p-close").onclick = () => { if (!dirty.has("product") || window.confirm(t().lose)) shut(); };
  $("p-del").onclick = async () => { if (!window.confirm(t().delP(say(item.name)))) return; const c = await send($("product-m"), "remove", { id: item.id }); if (c === 200) shut(t().delOk); else if (c === 400) $("product-m").textContent = t().delNo; };
  $("p-kg").oninput = packs; $("p-add").onclick = () => { const g = Math.round(parseFloat($("p-new").value) * ($("p-unit").value === "kg" ? 1000 : 1)), no = sizes.length >= 8 ? t().many : !(g >= S.minGrams && g <= S.maxKg * 1000) || sizes.includes(g) ? t().size : ""; $("p-e").textContent = no; if (no) return; sizes = [...sizes, g].sort((a, b) => a - b); $("p-new").value = ""; touch("product"); packs(); };
  $("p-new").onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); $("p-add").click(); } }; $("z-add").onclick = () => { zone(); touch("delivery"); }; $("f-add").onclick = () => { faq(); touch("faq"); $("t-faq").lastChild.querySelector("input").focus(); };
  addEventListener("beforeunload", (e) => { if (dirty.size && !$("desk").hidden) e.preventDefault(); });

  $("d-range").onchange = () => { range = $("d-range").value; loadDash(); }; $("c-find").oninput = customers; let width = innerWidth; addEventListener("resize", () => { if (innerWidth !== width) { width = innerWidth; if (A.view === "dashboard") dash(); } });
  let was = "", said = "";
  A.on((x) => {
    if (x === true && $("desk").hidden) { rows = people = null; filled = false; dirty.clear(); item = null; $("product").hidden = true; $("p-list").textContent = ""; was = ""; ["d-cards", "d-line", "d-ring", "d-last", "c-list", "e-list"].forEach((k) => { $(k).textContent = ""; }); $("c-find").value = ""; $("code-p").value = $("code-m").textContent = ""; return; }
    if ($("desk").hidden) return; if (!filled) loadShop(); else if (said !== A.lang) { list(); if (item) { head(); packs(); } if (!dirty.has("delivery")) { $("s-zones").textContent = ""; S.delivery.forEach(zone); } if (!dirty.has("faq")) { $("t-faq").textContent = ""; S.content.faq.forEach(faq); } } said = A.lang;
    const go = { dashboard: () => { dash(); loadDash(); }, customers: () => { customers(); loadPeople(); }, enquiries }[A.view]; if (go) go(); was = A.view;
  });
})();
