// Remembers a returning customer: from their account if they are logged in, otherwise only on their own phone and only if they tick the box.
// Each past order is opened with its own secret token, so nobody can look up another person's orders.
window.ME = (() => {
  const C = window.SHOP, $ = (id) => document.getElementById(id), KEY = "peda-me", MAX = 20, YEAR = 365 * 864e5;
  const T = {
    hi: { hello: (n) => `नमस्ते, ${n}`, list: (n) => `मेरे ऑर्डर (${n})`, again: "फिर से ऑर्डर", see: "बिल देखिए", forget: "मेरी जानकारी हटाइए", acct: "मेरा अकाउंट", inside: "आप लॉग इन हैं। यह ऑर्डर आपके अकाउंट में सेव होगा।", saved: "आपकी जानकारी इस फ़ोन पर सेव है।", sure: "इस फ़ोन से आपका नाम, नंबर, पता और ऑर्डर की सूची हट जाएगी। दुकान के पास आपके ऑर्डर रहेंगे। हटाएँ?", paid: "पेमेंट मिल गया", due: "पेमेंट बाकी है", check: "पेमेंट जाँची जा रही है", off: "रद्द", ready: "ऑर्डर तैयार है", load: "देखा जा रहा है…", net: "अभी नहीं खुला। इंटरनेट देखकर फिर कोशिश कीजिए।", gone: "यह ऑर्डर अब उपलब्ध नहीं है।" },
    en: { hello: (n) => `Namaste, ${n}`, list: (n) => `My orders (${n})`, again: "Order again", see: "See bill", forget: "Forget me", acct: "My account", inside: "You are logged in. This order will be saved in your account.", saved: "Your details are saved on this phone.", sure: "Your name, number, address and order list will be removed from this phone. The shop still keeps your orders. Remove them?", paid: "Payment received", due: "Payment due", check: "Payment being checked", off: "Cancelled", ready: "Order is ready", load: "Checking…", net: "This did not open. Check the internet and try again.", gone: "This order is no longer available." }
  };
  let lang = "hi", me = null, app = null, live = {}, opened = false, note = "";
  const t = () => T[lang], rupee = (n) => "₹" + n.toLocaleString("en-IN");
  const save = () => { if (me?.acct) return true; try { localStorage.setItem(KEY, JSON.stringify(me)); return true; } catch { return false; } };
  const read = () => {
    try {
      const m = JSON.parse(localStorage.getItem(KEY));
      if (!m || typeof m.name !== "string" || !Array.isArray(m.orders)) return null;
      if (Date.now() - m.at > YEAR) { localStorage.removeItem(KEY); return null; }
      return m;
    } catch { return null; }
  };
  const status = async (o) => { const r = await fetch("/api/pay/status", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ key: o.key, token: o.token }) }); if (r.status === 404) return null; if (!r.ok) throw new Error(r.status); return (await r.json()).bill; };
  const drop = (o) => { me.orders = me.orders.filter((x) => x.key !== o.key); save(); };
  const label = (b) => b.cancelled ? t().off : b.stage === "ready" ? t().ready : b.paid ? t().paid : b.claim ? t().check : t().due;
  const draw = () => {
    const box = $("mine"); box.hidden = !me; $("keep-f").hidden = !!me || !C.saveOrders; $("join-f").hidden = !!me?.acct || !C.saveOrders; if (!me) return;
    const add = (to, tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; to.append(e); return e; };
    const button = (to, text, cls, fn) => { const b = add(to, "button", text, cls); b.type = "button"; b.onclick = fn; return b; };
    box.textContent = ""; const h = add(box, "div", "", "mine-h"), l = add(h, "div");
    add(l, "h2", t().hello(me.name)); add(l, "p", me.acct ? t().inside : t().saved); if (me.acct) { const a = add(h, "a", t().acct, "forget"); a.href = "account.html"; } else button(h, t().forget, "forget", forget);
    if (!me.orders.length) return;
    const d = add(box, "details"); d.open = opened; add(d, "summary", t().list(me.orders.length));
    d.ontoggle = () => { if (d.open && !opened) { opened = true; check(); } else opened = d.open; };
    const ul = add(d, "ul");
    me.orders.forEach((o) => {
      const li = add(ul, "li"), i = add(li, "div"), a = add(li, "div", "", "mine-a");
      add(i, "b", `${window.PAY.qty(o, lang)}, ${rupee(o.total)}`); add(i, "span", `${o.date.split("-").reverse().join("-")}, ${o.ref}`);
      if (live[o.key]) add(i, "span", live[o.key] === "load" ? t().load : label(live[o.key]), "mine-s");
      const name = `${window.PAY.qty(o, lang)}, ${o.ref}`;
      button(a, t().again, "main", () => app.again(o)).setAttribute("aria-label", `${t().again}: ${name}`); button(a, t().see, "", () => see(o)).setAttribute("aria-label", `${t().see}: ${name}`);
    });
    const p = add(box, "p", note, "err"); p.setAttribute("role", "status");
  };
  // Looks up payment status only when the customer opens the list, and only for the newest orders
  const check = async () => {
    const some = me.orders.slice(0, 8).filter((o) => !live[o.key]); some.forEach((o) => { live[o.key] = "load"; }); draw();
    await Promise.all(some.map(async (o) => { try { const b = await status(o); if (!me) return; if (b) live[o.key] = b; else { delete live[o.key]; drop(o); } } catch { delete live[o.key]; } }));
    draw();
  };
  const see = async (o) => {
    note = "";
    try { const b = await status(o); if (!me) return; if (!b) { drop(o); note = t().gone; } else { live[o.key] = b; app.see({ key: o.key, token: o.token, at: Date.now() }, b); } } catch { note = t().net; }
    draw();
  };
  const forget = () => {
    if (!window.confirm(t().sure)) return;
    try { localStorage.removeItem(KEY); localStorage.removeItem("peda-order"); } catch { /* nothing was saved */ }
    me = null; $("order").reset(); location.reload();
  };
  // Called after an order is saved by the shop
  const add = (order, r) => {
    if (me?.acct) { me.orders = [{ key: r.key, token: r.token, ...r.bill, zone: order.zone }, ...me.orders].slice(0, MAX); return draw(); }
    if (!me && !$("keep").checked) return;
    const old = me?.orders || [], b = r.bill;
    me = { name: order.name, phone: order.phone, addr: order.addr || me?.addr || "", near: (order.addr ? order.near : me?.near) || "", pin: (order.addr ? order.pin : me?.pin) || "", zone: order.zone, at: Date.now(), orders: [{ key: r.key, token: r.token, ref: b.ref, date: b.date, mode: b.mode, n: b.n, items: b.items, total: b.total, zone: order.zone }, ...old].slice(0, MAX) };
    if (!save()) me = null; draw();
  };
  // Keeps the list in step with the bill on the page
  const update = (b) => { const k = `${b.date}/${b.ref}`; if (!me || !me.orders.some((o) => o.key === k) || (live[k] && live[k] !== "load" && label(live[k]) === label(b))) return; live[k] = b; draw(); };
  // Someone who is logged in sees their account instead of what this phone remembers
  const account = async () => {
    try {
      const r = await fetch("/api/me/get", { cache: "no-store", signal: AbortSignal.timeout(8000) }); if (!r.ok) return; const d = await r.json(); window.SITE.inside(!!d.me); if (!d.me) return;
      const typed = $("name").value && $("name").value !== me?.name, zone = (b) => C.delivery.findIndex((z) => z.km === b.km) + 1;
      me = { acct: true, name: d.me.name, phone: d.me.tel, addr: d.me.addr, near: d.me.near, pin: d.me.pin, zone: d.me.zone, orders: d.orders.slice(0, MAX).map((o) => ({ key: o.key, token: o.token, ...o.bill, zone: zone(o.bill) })) }; live = {}; if (!typed) app.fill(me); draw();
    } catch { /* checkout works without it */ }
  };
  return { add, update, start: (a) => { app = a; me = C.saveOrders ? read() : null; if (me) app.fill(me); draw(); if (C.saveOrders) account(); }, lang: (l) => { lang = l; note = ""; if (app) draw(); } };
})();
