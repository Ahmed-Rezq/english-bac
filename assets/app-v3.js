/* ============================================================
   ENGLISH — منطق الموقع
   ============================================================ */

/* ---------- أدوات ---------- */

const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const ar = (n) => String(n).replace(/\d/g, (d) => AR_DIGITS[+d]);

const pad = (n) => (n < 10 ? "0" + n : String(n));

function clock(sec) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

function hoursLabel(h) {
  if (h === 1) return "ساعة";
  if (h === 2) return "ساعتين";
  if (h >= 3 && h <= 10) return `${ar(h)} ساعات`;
  return `${ar(h)} ساعة`;
}

function minsLabel(m) {
  if (m === 1) return "دقيقة";
  if (m === 2) return "دقيقتين";
  if (m >= 3 && m <= 10) return `${ar(m)} دقايق`;
  return `${ar(m)} دقيقة`;
}

function durationLabel(sec) {
  const h = Math.floor(sec / 3600);
  const m = Math.round((sec % 3600) / 60);
  if (h && m) return `${hoursLabel(h)} و${minsLabel(m)}`;
  if (h) return hoursLabel(h);
  if (!m) return "أقل من دقيقة";
  return minsLabel(m);
}

const videoUrl = (id, start) => `https://youtu.be/${id}?t=${start}`;
const chapKey = (id, start) => `${id}:${start}`;

/* ---------- التقدّم ---------- */

const PKEY = "english-bac-progress";

function doneSet() {
  try {
    return new Set(JSON.parse(localStorage.getItem(PKEY) || "[]"));
  } catch (e) {
    return new Set();
  }
}

function saveDone(set) {
  try {
    localStorage.setItem(PKEY, JSON.stringify([...set]));
  } catch (e) {}
}

function tickMarkup(id, start) {
  const on = doneSet().has(chapKey(id, start));
  return `<button class="tick" type="button" role="checkbox" aria-checked="${on}" aria-label="علّم الدرس كواحد خلّصه" data-key="${chapKey(id, start)}">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13l4.5 4.5L19 7"></path></svg>
  </button>`;
}

function bindTicks(root) {
  root.querySelectorAll(".tick").forEach((btn) => {
    btn.addEventListener("click", () => {
      const set = doneSet();
      const key = btn.dataset.key;
      if (set.has(key)) set.delete(key);
      else set.add(key);
      saveDone(set);
      btn.setAttribute("aria-checked", String(set.has(key)));
      refreshProgress();
    });
  });
}

function refreshProgress() {
  const set = doneSet();

  document.querySelectorAll(".chap[data-key]").forEach((row) => {
    const on = set.has(row.dataset.key);
    row.classList.toggle("is-done", on);
    const t = row.querySelector(".tick");
    if (t) t.setAttribute("aria-checked", String(on));
  });

  document.querySelectorAll("[data-scope]").forEach((box) => {
    const keys = box.dataset.scope.split(",");
    const done = keys.filter((k) => set.has(k)).length;
    const total = keys.length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    const fill = box.querySelector(".bar__fill");
    if (fill) fill.style.width = pct + "%";
    const label = box.querySelector(".bar__label");
    if (label) label.textContent = `خلصت ${ar(done)} من ${ar(total)}`;
    const pctEl = box.querySelector(".bar__pct");
    if (pctEl) pctEl.textContent = ar(pct) + "٪";
  });
}

/* ---------- الوضع الليلي ---------- */

function initTheme() {
  const root = document.documentElement;
  const btn = document.getElementById("theme-toggle");
  if (!btn) return;
  const meta = document.querySelector('meta[name="theme-color"]');
  const sync = () => {
    const dark = root.getAttribute("data-theme") === "dark";
    btn.setAttribute("aria-pressed", String(dark));
    btn.setAttribute("aria-label", dark ? "الوضع النهاري" : "الوضع الليلي");
    if (meta) meta.setAttribute("content", dark ? "#080f19" : "#f6f1e9");
  };
  btn.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch (e) {}
    sync();
  });
  sync();
}

/* ---------- كروت الرئيسية ---------- */

