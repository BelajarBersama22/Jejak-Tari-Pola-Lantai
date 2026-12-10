// ==================== BANK SOAL & KUNCI JAWABAN ====================
const QUESTIONS = [
  {
    number: 1,
    question: "Pola lantai dalam seni tari adalah ….",
    options: {
      A: "Gerakan tangan penari",
      B: "Formasi atau garis yang dibentuk penari saat menari",
      C: "Iringan musik dalam tarian",
      D: "Ekspresi wajah penari"
    },
    answer: "B"
  },
  {
    number: 2,
    question: "Berikut ini yang termasuk pola lantai garis lurus adalah ….",
    options: {
      A: "Lingkaran",
      B: "Lengkung",
      C: "Horizontal",
      D: "Setengah lingkaran"
    },
    answer: "C"
  },
  {
    number: 3,
    question: "Pola lantai diagonal memiliki arah ….",
    options: {
      A: "Ke samping",
      B: "Ke depan dan belakang secara miring",
      C: "Melingkar",
      D: "Berhadapan"
    },
    answer: "B"
  },
  {
    number: 4,
    question: "Fungsi pola lantai dalam tari adalah ….",
    options: {
      A: "Membuat penari cepat lelah",
      B: "Mengatur posisi dan perpindahan penari",
      C: "Menghilangkan gerakan tari",
      D: "Mengurangi jumlah penari"
    },
    answer: "B"
  },
  {
    number: 5,
    question: "Pola lantai melingkar biasanya membentuk ….",
    options: {
      A: "Garis lurus",
      B: "Garis diagonal",
      C: "Bentuk lingkaran",
      D: "Garis vertikal"
    },
    answer: "C"
  },
  {
    number: 6,
    question: "Level gerak dalam tari dibagi menjadi ….",
    options: {
      A: "Cepat, sedang, lambat",
      B: "Kanan, kiri, tengah",
      C: "Rendah, sedang, tinggi",
      D: "Maju, mundur, samping"
    },
    answer: "C"
  },
  {
    number: 7,
    question: "Contoh gerakan tari dengan level rendah adalah ….",
    options: {
      A: "Berdiri dengan tangan di atas",
      B: "Melompat",
      C: "Jongkok atau duduk",
      D: "Berjalan tegak"
    },
    answer: "C"
  },
  {
    number: 8,
    question: "Gerakan tari dengan level tinggi dapat dilakukan dengan cara ….",
    options: {
      A: "Duduk di lantai",
      B: "Jongkok",
      C: "Membungkuk",
      D: "Melompat"
    },
    answer: "D"
  },
  {
    number: 9,
    question: "Level sedang dalam gerak tari biasanya dilakukan dengan posisi ….",
    options: {
      A: "Berdiri atau bergerak dengan posisi tubuh normal",
      B: "Duduk di lantai",
      C: "Berbaring",
      D: "Melompat setinggi mungkin"
    },
    answer: "A"
  },
  {
    number: 10,
    question: "Menggabungkan pola lantai dan level gerak dalam tari bertujuan untuk ….",
    options: {
      A: "Membuat tarian monoton",
      B: "Membuat tarian lebih bervariasi dan menarik",
      C: "Mengurangi keindahan tarian",
      D: "Membuat penari diam di tempat"
    },
    answer: "B"
  }
];

// ==================== KONFIGURASI & STATE ====================
const QUIZ_DURATION_SECONDS = 60 * 60; // 60 menit
const TEACHER_PIN = "1234"; // Ubah PIN di sini jika diperlukan
const STORAGE_KEY_RECORDS = "tari_quiz_records_v1";
const STORAGE_KEY_WEBHOOK = "tari_quiz_webhook_v1";

let currentStudent = { name: "", studentClass: "" };
let userAnswers = {};
let remainingSeconds = QUIZ_DURATION_SECONDS;
let timerInterval = null;
let quizStartTime = null;
let isSubmitted = false;

// ==================== ELEMEN DOM ====================
const viewCover = document.getElementById("viewCover");
const viewQuiz = document.getElementById("viewQuiz");
const viewResult = document.getElementById("viewResult");
const viewTeacher = document.getElementById("viewTeacher");

const timerBox = document.getElementById("timerBox");
const timerDisplay = document.getElementById("timerDisplay");

const startForm = document.getElementById("startForm");
const studentNameInput = document.getElementById("studentName");
const studentClassInput = document.getElementById("studentClass");

const activeStudentTag = document.getElementById("activeStudentTag");
const answeredCountEl = document.getElementById("answeredCount");
const progressPercentEl = document.getElementById("progressPercent");
const progressFillEl = document.getElementById("progressFill");
const questionNavEl = document.getElementById("questionNav");
const questionsContainer = document.getElementById("questionsContainer");
const btnSubmitQuiz = document.getElementById("btnSubmitQuiz");

