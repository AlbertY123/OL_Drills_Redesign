/* ════════════════════════════════════════════════════════════════════
   OL DRILLS — shared runtime
   ────────────────────────────────────────────────────────────────────
   A non-invasive enhancement layer loaded by every drill page. The
   original exercises drive feedback through blocking window.alert()
   calls; here we intercept those and render elegant, non-blocking
   toasts and a styled score modal instead — without touching any of
   the per-question answer keys embedded in the markup.

   It also adds Enter-to-submit on answer fields and a slim progress
   rail that tracks how many questions have been answered.
   ════════════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  /* ---- Toast host --------------------------------------------------- */
  var toastWrap = null;
  function toastHost() {
    if (!toastWrap) {
      toastWrap = document.createElement("div");
      toastWrap.className = "ol-toast-wrap";
      document.body.appendChild(toastWrap);
    }
    return toastWrap;
  }

  function toast(message, kind, ttl) {
    var el = document.createElement("div");
    el.className = "ol-toast ol-" + kind;
    el.textContent = message;
    toastHost().appendChild(el);
    var life = ttl || 2600;
    setTimeout(function () {
      el.classList.add("ol-out");
      el.addEventListener("animationend", function () { el.remove(); });
    }, life);
    // Keep at most a few toasts on screen.
    var live = toastWrap.querySelectorAll(".ol-toast:not(.ol-out)");
    if (live.length > 3) live[0].remove();
  }

  /* ---- Score modal -------------------------------------------------- */
  function verdict(pct) {
    if (pct >= 100) return ["Excellent!", "A flawless performance — perfectly done."];
    if (pct >= 80)  return ["Well done!", "Strong work. Mastery is within reach."];
    if (pct >= 60)  return ["Good progress", "Review the misses and try again."];
    if (pct >= 40)  return ["Keep practising", "Revisit the chapter vocabulary and retry."];
    return ["Try again", "Don't be discouraged — practice makes the master."];
  }

  function scoreModal(score, total) {
    var pct = total ? Math.round((score / total) * 100) : 0;
    var v = verdict(pct);
    var R = 60, C = 2 * Math.PI * R, off = C * (1 - pct / 100);

    var back = document.createElement("div");
    back.className = "ol-modal-backdrop";
    back.innerHTML =
      '<div class="ol-modal" role="dialog" aria-modal="true" aria-label="Your score">' +
        '<div class="ol-modal-crest">— Result —</div>' +
        '<div class="ol-modal-ring">' +
          '<svg width="132" height="132" viewBox="0 0 132 132">' +
            '<circle cx="66" cy="66" r="60" fill="none" stroke="rgba(212,175,55,0.12)" stroke-width="6"/>' +
            '<circle cx="66" cy="66" r="60" fill="none" stroke="url(#olGrad)" stroke-width="6" ' +
              'stroke-linecap="round" stroke-dasharray="' + C.toFixed(1) + '" ' +
              'stroke-dashoffset="' + C.toFixed(1) + '" class="ol-ring-fill"/>' +
            '<defs><linearGradient id="olGrad" x1="0" y1="0" x2="1" y2="1">' +
              '<stop offset="0" stop-color="#c93a52"/><stop offset="0.5" stop-color="#d4af37"/>' +
              '<stop offset="1" stop-color="#ffd86b"/></linearGradient></defs>' +
          '</svg>' +
          '<div><span class="ol-modal-score">' + score + '</span>' +
          '<span class="ol-modal-total">/' + total + '</span></div>' +
        '</div>' +
        '<div class="ol-modal-msg">' + v[0] + '</div>' +
        '<div class="ol-modal-sub">' + v[1] + '<br>Remember to record this score on your homework form.</div>' +
        '<button class="ol-modal-close" type="button">Continue</button>' +
      '</div>';
    document.body.appendChild(back);

    // Animate the ring once painted.
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        var ring = back.querySelector(".ol-ring-fill");
        if (ring) {
          ring.style.transition = "stroke-dashoffset 1.1s cubic-bezier(.2,.9,.3,1.2)";
          ring.style.strokeDashoffset = off.toFixed(1);
        }
      });
    });

    function close() {
      back.classList.add("ol-out");
      back.addEventListener("animationend", function () { back.remove(); });
    }
    back.querySelector(".ol-modal-close").addEventListener("click", close);
    back.addEventListener("click", function (e) { if (e.target === back) close(); });
    document.addEventListener("keydown", function esc(e) {
      if (e.key === "Escape") { close(); document.removeEventListener("keydown", esc); }
    });
    back.querySelector(".ol-modal-close").focus();
  }

  /* ---- Intercept the legacy alert() feedback ------------------------ */
  var nativeAlert = window.alert.bind(window);
  window.alert = function (message) {
    var msg = String(message == null ? "" : message);
    var score = msg.match(/scored\s+(\d+)\s*\/\s*(\d+)/i);
    if (score) { scoreModal(+score[1], +score[2]); return; }

    var low = msg.toLowerCase();
    if (/^\s*recte|bene/.test(low)) { toast("recte! bene!", "correct"); return; }
    if (low.indexOf("non recte") !== -1) { toast("non recte", "wrong"); return; }
    if (low.indexOf("hint") !== -1) { toast(msg.replace(/^hint:\s*/i, ""), "hint", 4200); return; }
    if (msg.length <= 40 && /[a-z]/i.test(msg)) { toast(msg, "reveal", 3400); return; }
    // Anything unexpected falls back to the native dialog.
    nativeAlert(message);
    updateProgress();
  };

  /* ---- Progress rail ------------------------------------------------ */
  var rail = null;
  function ensureRail() {
    if (rail || !document.getElementById("questions")) return;
    rail = document.createElement("div");
    rail.className = "ol-progress-rail";
    rail.innerHTML = '<span class="ol-progress-fill"></span>';
    document.body.appendChild(rail);
  }
  function questionTotal() {
    var t = document.getElementById("questions");
    if (t && t.rows) return t.rows.length;
    return document.querySelectorAll('[id^="displayGrade"],[id^="displayRight"]').length;
  }
  function answeredCount() {
    var done = {};
    document.querySelectorAll('[id^="displayGrade"],[id^="displayRight"],[id^="displayWrong"]')
      .forEach(function (el) {
        if (el.textContent.trim()) {
          var n = el.id.replace(/\D+/g, "");
          done[n] = true;
        }
      });
    return Object.keys(done).length;
  }
  function updateProgress() {
    ensureRail();
    if (!rail) return;
    var total = questionTotal();
    var pct = total ? Math.min(100, (answeredCount() / total) * 100) : 0;
    rail.querySelector(".ol-progress-fill").style.width = pct + "%";
  }

  /* ---- Enter-to-submit on answer fields ----------------------------- */
  function wireKeyboard() {
    document.querySelectorAll('input[id^="answerField"]').forEach(function (field) {
      field.addEventListener("keydown", function (e) {
        if (e.key !== "Enter") return;
        e.preventDefault();
        var n = field.id.replace(/\D+/g, "");
        var btn = document.getElementById("testAnswer" + n);
        if (btn && !btn.disabled) btn.click();
      });
    });
  }

  /* ---- Track answers via the buttons users actually click ----------- */
  function wireProgress() {
    if (!document.getElementById("questions")) return;
    document.addEventListener("click", function (e) {
      var t = e.target;
      if (t && t.tagName === "INPUT" &&
          (t.type === "button" || t.id.indexOf("testAnswer") === 0 ||
           t.id.indexOf("primaryButton") === 0 || t.id.indexOf("secondaryButton") === 0)) {
        setTimeout(updateProgress, 0);
      }
    });
  }

  /* ---- Graceful image fallback ------------------------------------- */
  /* Many illustrations live on third-party academic servers that suffer
     link-rot. Rather than show a broken-image icon, any picture that
     fails to load quietly removes itself (and an emptied cell), so the
     page always looks intact regardless of which hosts are up. */
  function dropImage(img) {
    var cell = img.closest("td, p, figure, div") || img.parentNode;
    img.remove();
    if (cell && cell !== document.body && !cell.querySelector("img") &&
        !cell.querySelector("input, button, a, table") &&
        cell.textContent.trim() === "") {
      cell.style.display = "none";
    }
  }
  function wireImages() {
    document.querySelectorAll("img").forEach(function (img) {
      if (img.complete) {
        if (img.naturalWidth === 0) dropImage(img);
      } else {
        img.addEventListener("error", function () { dropImage(img); });
      }
    });
  }

  function init() {
    wireKeyboard();
    wireProgress();
    wireImages();
    updateProgress();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
