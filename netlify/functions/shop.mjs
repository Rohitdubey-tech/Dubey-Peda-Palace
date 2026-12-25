// Public. GET /api/shop: prices, delivery, contact details and text for the website. POST /api/shop/enquiry: the contact form.
import { randomBytes } from "node:crypto";
import { shop, json, text, addEnquiry, getPhoto, tooMany, plain, foreign, RULES } from "../lib/core.mjs";
export default async (req, context) => {
  try {
    const path = new URL(req.url).pathname;
    if (path.startsWith("/api/shop/photo/")) { const p = req.method === "GET" && await getPhoto(path.slice(16)); return p ? new Response(p.b, { headers: { "content-type": p.type, "cache-control": "public, max-age=31536000, immutable", "content-security-policy": "default-src 'none'; sandbox", "x-content-type-options": "nosniff" } }) : json(404, { error: "missing" }); }
    if (path === "/api/shop") {
      if (req.method !== "GET") return json(405, { error: "method" });
      const { open, products, delivery, hours, maxKg, maxPieces, whatsapp, phones, place, fssai, content } = await shop();
      return json(200, { open, products: products.filter((p) => !p.hidden), delivery, hours, maxKg, maxPieces, whatsapp, phones, place, fssai, content });
    }
    if (req.method !== "POST") return json(405, { error: "method" });
    if (foreign(req)) return json(403, { error: "origin" });
    const b = await req.json().catch(() => null), name = text(b?.name, 60), phone = text(b?.phone, 10), message = typeof b?.message === "string" ? plain(b.message.slice(0, 5000)).replace(/\r/g, "").trim().slice(0, 1000) : "";
    if (!RULES.ok("name", name) || !RULES.ok("phone", phone) || !RULES.ok("message", message)) return json(400, { error: "invalid" });
    if (await tooMany("enquiry", context?.ip, 6, 60)) return json(429, { error: "slow" });
    await addEnquiry(Date.now() + "-" + randomBytes(4).toString("hex"), { name, phone, message, done: false, at: Math.floor(Date.now() / 1000) });
    return json(200, { saved: true });
  } catch (e) { console.error(e.message); return json(502, { error: "failed" }); }
};
export const config = { path: ["/api/shop", "/api/shop/enquiry", "/api/shop/photo/:id"] };
