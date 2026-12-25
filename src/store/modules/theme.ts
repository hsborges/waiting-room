import { defineStore } from "pinia";
import type { Theme } from "@/themes";
import { useConfigStore } from "./config";

// The only one that decides which theme the screen shows.
export const useThemeStore = defineStore("theme", {
  state: () => ({
    // Of the settings while they are open. It is never stored.
    preview: null as Theme | null
  }),
  getters: {
    theme: state => state.preview ?? useConfigStore().theme
  }
});
