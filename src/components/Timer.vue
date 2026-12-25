<template>
  <div class="timer">
    <form v-if="showPicker" class="time-picker" @submit.prevent="confirm">
      <div class="modes" role="radiogroup" aria-label="Count down by">
        <label>
          <input v-model="mode" type="radio" name="mode" value="duration" />
          Duration
        </label>
        <label>
          <input v-model="mode" type="radio" name="mode" value="start" /> Start
          time
        </label>
      </div>
      <div class="fields">
        <template v-if="mode === 'duration'">
          <label>
            Hours
            <input v-model="hours" type="number" min="0" :max="maxHours" />
          </label>
          <label>
            Minutes
            <input
              ref="minutes"
              v-model="minutes"
              type="number"
              min="0"
              max="59"
            />
          </label>
          <label>
            Seconds
            <input v-model="seconds" type="number" min="0" max="59" />
          </label>
        </template>
        <label v-else>
          Starts at
          <input v-model="time" type="time" required />
        </label>
        <button
          type="submit"
          aria-label="Confirm timer"
          data-testid="timer-confirm"
        >
          <i class="fas fa-check"></i>
        </button>
      </div>
      <p v-if="mode === 'start'" class="notice" role="status">
        {{
          isTomorrow
            ? "This time has already passed today. The timer will count down to tomorrow."
            : ""
        }}
      </p>
    </form>
    <div v-else class="display">
      <span>{{ hours > 0 ? `${hours}:` : "" }}{{ minutes }}:{{ seconds }}</span>
      <div class="controls" :class="{ visible: !hasTimeLeft }">
        <i
          class="fas fa-cog"
          data-testid="timer-settings"
          @click="openPicker"
        ></i>
        <i
          v-if="hasTimeLeft"
          class="fas"
          :class="{ 'fa-pause': !paused, 'fa-play': paused }"
          data-testid="timer-toggle"
          @click="togglePause"
        ></i>
      </div>
    </div>
  </div>
</template>

<script>
import { mapActions, mapState } from "pinia";
import { useTimerStore } from "@/store/modules/timer";
import {
  MAX_HOURS,
  nextInstant,
  timerUntil,
  toDisplay,
  toMilliseconds
} from "@/time";

export default {
  data() {
    return {
      showPicker: false,
      mode: "duration",
      maxHours: MAX_HOURS - 1,
      hours: "00",
      minutes: "00",
      seconds: "00",
      time: "",
      startsAt: null
    };
  },
  created() {
    if (this.paused) this.show(this.remaining);
    else if (this.endsAt > Date.now()) this.count();
  },
  beforeUnmount() {
    this.stop();
  },
  computed: {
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
    show(milliseconds) {
      Object.assign(this, toDisplay(milliseconds));
    },
    count() {
      // Reads the clock on every tick: browsers slow down hidden tabs.
      const tick = () => {
        this.show(this.endsAt - Date.now());
        if (!this.hasTimeLeft) this.stop();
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
      this.mode = "duration";
      this.time = "";
      this.showPicker = true;
      await this.$nextTick();
      this.$refs.minutes.focus();
      this.$refs.minutes.select();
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
      this.showPicker = false;
      this.count();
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
      font: 24px/1 "Iceland", cursive;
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
      visibility: hidden;
      opacity: 0;
      transition: visibility 0.1s linear, opacity 0.1s linear;
    }

    i.fas {
      font-size: 0.4em;
      padding-left: 10px;
      cursor: pointer;
    }
  }

  .display:hover .controls {
    opacity: 1;
    visibility: visible;
  }

  .controls.visible {
    opacity: 1;
    visibility: visible;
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

    .display {
      i.fas {
        font-size: 0.6em;
      }

      .fa-pause,
      .fa-play {
        visibility: hidden;
      }
    }
  }
}
</style>
