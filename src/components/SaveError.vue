<template>
  <div class="save-error" role="alert">
    <Icon name="exclamation-circle" />
    Not saved. Your changes last only until you close or reload this page. Allow
    this site to store data or free up space, then try again.
  </div>
</template>

<script>
import Icon from "@/components/Icon.vue";

export default { components: { Icon } };
</script>

<style lang="scss" scoped>
.save-error {
  font:
    16px / 1.3 Avenir,
    Helvetica,
    Arial,
    sans-serif;
}
</style>
