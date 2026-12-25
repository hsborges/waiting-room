import { describe, expect, test } from "vitest";
import { parseYoutubeLink } from "@/youtube";

const VIDEO = "aaaaaaaaaaa";
const LIST = "PLaaaaaaaaaa";

describe("parseYoutubeLink", () => {
  for (const [link, videoId, listId] of [
    [`https://www.youtube.com/watch?v=${VIDEO}`, VIDEO, ""],
    [`http://youtube.com/watch?app=desktop&v=${VIDEO}&t=10s#a`, VIDEO, ""],
    [`https://m.youtube.com/watch/?v=${VIDEO}`, VIDEO, ""],
    [`https://music.youtube.com/watch?v=${VIDEO}&list=${LIST}`, VIDEO, LIST],
    [`HTTPS://WWW.YOUTUBE.COM/watch?v=-_aaaaaaa09`, "-_aaaaaaa09", ""],
    [`https://youtu.be/${VIDEO}`, VIDEO, ""],
    [`https://youtu.be/${VIDEO}?si=abc&list=${LIST}`, VIDEO, LIST],
    [`https://www.youtube.com/shorts/${VIDEO}`, VIDEO, ""],
    [`https://www.youtube.com/live/${VIDEO}?feature=share`, VIDEO, ""],
    [`https://www.youtube.com/embed/${VIDEO}/`, VIDEO, ""],
    [`https://www.youtube-nocookie.com/embed/${VIDEO}`, VIDEO, ""],
    [`https://youtube-nocookie.com/embed/${VIDEO}`, VIDEO, ""],
    [`https://www.youtube.com/playlist?list=${LIST}`, "", LIST],
    [`https://www.youtube.com/watch?list=${LIST}`, "", LIST],
    [`https://www.youtube.com/embed/videoseries?list=${LIST}`, "", LIST],
    // Without a scheme.
    [`youtube.com/watch?v=${VIDEO}`, VIDEO, ""],
    [` www.youtube.com/watch?v=${VIDEO}&u=https://example.com `, VIDEO, ""],
    [`youtu.be/${VIDEO}`, VIDEO, ""],
    [`m.youtube.com/shorts/${VIDEO}`, VIDEO, ""],
    [`www.youtube.com/playlist?list=${LIST}`, "", LIST],
    // Other pages, which earlier versions accepted.
    [`https://www.youtube.com/?v=${VIDEO}`, VIDEO, ""],
    [`https://www.youtube.com/watch_popup?v=${VIDEO}`, VIDEO, ""],
    [`https://youtu.be/?v=${VIDEO}`, VIDEO, ""],
    [`https://www.youtube.com/?list=${LIST}`, "", LIST],
    // The private and the malformed lists are left out.
    [`https://www.youtube.com/watch?v=${VIDEO}&list=WL`, VIDEO, ""],
    [`https://www.youtube.com/watch?v=${VIDEO}&list=${LIST}%22%3E`, VIDEO, ""]
  ]) {
    test(`reads ${link}`, () => {
      expect(parseYoutubeLink(link)).toEqual({ videoId, listId });
    });
  }

  for (const link of [
    // Other hosts.
    `https://youtube.com.example.com/watch?v=${VIDEO}`,
    `https://notyoutube.com/watch?v=${VIDEO}`,
    `https://evil.youtube.com/watch?v=${VIDEO}`,
    `https://youtu.be.example.com/${VIDEO}`,
    `https://example.com/https://www.youtube.com/watch?v=${VIDEO}`,
    `https://www.youtube.com@example.com/watch?v=${VIDEO}`,
    `https://user:password@www.youtube.com/watch?v=${VIDEO}`,
    `https://www.youtube.com:8443/watch?v=${VIDEO}`,
    `https://www.youtub\u0435.com/watch?v=${VIDEO}`,
    // Other schemes.
    `javascript:alert(1)//www.youtube.com/watch?v=${VIDEO}`,
    `data:text/html,https://www.youtube.com/watch?v=${VIDEO}`,
    `ftp://www.youtube.com/watch?v=${VIDEO}`,
    `javascript:www.youtube.com/watch?v=${VIDEO}`,
    // Without a scheme.
    `youtube.com.example.com/watch?v=${VIDEO}`,
    `notyoutube.com/watch?v=${VIDEO}`,
    `youtu.be.example.com/${VIDEO}`,
    `www.youtube.com@example.com/watch?v=${VIDEO}`,
    `user@www.youtube.com/watch?v=${VIDEO}`,
    `user:password@www.youtube.com/watch?v=${VIDEO}`,
    `www.youtube.com:8443/watch?v=${VIDEO}`,
    `youtu.be:8443/${VIDEO}`,
    "youtube.com/watch?v=short",
    // Other pages and identifiers.
    "https://www.youtube.com/",
    "https://youtu.be/",
    "https://www.youtube.com/watch",
    "https://www.youtube.com/watch?v=short",
    `https://www.youtube.com/watch?v=${VIDEO}a`,
    `https://www.youtube.com/watch?v=${VIDEO}%0A`,
    `https://www.youtube.com/watch?v=short&list=${LIST}`,
    "https://www.youtube.com/@channel",
    `https://www.youtube.com/shorts/${VIDEO}/other`,
    "https://www.youtube.com/shorts/",
    "https://www.youtube.com/embed/videoseries",
    "https://www.youtube.com/playlist?list=WL",
    `https://www.youtube.com/playlist?list=PL${"a".repeat(100)}`,
    // Not an address.
    "not a link",
    VIDEO,
    "",
    " ",
    "https://",
    "https://[youtube.com/",
    `https://www.youtube.com/watch?v=${"a".repeat(100000)}`,
    0,
    null,
    undefined,
    {},
    // Stored text can be any JSON, even one that String() rejects.
    { toString: null, valueOf: null }
  ]) {
    test(`refuses ${JSON.stringify(link)?.slice(0, 100)}`, () => {
      expect(parseYoutubeLink(link)).toBeNull();
    });
  }
});
