<template>
  <div class="save-error" role="alert">
    <Icon name="exclamation-circle" />
    {{ texts.notSaved }}
  </div>
</template>

<script lang="ts">
import { mapState } from "pinia";
import Icon from "@/components/Icon.vue";
import { useLanguageStore } from "@/store/modules/language";

export default {
  components: { Icon },
  computed: mapState(useLanguageStore, ["texts"])
};
</script>

<style lang="scss" scoped>
.save-error {
  font: var(--font-body);
}
</style>
