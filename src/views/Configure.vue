<template>
  <main class="content">
    <Menu class="menu" show-volume show-home />
    <div class="header">
      <h1>{{ texts.options }}</h1>
      <span class="separator"></span>
    </div>
    <div class="options">
      <div class="selects">
        <div class="option">
          <label class="label" for="language">{{ texts.language }}</label>
          <div class="input">
            <select
              id="language"
              data-testid="language"
              :value="language"
              @change="setLanguage(($event.target as HTMLSelectElement).value)"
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
          <label class="label" for="theme">{{ texts.theme }}</label>
          <div class="input">
            <select id="theme" data-testid="theme" v-model="config.theme">
              <option v-for="id in THEMES" :key="id" :value="id">
                {{ texts.themeNames[id] }}
              </option>
            </select>
          </div>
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
            @input="config.title = ($event.target as HTMLInputElement).value"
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
            @input="config.subtitle = ($event.target as HTMLInputElement).value"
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
            :aria-describedby="songError ? 'song-error' : undefined"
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

<script lang="ts">
import { mapActions, mapState } from "pinia";
import Icon from "@/components/Icon.vue";
import Menu from "@/components/Menu.vue";
import SaveError from "@/components/SaveError.vue";
import { isKeyOf } from "@/guards";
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
import { THEMES } from "@/themes";
import { applyUpdate } from "@/updates";
import { parseYoutubeLink } from "@/youtube";

const isInvalid = (song: string | null) =>
  Boolean(song) && !parseYoutubeLink(song);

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
      MESSAGES,
      THEMES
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
    setLanguage(language: string) {
      if (!isKeyOf(MESSAGES, language)) return;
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
    confirm(result: "saved" | "restored") {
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
  width: 40%;
  margin: 0 auto;
  padding-top: 10vh;

  .header {
    text-align: center;

    h1 {
      margin: 0;
      font: var(--font-headline);
    }

    .separator {
      display: block;
      border-bottom: var(--spacing-stroke) solid;
      margin: var(--spacing-sm) 0 var(--spacing-lg);
    }
  }

  .options {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-md);

    // One below the other when there is no room for both.
    .selects {
      display: flex;
      flex-wrap: wrap;
      gap: inherit;

      .option {
        flex: 1 1 var(--spacing-button-width);
      }
    }

    .option {
      .label {
        display: block;
        margin-bottom: var(--spacing-xs);
        font: var(--font-label);
      }

      .input {
        display: flex;
        align-items: center;

        box-sizing: border-box;
        border-radius: var(--rounded-sm);
        height: var(--spacing-control-height);
        background-color: var(--color-surface);

        &:focus-within {
          outline: var(--spacing-stroke) solid var(--color-focus);
          outline-offset: var(--spacing-stroke);
        }

        input,
        select {
          box-sizing: border-box;
          flex-grow: 1;
          min-width: 0;
          height: 100%;
          padding: 0 var(--spacing-sm);
          background-color: transparent;
          color: var(--color-on-surface);
          border: none;
          // The ring goes around the whole field.
          outline: none;
          font: var(--font-body);
        }

        svg {
          flex-shrink: 0;
          margin-right: var(--spacing-sm);
          font-size: var(--spacing-icon);
          color: var(--color-on-surface-variant);
        }
      }

      .input.invalid {
        border: var(--spacing-stroke) solid var(--color-error);
      }

      .error {
        margin-top: var(--spacing-xs);
      }

      .checkbox {
        display: flex;
        align-items: center;
        float: right;
        min-height: var(--spacing-control-height);

        input {
          width: var(--spacing-icon);
          height: var(--spacing-icon);
          margin: 0 var(--spacing-xs) 0 0;
        }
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
  }

  .buttons {
    clear: both;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--spacing-lg);
    padding: var(--spacing-lg) 0;

    .button {
      display: flex;
      align-items: center;
      justify-content: center;
      width: var(--spacing-button-width);
      height: var(--spacing-control-height);
      padding: 0;
      border: none;
      border-radius: var(--rounded-lg);
      background-color: var(--color-primary);
      color: var(--color-on-primary);
      font: var(--font-label);
      cursor: pointer;

      svg {
        margin-left: var(--spacing-sm);
        font-size: var(--spacing-icon);
      }

      &:hover {
        background-color: var(--color-primary-hover);
      }

      &.disabled {
        background-color: var(--color-primary-disabled);
        cursor: not-allowed;
      }
    }
  }
}

@media screen and (max-width: 600px) {
  .content {
    width: 80%;

    .options .selects .option {
      flex-basis: 100%;
    }

    .buttons {
      gap: var(--spacing-sm);
    }
  }
}
</style>
