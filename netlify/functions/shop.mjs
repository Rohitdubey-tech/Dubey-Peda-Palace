// Public. GET /api/shop: prices, delivery, contact details and text for the website. POST /api/shop/enquiry: the contact form.
import { randomBytes } from "node:crypto";
import { shop, json, text, addEnquiry, tooMany } from "../lib/core.mjs";
export default async (req, context) => {
  try {
    if (new URL(req.url).pathname === "/api/shop") {
      if (req.method !== "GET") return json(405, { error: "method" });
      const { open, pricePerKg, pricePerPiece, sizes, delivery, hours, maxKg, maxPieces, whatsapp, phones, place, fssai, content } = await shop();
      return json(200, { open, pricePerKg, pricePerPiece, sizes, delivery, hours, maxKg, maxPieces, whatsapp, phones, place, fssai, content });
    }
    if (req.method !== "POST") return json(405, { error: "method" });
    const b = await req.json().catch(() => null), name = text(b?.name, 60), phone = text(b?.phone, 10), message = typeof b?.message === "string" ? b.message.replace(/\r/g, "").trim().slice(0, 1000) : "";
    if (!name || !/^[6-9]\d{9}$/.test(phone) || !message) return json(400, { error: "invalid" });
    if (await tooMany("enquiry", context?.ip, 6, 60)) return json(429, { error: "slow" });
    await addEnquiry(Date.now() + "-" + randomBytes(4).toString("hex"), { name, phone, message, done: false, at: Math.floor(Date.now() / 1000) });
    return json(200, { saved: true });
  } catch (e) { console.error(e.message); return json(502, { error: "failed" }); }
};
export const config = { path: ["/api/shop", "/api/shop/enquiry"] };
