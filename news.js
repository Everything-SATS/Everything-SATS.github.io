/* Everything SATS news banner (user, 2026-12-11: "a news banner at the top of
   the page, a ticker but holds more than 1 line").
   EDIT THE NEWS HERE: newest first. Each item can wrap to 2-3 lines.
   id must be unique; a new id at the top brings the banner back for anyone
   who closed it. Loaded by <script src="news.js"> at the start of <body>. */
var SATS_NEWS = [
  { id: "2026-12-12-shop", text: "<b>New: 📚 printed practice books</b> for every Year 6 SATs subject: reading, maths, and grammar, punctuation and spelling.", link: "shop.html", cta: "See the books" },
  { id: "2026-12-11-exam-technique", text: "<b>New: 🎯 Exam technique.</b> Tips for every SATs paper, the maths formulas to learn, and how to stay calm.", link: "exam-technique.html", cta: "Read the tips" },
  { id: "2026-12-11-every-word", text: "<b>Spelling Lab:</b> test yourself on <b>every word</b> in a list. Stop any time and carry on later.", link: "spelling-lab.html", cta: "Try it" },
  { id: "2026-12-11-lab-norepeat", text: "<b>Spelling Lab:</b> no word repeats until you've used the whole list, then it's jumbled for round 2.", link: "spelling-lab.html", cta: "Try it" },
  { id: "2026-12-11-lab", text: "<b>New: 🧪 Spelling Lab.</b> Five ways to practise spellings. Mix them to find what helps you remember best.", link: "spelling-lab.html", cta: "Open the Lab" },
  { id: "2026-12-11-fractions", text: "<b>Fractions:</b> type mixed numbers with a space, like <b>1 1/4</b>. Fractions now show stacked, so they're easy to read.", link: "arithmetic.html", cta: "Practise" },
  { id: "2026-11-30-reading-mocks", text: "<b>Reading mocks:</b> three full reading mock papers, with texts, questions and answers.", link: "mock-papers.html", cta: "See the mocks" },
  { id: "2026-11-22-colours", text: "<b>Reading colours:</b> 11 background colours to choose from, if white feels too bright.", link: "reading.html", cta: "Try them" }
];

