/* ===== RESERVAS.JS ===== */
'use strict';

/* ---- State ---- */
const state = {
    alojamiento: null,   // 'hacienda' | 'apartamento'
    precioNoche: 0,
    maxHuespedes: 14,
    llegada: null,       // Date
    salida: null,        // Date
    huespedes: 2,
    nombre: '', doc: '', tel: '', email: '', obs: '',
    metodoPago: 'nequi',
    numReserva: ''
};

/* ---- Occupied / blocked dates (demo data — replace with real backend) ---- */
const OCCUPIED = ['2025-07-10','2025-07-11','2025-07-12','2025-07-20','2025-07-21'];
const BLOCKED  = ['2025-07-15','2025-07-16'];

/* ---- Alojamiento data ---- */
const ALOJ_DATA = {
    hacienda: {
        nombre: 'Hacienda Potosí',
        tipo: 'Finca Completa',
        precio: 850000,
        maxHues: 14,
        img: 'assets/images/hacienda-hero.jpg',
        includes: ['Desayuno incluido','Cocina equipada','Piscina tipo tanque','Sala de hamacas','Zona de asados','WiFi en toda la propiedad']
    },
    apartamento: {
        nombre: 'Apartamentos & Suites',
        tipo: 'Suite Privada',
        precio: 320000,
        maxHues: 4,
        img: 'assets/images/apartamento-hero.jpg',
        includes: ['Terraza privada','WiFi fibra óptica','Amenidades básicas','Servicio boutique']
    }
};

/* ---- Helpers ---- */
function fmt(date) {
    if (!date) return '—';
    return date.toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' });
}
function fmtCOP(n) {
    return '$' + n.toLocaleString('es-CO');
}
function dateStr(d) {
    return d.toISOString().split('T')[0];
}
function nightsBetween(a, b) {
    return Math.round((b - a) / 86400000);
}

/* ---- Progress ---- */
function setProgress(step) {
    const steps = document.querySelectorAll('.res-progress__step');
    const lines = document.querySelectorAll('.res-progress__line');
    steps.forEach(el => {
        const s = parseInt(el.dataset.step);
        el.classList.remove('res-progress__step--active', 'res-progress__step--done');
        if (s < step)  el.classList.add('res-progress__step--done');
        if (s === step) el.classList.add('res-progress__step--active');
    });
    lines.forEach((line, i) => {
        line.classList.toggle('res-progress__line--done', i < step - 1);
    });
}

/* ---- Step navigation ---- */
function goToStep(n) {
    document.querySelectorAll('.res-step').forEach(el => el.classList.add('res-step--hidden'));
    const target = document.getElementById('step-' + n);
    if (target) {
        target.classList.remove('res-step--hidden');
        window.scrollTo({ top: target.offsetTop - 140, behavior: 'smooth' });
    }
    setProgress(n);
    if (n === 4) buildSummaryBox();
    if (n === 5) buildConfirmCard();
}

document.querySelectorAll('.res-btn-next').forEach(btn => {
    btn.addEventListener('click', () => {
        const next = parseInt(btn.dataset.next);
        if (next === 3 && !validateDates()) return;
        if (next === 4 && !validateDatos()) return;
        goToStep(next);
    });
});
document.querySelectorAll('.res-btn-back').forEach(btn => {
    btn.addEventListener('click', () => goToStep(parseInt(btn.dataset.back)));
});

/* ---- Step 1: Alojamiento ---- */
document.querySelectorAll('.res-aloj-card input[type="radio"]').forEach(radio => {
    radio.addEventListener('change', () => {
        state.alojamiento = radio.value;
        const data = ALOJ_DATA[radio.value];
        state.precioNoche = data.precio;
        state.maxHuespedes = data.maxHues;
        // update sidebar
        document.getElementById('sidebar-img-src').src = data.img;
        document.getElementById('sidebar-img-label').textContent = data.nombre;
        document.getElementById('sb-aloj').textContent = data.nombre;
        document.getElementById('sb-precio-noche').textContent = fmtCOP(data.precio);
        document.getElementById('hues-max-label').textContent = 'Máx. ' + data.maxHues + ' personas';
        // update includes list
        const ul = document.getElementById('sb-includes-list');
        ul.innerHTML = data.includes.map(i => `<li>${i}</li>`).join('');
        // clamp huéspedes
        if (state.huespedes > data.maxHues) {
            state.huespedes = data.maxHues;
            document.getElementById('hues-val').textContent = state.huespedes;
        }
        // enable next
        document.querySelector('#step-1 .res-btn-next').disabled = false;
        updateSidebarTotals();
    });
});

/* ---- Step 2: Calendar ---- */
let calYear, calMonth;
const today = new Date();
calYear  = today.getFullYear();
calMonth = today.getMonth();

