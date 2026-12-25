const HOSTS = [
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtu.be",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com"
];
const SCHEME = /^[a-z][a-z\d+.-]*:/i;
const VIDEO_ID = /^[\w-]{11}$/;
// Two capitals for the type (PL, UU, OL, RD...). Leaves out WL and LL, the
// private lists, which the player cannot open.
const LIST_ID = /^[A-Z]{2}[\w-]{10,62}$/;

export interface YoutubeVideo {
  videoId: string;
  listId: string;
}

// Empty when the address names no video.
function videoOf({ host, pathname, searchParams }: URL) {
  const path = host === "youtu.be" ? `/embed${pathname}` : pathname;
  const id = path.match(/^\/(?:shorts|embed|live)\/([^/]+)\/?$/)?.[1];
  // embed/videoseries?list= embeds a playlist, but looks like a video.
  if (id && id !== "videoseries") return id;
  // On any page, not only watch: earlier versions read v= wherever it was.
  return searchParams.get("v") ?? "";
}

// Returns only validated identifiers, { videoId, listId }, empty when missing,
// or null when the text is not a link of a YouTube video or playlist.
export function parseYoutubeLink(link: unknown): YoutubeVideo | null {
  let url: URL;
  try {
    const text = String(link).trim();
    // Many people paste the address without the scheme.
    url = new URL(SCHEME.test(text) ? text : `https://${text}`);
  } catch {
    return null;
  }
  if (!["https:", "http:"].includes(url.protocol)) return null;
  // With host, not hostname, a port is refused too.
  if (!HOSTS.includes(url.host) || url.username || url.password) return null;

  const videoId = videoOf(url);
  if (videoId !== "" && !VIDEO_ID.test(videoId)) return null;

  // A list in another format is ignored: the video still plays without it.
  const list = url.searchParams.get("list");
  const listId = list && LIST_ID.test(list) ? list : "";
  return videoId || listId ? { videoId, listId } : null;
}

// The standard address of what parseYoutubeLink returned.
export function youtubeLink({ videoId, listId }: YoutubeVideo) {
  const params = new URLSearchParams();
  if (videoId) params.set("v", videoId);
  if (listId) params.set("list", listId);
  return `https://www.youtube.com/${videoId ? "watch" : "playlist"}?${params}`;
}
