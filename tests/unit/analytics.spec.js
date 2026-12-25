import { afterEach, beforeEach, expect, test, vi } from "vitest";

// Only what src/main.ts does with Google Analytics matters here.
vi.mock("vue", async importOriginal => {
  const app = { use: () => app, mount: () => app };
  return { ...(await importOriginal()), createApp: () => app };
});
vi.mock("@/App.vue", () => ({ default: {} }));
vi.mock("@/router", () => ({ default: {} }));
vi.mock("@/store", () => ({ default: {} }));
vi.mock("@/store/modules/timer", () => ({ useTimerStore: () => ({}) }));
vi.mock("@/updates", () => ({ registerServiceWorker: () => undefined }));
vi.mock("@/wake-lock", () => ({ keepScreenOn: () => undefined }));

let scripts;

// The document is not real, so no script is requested from Google.
beforeEach(() => {
  scripts = [];
  vi.stubGlobal("window", {});
  vi.stubGlobal("document", {
    createElement: tag => ({ tag }),
    head: { appendChild: element => scripts.push(element) }
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

// The app starts when the module loads, so each test loads it again.
async function start(id) {
  vi.stubEnv("VITE_ANALYTICS", id);
  vi.resetModules();
  await import("@/main");
}

test("loads the script of Google with the ID of the build", async () => {
  await start("G-TEST");
  expect(scripts).toEqual([
    {
      tag: "script",
      async: true,
      src: "https://www.googletagmanager.com/gtag/js?id=G-TEST"
    }
  ]);
  expect(window.dataLayer.map(command => [...command])).toEqual([
    ["js", expect.any(Date)],
    ["config", "G-TEST"]
  ]);
});

test.each([undefined, ""])("loads nothing with the ID %j", async id => {
  await start(id);
  expect(scripts).toEqual([]);
  expect(window.dataLayer).toBeUndefined();
});
