import { defineStore } from "pinia";
import type { TimerState } from "@/time";

export const useTimerStore = defineStore("timer", {
  // At most one is set: `endsAt` (timestamp) while the timer counts down and after
  // it ends, or `remaining` (milliseconds) while it is paused.
  state: (): TimerState => ({
    endsAt: null,
    remaining: null
  }),
  getters: {
    paused: state => state.remaining !== null
  },
  actions: {
    start(remaining: number) {
      // Without time, the timer is cleared: there is no countdown to end.
      this.endsAt = remaining > 0 ? Date.now() + remaining : null;
      this.remaining = null;
    },

    pause(remaining: number) {
      this.endsAt = null;
      this.remaining = remaining;
    }
  }
});
