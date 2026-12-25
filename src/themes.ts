// The themes of the settings. The first is the default, the one without a
// selector in src/tokens.css. Their names are in src/messages.ts.
export const THEMES = ["weave", "ocean", "forest", "black"] as const;
export type Theme = (typeof THEMES)[number];
