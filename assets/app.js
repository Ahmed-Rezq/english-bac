/* بيانات الوحدات — التقسيمة مأخوذة من فيديوهات مستر محمود رضوان (انجلشاوي) زي ما هي بالحرف:
   نفس أسماء الأجزاء ونفس التوقيتات اللي في وصف كل فيديو. */
const UNITS = [
  {
    n: 1,
    name: "الوحدة الأولى",
    image: "assets/img/unit-1.jpg",
    alt: "الشخصية شايلة لافتة UNIT 1",
    lessons: 5,
    videos: [
      {
        label: "الجزء الأول",
        id: "Igx5TySwrac",
        dur: "05:05:00",
        chapters: [
          ["00:00:00", "كلمات الدرس الأول وحل التقييمات"],
          ["01:45:26", "جرامر الدرس الأول وحل التقييمات"],
          ["02:55:34", "كلمات الدرس الثاني وحل التقييمات"],
          ["04:13:42", "جرامر الدرس الثاني والتقييمات"]
        ]
      },
      {
        label: "الجزء التاني",
        id: "kRKQK2f48T0",
        dur: "04:31:36",
        chapters: [
          ["00:00:00", "كلمات الدرس الثالث شرح وحل وتقييمات"],
          ["01:51:26", "شرح جرامر حالات if وحل وتقييمات"],
          ["03:10:08", "كلمات الدرس الرابع والخامس شرح وحل وتقييمات"]
        ]
      }
    ]
  },
  {
    n: 2,
    name: "الوحدة التانية",
    image: "assets/img/unit-2.jpg",
    alt: "الشخصية شايلة لافتة UNIT 2 فوق دماغها",
    lessons: 5,
    videos: [
      {
        label: "",
        id: "VFviKvqoq9E",
        dur: "06:06:03",
        chapters: [
          ["00:00:00", "مقدمة"],
          ["00:00:50", "ازاي تذاكر المراجعة صح وتقسم وقتك"],
          ["00:03:15", "شرح وحل الدرس الأول"],
          ["01:38:05", "شرح وحل الدرس الثاني"],
          ["02:41:11", "شرح وحل الجرامر بالكامل"],
          ["04:15:00", "شرح وحل الدرس الثالث"],
          ["05:22:59", "شرح وحل الدرس الرابع والخامس"]
        ]
      }
    ]
  },
  {
    n: 3,
    name: "الوحدة التالتة",
    image: "assets/img/unit-3.jpg",
    alt: "الشخصية شايلة لافتة UNIT 3 على صدرها",
    lessons: 4,
    videos: [
      {
        label: "",
        id: "nV36JzqMHCs",
        dur: "06:08:56",
        chapters: [
          ["00:00:00", "المقدمة"],
          ["00:00:47", "Vocabulary Lesson 1"],
          ["01:15:52", "Grammar Lesson 1"],
          ["02:14:26", "Vocabulary Lesson 2"],
          ["03:21:05", "Grammar Lesson 2"],
          ["04:05:05", "Vocabulary Lesson 3"],
          ["05:10:44", "Vocabulary Lesson 4"]
        ]
      }
    ]
  }
];

const AR_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
const ar = (value) => String(value).replace(/\d/g, (d) => AR_DIGITS[Number(d)]);

const toSeconds = (ts) =>
  ts.split(":").reduce((total, part) => total * 60 + Number(part), 0);

const minutes = (ts) => Math.round(toSeconds(ts) / 60);

function plural(n, one, two, few, many) {
  if (n === 1) return one;
  if (n === 2) return two;
  if (n >= 3 && n <= 10) return `${ar(n)} ${few}`;
  return `${ar(n)} ${many}`;
}

function durationLabel(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.round((seconds % 3600) / 60);
  const parts = [];
  if (h) parts.push(plural(h, "ساعة", "ساعتين", "ساعات", "ساعة"));
  if (m) parts.push(plural(m, "دقيقة", "دقيقتين", "دقايق", "دقيقة"));
  if (!parts.length) return "أقل من دقيقة";
  return parts.join(" و");
}

