// Home, product, cart, bulk order and contact pages. Checkout has its own file.
(() => {
  const S = window.SITE, C = window.SHOP, $ = (id) => document.getElementById(id), page = document.body.dataset.page;
  const T = {
    hi: { gone: "यह अभी ख़त्म है। कृपया बाद में देखिए या दुकान पर कॉल कीजिए।", goneL: "ख़त्म। इसे हटाइए।", goneC: "कार्ट की कोई चीज़ ख़त्म हो गई है। उसे हटाकर आगे बढ़िए।", minP: (p, a) => `${p} कम से कम ${a} लीजिए।`, each: (p) => `${p} प्रति किलो`, eachPc: (p) => `${p} प्रति पीस`, added: "कार्ट में डाल दिया।", see: "कार्ट देखिए", range: (a, b) => `${a} से ${b} के बीच लिखिए।`, less: "कम करें", more: "बढ़ाएँ", off: "हटाइए", empty: "आपका कार्ट खाली है।", items: (n) => `(${n} पैक)`, max: (a) => `एक ऑर्डर में ज़्यादा से ज़्यादा ${a}। इससे बड़े ऑर्डर के लिए दुकान पर कॉल कीजिए।`, min: (a) => `कम से कम ${a} का ऑर्डर कीजिए।`, fill: "संख्या लिखिए।", name: "अपना नाम लिखिए।", phone: "10 अंकों का मोबाइल नंबर लिखिए।", message: "अपना संदेश लिखिए।", sending: "भेजा जा रहा है…", sent: "संदेश दुकान को मिल गया। हम आपको कॉल करेंगे।", slow: "बहुत सारे संदेश भेजे गए हैं। थोड़ी देर बाद कोशिश कीजिए, या कॉल कीजिए।", fail: "संदेश नहीं पहुँचा। फिर कोशिश कीजिए, या दुकान पर कॉल कीजिए।", bulk: (n, q) => `नमस्ते, मुझे ${n} मेहमानों के लिए ${q} चाहिए। तारीख: `, bulkKg: (q) => `नमस्ते, मुझे ${q} चाहिए। तारीख: ` },
    en: { gone: "This is out of stock right now. Please check later or call the shop.", goneL: "Out of stock. Please remove it.", goneC: "Something in your cart is out of stock. Remove it to continue.", minP: (p, a) => `Order at least ${a} of ${p}.`, each: (p) => `${p} per kg`, eachPc: (p) => `${p} per piece`, added: "Added to your cart.", see: "View cart", range: (a, b) => `Enter an amount from ${a} to ${b}.`, less: "Less", more: "More", off: "Remove", empty: "Your cart is empty.", items: (n) => `(${n} ${n === 1 ? "pack" : "packs"})`, max: (a) => `The largest order is ${a}. For more, please call the shop.`, min: (a) => `The smallest order is ${a}.`, fill: "Enter a number.", name: "Enter your name.", phone: "Enter a 10-digit mobile number.", message: "Write your message.", sending: "Sending…", sent: "The shop has your message. We will call you.", slow: "Too many messages were sent. Try again later, or call the shop.", fail: "Your message did not go through. Try again, or call the shop.", bulk: (n, q) => `Namaste, I need ${q} for ${n} guests. Date: `, bulkKg: (q) => `Namaste, I need ${q}. Date: ` }
  };
  const t = () => T[S.lang], num = (v) => /^\d+$/.test(v.trim()) ? +v : NaN, mark = (id, msg) => { $(id + "-e").textContent = msg || ""; $(id).setAttribute("aria-invalid", !!msg); $(id).setAttribute("aria-describedby", id + "-e"); };

  if (page === "peda") {
    const want = new URLSearchParams(location.search).get("p"); let P = S.product(want) || S.star(), mode, s, q = 1, own = false, bad = false; S.pick = P.id;
    const list = () => mode === "kg" ? P.sizes : C.pieceSizes, out = (n) => mode === "kg" && P.outSizes.includes(n), first = () => { const l = list(), free = l.filter((n) => !out(n)); return free[Math.min(mode === "kg" ? 2 : 1, free.length - 1)] ?? l[0]; };
    mode = P.kg ? "kg" : "pc"; s = first();
    const gone = () => P.out || (own ? false : out(s)) || (mode === "kg" && own && out(s));
    const draw = () => {
      P = S.product(P.id) || S.star(); S.pick = P.id; if (!P[mode]) { mode = P.kg ? "kg" : "pc"; s = first(); } if (!own && !list().includes(s)) s = first(); document.querySelectorAll("[name=mode]").forEach((r) => { r.checked = r.value === mode; }); $("seg").hidden = !(P.kg && P.pc);
      $("p-name").textContent = S.say(P.name); document.title = `${S.say(P.name)} | ${S.lang === "hi" ? "दुबे पेड़ा पैलेश" : "Dubey Peda Palace"}`; shots();
      $("price").textContent = bad ? "…" : S.rupee(S.cost(P, mode, s) * q); $("each").textContent = mode === "kg" ? t().each(S.rupee(P.kg)) : t().eachPc(S.rupee(P.pc));
      $("chips").innerHTML = list().map((n) => `<button type="button" data-n="${n}" aria-pressed="${!own && n === s}"${out(n) || P.out ? " disabled" : ""}><b>${S.label(mode, n)}</b>${out(n) || P.out ? S.t().gone : S.rupee(S.cost(P, mode, n))}</button>`).join("");
      $("amt-u").textContent = mode === "kg" ? S.t().kg : S.t().pc; $("q").textContent = q; $("less").disabled = q <= 1; $("more").disabled = q >= 99; $("less").setAttribute("aria-label", t().less); $("more").setAttribute("aria-label", t().more);
      const no = gone(); $("gone").hidden = !no; $("gone").textContent = t().gone; $("add").disabled = $("buy").disabled = !C.open || no; $("see").textContent = t().see; info();
    };
    // Photos: the shop's own photo if there is one. The drawn pictures are only for the peda.
    let was = ""; const shots = () => {
      const l = P.photo ? [S.photo(P)] : P.id === "peda" ? ["img/top.webp", "img/close.webp", "img/gift.webp", "img/box.webp"] : [S.photo(P)], k = l.join(); if (k === was) { $("big").alt = S.say(P.name); return; } was = k; $("big").src = l[0]; $("big").alt = S.say(P.name);
      const box = $("thumbs"); box.textContent = ""; box.hidden = l.length < 2; box.parentElement.classList.toggle("one", l.length < 2); if (l.length > 1) l.forEach((src, i) => { const b = document.createElement("button"), im = document.createElement("img"); b.type = "button"; b.setAttribute("aria-pressed", !i); im.src = src; im.alt = `${S.say(P.name)} ${i + 1}`; b.append(im); b.onclick = () => { $("big").src = src; [...box.children].forEach((x) => x.setAttribute("aria-pressed", x === b)); }; box.append(b); });
    };
    const typed = () => {
      const v = $("amt").value.trim(), [lo, hi] = S.limits(mode), n = mode === "kg" ? Math.round(parseFloat(v) * 1000) : num(v); own = !!v; bad = own && !(n >= lo && n <= hi);
      mark("amt", bad ? t().range(S.label(mode, lo), S.label(mode, hi)) : ""); if (own && !bad) s = n; draw(); return !bad;
    };
    const reset = () => { $("done").hidden = true; }, clean = () => { own = bad = false; $("amt").value = ""; mark("amt"); reset(); };
    document.querySelectorAll("[name=mode]").forEach((r) => { r.onchange = () => { mode = r.value; q = 1; clean(); s = first(); draw(); }; });
    $("chips").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; s = +b.dataset.n; clean(); draw(); $("chips").querySelector(`[data-n="${s}"]`).focus(); };
    $("less").onclick = () => { q--; reset(); draw(); }; $("more").onclick = () => { q++; reset(); draw(); }; $("amt").oninput = () => { reset(); typed(); };
    const put = () => { if (own && !typed()) { $("amt").focus(); return false; } if (gone()) return false; S.add(P.id, mode, s, q); return true; };
    $("add").onclick = () => { if (put()) { $("done-t").textContent = t().added; $("done").hidden = false; window.FEST?.fly($("big")); q = 1; draw(); } }; $("buy").onclick = () => { if (put()) location.href = "checkout.html"; };
    const tabs = [...document.querySelectorAll(".info [role=tab]")]; let at = tabs[0]; const info = () => { tabs.forEach((x) => { x.hidden = !S.say(P[x.dataset.k]); }); if (at.hidden) at = tabs.find((x) => !x.hidden) || at; tabs.forEach((x) => { x.setAttribute("aria-selected", x === at); x.tabIndex = x === at ? 0 : -1; }); $("info").textContent = S.say(P[at.dataset.k]); $("info").setAttribute("aria-labelledby", at.id); document.querySelector(".info").hidden = at.hidden; };
    tabs.forEach((b) => { b.onclick = () => { at = b; info(); }; b.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key], l = tabs.filter((x) => !x.hidden); if (d) { at = l[(l.indexOf(b) + d + l.length) % l.length]; info(); at.focus(); } }; });
    let asked = false; S.on(() => { if (!asked && want && P.id !== want && S.product(want)) { P = S.product(want); mode = P.kg ? "kg" : "pc"; s = first(); asked = true; } S.pick = P.id; if (own) typed(); else draw(); $("done-t").textContent = t().added; });
  }

  if (page === "cart") S.on(() => {
    const c = S.cart, box = $("lines"), some = c.length > 0, sum = $("c-sum");
    $("none").hidden = some; $("full").hidden = !some; $("count").textContent = some ? t().items(S.packs()) : ""; box.textContent = ""; sum.textContent = "";
    c.forEach((l, i) => {
      const { p, gone, price } = S.line(l), li = document.createElement("li"); li.innerHTML = `<img alt="" width="110" height="110"><div class="what"><b></b><span></span></div><div class="qty"><button type="button" data-d="-1">−</button><output></output><button type="button" data-d="1">+</button></div><strong></strong><button type="button" class="bin">${S.ic("trash-2")}</button>`;
      const name = `${p ? S.say(p.name) : ""} ${S.label(l.mode, l.s)}`.trim(); li.querySelector("img").src = p ? S.photo(p) : "img/none.svg"; li.querySelector("b").textContent = p ? S.say(p.name) : S.label(l.mode, l.s); li.querySelector("span").textContent = gone ? t().goneL : `${S.label(l.mode, l.s)}, ${S.rupee(S.cost(p, l.mode, l.s))}`; li.querySelector("span").className = gone ? "owe" : ""; li.querySelector("output").textContent = l.q; li.querySelector("strong").textContent = gone ? "" : S.rupee(price);
      const [a, b] = li.querySelectorAll(".qty button"), x = li.querySelector(".bin"); a.disabled = l.q <= 1 || gone; b.disabled = gone || l.q >= 999; a.setAttribute("aria-label", `${t().less}: ${name}`); b.setAttribute("aria-label", `${t().more}: ${name}`); x.setAttribute("aria-label", `${t().off}: ${name}`);
      const again = (d) => { const q = $("lines").children[i]?.querySelector(`[data-d="${d}"]`); (q && !q.disabled ? q : $("lines").children[i]?.querySelector('[data-d="1"]'))?.focus(); };
      a.onclick = () => { S.set(i, l.q - 1); again("-1"); }; b.onclick = () => { S.set(i, l.q + 1); again("1"); }; x.onclick = () => { S.set(i, 0); $("h").focus(); }; box.append(li);
      if (!gone) { const d = document.createElement("div"), k = document.createElement("dt"), v = document.createElement("dd"); k.textContent = `${S.say(p.name)}, ${S.label(l.mode, l.s * l.q)}`; v.textContent = S.rupee(price); d.append(k, v); sum.append(d); }
    });
    const no = some && S.trouble(), msg = !no ? "" : no[0] === "gone" ? t().goneC : no[0] === "max" ? t().max(S.label(no[1], S.limits(no[1])[1])) : t().minP(S.say(no[2].name), S.label(no[1], S.limits(no[1])[0]));
    $("c-e").textContent = msg; $("c-p").textContent = S.rupee(S.total()); $("go").classList.toggle("no", !!no || !C.open); $("go").toggleAttribute("aria-disabled", !!no || !C.open); $("go").onclick = (e) => { if (no || !C.open) e.preventDefault(); };
  });

  if (page === "bulk") {
    const m = () => document.querySelector("[name=fm]:checked").value; let n = 0;
    const draw = () => {
      const l = S.products().filter((p) => !p.out), keep = $("which").value; $("which").textContent = ""; l.forEach((p) => $("which").add(new Option(S.say(p.name), p.id))); if (l.some((p) => p.id === keep)) $("which").value = keep; $("which-f").hidden = l.length < 2; const P = l.find((p) => p.id === $("which").value);
      if (P && !P[m()]) document.querySelector(`[name=fm][value=${P.kg ? "kg" : "pc"}]`).checked = true; $("f-seg").hidden = !!P && !(P.kg && P.pc);
      const k = m(), [lo, hi] = S.limits(k); n = k === "pc" ? num($("ppl").value) * num($("each").value) : Math.round(parseFloat($("fkg").value) * 1000); $("f-pc").hidden = k !== "pc"; $("f-kg").hidden = k !== "kg";
      const no = !P ? t().gone : !(n > 0) ? t().fill : n < lo ? t().min(S.label(k, lo)) : n > hi ? t().max(S.label(k, hi)) : ""; $("f-q").textContent = no || S.label(k, n); $("f-p").textContent = no ? "" : S.rupee(S.cost(P, k, n)); $("use").disabled = !!no || !C.open;
      const q = n > 0 && P ? `${S.label(k, n)} ${S.say(P.name)}` : ""; $("ask").href = "contact.html" + (q ? "?m=" + encodeURIComponent(k === "pc" ? t().bulk(S.num(num($("ppl").value)), q) : t().bulkKg(q)) : "");
    };
    document.querySelectorAll("[name=fm]").forEach((r) => { r.onchange = draw; }); $("which").onchange = draw; ["ppl", "each", "fkg"].forEach((k) => { $(k).oninput = draw; }); $("use").onclick = () => { S.add($("which").value, m(), n); location.href = "cart.html"; }; S.on(draw);
  }

  if (page === "contact") {
    const given = new URLSearchParams(location.search).get("m"); if (given) $("message").value = given.slice(0, 300);
    let last = "", key = "";
    S.on(() => { if (key) $("sent").textContent = t()[key]; $("faq").textContent = ""; C.content.faq.forEach((f) => { const d = document.createElement("details"), s = document.createElement("summary"), p = document.createElement("p"); s.textContent = S.say(f.q); p.textContent = S.say(f.a); d.append(s, p); $("faq").append(d); }); $("faq-s").hidden = !C.content.faq.length; $("map").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Dubey Peda Palace, " + C.place.en); });
    $("form").onsubmit = async (e) => {
      e.preventDefault(); const v = (k) => $(k).value.trim(), phone = v("phone").replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, ""), no = { name: !v("name"), phone: !/^[6-9]\d{9}$/.test(phone), message: !v("message") }; let first;
      for (const k in no) { mark(k, no[k] ? t()[k] : ""); if (no[k]) first ??= $(k); } if (first) return first.focus();
      const body = JSON.stringify({ name: v("name"), phone, message: v("message") }), tell = (k) => { key = k; $("sent").textContent = t()[k]; }; if (body === last) return tell("sent");
      $("send").disabled = true; tell("sending"); try { const r = await fetch("/api/shop/enquiry", { method: "POST", headers: { "content-type": "application/json" }, body }); if (r.ok) { last = body; $("message").value = ""; } tell(r.ok ? "sent" : r.status === 429 ? "slow" : "fail"); } catch { tell("fail"); } $("send").disabled = false;
    };
  }
})();
