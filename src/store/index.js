import { createStore } from "vuex";

import config from "./modules/config";
import player from "./modules/player";
import timer from "./modules/timer";

// Same key and format as vuex-persistedstate, used up to version 1.4.0.
const STORAGE_KEY = "vuex";

function savedConfig() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY))?.config;
  } catch {
    // Unreadable data: start with the defaults.
  }
}

const store = createStore({
  modules: { player, config, timer },
  strict: import.meta.env.DEV
});

store.commit("config/updateConfig", savedConfig());
store.subscribe((_mutation, { config }) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ config }));
});

export default store;
