// New-order alert for the admin page: a notice on the screen and a bell that repeats until someone taps it.
window.ALERTS = (() => {
  const $ = (id) => document.getElementById(id), rupee = (n) => "₹" + n.toLocaleString("en-IN");
  const T = {
    hi: { one: "नया ऑर्डर आया है", many: (n) => `${n} नए ऑर्डर आए हैं`, more: (n) => `और ${n} ऑर्डर`, on: "आवाज़ चालू है", off: "आवाज़ बंद है", tap: "आवाज़ चालू कीजिए", ok: (s) => `नए ऑर्डर पर नज़र है। आखिरी बार देखा: ${s}`, bad: "नए ऑर्डर नहीं देख पा रहे। इंटरनेट देखिए।" },
    en: { one: "New order", many: (n) => `${n} new orders`, more: (n) => `and ${n} more`, on: "Sound is on", off: "Sound is off", tap: "Turn on sound", ok: (s) => `Watching for new orders. Last checked: ${s}`, bad: "Cannot check for new orders. Check the internet." }
  };
  let lang = "hi", seen = null, fresh = [], rings = 0, ctx = null, want = true, last = "", fine = true, see = () => {};
  try { want = localStorage.getItem("peda-sound") !== "off"; } catch { /* private browsing */ }
  const t = () => T[lang], live = () => ctx?.state === "running";
  const bell = () => {
    if (!want || !live()) return;
    const out = ctx.createDynamicsCompressor(); out.connect(ctx.destination);
    [0, .22, .44, 1.1, 1.32, 1.54].forEach((at, i) => [1, 2.76].forEach((m, k) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), s = ctx.currentTime + .03 + at; o.frequency.value = [784, 988, 1319][i % 3] * m;
      g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(k ? .12 : .5, s + .008); g.gain.exponentialRampToValueAtTime(.001, s + (k ? .25 : .7)); o.connect(g).connect(out); o.start(s); o.stop(s + .75);
    }));
    window.ALERTS.rung = (window.ALERTS.rung || 0) + 1;
  };
  // Browsers allow sound only after a tap on the page, so the first tap anywhere switches it on
  const wake = async () => { try { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); ctx.onstatechange = draw; if (ctx.state !== "running") await ctx.resume(); } catch { /* no sound on this device */ } draw(); };
  const draw = () => {
    $("alert").hidden = !fresh.length;
    if (fresh.length) {
      const o = fresh[0], title = fresh.length === 1 ? t().one : t().many(fresh.length), text = `${o.name}, ${window.PAY.qty(o, lang)}, ${rupee(o.total)}${fresh.length > 1 ? ", " + t().more(fresh.length - 1) : ""}`;
      if ($("al-t").textContent !== title) $("al-t").textContent = title; if ($("al-d").textContent !== text) $("al-d").textContent = text;
    }
    const s = $("snd"), state = !want ? "off" : live() ? "on" : "tap"; s.textContent = t()[state]; s.dataset.s = state; s.setAttribute("aria-pressed", state === "on");
    $("live").textContent = !fine ? t().bad : last ? t().ok(last) : ""; $("live").classList.toggle("owe", !fine);
  };
  ["pointerdown", "keydown"].forEach((e) => addEventListener(e, (x) => { if (want && !live() && x.target?.id !== "snd") wake(); }));
  $("snd").onclick = async () => { const on = want && live(); want = !on; try { localStorage.setItem("peda-sound", want ? "on" : "off"); } catch { /* private browsing */ } if (want) { await wake(); bell(); } draw(); };
  const done = () => { fresh = []; rings = 0; draw(); };
  $("al-ok").onclick = done; $("al-see").onclick = () => { const o = fresh[0]; done(); if (o) see(o); };
  return {
    // The first list after login is the starting point; only orders after that ring
    orders: (list) => {
      if (seen) { const add = list.filter((o) => !seen.has(o.key) && o.status === "new"); if (add.length) { fresh = [...add, ...fresh].sort((a, b) => b.created - a.created); rings = 0; bell(); } }
      seen = new Set(list.map((o) => o.key));
      const open = new Set(list.filter((o) => o.status === "new").map((o) => o.key)); fresh = fresh.filter((o) => open.has(o.key)); draw(); // someone else already took it
    },
    again: () => { if (fresh.length && rings++ > 0 && rings <= 20) bell(); },
    checked: (ok) => { fine = ok; if (ok) last = new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }); draw(); },
    lang: (l) => { lang = l; draw(); }, onSee: (f) => { see = f; }, clear: () => { seen = null; fresh = []; last = ""; fine = true; draw(); }
  };
})();
