const config = window.WEDDING_CONFIG || {};
const $ = (selector) => document.querySelector(selector);

const coverScreen = $("#coverScreen");
const invitePage = $("#invitePage");
const openInviteBtn = $("#openInviteBtn");
const musicBtn = $("#musicBtn");
const musicText = $("#musicText");
const audio = $("#weddingAudio");

function setText(selector, value) {
  const el = $(selector);
  if (el) el.textContent = value || "";
}

function setBackground(selector, url) {
  const el = $(selector);
  if (el && url) {
    el.style.backgroundImage = `url("${url}")`;
  }
}

function setVideo(selector, url) {
  const video = $(selector);
  if (!video) return;

  if (url) {
    video.src = url;
  }

  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.setAttribute("muted", "");
  video.setAttribute("playsinline", "");
  video.setAttribute("autoplay", "");
  video.setAttribute("loop", "");

  const playPromise = video.play();
  if (playPromise && typeof playPromise.catch === "function") {
    playPromise.catch(() => {});
  }
}

function names() {
  return `${config.groomName || "Арген"} & ${config.brideName || "Бактыгүл"}`;
}

function fillPage() {
  document.title = `${names()} — ${config.eventTitle || "Үйлөнүү той"}`;

  setText("#heroNames", names());
  setText("#heroDate", config.dateText);
  setText("#introText", config.introText);
  setText("#storyTextOne", config.storyTextOne);
  setText("#storyTextTwo", config.storyTextTwo);
  setText("#calendarMonth", config.calendar?.monthTitle || "ИЮЛЬ");
  setText("#calendarYear", String(config.calendar?.year || ""));
  const monthLabel = (config.calendar?.monthTitle || "").toLowerCase();
  setText("#calendarNote", `${config.calendar?.selectedDay || ""}-${monthLabel} — биздин өзгөчө күн`);
  setText("#cityText", config.city);
  setText("#addressText", config.address);
  setText("#hostsText", config.hostsText || names());
  setText("#finalText", config.finalText);

  setVideo("#heroVideo", config.heroVideo);


  const mapBtn = $("#mapBtn");
  if (mapBtn) mapBtn.href = config.mapUrl || "#";

  const whatsappBtn = $("#whatsappBtn");
  if (whatsappBtn) {
    const phone = config.whatsappPhone || "";
    const text = encodeURIComponent(config.whatsappText || "");
    whatsappBtn.href = phone ? `https://wa.me/${phone}?text=${text}` : "#";
  }

  if (audio && config.musicUrl) {
    audio.src = config.musicUrl;
  }

  renderCalendar();
  renderProgram();
}

function renderProgram() {
  const wrap = $("#programList");
  if (!wrap) return;
  wrap.innerHTML = "";

  (config.program || []).forEach((item) => {
    const row = document.createElement("div");
    row.className = "timeline-item";
    row.innerHTML = `
      <div class="timeline-time">${item.time || ""}</div>
      <div>
        <p class="timeline-title">${item.title || ""}</p>
        <p class="timeline-desc">${item.desc || ""}</p>
      </div>
    `;
    wrap.appendChild(row);
  });
}

function renderCalendar() {
  const grid = $("#calendarGrid");
  if (!grid) return;

  const weekdays = ["ДШ", "ШШ", "ШР", "БШ", "ЖМ", "ИШ", "ЖК"];
  const year = config.calendar?.year || 2028;
  const month = (config.calendar?.monthNumber || 7) - 1;
  const selectedDay = config.calendar?.selectedDay || 7;

  grid.innerHTML = "";

  weekdays.forEach((day) => {
    const cell = document.createElement("div");
    cell.className = "calendar-cell weekday";
    cell.textContent = day;
    grid.appendChild(cell);
  });

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0).getDate();

  let mondayIndex = firstDay.getDay() - 1;
  if (mondayIndex < 0) mondayIndex = 6;

  for (let i = 0; i < mondayIndex; i++) {
    const empty = document.createElement("div");
    empty.className = "calendar-cell";
    grid.appendChild(empty);
  }

  for (let day = 1; day <= lastDay; day++) {
    const cell = document.createElement("div");
    cell.className = "calendar-cell";
    if (day === selectedDay) {
      cell.classList.add("day-mark");
    }
    cell.textContent = day;
    grid.appendChild(cell);
  }
}

function openInvitation() {
  openInviteBtn.classList.add("open");

  window.setTimeout(() => {
    coverScreen.classList.add("hidden");
    invitePage.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
    tryPlayMusic();
  }, 850);
}

async function tryPlayMusic() {
  if (!audio || !audio.src) return;
  try {
    await audio.play();
    musicText.textContent = "Пауза";
    musicBtn.classList.add("playing");
  } catch (e) {
    musicText.textContent = "Ыр";
  }
}

async function toggleMusic() {
  if (!audio || !audio.src) return;

  if (audio.paused) {
    try {
      await audio.play();
      musicText.textContent = "Пауза";
      musicBtn.classList.add("playing");
    } catch (e) {
      alert("Ыр ойношу үчүн assets папкасына music.mp3 файлын салыңыз.");
    }
  } else {
    audio.pause();
    musicText.textContent = "Ыр";
    musicBtn.classList.remove("playing");
  }
}

function updateCountdown() {
  const target = new Date(config.weddingDateISO || "").getTime();

  if (!target || Number.isNaN(target)) {
    setText("#days", "00");
    setText("#hours", "00");
    setText("#minutes", "00");
    setText("#seconds", "00");
    return;
  }

  const diff = Math.max(target - Date.now(), 0);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  setText("#days", String(days).padStart(2, "0"));
  setText("#hours", String(hours).padStart(2, "0"));
  setText("#minutes", String(minutes).padStart(2, "0"));
  setText("#seconds", String(seconds).padStart(2, "0"));
}

openInviteBtn?.addEventListener("click", openInvitation);
musicBtn?.addEventListener("click", toggleMusic);

fillPage();
updateCountdown();
setInterval(updateCountdown, 1000);
