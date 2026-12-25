import { createRouter, createWebHistory } from "vue-router";
import { PAGES } from "../metadata.mjs";
import Home from "../views/Home.vue";

const routes = [
  {
    path: "/",
    name: "Home",
    component: Home
  },
  {
    path: "/config",
    name: "Config",
    component: () => import("../views/Configure.vue")
  },
  {
    path: "/:path(.*)*",
    name: "NotFound",
    component: () => import("../views/NotFound.vue")
  }
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
});

router.afterEach(({ name }) => {
  document.title = PAGES[name].title;
});

export default router;
