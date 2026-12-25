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
            ref="song"
            data-testid="song"
            v-model="config.song"
            :aria-invalid="songError"
            :aria-describedby="songError ? 'song-error song-help' : 'song-help'"
            @input="songError = false"
          />
          <Icon name="youtube" />
        </div>
        <div v-if="songError" id="song-error" class="error" role="alert">
          <Icon name="exclamation-circle" />
          {{ texts.songError }}
        </div>
        <div class="notes">
          <span id="song-help" class="help">{{ texts.songHelp }}</span>
          <label v-if="hasPlayer(config.song)" class="checkbox">
            <input type="checkbox" v-model="config.showPlayer" />
            {{ texts.showPlayer }}
          </label>
        </div>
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
        class="button secondary"
        @click="undoable ? undo() : restore()"
      >
        {{ undoable ? texts.undo : texts.defaults }}
        <Icon v-if="undoable" name="undo" />
      </button>
      <button
        type="button"
        class="button"
        :class="{ disabled: saved }"
        @click="save"
      >
        {{ saved ? texts.saved : texts.save }}
        <Icon :name="saved ? 'check' : 'save'" />
      </button>
      <button type="button" class="button" @click="copyLink">
        {{ copied ? texts.copied : texts.copyLink }}
        <Icon :name="copied ? 'check' : 'link'" />
      </button>
      <button v-if="updateReady" type="button" class="button" @click="update">
        {{ texts.update }}
      </button>
    </div>
    <p class="visually-hidden" role="status">
      {{
        saved
          ? texts.settingsSaved
          : restored
            ? texts.defaultsRestored
            : undone
              ? texts.defaultsUndone
              : copied
                ? texts.linkCopied
                : ""
      }}
    </p>
    <UnsavedDialog v-if="leave" @choose="choose" />
  </main>
</template>

<script lang="ts">
import { mapActions, mapState } from "pinia";
import Icon from "@/components/Icon.vue";
import Menu from "@/components/Menu.vue";
import SaveError from "@/components/SaveError.vue";
import UnsavedDialog from "@/components/UnsavedDialog.vue";
import { isKeyOf } from "@/guards";
import { MESSAGES } from "@/messages";
import { copy, roomLink } from "@/share";
import { configSaved } from "@/store";
import { type ConfigState, useConfigStore } from "@/store/modules/config";
import { useLanguageStore } from "@/store/modules/language";
import { useLinkStore } from "@/store/modules/link";
import { usePlayerStore } from "@/store/modules/player";
import { useThemeStore } from "@/store/modules/theme";
import { useUpdateStore } from "@/store/modules/update";
import { filledTitle, MAX_TEXT_LENGTH } from "@/text";
import { THEMES } from "@/themes";
import { applyUpdate } from "@/updates";
import { parseYoutubeLink } from "@/youtube";

const isInvalid = (song: string | null) =>
  Boolean(song) && !parseYoutubeLink(song);

// "Show player" has an effect, and appears, only with a link.
const hasPlayer = (song: string | null) => Boolean(parseYoutubeLink(song));

// The browser asks with its own text before it closes or reloads the page.
const askToStay = (event: BeforeUnloadEvent) => event.preventDefault();

