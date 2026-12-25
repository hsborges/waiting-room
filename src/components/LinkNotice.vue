<template>
  <div v-if="open" class="link-notice" role="status">
    <p v-for="problem in problems" :key="problem">
      <Icon name="exclamation-circle" />
      {{ texts.linkProblems[problem] }}
    </p>
    <p v-if="active">
      {{ texts.linkOpened }}
    </p>
    <button v-if="active" type="button" @click="$emit('save')">
      {{ texts.save }}
    </button>
    <button type="button" @click="close">{{ texts.close }}</button>
  </div>
  <div v-if="uncopied" class="link-notice">
    <p role="alert">
      {{ texts.notCopied }} <span class="link">{{ uncopied }}</span>
    </p>
    <button type="button" @click="$emit('closeUncopied')">
      {{ texts.close }}
    </button>
  </div>
</template>

<script lang="ts">
import { mapActions, mapState } from "pinia";
import Icon from "@/components/Icon.vue";
import { useLanguageStore } from "@/store/modules/language";
import { useLinkStore } from "@/store/modules/link";

export default {
  components: { Icon },
  // The link that the browser did not let the page copy, or empty.
  props: { uncopied: { type: String, default: "" } },
  emits: ["save", "closeUncopied"],
  computed: {
    ...mapState(useLanguageStore, ["texts"]),
    ...mapState(useLinkStore, ["active", "open", "problems"])
  },
  watch: {
    // The button that had the focus left with the notice.
    open(open) {
      if (!open) document.querySelector("main")?.focus();
    }
  },
  methods: { ...mapActions(useLinkStore, ["close"]) }
};
</script>

<style lang="scss" scoped>
.link-notice {
  padding: var(--spacing-lg) var(--spacing-md) 0;

  p {
    margin: 0 0 var(--spacing-sm);
    font: var(--font-body);
  }

  // The screen does not let its texts be selected. One click selects it all.
  .link {
    overflow-wrap: anywhere;
    user-select: all;
  }

  button {
    width: var(--spacing-button-width);
    height: var(--spacing-control-height);
    margin: 0 var(--spacing-xs) var(--spacing-sm);
    border: none;
    border-radius: var(--rounded-lg);
    background-color: var(--color-primary);
    color: var(--color-on-primary);
    font: var(--font-label);
    cursor: pointer;

    &:hover {
      background-color: var(--color-primary-hover);
    }

    &:focus-visible {
      outline: var(--spacing-stroke) solid var(--color-focus);
      outline-offset: var(--spacing-stroke);
    }
  }
}
</style>
