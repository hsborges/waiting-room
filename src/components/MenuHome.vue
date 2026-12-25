<template>
  <router-link to="/" :aria-label="texts.home">
    <Icon name="home" />
    <Tooltip :text="texts.home" />
  </router-link>
</template>

<script lang="ts">
import { mapState } from "pinia";
import Icon from "@/components/Icon.vue";
import Tooltip from "@/components/Tooltip.vue";
import { useLanguageStore } from "@/store/modules/language";

export default {
  components: { Icon, Tooltip },
  computed: mapState(useLanguageStore, ["texts"])
};
</script>
