import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { nextTick } from "vue";

const DEFAULTS = {
  title: null,
  subtitle: null,
  song: null,
  showPlayer: false,
  theme: "weave"
};
const CUSTOM = {
  title: "Algorithms",
  subtitle: "Back in 5 minutes",
  song: "https://www.youtube.com/watch?v=aaaaaaaaaaa",
  showPlayer: true,
  theme: "ocean"
};

let items;

beforeEach(() => {
  items = new Map();
  vi.stubGlobal("localStorage", {
    getItem: key => items.get(key) ?? null,
    setItem: (key, value) => items.set(key, value)
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

// The storage is read when the module loads, so each test loads it again.
async function loadConfig() {
  vi.resetModules();
  const { default: pinia } = await import("@/store");
  const { useConfigStore } = await import("@/store/modules/config");
  return useConfigStore(pinia);
}

const save = (key, config) => items.set(key, JSON.stringify({ config }));
const saved = key => JSON.parse(items.get(key)).config;

test("uses the defaults and stores nothing before the first change", async () => {
  expect((await loadConfig()).$state).toEqual(DEFAULTS);
  expect(items.size).toBe(0);
});

test("saves every change and restores it", async () => {
  const config = await loadConfig();
  config.$patch(CUSTOM);
  await nextTick();
  expect((await loadConfig()).$state).toEqual(CUSTOM);

  config.$reset();
  await nextTick();
  expect(saved("waiting-room")).toEqual(DEFAULTS);
});

test("converts the old key without changing it", async () => {
  save("vuex", CUSTOM);
  const old = items.get("vuex");
  expect((await loadConfig()).$state).toEqual(CUSTOM);
  expect(saved("waiting-room")).toEqual(CUSTOM);
  expect(items.get("vuex")).toBe(old);
});

test("lets the texts that version 1.4.0 saved unchanged follow the language", async () => {
  save("vuex", { ...CUSTOM, title: "Meeting", subtitle: "Starting soon" });
  const expected = { ...CUSTOM, title: null, subtitle: null };
  expect((await loadConfig()).$state).toEqual(expected);
  expect(saved("waiting-room")).toEqual(expected);
});

test("keeps a typed text that is equal to a default", async () => {
  save("waiting-room", { ...CUSTOM, title: "Meeting" });
  expect((await loadConfig()).title).toBe("Meeting");
});

describe("language", () => {
  const KEY = "waiting-room-language";

  async function loadLanguage() {
    await loadConfig();
    const { default: pinia } = await import("@/store");
    const { useLanguageStore } = await import("@/store/modules/language");
    return useLanguageStore(pinia);
  }

  beforeEach(() => vi.stubGlobal("navigator", { languages: ["pt-BR"] }));

  test("follows the browser and stores only a choice, apart from the config", async () => {
    const store = await loadLanguage();
    expect(store.language).toBe("pt");
    expect(items.size).toBe(0);
    store.$patch({ language: "en" });
    expect([...items.keys()]).toEqual([KEY]);
    expect((await loadLanguage()).language).toBe("en");
  });

  test.each([
    "{not json",
    "null",
    '{"language":"en"}',
    '{"language":{"language":"fr"}}',
    '{"language":{"language":"toString"}}',
    '{"language":{"language":["en"],"texts":{}}}'
  ])("ignores the invalid choice '%s'", async value => {
    items.set(KEY, value);
    expect((await loadLanguage()).language).toBe("pt");
  });

  test("tells when a choice was not stored", async () => {
    vi.spyOn(console, "warn").mockReturnValue();
    localStorage.setItem = () => {
      throw new DOMException("Full", "QuotaExceededError");
    };
    (await loadLanguage()).$patch({ language: "en" });
    expect((await import("@/store")).configSaved).toBe(false);
  });
});

test("prefers the new key to the old one", async () => {
  save("vuex", CUSTOM);
  save("waiting-room", { ...CUSTOM, title: "Databases" });
  expect((await loadConfig()).title).toBe("Databases");
});

describe.each(["waiting-room", "vuex"])("with the key %s", key => {
  test.each([
    "{not json",
    "",
    "null",
    "[]",
    '"text"',
    '{"config":null}',
    '{"config":"text"}',
    '{"config":{"title":1,"subtitle":{"a":1},"song":42,"showPlayer":"yes","theme":["ocean"]}}',
    '{"config":{"theme":"unknown"}}',
    '{"config":{"theme":"constructor"}}'
  ])("uses the defaults when it has '%s'", async value => {
    items.set(key, value);
    expect((await loadConfig()).$state).toEqual(DEFAULTS);
  });

  test("keeps an empty subtitle and a huge text", async () => {
    const texts = { title: "a".repeat(100000), subtitle: "" };
    save(key, texts);
    expect((await loadConfig()).$state).toEqual({ ...DEFAULTS, ...texts });
  });

  test.each(["", " \n"])("uses the default title for %j", async title => {
    save(key, { ...CUSTOM, title });
    expect((await loadConfig()).$state).toEqual({ ...CUSTOM, title: null });
  });

  test("ignores unknown fields", async () => {
    items.set(key, '{"config":{"title":"A","unknown":"x","__proto__":{}}}');
    expect((await loadConfig()).$state).toEqual({ ...DEFAULTS, title: "A" });
  });
});

test("works without a storage that can be read or written", async () => {
  const warn = vi.spyOn(console, "warn").mockReturnValue();
  const denied = () => {
    throw new DOMException("Denied", "SecurityError");
  };
  vi.stubGlobal("localStorage", { getItem: denied, setItem: denied });

  const config = await loadConfig();
  expect(config.$state).toEqual(DEFAULTS);
  config.$patch({ title: "Algorithms" });
  await nextTick();
  expect(config.title).toBe("Algorithms");
  expect(warn).toHaveBeenCalledOnce();
  expect((await import("@/store")).configSaved).toBe(false);
});

test("tells whether the last change was stored", async () => {
  vi.spyOn(console, "warn").mockReturnValue();
  save("vuex", CUSTOM);
  const { setItem } = localStorage;
  localStorage.setItem = () => {
    throw new DOMException("Full", "QuotaExceededError");
  };

  const config = await loadConfig();
  const store = await import("@/store");
  // Only the conversion failed: the old key still has everything.
  expect(store.configSaved).toBe(true);
  config.$patch({ title: "Databases" });
  expect(store.configSaved).toBe(false);

  localStorage.setItem = setItem;
  config.$patch({ title: "Databases" });
  expect(store.configSaved).toBe(true);
});
