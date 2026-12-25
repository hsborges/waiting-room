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

<script>
import { mapActions, mapState } from "pinia";
import Icon from "@/components/Icon.vue";
import { useLanguageStore } from "@/store/modules/language";
import { usePlayerStore } from "@/store/modules/player";

export default {
  components: { Icon },
  computed: {
    ...mapState(useLanguageStore, ["texts"]),
    ...mapState(usePlayerStore, ["muted", "volume"]),
    sliderValue: {
      get() {
        return Math.round(this.volume * 100);
      },
      set(value) {
        this.setVolume(value / 100);
        if (value > 0) return;
        this.mute();
        // The slider, which has the focus, leaves the screen.
        this.$refs.toggle.focus();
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
  height: 5px;
  border-radius: 9999px;
  background: linear-gradient(to right, white var(--volume), #8e9196 0);
}

@mixin handle {
  box-sizing: border-box;
  width: 15px;
  height: 15px;
  border: none;
  border-radius: 9999px;
  background: white;
}

@mixin focus-ring {
  outline: 2px solid white;
  outline-offset: 2px;
}

@mixin revealed {
  .slider,
  .value {
    opacity: 1;
  }

  .slider {
    width: 50px;
    margin-right: 5px;
    pointer-events: auto;
  }
}

.volume-control {
  position: relative;

  button {
    width: 44px;
    height: 44px;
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
    transition: all 0.2s linear;
  }

  .slider {
    appearance: none;
    width: 0;
    height: 44px;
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
      margin-top: -5px;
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
    top: 32px;
    right: 5px;
    width: 50px;
    font-size: 16px;
    line-height: 1.3;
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
