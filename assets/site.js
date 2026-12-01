/* StreamFlix landing page: release data, the device switch, the sheets. No dependencies, no tracking. */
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
    $all("[data-ver]").forEach(function (n) { var v = ver(info[n.getAttribute("data-ver")]); if (v) n.textContent = " · גרסה " + v; });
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
    var box = $("#notes"), when = $("[data-news-when]");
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
    when.textContent = "גרסה " + ver(rel) + (d ? ", " + d : "") + ". " + intro.join(" ");
    rows.forEach(function (r) {
      var n = el("div", "note"), p = el("p");
      if (r[0]) n.appendChild(el("h3", null, r[0]));
      inline(p, r[1]);
      n.appendChild(p);
      box.appendChild(n);
    });
  }

  /* ---------- Phone / computer ---------- */
  var sw = $("#switch"), demo = window.SFDemo;
  function mark(dev) {
    $all(".pill", sw).forEach(function (b) {
      var on = b.getAttribute("data-dev") === dev;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }
  $all(".pill", sw).forEach(function (b) { b.addEventListener("click", function () { if (demo) demo.device(b.getAttribute("data-dev")); }); });
  $("#device").addEventListener("sfdemo", function (e) { mark(e.detail.device === "desktop" ? "desktop" : "phone"); });
  $("#full-close").addEventListener("click", function () { if (demo) demo.close(); });

  /* ---------- Sheets ---------- */
  function openSheet(id) {
    var d = document.getElementById(id);
    if (!d || typeof d.showModal !== "function" || d.open) return;
    d.showModal();
    $(".sheet-body", d).scrollTop = 0;
  }
  $("#s-install").classList.add("wide");
  if (platform === "android") $("#s-install .sheet-body").insertBefore($('#s-install [data-plat="android"]'), $('#s-install [data-plat="windows"]'));
  $all("[data-open]").forEach(function (b) { b.addEventListener("click", function () { openSheet(b.getAttribute("data-open")); }); });
  $all(".sheet").forEach(function (d) {
    d.addEventListener("click", function (e) { if (e.target === d || e.target.closest("[data-close]")) d.close(); });
  });
  // The download starts; the steps for installing it open with it.
  $all(".cta [data-file]").forEach(function (a) { a.addEventListener("click", function () { setTimeout(function () { openSheet("s-install"); }, 500); }); });

  /* Desktop: the buttons sit right under the text, whatever its height. */
  function placeCta() {
    var get = $(".get"), copy = $(".copy");
    if (getComputedStyle($(".page")).display !== "grid") { get.style.removeProperty("--cta-y"); return; }
    var c = copy.getBoundingClientRect(), box = copy.lastElementChild.offsetHeight ? copy.lastElementChild : $(".lede");
    var mid = (c.top + c.bottom) / 2, y = box.getBoundingClientRect().bottom + (window.innerHeight < 480 ? 16 : 32) + get.offsetHeight / 2 - mid;
    get.style.setProperty("--cta-y", Math.round(y) + "px");
  }
  window.addEventListener("resize", placeCta);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeCta);
  placeCta();

  if (typeof fetch === "function") {
    loadRelease().then(applyRelease).catch(function () { /* offline or rate-limited: the static links stay */ });
  }
})();
