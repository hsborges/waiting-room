<template>
  <main class="home">
    <Menu
      class="menu"
      show-volume
      show-share
      show-fullscreen
      show-config
      @uncopied="uncopied = $event"
    />
    <div class="message">
      <h1 class="header">
        <Icon name="microphone" />
        <Icon name="headphones" />
        <EditableText
          :label="texts.title"
          :value="title ?? texts.defaultTitle"
          @save="save({ title: $event })"
        />
      </h1>
      <EditableText
        v-if="(subtitle ?? texts.defaultSubtitle).trim()"
        class="subheader"
        :label="texts.subtitle"
        :value="subtitle ?? texts.defaultSubtitle"
        @save="save({ subtitle: $event })"
      />
    </div>
    <SaveError v-if="saveFailed" />
    <Timer class="timer" />
    <LinkNotice
      :uncopied="uncopied"
      @save="saveLink"
      @close-uncopied="closeUncopied"
    />
    <Tour
      v-if="showTour"
      :steps="tourSteps"
      @complete="closeTour(360)"
      @cancel="closeTour(30)"
    />
  </main>
</template>

<script lang="ts">
import { mapState } from "pinia";
import { defineAsyncComponent } from "vue";
import EditableText from "@/components/EditableText.vue";
import Icon from "@/components/Icon.vue";
import LinkNotice from "@/components/LinkNotice.vue";
import Menu from "@/components/Menu.vue";
import SaveError from "@/components/SaveError.vue";
import Timer from "@/components/Timer.vue";
import { configSaved } from "@/store";
import { type ConfigState, useConfigStore } from "@/store/modules/config";
import { useLanguageStore } from "@/store/modules/language";
import { useLinkStore } from "@/store/modules/link";

export default {
  name: "Home",
  components: {
    EditableText,
    Icon,
    LinkNotice,
    Menu,
    SaveError,
    Timer,
    Tour: defineAsyncComponent(() => import("@/components/Tour.vue"))
  },
  data() {
    return {
      showTour: false,
      saveFailed: false,
      uncopied: "",
      tourTimeout: undefined as number | undefined,
      errorTimeout: undefined as number | undefined
    };
  },
  computed: {
    ...mapState(useConfigStore, ["title", "subtitle"]),
    ...mapState(useLanguageStore, ["texts"]),
    tourSteps() {
      return [
        { target: ".message", text: this.texts.tourMessage },
        { target: ".timer", text: this.texts.tourTimer },
        { target: ".menu", text: this.texts.tourMenu }
      ];
    }
  },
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
    save(change: Partial<ConfigState>) {
      useConfigStore().$patch(change);
      this.saveFailed = !configSaved;
      // Not for longer, because the audience also sees this screen.
      clearTimeout(this.errorTimeout);
      this.errorTimeout = setTimeout(() => (this.saveFailed = false), 10000);
    },
    saveLink() {
      useLinkStore().accept();
      this.save({});
    },
    closeUncopied() {
      this.uncopied = "";
      document.querySelector<HTMLElement>("[data-testid=share]")?.focus();
    },
    closeTour(days: number) {
      this.showTour = false;
      // biome-ignore lint/suspicious/noDocumentCookie: Cookie Store is too recent
      document.cookie = `tour=1; max-age=${days * 86400}; path=/; samesite=lax`;
    }
  }
};
</script>

<style lang="scss" scoped>
.menu {
  padding-left: var(--spacing-lg);
  padding-bottom: var(--spacing-md);
}

.home {
  // Room for the menu, when a long title fills the screen.
  padding-top: var(--spacing-xl);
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
    box-sizing: border-box;
    max-width: 100%;
    padding: var(--spacing-md);

    > * {
      max-width: 100%;
    }

    .header {
      font: var(--font-display);
      margin: 0;
      // The gaps grow with the text: these are md and lg at its smallest size.
      padding-bottom: calc(var(--content-size) * 15 / 72);
      border-bottom: var(--spacing-stroke) solid var(--color-on-background);

      .fa-microphone {
        padding-right: calc(var(--content-size) * 25 / 72);
        float: left;
      }

      .fa-headphones {
        padding-left: calc(var(--content-size) * 25 / 72);
        float: right;
      }
    }

    .subheader {
      font: var(--font-subtitle);
    }
  }

  .save-error {
    padding: 0 var(--spacing-md);
  }

  .timer {
    // Up to 2xl, which grows with the text. Less in a short window, to leave room
    // for the notice of a link.
    margin-top: clamp(
      var(--spacing-lg),
      20vh - var(--spacing-2xl),
      var(--content-size) * 75 / 72
    );
  }
}

@media screen and (max-width: 600px) {
  .message {
    .header {
      span {
        display: block;
      }

      svg {
        margin-bottom: var(--spacing-sm);
        // The bottom of an image includes its margin, which would raise it.
        vertical-align: calc(-0.125em - var(--spacing-sm));
        float: initial !important;
      }
    }
  }
}
</style>
