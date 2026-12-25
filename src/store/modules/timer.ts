import { defineStore } from "pinia";
import type { TimerState } from "@/time";

export const useTimerStore = defineStore("timer", {
  // At most one is set: `endsAt` (timestamp) while the timer counts down, or
  // `remaining` (milliseconds) while it is paused.
  state: (): TimerState => ({
    endsAt: null,
    remaining: null
  }),
  getters: {
    paused: state => state.remaining !== null
  },
  actions: {
    start(remaining: number) {
      this.endsAt = Date.now() + remaining;
      this.remaining = null;
    },

    pause(remaining: number) {
      this.endsAt = null;
      this.remaining = remaining;
    }
  }
});
