<template>
  <div
    class="content"
    :class="{ hidden: !showPlayer }"
    :style="{ translate: `${left}px ${top}px`, width: `${width}px` }"
    @pointerdown.left="startDrag"
    @pointermove="drag"
  >
    <i class="fas fa-arrows-alt"></i>
    <div ref="container"></div>
    <i ref="resizer" class="fas fa-arrows-alt-h"></i>
  </div>
</template>

<script>
import { mapActions, mapState } from "pinia";
import { useConfigStore } from "@/store/modules/config";
import { usePlayerStore } from "@/store/modules/player";

const MIN_WIDTH = 100;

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
  data() {
    return { left: 0, top: 0, width: 200 };
  },
  mounted() {
    this.createPlayer();
  },
  beforeUnmount() {
    this.destroyPlayer();
  },
  computed: {
    ...mapState(usePlayerStore, ["playing", "muted", "volume"]),
    ...mapState(useConfigStore, ["song", "showPlayer"]),
    // Not new URL(): it throws when the song is not an address.
    query() {
      return new URLSearchParams(this.song.replace(/^[^?#]*|#.*$/g, ""));
    },
    playerVars() {
      const list = this.query.get("list");
      const vars = { loop: 1, controls: 1 };
      if (list) return { listType: "playlist", list, ...vars };
      else return vars;
    }
  },
  methods: {
    ...mapActions(usePlayerStore, ["turnOn", "turnOff"]),
    // With the capture, the moves arrive even over the iframe, until the release.
    startDrag({ target, currentTarget, pointerId, clientX, clientY }) {
      currentTarget.setPointerCapture(pointerId);
      const resizing = target === this.$refs.resizer;
      this.grab = {
        resizing,
        x: clientX - (resizing ? this.width : this.left),
        y: clientY - this.top
      };
    },
    drag({ currentTarget, pointerId, clientX, clientY }) {
      if (!currentTarget.hasPointerCapture(pointerId)) return;
      const { resizing, x, y } = this.grab;
      if (resizing) {
        this.width = Math.max(MIN_WIDTH, clientX - x);
      } else {
        this.left = clientX - x;
        this.top = clientY - y;
      }
    },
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
        // The API rejects null, the case of a link with only a playlist.
        videoId: this.query.get("v") || "",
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
      if (data === PLAYING) this.turnOn();
      else if (data === PAUSED) this.turnOff();
      else if (data === ENDED) this.onEnded();
    },
    onEnded() {
      const list = this.player.getPlaylist();
      if (list?.length) {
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
  height: 200px;
  touch-action: none;
  user-select: none;

  :deep(iframe) {
    box-sizing: border-box;
    width: 100%;
    height: auto;
  }

  i {
    float: right;
    padding: 0 0 5px 5px;
    visibility: hidden;
    opacity: 0;
  }

  .fa-arrows-alt-h {
    padding: 5px 0 5px 5px;
    cursor: ew-resize;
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
