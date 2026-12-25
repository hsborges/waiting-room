<template>
  <Teleport to="body">
    <div class="overlay" :style="{ clipPath }"></div>
    <div
      ref="balloon"
      :key="index"
      class="tour"
      :class="placement.side"
      :style="placement.style"
      role="dialog"
      :aria-label="texts.tour"
      aria-describedby="tour-text"
      tabindex="-1"
      @keydown.tab="keepFocus"
    >
      <p id="tour-text" ref="text" tabindex="-1">{{ steps[index].text }}</p>
      <div class="buttons">
        <button
          v-if="!isLast"
          type="button"
          class="secondary skip"
          @click="$emit('cancel')"
        >
          {{ texts.skip }}
        </button>
        <button v-if="index > 0" type="button" class="secondary" @click="back">
          {{ texts.previous }}
        </button>
        <button type="button" @click="next">
          {{ isLast ? texts.close : texts.next }}
        </button>
      </div>
    </div>
  </Teleport>
</template>

<script lang="ts">
import { mapState } from "pinia";
import type { PropType } from "vue";
import { useLanguageStore } from "@/store/modules/language";

// The tokens tour-max-width, lg and rounded.md of DESIGN.md.
const MAX_WIDTH = 400;
const DISTANCE = 25;
const RADIUS = 5;

export default {
  props: {
    steps: {
      type: Array as PropType<{ target: string; text: string }[]>,
      required: true
    }
  },
  emits: ["complete", "cancel"],
  data() {
    return {
      index: 0,
      target: new DOMRect(),
      observer: null as ResizeObserver | null,
      previousFocus: null as Element | null
    };
  },
  computed: {
    ...mapState(useLanguageStore, ["texts"]),
    isLast() {
      return this.index === this.steps.length - 1;
    },
    // The whole screen minus the target, which stays visible and clickable.
    clipPath() {
      const { x, y, width, height } = this.target;
      const w = Math.max(0, width - 2 * RADIUS);
      const h = Math.max(0, height - 2 * RADIUS);
      const corner = (dx: number, dy: number) =>
        `a${RADIUS} ${RADIUS} 0 0 1 ${dx * RADIUS} ${dy * RADIUS}`;
      const hole = `M${x + RADIUS} ${y}h${w}${corner(1, 1)}v${h}${corner(-1, 1)}h${-w}${corner(-1, -1)}v${-h}${corner(1, -1)}z`;
      return `path(evenodd, "M0 0H99999V99999H0z${hole}")`;
    },
    // Above or below the target, on the side with more room.
    placement() {
      const { clientWidth, clientHeight } = document.documentElement;
      const { x, top, bottom, width } = this.target;
      const balloonWidth = Math.min(MAX_WIDTH, clientWidth);
      const center = x + width / 2;
      const left = Math.min(
        Math.max(0, center - balloonWidth / 2),
        clientWidth - balloonWidth
      );
      const below = clientHeight - bottom >= top;
      const y = below ? `${bottom + DISTANCE}px` : `${top - DISTANCE}px - 100%`;

      return {
        side: below ? "below" : "above",
        style: {
          left: `${left}px`,
          width: `${balloonWidth}px`,
          // Over the target when it does not fit, or the window would cut it.
          translate: `0 clamp(0px, ${y}, ${clientHeight}px - 100%)`,
          "--arrow": `${center - left}px`
        }
      };
    }
  },
  watch: {
    index: { handler: "show", flush: "post" }
  },
  mounted() {
    // The target also changes size, for example when its text is edited.
    this.observer = new ResizeObserver(this.measure);
    window.addEventListener("resize", this.measure);
    window.addEventListener("scroll", this.measure, true);
    // Not on the balloon, which loses the focus after a click outside it.
    window.addEventListener("keydown", this.press);
    this.previousFocus = document.activeElement;
    this.show();
  },
  beforeUnmount() {
    const { previousFocus } = this;
    if (previousFocus instanceof HTMLElement && previousFocus !== document.body)
      previousFocus.focus();
    else document.querySelector("main")?.focus();
    this.observer?.disconnect();
    window.removeEventListener("resize", this.measure);
    window.removeEventListener("scroll", this.measure, true);
    window.removeEventListener("keydown", this.press);
  },
  methods: {
    element() {
      return document.querySelector(this.steps[this.index].target);
    },
    measure() {
      const element = this.element();
      if (element) this.target = element.getBoundingClientRect();
    },
    show() {
      const element = this.element();
      if (!element) return;
      this.observer?.disconnect();
      this.observer?.observe(element);
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      element.scrollIntoView({
        behavior: still ? "auto" : "smooth",
        block: "center"
      });
      this.measure();
      (this.$refs.balloon as HTMLElement).focus({ preventScroll: true });
    },
    back() {
      if (this.index > 0) this.index--;
    },
    next() {
      if (this.isLast) this.$emit("complete");
      else this.index++;
    },
    press(event: KeyboardEvent) {
      const { target, key } = event;
      // The texts, the form of the timer and the player use these keys too.
      if (
        event.defaultPrevented ||
        (target instanceof Element && target.closest("[contenteditable], form"))
      )
        return;
      if (key === "Escape") this.$emit("cancel");
      // The arrows change the volume in its slider.
      else if (target instanceof HTMLInputElement) return;
      else if (key === "ArrowLeft") this.back();
      else if (key === "ArrowRight") this.next();
    },
    keepFocus(event: KeyboardEvent) {
      const balloon = this.$refs.balloon as HTMLElement;
      const text = this.$refs.text as HTMLElement;
      const stops: HTMLElement[] = [...balloon.querySelectorAll("button")];
      // Firefox rounds the height of a text that fits, which overflows by 1px.
      if (text.scrollHeight - text.clientHeight > 1) stops.unshift(text);
      // -1 on the balloon itself, from which Tab goes to the first stop.
      const current = stops.indexOf(document.activeElement as HTMLElement);
      const next = event.shiftKey
        ? Math.max(current, 0) - 1
        : (current + 1) % stops.length;
      event.preventDefault();
      stops.at(next)?.focus();
    }
  }
};
</script>

