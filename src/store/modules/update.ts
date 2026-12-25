import { defineStore } from "pinia";

export const useUpdateStore = defineStore("update", {
  // A new version of the app is stored and waits to be applied.
  state: () => ({ ready: false })
});
