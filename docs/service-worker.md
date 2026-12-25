# Service worker

It lets the app open without a connection after the first visit and be installed. `src/service-worker.ts` is the worker, which the build publishes as `sw.js` with the list of files; `src/updates.ts` registers it and applies the updates. The development server does not use it.

## What it stores

| Cache | Content | When |
|---|---|---|
| `waiting-room:app:<hash>` | The pages, `assets/`, the fonts, the favicons and the manifest | First visit, and each new version |
| `waiting-room:music:<hash>` | The MP3 | After its first use |

- It answers only for addresses under `/waiting-room/`, and deletes only caches that start with `waiting-room:`. Other sites live on the same origin.
- It never stores anything while it answers a page: a page comes from the cache by its path, so the parameters of a link stay out of it.
- YouTube and Google Analytics never go through it.
- `describeCache` in `vite.config.mjs` has the list. A file that a screen needs and that is outside of it does not open offline.
- Each file has its hash. If the server delivers one of another version, the installation fails, the current version stays, and the browser tries again later.

## When a new version is applied

The browser looks for one each time the page opens, stores it, and keeps the open version running. The new one takes over:

- when all the tabs of the app are closed;
- right away, with a reload, if nobody has touched the page, there is no countdown running, no notice of a link is open and no other tab has the app;
- when the user clicks the button of the options that has the text `update` of `src/messages.ts`. With unsaved changes, the options ask first what to do with them. The countdown continues after the reload. Other tabs in use are not reloaded and keep the code of their version.

## Emergency: turn it off

A worker with a flaw keeps answering from the cache of whoever has already visited the site. **Deleting `sw.js`, or publishing a version from before it, does not remove the worker**: the browser keeps the old one when the file is missing.

1. In `vite.config.mjs`, change `SERVICE_WORKER` to `"src/service-worker-off.ts"`. That worker deletes our caches and removes itself.
2. Open a `fix` PR and publish it with a [release](../CONTRIBUTING.md#releases). The tests of `tests/e2e/offline.spec.js` skip themselves in that build.
3. Check that `https://hsborges.github.io/waiting-room/sw.js` has the new content. The server may take 10 minutes to deliver it.

Each browser gets it the next time it opens the page, which may still show the old version once; the following load comes from the network. Keep that worker published until the flaw is fixed, and then restore the constant: whoever has not returned still has the old worker. One person can get rid of it at once by clearing the data of the site in the browser, which also deletes the saved settings.
