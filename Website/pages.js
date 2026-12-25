// Home, product, cart, bulk order and contact pages. Checkout has its own file.
(() => {
  const S = window.SITE, C = window.SHOP, $ = (id) => document.getElementById(id), page = document.body.dataset.page;
  const T = {
    hi: { each: (p) => `${p} प्रति किलो`, eachPc: (p) => `${p} प्रति पीस`, added: "कार्ट में डाल दिया।", see: "कार्ट देखिए", range: (a, b) => `${a} से ${b} के बीच लिखिए।`, less: "कम करें", more: "बढ़ाएँ", off: "हटाइए", empty: "आपका कार्ट खाली है।", items: (n) => `(${n} पैक)`, max: (a) => `एक ऑर्डर में ज़्यादा से ज़्यादा ${a}। इससे बड़े ऑर्डर के लिए दुकान पर कॉल कीजिए।`, min: (a) => `कम से कम ${a} का ऑर्डर कीजिए।`, fill: "संख्या लिखिए।", name: "अपना नाम लिखिए।", phone: "10 अंकों का मोबाइल नंबर लिखिए।", message: "अपना संदेश लिखिए।", sending: "भेजा जा रहा है…", sent: "संदेश दुकान को मिल गया। हम आपको कॉल करेंगे।", slow: "बहुत सारे संदेश भेजे गए हैं। थोड़ी देर बाद कोशिश कीजिए, या कॉल कीजिए।", fail: "संदेश नहीं पहुँचा। फिर कोशिश कीजिए, या दुकान पर कॉल कीजिए।", bulk: (n, q) => `नमस्ते, मुझे ${n} मेहमानों के लिए ${q} पेड़े चाहिए। तारीख: `, bulkKg: (q) => `नमस्ते, मुझे ${q} पेड़ा चाहिए। तारीख: ` },
    en: { each: (p) => `${p} per kg`, eachPc: (p) => `${p} per piece`, added: "Added to your cart.", see: "View cart", range: (a, b) => `Enter an amount from ${a} to ${b}.`, less: "Less", more: "More", off: "Remove", empty: "Your cart is empty.", items: (n) => `(${n} ${n === 1 ? "pack" : "packs"})`, max: (a) => `The largest order is ${a}. For more, please call the shop.`, min: (a) => `The smallest order is ${a}.`, fill: "Enter a number.", name: "Enter your name.", phone: "Enter a 10-digit mobile number.", message: "Write your message.", sending: "Sending…", sent: "The shop has your message. We will call you.", slow: "Too many messages were sent. Try again later, or call the shop.", fail: "Your message did not go through. Try again, or call the shop.", bulk: (n, q) => `Namaste, I need ${q} of peda for ${n} guests. Date: `, bulkKg: (q) => `Namaste, I need ${q} of peda. Date: ` }
  };
  const t = () => T[S.lang], num = (v) => /^\d+$/.test(v.trim()) ? +v : NaN, mark = (id, msg) => { $(id + "-e").textContent = msg || ""; $(id).setAttribute("aria-invalid", !!msg); $(id).setAttribute("aria-describedby", id + "-e"); };

  if (page === "peda") {
    let mode = "kg", s = C.sizes[Math.min(2, C.sizes.length - 1)], q = 1, own = false, bad = false;
    const list = () => mode === "kg" ? C.sizes : C.pieceSizes;
    const draw = () => {
      if (!own && !list().includes(s)) s = list()[0];
      $("price").textContent = bad ? "…" : S.rupee(S.cost(mode, s) * q); $("each").textContent = mode === "kg" ? t().each(S.rupee(C.pricePerKg)) : t().eachPc(S.rupee(C.pricePerPiece));
      $("chips").innerHTML = list().map((n) => `<button type="button" data-n="${n}" aria-pressed="${!own && n === s}"><b>${S.label(mode, n)}</b>${S.rupee(S.cost(mode, n))}</button>`).join("");
      $("amt-u").textContent = mode === "kg" ? S.t().kg : S.t().pc; $("q").textContent = q; $("less").disabled = q <= 1; $("more").disabled = q >= 99; $("less").setAttribute("aria-label", t().less); $("more").setAttribute("aria-label", t().more);
      $("add").disabled = $("buy").disabled = !C.open; $("see").textContent = t().see;
      document.querySelectorAll(".info [role=tab]").forEach((b) => { b.hidden = !S.say(C.content[b.dataset.k]); });
    };
    const typed = () => {
      const v = $("amt").value.trim(), [lo, hi] = S.limits(mode), n = mode === "kg" ? Math.round(parseFloat(v) * 1000) : num(v); own = !!v; bad = own && !(n >= lo && n <= hi);
      mark("amt", bad ? t().range(S.label(mode, lo), S.label(mode, hi)) : ""); if (own && !bad) s = n; draw(); return !bad;
    };
    const reset = () => { $("done").hidden = true; };
    document.querySelectorAll("[name=mode]").forEach((r) => { r.onchange = () => { mode = r.value; own = bad = false; q = 1; $("amt").value = ""; mark("amt"); s = mode === "kg" ? C.sizes[Math.min(2, C.sizes.length - 1)] : C.pieceSizes[1]; reset(); draw(); }; });
    $("chips").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; s = +b.dataset.n; own = bad = false; $("amt").value = ""; mark("amt"); reset(); draw(); $("chips").querySelector(`[data-n="${s}"]`).focus(); };
    $("less").onclick = () => { q--; reset(); draw(); }; $("more").onclick = () => { q++; reset(); draw(); }; $("amt").oninput = () => { reset(); typed(); };
    const put = () => { if (own && !typed()) { $("amt").focus(); return false; } return S.add(mode, s, q); };
    $("add").onclick = () => { if (put()) { $("done-t").textContent = t().added; $("done").hidden = false; q = 1; draw(); } }; $("buy").onclick = () => { if (put()) location.href = "checkout.html"; };
    const thumbs = [...document.querySelectorAll(".thumbs button")]; thumbs.forEach((b) => { b.onclick = () => { $("big").src = b.dataset.src; $("big").alt = b.querySelector("img").alt; thumbs.forEach((x) => x.setAttribute("aria-pressed", x === b)); }; });
    const tabs = [...document.querySelectorAll(".info [role=tab]")], open = (b) => { tabs.forEach((x) => { x.setAttribute("aria-selected", x === b); x.tabIndex = x === b ? 0 : -1; }); $("info").dataset.x = b.dataset.k; $("info").textContent = S.say(C.content[b.dataset.k]); $("info").setAttribute("aria-labelledby", b.id); };
    tabs.forEach((b) => { b.onclick = () => open(b); b.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key], l = tabs.filter((x) => !x.hidden); if (d) { const n = l[(l.indexOf(b) + d + l.length) % l.length]; open(n); n.focus(); } }; });
    S.on(() => { if (own) typed(); else draw(); $("done-t").textContent = t().added; });
  }

  if (page === "cart") S.on(() => {
    const c = S.cart, n = S.total(), box = $("lines"), [lo, hi] = S.limits(c.mode), some = c.lines.length > 0;
    $("none").hidden = some; $("full").hidden = !some; $("count").textContent = some ? t().items(S.packs()) : ""; box.textContent = "";
    c.lines.forEach((l, i) => {
      const li = document.createElement("li"); li.innerHTML = `<img src="img/top.webp" alt="" width="110" height="110"><div class="what"><b></b><span></span></div><div class="qty"><button type="button" data-d="-1">−</button><output></output><button type="button" data-d="1">+</button></div><strong></strong><button type="button" class="bin">${S.ic("trash-2")}</button>`;
      const name = S.label(c.mode, l.s); li.querySelector("b").textContent = S.lang === "hi" ? "पेड़ा" : "Peda"; li.querySelector("span").textContent = `${name}, ${S.rupee(S.cost(c.mode, l.s))}`; li.querySelector("output").textContent = l.q; li.querySelector("strong").textContent = S.rupee(S.cost(c.mode, l.s) * l.q);
      const [a, b] = li.querySelectorAll(".qty button"), x = li.querySelector(".bin"); a.disabled = l.q <= 1; a.setAttribute("aria-label", `${t().less}: ${name}`); b.setAttribute("aria-label", `${t().more}: ${name}`); x.setAttribute("aria-label", `${t().off}: ${name}`);
      const again = (d) => { const q = $("lines").children[i]?.querySelector(`[data-d="${d}"]`); (q && !q.disabled ? q : $("lines").children[i]?.querySelector('[data-d="1"]'))?.focus(); };
      a.onclick = () => { S.set(i, l.q - 1); again("-1"); }; b.onclick = () => { S.set(i, l.q + 1); again("1"); }; x.onclick = () => { S.set(i, 0); $("h").focus(); }; box.append(li);
    });
    const no = n > hi ? t().max(S.label(c.mode, hi)) : some && n < lo ? t().min(S.label(c.mode, lo)) : ""; $("c-e").textContent = no; $("c-q").textContent = S.label(c.mode, n); $("c-p").textContent = S.rupee(S.cost(c.mode, n)); $("go").classList.toggle("no", !!no || !C.open); $("go").toggleAttribute("aria-disabled", !!no || !C.open); $("go").onclick = (e) => { if (no || !C.open) e.preventDefault(); };
  });

  if (page === "bulk") {
    const m = () => document.querySelector("[name=fm]:checked").value; let n = 0;
    const draw = () => {
      const k = m(), [lo, hi] = S.limits(k); n = k === "pc" ? num($("ppl").value) * num($("each").value) : Math.round(parseFloat($("fkg").value) * 1000); $("f-pc").hidden = k !== "pc"; $("f-kg").hidden = k !== "kg";
      const no = !(n > 0) ? t().fill : n < lo ? t().min(S.label(k, lo)) : n > hi ? t().max(S.label(k, hi)) : ""; $("f-q").textContent = no || S.label(k, n); $("f-p").textContent = no ? "" : S.rupee(S.cost(k, n)); $("use").disabled = !!no || !C.open;
      const q = n > 0 ? S.label(k, n) : ""; $("ask").href = "contact.html" + (q ? "?m=" + encodeURIComponent(k === "pc" ? t().bulk(S.num(num($("ppl").value)), q) : t().bulkKg(q)) : "");
    };
    document.querySelectorAll("[name=fm]").forEach((r) => { r.onchange = draw; }); ["ppl", "each", "fkg"].forEach((k) => { $(k).oninput = draw; }); $("use").onclick = () => { if (S.add(m(), n)) location.href = "cart.html"; }; S.on(draw);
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
