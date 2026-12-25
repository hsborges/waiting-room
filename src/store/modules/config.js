import { defineStore } from "pinia";

export const useConfigStore = defineStore("config", {
  state: () => ({
    title: "Meeting",
    subtitle: "Starting soon",
    song: null,
    showPlayer: false
  })
});
