// The emergency replacement of service-worker.ts: it deletes our caches and
// removes itself, so the next load of the page comes from the network.
// When and how to publish it: docs/service-worker.md.
declare const self: ServiceWorkerGlobalScope;

self.addEventListener("install", () => self.skipWaiting());

async function turnOff() {
  for (const name of await caches.keys()) {
    if (name.startsWith("waiting-room:")) await caches.delete(name);
  }
  await self.registration.unregister();
}

self.addEventListener("activate", event => event.waitUntil(turnOff()));
