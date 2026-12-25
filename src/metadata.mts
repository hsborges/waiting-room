// The only source of the metadata of each page: vite.config.mjs writes it into the
// HTML, because link previews do not run JavaScript. src/messages.ts has the titles
// of the tab in the other languages.
export const SITE_NAME = "Meeting Waiting Room";
export const SITE_URL = "https://hsborges.github.io/waiting-room/";

// The keys are the names of the routes. `path` is the address that answers 200
// without a redirect; a page without it stays out of search engines.
export const PAGES = {
  Home: {
    path: "",
    title: `${SITE_NAME}: countdown and music for online meetings`,
    description:
      "Free waiting room for virtual meetings and classes. Share your screen with a title, a countdown and background music while people arrive. No account needed."
  },
  Config: {
    path: "config/",
    title: `Options - ${SITE_NAME}`,
    description:
      "Customize your waiting room: set the title, the subtitle and the background music, from the built-in track or a YouTube video or playlist."
  },
  NotFound: {
    title: `Page not found - ${SITE_NAME}`
  }
};
