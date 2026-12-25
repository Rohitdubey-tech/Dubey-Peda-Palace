// Loads the prices saved in admin, then starts the page's own script.
(async () => {
  const next = document.currentScript.dataset.next;
  try { const r = await fetch("/api/shop", { cache: "no-store", signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error(r.status); Object.assign(window.SHOP, await r.json()); }
  catch { const p = document.createElement("p"); p.className = "preview"; p.textContent = "इंटरनेट देखिए: यहाँ दिख रहा दाम पुराना हो सकता है। / Check the internet: prices shown here may be out of date."; document.body.prepend(p); }
  const s = document.createElement("script"); s.src = next; document.body.append(s);
})();
