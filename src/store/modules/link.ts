import { defineStore } from "pinia";
import type { LinkProblem } from "@/messages";

interface LinkState {
  active: boolean;
  open: boolean;
  problems: LinkProblem[];
}

export const useLinkStore = defineStore("link", {
  state: (): LinkState => ({
    // The settings came from a link and are not saved: they last with the tab.
    active: false,
    // The notice of a link that has just been opened.
    open: false,
    problems: []
  }),
  actions: {
    // The next change of `config` replaces the saved settings.
    accept() {
      this.active = false;
      this.open = false;
    },

    close() {
      this.open = false;
    }
  }
});
