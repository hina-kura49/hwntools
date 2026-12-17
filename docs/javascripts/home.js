// Home page motion: the hero and sections rise into view, and the "Three lines" output is
// replayed next to the script. Without JavaScript, or with reduced motion, the page shows the
// final state.
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Each step lights one line of the script (0-based, blank lines count) and prints its output.
  var STEPS = [
    { line: 2, out: ["[+] Interrupting U-Boot autoboot: got prompt b'=> '"] },
    { line: 3, out: ["SF: Detected w25q128 with page size 256 Bytes, erase size 4 KiB, total 16 MiB",
                     "SF: 16777216 bytes @ 0x0 Read: OK"] },
    { line: 4, progress: true, out: ["[+] Dumping 0x1000000 bytes from 0x82000000: 16777216 bytes"] },
  ];

  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function add(body, cls, text) {
    var el = document.createElement("span");
    el.className = cls;
    el.textContent = text;
    body.appendChild(el);
    return el;
  }

  async function play(demo, run) {
    var body = demo.querySelector(".hwn-term__body code");
    var lines = demo.querySelectorAll(".hwn-demo__code code > span");
    if (!body || !lines.length) return;
    while (run.alive) {
      body.textContent = "";
      for (var s of STEPS) {
        lines.forEach(function (l, i) { l.classList.toggle("hwn-live", i === s.line); });
        await sleep(600);
        if (s.progress) {
          var bar = add(body, "hwn-progress", "");
          await sleep(1500);
          bar.remove();
        }
        for (var text of s.out) {
          if (!run.alive) return;
          add(body, "hwn-line" + (text.startsWith("[+]") ? " hwn-ok" : ""), text);
          await sleep(420);
        }
      }
      lines.forEach(function (l) { l.classList.remove("hwn-live"); });
      await sleep(4000);
    }
  }

  var current = null;

  // The step list on the left follows the step in the middle of the screen.
  function followSteps() {
    var links = document.querySelectorAll(".hwn-stages__nav a");
    if (!links.length || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle("is-active", a.hash === "#" + e.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll(".hwn-stage").forEach(function (el) { io.observe(el); });
    links.forEach(function (a) { a.addEventListener("click", glide); });
  }

  // Clicking a step glides to it instead of jumping.
  var gliding = 0;
  function glide(ev) {
    var target = document.getElementById(this.hash.slice(1));
    if (!target) return;
    ev.preventDefault();
    ev.stopPropagation();
    document.querySelectorAll(".hwn-stages__nav a").forEach(function (a) {
      a.classList.toggle("is-active", a === ev.currentTarget);
    });
    history.replaceState(null, "", this.hash);
    var header = document.querySelector(".md-header");
    var offset = (header ? header.offsetHeight : 0) + 24;
    var from = window.scrollY;
    var to = target.getBoundingClientRect().top + from - offset;
    if (reduce.matches) { window.scrollTo(0, to); return; }
    var dist = to - from;
    var ms = Math.min(1100, 500 + Math.abs(dist) * 0.25);
    var start = performance.now();
    var id = ++gliding;
    // ease-in-out: starts softly, settles softly
    function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function frame(now) {
      if (id !== gliding) return;
      var t = Math.min(1, (now - start) / ms);
      window.scrollTo(0, from + dist * ease(t));
      if (t < 1) requestAnimationFrame(frame);
      else {
        target.classList.remove("hwn-arrived");
        void target.offsetWidth;
        target.classList.add("hwn-arrived");
      }
    }
    requestAnimationFrame(frame);
  }

  function init() {
    if (current) current.alive = false;
    var run = (current = { alive: true });
    if (!document.querySelector(".hwn-hero")) return;
    followSteps();
    document.querySelectorAll(".hwn-bars, .hwn-ways").forEach(function (box) {
      Array.prototype.forEach.call(box.children, function (el, k) { el.style.setProperty("--hwn-k", k); });
    });
    if (reduce.matches || !("IntersectionObserver" in window)) return;
    var n = 0;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        requestAnimationFrame(function () { e.target.classList.add("is-in"); });
        if (e.target.classList.contains("hwn-demo")) play(e.target, run);
      });
    }, { threshold: 0.2 });
    document.querySelectorAll(".hwn-in, .hwn-stage").forEach(function (el) {
      el.classList.add("hwn-will-in");
      el.style.setProperty("--hwn-i", el.closest(".hwn-hero") ? n++ : 0);
      io.observe(el);
    });
  }

  if (window.document$) window.document$.subscribe(init);
  else document.addEventListener("DOMContentLoaded", init);
})();
