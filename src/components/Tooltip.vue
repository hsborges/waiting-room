<template>
  <span
    v-if="hovered || focused"
    ref="tooltip"
    class="tooltip"
    aria-hidden="true"
    >{{
      text
    }}</span
  >
</template>

<script lang="ts">
const DELAY = 500;
// The token xs of DESIGN.md.
const MARGIN = 5;

// The visible name of a control that only has an icon. It goes inside the
// control, whose aria-label is the same text: the pointer can move to it.
export default {
  props: { text: { type: String, required: true } },
  data() {
    return {
      hovered: false,
      focused: false,
      control: null as HTMLElement | null,
      // Set from the first move until the pointer leaves, so that a click or
      // Esc keeps it closed while the pointer rests there.
      timeout: undefined as number | undefined
    };
  },
  mounted() {
    // The listeners of the control leave with it.
    const control = (this.$el as Node).parentElement;
    this.control = control;
    // Not pointerenter: a control that appears under a still pointer has it too.
    control?.addEventListener("pointermove", this.wait);
    control?.addEventListener("pointerdown", this.cancel);
    control?.addEventListener("pointerleave", this.leave);
    control?.addEventListener("keyup", this.reach);
    control?.addEventListener("blur", this.blur);
    // Before the timer and the tour, which also close with Esc.
    window.addEventListener("keydown", this.dismiss, true);
    // From MenuFullscreen.vue. The browser may send the pointerleave much later.
    window.addEventListener("controlshide", this.leave);
  },
  updated() {
    this.place();
  },
  beforeUnmount() {
    this.cancel();
    window.removeEventListener("keydown", this.dismiss, true);
    window.removeEventListener("controlshide", this.leave);
  },
  methods: {
    wait({ pointerType }: PointerEvent) {
      if (pointerType === "touch" || this.timeout !== undefined) return;
      this.timeout = setTimeout(() => (this.hovered = true), DELAY);
    },
    cancel() {
      clearTimeout(this.timeout);
    },
    leave() {
      this.cancel();
      this.timeout = undefined;
      this.hovered = false;
    },
    // The release of Tab is the first event in the control that it reaches. A
    // focus that the app moves has none, and the audience would see the name.
    reach({ key }: KeyboardEvent) {
      if (key === "Tab") this.focused = true;
      // The arrow keys move the player.
      this.place();
    },
    blur() {
      this.focused = false;
    },
    dismiss(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      this.cancel();
      if (!this.hovered && !this.focused) return;
      event.stopPropagation();
      this.hovered = false;
      this.focused = false;
    },
    // Above the control or, without room, below it, and inside the window.
    place() {
      const tooltip = this.$refs.tooltip as HTMLElement | undefined;
      if (!tooltip || !this.control) return;
      tooltip.style.translate = "none";
      const { top, right, height } = tooltip.getBoundingClientRect();
      const { clientWidth } = document.documentElement;
      const x = Math.min(0, clientWidth - MARGIN - right);
      const y = top < 0 ? height + this.control.offsetHeight + 2 * MARGIN : 0;
      tooltip.style.translate = `${x}px ${y}px`;
    }
  }
};
</script>

<style lang="scss" scoped>
.tooltip {
  position: absolute;
  z-index: 1;
  bottom: calc(100% + var(--spacing-xs));
  left: 0;
  box-sizing: border-box;
  width: max-content;
  max-width: calc(100vw - 2 * var(--spacing-xs));
  padding: var(--spacing-xs) var(--spacing-sm);
  border-radius: var(--rounded-sm);
  background: var(--color-secondary);
  color: var(--color-on-secondary);
  font: var(--font-body);
  text-align: left;

  // Fills the gap, so that the pointer can go from the control to the name.
  &::before {
    content: "";
    position: absolute;
    inset: calc(-1 * var(--spacing-xs));
  }
}
</style>
