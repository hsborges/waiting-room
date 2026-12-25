<template>
  <div class="timer" :class="{ ended }">
    <form
      v-if="showPicker"
      class="time-picker"
      @submit.prevent="confirm"
      @keydown.esc="cancel"
    >
      <div class="modes" role="radiogroup" :aria-label="texts.countDownBy">
        <label>
          <input v-model="mode" type="radio" name="mode" value="duration" />
          {{ texts.duration }}
        </label>
        <label>
          <input v-model="mode" type="radio" name="mode" value="start" />
          {{ texts.startTime }}
        </label>
      </div>
      <div class="fields">
        <template v-if="mode === 'duration'">
          <label>
            {{ texts.hours }}
            <input v-model="hours" type="number" min="0" :max="maxHours" />
          </label>
          <label>
            {{ texts.minutes }}
            <input
              ref="minutes"
              v-model="minutes"
              type="number"
              min="0"
              max="59"
            />
          </label>
          <label>
            {{ texts.seconds }}
            <input v-model="seconds" type="number" min="0" max="59" />
          </label>
        </template>
        <label v-else>
          {{ texts.startsAt }}
          <input v-model="time" type="time" required />
        </label>
        <button
          type="submit"
          :aria-label="texts.confirmTimer"
          data-testid="timer-confirm"
        >
          <Icon name="check" />
        </button>
      </div>
      <p v-if="mode === 'start'" class="notice" role="status">
        {{ isTomorrow ? texts.startsTomorrow : "" }}
      </p>
    </form>
    <!-- One element for both, so that a message on the screen is announced once.
    With the form open it is only hidden: showing it again is not a change. -->
    <p
      class="status"
      :class="{ 'visually-hidden': !ended || showPicker }"
      role="status"
    >
      {{ ended ? texts.startingNow : announcement }}
    </p>
    <div v-if="!showPicker" class="display">
      <span v-if="!ended" role="timer"
        >{{ Number(hours) > 0 ? `${hours}:` : "" }}{{ minutes }}:{{
          seconds
        }}</span
      >
      <div class="controls" :class="{ visible: !hasTimeLeft && !ended }">
        <button
          ref="settings"
          type="button"
          :aria-label="texts.setTimer"
          data-testid="timer-settings"
          @click="openPicker"
        >
          <Icon name="cog" />
        </button>
        <button
          v-if="hasTimeLeft"
          ref="toggle"
          type="button"
          :aria-label="paused ? texts.resumeTimer : texts.pauseTimer"
          data-testid="timer-toggle"
          @click="togglePause"
        >
          <Icon :name="paused ? 'play' : 'pause'" />
        </button>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { mapActions, mapState } from "pinia";
import Icon from "@/components/Icon.vue";
import { useLanguageStore } from "@/store/modules/language";
import { useTimerStore } from "@/store/modules/timer";
import {
  endedRecently,
  MAX_HOURS,
  nextInstant,
  timerUntil,
  toDisplay,
  toMilliseconds
} from "@/time";

export default {
  components: { Icon },
  data() {
    return {
      showPicker: false,
      mode: "duration",
      maxHours: MAX_HOURS - 1,
      // Numbers after an edit in the fields.
      hours: "00" as string | number,
      minutes: "00" as string | number,
      seconds: "00" as string | number,
      time: "",
      startsAt: null as number | null,
      announcement: "",
      ended: false,
      interval: undefined as number | undefined
    };
  },
  created() {
    this.restore();
  },
  beforeUnmount() {
    this.stop();
  },
  computed: {
    ...mapState(useLanguageStore, ["texts"]),
    ...mapState(useTimerStore, ["endsAt", "remaining", "paused"]),
    hasTimeLeft() {
      return [this.hours, this.minutes, this.seconds].some(
        part => Number(part) > 0
      );
    },
    isTomorrow() {
      return (
        this.startsAt !== null &&
        new Date(this.startsAt).getDate() !== new Date().getDate()
      );
    }
  },
  watch: {
    time(time) {
      this.startsAt = time ? nextInstant(time) : null;
    }
  },
  methods: {
    ...mapActions(useTimerStore, ["start", "pause"]),
    restore() {
      this.ended = false;
      if (this.endsAt !== null) this.count();
      else this.show(this.remaining ?? 0);
    },
    show(milliseconds: number) {
      Object.assign(this, toDisplay(milliseconds));
    },
    count() {
      // Reads the clock on every tick: browsers slow down hidden tabs.
      const tick = () => {
        this.show((this.endsAt ?? 0) - Date.now());
        // The ticks go on after the end, to notice when it was long ago.
        this.ended = endedRecently(this.endsAt);
        if (this.hasTimeLeft) return;
        this.announcement = "";
        // The button that leaves the screen now may have the focus.
        if (document.activeElement === this.$refs.toggle)
          (this.$refs.settings as HTMLElement).focus();
      };

      this.stop();
      this.interval = setInterval(tick, 1000);
      tick();
    },
    stop() {
      clearInterval(this.interval);
    },
    togglePause() {
      if (this.remaining !== null) {
        this.start(this.remaining);
        this.count();
      } else {
        this.stop();
        this.pause(toMilliseconds(this));
      }
    },
    async openPicker() {
      this.stop();
      this.announcement = "";
      this.mode = "duration";
      this.time = "";
      this.showPicker = true;
      await this.$nextTick();
      const minutes = this.$refs.minutes as HTMLInputElement;
      minutes.focus();
      minutes.select();
    },
    async closePicker() {
      this.showPicker = false;
      await this.$nextTick();
      (this.$refs.settings as HTMLElement).focus();
    },
    cancel() {
      this.restore();
      this.closePicker();
    },
    confirm() {
      if (this.mode === "start") {
        const startsAt = nextInstant(this.time);
        // The time passed with the form open: shows the notice before starting.
        if (startsAt !== this.startsAt) {
          this.startsAt = startsAt;
          return;
        }
        useTimerStore().$patch(timerUntil(startsAt) ?? {});
      } else {
        this.start(toMilliseconds(this));
      }
      this.restore();
      this.announcement = this.hasTimeLeft
        ? this.texts.timerStarted
        : this.texts.timerCleared;
      this.closePicker();
    }
  }
};
</script>

