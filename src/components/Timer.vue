<template>
  <div class="timer">
    <form v-if="showPicker" class="time-picker" @submit.prevent="confirm">
      <label>
        Minutes
        <input ref="minutes" v-model="minutes" type="number" min="0" max="59" />
      </label>
      <label>
        Seconds
        <input v-model="seconds" type="number" min="0" max="59" />
      </label>
      <button
        type="submit"
        aria-label="Confirm timer"
        data-testid="timer-confirm"
      >
        <i class="fas fa-check"></i>
      </button>
    </form>
    <div v-else class="display">
      <span>{{ minutes }}:{{ seconds }}</span>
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

const pad = value => `${value}`.padStart(2, "0");

export default {
  data() {
    return {
      showPicker: false,
      minutes: "00",
      seconds: "00"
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
      return this.minutes > 0 || this.seconds > 0;
    }
  },
  methods: {
    ...mapActions(useTimerStore, ["start", "pause"]),
    show(milliseconds) {
      const left = Math.max(0, Math.round(milliseconds / 1000));
      this.minutes = pad(Math.floor(left / 60));
      this.seconds = pad(left % 60);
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
    // The time on the display, in milliseconds.
    displayed() {
      return (this.minutes * 60 + Number(this.seconds)) * 1000;
    },
    togglePause() {
      if (this.paused) {
        this.start(this.remaining);
        this.count();
      } else {
        this.stop();
        this.pause(this.displayed());
      }
    },
    async openPicker() {
      this.stop();
      this.showPicker = true;
      await this.$nextTick();
      this.$refs.minutes.focus();
      this.$refs.minutes.select();
    },
    confirm() {
      this.showPicker = false;
      this.start(this.displayed());
      this.count();
    }
  }
};
</script>

<style lang="scss" scoped>
.timer {
  height: 75px;
  display: flex;

  * {
    display: flex;
    align-items: center;
  }

  .time-picker {
    align-items: flex-end;

    label {
      flex-direction: column;
      align-items: stretch;
      margin-right: 10px;
      font: 24px/1 "Iceland", cursive;
    }

    input {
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

      &:invalid {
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
    font-size: 0.95em;
    margin: 0 50px;

    .controls {
      position: absolute;
      margin-left: 2.5em;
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

    .time-picker label {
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
