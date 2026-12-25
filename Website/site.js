// Shared by every customer page: header, footer, language, saved shop settings and the cart.
window.SITE = (() => {
  const C = window.SHOP, $ = (id) => document.getElementById(id), here = document.body.dataset.page;
  const store = { get: (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private browsing */ } } };
  let lang = new URLSearchParams(location.search).get("lang") || store.get("peda-site-lang"); if (lang !== "en") lang = "hi"; store.set("peda-site-lang", lang);
  const ic = (n, c = "") => `<svg class="ic ${c}" aria-hidden="true"><use href="icons.svg#${n}"/></svg>`;
  const T = {
    hi: { kg: "किलो", g: "ग्राम", pc: "पीस", ask: "नमस्ते! मुझे पेड़े के बारे में कुछ पूछना है।", call: "कॉल", free: "मुफ़्त", pickup: "दुकान से लेंगे", home: "होम डिलीवरी", swap: (a) => `एक ऑर्डर में किलो या पीस, एक ही चुन सकते हैं। कार्ट में पहले से ${a} है। उसे हटाकर यह डालें?`, cart: (n) => `कार्ट, ${n} पैक`, menu: "मेन्यू", closed: "अभी वेबसाइट से ऑर्डर बंद हैं। दुकान पर कॉल कीजिए।", demo: `DEMO: यहाँ के ऑर्डर सिर्फ़ ${location.host}/admin पर दिखेंगे`, sample: "यह नमूना वेबसाइट है। यहाँ किए गए ऑर्डर असली नहीं हैं।" },
    en: { kg: "kg", g: "g", pc: "pieces", ask: "Namaste! I have a question about your peda.", call: "Call", free: "Free", pickup: "Pick up from the shop", home: "Home delivery", swap: (a) => `One order can be by the kilo or by the piece, not both. Your cart already has ${a}. Replace it?`, cart: (n) => `Cart, ${n} ${n === 1 ? "pack" : "packs"}`, menu: "Menu", closed: "Online orders are closed right now. Please call the shop.", demo: `DEMO: orders placed here appear only at ${location.host}/admin`, sample: "This is a sample website. Orders placed here are not real." }
  };
  const t = () => T[lang], rupee = (n) => "₹" + n.toLocaleString("en-IN"), num = (n) => n.toLocaleString("en-IN");
  const NAV = [["home", "./", "होम", "Home"], ["peda", "peda.html", "हमारा पेड़ा", "Our Peda"], ["about", "about.html", "हमारे बारे में", "About Us"], ["bulk", "bulk.html", "बड़े ऑर्डर", "Bulk Orders"], ["contact", "contact.html", "संपर्क", "Contact"]];
  const link = ([k, h, hi, en]) => `<a href="${h}"${k === here ? ' aria-current="page"' : ""} data-en="${en}">${hi}</a>`;
  const logo = `${ic("logo", "logo")}<span data-en="Dubey Peda Palace">दुबे पेड़ा पैलेश</span>`;
  document.currentScript.insertAdjacentHTML("beforebegin", `<div class="strip"><p data-x="notice"></p></div><p class="closed" id="closed" hidden></p>
<header class="head"><div class="wrap"><a class="logo-a" href="./">${logo}</a><nav id="nav">${NAV.map(link).join("")}</nav>
<div class="tools"><button id="lang" type="button"></button><a class="cart-a" href="cart.html" id="cart-a">${ic("shopping-cart")}<b id="cart-n"></b></a><a class="btn dark order-a" href="peda.html" data-en="Order now">ऑर्डर कीजिए</a><button id="menu" type="button" aria-expanded="false" aria-controls="nav">${ic("menu")}</button></div></div></header>`);

  // Money and amounts. n = grams when mode is "kg", number of pieces when mode is "pc"
  const cost = (m, n) => m === "kg" ? Math.round(n * C.pricePerKg / 1000) : n * C.pricePerPiece;
  const label = (m, n) => m === "pc" ? `${num(n)} ${t().pc}` : n < 1000 ? `${n} ${t().g}` : `${num(n / 1000)} ${t().kg}`;
  const limits = (m) => m === "kg" ? [C.minGrams, C.maxKg * 1000] : [C.minPieces, C.maxPieces];
  let cart = store.get("peda-cart");
  const good = (c) => c && ["kg", "pc"].includes(c.mode) && Array.isArray(c.lines) && c.lines.every((l) => Number.isInteger(l.s) && l.s > 0 && Number.isInteger(l.q) && l.q > 0);
  if (!good(cart)) cart = { mode: "kg", lines: [] };
  const total = () => cart.lines.reduce((s, l) => s + l.s * l.q, 0), packs = () => cart.lines.reduce((s, l) => s + l.q, 0);
  const keep = () => { cart.lines = cart.lines.filter((l) => l.q > 0); store.set("peda-cart", cart); tell(); };
  const add = (mode, s, q = 1) => {
    if (cart.lines.length && cart.mode !== mode) { if (!window.confirm(t().swap(label(cart.mode, total())))) return false; cart = { mode, lines: [] }; }
    cart.mode = mode; const l = cart.lines.find((x) => x.s === s); if (l) l.q += q; else cart.lines.push({ s, q }); keep(); return true;
  };

  const subs = []; const tell = () => { chrome(); subs.forEach((f) => f()); };
  const SAVED = ["open", "pricePerKg", "pricePerPiece", "sizes", "delivery", "hours", "maxKg", "maxPieces", "whatsapp", "phones", "place", "fssai", "content"];
  const take = (d) => { if (d && d.pricePerKg > 0 && Array.isArray(d.sizes)) SAVED.forEach((k) => { if (d[k] !== undefined) C[k] = d[k]; }); };
  const load = async () => { try { const r = await fetch("/api/shop", { cache: "no-store", signal: AbortSignal.timeout(8000) }); if (!r.ok) return false; const d = await r.json(); take(d); store.set("peda-shop", d); tell(); return true; } catch { return false; } };
  const say = (v) => typeof v === "string" ? v : v?.[lang] || v?.hi || "";
  const chrome = () => {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-en]").forEach((e) => { e.dataset.hi ??= e.textContent; e.textContent = e.dataset[lang]; });
    document.querySelectorAll("[data-x]").forEach((e) => { const v = say(C.content[e.dataset.x]); e.textContent = v; e.hidden = !v; });
    document.querySelectorAll("[data-price]").forEach((e) => { const [m, n] = e.dataset.price.split(":"); e.textContent = rupee(cost(m, +n)); });
    document.querySelectorAll("[data-place]").forEach((e) => { e.textContent = say(C.place); }); document.querySelectorAll("[data-hours]").forEach((e) => { e.textContent = say(C.hours); });
    document.querySelectorAll("[data-calls]").forEach((e) => { e.innerHTML = C.phones.map((p) => `<a href="tel:+91${p}">${p.slice(0, 5)} ${p.slice(5)}</a>`).join(""); });
    document.querySelectorAll("[data-call]").forEach((e) => { e.href = "tel:+91" + C.phones[0]; });
    document.querySelectorAll("[data-wa]").forEach((e) => { e.href = `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(t().ask)}`; });
    document.querySelectorAll("[data-far]").forEach((e) => { const z = C.delivery.at(-1); e.hidden = !z; if (z) e.textContent = lang === "hi" ? `${z.km} किमी तक होम डिलीवरी` : `Home delivery up to ${z.km} km`; });
    $("lang").textContent = lang === "hi" ? "English" : "हिन्दी"; $("lang").lang = lang === "hi" ? "en" : "hi"; $("menu").setAttribute("aria-label", t().menu);
    const n = packs(); $("cart-n").textContent = n || ""; $("cart-a").setAttribute("aria-label", t().cart(n));
    $("closed").hidden = C.open; $("closed").textContent = t().closed; if ($("fssai")) $("fssai").textContent = C.fssai ? "FSSAI: " + C.fssai : "";
    const tag = $("sample"); if (tag) tag.textContent = C.demo ? t().demo : t().sample;
  };
  take(store.get("peda-shop"));
  if (C.demo || C.preview) document.querySelector(".strip").insertAdjacentHTML("beforebegin", '<p class="preview" id="sample"></p>');
  $("lang").onclick = () => { lang = lang === "hi" ? "en" : "hi"; store.set("peda-site-lang", lang); tell(); };
  $("menu").onclick = () => { const on = $("menu").getAttribute("aria-expanded") !== "true"; $("menu").setAttribute("aria-expanded", on); $("nav").classList.toggle("on", on); };
  addEventListener("keydown", (e) => { if (e.key === "Escape" && $("nav").classList.contains("on")) { $("menu").click(); $("menu").focus(); } });
  addEventListener("storage", (e) => { if (e.key === "peda-cart") { const c = store.get("peda-cart"); if (good(c)) { cart = c; tell(); } } });
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-i]").forEach((e) => { e.innerHTML = ic(e.dataset.i); });
    document.querySelector("main").insertAdjacentHTML("afterend", `<footer class="foot"><div class="wrap"><div><a class="logo-a" href="./">${logo}</a><p data-place></p><p data-hours></p><p id="fssai"></p></div><nav>${NAV.map(link).join("")}<a href="checkout.html#mine" data-en="My orders">मेरे ऑर्डर</a><a href="privacy.html" data-en="Your details and privacy">आपकी जानकारी और गोपनीयता</a></nav><div class="calls" data-calls></div></div><p class="wrap end"><span data-en="The peda pictures are illustrations.">पेड़े की तस्वीरें सांकेतिक हैं।</span> <span data-en="Website by">वेबसाइट:</span> <a href="https://instagram.com/dubexa.digital">Dubexa</a></p></footer>
<a class="chat" data-wa target="_blank" rel="noopener">${ic("whatsapp")}<span data-en="Chat on WhatsApp">WhatsApp पर बात करें</span></a>`);
    chrome(); load();
  });
  return { ic, rupee, num, cost, label, limits, say, load, add, t, store, get lang() { return lang; }, get cart() { return cart; }, total, packs, set: (i, q) => { cart.lines[i].q = q; keep(); }, clear: () => { cart = { mode: cart.mode, lines: [] }; keep(); }, on: (f) => { subs.push(f); f(); } };
})();
