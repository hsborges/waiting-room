// Narrow the type of a value that comes from outside: the storage, the address of
// the page, the YouTube API.
export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

export const isKeyOf = <T extends object>(
  object: T,
  key: unknown
): key is keyof T => typeof key === "string" && Object.hasOwn(object, key);
