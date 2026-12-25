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
  gap: 25px;
  padding: 25px;
  text-align: center;

  h1 {
    margin: 0;
    font: 400 64px / 1 "Waiting Room Text", sans-serif;
  }

  p {
    margin: 0;
    font-size: 16px;
    line-height: 1.3;
  }

  a {
    width: 150px;
    border-radius: 8px;
    background-color: #cacbcc;
    color: #000000;
    font: 400 24px / 44px "Waiting Room Text", sans-serif;
    text-decoration: none;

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
  .not-found {
    h1 {
      font-size: 40px;
    }

    a {
      font-size: 20px;
    }
  }
}
</style>
