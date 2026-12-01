// Smart School - interaksi frontend demonstrasi
const demoAccounts = {
  // Akun khusus untuk pengujian proyek Smart School.
  // Catatan: akun frontend ini bukan autentikasi aman untuk website publik.
  okta: { password: "200820", name: "Okta", role: "Siswa" },
  "tati.hartati": { password: "Tati#Cibening26", name: "Tati Hartati", role: "Guru" },

  // Akun demo lama tetap tersedia untuk pengujian.
  siswa: { password: "siswa123", name: "Siswa", role: "Siswa" },
  guru: { password: "guru123", name: "Guru", role: "Guru" },
  admin: { password: "admin123", name: "Administrator", role: "Admin" }
};

const loginScreen = document.getElementById("loginScreen");
const appShell = document.getElementById("appShell");
const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");

function showDashboard(account, username) {
  loginScreen.hidden = true;
  appShell.hidden = false;
  document.getElementById("profileName").textContent = account.name;
  document.getElementById("profileRole").textContent = account.role;
  document.getElementById("profileAvatar").textContent = account.name.charAt(0).toUpperCase();
  sessionStorage.setItem("smartSchoolDemoUser", username);
}

function showLogin() {
  appShell.hidden = true;
  loginScreen.hidden = false;
  sessionStorage.removeItem("smartSchoolDemoUser");
}

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const username = document.getElementById("loginUsername").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value;
  const account = demoAccounts[username];

  if (!account || account.password !== password) {
    loginError.textContent = "Nama pengguna atau kata sandi belum tepat. Periksa kembali data login Anda.";
    return;
  }
  loginError.textContent = "";
  showDashboard(account, username);
});

document.getElementById("logoutButton").addEventListener("click", showLogin);

// Pulihkan sesi demo selama tab browser masih terbuka.
const savedUser = sessionStorage.getItem("smartSchoolDemoUser");
if (savedUser && demoAccounts[savedUser]) showDashboard(demoAccounts[savedUser], savedUser);

// Pencarian informasi di direktori guru, program, fasilitas, ekskul, dan pengumuman.
const globalSearch = document.getElementById("globalSearch");
const searchStatus = document.getElementById("searchStatus");
const searchableGroups = [
  ...document.querySelectorAll(".teacher-item"),
  ...document.querySelectorAll(".extracurricular-card"),
  ...document.querySelectorAll(".info-card"),
  ...document.querySelectorAll(".featured-announcement")
];

globalSearch.addEventListener("input", () => {
  const query = globalSearch.value.trim().toLocaleLowerCase("id");
  let visibleCount = 0;
  searchableGroups.forEach((item) => {
    const matches = item.textContent.toLocaleLowerCase("id").includes(query);
    item.hidden = !matches;
    if (matches) visibleCount++;
  });
  searchStatus.textContent = query && visibleCount === 0
    ? "Tidak ada informasi yang cocok. Coba kata kunci lain."
    : query ? `${visibleCount} hasil ditemukan` : "";
});

// Sorot menu sesuai bagian yang sedang dibuka.
const navLinks = [...document.querySelectorAll(".nav-menu a")];
navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.forEach((item) => item.classList.remove("active"));
    link.classList.add("active");
  });
});

// Kalender akademik: minggu dimulai pada hari Senin.
const monthNames = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const dayNames = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
let calendarYear = new Date().getFullYear();
let calendarMonth = new Date().getMonth();
const calendarGrid = document.getElementById("calendarGrid");
const calendarMonthLabel = document.getElementById("calendarMonth");
const eventBox = document.getElementById("calendarEvent");

const schoolEvents = [
  {
    start: new Date(2026, 11, 7),
    end: new Date(2026, 11, 11),
    title: "Ujian Akhir Semester",
    description: "Pelaksanaan Ujian Akhir Semester SMK Cibening."
  }
];

