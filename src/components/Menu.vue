<template>
  <div class="menu">
    <Volume v-if="showVolume" />
    <Share v-if="showShare" @uncopied="$emit('uncopied', $event)" />
    <Fullscreen v-if="showFullscreen" />
    <Config v-if="showConfig" />
    <Home v-if="showHome" />
  </div>
</template>

<script lang="ts">
import Config from "@/components/MenuConfig.vue";
import Fullscreen from "@/components/MenuFullscreen.vue";
import Home from "@/components/MenuHome.vue";
import Share from "@/components/MenuShare.vue";
import Volume from "@/components/MenuVolume.vue";

export default {
  props: {
    showVolume: Boolean,
    showShare: Boolean,
    showFullscreen: Boolean,
    showConfig: Boolean,
    showHome: Boolean
  },
  components: { Volume, Share, Fullscreen, Config, Home },
  emits: ["uncopied"]
};
</script>

<style lang="scss" scoped>
.menu {
  display: flex;
  flex-direction: row;

  position: absolute;
  // Room for the focus ring, which the window would cut.
  right: var(--spacing-xs);
  top: var(--spacing-xs);

  > * {
    display: flex;
    align-items: center;
    font-size: var(--spacing-icon);
  }

  a,
  button {
    justify-content: center;
    width: var(--spacing-control-height);
    height: var(--spacing-control-height);
    padding: 0;
    border: none;
    background: none;
    text-decoration: none;
    color: inherit;
    cursor: pointer;
  }

  // To the left, where there is room: the volume is at the right of the sound.
  :deep(.tooltip) {
    right: 0;
    left: auto;
  }
}
</style>