// ==================== NAVIGASI HALAMAN ====================
function showView(section) {
  [viewCover, viewQuiz, viewResult, viewTeacher].forEach((el) => el.classList.add("hidden"));
  section.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ==================== TIMER 60 MENIT ====================
function formatTime(totalSec) {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function formatDurationText(totalSec) {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  if (mins === 0) return `${secs} detik`;
  return `${mins} mnt ${secs} dtk`;
}

function startTimer() {
  stopTimer();
  remainingSeconds = QUIZ_DURATION_SECONDS;
  timerBox.classList.remove("hidden", "warning", "danger");
  timerDisplay.textContent = formatTime(remainingSeconds);

  timerInterval = setInterval(() => {
    remainingSeconds--;
    timerDisplay.textContent = formatTime(Math.max(0, remainingSeconds));

    if (remainingSeconds <= 300 && remainingSeconds > 60) {
      timerBox.classList.add("warning");
    } else if (remainingSeconds <= 60) {
      timerBox.classList.remove("warning");
      timerBox.classList.add("danger");
    }

    if (remainingSeconds <= 0) {
      stopTimer();
      alert("Waktu pengerjaan 60 menit telah habis. Jawaban Anda akan otomatis dikumpulkan.");
      submitQuiz(true);
    }
  }, 1000);
}

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

// ==================== RENDER SOAL ====================
function renderQuiz() {
  questionNavEl.innerHTML = "";
  questionsContainer.innerHTML = "";

  QUESTIONS.forEach((q, idx) => {
    // Tombol navigasi nomor
    const navBtn = document.createElement("button");
    navBtn.type = "button";
    navBtn.className = "nav-pill";
    navBtn.id = `nav-pill-${q.number}`;
    navBtn.textContent = q.number;
    navBtn.addEventListener("click", () => {
      document.getElementById(`q-card-${q.number}`).scrollIntoView({ behavior: "smooth" });
    });
    questionNavEl.appendChild(navBtn);

    // Kartu soal
    const card = document.createElement("article");
    card.className = "card question-card";
    card.id = `q-card-${q.number}`;

    const optionsHtml = Object.entries(q.options)
      .map(([key, text]) => {
        return `
          <label class="option-item" data-q="${q.number}" data-opt="${key}">
            <input type="radio" name="question_${q.number}" value="${key}" />
            <span><strong>${key}.</strong> ${text}</span>
          </label>
        `;
      })
      .join("");

    card.innerHTML = `
      <div class="q-title">
        <span class="q-num">${idx + 1}.</span>
        <span>${q.question}</span>
      </div>
      <div class="options-list">
        ${optionsHtml}
      </div>
    `;

    questionsContainer.appendChild(card);
  });

  // Event pilih jawaban
  questionsContainer.querySelectorAll('input[type="radio"]').forEach((radio) => {
    radio.addEventListener("change", (e) => {
      const qNum = Number(e.target.name.replace("question_", ""));
      const val = e.target.value;
      userAnswers[qNum] = val;

      // Update tampilan opsi terpilih
      const card = document.getElementById(`q-card-${qNum}`);
      card.querySelectorAll(".option-item").forEach((lbl) => {
        lbl.classList.toggle("selected", lbl.dataset.opt === val);
      });

      // Update navigasi nomor
      const pill = document.getElementById(`nav-pill-${qNum}`);
      if (pill) pill.classList.add("answered");

      updateProgress();
    });
  });

  updateProgress();
}

function updateProgress() {
  const answered = Object.keys(userAnswers).length;
  const total = QUESTIONS.length;
  const pct = Math.round((answered / total) * 100);

  answeredCountEl.textContent = answered;
  progressPercentEl.textContent = `${pct}%`;
  progressFillEl.style.width = `${pct}%`;
}

// ==================== MULAI LATIHAN ====================
startForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = studentNameInput.value.trim();
  const studentClass = studentClassInput.value.trim();
  if (!name || !studentClass) return;

  currentStudent = { name, studentClass };
  userAnswers = {};
  isSubmitted = false;
  quizStartTime = Date.now();

  activeStudentTag.textContent = `Peserta: ${name} (${studentClass})`;
  renderQuiz();
  showView(viewQuiz);
  startTimer();
});

// ==================== KUMPULKAN & PENILAIAN ====================
btnSubmitQuiz.addEventListener("click", () => {
  const answeredCount = Object.keys(userAnswers).length;
  if (answeredCount < QUESTIONS.length) {
    const sisa = QUESTIONS.length - answeredCount;
    const yakin = confirm(`Masih ada ${sisa} soal yang belum dijawab. Tetap kumpulkan sekarang?`);
    if (!yakin) return;
  }
  submitQuiz(false);
});

