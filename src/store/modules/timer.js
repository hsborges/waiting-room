import { defineStore } from "pinia";

export const useTimerStore = defineStore("timer", {
  state: () => ({
    startsAt: null
  }),
  actions: {
    update(value) {
      this.startsAt = value;
    }
  }
});
