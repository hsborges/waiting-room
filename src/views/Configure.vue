<template>
  <main class="content">
    <Menu class="menu" show-volume show-home />
    <div class="header">
      <h1>{{ texts.options }}</h1>
      <span class="separator"></span>
    </div>
    <div class="options">
      <div class="option">
        <label class="label" for="language">{{ texts.language }}</label>
        <div class="input">
          <select
            id="language"
            data-testid="language"
            :value="language"
            @change="setLanguage($event.target.value)"
          >
            <option
              v-for="({ languageName }, code) in MESSAGES"
              :key="code"
              :value="code"
              :lang="code"
            >
              {{ languageName }}
            </option>
          </select>
        </div>
      </div>
      <div class="option">
        <label class="label" for="title">{{ texts.title }}</label>
        <div class="input">
          <input
            type="text"
            id="title"
            data-testid="title"
            :value="config.title ?? texts.defaultTitle"
            :maxlength="MAX_TEXT_LENGTH"
            @input="config.title = $event.target.value"
          />
        </div>
      </div>
      <div class="option">
        <label class="label" for="subtitle">{{ texts.subtitle }}</label>
        <div class="input">
          <input
            type="text"
            id="subtitle"
            data-testid="subtitle"
            :value="config.subtitle ?? texts.defaultSubtitle"
            :maxlength="MAX_TEXT_LENGTH"
            @input="config.subtitle = $event.target.value"
          />
        </div>
      </div>
      <div class="option">
        <label class="label" for="song">{{ texts.song }}</label>
        <div class="input" :class="{ invalid: songError }">
          <input
            type="url"
            id="song"
            data-testid="song"
            v-model="config.song"
            :aria-invalid="songError"
            :aria-describedby="songError ? 'song-error' : null"
            @input="songError = false"
          />
          <Icon name="youtube" />
        </div>
        <div v-if="songError" id="song-error" class="error" role="alert">
          <Icon name="exclamation-circle" />
          {{ texts.songError }}
        </div>
        <label class="checkbox">
          <input type="checkbox" v-model="config.showPlayer" />
          {{ texts.showPlayer }}
        </label>
      </div>
    </div>
    <SaveError v-if="saveFailed" />
    <p v-if="active" class="message">
      {{ texts.linkInSettings }}
    </p>
    <p v-if="uncopied" class="message" role="alert">
      {{ texts.notCopied }} {{ uncopied }}
    </p>
    <p v-if="updateReady" class="message" role="status">
      {{ texts.updateReady }}
    </p>
    <div class="buttons">
      <button
        type="button"
        class="button"
        :class="{ disabled: saved || restored }"
        @click="restore"
      >
        {{ texts.defaults }}
        <Icon :name="restored ? 'check' : 'undo'" />
      </button>
      <button
        type="button"
        class="button"
        :class="{ disabled: saved || restored }"
        @click="save"
      >
        {{ saved ? texts.saved : texts.save }}
        <Icon :name="saved ? 'check' : 'save'" />
      </button>
      <button type="button" class="button" @click="copyLink">
        {{ copied ? texts.copied : texts.copyLink }}
        <Icon :name="copied ? 'check' : 'link'" />
      </button>
      <button
        v-if="updateReady"
        type="button"
        class="button"
        @click="applyUpdate"
      >
        {{ texts.update }}
      </button>
    </div>
    <p class="visually-hidden" role="status">
      {{
        saved
          ? texts.settingsSaved
          : restored
            ? texts.defaultsRestored
            : copied
              ? texts.linkCopied
              : ""
      }}
    </p>
  </main>
</template>

<script>
import { mapActions, mapState } from "pinia";
import Icon from "@/components/Icon.vue";
import Menu from "@/components/Menu.vue";
import SaveError from "@/components/SaveError.vue";
import { buildLink } from "@/link";
import { MESSAGES } from "@/messages";
import { configSaved } from "@/store";
import { useConfigStore } from "@/store/modules/config";
import { useLanguageStore } from "@/store/modules/language";
import { useLinkStore } from "@/store/modules/link";
import { usePlayerStore } from "@/store/modules/player";
import { useTimerStore } from "@/store/modules/timer";
import { useUpdateStore } from "@/store/modules/update";
import { MAX_TEXT_LENGTH } from "@/text";
import { applyUpdate } from "@/updates";
import { parseYoutubeLink } from "@/youtube";

const isInvalid = song => Boolean(song) && !parseYoutubeLink(song);

