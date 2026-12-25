<template>
  <footer class="love">
    <span>
      made with <Icon name="heart" />
      <span class="visually-hidden">love</span> by
      <a target="_blank" href="http://github.com/hsborges">hsborges</a>
    </span>
    <span class="separator">|</span>
    <a
      href="http://github.com/hsborges/waiting-room"
      target="_blank"
      rel="noopener noreferrer"
      :aria-label="`Source code on GitHub, v${version}`"
    >
      <Icon name="github" /> <span>v{{ version }}</span>
    </a>
    <template v-if="analytics">
      <span class="separator">|</span>
      <span>uses Google Analytics cookies</span>
    </template>
  </footer>
</template>

<script>
import Icon from "@/components/Icon.vue";
import { version } from "../../package.json";

export default {
  components: { Icon },
  data() {
    return { version, analytics: Boolean(import.meta.env.VITE_ANALYTICS) };
  }
};
</script>

<style lang="scss" scoped>
.love {
  width: 100%;
  text-align: center;
  padding: 5px 0;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;

  a {
    text-decoration: none;
    color: white;
    font-weight: bold;

    &.fa-github {
      font-size: 1.25em;
    }

    span {
      margin-left: 3px;
      font-size: 0.85em;
    }
  }

  .separator {
    margin: 0 0.75em;
  }
}
</style>
