const pad = (value: number) => `${value}`.padStart(2, "0");

export interface TimerState {
  endsAt: number | null;
  remaining: number | null;
}

// A start time is at most a day ahead, which has 25 hours when daylight saving
// time ends.
export const MAX_HOURS = 25;
export const MAX_TIME_LEFT = MAX_HOURS * 60 * 60 * 1000;

// How long the end of a countdown shows: more than a class that starts late, less
// than a night, so that a tab restored the next day does not show it.
export const MAX_TIME_ENDED = 6 * 60 * 60 * 1000;

// The text of each part of the display. Time that has run out shows as zero.
export function toDisplay(milliseconds: number) {
  const left = Math.max(0, Math.round(milliseconds / 1000));
  return {
    hours: pad(Math.floor(left / 3600)),
    minutes: pad(Math.floor(left / 60) % 60),
    seconds: pad(left % 60)
  };
}

// From the text on the display or in the fields, where empty counts as zero.
export function toMilliseconds({
  hours,
  minutes,
  seconds
}: Record<"hours" | "minutes" | "seconds", string | number>) {
  return (Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds)) * 1000;
}

// The instant when the local clock next shows `time` ("HH:MM"): today or, if it
// has already passed, tomorrow.
export function nextInstant(time: string, now = Date.now()) {
  const [hours, minutes] = time.split(":").map(Number);
  const today = new Date(now);
  // Not by adding 24 hours: a day may have 23 or 25.
  const inDays = (days: number) =>
    new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() + days,
      hours,
      minutes
    ).getTime();

  return inDays(0) > now ? inDays(0) : inDays(1);
}

// The state of the timer that counts down to an instant (timestamp), or null if
// the instant is not valid, has passed or is too far away.
export function timerUntil(
  instant: unknown,
  now = Date.now()
): TimerState | null {
  if (typeof instant !== "number") return null;
  const left = instant - now;
  return left > 0 && left <= MAX_TIME_LEFT
    ? { endsAt: instant, remaining: null }
    : null;
}

// Whether a countdown to an instant (timestamp) has ended, but not long ago.
export function endedRecently(
  instant: unknown,
  now = Date.now()
): instant is number {
  return (
    typeof instant === "number" &&
    instant <= now &&
    now - instant < MAX_TIME_ENDED
  );
}