function cardMarkup(u) {
  const chapters = u.videos.reduce((a, v) => a + v.chapters.length, 0);
  const dur = u.videos.reduce((a, v) => a + v.dur, 0);
  const parts = u.videos.length > 1 ? `${ar(u.videos.length)} أجزاء` : "فيديو واحد";
  return `<a class="unit-card" href="unit-${u.n}.html">
    <div class="unit-tile">
      <img src="${u.img}" alt="الشخصية شايلة لافتة UNIT ${u.n}" width="900" height="900">
      <div class="unit-name">
        <h3>${u.title}</h3>
        <p>${ar(chapters)} دروس · ${durationLabel(dur)}</p>
      </div>
    </div>
    <div class="unit-foot">
      <span class="unit-foot__meta">${parts}</span>
      <span class="unit-foot__go">ادخل الوحدة <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 6l-6 6 6 6"></path></svg></span>
    </div>
  </a>`;
}

function renderHome() {
  const grid = document.getElementById("units");
  if (!grid) return;
  grid.innerHTML = SITE.units.map(cardMarkup).join("");

  const stats = document.getElementById("hero-stats");
  if (stats) {
    const all = SITE.units.flatMap((u) => u.videos);
    const chapters = all.reduce((a, v) => a + v.chapters.length, 0);
    const dur = all.reduce((a, v) => a + v.dur, 0);
    stats.innerHTML = `<span class="stat"><b>${ar(SITE.units.length)}</b> وحدات</span>
      <span class="stat"><b>${ar(all.length)}</b> فيديوهات</span>
      <span class="stat"><b>${ar(chapters)}</b> درس</span>
      <span class="stat"><b>${durationLabel(dur)}</b> إجمالي الشرح</span>`;
  }
}

/* ---------- صفحة الوحدة ---------- */

function chaptersMarkup(v) {
  return v.chapters
    .map(([start, title], i) => {
      const end = i + 1 < v.chapters.length ? v.chapters[i + 1][0] : v.dur;
      return `<div class="chap" data-key="${chapKey(v.id, start)}">
        ${tickMarkup(v.id, start)}
        <a class="chap__link" href="${videoUrl(v.id, start)}" target="_blank" rel="noopener">
          <span class="chap__title"><span class="chap__n">${ar(i + 1)}</span>${title}</span>
          <span class="chap__meta">${durationLabel(end - start)}</span>
        </a>
        <span class="chap__time">${clock(start)}</span>
      </div>`;
    })
    .join("");
}

function renderUnit(n) {
  const u = SITE.units.find((x) => x.n === n);
  if (!u) return;
  const chapters = u.videos.reduce((a, v) => a + v.chapters.length, 0);
  const dur = u.videos.reduce((a, v) => a + v.dur, 0);
  const keys = u.videos.flatMap((v) => v.chapters.map(([s]) => chapKey(v.id, s)));

  document.title = `${u.title} — مراجعة الإنجليزي`;

  const hero = document.getElementById("unit-hero");
  hero.innerHTML = `<div class="uhero__art"><img src="${u.img}" alt="الشخصية شايلة لافتة UNIT ${u.n}" width="900" height="900"></div>
    <div class="uhero__body">
      <p class="hero__eyebrow">الوحدة ${ar(u.n)} من ٣</p>
      <h1>${u.title}</h1>
      <p class="hero__lead">كل دروس الوحدة بترتيب الفيديو، وكل درس بلينك بيفتح على توقيته بالظبط. علّم على اللي خلّصته عشان تعرف انت فين.</p>
      <div class="hero__stats">
        <span class="stat"><b>${ar(chapters)}</b> دروس</span>
        <span class="stat"><b>${ar(u.videos.length)}</b> ${u.videos.length > 1 ? "أجزاء" : "فيديو"}</span>
        <span class="stat"><b>${durationLabel(dur)}</b> شرح</span>
      </div>
      <div class="progress" data-scope="${keys.join(",")}">
        <div class="bar"><span class="bar__fill"></span></div>
        <div class="progress__foot"><span class="bar__label"></span><span class="bar__pct"></span></div>
      </div>
    </div>`;

  const vids = document.getElementById("unit-videos");
  vids.innerHTML = u.videos
    .map(
      (v) => `<a class="btn btn--wide" href="${videoUrl(v.id, 0)}" target="_blank" rel="noopener">
        <svg class="btn__play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"></path></svg>
        ${v.label} · ${durationLabel(v.dur)}
      </a>`
    )
    .join("");

  const plan = document.getElementById("unit-plan");
  plan.innerHTML = u.videos
    .map(
      (v) => `<section class="part">
        <header class="part__head">
          <h2>${v.label}</h2>
          <span>${durationLabel(v.dur)}</span>
        </header>
        <div class="plan__list">${chaptersMarkup(v)}</div>
      </section>`
    )
    .join("");

  bindTicks(document);
  refreshProgress();
}

