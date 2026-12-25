import { defineStore } from "pinia";
import { THEMES } from "@/themes";

export const useConfigStore = defineStore("config", {
  state: () => ({
    // Null until the user changes them: the default follows the language.
    title: null,
    subtitle: null,
    song: null,
    showPlayer: false,
    theme: THEMES[0]
  })
});
