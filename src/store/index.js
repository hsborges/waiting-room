import { createPinia } from "pinia";
import { MAX_TIME_LEFT, timerUntil } from "@/time";
import { useConfigStore } from "./modules/config";
import { useTimerStore } from "./modules/timer";

const STORAGE_KEY = "waiting-room";
// Used before Pinia, with the same format. It is only read, never changed or
// deleted, so the settings survive a rollback of the site.
const LEGACY_KEY = "vuex";

const CONFIG_TYPES = {
  title: "string",
  subtitle: "string",
  song: "string",
  showPlayer: "boolean"
};

// `storage` is a name because reading a blocked storage from `globalThis` throws.
function read(storage, key, module) {
  try {
    return JSON.parse(globalThis[storage].getItem(key))?.[module];
  } catch {
    // Blocked storage or invalid JSON: the same as nothing saved.
  }
}

// Anyone can change the storage: keeps only known fields of the right type.
function valid(saved) {
  return Object.fromEntries(
    Object.entries(CONFIG_TYPES)
      .filter(([field, type]) => typeof saved?.[field] === type)
      .map(([field]) => [field, saved[field]])
  );
}

// Keeps only a timer that has not ended, paused or counting down. More time left
// than the picker accepts is a changed value or clock.
function validTimer({ endsAt, remaining }) {
  if (
    Number.isFinite(remaining) &&
    remaining > 0 &&
    remaining <= MAX_TIME_LEFT
  ) {
    return { remaining };
  }
  return timerUntil(endsAt) ?? {};
}

// Tells whether the browser stored it.
function save(storage, store) {
  try {
    const value = JSON.stringify({ [store.$id]: store.$state });
    globalThis[storage].setItem(STORAGE_KEY, value);
    return true;
  } catch (error) {
    console.warn("The changes last only until the page is closed.", error);
    return false;
  }
}

const pinia = createPinia();

const config = useConfigStore(pinia);
const saved = read("localStorage", STORAGE_KEY, "config");
const legacy = saved ? undefined : read("localStorage", LEGACY_KEY, "config");

config.$patch(valid(saved ?? legacy));
if (legacy) save("localStorage", config);

// Whether the last change will still be there when the page opens again.
export let configSaved = true;
config.$subscribe(() => {
  configSaved = save("localStorage", config);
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

export default pinia;
