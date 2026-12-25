import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { useTimerStore } from "@/store/modules/timer";
import {
  endedRecently,
  MAX_TIME_ENDED,
  MAX_TIME_LEFT,
  nextInstant,
  timerUntil,
  toDisplay,
  toMilliseconds
} from "@/time";

test.each([
  [0, "00:00:00"],
  [1000, "00:00:01"],
  [59000, "00:00:59"],
  [60000, "00:01:00"],
  [3599000, "00:59:59"],
  [3600000, "01:00:00"],
  [5400000, "01:30:00"],
  [86399000, "23:59:59"],
  [MAX_TIME_LEFT, "25:00:00"],
  // Rounds to the nearest second.
  [499, "00:00:00"],
  [500, "00:00:01"],
  [59500, "00:01:00"],
  [3599500, "01:00:00"],
  [1000.5, "00:00:01"],
  // Has already run out.
  [-1, "00:00:00"],
  [-90000, "00:00:00"],
  [-Infinity, "00:00:00"]
])("shows %d ms as %s", (milliseconds, text) => {
  const [hours, minutes, seconds] = text.split(":");
  expect(toDisplay(milliseconds)).toEqual({ hours, minutes, seconds });
});

test.each([
  ["00", "00", "00", 0],
  ["00", "01", "30", 90000],
  ["01", "30", "00", 5400000],
  ["24", "59", "59", MAX_TIME_LEFT - 1000],
  ["0", "5", "1", 301000],
  ["", "", "", 0],
  ["", "", "10", 10000],
  ["", "2", "", 120000],
  ["2", "", "", 7200000],
  // The number fields of the form give numbers.
  [1, 1, 30, 3690000],
  [0, 1.5, 0, 90000],
  [0, -1, 30, -30000],
  ["00", "text", "10", Number.NaN]
])(
  "reads '%s' h, '%s' min and '%s' s as %d ms",
  (hours, minutes, seconds, ms) => {
    expect(toMilliseconds({ hours, minutes, seconds })).toBe(ms);
  }
);

describe("start time", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  test.each([
    // [case, time zone, now, start time, expected instant]
    [
      "later today",
      "UTC",
      "2026-01-01T12:00:00Z",
      "14:00",
      "2026-01-01T14:00Z"
    ],
    [
      "already past",
      "UTC",
      "2026-01-01T12:00:00Z",
      "11:59",
      "2026-01-02T11:59Z"
    ],
    [
      "this very instant",
      "UTC",
      "2026-01-01T12:00:00Z",
      "12:00",
      "2026-01-02T12:00Z"
    ],
    [
      "this minute",
      "UTC",
      "2026-01-01T12:00:01Z",
      "12:00",
      "2026-01-02T12:00Z"
    ],
    ["midnight", "UTC", "2026-01-01T23:59:59Z", "00:00", "2026-01-02T00:00Z"],
    [
      "at midnight",
      "UTC",
      "2026-01-02T00:00:00Z",
      "00:10",
      "2026-01-02T00:10Z"
    ],
    [
      "the next year",
      "UTC",
      "2026-12-31T23:50:00Z",
      "00:10",
      "2027-01-01T00:10Z"
    ],
    // The local day is not the UTC day.
    [
      "west of UTC",
      "America/Campo_Grande",
      "2026-01-02T01:00:00Z",
      "22:00",
      "2026-01-02T02:00Z"
    ],
    [
      "east of UTC",
      "Asia/Kolkata",
      "2026-01-01T20:00:00Z",
      "02:00",
      "2026-01-01T20:30Z"
    ],
    [
      "far east of UTC",
      "Pacific/Kiritimati",
      "2026-01-01T09:00:00Z",
      "00:30",
      "2026-01-01T10:30Z"
    ],
    // New York: clocks go from 02:00 to 03:00 on March 8.
    [
      "a day of 23 hours",
      "America/New_York",
      "2026-03-07T17:00:00Z",
      "11:00",
      "2026-03-08T15:00Z"
    ],
    [
      "across the skipped hour",
      "America/New_York",
      "2026-03-08T06:30:00Z",
      "03:30",
      "2026-03-08T07:30Z"
    ],
    [
      "in the skipped hour",
      "America/New_York",
      "2026-03-08T06:30:00Z",
      "02:30",
      "2026-03-08T07:30Z"
    ],
    [
      "after the skipped hour",
      "America/New_York",
      "2026-03-08T12:00:00Z",
      "02:30",
      "2026-03-09T06:30Z"
    ],
    // And from 02:00 back to 01:00 on November 1.
    [
      "a day of 25 hours",
      "America/New_York",
      "2026-10-31T16:30:00Z",
      "12:00",
      "2026-11-01T17:00Z"
    ],
    [
      "the first of a repeated hour",
      "America/New_York",
      "2026-11-01T05:00:00Z",
      "01:30",
      "2026-11-01T05:30Z"
    ],
    // Santiago skips midnight itself on September 6.
    [
      "skipped midnight",
      "America/Santiago",
      "2026-09-06T03:30:00Z",
      "00:00",
      "2026-09-06T04:00Z"
    ]
  ])("finds %s in %s", (_, zone, now, time, expected) => {
    vi.stubEnv("TZ", zone);
    const instant = nextInstant(time, Date.parse(now));
    expect(new Date(instant)).toEqual(new Date(expected));
    // The timer accepts every instant that the form can give.
    expect(timerUntil(instant, Date.parse(now))).toEqual({
      endsAt: instant,
      remaining: null
    });
  });

  test.each([
    [1, true],
    [MAX_TIME_LEFT, true],
    [0, false],
    [-1, false],
    [MAX_TIME_LEFT + 1, false],
    [Infinity, false],
    [Number.NaN, false]
  ])("gives a timer to an instant %d ms ahead: %s", (left, accepted) => {
    expect(timerUntil(1000 + left, 1000)).toEqual(
      accepted ? { endsAt: 1000 + left, remaining: null } : null
    );
  });

  test.each([undefined, null, "2000", [2000], true])(
    "gives no timer to %j, which is not a timestamp",
    instant => {
      expect(timerUntil(instant, 0)).toBeNull();
    }
  );
});

test.each([
  [0, true],
  [MAX_TIME_ENDED - 1, true],
  [MAX_TIME_ENDED, false],
  [-1, false],
  [Infinity, false],
  [Number.NaN, false]
])("ended recently, %d ms after the end: %s", (after, recent) => {
  expect(endedRecently(1000, 1000 + after)).toBe(recent);
});

test.each([undefined, null, "1000", [1000]])(
  "%j, which is not a timestamp, has not ended",
  instant => {
    expect(endedRecently(instant, 1000)).toBe(false);
  }
);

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
      hours: "00",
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

  test("has no countdown to end without a time", () => {
    timer.start(90000);
    timer.start(0);
    expect(timer.$state).toEqual({ endsAt: null, remaining: null });
  });

  test("is paused even with no time left", () => {
    timer.pause(0);
    expect(timer.paused).toBe(true);
  });
});