async function submitQuiz(isAutoSubmit) {
  if (isSubmitted) return;
  isSubmitted = true;
  stopTimer();
  timerBox.classList.add("hidden");

  const elapsedSec = Math.min(
    QUIZ_DURATION_SECONDS,
    Math.max(1, Math.round((Date.now() - quizStartTime) / 1000))
  );

  let correct = 0;
  QUESTIONS.forEach((q) => {
    if (userAnswers[q.number] === q.answer) {
      correct++;
    }
  });

  const wrong = QUESTIONS.length - correct;
  const score = Math.round((correct / QUESTIONS.length) * 100);

  const record = {
    timestamp: new Date().toLocaleString("id-ID", {
      dateStyle: "medium",
      timeStyle: "short"
    }),
    name: currentStudent.name,
    studentClass: currentStudent.studentClass,
    score,
    correct,
    wrong,
    duration: formatDurationText(elapsedSec)
  };

  saveLocalRecord(record);
  renderResult(record);
  showView(viewResult);

  // Kirim ke Google Sheets jika guru sudah mengatur URL Web App
  const webhookUrl = localStorage.getItem(STORAGE_KEY_WEBHOOK);
  const syncBanner = document.getElementById("syncStatusBanner");
  if (webhookUrl) {
    syncBanner.classList.remove("hidden");
    syncBanner.textContent = "Mengirim nilai ke rekap online guru...";
    try {
      await fetch(webhookUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(record)
      });
      syncBanner.textContent = "Nilai berhasil tercatat di rekap guru.";
    } catch (err) {
      syncBanner.textContent = "Tersimpan di perangkat lokal (gagal terhubung ke server guru).";
    }
  } else {
    syncBanner.classList.add("hidden");
  }
}

