// "Record artifacts": optional vinyl crackle + dust overlay. Crackle plays while the switch is on.
// Crackle source: "Vinyl Record Crackle Loop" by OwlStorm on Freesound,
//   https://freesound.org/people/OwlStorm/sounds/371583/
//   License: Creative Commons 0 (CC0 1.0, public domain dedication),
//   https://creativecommons.org/publicdomain/zero/1.0/
//   Trimmed and re-encoded to a small MP3 loop (assets/vinyl-crackle.mp3). Not AI-generated.
(function () {
  var toggle = document.getElementById("artifactToggle");
  var vinyl = document.getElementById("vinyl");
  if (!toggle || !vinyl) return;
  var KEY = "cm-record-artifacts";
  var GAIN = 0.45; // audible background crackle; was 0.0631 (about -24 dB), too quiet to hear
  var on = false;
  try { on = localStorage.getItem(KEY) === "1"; } catch (e) {}

  var ctx = null, buffer = null, loading = null, src = null, gain = null;
  var videoPlaying = false, yt = null, apiReady = false, pendingFrame = null;

  function loadBuffer() {
    if (buffer) return Promise.resolve(buffer);
    if (loading) return loading;
    loading = fetch("assets/vinyl-crackle.mp3").then(function (r) { return r.arrayBuffer(); })
      .then(function (ab) { return new Promise(function (res, rej) { ctx.decodeAudioData(ab, res, rej); }); })
      .then(function (b) { buffer = b; return b; });
    return loading;
  }

  function startCrackle() {
    if (!on) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx) ctx = new AC();
    if (ctx.state === "suspended") ctx.resume();
    loadBuffer().then(function (b) {
      if (!on || src) return;
      src = ctx.createBufferSource();
      src.buffer = b;
      src.loop = true;
      gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(GAIN, ctx.currentTime + 0.6);
      src.connect(gain); gain.connect(ctx.destination);
      src.start(0);
    }).catch(function () {});
  }

  function stopCrackle() {
    if (!src) return;
    var s = src, g = gain;
    src = null; gain = null;
    try {
      g.gain.cancelScheduledValues(ctx.currentTime);
      g.gain.setValueAtTime(g.gain.value, ctx.currentTime);
      g.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.3);
      s.stop(ctx.currentTime + 0.35);
    } catch (e) {}
  }

  function sync() {
    vinyl.setAttribute("data-artifacts", on ? "on" : "off");
    toggle.setAttribute("aria-checked", on ? "true" : "false");
    if (on) startCrackle(); else stopCrackle();
  }

  toggle.addEventListener("click", function () {
    on = !on;
    try { localStorage.setItem(KEY, on ? "1" : "0"); } catch (e) {}
    // Unlock audio inside the user gesture (needed on iOS/Safari).
    if (on) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC && !ctx) ctx = new AC();
      if (ctx && ctx.state === "suspended") ctx.resume();
      loadApi();
      if (yt && yt.getPlayerState) { try { videoPlaying = yt.getPlayerState() === 1; } catch (e) {} }
    }
    sync();
  });

  // YouTube IFrame API: follow play/pause of the session video.
  function loadApi() {
    if (window.YT && window.YT.Player) { apiReady = true; if (pendingFrame) attach(pendingFrame); return; }
    if (document.getElementById("ytApiScript")) return;
    var s = document.createElement("script");
    s.id = "ytApiScript"; s.src = "https://www.youtube.com/iframe_api"; s.async = true;
    document.head.appendChild(s);
  }
  window.onYouTubeIframeAPIReady = function () {
    apiReady = true;
    if (pendingFrame) attach(pendingFrame);
  };
  function attach(frame) {
    pendingFrame = null;
    try {
      yt = new YT.Player(frame, {
        events: {
          onStateChange: function (e) {
            // 1 playing, 3 buffering; 2 paused, 0 ended
            if (e.data === 1) videoPlaying = true;
            else if (e.data === 2 || e.data === 0) videoPlaying = false;
            sync();
          }
        }
      });
    } catch (e) { yt = null; }
  }

  document.addEventListener("cm:video", function (e) {
    var d = e.detail || {};
    yt = null;
    if (d.state === "loaded" && d.frame) {
      // The embed starts with autoplay, so treat it as playing until the API says otherwise.
      videoPlaying = true;
      pendingFrame = d.frame;
      loadApi();
      if (apiReady) attach(d.frame);
    } else {
      videoPlaying = false;
    }
    sync();
  });

  sync();
})();
