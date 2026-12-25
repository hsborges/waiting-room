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
    margin: 0 0 10px;
    font:
      16px / 1.3 Avenir,
      Helvetica,
      Arial,
      sans-serif;
  }

  button {
    width: 150px;
    height: 44px;
    margin: 0 5px;
    border: none;
    border-radius: 8px;
    background-color: #cacbcc;
    color: #000000;
    font: 400 24px / 1 "Waiting Room Text", sans-serif;
    cursor: pointer;

    &:hover {
      background-color: #ffffff;
    }

    &:focus-visible {
      outline: 2px solid #ffffff;
      outline-offset: 2px;
    }
  }
}

@media screen and (max-width: 600px) {
  .link-notice button {
    width: 120px;
    font-size: 20px;
  }
}
</style>
