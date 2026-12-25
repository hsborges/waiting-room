import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { useTimerStore } from "@/store/modules/timer";
import { toDisplay, toMilliseconds } from "@/time";

test.each([
  [0, "00", "00"],
  [1000, "00", "01"],
  [59000, "00", "59"],
  [60000, "01", "00"],
  [3599000, "59", "59"],
  // Rounds to the nearest second.
  [499, "00", "00"],
  [500, "00", "01"],
  [59500, "01", "00"],
  [1000.5, "00", "01"],
  // Has already run out.
  [-1, "00", "00"],
  [-90000, "00", "00"],
  [-Infinity, "00", "00"],
  // More than an hour stays in minutes.
  [3600000, "60", "00"],
  [360000000, "6000", "00"]
])("shows %d ms as %s:%s", (milliseconds, minutes, seconds) => {
  expect(toDisplay(milliseconds)).toEqual({ minutes, seconds });
});

test.each([
  ["00", "00", 0],
  ["01", "30", 90000],
  ["59", "59", 3599000],
  ["5", "1", 301000],
  ["", "", 0],
  ["", "10", 10000],
  ["2", "", 120000],
  // The number fields of the form give numbers.
  [1, 30, 90000],
  [1.5, 0, 90000],
  [-1, 30, -30000],
  [6000, 0, 360000000],
  ["text", "10", Number.NaN]
])("reads '%s' minutes and '%s' seconds as %d ms", (minutes, seconds, ms) => {
  expect(toMilliseconds({ minutes, seconds })).toBe(ms);
});

describe("store", () => {
  const NOW = Date.parse("2026-01-01T12:00:00Z");
  let timer;

  beforeEach(() => {
    vi.useFakeTimers({ now: NOW });
    setActivePinia(createPinia());
    timer = useTimerStore();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test("starts without a time", () => {
    expect(timer.$state).toEqual({ endsAt: null, remaining: null });
    expect(timer.paused).toBe(false);
  });

  test("counts from now, also after a pause", () => {
    timer.start(90000);
    expect(timer.$state).toEqual({ endsAt: NOW + 90000, remaining: null });

    vi.advanceTimersByTime(10000);
    expect(toDisplay(timer.endsAt - Date.now())).toEqual({
      minutes: "01",
      seconds: "20"
    });
    timer.pause(80000);
    expect(timer.$state).toEqual({ endsAt: null, remaining: 80000 });
    expect(timer.paused).toBe(true);

    // Longer than the time left.
    vi.advanceTimersByTime(120000);
    timer.start(timer.remaining);
    expect(timer.endsAt).toBe(NOW + 210000);
    expect(timer.paused).toBe(false);
  });

  test("is paused even with no time left", () => {
    timer.pause(0);
    expect(timer.paused).toBe(true);
  });
});
