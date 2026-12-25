// Shared by every customer page: header, footer, language, saved shop settings and the cart.
window.SITE = (() => {
  const C = window.SHOP, $ = (id) => document.getElementById(id), here = document.body.dataset.page;
  const store = { get: (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private browsing */ } } };
  let lang = new URLSearchParams(location.search).get("lang") || store.get("peda-site-lang"); if (lang !== "en") lang = "hi"; store.set("peda-site-lang", lang);
  const ic = (n, c = "") => `<svg class="ic ${c}" aria-hidden="true"><use href="icons.svg#${n}"/></svg>`;
  const T = {
    hi: { gone: "ख़त्म", kg: "किलो", g: "ग्राम", pc: "पीस", ask: "नमस्ते! मुझे पेड़े के बारे में कुछ पूछना है।", call: "कॉल", free: "मुफ़्त", pickup: "दुकान से लेंगे", home: "होम डिलीवरी", cart: (n) => `कार्ट, ${n} पैक`, menu: "मेन्यू", login: "लॉग इन", mine: "मेरा अकाउंट", closed: "अभी वेबसाइट से ऑर्डर बंद हैं। दुकान पर कॉल कीजिए।" },
    en: { gone: "Out of stock", kg: "kg", g: "g", pc: "pieces", ask: "Namaste! I have a question about your peda.", call: "Call", free: "Free", pickup: "Pick up from the shop", home: "Home delivery", cart: (n) => `Cart, ${n} ${n === 1 ? "pack" : "packs"}`, menu: "Menu", login: "Log in", mine: "My account", closed: "Online orders are closed right now. Please call the shop." }
  };
  const t = () => T[lang], rupee = (n) => "₹" + n.toLocaleString("en-IN"), num = (n) => n.toLocaleString("en-IN");
  const NAV = [["home", "./", "होम", "Home"], ["peda", "peda.html", "मिठाई", "Our Sweets"], ["about", "about.html", "हमारे बारे में", "About Us"], ["bulk", "bulk.html", "बड़े ऑर्डर", "Bulk Orders"], ["contact", "contact.html", "संपर्क", "Contact"]];
  const link = ([k, h, hi, en]) => `<a href="${h}"${k === here ? ' aria-current="page"' : ""} data-en="${en}">${hi}</a>`;
  const logo = `${ic("logo", "logo")}<span data-en="Dubey Peda Palace">दुबे पेड़ा पैलेश</span>`;
  document.currentScript.insertAdjacentHTML("beforebegin", `<aside class="strip" aria-label="Notice"><p data-x="notice"></p></aside><p class="closed" id="closed" hidden></p>
<header class="head"><div class="wrap"><a class="logo-a" href="./">${logo}</a><nav id="nav">${NAV.map(link).join("")}<a class="nav-me" href="account.html" data-me></a></nav>
<div class="tools"><button id="lang" type="button"></button><a class="cart-a me-a" href="account.html" data-me-i>${ic("user")}</a><a class="cart-a" href="cart.html" id="cart-a">${ic("shopping-cart")}<b id="cart-n"></b></a><a class="btn dark order-a" href="peda.html" data-en="Order now">ऑर्डर कीजिए</a><button id="menu" type="button" aria-expanded="false" aria-controls="nav">${ic("menu")}</button></div></div></header>`);

  // Money and amounts. n = grams when mode is "kg", number of pieces when mode is "pc"
  const products = () => C.products.filter((p) => !p.hidden), product = (id) => products().find((p) => p.id === id), star = () => products().find((p) => !p.out) || products()[0];
  const cost = (p, m, n) => m === "kg" ? Math.round(n * p.kg / 1000) : n * p.pc, photo = (p) => p.photo ? "/api/shop/photo/" + p.photo : p.id === "peda" ? "img/top.webp" : "img/none.svg";
  const label = (m, n) => m === "pc" ? `${num(n)} ${t().pc}` : n < 1000 ? `${n} ${t().g}` : `${num(n / 1000)} ${t().kg}`;
  const limits = (m) => m === "kg" ? [C.minGrams, C.maxKg * 1000] : [C.minPieces, C.maxPieces];
  const from = (p) => p.kg ? [cost(p, "kg", p.sizes[0]), label("kg", p.sizes[0])] : [p.pc, lang === "hi" ? "1 पीस" : "1 piece"];
  // Each cart line is a product, a pack (s) and how many packs (q)
  let cart = store.get("peda-cart"); const good = (c) => Array.isArray(c) && c.every((l) => l && typeof l.id === "string" && ["kg", "pc"].includes(l.mode) && Number.isInteger(l.s) && l.s > 0 && Number.isInteger(l.q) && l.q > 0);
  if (!good(cart)) cart = [];
  const line = (l) => { const p = product(l.id); return !p || !p[l.mode] || p.out || (l.mode === "kg" && p.outSizes.includes(l.s)) ? { p, gone: true, price: 0 } : { p, price: cost(p, l.mode, l.s * l.q) }; };
  const total = () => { const sum = {}; cart.forEach((l) => { if (line(l).gone) return; const k = l.id + l.mode; sum[k] = (sum[k] || 0) + l.s * l.q; }); return Object.entries(sum).reduce((a, [k, n]) => { const p = product(k.slice(0, -2)); return a + (p ? cost(p, k.slice(-2), n) : 0); }, 0); }, packs = () => cart.reduce((a, l) => a + l.q, 0);
  // What stops this cart from being ordered: ["gone"], ["max", mode] or ["min", mode, product]
  const trouble = () => {
    if (cart.some((l) => line(l).gone)) return ["gone"]; const sum = { kg: 0, pc: 0 }, each = {}; cart.forEach((l) => { const n = l.s * l.q, k = l.id + "/" + l.mode; sum[l.mode] += n; each[k] = (each[k] || 0) + n; });
    for (const m of ["kg", "pc"]) if (sum[m] > limits(m)[1]) return ["max", m]; for (const k in each) { const [id, m] = k.split("/"); if (each[k] < limits(m)[0]) return ["min", m, product(id)]; } return null;
  };
  const keep = () => { cart = cart.filter((l) => l.q > 0); store.set("peda-cart", cart); tell(); };
  const add = (id, mode, s, q = 1) => { const l = cart.find((x) => x.id === id && x.mode === mode && x.s === s); if (l) l.q += q; else cart.push({ id, mode, s, q }); keep(); };

  const subs = []; const tell = () => { chrome(); subs.forEach((f) => f()); };
  const SAVED = ["open", "products", "delivery", "hours", "maxKg", "maxPieces", "whatsapp", "phones", "place", "fssai", "content"];
  const take = (d) => { if (d && Array.isArray(d.products) && d.products.length) SAVED.forEach((k) => { if (d[k] !== undefined) C[k] = d[k]; }); };
  const load = async () => { try { const r = await fetch("/api/shop", { cache: "no-store", signal: AbortSignal.timeout(8000) }); if (!r.ok) return false; const d = await r.json(); take(d); store.set("peda-shop", d); tell(); return true; } catch { return false; } };
  const say = (v) => typeof v === "string" ? v : v?.[lang] || v?.hi || "";
  const chrome = () => {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-en]").forEach((e) => { e.dataset.hi ??= e.textContent; e.textContent = e.dataset[lang]; });
    document.querySelectorAll("[data-x]").forEach((e) => { const v = say(C.content[e.dataset.x]); e.textContent = v; e.hidden = !v; });
    document.querySelectorAll("[data-price]").forEach((e) => { const [m, n] = e.dataset.price.split(":"); e.textContent = rupee(cost(star(), m, +n)); });
    document.querySelectorAll("[data-by]").forEach((e) => { e.hidden = !star()[e.dataset.by]; });
    document.querySelectorAll("[data-star]").forEach((e) => { const v = say(star()[e.dataset.star]); e.textContent = v; e.hidden = !v; });
    document.querySelectorAll("[data-shelf]").forEach((e) => {
      const l = products(); e.closest("section").hidden = l.length < 2; e.textContent = ""; if (l.length < 2) return;
      l.forEach((p) => { const a = document.createElement("a"), im = document.createElement("img"), b = document.createElement("b"), x = document.createElement("span"), [r, u] = from(p); a.href = "peda.html?p=" + encodeURIComponent(p.id); im.src = photo(p); im.alt = ""; im.width = im.height = 300; im.loading = "lazy"; b.textContent = say(p.name); x.textContent = p.out ? t().gone : `${rupee(r)}, ${u}`; if (p.out) a.className = "out"; if (window.SITE?.pick === p.id) a.setAttribute("aria-current", "true"); a.append(im, b, x); e.append(a); });
    });
    document.querySelectorAll("[data-place]").forEach((e) => { e.textContent = say(C.place); }); document.querySelectorAll("[data-hours]").forEach((e) => { e.textContent = say(C.hours); });
    document.querySelectorAll("[data-calls]").forEach((e) => { e.innerHTML = C.phones.map((p) => `<a href="tel:+91${p}">${p.slice(0, 5)} ${p.slice(5)}</a>`).join(""); });
    document.querySelectorAll("[data-call]").forEach((e) => { e.href = "tel:+91" + C.phones[0]; });
    document.querySelectorAll("[data-wa]").forEach((e) => { e.href = `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(t().ask)}`; });
    document.querySelectorAll("[data-far]").forEach((e) => { const z = C.delivery.at(-1); e.hidden = !z; if (z) e.textContent = lang === "hi" ? `${z.km} किमी तक होम डिलीवरी` : `Home delivery up to ${z.km} km`; });
    $("lang").textContent = lang === "hi" ? "English" : "हिन्दी"; $("lang").lang = lang === "hi" ? "en" : "hi"; $("menu").setAttribute("aria-label", t().menu);
    const who = store.get("peda-in") ? t().mine : t().login; document.querySelectorAll("[data-me]").forEach((e) => { e.textContent = who; if (here === "account") e.setAttribute("aria-current", "page"); }); document.querySelectorAll("[data-me-i]").forEach((e) => { e.setAttribute("aria-label", who); e.title = who; });
    const n = packs(); $("cart-n").textContent = n || ""; $("cart-a").setAttribute("aria-label", t().cart(n));
    $("closed").hidden = C.open; $("closed").textContent = t().closed; if ($("fssai")) $("fssai").textContent = C.fssai ? "FSSAI: " + C.fssai : "";
  };
  take(store.get("peda-shop")); chrome(); // fills the header before the page is drawn, so nothing jumps
  $("lang").onclick = () => { lang = lang === "hi" ? "en" : "hi"; store.set("peda-site-lang", lang); tell(); };
  $("menu").onclick = () => { const on = $("menu").getAttribute("aria-expanded") !== "true"; $("menu").setAttribute("aria-expanded", on); $("nav").classList.toggle("on", on); };
  addEventListener("keydown", (e) => { if (e.key === "Escape" && $("nav").classList.contains("on")) { $("menu").click(); $("menu").focus(); } });
  addEventListener("storage", (e) => { if (e.key === "peda-cart") { const c = store.get("peda-cart"); if (good(c)) { cart = c; tell(); } } });
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-i]").forEach((e) => { e.innerHTML = ic(e.dataset.i); });
    document.querySelector("main").insertAdjacentHTML("afterend", `<footer class="foot"><div class="wrap"><div><a class="logo-a" href="./">${logo}</a><p data-place></p><p data-hours></p><p id="fssai"></p></div><nav>${NAV.map(link).join("")}<a href="account.html" data-me></a><a href="privacy.html" data-en="Your details and privacy">आपकी जानकारी और गोपनीयता</a></nav><div class="calls" data-calls></div></div><p class="wrap end"><span data-en="The peda pictures are illustrations.">पेड़े की तस्वीरें सांकेतिक हैं।</span> <span data-en="Website by">वेबसाइट:</span> <a href="https://instagram.com/dubexa.digital">Dubexa</a></p></footer>
<aside aria-label="WhatsApp"><a class="chat" data-wa target="_blank" rel="noopener">${ic("whatsapp")}<span data-en="Chat on WhatsApp">WhatsApp पर बात करें</span></a></aside>`);
    chrome(); load();
  });
  return { inside: (on) => { store.set("peda-in", on ? 1 : 0); chrome(); }, products, product, star, photo, line, trouble, from, ic, rupee, num, cost, label, limits, say, load, add, t, store, get lang() { return lang; }, get cart() { return cart; }, total, packs, set: (i, q) => { cart[i].q = q; keep(); }, clear: () => { cart = []; keep(); }, on: (f) => { subs.push(f); f(); } };
})();
