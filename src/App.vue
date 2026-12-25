<template>
  <!-- The router focuses the content after a change of screen. -->
  <router-view class="content" tabindex="-1" />
  <Love class="footer" />
  <YoutubePlayer v-if="video" :video="video" />
  <MusicPlayer v-else />
</template>

<script lang="ts">
import { mapState } from "pinia";
import { defineAsyncComponent } from "vue";
import Love from "@/components/MadeWithLove.vue";
import MusicPlayer from "@/components/MusicPlayer.vue";
import { isKeyOf } from "@/guards";
import { useConfigStore } from "@/store/modules/config";
import { useLanguageStore } from "@/store/modules/language";
import { useThemeStore } from "@/store/modules/theme";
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
    ...mapState(useThemeStore, ["theme"]),
    ...mapState(useLanguageStore, ["language", "texts"]),
    // Null also for an invalid link saved by an earlier version.
    video() {
      return parseYoutubeLink(this.song);
    },
    // Undefined until the router reads the address.
    title() {
      const { pageTitles } = this.texts;
      const { name } = this.$route;
      return isKeyOf(pageTitles, name) ? pageTitles[name] : undefined;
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
      if (title) document.title = title;
    },
    // The script of index.html sets it before the first paint.
    theme: {
      immediate: true,
      handler(theme) {
        document.documentElement.dataset.theme = theme;
        // The bar of the installed app and of some browsers.
        document
          .querySelector('meta[name="theme-color"]')
          ?.setAttribute(
            "content",
            getComputedStyle(document.body).backgroundColor
          );
      }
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
  margin: 0;
  // What shows when the page is pulled beyond its end.
  background-color: var(--color-background);
}

#app {
  font: var(--font-body);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  min-height: max(100vh, var(--spacing-page-min-height));
  background-color: var(--color-background);
  background-image: var(--backdrop);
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

// Where its tooltip is placed.
:is(a, button)[aria-label] {
  position: relative;
}

// Set by MenuFullscreen.vue, in fullscreen without use. The rules of each control
// that show it on hover are more specific.
[data-idle] {
  * {
    cursor: none !important;
  }

  .menu,
  .footer,
  .controls,
  .handle {
    opacity: 0 !important;
    pointer-events: none;
    transition: opacity var(--motion-state-change);
  }

  .editable {
    outline: none !important;
  }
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

@media (prefers-reduced-motion: reduce) {
  *,
  ::before,
  ::after {
    animation: none !important;
    transition: none !important;
  }
}
</style>