function renderCalendar() {
    const label = document.getElementById('cal-month-label');
    const daysEl = document.getElementById('cal-days');
    const months = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
    label.textContent = months[calMonth] + ' ' + calYear;
    daysEl.innerHTML = '';

    const firstDay = new Date(calYear, calMonth, 1).getDay();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();

    // empty cells
    for (let i = 0; i < firstDay; i++) {
        const el = document.createElement('div');
        el.className = 'res-cal-day res-cal-day--empty';
        daysEl.appendChild(el);
    }
    for (let d = 1; d <= daysInMonth; d++) {
        const el = document.createElement('div');
        el.className = 'res-cal-day';
        el.textContent = d;
        const thisDate = new Date(calYear, calMonth, d);
        const ds = dateStr(thisDate);

        if (thisDate < new Date(today.getFullYear(), today.getMonth(), today.getDate()))
            el.classList.add('res-cal-day--past');
        else if (OCCUPIED.includes(ds)) el.classList.add('res-cal-day--occ');
        else if (BLOCKED.includes(ds))  el.classList.add('res-cal-day--block');
        else                             el.classList.add('res-cal-day--avail');

        // today marker
        if (ds === dateStr(today)) el.classList.add('res-cal-day--today');

        // selection highlight
        if (state.llegada && dateStr(state.llegada) === ds) el.classList.add('res-cal-day--sel-start');
        if (state.salida  && dateStr(state.salida)  === ds) el.classList.add('res-cal-day--sel-end');
        if (state.llegada && state.salida && thisDate > state.llegada && thisDate < state.salida)
            el.classList.add('res-cal-day--sel-range');

        el.addEventListener('click', () => onDayClick(thisDate, el));
        daysEl.appendChild(el);
    }
}

function onDayClick(date, el) {
    if (el.classList.contains('res-cal-day--past') ||
        el.classList.contains('res-cal-day--occ')  ||
        el.classList.contains('res-cal-day--block') ||
        el.classList.contains('res-cal-day--empty')) return;

    if (!state.llegada || (state.llegada && state.salida)) {
        // start new selection
        state.llegada = date;
        state.salida  = null;
    } else {
        if (date <= state.llegada) { state.llegada = date; state.salida = null; }
        else { state.salida = date; }
    }
    renderCalendar();
    updateDateDisplays();
    validateDates(true);
}

function updateDateDisplays() {
    document.getElementById('display-llegada').textContent = state.llegada ? fmt(state.llegada) : '— Selecciona en el calendario';
    document.getElementById('display-salida').textContent  = state.salida  ? fmt(state.salida)  : '— Selecciona en el calendario';
    document.getElementById('sb-llegada').textContent = state.llegada ? fmt(state.llegada) : '—';
    document.getElementById('sb-salida').textContent  = state.salida  ? fmt(state.salida)  : '—';
    if (state.llegada && state.salida) {
        const n = nightsBetween(state.llegada, state.salida);
        document.getElementById('sb-noches').textContent = n + (n === 1 ? ' noche' : ' noches');
    } else {
        document.getElementById('sb-noches').textContent = '—';
    }
    updateSidebarTotals();
}

function validateDates(silent) {
    if (!state.llegada || !state.salida) {
        if (!silent) alert('Por favor selecciona fechas de llegada y salida.');
        return false;
    }
    const n = nightsBetween(state.llegada, state.salida);
    if (n < 2) {
        if (!silent) alert('La estadía mínima es de 2 noches.');
        return false;
    }
    document.getElementById('btn-next-2').disabled = false;
    return true;
}

document.querySelector('.res-cal-prev').addEventListener('click', () => {
    calMonth--; if (calMonth < 0) { calMonth = 11; calYear--; } renderCalendar();
});
document.querySelector('.res-cal-next').addEventListener('click', () => {
    calMonth++; if (calMonth > 11) { calMonth = 0; calYear++; } renderCalendar();
});
renderCalendar();

/* Huéspedes counter */
document.getElementById('hues-minus').addEventListener('click', () => {
    if (state.huespedes > 1) { state.huespedes--; document.getElementById('hues-val').textContent = state.huespedes; document.getElementById('sb-hues').textContent = state.huespedes + ' personas'; }
});
document.getElementById('hues-plus').addEventListener('click', () => {
    if (state.huespedes < state.maxHuespedes) { state.huespedes++; document.getElementById('hues-val').textContent = state.huespedes; document.getElementById('sb-hues').textContent = state.huespedes + ' personas'; }
});

/* ---- Step 3: Datos ---- */
function validateDatos() {
    let ok = true;
    const fields = [
        { id: 'f-nombre', err: 'err-nombre', msg: 'El nombre es obligatorio.' },
        { id: 'f-tel',    err: 'err-tel',    msg: 'El teléfono es obligatorio.' },
        { id: 'f-email',  err: 'err-email',  msg: 'El correo es obligatorio.', type: 'email' }
    ];
    fields.forEach(f => {
        const el = document.getElementById(f.id);
        const errEl = document.getElementById(f.err);
        el.classList.remove('is-invalid');
        errEl.textContent = '';
        if (!el.value.trim()) {
            el.classList.add('is-invalid'); errEl.textContent = f.msg; ok = false;
        } else if (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value)) {
            el.classList.add('is-invalid'); errEl.textContent = 'Correo inválido.'; ok = false;
        }
    });
    if (ok) {
        state.nombre = document.getElementById('f-nombre').value.trim();
        state.doc    = document.getElementById('f-doc').value.trim();
        state.tel    = document.getElementById('f-tel').value.trim();
        state.email  = document.getElementById('f-email').value.trim();
        state.obs    = document.getElementById('f-obs').value.trim();
    }
    return ok;
}

