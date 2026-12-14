
// ==========================================
// 1. SELECT ELEMENTS
// ==========================================

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);


// ==========================================
// 2. CURSOR GLOW
// ==========================================

const cursorGlow = $(".cursor-glow");

document.addEventListener("mousemove", (event) => {
  if (!cursorGlow) return;

  cursorGlow.style.left = `${event.clientX}px`;
  cursorGlow.style.top = `${event.clientY}px`;
});


// ==========================================
// 3. BIRTHDAY DATE CHECK (INDIAN TIME)
// ==========================================

function getISTDateParts() {
  const parts = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hourCycle: "h23"
  }).formatToParts(new Date());

  const date = {};

  parts.forEach((part) => {
    if (part.type !== "literal") {
      date[part.type] = Number(part.value);
    }
  });

  return date;
}

function isBirthdayUnlocked() {
  const today = getISTDateParts();

  return today.month === 12 && today.day === 15;
}

function getISTTimestamp() {
  const now = getISTDateParts();

  return Date.UTC(
    now.year,
    now.month - 1,
    now.day,
    now.hour,
    now.minute,
    now.second
  );
}


// ==========================================
// 4. MUSIC CONTROL
// ==========================================

const music = $("#bg-music");
const musicBtn = $("#musicBtn");

function fadeIn(audio, duration = 3000) {
  if (!audio || !isBirthdayUnlocked()) return;

  audio.volume = 0;

  const playPromise = audio.play();

  if (playPromise !== undefined) {
    playPromise
      .then(() => {
        const steps = 50;
        const interval = duration / steps;
        let currentStep = 0;

        const fade = setInterval(() => {
          // Stop music if birthday access has ended
          if (!isBirthdayUnlocked()) {
            clearInterval(fade);
            audio.pause();
            audio.currentTime = 0;

            if (musicBtn) musicBtn.textContent = "♫";
            return;
          }

          currentStep++;

          audio.volume = Math.min(1, currentStep / steps);

          if (currentStep >= steps) {
            clearInterval(fade);
            audio.volume = 1;
          }
        }, interval);
      })
      .catch(() => {
        if (musicBtn) musicBtn.textContent = "♫";
      });
  }
}

musicBtn?.addEventListener("click", () => {
  if (!music) return;

  // Music is locked before and after birthday
  if (!isBirthdayUnlocked()) {
    music.pause();
    music.currentTime = 0;

    alert("🔒 It's locked! Come on your birthday to enjoy this! 🎂");
    return;
  }

  if (music.paused) {
    fadeIn(music, 3000);
    musicBtn.textContent = "🔊";
  } else {
    music.pause();
    musicBtn.textContent = "♫";
  }
});


// ==========================================
// 5. HOMEPAGE BIRTHDAY MESSAGE
// ==========================================

function updateBirthdayHomepage() {
  const unlocked = isBirthdayUnlocked();

  const preBirthdayTitle = $("#preBirthdayTitle");
  const birthdayTitle = $("#birthdayTitle");

  const preBirthdayDescription = $("#preBirthdayDescription");
  const birthdayDescription = $("#birthdayDescription");

  if (preBirthdayTitle) {
    preBirthdayTitle.style.display = unlocked ? "none" : "block";
  }

  if (birthdayTitle) {
    birthdayTitle.style.display = unlocked ? "block" : "none";
  }

  if (preBirthdayDescription) {
    preBirthdayDescription.style.display = unlocked ? "none" : "block";
  }

  if (birthdayDescription) {
    birthdayDescription.style.display = unlocked ? "block" : "none";
  }
}


// ==========================================
// 6. BIRTHDAY COUNTDOWN
// ==========================================

