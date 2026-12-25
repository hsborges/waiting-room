import { createPinia, type StateTree } from "pinia";
import { isKeyOf, isRecord } from "@/guards";
import { parseLink } from "@/link";
import { MESSAGES } from "@/messages";
import { filledTitle } from "@/text";
import { THEMES, type Theme } from "@/themes";
import {
  endedRecently,
  MAX_TIME_LEFT,
  type TimerState,
  timerUntil
} from "@/time";
import { type ConfigState, useConfigStore } from "./modules/config";
import { useLanguageStore } from "./modules/language";
import { useLinkStore } from "./modules/link";
import { useTimerStore } from "./modules/timer";

const STORAGE_KEY = "waiting-room";
// Used before Pinia, with the same format. It is only read, never changed or
// deleted, so the settings survive a rollback of the site.
const LEGACY_KEY = "vuex";
// In sessionStorage: the settings of a link, until the user saves them.
const LINK_KEY = "waiting-room-link";
// In localStorage, apart from `config`, so that it is saved also in the room of a link.
const LANGUAGE_KEY = "waiting-room-language";

type StorageName = "localStorage" | "sessionStorage";

const isText = (value: unknown) => typeof value === "string";

// What is accepted from the storage in each field of `config`.
const CONFIG_TYPES: {
  [Field in keyof ConfigState]: (
    value: unknown
  ) => value is NonNullable<ConfigState[Field]>;
} = {
  title: isText,
  subtitle: isText,
  song: isText,
  showPlayer: value => typeof value === "boolean",
  theme: (value): value is Theme => THEMES.some(theme => theme === value)
};

// `storage` is a name because reading a blocked storage from `globalThis` throws.
function read(storage: StorageName, key: string, module: string): unknown {
  try {
    const saved: unknown = JSON.parse(
      globalThis[storage].getItem(key) ?? "null"
    );
    return isRecord(saved) ? saved[module] : undefined;
  } catch {
    // Blocked storage or invalid JSON: the same as nothing saved.
    return undefined;
  }
}

// Anyone can change the storage: keeps only known fields of the right type, and a
// theme that exists. Also for a link, which may have an empty title.
function valid(saved: unknown) {
  const config: Partial<ConfigState> = {};
  if (!isRecord(saved)) return config;
  const keep = <Field extends keyof ConfigState>(field: Field) => {
    const value = saved[field];
    if (CONFIG_TYPES[field](value)) config[field] = value;
  };
  for (const field in CONFIG_TYPES) {
    if (isKeyOf(CONFIG_TYPES, field)) keep(field);
  }
  if (config.title !== undefined) config.title = filledTitle(config.title);
  return config;
}

// Keeps only a timer that is paused, counts down or ended not long ago. More time
// left than the picker accepts is a changed value or clock.
function validTimer(saved: unknown): Partial<TimerState> {
  if (!isRecord(saved)) return {};
  const { endsAt, remaining } = saved;
  if (
    typeof remaining === "number" &&
    remaining > 0 &&
    remaining <= MAX_TIME_LEFT
  ) {
    return { remaining };
  }
  return timerUntil(endsAt) ?? (endedRecently(endsAt) ? { endsAt } : {});
}

// Tells whether the browser stored it.
function save(
  storage: StorageName,
  store: { $id: string; $state: StateTree },
  key = STORAGE_KEY
) {
  try {
    const value = JSON.stringify({ [store.$id]: store.$state });
    globalThis[storage].setItem(key, value);
    return true;
  } catch (error) {
    console.warn("The changes last only until the page is closed.", error);
    return false;
  }
}

function forgetLink() {
  try {
    sessionStorage.removeItem(LINK_KEY);
  } catch {
    // Blocked storage: there is nothing to forget.
  }
}

// Takes the parameters out of the address, before the router reads it and before
// Analytics and YouTube, which send the whole address to Google.
function takeLink() {
  const link = parseLink(globalThis.location?.search);
  if (link) history.replaceState(history.state, "", location.pathname);
  return link;
}

const pinia = createPinia();

const link = useLinkStore(pinia);
const opened = takeLink();
const linked = opened ? undefined : read("sessionStorage", LINK_KEY, "config");

const config = useConfigStore(pinia);
const saved = read("localStorage", STORAGE_KEY, "config");
const legacy = saved ? undefined : read("localStorage", LEGACY_KEY, "config");

if (isRecord(legacy)) {
  // Those versions, only in English, saved also the texts that nobody changed.
  const { defaultTitle, defaultSubtitle } = MESSAGES.en;
  if (legacy.title === defaultTitle) legacy.title = null;
  if (legacy.subtitle === defaultSubtitle) legacy.subtitle = null;
}
config.$patch(valid(saved ?? legacy));
if (legacy) save("localStorage", config);
if (linked) {
  // It has every field, so a missing one is a default, not the saved one.
  config.$reset();
  config.$patch(valid(linked));
  link.$patch({ active: true });
}

// Whether the last change will still be there when the page opens again.
export let configSaved = true;
config.$subscribe(() => {
  if (link.active) {
    configSaved = save("sessionStorage", config, LINK_KEY);
  } else {
    configSaved = save("localStorage", config);
    if (configSaved) forgetLink();
  }
});

if (opened) {
  const { problems } = opened;
  const active = Object.keys(opened.config).length > 0;
  forgetLink();
  link.$patch({ active, open: active || problems.length > 0, problems });
  if (active) config.$patch(valid(opened.config));
}

const language = useLanguageStore(pinia);
const chosen = read("localStorage", LANGUAGE_KEY, "language");
if (isRecord(chosen) && isKeyOf(MESSAGES, chosen.language))
  language.$patch({ language: chosen.language });
language.$subscribe(() => {
  if (!save("localStorage", language, LANGUAGE_KEY)) configSaved = false;
});

// In sessionStorage, which survives a reload, each tab has its own timer.
const timer = useTimerStore(pinia);
const saveTimer = () => save("sessionStorage", timer);
const savedTimer = read("sessionStorage", STORAGE_KEY, "timer");

if (savedTimer) {
  timer.$patch(validTimer(savedTimer));
  // Also drops what was not valid, so a clock change does not bring it back.
  saveTimer();
}
timer.$subscribe(saveTimer);
// The countdown of the tab stays when the link has no start time.
if (opened?.timer) timer.$patch(opened.timer);

export default pinia;