const totalSeconds = (unit) =>
  unit.videos.reduce((sum, video) => sum + toSeconds(video.dur), 0);

function chaptersMarkup(video) {
  return video.chapters
    .map(([ts, title], i) => {
      const next = video.chapters[i + 1];
      const length = next ? toSeconds(next[0]) - toSeconds(ts) : toSeconds(video.dur) - toSeconds(ts);
      return `<li>
        <a class="chap" href="https://youtu.be/${video.id}?t=${toSeconds(ts)}" target="_blank" rel="noopener">
          <span class="n">${ar(i + 1)}</span>
          <span class="chap__body">
            <span class="chap__title">${title}</span>
            <span class="chap__meta">${durationLabel(length)}</span>
          </span>
          <span class="chap__time">${ts}</span>
        </a>
      </li>`;
    })
    .join("");
}

function planMarkup(unit) {
  return unit.videos
    .map(
      (video) => `
      <div class="plan__part">
        ${video.label ? `<p class="plan__label">${video.label}</p>` : ""}
        <ol class="plan__list">${chaptersMarkup(video)}</ol>
      </div>`
    )
    .join("");
}

function ctaMarkup(unit) {
  const many = unit.videos.length > 1;
  return unit.videos
    .map(
      (video, i) => `
      <a class="btn${i ? " btn--ghost" : ""}" href="https://youtu.be/${video.id}" target="_blank" rel="noopener">
        <svg class="btn__play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5-11-6.5z"/></svg>
        ${many ? `فيديو ${video.label}` : "فيديو المراجعة"}
      </a>`
    )
    .join("");
}

function cardMarkup(unit, openFirst) {
  return `
  <article class="unit-card">
    <div class="unit-tile">
      <img src="${unit.image}" alt="${unit.alt}" loading="lazy" width="900" height="1200">
      <div class="unit-name">
        <h3>${unit.name}</h3>
        <p>${ar(unit.lessons)} دروس · ${durationLabel(totalSeconds(unit))}</p>
      </div>
    </div>
    <div class="unit-body">
      <div class="unit-cta">${ctaMarkup(unit)}</div>
      <details class="plan"${openFirst && unit.n === 1 ? " open" : ""}>
        <summary><span>خطة الوحدة</span><span class="chev" aria-hidden="true"></span></summary>
        ${planMarkup(unit)}
      </details>
    </div>
  </article>`;
}

const allVideos = UNITS.reduce((sum, unit) => sum + unit.videos.length, 0);
const allSeconds = UNITS.reduce((sum, unit) => sum + totalSeconds(unit), 0);
document.getElementById("stats").innerHTML = `
  <span class="stat"><b>${ar(UNITS.length)}</b> وحدات</span>
  <span class="stat"><b>${ar(allVideos)}</b> فيديوهات</span>
  <span class="stat"><b>${ar(Math.floor(allSeconds / 3600))} ساعة و${ar(Math.round((allSeconds % 3600) / 60))} دقيقة</b> إجمالي الشرح</span>`;

/* الوضع الليلي */
(function () {
  const root = document.documentElement;
  const btn = document.getElementById("theme-toggle");
  const sync = () => {
    const dark = root.getAttribute("data-theme") === "dark";
    btn.setAttribute("aria-pressed", String(dark));
    btn.setAttribute("aria-label", dark ? "الوضع النهاري" : "الوضع الليلي");
    document.querySelector('meta[name="theme-color"]').setAttribute("content", dark ? "#080f19" : "#f6f1e9");
  };
  btn.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
    sync();
  });
  sync();
})();

const OPEN_FIRST = new URLSearchParams(location.search).get("open") === "1";
document.getElementById("grid").innerHTML = UNITS.map((u) => cardMarkup(u, OPEN_FIRST)).join("");
document.getElementById("units-count").textContent = `${ar(UNITS.length)} وحدات`;
