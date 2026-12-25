// Shows "your order is ready" when the shop marks an order ready, even if the website is closed. It does nothing else and keeps no copies of pages.
const en = new URL(self.location).searchParams.get("lang") === "en";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("push", (e) => e.waitUntil(self.registration.showNotification(en ? "Your order is ready" : "आपका ऑर्डर तैयार है", { body: en ? "Dubey Peda Palace. Tap to see your order." : "दुबे पेड़ा पैलेश। ऑर्डर देखने के लिए दबाइए।", icon: "/img/notify.png", badge: "/img/notify.png", tag: "ready", renotify: true, lang: en ? "en" : "hi" })));
self.addEventListener("notificationclick", (e) => { e.notification.close(); e.waitUntil(self.clients.openWindow("/checkout.html#bill")); });
