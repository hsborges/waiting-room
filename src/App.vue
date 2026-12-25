<template>
  <!-- The router focuses the content after a change of screen. -->
  <router-view class="content" tabindex="-1" />
  <Love class="footer" />
  <YoutubePlayer v-if="video" :video="video" />
  <MusicPlayer v-else />
</template>

<script>
import { mapState } from "pinia";
import { defineAsyncComponent } from "vue";
import Love from "@/components/MadeWithLove.vue";
import MusicPlayer from "@/components/MusicPlayer.vue";
import { useConfigStore } from "@/store/modules/config";
import { useLanguageStore } from "@/store/modules/language";
import { parseYoutubeLink } from "@/youtube";

export default {
  components: {
    Love,
    MusicPlayer,
    YoutubePlayer: defineAsyncComponent(
      () => import("@/components/YoutubePlayer.vue")
    )
  },
  computed: {
    ...mapState(useConfigStore, ["song"]),
    ...mapState(useLanguageStore, ["language", "texts"]),
    // Null also for an invalid link saved by an earlier version.
    video() {
      return parseYoutubeLink(this.song);
    },
    // Undefined until the router reads the address.
    title() {
      return this.texts.pageTitles[this.$route.name];
    }
  },
  watch: {
    language: {
      immediate: true,
      handler(language) {
        document.documentElement.lang = language;
      }
    },
    title(title) {
      document.title = title;
    }
  }
};
</script>

<!-- biome-ignore lint/suspicious/useScopedStyles: styles of the whole page -->
<style lang="scss">
@font-face {
  font-family: "Bungee";
  src: url("/fonts/bungee.woff2") format("woff2");
  font-display: swap;
}

// Iceland. The license reserves that name for the original file.
@font-face {
  font-family: "Waiting Room Text";
  src: url("/fonts/waiting-room-text.woff2") format("woff2");
  font-display: swap;
}

body,
html {
  margin: 0px;
  // Below the image, when the content is taller than the window.
  background-color: var(--color-background);
}

#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  height: 100vh;
  width: 100vw;
  min-height: var(--spacing-page-min-height);
  background-color: var(--color-background);
  // The gradient is the scrim, which gives the text its contrast.
  background-image:
    linear-gradient(var(--color-scrim), var(--color-scrim)), url("assets/background-dark.avif");
  background-size: cover;
  color: var(--color-on-background);
  display: flex;
  flex-direction: column;

  // After the notice of the YouTube player.
  .footer {
    order: 1;
  }

  .content {
    flex-grow: 1;

    &:focus {
      outline: none;
    }
  }
}

:focus-visible {
  outline: var(--spacing-stroke) solid var(--color-focus);
  outline-offset: var(--spacing-stroke);
}

// Only for screen readers.
.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

// The left half: the only part that "cover" shows in these windows.
@media (max-aspect-ratio: 4/5) {
  #app {
    background-image:
      linear-gradient(var(--color-scrim), var(--color-scrim)),
      url("assets/background-dark-portrait.avif");
  }
}

@media screen and (max-width: 600px) {
  html,
  body {
    font-size: 10px;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  ::before,
  ::after {
    animation: none !important;
    transition: none !important;
  }
}
</style>
