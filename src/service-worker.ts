// The build publishes this file as sw.js, after a line that defines self.BUILD.
// How it works, and how to turn it off: docs/service-worker.md.
interface Cached {
  name: string;
  files: Record<string, string>;
}
declare const self: ServiceWorkerGlobalScope & {
  BUILD: { app: Cached; music: Cached };
};

const { app, music } = self.BUILD;
const SCOPE = self.registration.scope;
// Other sites on this origin have caches of their own.
const PREFIX = "waiting-room:";

// The integrity refuses a file of another version, which a cache on the way may
// still have in the minutes after a deploy.
const freshRequest = ({ files }: Cached, path: string) =>
  new Request(SCOPE + path, { cache: "no-cache", integrity: files[path] });

async function install() {
  const cache = await caches.open(app.name);
  await cache.addAll(
    Object.keys(app.files).map(path => freshRequest(app, path))
  );
}

async function tabs() {
  const windows = await self.clients.matchAll({ includeUncontrolled: true });
  return windows.filter(({ url }) => url.startsWith(SCOPE));
}

async function activate() {
  await self.clients.claim();
  // Another tab may still need code of the version that it opened with. Its
  // cache stays until the next version.
  if ((await tabs()).length > 1) return;
  for (const name of await caches.keys()) {
    const current = name === app.name || name === music.name;
    if (name.startsWith(PREFIX) && !current) await caches.delete(name);
  }
}

async function find(path: string) {
  const cache = await caches.open(app.name);
  // The other caches have the code of a tab open since the previous version.
  return (await cache.match(SCOPE + path)) ?? caches.match(SCOPE + path);
}

// Only reads the cache, by the path: an address with the parameters of a link is
// never stored.
async function open(request: Request, path: string) {
  const file = [path, `${path}index.html`, `${path}/index.html`].find(file =>
    Object.hasOwn(app.files, file)
  );
  const page = file && (await find(file));
  if (page) return page;
  try {
    return await fetch(request);
  } catch (error) {
    const notFound = await find("404.html");
    if (notFound) return notFound;
    throw error;
  }
}

// Players ask for parts of the file, and Safari refuses a whole one as answer.
async function part(range: string | null, response: Response) {
  const [, first, last] = /^bytes=(\d+)-(\d*)$/.exec(range ?? "") ?? [];
  if (!first) return response;
  const file = await response.blob();
  const start = Number(first);
  const end = Math.min(
    last ? Number(last) : Number.POSITIVE_INFINITY,
    file.size - 1
  );
  if (start > end) {
    const headers = { "Content-Range": `bytes */${file.size}` };
    return new Response(null, { status: 416, headers });
  }
  return new Response(file.slice(start, end + 1), {
    status: 206,
    headers: {
      "Content-Length": `${end - start + 1}`,
      "Content-Range": `bytes ${start}-${end}/${file.size}`,
      "Content-Type": response.headers.get("Content-Type") ?? ""
    }
  });
}

let storing: Promise<void> | null = null;

async function play(event: FetchEvent, path: string) {
  const cache = await caches.open(music.name);
  const cached = await cache.match(SCOPE + path);
  if (cached) return part(event.request.headers.get("Range"), cached);
  // Apart from the answer, which starts to play before the whole file arrives.
  storing ??= cache.add(freshRequest(music, path)).finally(() => {
    storing = null;
  });
  event.waitUntil(storing);
  return fetch(event.request);
}

self.addEventListener("install", event => event.waitUntil(install()));

self.addEventListener("activate", event => event.waitUntil(activate()));

self.addEventListener("fetch", event => {
  const { method, mode, url } = event.request;
  // YouTube, Analytics and everything else outside the app go straight to the
  // network.
  if (method !== "GET" || !url.startsWith(SCOPE)) return;
  const { origin, pathname } = new URL(url);
  const path = (origin + pathname).slice(SCOPE.length);

  if (Object.hasOwn(music.files, path)) {
    event.respondWith(play(event, path));
  } else if (mode === "navigate") {
    event.respondWith(open(event.request, path));
  } else {
    event.respondWith(
      find(path).then(cached => cached ?? fetch(event.request))
    );
  }
});

// From src/updates.ts, while this version waits. Without the choice of the user,
// it takes over only if that does not reach another tab.
async function update(chosen: boolean) {
  if (chosen || (await tabs()).length <= 1) await self.skipWaiting();
}

self.addEventListener("message", event =>
  event.waitUntil(update(event.data === "chosen"))
);
