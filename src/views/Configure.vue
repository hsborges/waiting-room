<template>
  <div class="content">
    <Menu class="menu" show-volume show-home />
    <div class="header">
      <span>Options</span>
      <span class="separator"></span>
    </div>
    <div class="options">
      <div class="option">
        <div class="label">Title</div>
        <div class="input">
          <input
            type="text"
            data-testid="title"
            v-model="config.title"
            :maxlength="MAX_TEXT_LENGTH"
          />
        </div>
      </div>
      <div class="option">
        <div class="label">Subtitle</div>
        <div class="input">
          <input
            type="text"
            data-testid="subtitle"
            v-model="config.subtitle"
            :maxlength="MAX_TEXT_LENGTH"
          />
        </div>
      </div>
      <div class="option">
        <div class="label">Song</div>
        <div class="input" :class="{ invalid: songError }">
          <input
            type="url"
            data-testid="song"
            v-model="config.song"
            :aria-invalid="songError"
            :aria-describedby="songError ? 'song-error' : null"
            @input="songError = false"
          />
          <i class="fab fa-youtube"></i>
        </div>
        <div v-if="songError" id="song-error" class="error" role="alert">
          <i class="fas fa-exclamation-circle" aria-hidden="true"></i>
          Invalid link. Paste a YouTube video URL.
        </div>
        <div class="checkbox">
          <input type="checkbox" v-model="config.showPlayer" /> Show player
        </div>
      </div>
    </div>
    <SaveError v-if="saveFailed" class="save-error" />
    <div class="buttons">
      <div
        class="button"
        :class="{ disabled: saved || restored }"
        @click="restore"
      >
        Defaults
        <i
          class="fas"
          :class="{ 'fa-undo': !restored, 'fa-check': restored }"
        ></i>
      </div>
      <div
        class="button"
        :class="{ disabled: saved || restored }"
        @click="save"
      >
        {{ saved ? "Saved" : "Save" }}
        <i class="fas" :class="{ 'fa-save': !saved, 'fa-check': saved }"></i>
      </div>
    </div>
  </div>
</template>

<script>
import { mapActions, mapState } from "pinia";
import Menu from "@/components/Menu.vue";
import SaveError from "@/components/SaveError.vue";
import { configSaved } from "@/store";
import { useConfigStore } from "@/store/modules/config";
import { usePlayerStore } from "@/store/modules/player";
import { MAX_TEXT_LENGTH } from "@/text";
import { parseYoutubeLink } from "@/youtube";

const isInvalid = song => Boolean(song) && !parseYoutubeLink(song);

export default {
  components: { Menu, SaveError },
  data() {
    return {
      config: { ...useConfigStore().$state },
      // From the start when an earlier version saved an invalid link.
      songError: isInvalid(useConfigStore().song),
      // From the start when the start screen could not save an edit.
      saveFailed: !configSaved,
      saved: false,
      restored: false,
      MAX_TEXT_LENGTH
    };
  },
  computed: {
    ...mapState(useConfigStore, ["title", "subtitle", "song", "showPlayer"])
  },
  methods: {
    ...mapActions(usePlayerStore, ["turnOff"]),
    save() {
      this.songError = isInvalid(this.config.song);
      if (this.songError) return;
      if (this.config.song !== this.song) this.turnOff();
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
    confirm(result) {
      this.saveFailed = !configSaved;
      this[result] = configSaved;
      setTimeout(() => (this[result] = false), 2000);
    }
  }
};
</script>

<style lang="scss" scoped>
.content {
  font-family: "Iceland", cursive;
  padding-top: 10vh;
  padding-left: 30%;
  width: 40%;

  .header {
    display: flex;
    flex-direction: column;
    align-items: center;

    font-size: 4em;
    text-align: center;

    .separator {
      border-bottom: 2px solid;
      margin: 10px 0 0.5em 0;
      width: 100%;
    }
  }

  .options {
    .option {
      .label {
        font-size: 1.5em;
      }

      .input {
        display: flex;
        align-items: center;

        width: 100%;
        border-radius: 3px;
        height: 25px;
        background-color: white;

        input {
          padding-left: 2%;
          flex-grow: 1;
          height: 22px;
          background-color: transparent;
          border: none;
          outline: none;
          font-size: 1em;
        }

        .fas,
        .fab {
          justify-self: flex-end;
          font-size: 0.85em;
          margin: 0 10px;
          color: black;
          opacity: 0.75;
        }
      }

      .input.invalid {
        box-sizing: border-box;
        border: 2px solid #cc0033;
      }

      .error {
        margin-top: 5px;
        font:
          16px / 1.3 Avenir,
          Helvetica,
          Arial,
          sans-serif;
      }

      .checkbox {
        display: flex;
        align-items: center;
        float: right;
        font-size: 1.1em;
        margin-top: 5px;
      }

      &:not(:last-child) {
        margin-bottom: 25px;
      }
    }
  }

  .save-error {
    clear: both;
    padding-top: 25px;
  }

  .buttons {
    display: flex;
    justify-content: center;
    margin-top: 75px;

    .button {
      display: flex;
      align-items: center;
      font-size: 1.5em;
      font-weight: bold;
      justify-content: center;
      height: 40px;
      width: 150px;
      background-color: white;
      color: black;
      opacity: 0.75;
      border-radius: 7.5px;
      cursor: pointer;

      i {
        margin-left: 10px;
        font-size: 0.9em;
      }

      &.disabled {
        cursor: not-allowed;
      }
    }

    .button:not(:last-child) {
      margin-right: 25px;
    }
  }
}

@media screen and (max-width: 600px) {
  .content {
    padding-left: 10%;
    width: 80%;

    .options .option .input .fab {
      font-size: 1.5em;
    }
  }
}
</style>
