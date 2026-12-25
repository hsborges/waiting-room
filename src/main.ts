import { createApp } from "vue";
import App from "./App.vue";
import { loadAnalytics } from "./analytics";
import router from "./router";
import store from "./store";
import { useTimerStore } from "./store/modules/timer";
import "./tokens.css";
import { registerServiceWorker } from "./updates";
import { keepScreenOn } from "./wake-lock";

if (import.meta.env.VITE_ANALYTICS) {
  loadAnalytics(import.meta.env.VITE_ANALYTICS);
}

createApp(App).use(router).use(store).mount("#app");
keepScreenOn(useTimerStore());

// After the load, so that it does not compete with the first screen. Not in
// development, where the files change all the time.
if (import.meta.env.PROD) {
  window.addEventListener("load", registerServiceWorker);
}
