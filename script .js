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
let cachedTeacherRecords = [];

// ==================== NAVIGASI HALAMAN ====================
function showView(sectionId) {
  const sections = ["viewCover", "viewQuiz", "viewResult", "viewTeacher"];
  sections.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.add("hidden");
  });
  const target = document.getElementById(sectionId);
  if (target) target.classList.remove("hidden");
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
  const timerBox = document.getElementById("timerBox");
  const timerDisplay = document.getElementById("timerDisplay");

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
  const questionNavEl = document.getElementById("questionNav");
  const questionsContainer = document.getElementById("questionsContainer");

  questionNavEl.innerHTML = "";
  questionsContainer.innerHTML = "";

  QUESTIONS.forEach((q, idx) => {
    const navBtn = document.createElement("button");
    navBtn.type = "button";
    navBtn.className = "nav-pill";
    navBtn.id = `nav-pill-${q.number}`;
    navBtn.textContent = q.number;
    navBtn.addEventListener("click", () => {
      const targetCard = document.getElementById(`q-card-${q.number}`);
      if (targetCard) targetCard.scrollIntoView({ behavior: "smooth" });
    });
    questionNavEl.appendChild(navBtn);

    const card = document.createElement("article");
    card.className = "card question-card";
    card.id = `q-card-${q.number}`;

    const optionsHtml = Object.entries(q.options)
      .map(([key, text]) => {
        return `
          <label class="option-item" data-q="${q.number}" data-opt="${key}">
            <input type="radio" name="question_${q.number}" value="${key}" onchange="selectOption(${q.number}, '${key}')" />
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

  updateProgress();
}

function selectOption(qNum, val) {
  userAnswers[qNum] = val;

  const card = document.getElementById(`q-card-${qNum}`);
  if (card) {
    card.querySelectorAll(".option-item").forEach((lbl) => {
      lbl.classList.toggle("selected", lbl.dataset.opt === val);
    });
  }

  const pill = document.getElementById(`nav-pill-${qNum}`);
  if (pill) pill.classList.add("answered");

  updateProgress();
}

function updateProgress() {
  const answered = Object.keys(userAnswers).length;
  const total = QUESTIONS.length;
  const pct = Math.round((answered / total) * 100);

  document.getElementById("answeredCount").textContent = answered;
  document.getElementById("progressPercent").textContent = `${pct}%`;
  document.getElementById("progressFill").style.width = `${pct}%`;
}

// ==================== MULAI LATIHAN ====================
function handleStartQuiz(e) {
  if (e) e.preventDefault();

  const nameInput = document.getElementById("studentName");
  const classInput = document.getElementById("studentClass");
  const name = nameInput.value.trim();
  const studentClass = classInput.value.trim();

  if (!name) {
    alert("Silakan isi Nama Lengkap Siswa terlebih dahulu.");
    nameInput.focus();
    return false;
  }

  if (!studentClass) {
    alert("Silakan isi Kelas / Nomor Absen terlebih dahulu.");
    classInput.focus();
    return false;
  }

  currentStudent = { name, studentClass };
  userAnswers = {};
  isSubmitted = false;
  quizStartTime = Date.now();

  document.getElementById("activeStudentTag").textContent = `Peserta: ${name} (${studentClass})`;
  renderQuiz();
  showView("viewQuiz");
  startTimer();
  return false;
}

// ==================== KUMPULKAN & PENILAIAN ====================
function handleManualSubmit() {
  const answeredCount = Object.keys(userAnswers).length;
  if (answeredCount < QUESTIONS.length) {
    const sisa = QUESTIONS.length - answeredCount;
    const yakin = confirm(`Masih ada ${sisa} soal yang belum dijawab. Tetap kumpulkan sekarang?`);
    if (!yakin) return;
  }
  submitQuiz(false);
}

async function submitQuiz(isAutoSubmit) {
  if (isSubmitted) return;
  isSubmitted = true;
  stopTimer();
  document.getElementById("timerBox").classList.add("hidden");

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
  showView("viewResult");

  const webhookUrl = safeGetStorage(STORAGE_KEY_WEBHOOK);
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

function backToCover() {
  const form = document.getElementById("startForm");
  if (form) form.reset();
  showView("viewCover");
}

// ==================== STORAGE HELPER ====================
function safeGetStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch (e) {
    return null;
  }
}

function safeSetStorage(key, val) {
  try {
    localStorage.setItem(key, val);
  } catch (e) {
    console.warn("Penyimpanan lokal dibatasi browser:", e);
  }
}

function safeRemoveStorage(key) {
  try {
    localStorage.removeItem(key);
  } catch (e) {}
}

function getLocalRecords() {
  try {
    return JSON.parse(safeGetStorage(STORAGE_KEY_RECORDS)) || [];
  } catch (e) {
    return [];
  }
}

function saveLocalRecord(record) {
  const existing = getLocalRecords();
  existing.unshift(record);
  safeSetStorage(STORAGE_KEY_RECORDS, JSON.stringify(existing));
}

// ==================== MODE GURU & MODAL PIN ====================
function openPinModal() {
  const pinError = document.getElementById("pinError");
  const pinInput = document.getElementById("teacherPinInput");
  const pinModal = document.getElementById("pinModal");

  if (pinError) pinError.classList.add("hidden");
  if (pinInput) pinInput.value = "";
  if (pinModal) {
    pinModal.classList.remove("hidden");
    setTimeout(() => {
      if (pinInput) pinInput.focus();
    }, 50);
  }
}

function closePinModal() {
  const pinModal = document.getElementById("pinModal");
  if (pinModal) pinModal.classList.add("hidden");
}

function handlePinSubmit(e) {
  if (e) e.preventDefault();

  const pinInput = document.getElementById("teacherPinInput");
  const pinError = document.getElementById("pinError");
  const entered = pinInput ? pinInput.value.trim() : "";

  if (entered === TEACHER_PIN) {
    closePinModal();
    openTeacherDashboard();
  } else {
    if (pinError) pinError.classList.remove("hidden");
    if (pinInput) pinInput.focus();
  }
  return false;
}

function exitTeacherMode() {
  const viewQuiz = document.getElementById("viewQuiz");
  if (viewQuiz && !viewQuiz.classList.contains("hidden")) return;
  showView("viewCover");
}

async function openTeacherDashboard() {
  showView("viewTeacher");
  const savedUrl = safeGetStorage(STORAGE_KEY_WEBHOOK) || "";
  const webhookInput = document.getElementById("webhookUrlInput");
  if (webhookInput) webhookInput.value = savedUrl;
  await loadTeacherRecords();
}

async function loadTeacherRecords() {
  const localData = getLocalRecords();
  const webhookUrl = safeGetStorage(STORAGE_KEY_WEBHOOK);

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

function filterTeacherTable() {
  renderTeacherTable(cachedTeacherRecords);
}

function renderTeacherTable(records) {
  const tbody = document.getElementById("teacherTableBody");
  const searchInput = document.getElementById("searchStudent");
  const keyword = searchInput ? searchInput.value.trim().toLowerCase() : "";

  const filtered = records.filter(
    (r) =>
      String(r.name || "").toLowerCase().includes(keyword) ||
      String(r.studentClass || "").toLowerCase().includes(keyword)
  );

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

function saveWebhookUrl() {
  const url = document.getElementById("webhookUrlInput").value.trim();
  if (url) {
    safeSetStorage(STORAGE_KEY_WEBHOOK, url);
    alert("URL Google Apps Script berhasil disimpan.");
  } else {
    safeRemoveStorage(STORAGE_KEY_WEBHOOK);
    alert("URL dihapus. Mode penyimpanan kembali ke lokal.");
  }
  loadTeacherRecords();
}

function exportRecordsCsv() {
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

  const csvContent = "\uFEFF" + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `Rekap_Nilai_Seni_Tari_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function clearLocalRecords() {
  if (confirm("Hapus seluruh riwayat nilai yang tersimpan di browser perangkat ini?")) {
    safeRemoveStorage(STORAGE_KEY_RECORDS);
    loadTeacherRecords();
  }
}
