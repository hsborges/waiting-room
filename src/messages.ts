// Every text of the interface. The keys are the same in all languages, or the
// type check fails. The metadata of the HTML stays in English.
// The imports are relative because the E2E tests do not know "@/".

import { isKeyOf } from "./guards.ts";
import { PAGES, SITE_NAME } from "./metadata.mts";
import { MAX_TEXT_LENGTH } from "./text.ts";
import { MAX_HOURS } from "./time.ts";

const LANGUAGES = {
  en: {
    languageName: "English",
    // Of the tab. The keys are the names of the routes.
    pageTitles: {
      Home: PAGES.Home.title,
      Config: PAGES.Config.title,
      NotFound: PAGES.NotFound.title
    },
    // Of the room, until the user changes them.
    defaultTitle: "Meeting",
    defaultSubtitle: "Starting soon",

    home: "Home",
    sound: "Sound",
    volume: "Volume",
    share: "Share",
    fullscreen: "Full screen",

    options: "Options",
    language: "Language",
    title: "Title",
    subtitle: "Subtitle",
    theme: "Theme",
    // The keys are the themes of src/themes.ts.
    themeNames: {
      weave: "Weave",
      ocean: "Ocean",
      forest: "Forest",
      black: "Black"
    },
    song: "Song",
    songHelp:
      "Empty plays the app's song. Accepts a YouTube video or playlist.",
    songError: "Invalid link. Paste a YouTube video or playlist URL.",
    showPlayer: "Show player",
    defaults: "Defaults",
    defaultsRestored:
      "Defaults restored. Undo brings back the previous options.",
    undo: "Undo",
    defaultsUndone: "Previous options are back.",
    save: "Save",
    saved: "Saved",
    settingsSaved: "Settings saved.",
    unsaved: "You have unsaved changes. Save them before leaving?",
    discard: "Discard",
    keepEditing: "Keep editing",
    copyLink: "Copy link",
    copied: "Copied",
    linkCopied: "Link copied.",
    notCopied: "Could not copy. Select and copy this link:",
    notSaved:
      "Not saved. Your changes last only until you close or reload this page. Allow this site to store data or free up space, then try again.",
    updateReady:
      "A new version is ready. Updating reloads this page: the countdown continues, but the sound stops.",
    update: "Update",

    linkInSettings:
      "This room came from a link. Save replaces your saved settings with it.",
    linkOpened:
      "This room came from a link. Save it to replace your saved settings, which have not changed.",
    // The keys are the problems of parseLink.
    linkProblems: {
      titleTooLong: `Title ignored: it has more than ${MAX_TEXT_LENGTH} characters.`,
      subtitleTooLong: `Subtitle ignored: it has more than ${MAX_TEXT_LENGTH} characters.`,
      songInvalid: "Song ignored: it is not a YouTube video or playlist.",
      startInvalid:
        "Start time ignored: it needs a date, a time and a time zone.",
      startPassed: "The start time of this link has already passed.",
      startTooFar: `Start time ignored: it is more than ${MAX_HOURS} hours away. Open the link again closer to it.`
    },

    countDownBy: "Count down by",
    duration: "Duration",
    startTime: "Start time",
    hours: "Hours",
    minutes: "Minutes",
    seconds: "Seconds",
    // After a number, on a button that starts the timer.
    minutesUnit: "min",
    timerTooLong: `Time too long. The limit is ${MAX_HOURS} hours.`,
    startsAt: "Starts at",
    startsTomorrow:
      "This time has already passed today. The timer will count down to tomorrow.",
    confirmTimer: "Confirm timer",
    setTimer: "Set timer",
    pauseTimer: "Pause timer",
    resumeTimer: "Resume timer",
    timerStarted: "Timer started",
    timerCleared: "Timer cleared",
    startingNow: "Starting now",

    youtubeUnavailable:
      "YouTube is not available. Check your internet connection.",
    movePlayer: "Move player with the arrow keys",
    resizePlayer: "Resize player with the left and right arrow keys",

    tour: "Tour",
    tourMessage:
      "Welcome! Meeting Waiting Room is a simple app for you to share your screen until the meeting starts.\n\nYou can change this text by clicking on it \\o/",
    tourTimer: "Here you set the timer, by duration or by start time.",
    tourMenu:
      "Finally, turn the sound on or off and change the room options, including the song. Enjoy!",
    skip: "Skip",
    previous: "Previous",
    next: "Next",
    close: "Close",

    pageNotFound: "Page not found",
    pageNotFoundHelp: "Check the address or go back to the home screen.",
    backToHome: "Back to home",

    // Before a heart and before the author.
    madeWith: "made with",
    love: "love",
    by: "by",
    sourceCode: "Source code on GitHub",
    analyticsCookies: "uses Google Analytics cookies"
  },

  pt: {
    languageName: "Português",
    pageTitles: {
      Home: `${SITE_NAME}: contagem regressiva e música para reuniões online`,
      Config: `Opções - ${SITE_NAME}`,
      NotFound: `Página não encontrada - ${SITE_NAME}`
    },
    defaultTitle: "Reunião",
    defaultSubtitle: "Começa em breve",

    home: "Início",
    sound: "Som",
    volume: "Volume",
    share: "Compartilhar",
    fullscreen: "Tela cheia",

    options: "Opções",
    language: "Idioma",
    title: "Título",
    subtitle: "Subtítulo",
    theme: "Tema",
    themeNames: {
      weave: "Trama",
      ocean: "Oceano",
      forest: "Floresta",
      black: "Preto"
    },
    song: "Música",
    songHelp:
      "Vazio toca a música do app. Aceita vídeo ou playlist do YouTube.",
    songError:
      "Link inválido. Cole o endereço de um vídeo ou playlist do YouTube.",
    showPlayer: "Mostrar player",
    defaults: "Padrões",
    defaultsRestored:
      "Padrões restaurados. Desfazer traz de volta as opções anteriores.",
    undo: "Desfazer",
    defaultsUndone: "As opções anteriores voltaram.",
    save: "Salvar",
    saved: "Salvo",
    settingsSaved: "Configurações salvas.",
    unsaved: "Há mudanças não salvas. Salvar antes de sair?",
    discard: "Descartar",
    keepEditing: "Continuar editando",
    copyLink: "Copiar link",
    copied: "Copiado",
    linkCopied: "Link copiado.",
    notCopied: "Não foi possível copiar. Selecione e copie este link:",
    notSaved:
      "Não foi salvo. As mudanças duram só até você fechar ou recarregar esta página. Permita que este site guarde dados ou libere espaço e tente de novo.",
    updateReady:
      "Uma nova versão está pronta. Atualizar recarrega esta página: a contagem continua, mas o som para.",
    update: "Atualizar",

    linkInSettings:
      "Esta sala veio de um link. Salvar substitui as suas configurações salvas pelas dela.",
    linkOpened:
      "Esta sala veio de um link. Salve para substituir as suas configurações salvas, que não mudaram.",
    linkProblems: {
      titleTooLong: `Título ignorado: tem mais de ${MAX_TEXT_LENGTH} caracteres.`,
      subtitleTooLong: `Subtítulo ignorado: tem mais de ${MAX_TEXT_LENGTH} caracteres.`,
      songInvalid:
        "Música ignorada: não é um vídeo nem uma playlist do YouTube.",
      startInvalid:
        "Horário de início ignorado: precisa de data, hora e fuso horário.",
      startPassed: "O horário de início deste link já passou.",
      startTooFar: `Horário de início ignorado: faltam mais de ${MAX_HOURS} horas. Abra o link de novo mais perto do início.`
    },

    countDownBy: "Contar por",
    duration: "Duração",
    startTime: "Horário de início",
    hours: "Horas",
    minutes: "Minutos",
    seconds: "Segundos",
    minutesUnit: "min",
    timerTooLong: `Tempo longo demais. O limite é de ${MAX_HOURS} horas.`,
    startsAt: "Começa às",
    startsTomorrow:
      "Este horário já passou hoje. A contagem será até o de amanhã.",
    confirmTimer: "Confirmar contagem",
    setTimer: "Definir contagem",
    pauseTimer: "Pausar contagem",
    resumeTimer: "Retomar contagem",
    timerStarted: "Contagem iniciada",
    timerCleared: "Contagem zerada",
    startingNow: "Já vamos começar",

    youtubeUnavailable:
      "O YouTube não está disponível. Verifique sua conexão com a internet.",
    movePlayer: "Mover o player com as setas do teclado",
    resizePlayer:
      "Redimensionar o player com as setas para a esquerda e para a direita",

    tour: "Tour",
    tourMessage:
      "Boas-vindas! O Meeting Waiting Room é um app simples para você compartilhar a tela enquanto a reunião não começa.\n\nVocê pode mudar este texto clicando nele \\o/",
    tourTimer:
      "Aqui você configura uma contagem regressiva, por duração ou por horário de início.",
    tourMenu:
      "Por fim, ligue ou desligue o som e mude as opções da sala, inclusive a música. Aproveite!",
    skip: "Pular",
    previous: "Anterior",
    next: "Próximo",
    close: "Fechar",

    pageNotFound: "Página não encontrada",
    pageNotFoundHelp: "Confira o endereço ou volte para a tela inicial.",
    backToHome: "Tela inicial",

    madeWith: "feito com",
    love: "amor",
    by: "por",
    sourceCode: "Código-fonte no GitHub",
    analyticsCookies: "usa cookies do Google Analytics"
  }
};

export type Language = keyof typeof LANGUAGES;
export type Texts = typeof LANGUAGES.en;
export type LinkProblem = keyof Texts["linkProblems"];

export const MESSAGES: Record<Language, Texts> = LANGUAGES;

// The first language of the browser that the interface has, in any region.
export function detectLanguage(
  languages: readonly string[] = navigator.languages
): Language {
  return (
    languages
      .map(tag => tag.split("-")[0].toLowerCase())
      .find(language => isKeyOf(MESSAGES, language)) ?? "en"
  );
}
