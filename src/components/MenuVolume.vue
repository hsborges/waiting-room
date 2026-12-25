<template>
  <div class="volume-control" :class="{ playing: !muted }">
    <button
      ref="toggle"
      type="button"
      :aria-label="texts.sound"
      :aria-pressed="!muted && volume > 0"
      data-testid="sound-toggle"
      @click.prevent="toggle"
    >
      <Icon :name="muted || volume === 0 ? 'volume-mute' : 'volume-up'" />
      <Tooltip :text="texts.sound" />
    </button>
    <input
      v-model.number="sliderValue"
      type="range"
      :aria-label="texts.volume"
      class="slider"
      :style="{ '--volume': `${sliderValue}%` }"
    />
    <span class="value" aria-hidden="true">{{ sliderValue }}</span>
  </div>
</template>

<script lang="ts">
import { mapActions, mapState } from "pinia";
import Icon from "@/components/Icon.vue";
import Tooltip from "@/components/Tooltip.vue";
import { useLanguageStore } from "@/store/modules/language";
import { usePlayerStore } from "@/store/modules/player";

export default {
  components: { Icon, Tooltip },
  computed: {
    ...mapState(useLanguageStore, ["texts"]),
    ...mapState(usePlayerStore, ["muted", "volume"]),
    sliderValue: {
      get(): number {
        return Math.round(this.volume * 100);
      },
      set(value: number) {
        this.setVolume(value / 100);
        if (value > 0) return;
        this.mute();
        // The slider, which has the focus, leaves the screen.
        (this.$refs.toggle as HTMLElement).focus();
      }
    }
  },
  methods: {
    ...mapActions(usePlayerStore, ["turnOn", "mute", "setVolume"]),
    toggle() {
      if (!this.muted) return this.mute();
      // At zero, the click would turn on a sound that nobody hears.
      if (this.volume === 0) this.setVolume(0.75);
      this.turnOn();
    }
  }
};
</script>

<style lang="scss" scoped>
@mixin rail {
  height: var(--spacing-xs);
  border-radius: var(--rounded-full);
  background: linear-gradient(to right, var(--color-on-background) var(--volume), var(--color-outline) 0);
}

@mixin handle {
  box-sizing: border-box;
  width: var(--spacing-md);
  height: var(--spacing-md);
  border: none;
  border-radius: var(--rounded-full);
  background: var(--color-on-background);
}

@mixin focus-ring {
  outline: var(--spacing-stroke) solid var(--color-focus);
  outline-offset: var(--spacing-stroke);
}

@mixin revealed {
  .slider,
  .value {
    opacity: 1;
  }

  .slider {
    width: var(--spacing-xl);
    margin-right: var(--spacing-xs);
    pointer-events: auto;
  }
}

.volume-control {
  position: relative;

  button {
    width: var(--spacing-control-height);
    height: var(--spacing-control-height);
    padding: 0;
    border: none;
    background: none;
    color: inherit;
    font-size: inherit;
    cursor: pointer;
  }

  .slider,
  .value {
    visibility: hidden;
    opacity: 0;
    transition: opacity var(--motion-surface-enter);
  }

  .slider {
    appearance: none;
    width: 0;
    height: var(--spacing-control-height);
    margin: 0;
    background: transparent;
    cursor: pointer;
    // Even with no width, the handle would cover the icon.
    pointer-events: none;

    &::-webkit-slider-runnable-track {
      @include rail;
    }

    &::-moz-range-track {
      @include rail;
    }

    &::-webkit-slider-thumb {
      @include handle;
      appearance: none;
      margin-top: calc(-1 * var(--spacing-xs));
    }

    &::-moz-range-thumb {
      @include handle;
    }

    // The ring goes on the handle: around the input, the window would cut it.
    &:focus-visible {
      outline: none;

      &::-webkit-slider-thumb {
        @include focus-ring;
      }

      &::-moz-range-thumb {
        @include focus-ring;
      }
    }
  }

  .value {
    position: absolute;
    top: calc(var(--spacing-control-height) - var(--spacing-sm));
    right: var(--spacing-xs);
    width: var(--spacing-xl);
    font: var(--font-body);
    text-align: center;
    pointer-events: none;
  }

  // Transparent but not hidden, so that the keyboard can reach the slider.
  &.playing {
    .slider,
    .value {
      visibility: visible;
    }

    // Not after a click on the button, because the audience sees this screen.
    &:hover,
    &:has(:focus-visible, .slider:focus) {
      @include revealed;
    }

    @media (hover: none) {
      @include revealed;
    }
  }
}
</style>
