<template>
  <main class="not-found">
    <h1>{{ texts.pageNotFound }}</h1>
    <p>{{ texts.pageNotFoundHelp }}</p>
    <router-link to="/">{{ texts.backToHome }}</router-link>
  </main>
</template>

<script>
import { mapState } from "pinia";
import { useLanguageStore } from "@/store/modules/language";

export default { computed: mapState(useLanguageStore, ["texts"]) };
</script>

<style lang="scss" scoped>
.not-found {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-lg);
  padding: var(--spacing-lg);
  text-align: center;

  h1 {
    margin: 0;
    font: var(--font-headline);
  }

  p {
    margin: 0;
    font-size: 16px;
    line-height: 1.3;
  }

  a {
    width: var(--spacing-button-width);
    border-radius: var(--rounded-lg);
    background-color: var(--color-primary);
    color: var(--color-on-primary);
    font: 400 24px / 44px "Waiting Room Text", sans-serif;
    text-decoration: none;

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
  .not-found {
    a {
      font-size: 20px;
    }
  }
}
</style>
