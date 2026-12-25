import { createPinia } from "pinia";
import { useConfigStore } from "./modules/config";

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

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key))?.config;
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

const pinia = createPinia();
const config = useConfigStore(pinia);

function save() {
  try {
    const value = JSON.stringify({ config: config.$state });
    localStorage.setItem(STORAGE_KEY, value);
  } catch (error) {
    console.warn("The settings last only until the page is closed.", error);
  }
}

const saved = read(STORAGE_KEY);
const legacy = saved ? undefined : read(LEGACY_KEY);

config.$patch(valid(saved ?? legacy));
if (legacy) save();
config.$subscribe(save);

export default pinia;
