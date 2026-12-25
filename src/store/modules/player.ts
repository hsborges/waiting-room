import { defineStore } from "pinia";

export const usePlayerStore = defineStore("player", {
  state: () => ({
    playing: false,
    muted: true,
    volume: 0.75
  }),
  actions: {
    turnOn() {
      this.playing = true;
      this.muted = false;
    },

    turnOff() {
      this.playing = false;
      this.muted = true;
    },

    mute() {
      this.muted = true;
    },

    unmute() {
      this.muted = false;
    },

    setVolume(volume: number) {
      this.volume = volume;
    }
  }
});
