import { defineStore } from "pinia";

export const useTimerStore = defineStore("timer", {
  // At most one is set: `endsAt` (timestamp) while the timer counts down, or
  // `remaining` (milliseconds) while it is paused.
  state: () => ({
    endsAt: null,
    remaining: null
  }),
  getters: {
    paused: state => state.remaining !== null
  },
  actions: {
    start(remaining) {
      this.endsAt = Date.now() + remaining;
      this.remaining = null;
    },

    pause(remaining) {
      this.endsAt = null;
      this.remaining = remaining;
    }
  }
});
