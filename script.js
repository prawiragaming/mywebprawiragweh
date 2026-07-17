/* =========================================================
   1. BACKGROUND PARTIKEL (Canvas)
   Menggambar titik-titik kecil yang melayang pelan ke atas
   sebagai efek dekoratif di belakang halaman.
========================================================= */
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');

let particles = [];
const PARTICLE_COUNT = 45; // Jumlah partikel dijaga sedikit agar tetap ringan/tidak lag

// Warna partikel disimpan di variabel supaya bisa diganti saat mode gelap/terang berubah
// (format "rgba(r, g, b" tanpa kurung tutup, supaya opacity per-partikel bisa ditambahkan)
let particleColor = 'rgba(0, 86, 179';

// Menyesuaikan ukuran canvas dengan ukuran layar
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

// Membuat satu partikel dengan posisi, ukuran, dan kecepatan acak
function createParticle() {
  return {
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    radius: Math.random() * 2 + 1,
    speedY: Math.random() * 0.4 + 0.1, // Kecepatan naik ke atas
    speedX: (Math.random() - 0.5) * 0.3, // Sedikit gerakan ke samping
    opacity: Math.random() * 0.5 + 0.2
  };
}

function initParticles() {
  particles = [];
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push(createParticle());
  }
}

// Loop animasi: digambar ulang terus-menerus memakai requestAnimationFrame
// (lebih halus & ringan dibanding setInterval)
function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  particles.forEach((p) => {
    // Gerakkan partikel
    p.y -= p.speedY;
    p.x += p.speedX;

    // Kalau partikel keluar dari atas layar, munculkan lagi dari bawah
    if (p.y < -10) {
      p.y = canvas.height + 10;
      p.x = Math.random() * canvas.width;
    }

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fillStyle = `${particleColor}, ${p.opacity})`;
    ctx.fill();
  });

  requestAnimationFrame(animateParticles);
}

resizeCanvas();
initParticles();
animateParticles();

// Sesuaikan ulang canvas & posisi partikel saat jendela di-resize
window.addEventListener('resize', () => {
  resizeCanvas();
  initParticles();
});


/* =========================================================
   2. TYPING ANIMATION untuk teks jabatan/profesi
   Menampilkan beberapa kalimat secara bergantian,
   huruf demi huruf, seperti efek mengetik.
========================================================= */
const typingTextEl = document.getElementById('typing-text');

// Ganti / tambah kalimat di array ini sesuai keinginan
const roles = [
  'Siswa SMK Rekayasa Perangkat Lunak',
  'Calon Front-End Developer',
  'Belajar HTML, CSS & JavaScript'
];

let roleIndex = 0;   // Kalimat ke berapa yang sedang ditampilkan
let charIndex = 0;   // Huruf ke berapa yang sedang ditulis
let isDeleting = false;

function typeEffect() {
  const currentRole = roles[roleIndex];

  if (!isDeleting) {
    // Mode mengetik: tambahkan huruf satu per satu
    typingTextEl.textContent = currentRole.substring(0, charIndex + 1);
    charIndex++;

    if (charIndex === currentRole.length) {
      // Kalimat sudah selesai diketik, tunggu sebentar lalu mulai menghapus
      isDeleting = true;
      setTimeout(typeEffect, 1500);
      return;
    }
  } else {
    // Mode menghapus: kurangi huruf satu per satu
    typingTextEl.textContent = currentRole.substring(0, charIndex - 1);
    charIndex--;

    if (charIndex === 0) {
      isDeleting = false;
      roleIndex = (roleIndex + 1) % roles.length; // Lanjut ke kalimat berikutnya
    }
  }

  // Kecepatan mengetik lebih lambat dari kecepatan menghapus
  const typingSpeed = isDeleting ? 40 : 90;
  setTimeout(typeEffect, typingSpeed);
}

typeEffect();


/* =========================================================
   3. INTERSECTION OBSERVER
   Memantau elemen ber-class "fade-in-element" dan
   "skill__bar-fill". Ketika elemen masuk ke area layar,
   tambahkan class/animasi yang sesuai.
========================================================= */

// 3a. Fade-in untuk section (About, Skills, Projects, Footer)
const fadeElements = document.querySelectorAll('.fade-in-element');

const fadeObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target); // Cukup dianimasikan sekali saja
    }
  });
}, {
  threshold: 0.15 // Animasi jalan saat 15% elemen sudah terlihat
});

fadeElements.forEach((el) => fadeObserver.observe(el));


// 3b. Animasi progress bar skill, jalan saat section Skills terlihat
const skillBars = document.querySelectorAll('.skill__bar-fill');

const skillObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      const bar = entry.target;
      const level = bar.getAttribute('data-level'); // Ambil persentase dari HTML
      bar.style.width = level + '%';
      observer.unobserve(bar);
    }
  });
}, {
  threshold: 0.4
});

skillBars.forEach((bar) => skillObserver.observe(bar));


/* =========================================================
   5. DARK / LIGHT MODE TOGGLE
   Mengubah atribut data-theme di <html>, yang lalu dibaca
   oleh CSS untuk mengganti seluruh warna lewat CSS variables.
   Pilihan pengguna disimpan di localStorage supaya tetap
   diingat walau halaman dibuka ulang.
========================================================= */
const htmlEl = document.documentElement;
const themeToggleBtn = document.getElementById('theme-toggle');

// Menentukan tema awal: pakai yang tersimpan di localStorage,
// kalau belum ada, ikuti preferensi sistem (prefers-color-scheme)
function getInitialTheme() {
  const savedTheme = localStorage.getItem('portfolio-theme');
  if (savedTheme === 'dark' || savedTheme === 'light') {
    return savedTheme;
  }
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  return systemPrefersDark ? 'dark' : 'light';
}

// Menerapkan tema ke halaman + menyesuaikan warna partikel canvas
function applyTheme(theme) {
  if (theme === 'dark') {
    htmlEl.setAttribute('data-theme', 'dark');
    particleColor = 'rgba(102, 217, 232'; // Warna partikel cyan terang di background gelap
  } else {
    htmlEl.removeAttribute('data-theme');
    particleColor = 'rgba(0, 86, 179'; // Warna partikel biru di background terang
  }
  localStorage.setItem('portfolio-theme', theme);
}

applyTheme(getInitialTheme());

// Saat tombol diklik, tukar ke tema kebalikannya
themeToggleBtn.addEventListener('click', () => {
  const isDark = htmlEl.getAttribute('data-theme') === 'dark';
  applyTheme(isDark ? 'light' : 'dark');
});


/* =========================================================
   6. TAHUN OTOMATIS DI FOOTER
   Supaya teks hak cipta tidak perlu diubah manual tiap tahun.
========================================================= */
document.getElementById('current-year').textContent = new Date().getFullYear();
