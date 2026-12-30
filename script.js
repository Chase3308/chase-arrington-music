// Chase Arrington — artist homepage. No frameworks, no tracking.

// NEWSLETTER_FORM_ACTION: paste the signup form's POST URL here (for example a Kit form endpoint
// like "https://app.kit.com/forms/XXXXXXX/subscriptions"). While it is empty, the form shows
// a friendly "Signups open soon" state and nothing is sent anywhere.
var NEWSLETTER_FORM_ACTION = "https://app.kit.com/forms/10352908/subscriptions";

(function () {
  var form = document.getElementById("newsForm");
  var input = document.getElementById("newsEmail");
  var btn = document.getElementById("newsBtn");
  var msg = document.getElementById("newsMsg");
  if (!form) return;

  if (!NEWSLETTER_FORM_ACTION) {
    input.disabled = true;
    btn.disabled = true;
    btn.textContent = "Signups open soon";
    msg.textContent = "The newsletter opens soon. Check back, or follow along on Instagram and YouTube below.";
    msg.hidden = false;
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    return;
  }

  form.setAttribute("action", NEWSLETTER_FORM_ACTION);
  form.addEventListener("submit", function (e) {
    if (!input.value || input.value.indexOf("@") < 1) {
      e.preventDefault();
      msg.textContent = "Please enter a valid email address.";
      msg.hidden = false;
      input.focus();
    }
  });
})();

// Wisdom Challenge hero: click-to-load YouTube facade. GA fires on the play click.
(function () {
  var player = document.getElementById("wisdomPlayer");
  var poster = document.getElementById("wisdomPoster");
  if (!player || !poster) return;
  poster.addEventListener("click", function () {
    if (typeof window.gtag === "function") {
      try {
        window.gtag("event", "wisdom_challenge_video_play", {
          page_path: location.pathname.replace(/index\.html$/, "")
        });
      } catch (e) {}
    }
    var f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/nQSU22FUl-g?autoplay=1&rel=0&modestbranding=1&playsinline=1";
    f.title = "More music in 2027, and the 31-Day Wisdom Challenge — Chase Arrington (YouTube)";
    f.allow = "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share";
    f.referrerPolicy = "strict-origin-when-cross-origin";
    f.allowFullscreen = true;
    f.id = "wisdomFrame";
    player.innerHTML = "";
    player.appendChild(f);
  });
})();

// Google Analytics 4 — lightweight click/interaction events. Sends nothing if gtag is absent.
(function () {
  if (typeof window.gtag !== "function") return;
  function send(name, params) {
    try { window.gtag("event", name, params || {}); } catch (e) {}
  }
  var PAGE = location.pathname.replace(/index\.html$/, "");
  var SERVICES = [
    [/open\.spotify\.com\/(?!playlist)/, "spotify"],
    [/music\.apple\.com/, "apple_music"],
    [/music\.youtube\.com/, "youtube_music"],
    [/music\.amazon\.com/, "amazon_music"],
    [/deezer\.com/, "deezer"],
    [/tidal\.com/, "tidal"],
    [/pandora\.com/, "pandora"]
  ];
  function text(el) { return el ? (el.textContent || "").replace(/\s+/g, " ").trim() : ""; }

  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;

    // Vinyl album interactions
    var v = t.closest("#sleeveBtn, #recordBtn, #flipRecordBtn, #turnSleeveBtn, #closeBtn, #artifactToggle");
    if (v) {
      var vinyl = document.getElementById("vinyl");
      var action = { sleeveBtn: "turn_sleeve", recordBtn: "flip_record", flipRecordBtn: "flip_record",
                     turnSleeveBtn: "turn_sleeve", closeBtn: "close", artifactToggle: "record_artifacts_toggle" }[v.id];
      if (v.id === "sleeveBtn" && vinyl && vinyl.getAttribute("data-open") === "false") action = "open";
      send("vinyl_interact", { action: action, page_path: PAGE });
    }

    var a = t.closest("a[href]");
    if (!a) return;
    var href = a.getAttribute("href") || "";

    if (a.classList.contains("hero-listen")) {
      send("listen_cta_click", { link_url: href, page_path: PAGE });
      return;
    }
    if (a.classList.contains("wisdom-cta")) {
      send("wisdom_challenge_click", { link_url: a.href, page_path: PAGE });
      return;
    }
    if (/open\.spotify\.com\/playlist\//.test(href)) {
      var placement = a.classList.contains("playlist-callout") ? "listen_banner"
                    : a.classList.contains("shop-card") ? "shop_favorite_things" : "other";
      send("spotify_playlist_click", { placement: placement, link_url: href, page_path: PAGE });
      return;
    }
    for (var i = 0; i < SERVICES.length; i++) {
      if (SERVICES[i][0].test(href)) {
        send("listen_service_click", { service_name: SERVICES[i][1], link_url: href, page_path: PAGE });
        return;
      }
    }
    if (a.classList.contains("shop-card")) {
      var section = a.closest("section");
      var cat = section ? text(section.querySelector("h2")) : "";
      send("shop_item_click", {
        item_name: text(a.querySelector("strong")) || text(a),
        category: cat.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, ""),
        link_url: href, page_path: PAGE
      });
      return;
    }
    if (/^https?:/.test(a.href) && a.hostname && a.hostname !== location.hostname) {
      send("outbound_click", { link_url: a.href, link_domain: a.hostname, page_path: PAGE });
    }
  }, true);

  // Newsletter signup button (only counts a submit with a valid email)
  var form = document.getElementById("newsForm");
  if (form) {
    form.addEventListener("submit", function () {
      var input = document.getElementById("newsEmail");
      if (input && input.value && input.value.indexOf("@") > 0) {
        send("newsletter_cta_click", { page_path: PAGE });
      }
    });
  }

  // Session video plays (sessions.js announces loads via the cm:video event)
  document.addEventListener("cm:video", function (e) {
    var d = e.detail || {};
    if (d.state !== "loaded") return;
    var idx = d.index || 0;
    var btn = document.querySelector('.t-watch[data-track="' + idx + '"]');
    var li = btn && btn.closest("li");
    var name = li ? text(li.querySelector(".t-title")) : (d.frame ? d.frame.title : "");
    send("session_video_play", { track_number: idx + 1, track_name: name, page_path: PAGE });
  });
})();
