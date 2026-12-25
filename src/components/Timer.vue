<template>
  <div class="timer">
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
    <div v-else class="display">
      <span role="timer"
        >{{ hours > 0 ? `${hours}:` : "" }}{{ minutes }}:{{ seconds }}</span
      >
      <div class="controls" :class="{ visible: !hasTimeLeft }">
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
    <p class="visually-hidden" role="status">{{ announcement }}</p>
  </div>
</template>

<script>
import { mapActions, mapState } from "pinia";
import Icon from "@/components/Icon.vue";
import { useLanguageStore } from "@/store/modules/language";
import { useTimerStore } from "@/store/modules/timer";
import {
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
      hours: "00",
      minutes: "00",
      seconds: "00",
      time: "",
      startsAt: null,
      announcement: ""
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
      return this.hours > 0 || this.minutes > 0 || this.seconds > 0;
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
      if (this.paused) this.show(this.remaining);
      else if (this.endsAt > Date.now()) this.count();
      else this.show(0);
    },
    show(milliseconds) {
      Object.assign(this, toDisplay(milliseconds));
    },
    count() {
      // Reads the clock on every tick: browsers slow down hidden tabs.
      const tick = () => {
        this.show(this.endsAt - Date.now());
        if (this.hasTimeLeft) return;
        this.stop();
        this.announcement = this.texts.timeIsUp;
        // The button that leaves the screen now may have the focus.
        if (document.activeElement === this.$refs.toggle)
          this.$refs.settings.focus();
      };

      this.stop();
      this.interval = setInterval(tick, 1000);
      tick();
    },
    stop() {
      clearInterval(this.interval);
    },
    togglePause() {
      if (this.paused) {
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
      this.$refs.minutes.focus();
      this.$refs.minutes.select();
    },
    async closePicker() {
      this.showPicker = false;
      await this.$nextTick();
      this.$refs.settings.focus();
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
        useTimerStore().$patch(timerUntil(startsAt));
      } else {
        this.start(toMilliseconds(this));
      }
      this.count();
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
  min-height: 75px;
  display: flex;

  * {
    display: flex;
    align-items: center;
  }

  .time-picker {
    flex-direction: column;

    .modes label {
      height: 44px;
      margin: 0 10px;
      font: 16px/1.3 Avenir, Helvetica, Arial, sans-serif;
      cursor: pointer;
    }

    .modes input {
      margin: 0 5px 0 0;
    }

    .fields {
      align-items: flex-end;
    }

    .notice {
      box-sizing: border-box;
      max-width: 400px;
      min-height: 42px;
      margin: 10px 0 0;
      padding: 0 10px;
      font: 16px/1.3 Avenir, Helvetica, Arial, sans-serif;
    }

    .fields label {
      flex-direction: column;
      align-items: stretch;
      margin-right: 10px;
      font: 24px/1 "Waiting Room Text", sans-serif;
    }

    .fields input {
      box-sizing: border-box;
      width: 75px;
      height: 44px;
      margin-top: 5px;
      padding: 0 10px;
      border: 2px solid #ffffff;
      border-radius: 3px;
      background-color: #ffffff;
      color: #000000;
      font: 16px/1.3 Avenir, Helvetica, Arial, sans-serif;

      &[type="time"] {
        width: 150px;
      }

      // Not `:invalid`, which would mark the empty start time from the start.
      &:user-invalid {
        border-color: #cc0033;
      }
    }

    button {
      justify-content: center;
      width: 44px;
      height: 44px;
      padding: 0;
      border: none;
      background: none;
      color: inherit;
      font-size: 24px;
      cursor: pointer;
    }

    input:focus-visible,
    button:focus-visible {
      outline: 2px solid #ffffff;
      outline-offset: 2px;
    }
  }

  .display {
    position: relative;
    font-size: 0.95em;
    margin: 0 50px;

    .controls {
      position: absolute;
      left: 100%;
      // Transparent but not hidden, so that the keyboard can reach them.
      opacity: 0;
      transition: opacity 0.1s linear;
    }

    button {
      justify-content: center;
      width: 44px;
      height: 44px;
      padding: 0;
      border: none;
      background: none;
      color: inherit;
      font-size: 24px;
      cursor: pointer;
    }

    // Not after a click, because the audience sees this screen.
    &:hover .controls,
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
  .timer {
    font-size: 0.9em;

    .time-picker .fields label {
      font-size: 20px;
    }
  }
}
</style>
