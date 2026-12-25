<template>
  <audio id="player" loop preload="none">
    <source src="/audio/jazz_blues.mp3" type="audio/mpeg" />
  </audio>
</template>

<script lang="ts">
import { mapState } from "pinia";
import { usePlayerStore } from "@/store/modules/player";

export default {
  mounted() {
    this.player.muted = this.muted;
    this.player.volume = this.volume;
  },
  methods: {
    play() {
      this.player.play();
    },
    stop() {
      this.player.pause();
      this.player.currentTime = 0;
    },
    mute() {
      this.player.muted = true;
    },
    unmute() {
      this.player.muted = false;
    }
  },
  computed: {
    player() {
      return document.getElementById("player") as HTMLAudioElement;
    },
    ...mapState(usePlayerStore, ["playing", "muted", "volume"])
  },
  watch: {
    playing(value) {
      if (value) this.play();
      else this.stop();
    },
    muted(value) {
      if (value) this.mute();
      else this.unmute();
    },
    volume(volume) {
      this.player.volume = volume;
    }
  }
};
</script>
