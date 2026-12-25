/* eslint-env browser */

// Stand-in for https://www.youtube.com/iframe_api. Like the real one, it swaps
// the target element for an embed iframe; the state is exposed in data-*.
class Player {
  constructor(target, { videoId = "", playerVars = {}, events = {} }) {
    const element =
      typeof target === "string" ? document.getElementById(target) : target;

    this.events = events;
    this.iframe = document.createElement("iframe");
    this.load(videoId, playerVars);
    this.iframe.dataset.state = "cued";
    this.iframe.dataset.muted = "false";
    this.iframe.dataset.volume = "100";
    element.replaceWith(this.iframe);

    this.emit("onReady");
  }

  load(videoId, playerVars = {}) {
    const query = new URLSearchParams(playerVars);
    this.iframe.src = `https://www.youtube.com/embed/${videoId}?${query}`;
  }

  // Microtask, not setTimeout: the tests may have the clock paused.
  emit(name, data) {
    queueMicrotask(
      () => this.events[name] && this.events[name]({ target: this, data })
    );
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

  getIframe() {
    return this.iframe;
  }

  destroy() {
    this.iframe.remove();
  }

  setLoop() {}

  setSize() {}
}

window.YT = { Player };
if (window.onYouTubeIframeAPIReady) window.onYouTubeIframeAPIReady();
