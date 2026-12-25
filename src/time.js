const pad = value => `${value}`.padStart(2, "0");

// A start time is at most a day ahead, which has 25 hours when daylight saving
// time ends.
export const MAX_HOURS = 25;
export const MAX_TIME_LEFT = MAX_HOURS * 60 * 60 * 1000;

// The text of each part of the display. Time that has run out shows as zero.
export function toDisplay(milliseconds) {
  const left = Math.max(0, Math.round(milliseconds / 1000));
  return {
    hours: pad(Math.floor(left / 3600)),
    minutes: pad(Math.floor(left / 60) % 60),
    seconds: pad(left % 60)
  };
}

// From the text on the display or in the fields, where empty counts as zero.
export function toMilliseconds({ hours, minutes, seconds }) {
  return (hours * 3600 + minutes * 60 + Number(seconds)) * 1000;
}

// The instant when the local clock next shows `time` ("HH:MM"): today or, if it
// has already passed, tomorrow.
export function nextInstant(time, now = Date.now()) {
  const [hours, minutes] = time.split(":");
  const today = new Date(now);
  // Not by adding 24 hours: a day may have 23 or 25.
  const inDays = days =>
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
export function timerUntil(instant, now = Date.now()) {
  const left = instant - now;
  return Number.isFinite(instant) && left > 0 && left <= MAX_TIME_LEFT
    ? { endsAt: instant, remaining: null }
    : null;
}
