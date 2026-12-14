// Vinyl album: click the sleeve to open, the record to flip sides, the sleeve again to see About the Project.
(function () {
  var root = document.getElementById("vinyl");
  if (!root) return;
  var $ = function (id) { return document.getElementById(id); };
  var sleeveBtn = $("sleeveBtn"), recordBtn = $("recordBtn"), flipBtn = $("flipRecordBtn"),
      turnBtn = $("turnSleeveBtn"), closeBtn = $("closeBtn"), sides = $("sides"),
      front = $("sleeveFront"), back = $("sleeveBack"), status = $("vinylStatus");
  var tracksA = $("tracksA"), tracksB = $("tracksB");
  var SIDES = {
    A: { name: "Side A", time: "8:04", sub: "Tracks 1 to 3" },
    B: { name: "Side B", time: "6:18", sub: "Tracks 4 to 6" }
  };
  var st = { open: false, side: "A", back: false };

  function say(t) { status.textContent = ""; setTimeout(function () { status.textContent = t; }, 40); }

  function render(announce) {
    var other = st.side === "A" ? "B" : "A";
    root.setAttribute("data-open", st.open);
    root.setAttribute("data-side", st.side);
    root.setAttribute("data-back", st.back);
    // Only the visible face and the open controls are reachable.
    recordBtn.inert = !st.open;
    sides.inert = !st.open;
    back.inert = !st.back;
    front.inert = st.back;
    sleeveBtn.setAttribute("aria-expanded", st.open);
    sleeveBtn.setAttribute("aria-label", !st.open
      ? "Open the album: slide the record out of the sleeve"
      : "Turn the sleeve over to read About the Project");
    recordBtn.setAttribute("aria-label", "Flip the record to Side " + other);
    flipBtn.textContent = "Flip to Side " + other;
    turnBtn.textContent = st.back ? "Turn the sleeve to the front" : "Turn the sleeve over";
    turnBtn.setAttribute("aria-pressed", st.back);
    var s = SIDES[st.side];
    $("sideName").textContent = s.name;
    $("sideTime").textContent = s.time;
    $("sideSub").textContent = s.sub;
    tracksA.hidden = st.side !== "A";
    tracksB.hidden = st.side !== "B";
    if (announce) say(announce);
  }

  function open() {
    st.open = true; render("Album open. Side A: tracks 1 to 3.");
  }
  function flipRecord() {
    st.side = st.side === "A" ? "B" : "A";
    render(SIDES[st.side].name + ": " + SIDES[st.side].sub.toLowerCase() + ".");
  }
  function turnSleeve() {
    var ae = document.activeElement;
    var fromFront = front.contains(ae), fromBack = back.contains(ae);
    st.back = !st.back;
    render(st.back ? "Sleeve turned over: About the Project." : "Sleeve turned to the front cover.");
    // The face that was just hidden is inert, so hand focus to the one now showing.
    if (st.back && fromFront) back.querySelector(".back-full").focus({ preventScroll: true });
    else if (!st.back && fromBack) sleeveBtn.focus({ preventScroll: true });
  }
  function close() {
    st.back = false; st.open = false; st.side = "A";
    render("Record back in the sleeve.");
    sleeveBtn.focus({ preventScroll: true });
  }

  sleeveBtn.addEventListener("click", function () { if (!st.open) open(); else turnSleeve(); });
  recordBtn.addEventListener("click", flipRecord);
  flipBtn.addEventListener("click", flipRecord);
  turnBtn.addEventListener("click", turnSleeve);
  closeBtn.addEventListener("click", close);
  // Click the back of the sleeve (not while selecting text) to turn it over again.
  back.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest(".back-full")) return; // the zoom button opens the full-size back cover
    var sel = window.getSelection && window.getSelection().toString();
    if (!sel) turnSleeve();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" || !st.open) return;
    var t = e.target && e.target.tagName;
    if (t === "INPUT" || t === "TEXTAREA") return;
    if (st.back) { turnSleeve(); turnBtn.focus({ preventScroll: true }); } else { close(); }
  });
  render();
})();
