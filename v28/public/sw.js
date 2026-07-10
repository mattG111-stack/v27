/* TradeMyCar service worker: receives push notifications for new leads
   and contact messages, opens the right dashboard page on tap. */
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    /* ignore malformed */
  }
  event.waitUntil(
    self.registration.showNotification(data.title || "TradeMyCar", {
      body: data.body || "",
      icon: "/icon-192.png",
      badge: "/icon-192.png",
      data: { url: data.url || "/admin" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(clients.openWindow(event.notification.data?.url || "/admin"));
});
