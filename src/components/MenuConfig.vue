<template>
  <router-link to="/config" aria-label="Options">
    <Icon name="cog" />
  </router-link>
</template>

<script>
import Icon from "@/components/Icon.vue";

export default {
  components: { Icon }
};
</script>

<style lang="scss" scoped></style>
