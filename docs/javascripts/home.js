// Home page motion: replay the "Three lines" output, and fade sections in as they scroll into view.
// Everything here is decoration. Without JavaScript, or with reduced motion, the page shows the
// final state.
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Each step lights one line of the script (0-based, blank lines count) and prints its output.
  var STEPS = [
    { line: 2, out: ["[x] Interrupting U-Boot autoboot", "[+] Interrupting U-Boot autoboot: got prompt b'=> '"] },
    { line: 3, out: ["SF: Detected w25q128 with page size 256 Bytes, erase size 4 KiB, total 16 MiB",
                     "SF: 16777216 bytes @ 0x0 Read: OK"] },
    { line: 4, progress: "Dumping 0x1000000 bytes from 0x82000000",
      out: ["[+] Dumping 0x1000000 bytes from 0x82000000: 16777216 bytes"] },
  ];

  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function bar(pct) {
    var n = Math.round(pct / 5);
    return "[" + "#".repeat(n) + " ".repeat(20 - n) + "] " + String(pct).padStart(3) + "%";
  }

  async function play(demo, run) {
    var body = demo.querySelector(".hwn-term__body code");
    var lines = demo.querySelectorAll(".hwn-demo__code code > span");
    var term = demo.querySelector(".hwn-term");
    if (!body || !lines.length) return;
    while (run.alive) {
      body.textContent = "";
      term.classList.add("is-running");
      for (var s of STEPS) {
        lines.forEach(function (l, i) { l.classList.toggle("hwn-live", i === s.line); });
        await sleep(700);
        if (s.progress) {
          var row = document.createElement("span");
          body.appendChild(row);
          for (var p = 0; p <= 100 && run.alive; p += 4) {
            row.textContent = "[x] " + s.progress + "  " + bar(p) + "\n";
            await sleep(45);
          }
          row.remove();
        }
        for (var text of s.out) {
          if (!run.alive) return;
          if (text.startsWith("[x]")) {
            var tmp = document.createElement("span");
            tmp.textContent = text + "\n";
            body.appendChild(tmp);
            await sleep(500);
            tmp.remove();
            continue;
          }
          var el = document.createElement("span");
          el.className = text.startsWith("[+]") ? "hwn-ok" : "";
          el.textContent = text + "\n";
          body.appendChild(el);
          await sleep(350);
        }
      }
      lines.forEach(function (l) { l.classList.remove("hwn-live"); });
      term.classList.remove("is-running");
      await sleep(3500);
    }
  }

  var current = null;

  function init() {
    if (current) current.alive = false;
    current = { alive: true };
    var reveal = document.querySelectorAll(".hwn-reveal, .hwn-cards > ul > li");
    if (reduce.matches || !("IntersectionObserver" in window)) {
      reveal.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    var run = current;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        io.unobserve(e.target);
        if (e.target.classList.contains("hwn-demo")) play(e.target, run);
      });
    }, { threshold: 0.25 });
    reveal.forEach(function (el, i) {
      el.classList.add("hwn-will-reveal");
      el.style.setProperty("--hwn-i", i % 6);
      io.observe(el);
    });
  }

  if (window.document$) window.document$.subscribe(init);
  else document.addEventListener("DOMContentLoaded", init);
})();
