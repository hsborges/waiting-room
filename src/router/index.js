import { createRouter, createWebHistory } from "vue-router";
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

export default createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
});
