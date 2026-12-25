<template>
  <router-view class="content" />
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
    // Null also for an invalid link saved by an earlier version.
    video() {
      return parseYoutubeLink(this.song);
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
}

#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  height: 100vh;
  width: 100vw;
  min-height: 500px;
  background-color: #2a2e34;
  background-image: url("assets/background-dark.avif");
  background-size: cover;
  color: white;
  display: flex;
  flex-direction: column;

  .content {
    flex-grow: 1;
  }
}

// The left half: the only part that "cover" shows in these windows.
@media (max-aspect-ratio: 4/5) {
  #app {
    background-image: url("assets/background-dark-portrait.avif");
  }
}

@media screen and (max-width: 600px) {
  html,
  body {
    font-size: 10px;
  }
}
</style>
