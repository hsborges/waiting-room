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
      @keydown.esc="$emit('cancel')"
      @keydown.left="back"
      @keydown.right="next"
      @keydown.tab="keepFocus"
    >
      <p id="tour-text">{{ steps[index].text }}</p>
      <div class="buttons">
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

<script>
import { mapState } from "pinia";
import { useLanguageStore } from "@/store/modules/language";

const MAX_WIDTH = 400;
const DISTANCE = 20;
const RADIUS = 5;

export default {
  props: { steps: { type: Array, required: true } },
  emits: ["complete", "cancel"],
  data() {
    return { index: 0, target: new DOMRect() };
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
      const corner = (dx, dy) =>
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
      const style = {
        left: `${left}px`,
        width: `${balloonWidth}px`,
        "--arrow": `${center - left}px`
      };

      return clientHeight - bottom >= top
        ? { side: "below", style: { ...style, top: `${bottom + DISTANCE}px` } }
        : {
            side: "above",
            style: { ...style, bottom: `${clientHeight - top + DISTANCE}px` }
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
    this.previousFocus = document.activeElement;
    this.show();
  },
  beforeUnmount() {
    this.previousFocus.focus();
    this.observer.disconnect();
    window.removeEventListener("resize", this.measure);
    window.removeEventListener("scroll", this.measure, true);
  },
  methods: {
    element() {
      return document.querySelector(this.steps[this.index].target);
    },
    measure() {
      this.target = this.element().getBoundingClientRect();
    },
    show() {
      this.observer.disconnect();
      this.observer.observe(this.element());
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      this.element().scrollIntoView({
        behavior: still ? "auto" : "smooth",
        block: "center"
      });
      this.measure();
      this.$refs.balloon.focus({ preventScroll: true });
    },
    back() {
      if (this.index > 0) this.index--;
    },
    next() {
      if (this.isLast) this.$emit("complete");
      else this.index++;
    },
    keepFocus(event) {
      const { balloon } = this.$refs;
      const buttons = [...balloon.querySelectorAll("button")];
      const [from, to] = event.shiftKey
        ? [[balloon, buttons[0]], buttons.at(-1)]
        : [[buttons.at(-1)], buttons[0]];
      if (!from.includes(document.activeElement)) return;
      event.preventDefault();
      to.focus();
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
  z-index: 9999;
  box-sizing: border-box;
  padding: 0.75rem;
  border-radius: var(--rounded-md);
  background: var(--color-surface);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.2);
  color: var(--color-on-surface-variant);
  font-size: 1rem;
  line-height: 1.3;
  text-align: center;
  animation: enter var(--motion-surface-enter);

  &:focus {
    outline: none;
  }

  &::before {
    content: "";
    position: absolute;
    left: calc(var(--arrow) - 8px);
    width: 16px;
    height: 16px;
    background: inherit;
    transform: rotate(45deg);
  }

  &.below::before {
    top: -8px;
  }

  &.above::before {
    bottom: -8px;
  }

  p {
    position: relative;
    margin: 0 0 0.75rem;
    white-space: pre-line;
  }

  .buttons {
    position: relative;
    display: flex;
    justify-content: flex-end;
    gap: 0.5rem;
  }

  button {
    padding: 0.5rem 1.5rem;
    border: none;
    border-radius: var(--rounded-sm);
    background: var(--color-secondary);
    color: var(--color-on-secondary);
    font-weight: bold;
    cursor: pointer;

    &:hover {
      background: var(--color-secondary-hover);
    }

    &:focus-visible {
      outline: var(--spacing-stroke) solid var(--color-focus-on-surface);
      outline-offset: var(--spacing-stroke);
    }

    &.secondary {
      background: var(--color-secondary-container);
      color: var(--color-on-secondary-container);
      font-weight: normal;

      &:hover {
        background: var(--color-secondary-container-hover);
      }
    }
  }
}

@keyframes enter {
  from {
    opacity: 0;
  }
}
</style>
