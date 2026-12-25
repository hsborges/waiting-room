const pad = value => `${value}`.padStart(2, "0");

// The text of each part of the display. Time that has run out shows as zero.
export function toDisplay(milliseconds) {
  const left = Math.max(0, Math.round(milliseconds / 1000));
  return { minutes: pad(Math.floor(left / 60)), seconds: pad(left % 60) };
}

// From the text on the display or in the fields, where empty counts as zero.
export function toMilliseconds({ minutes, seconds }) {
  return (minutes * 60 + Number(seconds)) * 1000;
}
