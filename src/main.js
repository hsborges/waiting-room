import Vue from "vue";
import App from "./App.vue";
import router from "./router";
import store from "./store";

import VueGtag from "vue-gtag";
import VueShepherd from "vue-shepherd";
import VueCookies from "vue-cookies";
import VueYoutube from "vue-youtube";

const start = Date.now();
while (Date.now() - start < 1500);

Vue.config.productionTip = false;

if (process.env.VUE_APP_ANALYTICS) {
  Vue.use(VueGtag, {
    // gtag.js throws when params is undefined
    config: { id: process.env.VUE_APP_ANALYTICS, params: {} }
  });
}
Vue.use(VueShepherd);
Vue.use(VueCookies);
Vue.use(VueYoutube);

new Vue({
  router,
  store,
  render: h => h(App)
}).$mount("#app");
