import type { useTimerStore } from "@/store/modules/timer";

async function request() {
  try {
    return await navigator.wakeLock.request("screen");
  } catch {
    // Without support or refused, for example to save battery: the screen may
    // turn off, as in any other page.
  }
}

// Asks the browser not to turn the screen off while the countdown runs and the tab
// is visible. The browser itself releases the lock of a tab that is hidden.
export function keepScreenOn(timer: ReturnType<typeof useTimerStore>) {
  let lock: ReturnType<typeof request> | undefined;
  let end: number | undefined;

  const update = () => {
    const left = (timer.endsAt ?? 0) - Date.now();
    clearTimeout(end);
    if (left > 0) end = setTimeout(update, left);

    if (left > 0 && document.visibilityState === "visible") {
      lock ??= request();
    } else {
      // Also when the answer has not arrived yet.
      lock?.then(sentinel => sentinel?.release()).catch(() => undefined);
      lock = undefined;
    }
  };

  document.addEventListener("visibilitychange", update);
  timer.$subscribe(update);
  update();
}
