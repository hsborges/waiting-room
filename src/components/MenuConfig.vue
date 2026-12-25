<template>
  <router-link to="/config" :aria-label="texts.options">
    <Icon name="cog" />
  </router-link>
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

<style lang="scss" scoped></style>
