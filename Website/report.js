// Every number in "All orders" and "Analysis" is worked out here. No page code, so it can be tested on its own.
// Sales count on the day the order was placed. Cancelled orders are never part of sales, quantity or money.
globalThis.REPORT = (() => {
  const add = (s, n) => new Date(Date.parse(s) + n * 864e5).toISOString().slice(0, 10), gap = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
  const sum = (l, f) => l.reduce((s, o) => s + f(o), 0), live = (l) => l.filter((o) => o.status !== "cancelled"), within = (l, a, b) => l.filter((o) => o.day >= a && o.day <= b);
  const range = (name, today, from, to) => {
    if (name === "month") {
      const a = today.slice(0, 8) + "01", end = add(a, -1), pa = end.slice(0, 8) + "01", same = add(pa, +today.slice(8) - 1);
      return { from: a, to: today, was: { from: pa, to: same < end ? same : end } };
    }
    if (name === "all") return { from: "2020-01-01", to: today, was: null };
    const a = name === "custom" ? from : add(today, { today: 0, week: -6, days30: -29 }[name]), b = name === "custom" ? to : today;
    return { from: a, to: b, was: { from: add(a, -gap(a, b) - 1), to: add(a, -1) } };
  };
  // What was in an order. Orders from before there were several products have no list: they are all peda.
  const parts = (o) => o.items?.length ? o.items : [{ id: "peda", name: { hi: "पेड़ा", en: "Peda" }, mode: o.mode, n: o.n, price: o.peda }], amount = (l, m) => sum(l, (o) => sum(parts(o).filter((x) => x.mode === m), (x) => x.n));
  // One row for each product, or each product and pack: how many orders, how much, and the money without delivery
  const items = (l, key) => { const m = new Map(); live(l).forEach((o) => { const seen = new Set(); parts(o).forEach((x) => { const k = key(x), y = m.get(k) || { k, id: x.id, name: x.name, mode: x.mode, n: x.n, orders: 0, sales: 0, grams: 0, pieces: 0 }; if (!seen.has(k)) y.orders++; seen.add(k); y.name = x.name; y.sales += x.price; if (x.mode === "kg") y.grams += x.n; else y.pieces += x.n; m.set(k, y); }); }); return [...m.values()].sort((a, b) => b.sales - a.sales); };
  const totals = (l) => {
    const ok = live(l), off = l.filter((o) => o.status === "cancelled"), sales = sum(ok, (o) => o.total), got = sum(ok, (o) => o.paid ? o.total : 0);
    return { orders: ok.length, cancelled: off.length, refund: sum(off, (o) => o.paid && o.src !== "shop" ? o.total : 0), grams: amount(ok, "kg"), pieces: amount(ok, "pc"), sales, got, due: sales - got, fee: sum(ok, (o) => o.fee), average: ok.length ? Math.round(sales / ok.length) : 0 };
  };
  // Days up to a month, then weeks, then months. Empty days stay in as zero.
  const overTime = (l, from, to) => {
    const days = gap(from, to) + 1, by = days <= 31 ? "day" : days <= 190 ? "week" : "month", out = [];
    for (let a = from; a <= to;) {
      let b = a; if (by === "week") b = add(a, 6); if (by === "month") b = add(add(a.slice(0, 8) + "01", 32).slice(0, 8) + "01", -1);
      if (b > to) b = to; const part = live(within(l, a, b)); out.push({ from: a, to: b, sales: sum(part, (o) => o.total), orders: part.length }); a = add(b, 1);
    }
    return { by, points: out };
  };
  const weekdays = (l, from, to) => {
    const out = [0, 1, 2, 3, 4, 5, 6].map((d) => ({ d, orders: 0, days: 0 })), at = (s) => new Date(s).getUTCDay(), n = gap(from, to) + 1;
    for (let i = 0; i < n; i++) out[at(add(from, i))].days++; live(l).forEach((o) => { out[at(o.day)].orders++; });
    return [...out.slice(1), out[0]].map((x) => ({ ...x, average: x.days ? x.orders / x.days : 0 }));
  };
  const HOURS = [[0, 9], [9, 12], [12, 15], [15, 18], [18, 21], [21, 24]];
  const count = (l, key) => { const m = new Map(); live(l).forEach((o) => { const k = key(o), x = m.get(k) || { k, orders: 0, sales: 0 }; x.orders++; x.sales += o.total; m.set(k, x); }); return [...m.values()]; };
  const people = (l) => {
    const m = new Map(); live(l).filter((o) => o.phone).forEach((o) => { const x = m.get(o.phone) || { phone: o.phone, name: o.name, at: 0, orders: 0, sales: 0 }; x.orders++; x.sales += o.total; if (o.created >= x.at) { x.at = o.created; x.name = o.name; } m.set(o.phone, x); });
    const all = [...m.values()].sort((a, b) => b.sales - a.sales || b.orders - a.orders); return { all, repeat: all.filter((x) => x.orders > 1).length };
  };
  const hours = (l) => HOURS.map(([a, b]) => ({ a, b, orders: live(l).filter((o) => o.hour >= a && o.hour < b).length }));
  const cell = (v) => { let s = String(v ?? ""); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n\r]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s; };
  return { add, gap, range, within, live, totals, overTime, weekdays, hours, count, people, parts, amount, items, csv: (rows) => "\ufeff" + rows.map((r) => r.map(cell).join(",")).join("\r\n") };
})();
