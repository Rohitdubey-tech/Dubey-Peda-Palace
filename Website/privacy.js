(() => {
  const $ = (id) => document.getElementById(id); let lang = new URLSearchParams(location.search).get("lang") === "en" ? "en" : "hi";
  const a = document.createElement("a"), n = window.SHOP.phones[0]; a.href = "tel:+91" + n; a.textContent = `${n.slice(0, 5)} ${n.slice(5)}`; a.className = "btn"; $("tel").append(a);
  const words = () => { document.documentElement.lang = lang; document.querySelectorAll("[data-en]").forEach((e) => { e.dataset.hi ??= e.textContent; e.textContent = e.dataset[lang]; }); $("lang").textContent = lang === "hi" ? "English" : "हिन्दी"; };
  $("lang").onclick = () => { lang = lang === "hi" ? "en" : "hi"; words(); }; words();
})();
