<template>
  <VueDraggableResizable class="content" :class="{ hidden: !showPlayer }">
    <i class="fas fa-arrows-alt"></i>
    <div ref="container"></div>
  </VueDraggableResizable>
</template>

<script>
import url from "url";
import VueDraggableResizable from "vue-draggable-resizable";
import { mapState } from "vuex";

import "vue-draggable-resizable/dist/VueDraggableResizable.css";

let api;

function loadApi() {
  if (!api) {
    api = new Promise(resolve => {
      window.onYouTubeIframeAPIReady = () => resolve(window.YT);
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(script);
    });
  }
  return api;
}

export default {
  components: { VueDraggableResizable },
  mounted() {
    this.createPlayer();
  },
  beforeDestroy() {
    this.destroyPlayer();
  },
  computed: {
    ...mapState("player", ["playing", "muted", "volume"]),
    ...mapState("config", ["song", "showPlayer"]),
    videoId() {
      const { query } = url.parse(this.song, true);
      return query.v;
    },
    playerVars() {
      const { query } = url.parse(this.song, true);
      const vars = { loop: 1, controls: 1 };
      if (query.list)
        return { listType: "playlist", list: query.list, ...vars };
      else return vars;
    }
  },
  methods: {
    async createPlayer() {
      const YT = await loadApi();
      // While the API loaded, the component may have been destroyed or a newer
      // call may have created the player.
      if (!this.$refs.container || this.player) return;

      // The API replaces this element with the iframe.
      const target = document.createElement("div");
      this.$refs.container.replaceChildren(target);
      // Not in data(): Vue would make the whole API object reactive.
      this.player = new YT.Player(target, {
        host: "https://www.youtube-nocookie.com",
        // The API rejects undefined, the case of a link with only a playlist.
        videoId: this.videoId || "",
        playerVars: this.playerVars,
        events: {
          onReady: this.onReady,
          onStateChange: this.onStateChange
        }
      });
    },
    destroyPlayer() {
      if (this.player) this.player.destroy();
      this.player = null;
      this.ready = false;
    },
    // The player only accepts commands after onReady, which applies the state.
    send(command, ...args) {
      if (this.ready) this.player[command](...args);
    },
    onReady() {
      this.ready = true;
      this.send("setLoop", true);
      this.send("setVolume", this.volume * 100);
      if (this.playing) {
        this.send("playVideo");
        if (this.muted) this.send("mute");
      }
    },
    onStateChange({ data }) {
      const { PLAYING, PAUSED, ENDED } = window.YT.PlayerState;
      if (data === PLAYING) this.$store.commit("player/turnOn");
      else if (data === PAUSED) this.$store.commit("player/turnOff");
      else if (data === ENDED) this.onEnded();
    },
    onEnded() {
      const list = this.player.getPlaylist();
      if (list && list.length) {
        this.send("nextVideo");
      } else {
        this.send("seekTo", 0);
        this.send("playVideo");
      }
    }
  },
  watch: {
    song() {
      this.destroyPlayer();
      this.createPlayer();
    },
    playing(value) {
      this.send(value ? "playVideo" : "mute");
    },
    muted(value) {
      this.send(value ? "mute" : "unMute");
    },
    volume(value) {
      this.send("setVolume", value * 100);
    }
  }
};
</script>

<style lang="scss" scoped>
.content {
  position: absolute;
  bottom: 25px;
  left: 25px;
  border: none;

  i {
    float: right;
    padding: 0 0 5px 5px;
    visibility: hidden;
    opacity: 0;
  }

  &:hover i {
    visibility: initial;
    opacity: 1;
  }
}

.hidden {
  width: 0px !important;
  height: 0px !important;
  display: none;
}
</style>

<style lang="scss">
iframe {
  width: 100%;
  height: auto;
}
</style>
