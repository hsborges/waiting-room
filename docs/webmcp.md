# WebMCP

WebMCP lets a page offer actions to the AI agent of the browser. The app could offer `set_timer`, `set_message` and `set_music`.

**Decision: postponed on 2026-12-25** ([#48](https://github.com/hsborges/waiting-room/issues/48)). No version of the API is both enabled by default in a stable Chrome or Edge and expected to stay. The app has no code for it.

## State on 2026-12-25

| Source | Finding |
|---|---|
| [Specification](https://webmachinelearning.github.io/webmcp/), 2026-12-24 | A Draft Community Group Report, not on the W3C Standards Track. The API is still changing: registration moved to `window.toolManager` on 2026-12-14 ([#416](https://github.com/webmachinelearning/webmcp/pull/416)), `getTools()` was replaced on 2026-12-23 ([#435](https://github.com/webmachinelearning/webmcp/pull/435)) and options were renamed on 2026-12-24 ([#439](https://github.com/webmachinelearning/webmcp/pull/439)). |
| [Chrome Platform Status](https://chromestatus.com/feature/5117755740913664), 2026-12-23 | An origin trial since Chrome 149; the stable version is [159](https://versionhistory.googleapis.com/v1/chrome/platforms/win/channels/stable/versions). The trial of the earlier API is planned to end with Chrome 166. |
| [Intent to Ship](https://groups.google.com/a/chromium.org/g/blink-dev/c/2EcldxQtHjE/m/6usSpTVQAQAJ), 2026-12-23 | Proposes the new API for Chrome 162, whose stable version is [planned](https://chromiumdash.appspot.com/schedule) for 2027-02-02. The approval of the API owners and the security review are pending. |
| [Implementation status](https://github.com/webmachinelearning/webmcp/blob/main/implementation-status.md), 2026-12-23 | Edge has its own origin trial since version 150. |
| [Mozilla](https://github.com/mozilla/standards-positions/issues/1412), 2026-12-16 | Position "positive". The [bug of the prototype](https://bugzilla.mozilla.org/show_bug.cgi?id=2018306) is still open. |
| [WebKit](https://github.com/WebKit/standards-positions/issues/670), 2026-06-17 | Position "oppose". |

### Evidence against postponing

- [Opera](https://blogs.opera.com/news/2026/12/opera-is-the-first-browser-company-to-let-its-built-in-ai-work-with-websites-ai-tools-through-webmcp/) has supported WebMCP in its built-in AI since 2026-12-10, and the implementation status also lists ChatGPT Desktop. The Intent to Ship says that both were trying the earlier API, so code written for them now would have to be rewritten.
- The wait may be short: Chrome 162 is planned for less than six weeks after this check.

## When to revisit

When `window.toolManager` is enabled by default, without a token or a flag, in a stable Chrome or Edge. Check from 2027-02-02, the planned date of Chrome 162.

The three actions would reuse `parseLink` (`src/link.ts`), which validates the texts, the start time and the song, and the `config` and `timer` stores (`src/store/modules/`).
