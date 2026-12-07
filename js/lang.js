/* Picks the page's language before vici.js starts: ?lang=de or ?lang=en in the address, else the
 * visitor's last choice (stored under "pi.lang", the only key of the page's own), else English. A German
 * browser's first visit opens in English too. The page carries one How it works guide per language: this
 * script leaves data-vc-guide-auto only on the guide in the page's language, so that is the one vici.js
 * opens by itself, and shows only that guide's header button. A plain script at the end of the body,
 * not deferred: it has to run after the guides are parsed and before vici.js.
 */
(function () {
  "use strict";
  // The one place that touches the stored language choice: js/i18n/index.js reads and writes it through
  // these two functions, so Vici's storage check allows this file alone (--storage-allow js/lang.js).
  var KEY = "pi.lang";
  window.piLangStore = {
    read: function () { try { return window.localStorage.getItem(KEY); } catch (e) { return null; } },
    write: function (value) { try { window.localStorage.setItem(KEY, value); } catch (e) { /* storage blocked: the choice lasts this page only */ } }
  };
  var lang = "en";
  try {
    var asked = new URLSearchParams(window.location.search).get("lang");
    if (asked === "de" || asked === "en") lang = asked;
    else if (window.piLangStore.read() === "de") lang = "de";
  } catch (e) {
    /* no URLSearchParams or storage is blocked: English */
  }
  var root = document.documentElement;
  root.setAttribute("lang", lang === "de" ? "de" : "en-GB");
  root.setAttribute("data-lang", lang);
  ["en", "de"].forEach(function (l) {
    var guide = document.getElementById("guide-" + l);
    if (guide && l !== lang) guide.removeAttribute("data-vc-guide-auto");
    var opener = document.querySelector('[data-vc-guide-open="guide-' + l + '"]');
    if (opener) opener.hidden = l !== lang;
  });
  // vici.js opens a guide by itself once per browser tab and notes that per guide, under
  // "vc-guide:<path>#<id>". The two guides are one guide in two languages: once either has opened in
  // this tab, a reload in the other language doesn't open it again.
  try {
    var seen = function (l) { return "vc-guide:" + window.location.pathname + "#guide-" + l; };
    if (window.sessionStorage.getItem(seen(lang === "de" ? "en" : "de"))) window.sessionStorage.setItem(seen(lang), "1");
  } catch (e) {
    /* storage blocked: vici.js opens the guide, as it does without storage */
  }
  // The loading screen carries its words in both languages; the page's language shows.
  var boot = document.querySelectorAll("[data-boot-lang]");
  for (var i = 0; i < boot.length; i++) boot[i].hidden = boot[i].getAttribute("data-boot-lang") !== lang;
})();
