// Shop details. Change them here and the whole site updates.
globalThis.SHOP = {
  whatsapp: "916299334520",              // orders go here: country code + number, digits only
  phones: ["6299334520", "8789787246", "8651307146"],  // call buttons
  pricePerKg: 400,
  pricePerPiece: 15,
  sizes: [250, 500, 1000, 2000, 5000],   // suggested weights in grams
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
  photos: [],                            // e.g. ["photos/peda.jpg", "photos/shop.jpg"]
  fssai: ""                              // food licence number
};
