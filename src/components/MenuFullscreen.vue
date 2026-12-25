<template>
  <button
    v-if="supported"
    type="button"
    :aria-label="texts.fullscreen"
    :aria-pressed="fullscreen"
    data-testid="fullscreen"
    @click="toggle"
  >
    <Icon :name="fullscreen ? 'compress' : 'expand'" />
    <Tooltip :text="texts.fullscreen" />
  </button>
</template>

<script lang="ts">
import { mapState } from "pinia";
import Icon from "@/components/Icon.vue";
import Tooltip from "@/components/Tooltip.vue";
import { useLanguageStore } from "@/store/modules/language";

const IDLE_TIME = 3000;
const ACTIVITY = ["pointermove", "pointerdown", "wheel", "keydown", "focusin"];
// What someone is using, or has to answer. The focus is not a control in `main`,
// nor in the video, whose keys do not reach the page.
const IN_USE =
  ":focus-visible:not(main, iframe), form, .tour, .link-notice, .save-error";

export default {
  components: { Icon, Tooltip },
  data() {
    return {
      supported: Boolean(document.fullscreenEnabled),
      fullscreen: false,
      waking: false,
      timeout: undefined as number | undefined
    };
  },
  computed: mapState(useLanguageStore, ["texts"]),
  mounted() {
    for (const type of ACTIVITY) window.addEventListener(type, this.wake, true);
    window.addEventListener("click", this.guard, true);
    document.addEventListener("fullscreenchange", this.update);
    this.update();
  },
  beforeUnmount() {
    for (const type of ACTIVITY)
      window.removeEventListener(type, this.wake, true);
    window.removeEventListener("click", this.guard, true);
    document.removeEventListener("fullscreenchange", this.update);
    this.showControls();
  },
  methods: {
    async toggle() {
      try {
        if (this.fullscreen) return await document.exitFullscreen();
        await document.documentElement.requestFullscreen();
        // This button is about to leave the screen.
        document.querySelector("main")?.focus();
      } catch {
        // The browser refused: the page stays as it is.
      }
    },
    update() {
      this.fullscreen = document.fullscreenElement !== null;
      this.restart();
    },
    wake(event: Event) {
      // Some browsers send a move when the cursor changes, without a movement.
      if (
        event instanceof PointerEvent &&
        event.type === "pointermove" &&
        !event.movementX &&
        !event.movementY
      )
        return;
      if (event.type === "pointerdown")
        this.waking = "idle" in document.documentElement.dataset;
      else if (event.type === "keydown") this.waking = false;
      this.restart();
    },
    // The tap that brings the controls back does not press one that nobody saw.
    guard(event: Event) {
      if (!this.waking) return;
      this.waking = false;
      event.preventDefault();
      event.stopPropagation();
    },
    restart() {
      this.showControls();
      if (this.fullscreen) this.timeout = setTimeout(this.rest, IDLE_TIME);
    },
    showControls() {
      clearTimeout(this.timeout);
      delete document.documentElement.dataset.idle;
    },
    rest() {
      if (document.querySelector(IN_USE)) return this.restart();
      // A click leaves the focus on the control, without a ring.
      const focused = document.activeElement;
      if (focused instanceof HTMLElement && !focused.matches("main, iframe"))
        focused.blur();
      document.documentElement.dataset.idle = "";
      // The tooltips close now, and do not return with the controls.
      window.dispatchEvent(new Event("controlshide"));
    }
  }
};
</script>