(function () {
  var here = document.currentScript;
  if (!here || !SATS_NEWS.length) return;
  var KEY = "sats_news_closed";
  try { if (localStorage.getItem(KEY) === SATS_NEWS[0].id) return; } catch (e) {}

  var css = document.createElement("style");
  css.textContent =
    ".sn-bar{position:relative;z-index:50;background:#0f3d3b;color:#fff;padding:9px 12px;font-size:.92rem;line-height:1.5;box-shadow:0 2px 8px rgba(0,0,0,.18)}" +
    ".sn-in{max-width:860px;margin:0 auto;display:flex;align-items:flex-start;gap:12px}" +
    ".sn-tag{flex:0 0 auto;background:#f3c74f;color:#1E2A3A;font-weight:800;font-size:.72rem;letter-spacing:.06em;text-transform:uppercase;padding:4px 9px;border-radius:999px;align-self:flex-start;margin-top:2px}" +
    ".sn-win{position:relative;flex:1 1 auto;overflow:hidden;min-width:0;min-height:3em}" +
    ".sn-item{position:absolute;left:0;right:0;top:0;opacity:0;transform:translateY(100%);transition:transform .6s ease,opacity .6s ease}" +
    ".sn-item.on{opacity:1;transform:none}" +
    ".sn-item.off{opacity:0;transform:translateY(-100%)}" +
    ".sn-item b{font-weight:800;color:#ffe08a}" +
    ".sn-item a{color:#f3c74f;font-weight:800;white-space:nowrap;margin-left:4px}" +
    ".sn-ctl{flex:0 0 auto;display:flex;gap:4px;align-self:flex-start}" +
    ".sn-ctl button{font:inherit;background:rgba(255,255,255,.14);color:#fff;border:0;border-radius:8px;width:30px;height:28px;cursor:pointer;line-height:1}" +
    ".sn-ctl button:hover,.sn-ctl button:focus-visible{background:rgba(255,255,255,.3)}" +
    ".sn-count{font-size:.72rem;opacity:.75;align-self:center;min-width:2.6em;text-align:center}" +
    "@media (max-width:560px){.sn-bar{font-size:.84rem;padding:7px 8px 7px 10px}.sn-in{gap:7px}.sn-tag{display:none}.sn-count{display:none}}" +
    "@media (prefers-reduced-motion:reduce){.sn-item{transition:none}}" +
    "@media print{.sn-bar{display:none}}";
  document.head.appendChild(css);

  var bar = document.createElement("div");
  bar.className = "sn-bar";
  bar.setAttribute("role", "region");
  bar.setAttribute("aria-label", "What's new on Everything SATS");
  var html = '<div class="sn-in"><span class="sn-tag">What’s new</span><div class="sn-win" aria-live="polite">';
  for (var i = 0; i < SATS_NEWS.length; i++) {
    var n = SATS_NEWS[i];
    html += '<div class="sn-item' + (i === 0 ? " on" : "") + '"' + (i === 0 ? "" : ' aria-hidden="true"') + ">" + n.text +
      (n.link ? ' <a href="' + n.link + '" data-id="' + n.id + '">' + (n.cta || "More") + " →</a>" : "") + "</div>";
  }
  html += '</div><div class="sn-ctl"><span class="sn-count"></span>' +
    (SATS_NEWS.length > 1 ? '<button type="button" class="sn-prev" aria-label="Previous news">‹</button><button type="button" class="sn-next" aria-label="Next news">›</button>' : "") +
    '<button type="button" class="sn-close" aria-label="Hide the news until there is something new">✕</button></div></div>';
  bar.innerHTML = html;
  // a page without a <body> tag can leave this script in <head>; then wait for the body
  if (here.parentNode === document.body) here.parentNode.insertBefore(bar, here);
  else if (document.body) document.body.insertBefore(bar, document.body.firstChild);
  else { document.addEventListener("DOMContentLoaded", function () { document.body.insertBefore(bar, document.body.firstChild); fit(); }); }

  var items = bar.querySelectorAll(".sn-item"), count = bar.querySelector(".sn-count"), cur = 0, timer = null, paused = false;
  var win = bar.querySelector(".sn-win");
  // the window is as tall as the longest item, so the banner never jumps as items change
  function fit() { var h = 0; for (var k = 0; k < items.length; k++) h = Math.max(h, items[k].offsetHeight); win.style.height = h + "px"; }
  fit(); window.addEventListener("resize", fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  function show(k) {
    if (k === cur) return;
    var old = items[cur], neu = items[k];
    old.classList.remove("on"); old.classList.add("off"); old.setAttribute("aria-hidden", "true");
    neu.classList.remove("off"); neu.removeAttribute("aria-hidden");
    void neu.offsetWidth;                          // let the slide-in start from below
    neu.classList.add("on");
    setTimeout(function () { old.classList.remove("off"); }, 650);
    cur = k; label();
  }
  function label() { if (count) count.textContent = (cur + 1) + " / " + items.length; }
  function step(d) { show((cur + d + items.length) % items.length); }
  function start() { stop(); if (items.length > 1 && !paused) timer = setInterval(function () { step(1); }, 7000); }
  function stop() { if (timer) clearInterval(timer); timer = null; }
  label(); start();
  bar.addEventListener("mouseenter", function () { paused = true; stop(); });
  bar.addEventListener("mouseleave", function () { paused = false; start(); });
  bar.addEventListener("focusin", function () { paused = true; stop(); });
  bar.addEventListener("focusout", function () { paused = false; start(); });
  var prev = bar.querySelector(".sn-prev"), next = bar.querySelector(".sn-next");
  if (prev) prev.onclick = function () { step(-1); };
  if (next) next.onclick = function () { step(1); };
  bar.querySelector(".sn-close").onclick = function () {
    try { localStorage.setItem(KEY, SATS_NEWS[0].id); } catch (e) {}
    stop(); bar.remove();
    if (typeof gcEvent === "function") gcEvent("news/close");
  };
  bar.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[data-id]");
    if (a && typeof gcEvent === "function") gcEvent("news/click/" + a.getAttribute("data-id"));
  });
  document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else start(); });
})();
