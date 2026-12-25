<template>
  <div class="home">
    <Menu class="menu" show-volume show-config />
    <div class="message">
      <span class="header">
        <i class="fas fa-microphone"></i>
        <i class="fas fa-headphones"></i>
        <EditableText
          label="Title"
          :value="title"
          @save="save({ title: $event })"
        />
      </span>
      <EditableText
        class="subheader"
        label="Subtitle"
        :value="subtitle"
        @save="save({ subtitle: $event })"
      />
    </div>
    <SaveError v-if="saveFailed" />
    <Timer class="timer" />
    <Tour
      v-if="showTour"
      :steps="tourSteps"
      @complete="closeTour(360)"
      @cancel="closeTour(30)"
    />
  </div>
</template>

<script>
import { mapState } from "pinia";
import EditableText from "@/components/EditableText.vue";
import Menu from "@/components/Menu.vue";
import SaveError from "@/components/SaveError.vue";
import Timer from "@/components/Timer.vue";
import Tour from "@/components/Tour.vue";
import { configSaved } from "@/store";
import { useConfigStore } from "@/store/modules/config";

const TOUR_STEPS = [
  {
    target: ".message",
    text: "Welcome! Meeting waiting room is a simple app to you share your screen while the meeting not starts ...\n\nHey, you can change this text by clicking on it \\o/"
  },
  {
    target: ".timer",
    text: "...\nyou can configure a countdown timer with a duration or a start time\n..."
  },
  {
    target: ".menu",
    text: "... turn sound on/off and change the default configuration (including sound). Enjoy it!"
  }
];

export default {
  name: "Home",
  components: { EditableText, Menu, SaveError, Timer, Tour },
  data() {
    return { showTour: false, tourSteps: TOUR_STEPS, saveFailed: false };
  },
  computed: { ...mapState(useConfigStore, ["title", "subtitle"]) },
  mounted() {
    this.tourTimeout = setTimeout(() => {
      this.showTour = !/(^|; )tour=/.test(document.cookie);
    }, 3000);
  },
  beforeUnmount() {
    clearTimeout(this.tourTimeout);
    clearTimeout(this.errorTimeout);
    if (this.showTour) this.closeTour(30);
  },
  methods: {
    save(change) {
      useConfigStore().$patch(change);
      this.saveFailed = !configSaved;
      // Not for longer, because the audience also sees this screen.
      clearTimeout(this.errorTimeout);
      this.errorTimeout = setTimeout(() => (this.saveFailed = false), 10000);
    },
    closeTour(days) {
      this.showTour = false;
      // biome-ignore lint/suspicious/noDocumentCookie: Cookie Store is too recent
      document.cookie = `tour=1; max-age=${days * 86400}; path=/; samesite=lax`;
    }
  }
};
</script>

<style lang="scss" scoped>
.menu {
  padding-left: 25px;
  padding-bottom: 15px;
}

.home {
  height: 90%;
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  user-select: none;
  cursor: default;

  .message {
    display: flex;
    flex-direction: column;
    align-items: center;
    font-size: 4.5em;
    padding: 15px;

    .header {
      font-family: "Bungee", cursive;
      font-weight: bold;
      padding-bottom: 15px;
      border-bottom: 2px solid white;

      .fa-microphone {
        padding-right: 25px;
        float: left;
      }

      .fa-headphones {
        padding-left: 25px;
        float: right;
      }
    }

    .subheader {
      font-family: "Iceland", cursive;
    }
  }

  .save-error {
    padding: 0 15px;
  }

  .timer {
    font-size: 3.75em;
    margin-top: 75px;
  }
}

@media screen and (max-width: 600px) {
  .message {
    .header {
      span {
        display: block;
      }

      i {
        margin-bottom: 10px;
        float: initial !important;
      }
    }
  }
}
</style>
