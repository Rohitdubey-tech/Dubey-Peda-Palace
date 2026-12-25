// Line and ring charts for the admin page. Every chart also has its numbers as text.
window.CHART = (() => {
  const NS = "http://www.w3.org/2000/svg", COLORS = { new: "#c98500", accepted: "#2f6fd0", ready: "#a03c8c", done: "#16855b", cancelled: "#c0392b" };
  const svg = (to, tag, a) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); to.append(e); return e; }, el = (to, tag, text, cls) => { const e = document.createElement(tag); if (text !== "" && text !== undefined) e.textContent = text; if (cls) e.className = cls; to.append(e); return e; };
  const line = (to, points, label) => {
    const box = el(to, "div", "", "line"), W = Math.max(280, to.clientWidth - 2), H = 290, L = 40, R = 26, T = 14, B = 34, top = Math.max(...points.map((p) => p.v), 1), gap = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].find((g) => top / g <= 5) || Math.ceil(top / 5), high = Math.ceil(top / gap) * gap;
    const x = (i) => points.length < 2 ? (L + W - R) / 2 : L + i * (W - L - R) / (points.length - 1), y = (v) => H - B - v / high * (H - T - B), s = svg(box, "svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img", "aria-label": label });
    for (let v = 0; v <= high; v += gap) { svg(s, "line", { x1: L, x2: W - R, y1: y(v), y2: y(v), class: "grid-l" }); svg(s, "text", { x: L - 10, y: y(v) + 5, "text-anchor": "end" }).textContent = v; }
    const every = Math.ceil(points.length / (W < 480 ? 5 : 8)); points.forEach((p, i) => { if (i % every === 0) svg(s, "text", { x: x(i), y: H - 8, "text-anchor": "middle" }).textContent = p.short; });
    svg(s, "polyline", { points: points.map((p, i) => `${x(i)},${y(p.v)}`).join(" "), class: "l" }); if (points.length <= 14) points.forEach((p, i) => svg(s, "circle", { cx: x(i), cy: y(p.v), r: 4.5, class: "d" }));
    const hair = svg(s, "line", { y1: T, y2: H - B, class: "hair" }), dot = svg(s, "circle", { r: 6.5, class: "d" }), tip = el(box, "div", "", "tip"); let on = -1;
    const show = (i) => { on = i; const off = i < 0; tip.hidden = off; hair.style.display = dot.style.display = off ? "none" : ""; if (off) return; const p = points[i]; hair.setAttribute("x1", x(i)); hair.setAttribute("x2", x(i)); dot.setAttribute("cx", x(i)); dot.setAttribute("cy", y(p.v)); tip.textContent = ""; el(tip, "b", p.main); el(tip, "span", p.more); el(tip, "span", p.name); tip.style.left = Math.max(0, Math.min(W - tip.offsetWidth, x(i) - tip.offsetWidth / 2)) + "px"; };
    show(-1); s.setAttribute("tabindex", 0); s.onpointermove = (e) => { const at = (e.clientX - s.getBoundingClientRect().left) * W / s.getBoundingClientRect().width; show(Math.max(0, Math.min(points.length - 1, Math.round((at - L) / ((W - L - R) / Math.max(1, points.length - 1)))))); }; s.onpointerleave = s.onblur = () => show(-1);
    s.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); show(Math.max(0, Math.min(points.length - 1, on + d))); } };
  };
  const ring = (to, parts, word) => {
    const box = el(to, "div", "", "ring"), sum = parts.reduce((a, p) => a + p.v, 0), wrap = el(box, "div", "", "ring-g"), s = svg(wrap, "svg", { viewBox: "0 0 200 200", role: "img", "aria-label": parts.map((p) => `${p.name}: ${p.v}`).join(", ") }), r = 78, C = 2 * Math.PI * r, some = parts.filter((p) => p.v); let at = 0;
    if (!sum) svg(s, "circle", { cx: 100, cy: 100, r, fill: "none", stroke: "#efe2c9", "stroke-width": 28 });
    some.forEach((p) => { const len = p.v / sum * C, cut = some.length > 1 ? 2.5 : 0, c = svg(s, "circle", { cx: 100, cy: 100, r, fill: "none", stroke: COLORS[p.k], "stroke-width": 28, "stroke-dasharray": `${Math.max(1.5, len - cut)} ${C}`, "stroke-dashoffset": -at, transform: "rotate(-90 100 100)" }); svg(c, "title").textContent = `${p.name}: ${p.v}`; at += len; });
    const mid = el(wrap, "p"); el(mid, "b", sum.toLocaleString("en-IN")); el(mid, "span", word);
    const l = el(box, "ul"); parts.forEach((p) => { const li = el(l, "li"), i = el(li, "i"); i.style.background = COLORS[p.k]; el(li, "span", p.name); el(li, "b", `${p.v.toLocaleString("en-IN")}${sum ? ` (${Math.round(p.v / sum * 100)}%)` : ""}`); });
  };
  return { line, ring, COLORS };
})();