/* ---- Step 4: Summary box ---- */
function buildSummaryBox() {
    const data = ALOJ_DATA[state.alojamiento];
    const noches = nightsBetween(state.llegada, state.salida);
    const total  = noches * state.precioNoche;
    const anticipo = Math.round(total * 0.5);
    const pago = document.querySelector('input[name="pago"]:checked')?.value || 'nequi';
    const pagoLabel = { nequi: 'Nequi', transferencia: 'Transferencia bancaria', tarjeta: 'Tarjeta débito/crédito' };

    document.getElementById('res-summary-box').innerHTML = `
        <div class="res-summary-box__img">
            <img src="${data.img}" alt="${data.nombre}">
            <div class="res-summary-box__img-overlay"></div>
            <div class="res-summary-box__img-title">${data.nombre}</div>
        </div>
        <div class="res-summary-box__body">
            <div class="res-summary-row"><span>Tipo</span><strong>${data.tipo}</strong></div>
            <div class="res-summary-row"><span>Llegada</span><strong>${fmt(state.llegada)}</strong></div>
            <div class="res-summary-row"><span>Salida</span><strong>${fmt(state.salida)}</strong></div>
            <div class="res-summary-row"><span>Noches</span><strong>${noches}</strong></div>
            <div class="res-summary-row"><span>Huéspedes</span><strong>${state.huespedes} personas</strong></div>
            <div class="res-summary-row"><span>Precio por noche</span><strong>${fmtCOP(state.precioNoche)}</strong></div>
            <div class="res-summary-row res-summary-row--total"><span>Total</span><strong>${fmtCOP(total)}</strong></div>
            <div class="res-summary-row res-summary-row--anticipo"><span>Anticipo requerido (50%)</span><strong>${fmtCOP(anticipo)}</strong></div>
            <div class="res-summary-row"><span>Método de pago</span><strong>${pagoLabel[pago]}</strong></div>
        </div>`;
}

/* ---- Step 5: Confirm ---- */
document.getElementById('btn-confirmar').addEventListener('click', () => {
    state.numReserva = 'HP-' + Math.random().toString(36).substr(2,6).toUpperCase();
    goToStep(5);
});

function buildConfirmCard() {
    const data = ALOJ_DATA[state.alojamiento];
    const noches = nightsBetween(state.llegada, state.salida);
    const total  = noches * state.precioNoche;
    const anticipo = Math.round(total * 0.5);

    document.getElementById('res-confirm-card').innerHTML = `
        <div class="res-summary-row"><span>N° de reserva</span><strong style="color:var(--gold-dark);font-size:.9rem">${state.numReserva}</strong></div>
        <div class="res-summary-row"><span>Alojamiento</span><strong>${data.nombre}</strong></div>
        <div class="res-summary-row"><span>Llegada</span><strong>${fmt(state.llegada)}</strong></div>
        <div class="res-summary-row"><span>Salida</span><strong>${fmt(state.salida)}</strong></div>
        <div class="res-summary-row"><span>Noches</span><strong>${noches}</strong></div>
        <div class="res-summary-row"><span>Huéspedes</span><strong>${state.huespedes} personas</strong></div>
        <div class="res-summary-row"><span>Nombre</span><strong>${state.nombre}</strong></div>
        <div class="res-summary-row"><span>Contacto</span><strong>${state.tel}</strong></div>
        <div class="res-summary-row res-summary-row--total"><span>Total</span><strong>${fmtCOP(total)}</strong></div>
        <div class="res-summary-row res-summary-row--anticipo"><span>Anticipo pagado</span><strong>${fmtCOP(anticipo)}</strong></div>`;

    // WhatsApp link
    const msg = encodeURIComponent(
        `*Reserva Hacienda Potosí*\n` +
        `N° ${state.numReserva}\n` +
        `Alojamiento: ${data.nombre}\n` +
        `Llegada: ${fmt(state.llegada)}\n` +
        `Salida: ${fmt(state.salida)}\n` +
        `Huéspedes: ${state.huespedes}\n` +
        `Total: ${fmtCOP(total)}\n` +
        `Nombre: ${state.nombre}\n` +
        `Tel: ${state.tel}`
    );
    document.getElementById('btn-whatsapp').href = `https://wa.me/573001234567?text=${msg}`;
}

/* ---- Sidebar totals ---- */
function updateSidebarTotals() {
    if (state.llegada && state.salida && state.precioNoche) {
        const n = nightsBetween(state.llegada, state.salida);
        const total = n * state.precioNoche;
        document.getElementById('sb-total').textContent   = fmtCOP(total);
        document.getElementById('sb-anticipo').textContent = fmtCOP(Math.round(total * 0.5));
        document.getElementById('sb-hues').textContent = state.huespedes + ' personas';
    }
}

/* ---- Init ---- */
goToStep(1);