function renderResult(record) {
  document.getElementById("resultStudentName").textContent = record.name;
  document.getElementById("resultStudentMeta").textContent = `Kelas / Absen: ${record.studentClass} • Selesai pada ${record.timestamp}`;
  document.getElementById("finalScore").textContent = record.score;
  document.getElementById("totalCorrect").textContent = record.correct;
  document.getElementById("totalWrong").textContent = record.wrong;
  document.getElementById("timeSpent").textContent = record.duration;

  const reviewContainer = document.getElementById("reviewContainer");
  reviewContainer.innerHTML = "";

  QUESTIONS.forEach((q) => {
    const chosen = userAnswers[q.number] || null;
    const isCorrect = chosen === q.answer;

    const optionsReviewHtml = Object.entries(q.options)
      .map(([key, text]) => {
        let cls = "option-review";
        let tag = "";

        if (key === q.answer) {
          cls += " opt-correct";
          tag = chosen === key ? "✓ Jawaban Anda (Benar)" : "✓ Kunci Jawaban";
        } else if (key === chosen && chosen !== q.answer) {
          cls += " opt-wrong";
          tag = "✕ Jawaban Anda (Salah)";
        }

        return `
          <div class="${cls}">
            <span><strong>${key}.</strong> ${text}</span>
            ${tag ? `<span class="opt-tag">${tag}</span>` : ""}
          </div>
        `;
      })
      .join("");

    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <span class="review-badge ${isCorrect ? "is-correct" : "is-wrong"}">
        ${isCorrect ? "BENAR (+10)" : chosen ? "SALAH (0)" : "TIDAK DIJAWAB (0)"}
      </span>
      <div class="q-title">
        <span class="q-num">${q.number}.</span>
        <span>${q.question}</span>
      </div>
      <div class="options-list">
        ${optionsReviewHtml}
      </div>
    `;
    reviewContainer.appendChild(card);
  });
}

document.getElementById("btnBackCover").addEventListener("click", () => {
  startForm.reset();
  showView(viewCover);
});

// ==================== PENYIMPANAN & MODE GURU ====================
function getLocalRecords() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY_RECORDS)) || [];
  } catch {
    return [];
  }
}

function saveLocalRecord(record) {
  const existing = getLocalRecords();
  existing.unshift(record);
  localStorage.setItem(STORAGE_KEY_RECORDS, JSON.stringify(existing));
}

const pinModal = document.getElementById("pinModal");
const pinForm = document.getElementById("pinForm");
const teacherPinInput = document.getElementById("teacherPinInput");
const pinError = document.getElementById("pinError");

document.getElementById("btnTeacherMode").addEventListener("click", () => {
  pinError.classList.add("hidden");
  teacherPinInput.value = "";
  pinModal.classList.remove("hidden");
  teacherPinInput.focus();
});

document.getElementById("btnCancelPin").addEventListener("click", () => {
  pinModal.classList.add("hidden");
});

pinForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (teacherPinInput.value.trim() === TEACHER_PIN) {
    pinModal.classList.add("hidden");
    openTeacherDashboard();
  } else {
    pinError.classList.remove("hidden");
  }
});

document.getElementById("btnExitTeacher").addEventListener("click", () => {
  if (!viewQuiz.classList.contains("hidden")) return;
  showView(viewCover);
});

let cachedTeacherRecords = [];

async function openTeacherDashboard() {
  showView(viewTeacher);
  const savedUrl = localStorage.getItem(STORAGE_KEY_WEBHOOK) || "";
  document.getElementById("webhookUrlInput").value = savedUrl;
  await loadTeacherRecords();
}

async function loadTeacherRecords() {
  const localData = getLocalRecords();
  const webhookUrl = localStorage.getItem(STORAGE_KEY_WEBHOOK);

  if (webhookUrl) {
    try {
      const res = await fetch(webhookUrl);
      const cloudData = await res.json();
      if (Array.isArray(cloudData)) {
        cachedTeacherRecords = cloudData.reverse();
        renderTeacherTable(cachedTeacherRecords);
        return;
      }
    } catch (err) {
      console.warn("Gagal memuat data cloud, menggunakan data lokal.", err);
    }
  }

  cachedTeacherRecords = localData;
  renderTeacherTable(cachedTeacherRecords);
}

function renderTeacherTable(records) {
  const tbody = document.getElementById("teacherTableBody");
  const keyword = document.getElementById("searchStudent").value.trim().toLowerCase();

  const filtered = records.filter(
    (r) =>
      String(r.name).toLowerCase().includes(keyword) ||
      String(r.studentClass).toLowerCase().includes(keyword)
  );

  // Statistik
  document.getElementById("tTotalStudents").textContent = records.length;
  if (records.length > 0) {
    const scores = records.map((r) => Number(r.score) || 0);
    const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    const high = Math.max(...scores);
    document.getElementById("tAvgScore").textContent = avg;
    document.getElementById("tHighScore").textContent = high;
  } else {
    document.getElementById("tAvgScore").textContent = "0";
    document.getElementById("tHighScore").textContent = "0";
  }

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="empty-row">Belum ada data siswa yang sesuai.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered
    .map((r, i) => {
      const scoreNum = Number(r.score) || 0;
      const pillClass = scoreNum >= 70 ? "score-pass" : "score-low";
      return `
        <tr>
          <td>${i + 1}</td>
          <td>${r.timestamp || "-"}</td>
          <td><strong>${r.name || "-"}</strong></td>
          <td>${r.studentClass || "-"}</td>
          <td>${r.correct ?? "-"}</td>
          <td>${r.wrong ?? "-"}</td>
          <td>${r.duration || "-"}</td>
          <td><span class="score-pill ${pillClass}">${scoreNum}</span></td>
        </tr>
      `;
    })
    .join("");
}

document.getElementById("searchStudent").addEventListener("input", () => {
  renderTeacherTable(cachedTeacherRecords);
});

document.getElementById("btnSaveWebhook").addEventListener("click", () => {
  const url = document.getElementById("webhookUrlInput").value.trim();
  if (url) {
    localStorage.setItem(STORAGE_KEY_WEBHOOK, url);
    alert("URL Google Apps Script berhasil disimpan.");
  } else {
    localStorage.removeItem(STORAGE_KEY_WEBHOOK);
    alert("URL dihapus. Mode penyimpanan kembali ke lokal.");
  }
  loadTeacherRecords();
});

document.getElementById("btnRefreshCloud").addEventListener("click", () => {
  loadTeacherRecords();
});

document.getElementById("btnExportCsv").addEventListener("click", () => {
  if (cachedTeacherRecords.length === 0) {
    alert("Belum ada data nilai untuk diunduh.");
    return;
  }

  const headers = ["No", "Waktu Selesai", "Nama Siswa", "Kelas/Absen", "Benar", "Salah", "Durasi", "Nilai"];
  const rows = cachedTeacherRecords.map((r, i) => [
    i + 1,
    `"${String(r.timestamp || "").replace(/"/g, '""')}"`,
    `"${String(r.name || "").replace(/"/g, '""')}"`,
    `"${String(r.studentClass || "").replace(/"/g, '""')}"`,
    r.correct ?? 0,
    r.wrong ?? 0,
    `"${String(r.duration || "").replace(/"/g, '""')}"`,
    r.score ?? 0
  ]);

  const csvContent = "﻿" + [headers.join(","), ...rows.map((e) => e.join(","))].join("
");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `Rekap_Nilai_Seni_Tari_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById("btnClearRecords").addEventListener("click", () => {
  if (confirm("Hapus seluruh riwayat nilai yang tersimpan di browser perangkat ini?")) {
    localStorage.removeItem(STORAGE_KEY_RECORDS);
    loadTeacherRecords();
  }
});
