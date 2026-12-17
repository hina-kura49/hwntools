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
    // A critically damped spring (no overshoot) whose response grows a little with distance.
    // Any wheel, touch or key input stops it where it is, so the page never fights the user.
    var dist = to - from;
    var response = Math.min(0.75, 0.4 + Math.abs(dist) / 8000);
    var w = (2 * Math.PI) / response;
    var start = performance.now();
    var id = ++gliding;
    var stop = function () { gliding++; off(); };
    var off = function () {
      ["wheel", "touchstart", "keydown", "pointerdown"].forEach(function (t) { window.removeEventListener(t, stop, true); });
    };
    ["wheel", "touchstart", "keydown", "pointerdown"].forEach(function (t) { window.addEventListener(t, stop, { capture: true, passive: true }); });
    function frame(now) {
      if (id !== gliding) return;
      var t = (now - start) / 1000;
      var x = 1 - (1 + w * t) * Math.exp(-w * t);
      if (Math.abs(1 - x) * Math.abs(dist) < 0.5) {
        window.scrollTo(0, to);
        off();
        target.classList.remove("hwn-arrived");
        void target.offsetWidth;
        target.classList.add("hwn-arrived");
        return;
      }
      // Re-aim at the step's live position: content above it may still be settling.
      var liveTo = target.getBoundingClientRect().top + window.scrollY - offset;
      dist = liveTo - from;
      to = liveTo;
      window.scrollTo(0, from + dist * x);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // Installer tabs with a sliding highlight, and copy buttons that confirm.
  function wireInstall() {
    var tabs = document.querySelector(".hwn-tabs");
    if (tabs) {
      var ink = tabs.querySelector(".hwn-tabs__ink");
      var place = function (btn) {
        ink.style.setProperty("--x", btn.offsetLeft + "px");
        ink.style.setProperty("--w", btn.offsetWidth + "px");
      };
      var buttons = tabs.querySelectorAll("button");
      buttons.forEach(function (btn) {
        btn.addEventListener("click", function () {
          buttons.forEach(function (b) { b.setAttribute("aria-selected", String(b === btn)); });
          document.querySelectorAll(".hwn-cmds").forEach(function (p) { p.hidden = p.dataset.panel !== btn.dataset.tab; });
          place(btn);
        });
      });
      place(tabs.querySelector('[aria-selected="true"]'));
      if (document.fonts) document.fonts.ready.then(function () { place(tabs.querySelector('[aria-selected="true"]')); });
    }
    document.querySelectorAll(".hwn-copy").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var text = btn.parentNode.querySelector("code").textContent.replace(/^\$\s*/, "");
        var done = function () {
          btn.textContent = "Copied";
          btn.classList.add("is-done");
          setTimeout(function () { btn.textContent = "Copy"; btn.classList.remove("is-done"); }, 1600);
        };
        if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, done);
        else done();
      });
    });
  }

  // Day / night switch in the header. It drives Material's own palette inputs, so the choice is
  // stored and restored exactly as before; Material's three-state button is hidden.
  var STARS = [[22, 28, 2.4, 0], [40, 70, 1.8, 1], [12, 66, 1.4, 2], [52, 24, 1.6, 3], [30, 48, 1.2, 4]]
    .map(function (s) {
      return '<b style="left:' + s[0] + '%;top:' + s[1] + '%;--s:' + s[2] + 'px;--d:' + s[3] + '"></b>';
    }).join("");

  function wireThemeSwitch() {
    var form = document.querySelector('[data-md-component="palette"]');
    if (!form || form.parentNode.querySelector(".hwn-theme")) return;
    var light = form.querySelector('input[data-md-color-scheme="default"][data-md-color-media*="light"]');
    var dark = form.querySelector('input[data-md-color-scheme="slate"]');
    if (!light || !dark) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "hwn-theme";
    btn.setAttribute("role", "switch");
    btn.innerHTML =
      '<span class="hwn-theme__sky"><i class="hwn-theme__cloud"></i><i class="hwn-theme__cloud hwn-theme__cloud--2"></i>' +
      '<i class="hwn-theme__stars">' + STARS + '</i></span><span class="hwn-theme__knob"><i></i></span>';
    form.classList.add("hwn-palette-hidden");
    form.parentNode.insertBefore(btn, form.nextSibling);
    function sync() {
      var night = document.body.getAttribute("data-md-color-scheme") === "slate";
      btn.setAttribute("aria-checked", String(night));
      btn.setAttribute("aria-label", night ? "Switch to day mode" : "Switch to night mode");
      btn.title = btn.getAttribute("aria-label");
    }
    btn.addEventListener("click", function () {
      var input = document.body.getAttribute("data-md-color-scheme") === "slate" ? light : dark;
      var flip = function () {
        input.checked = true;
        input.dispatchEvent(new Event("change", { bubbles: true }));
        sync();
      };
      if (!document.startViewTransition || reduce.matches) { flip(); return; }
      // The new colours spread out in a circle from the switch. The switch and its knob are
      // named view-transition parts, so the browser animates them on the compositor instead of
      // freezing them inside the page snapshot (which is what made the knob stutter).
      var r = btn.getBoundingClientRect();
      var x = r.left + r.width / 2, y = r.top + r.height / 2;
      var html = document.documentElement;
      html.style.setProperty("--hwn-x", x + "px");
      html.style.setProperty("--hwn-y", y + "px");
      html.style.setProperty("--hwn-r", Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + "px");
      html.classList.add("hwn-vt");
      var vt = document.startViewTransition(flip);
      vt.finished.finally(function () { html.classList.remove("hwn-vt"); });
    });
    new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ["data-md-color-scheme"] });
    sync();
  }

  function init() {
    wireThemeSwitch();
    if (current) current.alive = false;
    var run = (current = { alive: true });
    if (!document.querySelector(".hwn-hero")) return;
    followSteps();
    wireInstall();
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