<style lang="scss" scoped>
.timer {
  min-height: var(--spacing-2xl);
  display: flex;

  * {
    display: flex;
    align-items: center;
  }

  .time-picker {
    flex-direction: column;

    .modes label {
      height: var(--spacing-control-height);
      margin: 0 var(--spacing-sm);
      font: var(--font-body);
      cursor: pointer;
    }

    .modes input {
      margin: 0 var(--spacing-xs) 0 0;
    }

    .fields {
      align-items: flex-end;
    }

    .notice {
      box-sizing: border-box;
      max-width: var(--spacing-tour-max-width);
      min-height: 2lh;
      margin: var(--spacing-sm) 0 0;
      padding: 0 var(--spacing-sm);
      font: var(--font-body);
    }

    .fields label {
      flex-direction: column;
      align-items: stretch;
      margin-right: var(--spacing-sm);
      font: var(--font-label);
    }

    .fields input {
      box-sizing: border-box;
      width: var(--spacing-2xl);
      height: var(--spacing-control-height);
      margin-top: var(--spacing-xs);
      padding: 0 var(--spacing-sm);
      border: var(--spacing-stroke) solid var(--color-surface);
      border-radius: var(--rounded-sm);
      background-color: var(--color-surface);
      color: var(--color-on-surface);
      font: var(--font-body);

      &[type="time"] {
        width: var(--spacing-button-width);
      }

      // Not `:invalid`, which would mark the empty start time from the start.
      &:user-invalid {
        border-color: var(--color-error);
      }
    }

    button {
      justify-content: center;
      width: var(--spacing-control-height);
      height: var(--spacing-control-height);
      padding: 0;
      border: none;
      background: none;
      color: inherit;
      font-size: var(--spacing-icon);
      cursor: pointer;
    }

    input:focus-visible,
    button:focus-visible {
      outline: var(--spacing-stroke) solid var(--color-focus);
      outline-offset: var(--spacing-stroke);
    }
  }

  .status {
    margin: 0;
    font: var(--font-subtitle);
  }

  // Also over the message, which takes the place of the digits.
  &:hover .display .controls {
    opacity: 1;
  }

  .display {
    position: relative;
    font: var(--font-timer);
    // The digits do not move every second.
    font-feature-settings: "tnum";

    .controls {
      position: absolute;
      left: 100%;
      margin-left: var(--spacing-sm);
      // Transparent but not hidden, so that the keyboard can reach them.
      opacity: 0;
      transition: opacity var(--motion-state-change);
    }

    button {
      justify-content: center;
      width: var(--spacing-control-height);
      height: var(--spacing-control-height);
      padding: 0;
      border: none;
      background: none;
      color: inherit;
      font-size: var(--spacing-icon);
      cursor: pointer;
    }

    // Not after a click, because the audience sees this screen.
    .controls:has(:focus-visible),
    .controls.visible {
      opacity: 1;
    }

    @media (hover: none) {
      .controls {
        opacity: 1;
      }
    }
  }
}
</style>

<style lang="scss" scoped>
@media screen and (max-width: 600px) {
  // Centered with the time: beside it, they would leave a narrow window.
  .timer .display .controls {
    position: static;
  }

  // Below the message, which needs the whole width to be on one line.
  .timer.ended {
    flex-direction: column;
    align-items: center;
  }
}
</style>