function updateCountdown() {
  const countdown = $("#countdown");
  const birthdayMessage = $("#birthdayMessage");

  if (!countdown) return;

  const now = getISTDateParts();

  // Birthday: December 15
  if (now.month === 12 && now.day === 15) {
    countdown.style.display = "none";

    if (birthdayMessage) {
      birthdayMessage.style.display = "block";
    }

    return;
  }

  countdown.style.display = "flex";

  if (birthdayMessage) {
    birthdayMessage.style.display = "none";
  }

  // Next birthday year
  let targetYear = now.year;

  if (now.month > 12 || (now.month === 12 && now.day > 15)) {
    targetYear++;
  }

  const targetTime = Date.UTC(targetYear, 11, 15, 0, 0, 0);
  const currentTime = getISTTimestamp();

  const difference = Math.max(0, targetTime - currentTime);

  const days = Math.floor(difference / (1000 * 60 * 60 * 24));
  const hours = Math.floor(
    (difference / (1000 * 60 * 60)) % 24
  );
  const minutes = Math.floor(
    (difference / (1000 * 60)) % 60
  );
  const seconds = Math.floor(
    (difference / 1000) % 60
  );

  if ($("#days")) $("#days").textContent = String(days).padStart(2, "0");
  if ($("#hours")) $("#hours").textContent = String(hours).padStart(2, "0");
  if ($("#mins")) $("#mins").textContent = String(minutes).padStart(2, "0");
  if ($("#secs")) $("#secs").textContent = String(seconds).padStart(2, "0");
}


// ==========================================
// 7. CAKE CUTTING ANIMATION
// ==========================================

const cutCakeBtn = $(".cut-cake-btn");
const cakeStageText = $("#cakeStageText");
const birthdayCake = $("#birthdayCake");

cutCakeBtn?.addEventListener("click", () => {
  if (!isBirthdayUnlocked()) {
    alert("🔒 It's locked! Come on your birthday to cut the cake! 🎂");
    return;
  }

  if (!birthdayCake) return;

  cutCakeBtn.disabled = true;
  cutCakeBtn.textContent = "Making a wish... ✨";

  setTimeout(() => {
    birthdayCake.classList.add("blow");
  }, 1200);

  setTimeout(() => {
    birthdayCake.classList.add("knife-in");
  }, 2500);

  setTimeout(() => {
    birthdayCake.classList.add("sliced");

    if (cakeStageText) {
      cakeStageText.textContent = "Happy Birthday, Sangamithra! 🎂";
    }

    cutCakeBtn.textContent = "Happy Birthday! ❤️";

    if (typeof confetti === "function") {
      confetti({
        particleCount: 150,
        spread: 100,
        origin: { y: 0.6 }
      });
    }
  }, 3500);
});


// ==========================================
// 8. LOCK LETTER, CAKE AND FINAL LINKS
// ==========================================

document.addEventListener("click", (event) => {
  const link = event.target.closest("a");

  if (!link) return;

  const lockedPages = [
    "letter.html",
    "cake.html",
    "final.html"
  ];

  const destination = link.getAttribute("href");

  if (!destination) return;

  const pageName = destination.split("/").pop().split("?")[0];

  if (lockedPages.includes(pageName) && !isBirthdayUnlocked()) {
    event.preventDefault();

    alert("🔒 It's locked! Come on your birthday to see this! 🎂");
  }
});


// ==========================================
// 9. PREVENT DIRECT PAGE ACCESS
// ==========================================

const currentPage = window.location.pathname
  .split("/")
  .pop()
  .toLowerCase();

const protectedPages = [
  "letter.html",
  "cake.html",
  "final.html"
];

if (
  protectedPages.includes(currentPage) &&
  !isBirthdayUnlocked()
) {
  alert("🔒 This surprise unlocks on December 15! 🎂");

  window.location.replace("index.html");
}


// ==========================================
// 10. REFRESH BIRTHDAY STATUS
// ==========================================

function refreshBirthdayStatus() {
  updateBirthdayHomepage();
  updateCountdown();

  // Stop music if birthday access has ended
  if (!isBirthdayUnlocked() && music && !music.paused) {
    music.pause();
    music.currentTime = 0;

    if (musicBtn) musicBtn.textContent = "♫";
  }
}

refreshBirthdayStatus();

setInterval(refreshBirthdayStatus, 1000);
