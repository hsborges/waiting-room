<template>
  <!-- biome-ignore lint/a11y/useSemanticElements: an input does not wrap a long text -->
  <span
    class="editable"
    role="textbox"
    tabindex="0"
    contenteditable="plaintext-only"
    spellcheck="false"
    :aria-label="label"
    v-text="value"
    @keydown.enter="finish"
    @keydown.esc="cancel"
    @blur="save"
  ></span>
</template>

<script>
import { cleanText } from "@/text";

export default {
  props: {
    label: { type: String, required: true },
    value: { type: String, required: true }
  },
  emits: ["save"],
  methods: {
    finish(event) {
      // This Enter only confirms the word of an input method.
      if (event.isComposing) return;
      event.preventDefault();
      event.target.blur();
    },
    cancel(event) {
      if (event.isComposing) return;
      event.target.textContent = this.value;
      event.target.blur();
    },
    save({ target }) {
      if (target.textContent === this.value) return;
      // biome-ignore lint/performance/useDomNodeTextContent: it joins the words of pasted lines
      const text = cleanText(target.innerText);
      // An empty text could not be clicked again: the previous one returns.
      target.textContent = text || this.value;
      if (text) this.$emit("save", text);
    }
  }
};
</script>

<style lang="scss" scoped>
.editable:focus-visible {
  outline: var(--spacing-stroke) solid var(--color-focus);
  outline-offset: var(--spacing-stroke);
}

// Keeps a text left empty in the settings clickable.
.editable:empty {
  display: inline-block;
  min-width: 1em;
  min-height: 1em;
}
</style>
