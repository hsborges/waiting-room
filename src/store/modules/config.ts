import { defineStore } from "pinia";
import { THEMES, type Theme } from "@/themes";

export interface ConfigState {
  title: string | null;
  subtitle: string | null;
  song: string | null;
  showPlayer: boolean;
  theme: Theme;
}

export const useConfigStore = defineStore("config", {
  state: (): ConfigState => ({
    // Null until the user changes them: the default follows the language.
    title: null,
    subtitle: null,
    song: null,
    showPlayer: false,
    theme: THEMES[0]
  })
});
