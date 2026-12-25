<template>
  <router-view class="content" />
  <Love class="footer" />
  <YoutubePlayer v-if="video" :video="video" />
  <MusicPlayer v-else />
</template>

<script>
import { mapState } from "pinia";
import Love from "@/components/MadeWithLove.vue";
import MusicPlayer from "@/components/MusicPlayer.vue";
import YoutubePlayer from "@/components/YoutubePlayer.vue";
import { useConfigStore } from "@/store/modules/config";
import { parseYoutubeLink } from "@/youtube";

export default {
  components: { Love, MusicPlayer, YoutubePlayer },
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
@import url("https://fonts.googleapis.com/css2?family=Bungee&family=Iceland&display=swap");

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
  background-image: url("assets/background-dark.jpg");
  background-size: cover;
  color: white;
  display: flex;
  flex-direction: column;

  .content {
    flex-grow: 1;
  }
}

@media screen and (max-width: 600px) {
  html,
  body {
    font-size: 10px;
  }
}
</style>
