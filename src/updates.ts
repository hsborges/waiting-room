// Registers the service worker and decides when a new version replaces the one
// that is open. The rules are in docs/service-worker.md.
import { useLinkStore } from "@/store/modules/link";
import { useTimerStore } from "@/store/modules/timer";
import { useUpdateStore } from "@/store/modules/update";

let registration: ServiceWorkerRegistration | undefined;
let chosen = false;

// Whether a reload now would go unnoticed: no countdown, no notice of a link,
// which does not return, and nothing typed or playing, because nobody has
// touched the page.
function isIdle() {
  return (
    navigator.userActivation?.hasBeenActive === false &&
    !useLinkStore().open &&
    !((useTimerStore().endsAt ?? 0) > Date.now())
  );
}

function check() {
  // Without an active version, the one that waits is the first.
  const waiting = registration?.active && registration.waiting;
  const ready = Boolean(waiting);
  useUpdateStore().$patch({ ready });
  if (waiting && isIdle()) waiting.postMessage("idle");
}

function follow(worker: ServiceWorker | null) {
  worker?.addEventListener("statechange", check);
}

export async function registerServiceWorker() {
  try {
    const { serviceWorker } = navigator;
    let controlled = Boolean(serviceWorker.controller);
    serviceWorker.addEventListener("controllerchange", () => {
      // The first version also takes control, of a page that is already new.
      if (chosen || (controlled && isIdle())) location.reload();
      controlled = true;
    });

    const registered = await serviceWorker.register(
      `${import.meta.env.BASE_URL}sw.js`
    );
    registration = registered;
    registered.addEventListener("updatefound", () =>
      follow(registered.installing)
    );
    follow(registered.installing);
    follow(registered.waiting);
    check();
  } catch (error) {
    console.warn("The app will not open without a connection.", error);
  }
}

// By the user's choice, even during a countdown, which survives the reload.
export function applyUpdate() {
  chosen = true;
  registration?.waiting?.postMessage("chosen");
}
