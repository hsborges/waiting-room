<template>
  <router-link to="/" :aria-label="texts.home">
    <Icon name="home" />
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
