<template>
  <div class="menu">
    <Volume v-if="showVolume" />
    <Config v-if="showConfig" />
    <Home v-if="showHome" />
  </div>
</template>

<script>
import Config from "@/components/MenuConfig.vue";
import Home from "@/components/MenuHome.vue";
import Volume from "@/components/MenuVolume.vue";

export default {
  props: { showVolume: Boolean, showConfig: Boolean, showHome: Boolean },
  components: { Volume, Config, Home }
};
</script>

<style lang="scss" scoped>
.menu {
  display: flex;
  flex-direction: row;

  position: absolute;
  // Room for the focus ring, which the window would cut.
  right: 4px;
  top: 4px;

  > * {
    display: flex;
    align-items: center;
    font-size: 1.15em;
  }

  a {
    justify-content: center;
    width: var(--spacing-control-height);
    height: var(--spacing-control-height);
    text-decoration: none;
    color: inherit;
  }
}
</style>

<style lang="scss" scoped>
@media screen and (max-width: 600px) {
  .menu {
    font-size: 1.5em;
  }
}
</style>
