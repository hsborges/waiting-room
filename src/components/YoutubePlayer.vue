<template>
  <div
    class="content"
    :class="{ hidden: !showPlayer }"
    :style="{ translate: `${left}px ${top}px`, width: `${width}px` }"
    @pointerdown.left="startDrag"
    @pointermove="drag"
    @keydown.esc="close"
  >
    <button
      type="button"
      aria-label="Move player with the arrow keys"
      @keydown="move"
    >
      <Icon name="arrows-alt" />
    </button>
    <div ref="container"></div>
    <button
      ref="resizer"
      type="button"
      aria-label="Resize player with the left and right arrow keys"
      @keydown.left="resize(width - STEP)"
      @keydown.right="resize(width + STEP)"
    >
      <Icon name="arrows-alt-h" />
    </button>
  </div>
</template>

<script>
import { mapActions, mapState } from "pinia";
import Icon from "@/components/Icon.vue";
import { useConfigStore } from "@/store/modules/config";
import { usePlayerStore } from "@/store/modules/player";

const MIN_WIDTH = 100;
const STEP = 20;
const MOVES = {
  ArrowLeft: [-STEP, 0],
  ArrowRight: [STEP, 0],
  ArrowUp: [0, -STEP],
  ArrowDown: [0, STEP]
};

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
  // Identifiers from parseYoutubeLink, never the typed address.
  components: { Icon },
  props: { video: { type: Object, required: true } },
  data() {
    return { left: 0, top: 0, width: 200, STEP };
  },
  mounted() {
    this.createPlayer();
  },
  beforeUnmount() {
    this.destroyPlayer();
  },
  computed: {
    ...mapState(usePlayerStore, ["playing", "muted", "volume"]),
    ...mapState(useConfigStore, ["showPlayer"]),
    playerVars() {
      const list = this.video.listId;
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
      const resizing = this.$refs.resizer.contains(target);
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
        this.resize(clientX - x);
      } else {
        this.left = clientX - x;
        this.top = clientY - y;
      }
    },
    resize(width) {
      this.width = Math.max(MIN_WIDTH, width);
    },
    move(event) {
      const step = MOVES[event.key];
      if (!step) return;
      // The arrows would also scroll the page.
      event.preventDefault();
      this.left += step[0];
      this.top += step[1];
    },
    // Unchecks "Show player" in the settings, where the user can check it again.
    close() {
      useConfigStore().$patch({ showPlayer: false });
      document.querySelector("main").focus();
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
        videoId: this.video.videoId,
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
      // Also on each repeat, when turning on would undo the silence.
      if (data === PLAYING && !this.playing) this.turnOn();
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
    video() {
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
  height: 245px;
  touch-action: none;
  user-select: none;

  :deep(iframe) {
    box-sizing: border-box;
    width: 100%;
    height: auto;
  }

  button {
    display: block;
    width: 44px;
    height: 44px;
    margin-left: auto;
    padding: 0;
    border: none;
    background: none;
    color: inherit;
    font-size: 24px;
    cursor: move;
    // Transparent but not hidden, so that the keyboard can reach them.
    opacity: 0;
  }

  button:last-child {
    cursor: ew-resize;
  }

  &:hover button,
  &:has(:focus-visible) button {
    opacity: 1;
  }

  @media (hover: none) {
    button {
      opacity: 1;
    }
  }
}

.hidden {
  width: 0px !important;
  height: 0px !important;
  display: none;
}
</style>
