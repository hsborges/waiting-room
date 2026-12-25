import { createApp } from "vue";
import App from "./App.vue";
import { loadAnalytics } from "./analytics";
import router from "./router";
import store from "./store";

if (import.meta.env.VITE_ANALYTICS) {
  loadAnalytics(import.meta.env.VITE_ANALYTICS);
}

createApp(App).use(router).use(store).mount("#app");
