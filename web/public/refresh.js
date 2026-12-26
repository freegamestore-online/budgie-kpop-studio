// Runs inside the service worker. When a newer version has been fetched, copies of the game that are
// still open move on to it, so nobody stays on an old one. Saved games live elsewhere and are not touched.
let newer = false;
self.addEventListener("install", () => {
  newer = Boolean(self.registration.active);
});
/** Newer copies answer and pick a quiet moment themselves. Older ones don't know the question. */
const asks = (page) =>
  new Promise((done) => {
    const line = new MessageChannel();
    line.port1.onmessage = () => done(true);
    page.postMessage("newer version", [line.port2]);
    setTimeout(() => done(false), 700);
  });
self.addEventListener("activate", (event) => {
  if (!newer) return;
  event.waitUntil(
    (async () => {
      await self.clients.claim();
      for (const page of await self.clients.matchAll({ type: "window" })) if (!(await asks(page))) await page.navigate(page.url).catch(() => undefined);
    })(),
  );
});
