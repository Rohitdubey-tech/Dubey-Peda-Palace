// Starting details. Prices, delivery, contact details and website text saved in admin replace these.
// The UPI details can only be changed here, never in admin.
globalThis.SHOP = {
  whatsapp: "916299334520",              // orders go here: country code + number, digits only
  phones: ["6299334520", "8789787246", "8651307146"],  // call buttons
  open: true,                            // false = the website stops taking orders
  pieceSizes: [10, 25, 50, 100, 200],    // suggested number of pieces
  minGrams: 250, maxKg: 100,             // smallest and largest order by weight
  minPieces: 5, maxPieces: 2500,         // smallest and largest order by piece
  delivery: [                            // [] = pickup only
    { km: 4, charge: 25 },
    { km: 10, charge: 50 }
  ],
  saveOrders: true,                      // true = every order goes to the shop's admin page. Set ADMIN_PASSWORD in Netlify first.
  payment: {
    // In the sample version, keep upiId and upiNumber empty: customers can then choose cash only.
    online: false,                       // leave false for direct UPI. true = Razorpay, with fees. Needs saveOrders and the Razorpay keys in Netlify.
    upiId: "6203435445@ybl",                           // the UPI ID that receives payments, e.g. "name@bank". Makes the QR code and Pay button.
    upiName: "Rohit Kumar Dubey",                         // account name shown in the customer's UPI app
    upiNumber: "6203435445",                       // 10-digit mobile number that receives payments
    cardLink: "",                        // only for cards: payment page from Razorpay or similar, starting with https://
    cash: true                           // cash at the shop or on delivery
  },
  preview: false,                        // shows "sample website, orders are not real". Set to false when the shop opens for real orders.
  draft: false,                          // shows "still to add" notes; set to false before going live
  closesAt: 21,                          // after 9 PM, the earliest order date is tomorrow
  hours: { hi: "सुबह 7 बजे से रात 9 बजे तक", en: "7 AM to 9 PM" },
  place: { hi: "सलेमपुर बाज़ार, बस स्टैंड और नीरज इलेक्ट्रॉनिक्स के पास, आरा, भोजपुर, बिहार", en: "Salempur Bazar, near the bus stand and Neeraj Electronics, Arrah, Bhojpur, Bihar" },
  // kg / pc = price in rupees, 0 = not sold that way. sizes are packs in grams. The shop can add and change products in admin.
  products: [
    { id: "peda", name: { hi: "पेड़ा", en: "Peda" }, kg: 400, pc: 15, sizes: [250, 500, 1000, 2000, 5000], outSizes: [], out: false, hidden: false, photo: "",
      text: { hi: "पेड़ा दूध से बनने वाली पारंपरिक भारतीय मिठाई है। हमारी दुकान सिर्फ़ पेड़ा बनाती है।", en: "Peda is a traditional Indian sweet made from milk. It is the only sweet our shop makes." },
      ingredients: { hi: "", en: "" }, storage: { hi: "", en: "" } }
  ],
  content: {
    notice: { hi: "वेबसाइट से ऑर्डर कीजिए, दुकान से लीजिए या घर मँगवाइए", en: "Order online, then pick up from the shop or get home delivery" },
    heroLine: { hi: "एक मिठाई, हज़ारों यादें।", en: "One sweet. A thousand memories." },
    heroText: { hi: "सलेमपुर बाज़ार, आरा का पेड़ा। किलो या पीस में ऑर्डर कीजिए।", en: "Peda from Salempur Bazar, Arrah. Order by the kilo or by the piece." },
    about: { hi: "दुबे पेड़ा पैलेश सलेमपुर बाज़ार, आरा की मिठाई की दुकान है। हम एक ही चीज़ बनाते हैं: पेड़ा।\n\nदुकान पर आइए, या वेबसाइट से ऑर्डर कीजिए। शादी, पूजा और त्योहार के लिए बड़े ऑर्डर भी ले सकते हैं।", en: "Dubey Peda Palace is a sweet shop in Salempur Bazar, Arrah. We make one thing: peda.\n\nVisit the shop, or order on this website. You can also place large orders for weddings, pujas and festivals." },
    faq: [
      { q: { hi: "क्या पीस में ऑर्डर कर सकते हैं?", en: "Can I order by the piece?" }, a: { hi: "हाँ। किलो या पीस, जैसे चाहें वैसे चुनिए।", en: "Yes. Choose kilos or pieces on the order page." } },
      { q: { hi: "पेमेंट कैसे करें?", en: "How can I pay?" }, a: { hi: "UPI से, या दुकान पर और डिलीवरी के समय नकद।", en: "By UPI, or in cash at the shop or on delivery." } }
    ]
  },
  photos: [],                            // e.g. ["photos/peda.jpg", "photos/shop.jpg"]
  fssai: ""                              // food licence number
};