export default {
  components: { Icon, Menu, SaveError, UnsavedDialog },
  data() {
    return {
      config: { ...useConfigStore().$state },
      // From the start when an earlier version saved an invalid link.
      songError: isInvalid(useConfigStore().song),
      // From the start when the start screen could not save an edit.
      saveFailed: !configSaved,
      saved: false,
      restored: false,
      undone: false,
      // What the defaults replaced: the settings of the room and of the fields.
      erased: null as { room: ConfigState; fields: ConfigState } | null,
      confirmTimeout: undefined as number | undefined,
      copied: false,
      // The link that the browser did not let the page copy.
      uncopied: "",
      // Answers whether to leave, while the dialog asks about the changes.
      leave: null as ((leaves: boolean) => void) | null,
      MAX_TEXT_LENGTH,
      MESSAGES,
      THEMES
    };
  },
  computed: {
    ...mapState(useConfigStore, ["song"]),
    ...mapState(useLanguageStore, ["language", "texts"]),
    ...mapState(useLinkStore, ["active"]),
    ...mapState(useUpdateStore, { updateReady: "ready" }),
    // Compares what the fields show: typing and undoing is not a change.
    changed() {
      const shown = (config: ConfigState) =>
        JSON.stringify({
          ...config,
          title: filledTitle(config.title) ?? this.texts.defaultTitle,
          subtitle: config.subtitle ?? this.texts.defaultSubtitle,
          song: config.song ?? "",
          showPlayer: hasPlayer(config.song) && config.showPlayer
        });
      return shown(this.config) !== shown(useConfigStore().$state);
    },
    // Not after a change, which it would erase.
    undoable() {
      return Boolean(this.erased) && !this.changed;
    }
  },
  watch: {
    "config.theme"(preview) {
      useThemeStore().$patch({ preview });
    },
    // Only while needed: it may keep the page out of the back/forward cache.
    changed(changed) {
      if (changed) window.addEventListener("beforeunload", askToStay);
      else window.removeEventListener("beforeunload", askToStay);
    }
  },
  beforeUnmount() {
    useThemeStore().$patch({ preview: null });
    window.removeEventListener("beforeunload", askToStay);
  },
  methods: {
    ...mapActions(usePlayerStore, ["turnOff"]),
    hasPlayer,
    canLeave() {
      if (!this.changed) return true;
      // The back button works with the dialog open: the last request counts.
      this.leave?.(false);
      return new Promise<boolean>(resolve => {
        this.leave = resolve;
      });
    },
    choose(choice: string) {
      const { leave } = this;
      this.leave = null;
      if (choice === "save") this.save();
      if (choice === "discard") this.config = { ...useConfigStore().$state };
      // Stays also to say that the browser did not store the changes.
      leave?.(!this.changed && (choice === "discard" || configSaved));
      if (choice === "save" && this.songError)
        (this.$refs.song as HTMLInputElement).focus();
    },
    // It reloads the page.
    async update() {
      if (await this.canLeave()) applyUpdate();
    },
    setLanguage(language: string) {
      if (!isKeyOf(MESSAGES, language)) return;
      useLanguageStore().$patch({ language });
      this.saveFailed = !configSaved;
    },
    save() {
      this.songError = isInvalid(this.config.song);
      if (this.songError) return;
      if (this.config.song !== this.song) this.turnOff();
      this.config.title = filledTitle(this.config.title);
      useLinkStore().accept();
      useConfigStore().$patch(this.config);
      this.erased = null;
      this.confirm("saved");
    },
    restore() {
      const config = useConfigStore();
      this.erased = { room: { ...config.$state }, fields: this.config };
      this.turnOff();
      config.$reset();
      this.config = { ...config.$state };
      this.songError = false;
      this.confirm("restored");
    },
    undo() {
      if (!this.erased) return;
      const { room, fields } = this.erased;
      if (room.song !== this.song) this.turnOff();
      useConfigStore().$patch(room);
      this.config = fields;
      this.songError = isInvalid(fields.song);
      this.erased = null;
      this.confirm("undone");
    },
    async copyLink() {
      this.songError = isInvalid(this.config.song);
      if (this.songError) return;
      const link = roomLink(this.config);
      this.uncopied = "";
      this.copied = await copy(link);
      if (this.copied) setTimeout(() => (this.copied = false), 2000);
      else this.uncopied = link;
    },
    confirm(result: "saved" | "restored" | "undone") {
      this.saveFailed = !configSaved;
      this.saved = false;
      this.restored = false;
      this.undone = false;
      this[result] = configSaved;
      // The one of an earlier result would hide this one too soon.
      clearTimeout(this.confirmTimeout);
      this.confirmTimeout = setTimeout(() => (this[result] = false), 2000);
    }
  },
  // After the methods, or their types are missing here.
  beforeRouteLeave() {
    return this.canLeave();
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

      // As tall as the checkbox also without it, so that the buttons do not move.
      .notes {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: flex-end;
        column-gap: var(--spacing-md);
        min-height: var(--spacing-control-height);
        padding-top: var(--spacing-xs);
      }

      // It has no checkbox, and the buttons have to fit in 1280x720.
      .error + .notes {
        min-height: 0;
      }

      .help {
        flex: 1 1 calc(1.5 * var(--spacing-button-width));
      }

      .checkbox {
        display: flex;
        align-items: center;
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
    padding-top: var(--spacing-lg);
  }

  .message {
    margin: 0;
    padding-top: var(--spacing-lg);
    overflow-wrap: anywhere;
  }

  .buttons {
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

      &.secondary {
        border: var(--spacing-stroke) solid;
        background-color: transparent;
        color: var(--color-on-background);

        &:hover {
          background-color: var(--color-secondary);
          color: var(--color-on-secondary);
        }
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
