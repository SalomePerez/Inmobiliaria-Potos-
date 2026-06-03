/* ===== MOBILE NAV ===== */
const hamburger = document.querySelector('.nav__hamburger');
const navLinks  = document.querySelector('.nav__links');
if (hamburger) {
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navLinks.classList.toggle('active');
    });
    document.querySelectorAll('.nav__link').forEach(l =>
        l.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navLinks.classList.remove('active');
        })
    );
}

/* ===== HEADER SCROLL ===== */
const header = document.querySelector('.header');
if (header) {
    window.addEventListener('scroll', () => {
        header.classList.toggle('header--scrolled', window.scrollY > 50);
    });
}

/* ===== SMOOTH SCROLL (anchor links) ===== */
function smoothTo(id) {
    const target = document.querySelector(id);
    if (!target) return;
    const offset = header ? header.offsetHeight : 0;
    window.scrollTo({ top: target.offsetTop - offset, behavior: 'smooth' });
}
document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href === '#') return;
        e.preventDefault();
        smoothTo(href);
    });
});

/* ===== MODAL RESERVAR ===== */
const modal        = document.getElementById('modal-reservar');
const modalBackdrop = modal ? modal.querySelector('.modal-reservar__backdrop') : null;
const modalClose   = modal ? modal.querySelector('.modal-reservar__close') : null;
const formReservar = document.getElementById('form-reservar');
const successBox   = document.getElementById('reserva-success');
const cerrarOkBtn  = document.getElementById('reserva-cerrar-ok');

function openModal() {
    if (!modal) return;
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    // reset success state
    if (formReservar) formReservar.style.display = '';
    if (successBox)   successBox.style.display   = 'none';
}
function closeModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
}

// All "Reservar ahora" triggers
document.querySelectorAll('.js-open-reservar').forEach(btn => {
    btn.addEventListener('click', e => { e.preventDefault(); openModal(); });
});
if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);
if (modalClose)    modalClose.addEventListener('click', closeModal);
if (cerrarOkBtn)   cerrarOkBtn.addEventListener('click', closeModal);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

// Form submit (simulated — replace with real backend/WhatsApp link as needed)
if (formReservar) {
    formReservar.addEventListener('submit', e => {
        e.preventDefault();
        if (formReservar) formReservar.style.display = 'none';
        if (successBox)   successBox.style.display   = '';
    });
}

/* ===== GALLERY CAROUSEL ===== */
const track    = document.querySelector('.galeria__track');
const slides   = document.querySelectorAll('.galeria__slide');
const leftArr  = document.querySelector('.galeria__arrow--left');
const rightArr = document.querySelector('.galeria__arrow--right');
let cur = 0;

function visibleCount() {
    const w = window.innerWidth;
    if (w <= 480) return 1;
    if (w <= 768) return 2;
    if (w <= 992) return 3;
    return 5;
}
function slideW() {
    if (!slides.length) return 0;
    return slides[0].offsetWidth + parseFloat(getComputedStyle(track).gap || 12.8);
}
function moveTo(dir) {
    const max = Math.max(0, slides.length - visibleCount());
    cur = dir === 'r' ? (cur >= max ? 0 : cur + 1) : (cur <= 0 ? max : cur - 1);
    track.style.transform = `translateX(-${cur * slideW()}px)`;
}
if (leftArr && rightArr) {
    rightArr.addEventListener('click', () => moveTo('r'));
    leftArr.addEventListener('click',  () => moveTo('l'));
}
// Touch swipe
let touchStartX = 0;
if (track) {
    track.addEventListener('touchstart', e => { touchStartX = e.touches[0].pageX; });
    track.addEventListener('touchend',   e => {
        const diff = touchStartX - e.changedTouches[0].pageX;
        if (Math.abs(diff) > 50) moveTo(diff > 0 ? 'r' : 'l');
    });
}
// Autoplay
let autoplay = setInterval(() => moveTo('r'), 4500);
if (track) {
    track.addEventListener('mouseenter', () => clearInterval(autoplay));
    track.addEventListener('mouseleave', () => { autoplay = setInterval(() => moveTo('r'), 4500); });
}

/* ===== TOGGLE HISTORIA ===== */
const toggleHistoriaBtn = document.querySelector('.js-toggle-historia');
const historiaSection   = document.getElementById('historia');
if (toggleHistoriaBtn && historiaSection) {
    toggleHistoriaBtn.addEventListener('click', () => {
        const isOpen = toggleHistoriaBtn.getAttribute('aria-expanded') === 'true';
        if (isOpen) {
            historiaSection.classList.add('historia--collapsed');
            toggleHistoriaBtn.setAttribute('aria-expanded', 'false');
            toggleHistoriaBtn.querySelector('.js-toggle-historia-txt').textContent = 'CONOCE NUESTRA HISTORIA';
        } else {
            historiaSection.classList.remove('historia--collapsed');
            toggleHistoriaBtn.setAttribute('aria-expanded', 'true');
            toggleHistoriaBtn.querySelector('.js-toggle-historia-txt').textContent = 'OCULTAR HISTORIA';
            setTimeout(() => smoothTo('#historia'), 50);
        }
    });
}

/* ===== TOGGLE EXPERIENCIAS ===== */
const toggleExpBtn  = document.querySelector('.js-toggle-exp');
const expSection    = document.getElementById('experiencias-todas');
if (toggleExpBtn && expSection) {
    toggleExpBtn.addEventListener('click', () => {
        const isOpen = toggleExpBtn.getAttribute('aria-expanded') === 'true';
        if (isOpen) {
            expSection.classList.add('exp-todas--collapsed');
            toggleExpBtn.setAttribute('aria-expanded', 'false');
            toggleExpBtn.querySelector('.js-toggle-exp-txt').textContent = 'VER TODAS LAS EXPERIENCIAS';
        } else {
            expSection.classList.remove('exp-todas--collapsed');
            toggleExpBtn.setAttribute('aria-expanded', 'true');
            toggleExpBtn.querySelector('.js-toggle-exp-txt').textContent = 'OCULTAR EXPERIENCIAS';
            setTimeout(() => smoothTo('#experiencias-todas'), 50);
        }
    });
}


const animObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (e.isIntersecting) {
            e.target.classList.add('animate-in');
            animObs.unobserve(e.target);
        }
    });
}, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });

document.querySelectorAll(
    '.esencia__content, .experiencia-card, .galeria__slide, .cta__card, ' +
    '.historia__img-col, .historia__text-col, .exp-card'
).forEach(el => {
    el.classList.add('animate-element');
    animObs.observe(el);
});

/* ===== ACTIVE NAV LINK ON SCROLL ===== */
const sections = document.querySelectorAll('section[id]');
const navItems = document.querySelectorAll('.nav__link[href^="#"]');
window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(sec => {
        if (window.scrollY >= sec.offsetTop - (header ? header.offsetHeight + 60 : 60)) {
            current = sec.getAttribute('id');
        }
    });
    navItems.forEach(link => {
        link.classList.remove('nav__link--active');
        if (link.getAttribute('href') === '#' + current) {
            link.classList.add('nav__link--active');
        }
    });
}, { passive: true });
