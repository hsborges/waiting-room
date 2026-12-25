import { createPinia } from "pinia";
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

// The picker stops at 59:59. A longer time left is a changed value or clock.
const MAX_TIME_LEFT = 60 * 60 * 1000;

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

// Keeps only a timer that has not ended, paused or counting down.
function validTimer({ endsAt, remaining }) {
  const inRange = left => left > 0 && left <= MAX_TIME_LEFT;

  if (Number.isFinite(remaining) && inRange(remaining)) return { remaining };
  if (Number.isFinite(endsAt) && inRange(endsAt - Date.now())) {
    return { endsAt };
  }
  return {};
}

function save(storage, store) {
  try {
    const value = JSON.stringify({ [store.$id]: store.$state });
    globalThis[storage].setItem(STORAGE_KEY, value);
  } catch (error) {
    console.warn("The changes last only until the page is closed.", error);
  }
}

const pinia = createPinia();

const config = useConfigStore(pinia);
const saveConfig = () => save("localStorage", config);
const saved = read("localStorage", STORAGE_KEY, "config");
const legacy = saved ? undefined : read("localStorage", LEGACY_KEY, "config");

config.$patch(valid(saved ?? legacy));
if (legacy) saveConfig();
config.$subscribe(saveConfig);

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
