<template>
  <div class="timer">
    <form
      v-if="showPicker"
      class="time-picker"
      @submit.prevent="showPicker = !showPicker"
    >
      <label>
        Minutes
        <input ref="minutes" v-model="minutes" type="number" min="0" max="59" />
      </label>
      <label>
        Seconds
        <input v-model="seconds" type="number" min="0" max="59" />
      </label>
      <button aria-label="Confirm timer" data-testid="timer-confirm">
        <i class="fas fa-check"></i>
      </button>
    </form>
    <div v-else class="display">
      <VueCountdown
        ref="countdown"
        tag="span"
        :time="timeLeft"
        :transform="transform"
        @progress="countdownProgress"
        @end="clear"
      >
        <template slot-scope="props">
          {{ props.minutes }}:{{ props.seconds }}
        </template>
      </VueCountdown>
      <div class="controls" :class="{ visible: !hasTimeLeft }">
        <i
          class="fas fa-cog"
          data-testid="timer-settings"
          @click="showPicker = !showPicker"
        ></i>
        <i
          v-if="hasTimeLeft"
          class="fas"
          :class="{ 'fa-pause': !paused, 'fa-play': paused }"
          data-testid="timer-toggle"
          @click="paused = !paused"
        ></i>
      </div>
    </div>
  </div>
</template>

<script>
import VueCountdown from "@chenfengyuan/vue-countdown";

const pad = value => `${value}`.padStart(2, "0");

export default {
  components: { VueCountdown },
  data() {
    return {
      showPicker: false,
      paused: false,
      minutes: "00",
      seconds: "00",
      timeLeft: null
    };
  },
  created() {
    const startsAt = this.$store.state.timer.startsAt;
    if (startsAt && startsAt > Date.now())
      this.timeLeft = startsAt - Date.now();
  },
  computed: {
    hasTimeLeft() {
      return this.minutes > 0 || this.seconds > 0;
    }
  },
  methods: {
    transform(props) {
      Object.entries(props).forEach(([key, value]) => {
        props[key] = `${value < 10 ? `0${value}` : value}`;
      });

      return props;
    },
    countdownProgress(value) {
      this.minutes = pad(value.minutes);
      this.seconds = pad(value.seconds);
    },
    clear() {
      this.minutes = "00";
      this.seconds = "00";
    }
  },
  watch: {
    paused(value) {
      if (value) this.$refs.countdown.abort();
      else this.$refs.countdown.start();
    },
    showPicker(value) {
      if (!value) {
        // An empty field counts as zero.
        this.minutes = pad(Number(this.minutes));
        this.seconds = pad(Number(this.seconds));
        this.timeLeft = (this.minutes * 60 + Number(this.seconds)) * 1000;
        this.$store.commit("timer/update", Date.now() + this.timeLeft);
      } else {
        this.$nextTick(() => {
          this.$refs.minutes.focus();
          this.$refs.minutes.select();
        });
      }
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