function sameDate(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function eventForDate(date) {
  return schoolEvents.find((event) => date >= event.start && date <= event.end);
}

function formatDate(date) {
  return `${date.getDate()} ${monthNames[date.getMonth()]} ${date.getFullYear()}`;
}

function showDateAgenda(year, month, day) {
  const selectedDate = new Date(year, month, day);
  const event = eventForDate(selectedDate);
  eventBox.replaceChildren();
  const title = document.createElement("strong");
  title.textContent = formatDate(selectedDate);
  const detail = document.createElement("span");
  detail.textContent = event ? event.title : "Belum ada agenda yang dicatat pada tanggal ini.";
  eventBox.append(title, detail);
}

function showMonthAgenda() {
  eventBox.replaceChildren();
  const title = document.createElement("strong");
  title.textContent = "Agenda bulan ini";
  const detail = document.createElement("span");
  const monthStart = new Date(calendarYear, calendarMonth, 1);
  const monthEnd = new Date(calendarYear, calendarMonth + 1, 0);
  const events = schoolEvents.filter((event) => event.start <= monthEnd && event.end >= monthStart);
  detail.textContent = events.length
    ? events.map((event) => `${formatDate(event.start)}–${event.end.getDate()} ${monthNames[event.end.getMonth()]}: ${event.title}`).join(" · ")
    : "Belum ada agenda yang dicatat untuk bulan ini.";
  eventBox.append(title, detail);
}

function renderCalendar() {
  calendarMonthLabel.textContent = `${monthNames[calendarMonth]} ${calendarYear}`;
  calendarGrid.replaceChildren();
  dayNames.forEach((day) => {
    const label = document.createElement("span");
    label.className = "calendar-day-name";
    label.textContent = day;
    calendarGrid.appendChild(label);
  });

  const firstDaySundayBased = new Date(calendarYear, calendarMonth, 1).getDay();
  const firstDayMondayBased = (firstDaySundayBased + 6) % 7;
  const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();
  const today = new Date();

  for (let blank = 0; blank < firstDayMondayBased; blank++) {
    const empty = document.createElement("span");
    empty.className = "calendar-date empty";
    empty.setAttribute("aria-hidden", "true");
    calendarGrid.appendChild(empty);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const currentDate = new Date(calendarYear, calendarMonth, day);
    const dateButton = document.createElement("button");
    dateButton.type = "button";
    dateButton.className = "calendar-date";
    dateButton.textContent = String(day);
    dateButton.setAttribute("aria-label", formatDate(currentDate));

    if (sameDate(currentDate, today)) {
      dateButton.classList.add("today");
      dateButton.setAttribute("aria-current", "date");
    }
    const event = eventForDate(currentDate);
    if (event) {
      dateButton.classList.add("has-event");
      dateButton.title = event.title;
      dateButton.setAttribute("aria-label", `${formatDate(currentDate)}, ${event.title}`);
    }
    dateButton.addEventListener("click", () => {
      calendarGrid.querySelectorAll(".calendar-date.selected").forEach((selected) => {
        selected.classList.remove("selected");
        selected.removeAttribute("aria-pressed");
      });
      dateButton.classList.add("selected");
      dateButton.setAttribute("aria-pressed", "true");
      showDateAgenda(calendarYear, calendarMonth, day);
    });
    calendarGrid.appendChild(dateButton);
  }
}

function changeMonth(amount) {
  calendarMonth += amount;
  if (calendarMonth < 0) { calendarMonth = 11; calendarYear--; }
  if (calendarMonth > 11) { calendarMonth = 0; calendarYear++; }
  renderCalendar();
  showMonthAgenda();
}

document.getElementById("prevMonth").addEventListener("click", () => changeMonth(-1));
document.getElementById("nextMonth").addEventListener("click", () => changeMonth(1));
document.getElementById("todayMonth").addEventListener("click", () => {
  const today = new Date();
  calendarYear = today.getFullYear();
  calendarMonth = today.getMonth();
  renderCalendar();
  showDateAgenda(today.getFullYear(), today.getMonth(), today.getDate());
});
renderCalendar();
showMonthAgenda();
