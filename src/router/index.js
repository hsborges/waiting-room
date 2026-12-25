import { nextTick } from "vue";
import { createRouter, createWebHistory } from "vue-router";
// First: it takes the link out of the address, which the router would keep.
import "../store";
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

router.afterEach(async ({ name }, from) => {
  document.title = PAGES[name].title;
  // The link that had the focus left with the previous screen.
  if (!from.name) return;
  await nextTick();
  document.querySelector("main").focus();
});

export default router;