/* ---------- صفحة خطة الـ٣ أسابيع ---------- */

function chapterOf(id, start) {
  for (const u of SITE.units) {
    for (const v of u.videos) {
      if (v.id !== id) continue;
      const i = v.chapters.findIndex(([s]) => s === start);
      if (i === -1) continue;
      const end = i + 1 < v.chapters.length ? v.chapters[i + 1][0] : v.dur;
      return { unit: u, video: v, title: v.chapters[i][1], dur: end - start, n: i + 1 };
    }
  }
  return null;
}

function renderPlan() {
  const allKeys = SITE.weeks.flatMap((w) => w.items.map(([id, s]) => chapKey(id, s)));
  const totalSec = SITE.weeks.reduce(
    (a, w) => a + w.items.reduce((b, [id, s]) => b + (chapterOf(id, s)?.dur || 0), 0),
    0
  );

  document.getElementById("plan-hero").innerHTML = `<p class="hero__eyebrow">خطة المراجعة</p>
    <h1>المراجعة كلها في <em>٣ أسابيع</em></h1>
    <p class="hero__lead">الـ٢١ درس اتقسموا على ٣ أسابيع بالترتيب: كل أسبوع وحدة كاملة، عشان الكلمات والجرامر يخلصوا مع بعض ومفيش درس يتقطع في النص. إجمالي ${durationLabel(totalSec)} شرح.</p>
    <div class="progress progress--wide" data-scope="${allKeys.join(",")}">
      <div class="bar"><span class="bar__fill"></span></div>
      <div class="progress__foot"><span class="bar__label"></span><span class="bar__pct"></span></div>
    </div>`;

  const tip = SITE.studyTip;
  const tipCh = chapterOf(tip.id, tip.start);

  document.getElementById("weeks").innerHTML =
    `<aside class="tipbox">
      <span class="tipbox__k">قبل ما تبدأ</span>
      <p>فيه فيديو دقيقتين ونص جوه مراجعة الوحدة التانية بيشرح إزاي تذاكر وتقسم وقتك — شوفه الأول.</p>
      <a class="tipbox__link" href="${videoUrl(tip.id, tip.start)}" target="_blank" rel="noopener">${tipCh.title} · ${clock(tip.start)}</a>
    </aside>` +
    SITE.weeks
      .map((w) => {
        const keys = w.items.map(([id, s]) => chapKey(id, s));
        const sec = w.items.reduce((b, [id, s]) => b + (chapterOf(id, s)?.dur || 0), 0);
        const rows = w.items
          .map(([id, s]) => {
            const c = chapterOf(id, s);
            return `<div class="chap" data-key="${chapKey(id, s)}">
              ${tickMarkup(id, s)}
              <a class="chap__link" href="${videoUrl(id, s)}" target="_blank" rel="noopener">
                <span class="chap__title"><span class="chap__n">${ar(c.n)}</span>${c.title}</span>
                <span class="chap__meta">${c.unit.title} · ${c.video.label} · ${durationLabel(c.dur)}</span>
              </a>
              <span class="chap__time">${clock(s)}</span>
            </div>`;
          })
          .join("");
        return `<section class="week" data-scope="${keys.join(",")}">
          <header class="week__head">
            <span class="week__n">${ar(w.n)}</span>
            <div class="week__titles">
              <h2>الأسبوع ${ar(w.n)}</h2>
              <p>${w.title} — ${w.theme}</p>
            </div>
            <span class="week__dur">${durationLabel(sec)}</span>
          </header>
          <div class="bar bar--thin"><span class="bar__fill"></span></div>
          <div class="week__foot"><span class="bar__label"></span><span class="bar__pct"></span></div>
          <p class="week__note">${w.note}</p>
          <div class="plan__list">${rows}</div>
        </section>`;
      })
      .join("");

  bindTicks(document);
  refreshProgress();
}

/* ---------- تشغيل ---------- */

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  const page = document.body.dataset.page;
  if (page === "home") renderHome();
  if (page === "unit") renderUnit(Number(document.body.dataset.unit));
  if (page === "plan") renderPlan();
});
