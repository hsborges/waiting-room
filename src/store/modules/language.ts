import { defineStore } from "pinia";
import { detectLanguage, MESSAGES } from "@/messages";

// Of the person, not of the room: a link or the defaults do not change it.
export const useLanguageStore = defineStore("language", {
  state: () => ({ language: detectLanguage() }),
  getters: {
    texts: state => MESSAGES[state.language]
  }
});
