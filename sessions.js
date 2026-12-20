// Session videos carousel: lazy youtube-nocookie player, arrows, swipe, thumbnails,
// and "Watch session" buttons on the vinyl tracklist that jump here and play that song.
(function () {
  var root = document.getElementById("scar");
  if (!root) return;
  var VIDS = [
    { id: "5MSz0N2LW_Y", title: "Christmas Day in the Morning", sub: "(I Saw Three Ships)", side: "Side A" },
    { id: "oZb7MkQRacI", title: "Wexford Carol", sub: "(Good People)", side: "Side A" },
    { id: "zytaNNeIkoE", title: "Welcome to Our World", sub: "", side: "Side A" },
    { id: "9WI_qzeH3QM", title: "I\u2019ll Be Home For Christmas", sub: "", side: "Side B" },
    { id: "6hcejanlWek", title: "Christmas Song", sub: "(Chestnuts Roasting On An Open Fire)", side: "Side B" },
    { id: "96lPscqR64Y", title: "Silver Bells", sub: "", side: "Side B" }
  ];
  var player = document.getElementById("scarPlayer");
  var poster = document.getElementById("scarPoster");
  var img = document.getElementById("scarImg");
  var thumbs = Array.prototype.slice.call(document.querySelectorAll("#scarThumbs .sc-thumb"));
  var status = document.getElementById("scarStatus");
  var cur = 0;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function full(v) { return v.title + (v.sub ? " " + v.sub : ""); }

  function posterHTML(i) {
    return '<button type="button" class="scar-poster" id="scarPoster" aria-label="Play video ' + (i + 1) + ': ' + esc(VIDS[i].title) + '">' +
      '<picture><source type="image/webp" srcset="assets/sessions/session-' + (i + 1) + '-800.webp 800w, assets/sessions/session-' + (i + 1) + '.webp 1280w" sizes="(max-width: 960px) 100vw, 960px"><img id="scarImg" src="assets/sessions/session-' + (i + 1) + '.jpg" srcset="assets/sessions/session-' + (i + 1) + '-800.jpg 800w, assets/sessions/session-' + (i + 1) + '.jpg 1280w" sizes="(max-width: 960px) 100vw, 960px" width="1280" height="720" alt="Live studio session: ' + esc(VIDS[i].title) + ', Chase Arrington and band at Fifty Fifty Studios" decoding="async"></picture>' +
      '<span class="scar-play" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M8 5.5v13l10.5-6.5z"/></svg></span></button>';
  }

  function showPoster() {
    player.innerHTML = posterHTML(cur);
    poster = document.getElementById("scarPoster");
    poster.addEventListener("click", function () { play(false); });
  }

  function render() {
    var v = VIDS[cur];
    document.getElementById("scarCount").textContent = (cur + 1) + " / " + VIDS.length;
    document.getElementById("scarSide").textContent = v.side;
    document.getElementById("scarTitle").innerHTML = esc(v.title) + (v.sub ? ' <em>' + esc(v.sub) + '</em>' : "");
    thumbs.forEach(function (t, i) {
      t.classList.toggle("is-active", i === cur);
      if (i === cur) t.setAttribute("aria-current", "true"); else t.removeAttribute("aria-current");
    });
    var strip = document.getElementById("scarThumbs");
    var t = thumbs[cur];
    if (strip.scrollWidth > strip.clientWidth && t) {
      strip.scrollTo({ left: t.offsetLeft - (strip.clientWidth - t.offsetWidth) / 2, behavior: reduce ? "auto" : "smooth" });
    }
  }

  function isPlaying() { return !!document.getElementById("scarFrame"); }

  // Moving to another video while one is playing keeps playing the new one.
  function go(i, announce) {
    var was = isPlaying();
    goTo(i, announce);
    if (was) play(false);
  }

  function goTo(i, announce) {
    cur = (i + VIDS.length) % VIDS.length;
    showPoster();
    document.dispatchEvent(new CustomEvent("cm:video", { detail: { state: "poster", index: cur } }));
    render();
    if (announce) status.textContent = "Video " + (cur + 1) + " of " + VIDS.length + ": " + full(VIDS[cur]);
  }

  function play(focusFrame) {
    var v = VIDS[cur];
    var f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + v.id + "?autoplay=1&rel=0&playsinline=1&enablejsapi=1&origin=" + encodeURIComponent(location.origin);
    f.title = full(v) + ", live in the studio \u2014 Chase Arrington (YouTube)";
    f.allow = "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share";
    f.referrerPolicy = "strict-origin-when-cross-origin";
    f.allowFullscreen = true;
    f.id = "scarFrame";
    player.innerHTML = "";
    player.appendChild(f);
    document.dispatchEvent(new CustomEvent("cm:video", { detail: { state: "loaded", index: cur, frame: f } }));
    if (focusFrame) f.focus({ preventScroll: true });
  }

  document.getElementById("scarPrev").addEventListener("click", function () { go(cur - 1, true); });
  document.getElementById("scarNext").addEventListener("click", function () { go(cur + 1, true); });
  thumbs.forEach(function (t, i) { t.addEventListener("click", function () { go(i, true); }); });
  poster.addEventListener("click", function () { play(false); });

  root.addEventListener("keydown", function (e) {
    if (e.target && e.target.tagName === "IFRAME") return;
    if (e.key === "ArrowLeft") { go(cur - 1, true); e.preventDefault(); }
    if (e.key === "ArrowRight") { go(cur + 1, true); e.preventDefault(); }
  });

  // Swipe on the poster (a playing YouTube frame handles its own touches).
  var sx = null, sy = null, swiped = false;
  player.addEventListener("pointerdown", function (e) { sx = e.clientX; sy = e.clientY; swiped = false; });
  player.addEventListener("pointerup", function (e) {
    if (sx === null) return;
    var dx = e.clientX - sx, dy = e.clientY - sy;
    sx = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      swiped = true;
      go(dx < 0 ? cur + 1 : cur - 1, true);
    }
  });
  player.addEventListener("click", function (e) { if (swiped) { e.stopPropagation(); e.preventDefault(); swiped = false; } }, true);

  // Tracklist: the play button, or a click anywhere on the track row, jumps to that session and plays it.
  function watchTrack(i) {
    goTo(i, false);
    var target = document.getElementById("video");
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    play(true);
    status.textContent = "Playing video " + (i + 1) + " of " + VIDS.length + ": " + full(VIDS[i]);
  }
  Array.prototype.forEach.call(document.querySelectorAll(".t-watch"), function (b) {
    b.addEventListener("click", function () {
      watchTrack(parseInt(b.getAttribute("data-track"), 10) || 0);
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll(".tracks li"), function (li) {
    li.style.cursor = "pointer";
    li.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest(".t-watch")) return;
      var b = li.querySelector(".t-watch");
      if (!b) return;
      watchTrack(parseInt(b.getAttribute("data-track"), 10) || 0);
    });
  });
})();
