import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { useTimerStore } from "@/store/modules/timer";
import { keepScreenOn } from "@/wake-lock";

let timer;
let page;
let locks;
let request;

const active = () => locks.filter(lock => !lock.released).length;
// Until the store tells its change and the request is answered.
const settle = () => vi.advanceTimersByTimeAsync(0);

async function show(visibilityState) {
  page.visibilityState = visibilityState;
  page.dispatchEvent(new Event("visibilitychange"));
  await settle();
}

beforeEach(() => {
  vi.useFakeTimers();
  setActivePinia(createPinia());
  timer = useTimerStore();
  locks = [];
  request = vi.fn(async () => {
    const lock = {
      released: false,
      release: async () => {
        lock.released = true;
      }
    };
    locks.push(lock);
    return lock;
  });
  page = Object.assign(new EventTarget(), { visibilityState: "visible" });
  vi.stubGlobal("document", page);
  vi.stubGlobal("navigator", { wakeLock: { request } });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

test("keeps the screen on only while the countdown runs", async () => {
  keepScreenOn(timer);
  await settle();
  expect(request).not.toHaveBeenCalled();

  timer.start(60000);
  await settle();
  expect(request).toHaveBeenCalledExactlyOnceWith("screen");
  expect(active()).toBe(1);

  timer.pause(50000);
  await settle();
  expect(active()).toBe(0);

  timer.start(50000);
  await vi.advanceTimersByTimeAsync(49999);
  expect(active()).toBe(1);
  await vi.advanceTimersByTimeAsync(1);
  expect(active()).toBe(0);
  expect(request).toHaveBeenCalledTimes(2);
});

test("follows a new end without asking again", async () => {
  timer.start(10000);
  keepScreenOn(timer);
  await settle();
  timer.start(60000);
  await vi.advanceTimersByTimeAsync(59999);
  expect(active()).toBe(1);
  expect(request).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(1);
  expect(active()).toBe(0);
});

test("asks again when the tab is back, if it still counts down", async () => {
  timer.start(60000);
  keepScreenOn(timer);
  await settle();
  await show("hidden");
  expect(active()).toBe(0);
  await show("visible");
  expect(active()).toBe(1);
  expect(request).toHaveBeenCalledTimes(2);

  await show("hidden");
  await vi.advanceTimersByTimeAsync(60000);
  await show("visible");
  expect(active()).toBe(0);
  expect(request).toHaveBeenCalledTimes(2);
});

test("releases a lock that arrives after the pause", async () => {
  timer.start(60000);
  keepScreenOn(timer);
  timer.pause(60000);
  await settle();
  expect(locks).toHaveLength(1);
  expect(active()).toBe(0);
});

// Vitest fails on an unhandled rejection.
test("does nothing without support", async () => {
  vi.stubGlobal("navigator", {});
  timer.start(60000);
  keepScreenOn(timer);
  await settle();
  await show("hidden");
  await show("visible");
});

test("accepts a refusal, and asks again when the tab is back", async () => {
  request.mockRejectedValueOnce(new DOMException("Denied", "NotAllowedError"));
  timer.start(60000);
  keepScreenOn(timer);
  await settle();
  expect(active()).toBe(0);
  await show("hidden");
  await show("visible");
  expect(active()).toBe(1);
});
