/* StreamFlix landing page: release data, guided scroll, capsules. No dependencies, no tracking. */
(function () {
  "use strict";

  var REPO = "Haim098/streamflix-releases";
  // The list, not /releases/latest: a release can be for one platform only (the app's
  // tools/release.sh --skip-desktop / --skip-android), so each platform's download is taken from
  // the newest release that carries its installer. One API call, like /latest.
  var API = "https://api.github.com/repos/" + REPO + "/releases?per_page=30";
  var CACHE_KEY = "sf-release-v2";
  var STALE_MS = 3 * 24 * 60 * 60 * 1000; // if GitHub is unreachable, accept a cache up to 3 days old
  var platform = document.documentElement.getAttribute("data-platform") || "other";

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /* ---------- Live release data ---------- */
  function fmtSize(bytes) {
    if (!bytes || !isFinite(bytes)) return "";
    var mb = bytes / 1048576;
    return (mb < 100 ? mb.toFixed(1) : Math.round(mb)) + " MB";
  }
  function fmtDate(iso) {
    try {
      return new Date(iso).toLocaleDateString("he-IL", { day: "numeric", month: "long", year: "numeric" });
    } catch (e) { return ""; }
  }

  function readCache() {
    try {
      var raw = localStorage.getItem(CACHE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function writeCache(rel) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), rel: rel })); } catch (e) { /* private mode */ }
  }

  function fetchJson(url, ms) {
    var ctrl = typeof AbortController === "function" ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, ms);
    return fetch(url, { signal: ctrl ? ctrl.signal : undefined, headers: { Accept: "application/vnd.github+json" }, cache: "no-cache" })
      .then(function (r) {
        clearTimeout(timer);
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      }, function (e) { clearTimeout(timer); throw e; });
  }

  // Keep only the fields the page uses (also what goes into the cache).
  function slimOne(j) {
    return {
      tag: j.tag_name,
      url: typeof j.html_url === "string" && j.html_url.indexOf("https://github.com/") === 0 ? j.html_url : null,
      date: j.published_at || "",
      body: typeof j.body === "string" ? j.body.slice(0, 20000) : "",
      assets: j.assets.map(function (a) {
        return { name: String(a.name || ""), size: Number(a.size) || 0, digest: typeof a.digest === "string" ? a.digest : "" };
      }),
    };
  }

  // The newest published release overall (what's new) and per platform (its downloads).
  function slim(list) {
    if (!Array.isArray(list)) throw new Error("bad releases");
    var rels = list.filter(function (j) {
      return j && !j.draft && !j.prerelease && typeof j.tag_name === "string" && Array.isArray(j.assets);
    }).map(slimOne).sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
    function newestWith(re) {
      for (var i = 0; i < rels.length; i++) {
        if (rels[i].assets.some(function (a) { return re.test(a.name); })) return rels[i];
      }
      return null;
    }
    if (!rels.length) throw new Error("no release");
    return { newest: rels[0], android: newestWith(/\.apk$/i), windows: newestWith(/\.msi$/i) };
  }

  function loadRelease() {
    // Always ask GitHub first, so a new release shows up on the next visit; the stored copy is
    // only a fallback for when GitHub can't be reached (offline, rate limit).
    var c = readCache();
    return fetchJson(API, 4000).then(function (j) {
      var rel = slim(j);
      writeCache(rel);
      return rel;
    }).catch(function () {
      if (c && c.rel && Date.now() - c.t < STALE_MS) return c.rel;
      throw new Error("release unavailable");
    });
  }

  function ver(rel) { return rel ? rel.tag.replace(/^v/i, "") : ""; }

  // "0.13.2", or per platform once they differ ("Windows 0.13.1 · אנדרואיד 0.13.2"), this
  // device's platform first.
  function versionLabel(info) {
    var w = ver(info.windows), a = ver(info.android);
    if (!w || !a || w === a) return w || a;
    var win = "Windows " + w, and = "אנדרואיד " + a;
    return platform === "windows" ? win + " · " + and : and + " · " + win;
  }

  function applyRelease(info) {
    var byName = {};
    [[info.android, /\.apk$/i], [info.windows, /\.msi$/i]].forEach(function (p) {
      if (!p[0]) return;
      p[0].assets.forEach(function (a) { if (p[1].test(a.name)) byName[a.name] = { asset: a, tag: p[0].tag }; });
    });
    // /releases/latest/download/<name> 404s for a platform the latest release skipped: point each
    // link at the release that has the file.
    $all('a[href*="/releases/latest/download/"]').forEach(function (link) {
      var name = link.getAttribute("href").split("/").pop(), hit = byName[name];
      if (hit) link.href = "https://github.com/" + REPO + "/releases/download/" + encodeURIComponent(hit.tag) + "/" + encodeURIComponent(name);
    });
    $all("[data-size]").forEach(function (n) {
      var hit = byName[n.getAttribute("data-size")];
      if (!hit || !hit.asset.size) return;
      n.textContent = " · ";
      var bdi = el("bdi", null, fmtSize(hit.asset.size)); bdi.setAttribute("dir", "ltr");
      n.appendChild(bdi);
    });
    $all("[data-ver]").forEach(function (n) { var v = ver(info[n.getAttribute("data-ver")]); if (v) n.textContent = "גרסה " + v; });
    var vl = $("[data-version-line]"), label = versionLabel(info);
    if (vl && label) vl.textContent = "חינם, בלי פרסומות ובלי מעקב · גרסה " + label;
    var hashes = $("[data-hashes]");
    if (hashes) {
      var dl = $("dl", hashes), any = false;
      Object.keys(byName).forEach(function (name) {
        var m = /^sha256:([0-9a-f]{64})$/i.exec(byName[name].asset.digest);
        if (!m) return;
        dl.appendChild(el("dt", null, name)); dl.appendChild(el("dd", null, m[1])); any = true;
      });
      hashes.hidden = !any;
    }
    renderNotes(info.newest);
  }

  /* ---------- Release notes: each "- **title** – text" bullet is a row (textContent only) ---------- */
  function inline(parent, text) {
    var re = /(\*\*[^*]+\*\*|`[^`]+`)/g, last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) parent.appendChild(document.createTextNode(text.slice(last, m.index)));
      var tok = m[0];
      if (tok.charAt(0) === "`") parent.appendChild(el("code", null, tok.slice(1, -1)));
      else parent.appendChild(el("strong", null, tok.slice(2, -2)));
      last = m.index + tok.length;
    }
    if (last < text.length) parent.appendChild(document.createTextNode(text.slice(last)));
  }
  function renderNotes(rel) {
    var box = $("#notes"), when = $("[data-news-when]"), more = $("#more-notes");
    if (!box || !rel.body) return;
    $("[data-news-ver]").textContent = ver(rel);
    var rows = [], intro = [];
    rel.body.replace(/\r\n?/g, "\n").split("\n").forEach(function (line) {
      line = line.trim();
      var li = /^[-*]\s+(.*)$/.exec(line);
      if (li) {
        var m = /^\*\*(.+?)\*\*\s*(?:[–—:-]\s*)?(.*)$/.exec(li[1]);
        rows.push(m ? [m[1], m[2]] : ["", li[1]]);
      } else if (line && line.charAt(0) !== "#" && !rows.length) intro.push(line);
    });
    var d = fmtDate(rel.date);
    when.textContent = (d ? d + ". " : "") + intro.join(" ");
    if (!rows.length) return;
    rows.forEach(function (r, i) {
      var n = el("div", "note"), h = el("h3", null, r[0]), p = el("p");
      inline(p, r[1]);
      n.appendChild(h); n.appendChild(p);
      if (i > 3) n.hidden = true;
      box.appendChild(n);
    });
    if (rows.length > 4) {
      more.hidden = false;
      more.addEventListener("click", function () { $all(".note", box).forEach(function (n) { n.hidden = false; }); more.hidden = true; });
    }
  }

  /* ---------- Capsules ---------- */
  function select(group, pill) {
    $all(".pill", group).forEach(function (b) {
      b.classList.toggle("on", b === pill);
      if (b.tagName === "BUTTON") b.setAttribute("aria-pressed", b === pill ? "true" : "false");
    });
  }
  var timer = 0;
  var sw = $("#switch"), plat = $("#plat"), nav = $("#nav"), demo = window.SFDemo;
  $all(".pill", sw).forEach(function (b) { b.addEventListener("click", function () { clearTimeout(timer); if (demo) demo.device(b.getAttribute("data-dev")); select(sw, b); }); });
  $("#device").addEventListener("pointerdown", function () { clearTimeout(timer); });
  $("#device").addEventListener("sfdemo", function (e) { select(sw, $('[data-dev="' + e.detail.device + '"]', sw)); });
  function pane(p) {
    select(plat, $('[data-pane="' + p + '"]', plat));
    $all(".pane").forEach(function (n) { n.classList.toggle("on", n.getAttribute("data-p") === p); });
  }
  $all(".pill", plat).forEach(function (b) { b.addEventListener("click", function () { pane(b.getAttribute("data-pane")); }); });
  pane(platform === "android" ? "android" : "windows");

  /* ---------- Guided scroll: the step in the middle of the reading area drives the device ---------- */
  var steps = $all(".step"), tour = $("#tour"), now = "home";
  function isSmall() { return window.innerWidth < 900; }
  function show(name) {
    now = name;
    steps.forEach(function (s) { s.classList.toggle("now", s.getAttribute("data-step") === name); });
    select(tour, $('[data-go="' + name + '"]', tour));
  }
  function onScroll() {
    var small = isSmall();
    if (!small) {
      // Desktop: the step in the middle of the reading area drives the device.
      var pick = steps[0];
      steps.forEach(function (s) { if (!s.classList.contains("only-phone") && s.getBoundingClientRect().top < window.innerHeight * 0.55) pick = s; });
      var name = pick.getAttribute("data-step");
      if (name !== now) {
        show(name);
        clearTimeout(timer);
        timer = setTimeout(function () { if (demo) demo.step(now); }, 160);
      }
    }
    document.documentElement.classList.toggle("past", window.scrollY > 90);
    var sec = "room";
    ["download", "news"].forEach(function (id) { if ($("#" + id).getBoundingClientRect().top < window.innerHeight * 0.5) sec = id; });
    var a = $('[data-sec="' + sec + '"]', nav);
    if (!a.classList.contains("on")) select(nav, a);
  }

  /* ---------- Phones: the capsule under the device chooses what it shows ---------- */
  var ORDER = ["home", "play", "subs", "sync", "offline"];
  function go(name) { if (name === now) return; show(name); clearTimeout(timer); if (demo) demo.step(name); }
  $all(".pill", tour).forEach(function (b) { b.addEventListener("click", function () { go(b.getAttribute("data-go")); }); });
  $("#full-open").addEventListener("click", function () { if (demo) demo.open(); });
  $("#full-close").addEventListener("click", function () { if (demo) demo.close(); });
  $("#device").addEventListener("sfclose", function () { if (isSmall()) { show("home"); if (demo) demo.step("home"); } });
  // A sideways swipe on the caption goes to the next / previous one (RTL: right = next).
  var sx = null, sy = 0;
  steps.forEach(function (s) {
    if (s.classList.contains("first")) return;
    s.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    s.addEventListener("touchend", function (e) {
      if (sx === null || !isSmall()) return;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
      var i = ORDER.indexOf(now) + (dx > 0 ? 1 : -1);
      if (ORDER[i]) go(ORDER[i]);
    }, { passive: true });
  });
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  show("home");
  onScroll();

  if (typeof fetch === "function") {
    loadRelease().then(applyRelease).catch(function () { /* offline or rate-limited: the static links stay */ });
  }
})();