<style lang="scss" scoped>
.overlay {
  position: fixed;
  inset: 0;
  z-index: 9997;
  background: var(--color-overlay);
  animation: enter var(--motion-surface-enter);
}

.tour {
  position: fixed;
  top: 0;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  max-height: 100%;
  padding: var(--spacing-md);
  border-radius: var(--rounded-md);
  background: var(--color-surface);
  box-shadow: var(--shadow-tour);
  color: var(--color-on-surface-variant);
  font: var(--font-body);
  text-align: center;
  animation: enter var(--motion-surface-enter);

  &:focus {
    outline: none;
  }

  &::before {
    content: "";
    position: absolute;
    left: calc(var(--arrow) - var(--spacing-md) / 2);
    width: var(--spacing-md);
    height: var(--spacing-md);
    background: inherit;
    transform: rotate(45deg);
  }

  &.below::before {
    top: calc(var(--spacing-md) / -2);
  }

  &.above::before {
    bottom: calc(var(--spacing-md) / -2);
  }

  :focus-visible {
    outline: var(--spacing-stroke) solid var(--color-focus-on-surface);
    outline-offset: var(--spacing-stroke);
  }

  p {
    position: relative;
    margin: 0 0 var(--spacing-md);
    // In a window shorter than the balloon, only the text scrolls.
    overflow-y: auto;
    white-space: pre-line;
  }

  .buttons {
    position: relative;
    display: flex;
    justify-content: flex-end;
    gap: var(--spacing-sm);
  }

  button {
    min-height: var(--spacing-control-height);
    padding: var(--spacing-sm) var(--spacing-lg);
    border: none;
    border-radius: var(--rounded-sm);
    background: var(--color-secondary);
    color: var(--color-on-secondary);
    font: var(--font-body-strong);
    cursor: pointer;

    &:hover {
      background: var(--color-secondary-hover);
    }

    &.secondary {
      background: var(--color-secondary-container);
      color: var(--color-on-secondary-container);
      font: var(--font-body);

      &:hover {
        background: var(--color-secondary-container-hover);
      }
    }

    &.skip {
      margin-right: auto;
    }

    // The three buttons fit in one row.
    @media (max-width: 600px) {
      padding: var(--spacing-sm) var(--spacing-md);
    }
  }
}

@keyframes enter {
  from {
    opacity: 0;
  }
}
</style>
