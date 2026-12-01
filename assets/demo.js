/* The live StreamFlix demo: the app's phone, tablet and Windows screens in one device.
 * Films: Blender's open movies (CC BY). The film that plays is the Sintel trailer. No dependencies. */
(function () {
  "use strict";

  var host = document.getElementById("device");
  if (!host) return;
  var D = "assets/demo/";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Icons (core-ui CapsuleIcons) ---------- */
  var P = {
    layers: '<path d="M12 4l8 4.5-8 4.5-8-4.5zM4 13l8 4.5 8-4.5M4 17l8 4.5 8-4.5"/>',
    movie: '<rect x="3.5" y="10" width="17" height="10" rx="1.5"/><path d="M3.6 10L18.9 5.9 18 2.6 2.7 6.7zM7.4 5.7l2.3 3M12.3 4.4l2.3 3"/>',
    tv: '<rect x="3" y="7.5" width="18" height="12.5" rx="2"/><path d="M8.5 3.5l3.5 4 3.5-4"/>',
    grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
    home: '<path d="M4 11l8-7 8 7v8.5a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    mark: '<path d="M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1z"/>',
    flame: '<path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/>',
    down: '<path d="M12 4v12M6.5 11l5.5 5.5 5.5-5.5M5 20h14"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8h.01"/>',
    back: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    fwd: '<path d="M14.5 6l-6 6 6 6"/>',
    caret: '<path d="M6 9.5l6 6 6-6"/>',
    star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9 6.8 19.7l1-5.9L3.5 9.7l5.9-.8z"/>',
    list: '<path d="M4 7h11M4 12h11M4 17h11M19.5 7h.01M19.5 12h.01M19.5 17h.01"/>',
    subs: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M7 12.5h4M14 12.5h3M7 15.5h10"/>',
    tune: '<path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2"/><circle cx="9" cy="16" r="2"/>',
    vol: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
    mute: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16 9.5l5 5M21 9.5l-5 5"/>',
    speed: '<path d="M4.5 17.5a8.5 8.5 0 1 1 15 0M12 14.5l3.5-4.5"/>',
    close: '<path d="M7 7l10 10M17 7L7 17"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    fs: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
    rew: '<path d="M12 4.5a8 8 0 1 1-7.6 5.5M12 1.5v6l-4-3z"/>',
    ffw: '<path d="M12 4.5a8 8 0 1 0 7.6 5.5M12 1.5v6l4-3z"/>',
    play: '<path d="M7 4.5v15l13-7.5z"/>',
    pause: '<path d="M6.5 5h3.6v14H6.5zM13.9 5h3.6v14h-3.6z"/>'
  };
  function ic(n, c) {
    if (n === "play" || n === "pause") c = (c || "") + " f";
    return '<svg class="ic ' + (c || "") + '" viewBox="0 0 24 24" aria-hidden="true">' + P[n] + "</svg>";
  }

  /* ---------- Catalogue ---------- */
  // id, title, year, minutes, rating, genres, kind, focus x% of the backdrop in a tall crop
  var F = [
    [593048, "אביב", 2019, 8, "7.6", "פנטזיה · אנימציה · הרפתקאות", "m", 50, "רועה צעירה והכלב שלה יוצאים לפגוש את רוחות היער הקדומות, כדי שהחורף ייגמר והאביב יגיע."],
    [45745, "Sintel", 2010, 14, "7.3", "אנימציה · פנטזיה · הרפתקאות", "m", 74, "לוחמת נודדת מתיידדת עם גור דרקונים. כשהוא נחטף היא יוצאת למסע ארוך כדי להשיב אותו, ומגלה שהמחיר גבוה משחשבה."],
    [1062079, "Charge", 2022, 4, "7.1", "אנימציה · אקשן", "m", 42, "בעולם קפוא שבו האנרגיה נגמרה, לוחם זקן פורץ למפעל סוללות אוטומטי ונתקל במי ששומר עליו."],
    [891761, "אימת הפטריות", 2021, 11, "7.7", "אימה · קומדיה · אנימציה", "m", 52, "בריטניה של שנות השמונים. חבורת בני נוער יוצאת ליער מבודד ופוגשת יצורי פטריות שלווים. בהתחלה."],
    [358332, "Cosmos Laundromat", 2015, 12, "6.4", "אנימציה · פנטזיה", "m", 50, "על אי שומם, כבשה בשם פרנק פוגשת איש מכירות מוזר שמציע לה מתנה: חיים שלמים, שוב ושוב, בעולמות אחרים."],
    [133701, "דמעות של פלדה", 2012, 12, "5.8", "מדע בדיוני", "m", 55, "קבוצה של לוחמים ומדענים נאספת באמסטרדם לביים מחדש רגע מהעבר, בניסיון נואש להציל את העולם מרובוטים."],
    [717986, "מרוץ לקפה", 2020, 3, "7.6", "אנימציה", "m", 70, "אישה צעירה, מתודלקת בקפאין, רצה דרך הזיכרונות המתוקים והמרירים של אהבה שנגמרה."],
    [457784, "סוכן 327: מבצע מספרה", 2017, 4, "6.9", "אקשן · קומדיה", "m", 40, "סוכן 327 עוקב אחרי רמז אל מספרה מפוקפקת באמסטרדם, ולא יודע שמישהו כבר מחכה לו שם."],
    [1687677, "Singularity", 2026, 6, "8.5", "מדע בדיוני · פנטזיה", "m", 50, "בימים הראשונים של היקום, יצור קטן שביתו נבלע מוצא מקלט אצל יצורים זוהרים."],
    [615324, "HERO", 2018, 4, "6.9", "אנימציה", "m", 72, "גיבור אחד, מבחן אחד, ושאלה: מה זה להיות גיבור."],
    [1177628, "Wing It!", 2023, 4, "7.0", "קומדיה · אנימציה", "m", 50, "מהנדס קפדן מקבל ביקור לא רצוי של טייס בהתהוות, ושניהם מוצאים את עצמם באוויר."],
    [10378, "Big Buck Bunny", 2008, 8, "6.5", "קומדיה · משפחה", "m", 36, "ארנב ענק וטוב לב מחליט, אחרי פרובוקציה אחת יותר מדי, להחזיר לשלושה מכרסמים מציקים."],
    [9761, "חלום של פילים", 2006, 11, "5.8", "מדע בדיוני", "m", 60, "שתי דמויות נעות בתוך מכונה אינסופית, עד לרגע אחד שמשנה את כל מה שחשבו עליה."],
    [1395042, "Project Gold", 2024, 4, "6.0", "אנימציה", "m", 50, "צלילה אל מעמקים זהובים."],
    [420577, "Glass Half", 2015, 4, "6.2", "קומדיה", "m", 50, "שני מבקרי אמנות חובבים מתווכחים בלהט בגלריה, עד שהם מוצאים יצירה שאפשר להסכים עליה."],
    [253774, "Caminandes: Gran Dillama", 2013, 3, "7.1", "קומדיה · משפחה", "s", 50, "קורו הלאמה מגלה שהדשא תמיד ירוק יותר מעבר לגדר."],
    [406956, "Caminandes: Llamigos", 2016, 3, "6.6", "קומדיה · משפחה", "s", 45, "חורף בפטגוניה, האוכל מתמעט, וקורו נלחם בפינגווין על הגרגר האחרון."],
    [253777, "Caminandes: Llama Drama", 2013, 2, "6.7", "קומדיה · משפחה", "s", 50, "קורו רוצה להגיע לצד השני של הכביש."],
    [498482, "The Daily Dweebs", 2017, 1, "6.6", "קומדיה", "s", 45, "עלילותיו של דיקסי, חיית מחמד בפרבר אמריקאי של שנות החמישים."]
  ];
  var BACK = [593048, 45745, 1062079, 891761, 358332, 133701, 717986, 457784, 1687677, 615324, 1177628, 10378, 9761, 253774, 406956, 498482];
  var films = {};
  F.forEach(function (a) {
    films[a[0]] = { id: a[0], t: a[1], y: a[2], r: a[3], v: a[4], g: a[5], k: a[6], x: a[7], ov: a[8], p: D + "p" + a[0] + ".webp", b: BACK.indexOf(a[0]) >= 0 ? D + "b" + a[0] + ".webp" : D + "p" + a[0] + ".webp" };
  });
  var HEROES = [593048, 1062079, 45745, 891761];
  var CW = { 45745: 44, 891761: 70, 253774: 25, 457784: 86, 1177628: 60, 717986: 33, 133701: 12 };
  var ROWS = [
    ["אנימציה", [717986, 1177628, 1395042, 615324, 10378, 420577, 593048]],
    ["מדע בדיוני ופנטזיה", [1687677, 358332, 9761, 133701, 1062079, 593048]]
  ];
  var TOP = [593048, 1687677, 891761, 1062079, 457784, 45745, 358332, 133701, 717986, 406956];
  var GENRES = [["אקשן", 457784, "122,31,43"], ["הרפתקאות", 593048, "31,63,122"], ["אנימציה", 717986, "79,42,122"], ["קומדיה", 1177628, "107,74,31"], ["משפחה", 10378, "46,107,74"], ["אימה", 891761, "31,107,114"], ["פנטזיה", 358332, "122,63,31"], ["מדע בדיוני", 1687677, "60,74,94"]];
  var CUES = {
    he: [[11.6, 15, "מה מביא אותך לארץ שומרי השער?"], [18.2, 20.9, "אני מחפשת מישהו."], [36.3, 39.2, "מסע מסוכן לציידת בודדה."], [41.4, 44.4, "אני לבד מאז שאני זוכרת את עצמי."]],
    en: [[11.6, 15, "What brings you to the land of the gatekeepers?"], [18.2, 20.9, "I'm searching for someone."], [36.3, 39.2, "A dangerous quest for a lone hunter."], [41.4, 44.4, "I've been alone for as long as I can remember."]]
  };

  /* ---------- State ---------- */
  var S = { device: "phone", tab: "home", filter: "all", genre: null, detail: 0, player: false, panel: null, seg: "list", q: "", qual: "1080p", qm: false, sub: "he", size: 24, off: 0, ctl: true, mine: [45745, 593048, 1062079, 1687677, 891761, 717986, 358332], warm: [593048] };
  var dl = 42;

  /* ---------- Shell ---------- */
  host.innerHTML =
    '<div class="dev" role="region" aria-label="הדגמה פעילה של StreamFlix"><div class="dev-shell"></div><div class="dev-base"></div><div class="dev-screen"><div class="app">' +
    '<div class="browse"><div class="view"></div><div class="heads"></div><nav class="pills bar" aria-label="ניווט באפליקציה"></nav><div class="detail-host"></div></div>' +
    '<div class="player"><video playsinline muted preload="none" poster="' + D + 'poster.webp?v=2"></video><div class="subs" aria-live="off"></div><div class="pc"></div><div class="panel-host"></div></div>' +
    '<div class="toast" role="status"></div></div></div></div>';
  var dev = host.firstChild, app = q(".app"), screen = q(".dev-screen"), view = q(".view"), heads = q(".heads"), bar = q(".bar"), dhost = q(".detail-host");
  var player = q(".player"), video = q("video"), subs = q(".subs"), pc = q(".pc"), phost = q(".panel-host"), toastEl = q(".toast");
  function q(s, r) { return (r || host).querySelector(s); }
  function qa(s, r) { return Array.prototype.slice.call((r || host).querySelectorAll(s)); }

  function pill(icon, label, on, act) { return '<button type="button" class="pill' + (on ? " on" : "") + '" data-a="' + act + '" aria-label="' + label + '"' + (on ? ' aria-pressed="true"' : "") + ">" + ic(icon) + "<span>" + label + "</span></button>"; }
  function poster(id, p) { var f = films[id]; return '<button type="button" class="poster" data-a="open:' + id + '" aria-label="' + f.t + '"><img src="' + f.p + '" alt="" loading="lazy" draggable="false">' + (p ? '<span class="prog" style="--p:' + p + '%"></span>' : "") + "</button>"; }
  function rail(title, inner, cls) { return '<div class="' + (cls || "") + '"><div class="rowh">' + title + ic("fwd", "s") + '</div><div class="rail' + (title.indexOf("10") === 0 ? " t10r" : "") + '">' + inner + "</div></div>"; }
  function kindOk(id) { return S.filter === "all" || S.filter === "cats" || films[id].k === S.filter; }
  function meta(f) { return "<span>" + f.y + "</span><span>★ " + f.v + "</span><span>" + f.r + " דק׳</span>"; }

  /* ---------- Screens ---------- */
  var heroI = 0;
  function heroHtml() {
    var f = films[HEROES[heroI]];
    return '<section class="hero">' + HEROES.map(function (id, i) { return '<img class="hero-img' + (i === heroI ? " on" : "") + '" src="' + films[id].b + '" style="object-position:' + films[id].x + '% 30%" alt="" draggable="false">'; }).join("") +
      '<div class="hc">' + heroText(f) + "</div></section>";
  }
  function heroText(f) {
    return "<h3>" + f.t + '</h3><div class="meta">' + meta(f) + '</div><p class="ov">' + f.ov + '</p><div class="btns"><button type="button" class="abtn white" data-a="play:' + f.id + '">' + ic("play", "s") + 'נגן</button><button type="button" class="abtn glass" data-a="open:' + f.id + '">' + ic("info", "s") + "פרטים</button></div>";
  }
  function homeHtml() {
    if (S.filter === "cats" && !S.genre) {
      return '<div class="gap"></div><h3 class="h-page">קטגוריות</h3><div class="tiles">' + GENRES.map(function (g, i) { return '<button type="button" class="tile" data-a="genre:' + i + '" style="--h:' + g[2] + '"><img src="' + D + "s" + g[1] + '.webp" alt="" loading="lazy"><span>' + g[0] + "</span></button>"; }).join("") + '</div><div class="tail"></div>';
    }
    if (S.genre !== null && S.filter === "cats") {
      var name = GENRES[S.genre][0];
      var ids = F.filter(function (a) { return a[5].indexOf(name) >= 0; }).map(function (a) { return a[0]; });
      return '<div class="gap"></div><h3 class="h-page">' + name + '</h3><div class="grid">' + ids.map(function (i) { return poster(i); }).join("") + '</div><div class="tail"></div>';
    }
    var cw = Object.keys(CW).filter(kindOk), top = TOP.filter(kindOk);
    return (S.filter === "s" ? '<div class="gap"></div>' : heroHtml()) +
      rail("המשך צפייה", cw.map(function (i) { return poster(i, CW[i]); }).join(""), "row-after-hero") +
      rail("10 המובילים היום", top.map(function (i, n) { return '<div class="t10"><b>' + (n + 1) + "</b>" + poster(i) + "</div>"; }).join("")) +
      (S.filter === "s" ? rail("סדרות קצרות", F.filter(function (a) { return a[6] === "s"; }).map(function (a) { return poster(a[0]); }).join("")) :
        ROWS.map(function (r) { return rail(r[0], r[1].map(function (i) { return poster(i); }).join("")); }).join("")) + '<div class="tail"></div>';
  }
  function searchHtml() {
    var t = S.q.trim().toLowerCase();
    if (!t) return '<div class="gap"></div><div class="rowh" style="margin-top:0">חיפושים פופולריים</div><div class="grid">' + [1687677, 891761, 593048, 457784, 1062079, 45745].map(function (i) { return poster(i); }).join("") + '</div><div class="tail"></div>';
    var hit = F.filter(function (a) { return (a[1] + " " + a[5] + " " + a[2]).toLowerCase().indexOf(t) >= 0; });
    if (!hit.length) return '<div class="gap"></div><div class="empty"><span>' + ic("search") + "</span><h4>לא מצאנו תוצאות</h4>נסו למשל Sintel, אביב או קומדיה</div>";
    return '<div class="gap"></div><div class="grid">' + hit.map(function (a) { return poster(a[0]); }).join("") + '</div><div class="tail"></div>';
  }
  function lrow(id, dot, text, bar, icon, act) {
    var f = films[id];
    return '<div class="lrow"><button type="button" data-a="open:' + id + '" aria-label="' + f.t + '"><img src="' + f.p + '" alt=""></button><div class="lm"><div class="lt">' + f.t + '</div><div class="ls"><span class="dot ' + dot + '"></span><span' + (bar ? ' data-dl="' + bar + '"' : "") + ">" + text + "</span></div>" + (bar ? '<div class="lbar"><i data-dlbar="' + bar + '"></i></div>' : "") + '</div><button type="button" class="rb" data-a="' + act + '" aria-label="' + (icon === "play" ? "נגן" : "השהיה") + '">' + ic(icon, "s") + "</button></div>";
  }
  function mineHtml() {
    if (S.seg === "list") return '<div class="gap"></div>' + (S.mine.length ? '<div class="grid">' + S.mine.map(function (i) { return poster(i); }).join("") + "</div>" : '<div class="empty"><span>' + ic("mark") + "</span><h4>הרשימה ריקה</h4>הוסיפו סרט מדף הפרטים</div>") + '<div class="tail"></div>';
    if (S.seg === "warm") return '<div class="gap"></div><div class="lst">' + S.warm.map(function (i) { return lrow(i, "ok", "מוכן לניגון מיידי", 0, "play", "play:" + i); }).join("") + '</div><div class="tail"></div>';
    return '<div class="gap"></div><div class="lst"><h4 class="lh">פעילות</h4>' + lrow(891761, "", "", "a", dlPaused ? "play" : "pause", "dlpause") + lrow(1687677, "", "", "b", "pause", "noop") +
      '<h4 class="lh">הושלמו</h4>' + lrow(45745, "ok", "הושלם · " + ltr("1.2 GB"), 0, "play", "play:45745") + lrow(457784, "ok", "הושלם · " + ltr("840 MB"), 0, "play", "play:457784") + lrow(593048, "ok", "הושלם · " + ltr("1.1 GB"), 0, "play", "play:593048") + '</div><div class="tail"></div>';
  }
  function ltr(t) { return '<bdi dir="ltr">' + t + "</bdi>"; }
  var dlPaused = false;
  function paintDl() {
    [["a", dl, 1.6], ["b", dl * 0.38, 2.4]].forEach(function (x) {
      var t = q('[data-dl="' + x[0] + '"]'), b = q('[data-dlbar="' + x[0] + '"]');
      if (!t) return;
      t.innerHTML = (x[0] === "a" && dlPaused ? "מושהה" : "יורד") + " · " + ltr(Math.round(x[1]) + "%") + " · " + ltr((x[2] * x[1] / 100).toFixed(1) + " / " + x[2].toFixed(1) + " GB");
      b.style.transform = "scaleX(" + x[1] / 100 + ")";
    });
  }
  setInterval(function () {
    if (S.tab !== "mine" || S.seg !== "down" || S.player || dlPaused) return;
    dl = dl >= 99 ? 12 : dl + 0.35;
    paintDl();
  }, 180);

  function headHtml() {
    var winTab = S.tab === "home" ? (S.filter === "all" ? "home" : S.filter) : S.tab;
    var win = '<div class="winbar"><span class="wm"><img class="lg" src="assets/logo.png" alt="">StreamFlix</span>' +
      [["home", "בית", "tab:home"], ["s", "סדרות", "filter:s"], ["m", "סרטים", "filter:m"], ["cats", "קטגוריות", "filter:cats"], ["mine", "שלי", "tab:mine"]].map(function (x) { return '<button type="button" class="' + (winTab === x[0] ? "on" : "") + '" data-a="' + x[2] + '">' + x[1] + "</button>"; }).join("") +
      '<span class="end"><button type="button" data-a="tab:search" aria-label="חיפוש">' + ic("search") + '</button><img src="' + D + 'avatar.webp" alt=""><button type="button" class="winx" data-a="closefull" aria-label="סגירה">' + ic("close") + '</button></span></div>';
    var h = "";
    if (S.tab === "home") {
      h = '<header class="hd"><div class="pills">' + (S.genre !== null && S.filter === "cats" ? '' : "") + pill("layers", "הכל", S.filter === "all", "filter:all") + pill("movie", "סרטים", S.filter === "m", "filter:m") + pill("tv", "סדרות", S.filter === "s", "filter:s") + "<i></i>" + pill("grid", S.genre !== null ? GENRES[S.genre][0] : "קטגוריות", S.filter === "cats", "filter:cats") + '</div><button type="button" class="disc" data-a="profile" aria-label="פרופיל"><img src="' + D + 'avatar.webp" alt=""></button></header>';
    } else if (S.tab === "search") {
      h = '<header class="hd keep"><label class="field' + (S.q ? " has" : "") + '"><span class="sp">' + ic("search") + '<span>חיפוש</span></span><input type="text" inputmode="search" autocomplete="off" placeholder="סרט, ז׳אנר, שנה…" aria-label="חיפוש בהדגמה"></label></header>';
    } else {
      h = '<header class="hd keep"><div class="pills">' + pill("mark", "הרשימה שלי", S.seg === "list", "seg:list") + pill("flame", "חימומים", S.seg === "warm", "seg:warm") + pill("down", "הורדות", S.seg === "down", "seg:down") + "</div></header>";
    }
    return win + h;
  }

  /* Pills animate only if the same elements stay: swap the "on" class when the set is unchanged. */
  var headKey = "";
  function drawHead() {
    var key = S.tab + "|" + S.genre;
    if (headKey === key) {
      qa("[data-a]", heads).forEach(function (b) {
        var a = b.getAttribute("data-a"), w = b.parentNode.className.indexOf("winbar") >= 0, on = false;
        if (a === "filter:" + S.filter) on = S.tab === "home";
        if (a === "seg:" + S.seg) on = true;
        if (w && a === "tab:" + S.tab) on = S.tab !== "home" || S.filter === "all";
        b.classList.toggle("on", on);
      });
    } else {
      headKey = key;
      heads.innerHTML = headHtml();
      var inp = q("input", heads);
      if (inp) { inp.value = S.q; inp.addEventListener("input", function () { S.q = inp.value.slice(0, 60); inp.closest(".field").classList.toggle("has", !!S.q); view.innerHTML = searchHtml(); }); }
    }
    if (!bar.firstChild) bar.innerHTML = pill("home", "בית", true, "tab:home") + pill("search", "חיפוש", false, "tab:search") + pill("mark", "שלי", false, "tab:mine");
    qa(".pill", bar).forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-a") === "tab:" + S.tab); });
  }
  function draw(keepScroll) {
    var top = view.scrollTop;
    view.className = "view" + (S.tab === "home" ? "" : " keep");
    view.innerHTML = S.tab === "home" ? homeHtml() : S.tab === "search" ? searchHtml() : mineHtml();
    view.scrollTop = keepScroll ? top : 0;
    drawHead();
    paintDl();
  }
  function drawDetail(fresh) {
    var f = films[S.detail];
    if (!f) { dhost.innerHTML = ""; return; }
    var listed = S.mine.indexOf(f.id) >= 0, warm = S.warm.indexOf(f.id) >= 0, cw = CW[f.id];
    var old = q(".detail-scroll", dhost), y = old && !fresh ? old.scrollTop : 0;
    dhost.innerHTML = '<div class="detail"' + (fresh ? "" : ' style="animation:none"') + '><div class="detail-scroll"><div class="dh"><img src="' + f.b + '" alt="" style="object-position:' + f.x + '% 30%"></div><div class="db"><h3>' + f.t + '</h3><div class="meta">' + meta(f) + '<span class="cert">14+</span></div><div class="gn">' + f.g + '</div><div class="btns"><button type="button" class="abtn white" data-a="play:' + f.id + '">' + ic("play", "s") + (cw ? "המשך" : "נגן") + '</button><button type="button" class="abtn glass" data-a="download">' + ic("down", "s") + 'הורדה</button><button type="button" class="qual" data-a="qm">' + ic("caret", "xs") + S.qual + "</button>" +
      (S.qm ? '<div class="menu qm">' + [["4K", "2160p"], ["1080p", "HD"], ["720p", "חסכוני"]].map(function (x) { return '<button type="button" class="' + (S.qual === x[0] ? "on" : "") + '" data-a="qual:' + x[0] + '"><span>' + x[0] + "</span><small>" + x[1] + "</small></button>"; }).join("") + "</div>" : "") +
      '</div><div class="acts"><button type="button" class="act' + (listed ? " on" : "") + '" data-a="listed">' + ic("mark") + 'הרשימה שלי</button><button type="button" class="act" data-a="sources">' + ic("list") + 'מקורות</button><button type="button" class="act' + (warm ? " on" : "") + '" data-a="warm">' + ic("flame") + 'חימום</button><button type="button" class="act" data-a="rate">' + ic("star") + 'דירוג</button></div><p class="ov">' + f.ov + '</p></div><div class="more-like">' + rail("עוד כמו זה", TOP.filter(function (i) { return i !== f.id; }).slice(0, 8).map(function (i) { return poster(i); }).join("")) + '</div><div class="tail"></div></div><button type="button" class="ib" data-a="back" aria-label="חזרה">' + ic("back") + "</button></div>";
    q(".detail-scroll", dhost).scrollTop = y;
  }

  /* ---------- Player ---------- */
  var src = D + "sintel.mp4?v=2", START = 22.5, loaded = false;
  // Loading also parks the film on its first frame, so pressing play only has to start it.
  function loadVideo() { if (loaded) return; loaded = true; video.src = src; video.preload = "auto"; pendingT = START; video.load(); }
  // In the background once the page is done. Not on data saver or a slow network: there it waits
  // for a sign of interest (pointer over the device, a touch, full screen).
  function loadLater() {
    var net = navigator.connection || {};
    if (net.saveData || /(^|-)(2g|3g)$/.test(net.effectiveType || "")) return;
    if (window.requestIdleCallback) requestIdleCallback(loadVideo, { timeout: 2000 }); else setTimeout(loadVideo, 600);
  }
  if (document.readyState === "complete") setTimeout(loadLater, 0); else window.addEventListener("load", loadLater);
  ["pointerenter", "touchstart", "focusin"].forEach(function (e) { dev.addEventListener(e, loadVideo, { passive: true }); });
  function fmt(s) { s = Math.max(0, s | 0); return ((s / 60) | 0) + ":" + ("0" + s % 60).slice(-2); }
  pc.innerHTML = '<div class="pt"><button type="button" data-a="sound" aria-label="קול" class="snd"></button><div><b>Sintel</b><small>הטריילר הרשמי · 2010</small></div><button type="button" data-a="exit" aria-label="יציאה מהנגן">' + ic("close") + '</button></div>' +
    '<div class="pm"><button type="button" class="sk" data-a="skip:-10" aria-label="10 שניות אחורה">' + ic("rew") + '<b>10</b></button><button type="button" class="pp" data-a="pp" aria-label="נגן או השהה"></button><button type="button" class="sk" data-a="skip:10" aria-label="10 שניות קדימה">' + ic("ffw") + '<b>10</b></button></div>' +
    '<div class="pb"><div class="seek" role="slider" tabindex="0" aria-label="מיקום בסרט" aria-valuemin="0" aria-valuemax="52" aria-valuenow="0"><i></i></div><span class="tm">0:52</span></div>' +
    '<div class="pl"><button type="button" data-a="speed">' + ic("speed", "s") + '<span class="spd">מהירות (x1)</span></button><button type="button" data-a="fit">' + ic("fs", "s") + 'קנה מידה</button><button type="button" data-a="subs" class="sb">' + ic("subs", "s") + "אודיו וכתוביות</button></div>";
  var seek = q(".seek", pc), pp = q(".pp", pc), snd = q(".snd", pc), tm = q(".tm", pc);
  function drawPlay() { pp.innerHTML = ic(video.paused ? "play" : "pause"); snd.innerHTML = ic(video.muted ? "mute" : "vol"); }
  ["play", "pause", "volumechange"].forEach(function (e) { video.addEventListener(e, drawPlay); });
  video.addEventListener("ended", function () { video.currentTime = START; tryPlay(); });
  function tryPlay() { var p = video.play(); if (p && p.catch) p.catch(function () { drawPlay(); }); }
  function dur() { return isFinite(video.duration) && video.duration ? video.duration : 52; }
  function seekTo(t) { pendingT = t; if (video.readyState > 0) { video.currentTime = t; pendingT = null; } paintPlayer(); }
  var pendingT = null, looping = true;
  video.addEventListener("loadedmetadata", function () { if (pendingT !== null) { video.currentTime = pendingT; pendingT = null; } });
  function paintPlayer() {
    if (!S.player) return;
    if (looping && !video.paused && pendingT === null && video.currentTime > 45.6) seekTo(START);
    var t = pendingT !== null ? pendingT : video.currentTime;
    seek.style.setProperty("--p", (t / dur() * 100).toFixed(2) + "%");
    seek.setAttribute("aria-valuenow", Math.round(t));
    tm.textContent = fmt(dur() - t);
    var c = S.sub === "off" ? [] : CUES[S.sub].filter(function (x) { return t - S.off >= x[0] && t - S.off < x[1]; });
    var text = c.length ? c[0][2] : S.panel && S.sub !== "off" ? (S.sub === "he" ? "כך ייראו הכתוביות" : "Subtitles look like this") : "";
    if (subs.textContent !== text) subs.textContent = text;
  }
  setInterval(paintPlayer, 100);
  var ctlT = 0;
  function controls(on, hold) {
    S.ctl = on;
    player.classList.toggle("ctl", on);
    clearTimeout(ctlT);
    if (on && !hold) ctlT = setTimeout(function () { if (!S.panel && !video.paused) controls(false); }, 3200);
  }
  function drawPanel(fresh) {
    q(".sb", pc).classList.toggle("on", !!S.panel);
    player.classList.toggle("pan", !!S.panel);
    if (!S.panel) { phost.innerHTML = ""; return; }
    var body = "";
    if (S.panel === "subs") body = [["off", "כבוי", ""], ["he", "עברית", "סונכרן אוטומטית"], ["en", "English", ""]].map(function (o) { return '<button type="button" class="opt' + (S.sub === o[0] ? " on" : "") + '" data-a="sub:' + o[0] + '"><span>' + o[1] + "</span><small>" + o[2] + "</small></button>"; }).join("");
    else if (S.panel === "tune") body = '<div class="set"><span>גודל</span><div class="stp"><button type="button" data-a="size:-2" aria-label="הקטנה">' + ic("minus", "s") + "</button><span>" + Math.round(S.size / 24 * 100) + '%</span><button type="button" data-a="size:2" aria-label="הגדלה">' + ic("plus", "s") + '</button></div></div><div class="set"><span>תזמון</span><div class="stp"><button type="button" data-a="off:-0.5" aria-label="מוקדם יותר">' + ic("minus", "s") + "</button><span>" + (S.off > 0 ? "+" : "") + S.off.toFixed(1) + 's</span><button type="button" data-a="off:0.5" aria-label="מאוחר יותר">' + ic("plus", "s") + "</button></div></div>";
    else body = '<button type="button" class="opt' + (video.muted ? "" : " on") + '" data-a="snd:1"><span>אנגלית · סטריאו</span></button><button type="button" class="opt' + (video.muted ? " on" : "") + '" data-a="snd:0"><span>ללא קול</span></button>';
    var head = q(".panel .pills");
    if (head && !fresh) {
      qa(".pill", head).forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-a") === "panel:" + S.panel); });
      q(".panel-body").innerHTML = body;
    } else {
      phost.innerHTML = '<div class="panel"><div class="pills">' + pill("subs", "כתוביות", S.panel === "subs", "panel:subs") + pill("tune", "התאמה", S.panel === "tune", "panel:tune") + pill("vol", "אודיו", S.panel === "audio", "panel:audio") + '</div><div class="panel-body">' + body + "</div></div>";
    }
    controls(true, true);
  }
  function openPlayer(at) {
    loadVideo();
    if (at != null) seekTo(at);
    if (!S.player) { S.player = true; S.panel = null; drawPanel(); app.classList.add("in-player"); bare(); layout(true); }
    tryPlay(); controls(true); paintPlayer(); emit();
  }
  function closePlayer() {
    if (!S.player) return;
    S.player = false; S.panel = null; drawPanel(); video.pause();
    app.classList.remove("in-player"); bare(); layout(true); emit();
  }
  function drag(e) { var r = seek.getBoundingClientRect(); var k = cur && cur.rot ? (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width; seekTo(Math.max(0, Math.min(1, k)) * dur()); controls(true); }
  seek.addEventListener("pointerdown", function (e) { seek.setPointerCapture(e.pointerId); drag(e); e.stopPropagation(); });
  seek.addEventListener("pointermove", function (e) { if (e.buttons) drag(e); });
  seek.addEventListener("keydown", function (e) { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { seekTo(Math.max(0, Math.min(dur(), video.currentTime + (e.key === "ArrowRight" ? 5 : -5)))); e.preventDefault(); } });

  /* ---------- Toast ---------- */
  var toastT = 0;
  function toast(t) { toastEl.textContent = t; toastEl.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove("on"); }, 2400); }

  /* ---------- Actions ---------- */
  var SPD = [1, 1.25, 1.5, 0.75];
  function act(a) {
    var i = a.indexOf(":"), n = i < 0 ? a : a.slice(0, i), v = i < 0 ? "" : a.slice(i + 1);
    if (n === "tab") { S.tab = v; S.filter = "all"; S.genre = null; S.detail = 0; drawDetail(); draw(); }
    else if (n === "filter") { var same = S.tab === "home"; S.tab = "home"; S.filter = v; S.genre = null; S.detail = 0; drawDetail(); draw(); if (!same) drawHead(); }
    else if (n === "genre") { S.genre = +v; draw(); }
    else if (n === "seg") { S.seg = v; draw(); }
    else if (n === "open") { S.detail = +v; S.qm = false; drawDetail(true); }
    else if (n === "back") { S.detail = 0; drawDetail(); }
    else if (n === "play") { if (+v !== 45745) toast("בהדגמה מתנגן הטריילר של Sintel"); openPlayer(null); }
    else if (n === "qm") { S.qm = !S.qm; drawDetail(); }
    else if (n === "qual") { S.qual = v; S.qm = false; drawDetail(); }
    else if (n === "listed") { var k = S.mine.indexOf(S.detail); if (k < 0) S.mine.unshift(S.detail); else S.mine.splice(k, 1); toast(k < 0 ? "נוסף לרשימה שלי" : "הוסר מהרשימה שלי"); drawDetail(); if (S.tab === "mine") draw(true); }
    else if (n === "warm") { var w = S.warm.indexOf(S.detail); if (w < 0) S.warm.unshift(S.detail); else S.warm.splice(w, 1); toast(w < 0 ? "מתחמם. הניגון יתחיל מיד" : "החימום בוטל"); drawDetail(); if (S.tab === "mine") draw(true); }
    else if (n === "download") toast("ההורדה נוספה לתור");
    else if (n === "sources") toast("נבחר המקור המתאים ביותר");
    else if (n === "rate") toast("תודה, נתאים לך המלצות");
    else if (n === "profile") toast("מי צופה?");
    else if (n === "dlpause") { dlPaused = !dlPaused; draw(true); }
    else if (n === "exit") closePlayer();
    else if (n === "closefull") closeFull();
    else if (n === "pp") { if (video.paused) tryPlay(); else video.pause(); controls(true, video.paused); }
    else if (n === "skip") { seekTo(Math.max(0, Math.min(dur() - 0.5, video.currentTime + +v))); controls(true); }
    else if (n === "sound") { video.muted = !video.muted; controls(true); }
    else if (n === "snd") { video.muted = v === "0"; drawPanel(); }
    else if (n === "speed") { var s = SPD[(SPD.indexOf(video.playbackRate) + 1) % SPD.length]; video.playbackRate = s; q(".spd", pc).textContent = "מהירות (x" + s + ")"; controls(true); }
    else if (n === "fit") { video.style.objectFit = video.style.objectFit === "cover" ? "contain" : "cover"; controls(true); }
    else if (n === "subs") { S.panel = S.panel ? null : "subs"; drawPanel(true); if (!S.panel) controls(true); paintPlayer(); }
    else if (n === "panel") { S.panel = v; drawPanel(); }
    else if (n === "sub") { S.sub = v; drawPanel(); paintPlayer(); }
    else if (n === "size") { S.size = Math.max(16, Math.min(44, S.size + +v)); applySize(); drawPanel(); paintPlayer(); }
    else if (n === "off") { S.off = Math.max(-5, Math.min(5, Math.round((S.off + +v) * 10) / 10)); drawPanel(); paintPlayer(); }
  }
  function applySize() { app.style.setProperty("--sub", S.size * (S.device === "phone" ? 1 : 1.3)); }

  var swiped = false;
  dev.addEventListener("click", function (e) {
    if (small() && !full) { openFull(); return; }
    if (e.isTrusted) { dev.classList.add("is-live"); dev.classList.add("touched"); if (e.target.closest(".seek, .sk")) looping = false; }
    if (swiped) { swiped = false; return; }
    var b = e.target.closest("[data-a]");
    if (b) { act(b.getAttribute("data-a")); return; }
    if (S.player && e.target.closest(".player") && !e.target.closest(".panel, .seek")) {
      if (S.panel) { S.panel = null; drawPanel(); controls(true); } else controls(!S.ctl);
    } else if (S.qm) { S.qm = false; drawDetail(); }
  });
  dev.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") dev.classList.remove("is-live"); });
  dev.addEventListener("pointerdown", function (e) { if (e.pointerType === "mouse") dev.classList.add("is-live"); });
  document.addEventListener("pointerdown", function (e) { if (!dev.contains(e.target)) dev.classList.remove("is-live"); });

  /* Slide a finger along any capsule: the pill under it becomes the chosen one (as in the app). */
  var slide = null;
  document.addEventListener("pointerdown", function (e) { var t = e.target.closest && e.target.closest(".pills"); var rot = t && cur && cur.rot && dev.contains(t); slide = t && !(small() && !full && e.pointerType !== "mouse") ? { t: t, rot: rot, x: rot ? e.clientY : e.clientX, on: false } : null; swiped = false; });
  document.addEventListener("pointercancel", function () { slide = null; });
  document.addEventListener("pointermove", function (e) {
    if (!slide || !e.buttons) return;
    var px = slide.rot ? e.clientY : e.clientX;
    if (!slide.on && Math.abs(px - slide.x) < 8) return;
    slide.on = true;
    var tr = slide.t.isConnected ? slide.t : null;
    if (!tr) { slide = null; return; }
    var hit = Array.prototype.slice.call(tr.querySelectorAll(".pill")).filter(function (b) { var r = b.getBoundingClientRect(); return slide.rot ? px >= r.top && px <= r.bottom : px >= r.left && px <= r.right; })[0];
    if (hit && !hit.classList.contains("on")) { var go = hit.getAttribute("data-a"); if (go && dev.contains(hit)) { act(go); } else hit.click(); swiped = dev.contains(hit); }
  });
  document.addEventListener("pointerup", function () { slide = null; setTimeout(function () { swiped = false; }, 30); });

  /* ---------- Device sizes and the morph between them ---------- */
  var cur = null, raf = 0, boxEl = host;
  function target() {
    var W = boxEl.clientWidth, H = boxEl.clientHeight, narrow = W < 560;
    var d = S.device, v, pad, r, max = 1;
    if (full) {
      host.classList.remove("crop");
      if ((S.player || d === "desktop") && H > W) { var vh = d === "desktop" ? 460 : 390, sr = W / vh; return { w: Math.round(H / sr), h: vh, s: sr, p: 0, r: 0, rot: 1 }; }
      var sc = d === "phone" && H > W ? W / 390 : d === "desktop" ? Math.min(1, H / 460) : S.player && H < 390 ? H / 390 : 1;
      return { w: Math.round(W / sc), h: Math.round(H / sc), s: sc, p: 0, r: 0, rot: 0 };
    }
    var crop = d === "phone" && !S.player && small() && H > W * 0.6 && H < 860;
    host.classList.toggle("crop", crop);
    if (crop) {
      // Phones: at least 62% of the width; whatever does not fit fades out at the bottom.
      var cs = Math.max(Math.min(W * 0.62, 300) / 410, Math.min(H / 864, 0.96));
      return { w: 390, h: 844, s: cs, p: 10 * cs, r: 46 * cs, rot: 0 };
    }
    if (d === "phone" && !S.player) { v = [390, 844]; pad = 10; r = 46; max = 1.25; }
    else if (d === "phone") { v = narrow ? [680, 320] : [844, 390]; pad = 10; r = 46; max = 1; }
    else if (d === "tablet") { v = narrow ? [760, 540] : [1000, 690]; pad = 22; r = 40; }
    else { v = narrow ? [800, 490] : [1080, 660]; pad = 12; r = 16; }
    var wide = d === "desktop" ? 1.1 : 1, extra = d === "desktop" ? 18 : 0;
    var s = Math.min((W / wide) / (v[0] + 2 * pad), (H - extra) / (v[1] + 2 * pad), max);
    return { w: v[0], h: v[1], s: s, p: pad * s, r: r * s, rot: 0 };
  }
  function apply(c) {
    cur = c;
    var dw = c.w * c.s + 2 * c.p, dh = c.h * c.s + 2 * c.p;
    dev.style.width = (c.rot ? dh : dw) + "px"; dev.style.height = (c.rot ? dw : dh) + "px";
    q(".dev-shell").style.borderRadius = c.r + c.p * 0.6 + "px";
    screen.style.inset = c.p + "px"; screen.style.borderRadius = c.r * 0.86 + "px";
    app.style.touchAction = c.rot ? "none" : "";
    app.style.width = c.w + "px"; app.style.height = c.h + "px"; app.style.transform = (c.rot === 1 ? "translateX(" + dh + "px) rotate(90deg) " : "") + "scale(" + c.s + ")";
  }
  function bez(t) { return 1 - Math.pow(1 - t, 3.2); }
  function layout(animate) {
    var to = target();
    if (!(to.s > 0)) return;
    ["phone", "tablet", "desktop"].forEach(function (d) { dev.classList.toggle("is-" + d, S.device === d); });
    applySize();
    cancelAnimationFrame(raf);
    if (!animate || !cur || reduce || document.hidden || full || cur.rot) { dev.classList.remove("is-morphing"); apply(to); return; }
    var from = cur, t0 = performance.now(), ms = 620;
    dev.classList.add("is-morphing");
    raf = requestAnimationFrame(function step(now) {
      var t = Math.min(1, Math.max(0, (now - t0) / ms)), k = bez(t), c = {};
      for (var key in to) c[key] = from[key] + (to[key] - from[key]) * k;
      apply(c);
      if (t < 1) raf = requestAnimationFrame(step); else { dev.classList.remove("is-morphing"); }
      if (t > 0.72) dev.classList.remove("is-morphing");
    });
    setTimeout(function () { if (document.hidden) { cancelAnimationFrame(raf); dev.classList.remove("is-morphing"); apply(target()); } }, ms + 60);
  }
  if ("ResizeObserver" in window) new ResizeObserver(function () { layout(false); }).observe(boxEl);
  else window.addEventListener("resize", function () { layout(false); });

  /* A sideways app does not get the browser's own scrolling in the right direction: do it here. */
  var ts = null, glide = 0;
  app.addEventListener("touchstart", function (e) {
    cancelAnimationFrame(glide); ts = null;
    if (!cur || !cur.rot || e.touches.length !== 1 || !e.target.closest) return;
    var p = e.target.closest(".pills, .seek, .panel"); if (p) return;
    ts = { v: e.target.closest(".view, .detail-scroll"), h: e.target.closest(".rail"), x: e.touches[0].clientX, y: e.touches[0].clientY, vx: 0, vy: 0, axis: "" };
  }, { passive: true });
  app.addEventListener("touchmove", function (e) {
    if (!ts || !cur.rot) return;
    var t = e.touches[0], dx = t.clientX - ts.x, dy = t.clientY - ts.y;
    if (!ts.axis) { if (Math.abs(dx) + Math.abs(dy) < 8) return; ts.axis = Math.abs(dx) > Math.abs(dy) ? "v" : "h"; }
    ts.x = t.clientX; ts.y = t.clientY;
    if (ts.axis === "v" && ts.v) { ts.v.scrollTop += dx / cur.s; ts.vx = dx / cur.s; }
    if (ts.axis === "h" && ts.h) { ts.h.scrollLeft -= dy / cur.s; ts.vy = dy / cur.s; }
    if (e.cancelable) e.preventDefault();
  }, { passive: false });
  app.addEventListener("touchend", function () {
    if (!ts || !ts.axis) { ts = null; return; }
    var m = ts; ts = null;
    (function step() {
      m.vx *= 0.94; m.vy *= 0.94;
      if (m.axis === "v" && m.v) m.v.scrollTop += m.vx; else if (m.h) m.h.scrollLeft -= m.vy;
      if (Math.abs(m.vx) + Math.abs(m.vy) > 0.4 && !reduce) glide = requestAnimationFrame(step);
    })();
  });

  /* ---------- Full screen (phones): the preview opens as an app that fills the screen ---------- */
  var full = false, pushed = false;
  function bare() { document.documentElement.classList.toggle("bare", full && (S.player || S.device === "desktop")); app.classList.toggle("is-full", full); }
  function small() { return window.innerWidth < 900; }
  function openFull() {
    if (full) return;
   
    loadVideo();
    full = true;
    S.panel = null; drawPanel();
    if (S.device !== "desktop") S.device = Math.min(window.innerWidth, window.innerHeight) >= 600 ? "tablet" : "phone";
    document.documentElement.classList.add("full");
    bare();
    layout(false);
    if (S.player) controls(true);
    try { history.pushState({ sfdemo: 1 }, ""); pushed = true; } catch (e) { pushed = false; }
  }
  function endFull() {
    if (!full) return;
    closePlayer();
    full = false; pushed = false;
    if (S.device === "tablet") S.device = "phone";
    if (S.tab !== "home" || S.filter !== "all") act("tab:home"); else if (S.detail) { S.detail = 0; drawDetail(); }
    view.scrollTop = 0;
    document.documentElement.classList.remove("full"); bare();
    layout(false);
    emit();
  }
  function closeFull() { if (full && pushed) history.back(); else endFull(); }
  window.addEventListener("popstate", endFull);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && full) closeFull(); });

  function setDevice(d) {
    if (S.device === d) return;
    var mid = S.player && !video.paused;
    S.device = d;
    layout(true);
    if (mid) { toast("ממשיכים מ-" + fmt(video.currentTime)); controls(true); }
    emit();
  }

  /* ---------- Hero rotation: the light in the room follows the film ---------- */
  setInterval(function () {
    if (reduce || document.hidden || S.player || S.detail || S.tab !== "home" || (S.filter !== "all" && S.filter !== "m") || dev.classList.contains("is-live")) return;
    var imgs = qa(".hero-img", view), box = q(".hc", view);
    if (!imgs.length) return;
    heroI = (heroI + 1) % HEROES.length;
    imgs.forEach(function (m, i) { m.classList.toggle("on", i === heroI); });
    box.innerHTML = heroText(films[HEROES[heroI]]);
  }, 6500);

  /* ---------- Room light ---------- */
  var glow = document.getElementById("glow"), gx = glow && glow.getContext("2d", { alpha: false });
  var gimgs = {};
  function gimg(u) { if (!gimgs[u]) { gimgs[u] = new Image(); gimgs[u].src = u; } return gimgs[u]; }
  function light(alpha) {
    if (!gx) return;
    var el, w, h;
    if (S.player && video.readyState > 1) { el = video; w = video.videoWidth; h = video.videoHeight; }
    else {
      var id = S.detail || (S.tab === "home" ? HEROES[heroI] : 1687677);
      if (S.tab === "mine" && !S.detail) id = 891761;
      el = gimg(S.player ? D + "poster.webp?v=2" : films[id].b); w = el.naturalWidth; h = el.naturalHeight;
      if (!el.complete) return;
    }
    if (!w) return;
    gx.globalAlpha = alpha;
    try { gx.drawImage(el, 0, 0, w, h, 0, 0, glow.width, glow.height); } catch (e) { /* not decoded yet */ }
  }
  var lightOn = true;
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) {
    lightOn = e[0].isIntersecting;
    if (!lightOn && S.player && !video.paused) { video.pause(); autoPaused = true; } else if (lightOn && autoPaused) { autoPaused = false; if (S.player) tryPlay(); }
  }).observe(boxEl);
  var autoPaused = false;
  setInterval(function () { if (lightOn && !document.hidden) light(reduce ? 1 : 0.13); }, 70);

  function emit() { host.dispatchEvent(new CustomEvent("sfdemo", { detail: { device: S.device, player: S.player } })); }

  draw(); drawPlay(); controls(true, true); layout(false); light(1);
  window.SFDemo = { device: function (d) { setDevice(d); }, open: openFull, close: closeFull, state: S };
})();
