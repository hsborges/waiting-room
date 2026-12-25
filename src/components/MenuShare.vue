<template>
  <div>
    <button
      type="button"
      :aria-label="texts.share"
      data-testid="share"
      @click="share"
    >
      <Icon name="share-alt" />
      <Tooltip :text="texts.share" />
    </button>
    <p role="status">{{ copied ? texts.linkCopied : "" }}</p>
  </div>
</template>

<script lang="ts">
import { mapState } from "pinia";
import Icon from "@/components/Icon.vue";
import Tooltip from "@/components/Tooltip.vue";
import { copy, roomLink, shareWithSystem } from "@/share";
import { useConfigStore } from "@/store/modules/config";
import { useLanguageStore } from "@/store/modules/language";

export default {
  components: { Icon, Tooltip },
  // With the link that the browser did not let the page copy, or empty.
  emits: ["uncopied"],
  data() {
    return { copied: false };
  },
  computed: mapState(useLanguageStore, ["texts"]),
  methods: {
    async share() {
      const link = roomLink(useConfigStore());
      this.$emit("uncopied", "");
      if (await shareWithSystem(link)) return;
      this.copied = await copy(link);
      if (this.copied) setTimeout(() => (this.copied = false), 2000);
      else this.$emit("uncopied", link);
    }
  }
};
</script>

<style lang="scss" scoped>
button {
  width: var(--spacing-control-height);
  height: var(--spacing-control-height);
  padding: 0;
  border: none;
  background: none;
  color: inherit;
  font-size: inherit;
  cursor: pointer;
}

// To the left of the whole menu, which does not move.
p {
  position: absolute;
  top: 0;
  right: 100%;
  margin: 0;
  font: var(--font-body);
  line-height: var(--spacing-control-height);
  white-space: nowrap;
}
</style>
