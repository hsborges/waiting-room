// The standard Google tag snippet. It sends one page view per page load.
export function loadAnalytics(id: string) {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () {
    // biome-ignore lint/complexity/noArguments: gtag.js ignores plain arrays
    window.dataLayer?.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", id);

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.appendChild(script);
}
