<template>
  <dialog
    ref="dialog"
    class="unsaved"
    aria-labelledby="unsaved-text"
    @cancel.prevent="answer('')"
    @close="$emit('choose', '')"
  >
    <p id="unsaved-text">{{ texts.unsaved }}</p>
    <p v-if="active">{{ texts.linkInSettings }}</p>
    <button type="button" @click="answer('save')">
      {{ texts.save }}
    </button>
    <button type="button" class="secondary" @click="answer('discard')">
      {{ texts.discard }}
    </button>
    <!-- It has the focus first: a repeated Enter neither saves nor discards. -->
    <button type="button" class="secondary" autofocus @click="answer('')">
      {{ texts.keepEditing }}
    </button>
  </dialog>
</template>

<script lang="ts">
import { mapState } from "pinia";
import { useLanguageStore } from "@/store/modules/language";
import { useLinkStore } from "@/store/modules/link";

export default {
  // "save", "discard" or, also with Esc, an empty text.
  emits: ["choose"],
  computed: {
    ...mapState(useLanguageStore, ["texts"]),
    ...mapState(useLinkStore, ["active"])
  },
  mounted() {
    (this.$refs.dialog as HTMLDialogElement).showModal();
  },
  methods: {
    // At once: "close" arrives later, when another request may be open. It counts
    // only if the browser closes the dialog by itself.
    answer(choice: string) {
      (this.$refs.dialog as HTMLDialogElement).close();
      this.$emit("choose", choice);
    }
  }
};
</script>

<style lang="scss" scoped>
.unsaved {
  box-sizing: border-box;
  width: var(--spacing-tour-max-width);
  padding: var(--spacing-md);
  border: none;
  border-radius: var(--rounded-md);
  background: var(--color-surface);
  box-shadow: var(--shadow-tour);
  color: var(--color-on-surface-variant);
  font: var(--font-body);
  text-align: center;

  &::backdrop {
    background: var(--color-overlay);
  }

  p {
    margin: 0 0 var(--spacing-md);
  }

  button {
    display: block;
    width: 100%;
    height: var(--spacing-control-height);
    border: none;
    border-radius: var(--rounded-sm);
    background: var(--color-secondary);
    color: var(--color-on-secondary);
    font: var(--font-body-strong);
    cursor: pointer;

    & + button {
      margin-top: var(--spacing-sm);
    }

    &:hover {
      background: var(--color-secondary-hover);
    }

    &:focus-visible {
      outline: var(--spacing-stroke) solid var(--color-focus-on-surface);
      outline-offset: var(--spacing-stroke);
    }

    &.secondary {
      background: var(--color-secondary-container);
      color: var(--color-on-secondary-container);
      font: var(--font-body);

      &:hover {
        background: var(--color-secondary-container-hover);
      }
    }
  }
}
</style>
