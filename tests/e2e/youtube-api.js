// Stand-in for https://www.youtube.com/iframe_api. Like the real one, it swaps
// the target element for an embed iframe; the state is exposed in data-*.
// An "ended" event on the iframe simulates the end of the video.
class Player {
  constructor(
    target,
    { host = "https://www.youtube.com", videoId, playerVars = {}, events = {} }
  ) {
    const element =
      typeof target === "string" ? document.getElementById(target) : target;

    // The real API also turns undefined into text and rejects it.
    if (!/^([\w-]{11})?$/.test(String(videoId))) {
      throw new Error("Invalid video id");
    }

    this.host = host;
    this.events = events;
    this.playlist = playerVars.list ? ["aaaaaaaaaaa", "bbbbbbbbbbb"] : null;
    this.iframe = document.createElement("iframe");
    this.iframe.title = "video player";
    this.load(videoId, playerVars);
    this.iframe.dataset.state = "cued";
    this.iframe.dataset.muted = "false";
    this.iframe.dataset.volume = "100";
    this.iframe.dataset.index = "0";
    this.iframe.addEventListener("ended", () => this.setState("ended", 0));
    element.replaceWith(this.iframe);
    window.YT.players.add(this);

    this.emit("onReady");
  }

  load(videoId, playerVars = {}) {
    const query = new URLSearchParams(playerVars);
    this.iframe.src = `${this.host}/embed/${videoId}?${query}`;
  }

  // Microtask, not setTimeout: the tests may have the clock paused.
  emit(name, data) {
    queueMicrotask(() => this.events[name]?.({ target: this, data }));
  }

  setState(name, code) {
    this.iframe.dataset.state = name;
    this.emit("onStateChange", code);
  }

  playVideo() {
    this.setState("playing", 1);
  }

  pauseVideo() {
    this.setState("paused", 2);
  }

  stopVideo() {
    this.setState("cued", 5);
  }

  cueVideoById(video) {
    this.load(video.videoId || video);
    this.setState("cued", 5);
  }

  loadVideoById(video) {
    this.load(video.videoId || video);
    this.setState("playing", 1);
  }

  mute() {
    this.iframe.dataset.muted = "true";
  }

  unMute() {
    this.iframe.dataset.muted = "false";
  }

  setVolume(volume) {
    this.iframe.dataset.volume = volume;
  }

  getPlaylist() {
    return this.playlist;
  }

  nextVideo() {
    this.iframe.dataset.index = Number(this.iframe.dataset.index) + 1;
    this.setState("playing", 1);
  }

  seekTo() {
    // Not simulated.
  }

  getIframe() {
    return this.iframe;
  }

  destroy() {
    this.iframe.remove();
    window.YT.players.delete(this);
  }

  setLoop() {
    // Not simulated.
  }

  setSize() {
    // Not simulated.
  }
}

window.YT = {
  Player,
  PlayerState: { ENDED: 0, PLAYING: 1, PAUSED: 2 },
  // Only in this stand-in: the players that were not destroyed.
  players: new Set()
};
if (window.onYouTubeIframeAPIReady) window.onYouTubeIframeAPIReady();
