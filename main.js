(function () {
  // ---- 言語：切り替えたら覚えておく。初めての訪問で日本語以外のブラウザなら英語ページへ ----
  var KEY = "nomadiary-lang";
  var isEn = document.documentElement.lang === "en";
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  if (!isEn && !saved) {
    var langs = navigator.languages || [navigator.language || ""];
    if (!/^ja/i.test(langs[0] || "")) { location.replace("en/"); return; }
  }
  var link = document.querySelector(".lang");
  if (link) link.addEventListener("click", function () {
    try { localStorage.setItem(KEY, link.dataset.lang); } catch (e) {}
  });
  try { localStorage.setItem(KEY, saved || (isEn ? "en" : "ja")); } catch (e) {}

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- 出発ボードのパタパタ ----
  var CHARS = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:—";
  function setFlaps(el, text, animate) {
    var len = Math.max(text.length, el.dataset.len ? +el.dataset.len : 0);
    el.dataset.len = len;
    while (el.children.length < len) el.appendChild(document.createElement("i"));
    var target = text.padEnd(len, " ");
    Array.prototype.forEach.call(el.children, function (cell, i) {
      var ch = target[i] || " ";
      if (!animate) { cell.textContent = ch; return; }
      var steps = 6 + Math.floor(Math.random() * 8) + i;
      (function tick(n) {
        if (n <= 0) { cell.textContent = ch; return; }
        cell.textContent = CHARS[Math.floor(Math.random() * CHARS.length)];
        setTimeout(function () { tick(n - 1); }, 45);
      })(steps);
    });
  }
  var flaps = document.querySelectorAll(".flaps");
  flaps.forEach(function (el) {
    el.dataset.len = el.classList.contains("dest") ? 10 : 5;
    var text = el.dataset.text; el.textContent = "";
    setFlaps(el, text, !reduce);
  });

  // ---- 最初の画面の写真を切り替え、ボードの1行目も合わせてめくる ----
  var slides = document.querySelectorAll(".slide");
  var leadTime = document.querySelector(".row.lead .time");
  var leadDest = document.querySelector(".row.lead .dest");
  var idx = 0;
  if (slides.length > 1 && !reduce) {
    setInterval(function () {
      slides[idx].classList.remove("on");
      idx = (idx + 1) % slides.length;
      var s = slides[idx];
      s.classList.add("on");
      if (leadTime) setFlaps(leadTime, s.dataset.time, true);
      if (leadDest) setFlaps(leadDest, s.dataset.dest, true);
    }, 6000);
  }

  // ---- ヘッダー：スクロールしたら背景をつける ----
  var top = document.querySelector(".top");
  function onScroll() {
    if (top) top.classList.toggle("solid", window.scrollY > 40);
    updateRoute();
  }

  // ---- 航路：物語の区間で、スクロールに合わせて飛行機を進める ----
  var story = document.querySelector(".story");
  var route = document.querySelector(".route");
  var fill = route && route.querySelector(".fill");
  var jet = route && route.querySelector(".jet");
  function updateRoute() {
    if (!story || !route) return;
    var r = story.getBoundingClientRect();
    var vh = window.innerHeight;
    var p = Math.min(1, Math.max(0, (vh * 0.15 - r.top) / (r.height - vh * 0.7)));
    var inView = r.top < vh * 0.5 && r.bottom > vh * 0.5;
    route.classList.toggle("on", inView);
    if (fill) fill.style.height = (p * 100) + "%";
    if (jet) jet.style.top = "calc(15vh + " + (p * 70) + "vh - 14px)";
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", updateRoute);
  onScroll();

  // ---- スクロールで、各ブロックをふわっと表示する ----
  var items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) { items.forEach(function (el) { el.classList.add("in"); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  items.forEach(function (el) { io.observe(el); });
})();