export default {
  components: { Icon, Menu, SaveError },
  data() {
    return {
      config: { ...useConfigStore().$state },
      // From the start when an earlier version saved an invalid link.
      songError: isInvalid(useConfigStore().song),
      // From the start when the start screen could not save an edit.
      saveFailed: !configSaved,
      saved: false,
      restored: false,
      copied: false,
      // The link that the browser did not let the page copy.
      uncopied: "",
      MAX_TEXT_LENGTH,
      MESSAGES
    };
  },
  computed: {
    ...mapState(useConfigStore, ["song"]),
    ...mapState(useLanguageStore, ["language", "texts"]),
    ...mapState(useLinkStore, ["active"]),
    ...mapState(useUpdateStore, { updateReady: "ready" })
  },
  methods: {
    ...mapActions(usePlayerStore, ["turnOff"]),
    applyUpdate,
    setLanguage(language) {
      useLanguageStore().$patch({ language });
      this.saveFailed = !configSaved;
    },
    save() {
      this.songError = isInvalid(this.config.song);
      if (this.songError) return;
      if (this.config.song !== this.song) this.turnOff();
      useLinkStore().accept();
      useConfigStore().$patch(this.config);
      this.confirm("saved");
    },
    restore() {
      const config = useConfigStore();
      this.turnOff();
      config.$reset();
      this.config = { ...config.$state };
      this.songError = false;
      this.confirm("restored");
    },
    async copyLink() {
      this.songError = isInvalid(this.config.song);
      if (this.songError) return;
      const home = new URL(import.meta.env.BASE_URL, location.origin);
      const room = {
        ...this.config,
        title: this.config.title ?? this.texts.defaultTitle,
        subtitle: this.config.subtitle ?? this.texts.defaultSubtitle
      };
      const link = buildLink(home, room, useTimerStore().endsAt);
      this.uncopied = "";
      try {
        await navigator.clipboard.writeText(link);
        this.copied = true;
        setTimeout(() => (this.copied = false), 2000);
      } catch {
        this.uncopied = link;
      }
    },
    confirm(result) {
      this.saveFailed = !configSaved;
      this.saved = false;
      this.restored = false;
      this[result] = configSaved;
      setTimeout(() => (this[result] = false), 2000);
    }
  }
};
</script>

<style lang="scss" scoped>
.content {
  font-family: "Waiting Room Text", sans-serif;
  padding-top: 10vh;
  padding-left: 30%;
  width: 40%;

  .header {
    display: flex;
    flex-direction: column;
    align-items: center;

    font-size: 4em;
    text-align: center;

    h1 {
      margin: 0;
      font: inherit;
    }

    .separator {
      border-bottom: var(--spacing-stroke) solid;
      margin: var(--spacing-sm) 0 0.5em 0;
      width: 100%;
    }
  }

  .options {
    .option {
      .label {
        display: block;
        font-size: 1.5em;
      }

      .input {
        display: flex;
        align-items: center;

        width: 100%;
        border-radius: var(--rounded-sm);
        height: var(--spacing-lg);
        background-color: var(--color-surface);

        &:focus-within {
          outline: var(--spacing-stroke) solid var(--color-focus);
          outline-offset: var(--spacing-stroke);
        }

        input,
        select {
          padding-left: 2%;
          flex-grow: 1;
          height: 22px;
          background-color: transparent;
          border: none;
          outline: none;
          font-size: 1em;
        }

        svg {
          justify-self: flex-end;
          font-size: 0.85em;
          margin: 0 var(--spacing-sm);
          color: var(--color-on-surface);
          opacity: 0.75;
        }
      }

      .input.invalid {
        box-sizing: border-box;
        border: var(--spacing-stroke) solid var(--color-error);
      }

      .error {
        margin-top: var(--spacing-xs);
        font: var(--font-body);
      }

      .checkbox {
        display: flex;
        align-items: center;
        float: right;
        font-size: 1.1em;
        margin-top: var(--spacing-xs);

        input {
          width: var(--spacing-icon);
          height: var(--spacing-icon);
          margin: 0 var(--spacing-xs) 0 0;
        }
      }

      &:not(:last-child) {
        margin-bottom: var(--spacing-lg);
      }
    }
  }

  .save-error {
    clear: both;
    padding-top: var(--spacing-lg);
  }

  .message {
    clear: both;
    margin: 0;
    padding-top: var(--spacing-lg);
    overflow-wrap: anywhere;
    font: var(--font-body);
  }

  .buttons {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--spacing-lg);
    margin-top: var(--spacing-2xl);

    .button {
      display: flex;
      align-items: center;
      padding: 0;
      border: none;
      font: bold 1.5em "Waiting Room Text", sans-serif;
      justify-content: center;
      height: 40px;
      width: var(--spacing-button-width);
      background-color: white;
      color: black;
      opacity: 0.75;
      border-radius: 7.5px;
      cursor: pointer;

      svg {
        margin-left: var(--spacing-sm);
        font-size: 0.9em;
      }

      &.disabled {
        cursor: not-allowed;
      }
    }
  }
}

@media screen and (max-width: 600px) {
  .content {
    padding-left: 10%;
    width: 80%;

    .options .option .input svg {
      font-size: 1.5em;
    }

    .buttons {
      gap: var(--spacing-sm);
      margin-top: var(--spacing-lg);

      .button {
        width: 120px;
      }
    }
  }
}
</style>
