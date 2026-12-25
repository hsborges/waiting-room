interface ImportMetaEnv {
  readonly VITE_ANALYTICS?: string;
}

interface Window {
  // src/analytics.ts
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  // src/components/YoutubePlayer.vue
  YT?: unknown;
  onYouTubeIframeAPIReady?: () => void;
}
