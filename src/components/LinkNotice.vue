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
</template>

<script>
import { mapActions, mapState } from "pinia";
import Icon from "@/components/Icon.vue";
import { useLanguageStore } from "@/store/modules/language";
import { useLinkStore } from "@/store/modules/link";

export default {
  components: { Icon },
  emits: ["save"],
  computed: {
    ...mapState(useLanguageStore, ["texts"]),
    ...mapState(useLinkStore, ["active", "open", "problems"])
  },
  watch: {
    // The button that had the focus left with the notice.
    open(open) {
      if (!open) document.querySelector("main").focus();
    }
  },
  methods: { ...mapActions(useLinkStore, ["close"]) }
};
</script>

<style lang="scss" scoped>
.link-notice {
  p {
    margin: 0 0 var(--spacing-sm);
    font: var(--font-body);
  }

  button {
    width: var(--spacing-button-width);
    height: var(--spacing-control-height);
    margin: 0 var(--spacing-xs);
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

@media screen and (max-width: 600px) {
  .link-notice button {
    width: 120px;
  }
}
</style>
