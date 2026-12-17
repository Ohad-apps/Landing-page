(() => {
  'use strict';

  // ============================================
  // STATE & CONFIG
  // ============================================
  const state = {
    weather: null,
    currencyRates: { ILS: 1, USD: 0.27, EUR: 0.25 },
    activeRoast: 'ethiopia',
    activeCurrency: 'ILS',
    roasts: {
      ethiopia: {
        name: 'אתיופיה יירגשף',
        photo: './assets/asset-fe62bad0.jpg',
        notes: 'פרחוני, הדרים, יסמין, ברגמוט, גוף קליל',
        flavor: { acidity: 9, body: 4, sweetness: 7, roast: 3, aroma: 9 }
      },
      colombia: {
        name: 'קולומביה הואילה',
        photo: './assets/asset-632bffbf.jpg',
        notes: 'שוקולד חלב, קרמל, תפוח אדום, אגוזי לוז, גוף בינוני',
        flavor: { acidity: 6, body: 7, sweetness: 8, roast: 5, aroma: 7 }
      },
      kora: {
        name: 'תערובת לילה קורה',
        photo: './assets/asset-d5c8751e.jpg',
        notes: 'שוקולד מריר, מולסה, תבלינים, עשן עדין, גוף מלא',
        flavor: { acidity: 3, body: 9, sweetness: 6, roast: 8, aroma: 8 }
      }
    },
    plans: {
      studio: { name: 'סטודיו', baseILS: 89, desc: 'שקית 250ג׳ בחודש + גישה לסדנאות' },
      roaster: { name: 'רוסטר', baseILS: 169, desc: '2 שקיות 250ג׳ + טעימה חודשית + 10% הנחה' },
      lab: { name: 'מעבדה', baseILS: 299, desc: '4 שקיות + טעימות VIP + קלייה מותאמת + משלוח חינם' }
    }
  };

  const CURRENCY_SYMBOLS = { ILS: '₪', USD: '$', EUR: '€' };
  const FLAVOR_LABELS = ['חמיצות', 'גוף', 'מתיקות', 'דרגת קלייה', 'ארומה'];
  const FLAVOR_KEYS = ['acidity', 'body', 'sweetness', 'roast', 'aroma'];

  // ============================================
  // DOM REFERENCES (with null guards)
  // ============================================
  const $ = (id) => document.getElementById(id);
  const $$ = (sel, ctx = document) => ctx.querySelectorAll(sel);

  const els = {
    header: $('kora-header'),
    navToggle: $('nav-toggle'),
    navMenu: $('nav-menu'),
    heroCta: $('hero-cta'),
    weatherTemp: $('weather-temp'),
    weatherDrink: $('weather-drink'),
    roastTabs: $('roast-tabs'),
    roastCard: $('roast-card'),
    roastPhoto: $('roast-photo'),
    roastNotes: $('roast-notes'),
    flavorChart: $('flavor-chart'),
    planCards: $('plan-cards'),
    currencyBtns: $$('currency-btn'),
    mapContainer: $('map-container'),
    bookingForm: $('booking-form'),
    guestName: $('guest-name'),
    guestContact: $('guest-contact'),
    bookingDate: $('booking-date'),
    bookingSlot: $('booking-slot'),
    bookingSubmit: $('booking-submit'),
    bookingStatus: $('booking-status'),
    qrContainer: $('qr-container'),
    passModal: $('pass-modal'),
    closePass: $('close-pass'),
    footerYear: $('footer-year')
  };

  // ============================================
  // UTILITIES
  // ============================================
  const fmt = (n, c) => `${CURRENCY_SYMBOLS[c]}${n.toLocaleString('he-IL', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  const setText = (el, txt) => { if (el) el.textContent = txt; };
  const setHTML = (el, html) => { if (el) el.innerHTML = html; };
  const addClass = (el, cls) => el?.classList.add(cls);
  const removeClass = (el, cls) => el?.classList.remove(cls);
  const toggleClass = (el, cls, force) => el?.classList.toggle(cls, force);
  const on = (el, evt, fn, opts) => el?.addEventListener(evt, fn, opts);
  const off = (el, evt, fn) => el?.removeEventListener(evt, fn);

  // ============================================
  // HEADER & NAV
  // ============================================
  function initHeader() {
    on(els.navToggle, 'click', () => {
      const expanded = els.navToggle.getAttribute('aria-expanded') === 'true';
      els.navToggle.setAttribute('aria-expanded', !expanded);
      toggleClass(els.navMenu, 'nav-open', !expanded);
      toggleClass(els.navToggle, 'active', !expanded);
    });

    $$('.nav-link', els.navMenu).forEach(link => {
      on(link, 'click', () => {
        els.navMenu.classList.remove('nav-open');
        els.navToggle.setAttribute('aria-expanded', 'false');
        els.navToggle.classList.remove('active');
      });
    });

    // Sticky glass effect on scroll
    let lastY = 0;
    on(window, 'scroll', () => {
      const y = window.scrollY;
      if (y > 20) addClass(els.header, 'scrolled');
      else removeClass(els.header, 'scrolled');
      lastY = y;
    }, { passive: true });

    // Smooth scroll for hero CTA
    on(els.heroCta, 'click', (e) => {
      e.preventDefault();
      const target = $('booking');
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      target?.focus();
    });
  }

  // ============================================
  // WEATHER BREW RECOMMENDER (Open-Meteo)
  // ============================================
  async function fetchWeather() {
    try {
      const res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=32.0853&longitude=34.7818&current_weather=true', { 
        signal: AbortSignal.timeout(5000) 
      });
      if (!res.ok) throw new Error('Weather fetch failed');
      const data = await res.json();
      state.weather = data.current_weather;
      renderWeather();
    } catch (err) {
      console.warn('Weather API failed, using fallback:', err);
      state.weather = { temperature: 24, windspeed: 10, weathercode: 0 };
      renderWeather();
    }
  }

  function renderWeather() {
    const { temperature } = state.weather;
    const isCool = temperature < 20;
    const drink = isCool 
      ? 'אספרסו חם / V60 — מושלם לבוקר קריר' 
      : 'קולד ברו / אספרסו טוניק — מרענן ליום חם';
    
    setText(els.weatherTemp, `${Math.round(temperature)}°C`);
    setText(els.weatherDrink, drink);
    addClass(els.weatherDrink, 'loaded');
  }

  // ============================================
  // CURRENCY RATES (Frankfurter)
  // ============================================
  async function fetchCurrencyRates() {
    try {
      const res = await fetch('https://api.frankfurter.app/latest?from=ILS&to=USD,EUR', { 
        signal: AbortSignal.timeout(5000) 
      });
      if (!res.ok) throw new Error('Currency fetch failed');
      const data = await res.json();
      state.currencyRates = { ILS: 1, ...data.rates };
    } catch (err) {
      console.warn('Currency API failed, using fallback rates:', err);
      state.currencyRates = { ILS: 1, USD: 0.27, EUR: 0.25 };
    }
    renderPlans();
    updateCurrencyButtons();
  }

  function updateCurrencyButtons() {
    els.currencyBtns.forEach(btn => {
      const curr = btn.dataset.currency;
      toggleClass(btn, 'currency-active', curr === state.activeCurrency);
      btn.setAttribute('aria-pressed', curr === state.activeCurrency);
    });
  }

  function convertPrice(ils) {
    const rate = state.currencyRates[state.activeCurrency] || 1;
    return Math.round(ils * rate);
  }

  // ============================================
  // ROAST TABS & FLAVOR CHART (Chart.js)
  // ============================================
  let flavorChartInstance = null;

  function initRoastTabs() {
    $$('.roast-tab', els.roastTabs).forEach(tab => {
      on(tab, 'click', () => {
        const roast = tab.dataset.roast;
        if (roast === state.activeRoast) return;
        state.activeRoast = roast;
        $$('.roast-tab', els.roastTabs).forEach(t => {
          removeClass(t, 'roast-tab-active');
          t.setAttribute('aria-selected', 'false');
        });
        addClass(tab, 'roast-tab-active');
        tab.setAttribute('aria-selected', 'true');
        renderRoastCard();
        updateFlavorChart();
      });
    });
    renderRoastCard();
    initFlavorChart();
  }

  function renderRoastCard() {
    const roast = state.roasts[state.activeRoast];
    if (!roast) return;
    setText(els.roastCard.querySelector('h3'), roast.name);
    if (els.roastPhoto) els.roastPhoto.src = roast.photo;
    setText(els.roastNotes, roast.notes);
  }

  function initFlavorChart() {
    if (!window.Chart || !els.flavorChart) return;
    const ctx = els.flavorChart.getContext('2d');
    const roast = state.roasts[state.activeRoast];
    const data = FLAVOR_KEYS.map(k => roast.flavor[k]);

    flavorChartInstance = new Chart(ctx, {
      type: 'radar',
      data: {
        labels: FLAVOR_LABELS,
        datasets: [{
          label: 'פרופיל טעם',
          data,
          backgroundColor: 'rgba(217, 119, 6, 0.15)',
          borderColor: '#d97706',
          borderWidth: 2,
          pointBackgroundColor: '#d97706',
          pointBorderColor: '#fafaf9',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        animation: { duration: 600, easing: 'easeOutQuart' },
        scales: {
          r: {
            min: 0, max: 10,
            ticks: { display: false, stepSize: 2 },
            grid: { color: 'rgba(250,250,249,0.08)' },
            angleLines: { color: 'rgba(250,250,249,0.08)' },
            pointLabels: { 
              color: '#fafaf9', 
              font: { family: 'Heebo', size: 11, weight: 500 },
              padding: 12
            }
          }
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#1c1917',
            titleColor: '#fafaf9',
            bodyColor: '#d97706',
            borderColor: 'rgba(217,119,6,0.3)',
            borderWidth: 1,
            padding: 12,
            titleFont: { family: 'Heebo', size: 13 },
            bodyFont: { family: 'Heebo', size: 12 }
          }
        }
      }
    });
  }

  function updateFlavorChart() {
    if (!flavorChartInstance) return;
    const roast = state.roasts[state.activeRoast];
    const data = FLAVOR_KEYS.map(k => roast.flavor[k]);
    flavorChartInstance.data.datasets[0].data = data;
    flavorChartInstance.update('active');
  }

  // ============================================
  // SUBSCRIPTION PLANS
  // ============================================
  function renderPlans() {
    if (!els.planCards) return;
    const currency = state.activeCurrency;
    els.planCards.innerHTML = Object.entries(state.plans).map(([key, plan]) => `
      <article class="plan-card glass" data-plan="${key}">
        <header>
          <h3>${plan.name}</h3>
          <p class="plan-desc">${plan.desc}</p>
        </header>
        <div class="plan-price-row">
          <span class="plan-price" data-base="${plan.baseILS}">${fmt(convertPrice(plan.baseILS), currency)}</span>
          <span class="plan-period">/חודש</span>
        </div>
        <button class="btn-primary plan-cta" data-plan="${key}">בחירת תוכנית</button>
      </article>
    `).join('');

    // Re-bind plan CTAs
    $$('.plan-cta', els.planCards).forEach(btn => {
      on(btn, 'click', () => handlePlanSelect(btn.dataset.plan));
    });
  }

  function handlePlanSelect(planKey) {
    const plan = state.plans[planKey];
    const price = fmt(convertPrice(plan.baseILS), state.activeCurrency);
    // Visual feedback
    $$('.plan-card', els.planCards).forEach(c => removeClass(c, 'plan-card-active'));
    const card = $(`[data-plan="${planKey}"]`);
    addClass(card, 'plan-card-active');
    // Could open modal or scroll to booking - for now just feedback
    card?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function initCurrencyToggle() {
    els.currencyBtns.forEach(btn => {
      on(btn, 'click', () => {
        const curr = btn.dataset.currency;
        if (curr === state.activeCurrency) return;
        state.activeCurrency = curr;
        updateCurrencyButtons();
        // Update all price displays
        $$('.plan-price', els.planCards).forEach(el => {
          const base = parseInt(el.dataset.base, 10);
          setText(el, fmt(convertPrice(base), state.activeCurrency));
        });
      });
    });
  }

  // ============================================
  // LEAFLET MAP
  // ============================================
  function initMap() {
    if (!window.L || !els.mapContainer) return;
    
    // Ensure container has explicit height
    els.mapContainer.style.height = '240px';
    els.mapContainer.style.borderRadius = '16px';

    const map = L.map('map', {
      center: [32.0753, 34.7748],
      zoom: 16,
      zoomControl: false,
      scrollWheelZoom: false,
      draggable: true,
      touchZoom: true
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19
    }).addTo(map);

    // Custom marker
    const customIcon = L.divIcon({
      className: 'kora-marker',
      html: `<div class="marker-pin" aria-hidden="true"><span class="marker-dot"></span></div>`,
      iconSize: [40, 40],
      iconAnchor: [20, 40]
    });

    const marker = L.marker([32.0753, 34.7748], { icon: customIcon }).addTo(map);
    marker.bindPopup(`
      <div class="map-popup" dir="rtl">
        <strong>KŌRA — מעבדת קלייה וקפה ספיישלטי</strong><br>
        רחוב הרצל 16, תל אביב<br>
        <span class="popup-hours">פתוח: א׳-ה׳ 07:00-22:00, ו׳ 08:00-16:00</span>
      </div>
    `, { 
      className: 'kora-popup',
      maxWidth: 280
    });

    // Open popup on load for mobile
    setTimeout(() => marker.openPopup(), 800);

    // Add zoom controls in bottom-right
    L.control.zoom({ position: 'bottomright' }).addTo(map);
  }

  // ============================================
  // BOOKING FORM & QR PASS
  // ============================================
  function initBookingForm() {
    if (!els.bookingForm) return;

    // Set min date to today
    const today = new Date().toISOString().split('T')[0];
    if (els.bookingDate) els.bookingDate.min = today;

    // Populate time slots
    if (els.bookingSlot) {
      const slots = [
        '09:00', '10:00', '11:00', '12:00', '13:00', '14:00',
        '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'
      ];
      els.bookingSlot.innerHTML = '<option value="">בחר שעה</option>' + 
        slots.map(s => `<option value="${s}">${s}</option>`).join('');
    }

    on(els.bookingForm, 'submit', handleBookingSubmit);
  }

  function validateForm() {
    const errors = [];
    const name = els.guestName?.value.trim();
    const contact = els.guestContact?.value.trim();
    const date = els.bookingDate?.value;
    const slot = els.bookingSlot?.value;

    if (!name) errors.push({ field: 'guest-name', msg: 'נא להזין שם מלא' });
    else if (name.length < 2) errors.push({ field: 'guest-name', msg: 'שם קצר מדי' });

    if (!contact) errors.push({ field: 'guest-contact', msg: 'נא להזין טלפון או אימייל' });
    else if (!/^[\d\s\-\+\(\)]{9,}$/.test(contact) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) {
      errors.push({ field: 'guest-contact', msg: 'טלפון או אימייל לא תקין' });
    }

    if (!date) errors.push({ field: 'booking-date', msg: 'נא לבחור תאריך' });
    else {
      const selected = new Date(date);
      const now = new Date();
      now.setHours(0,0,0,0);
      if (selected < now) errors.push({ field: 'booking-date', msg: 'התאריך כבר עבר' });
    }

    if (!slot) errors.push({ field: 'booking-slot', msg: 'נא לבחור שעה' });

    return { valid: errors.length === 0, errors };
  }

  function showFieldError(fieldId, msg) {
    const field = $(fieldId);
    const group = field?.closest('.form-group');
    if (!group) return;
    removeClass(group, 'valid');
    addClass(group, 'invalid');
    let errEl = group.querySelector('.field-error');
    if (!errEl) {
      errEl = document.createElement('span');
      errEl.className = 'field-error';
      group.appendChild(errEl);
    }
    setText(errEl, msg);
    field?.setAttribute('aria-invalid', 'true');
    field?.setAttribute('aria-describedby', `${fieldId}-error`);
    errEl.id = `${fieldId}-error`;
  }

  function clearFieldError(fieldId) {
    const field = $(fieldId);
    const group = field?.closest('.form-group');
    if (!group) return;
    removeClass(group, 'invalid');
    addClass(group, 'valid');
    const errEl = group.querySelector('.field-error');
    errEl?.remove();
    field?.removeAttribute('aria-invalid');
    field?.removeAttribute('aria-describedby');
  }

  function clearAllErrors() {
    ['guest-name', 'guest-contact', 'booking-date', 'booking-slot'].forEach(clearFieldError);
  }

  async function handleBookingSubmit(e) {
    e.preventDefault();
    clearAllErrors();

    const { valid, errors } = validateForm();
    if (!valid) {
      errors.forEach(err => showFieldError(err.field, err.msg));
      const firstInvalid = $('[aria-invalid="true"]');
      firstInvalid?.focus();
      return;
    }

    // Disable submit during processing
    els.bookingSubmit.disabled = true;
    els.bookingSubmit.textContent = 'מפיק כרטיס...';

    // Simulate processing delay
    await new Promise(r => setTimeout(r, 800));

    // Generate reservation code
    const reservationCode = `KORA-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
    const guestName = els.guestName.value.trim();
    const contact = els.guestContact.value.trim();
    const date = els.bookingDate.value;
    const slot = els.bookingSlot.value;

    // Trigger confetti
    triggerConfetti();

    // Generate QR Code
    generateQRCode(reservationCode, guestName, contact, date, slot);

    // Show pass modal
    showPassModal(reservationCode, guestName, date, slot);

    // Reset form
    els.bookingForm.reset();
    clearAllErrors();
    els.bookingSubmit.disabled = false;
    els.bookingSubmit.textContent = 'אישור והפקת כרטיס VIP';
  }

  function triggerConfetti() {
    if (!window.confetti) return;
    const duration = 1200;
    const end = Date.now() + duration;
    const colors = ['#d97706', '#fafaf9', '#92400e', '#fde68a'];

    (function frame() {
      confetti({
        particleCount: 3,
        angle: 90,
        spread: 55,
        startVelocity: 45,
        colors,
        origin: { x: 0.5, y: 0.7 },
        ticks: 100,
        gravity: 0.8,
        scalar: 1.2
      });
      if (Date.now() < end) requestAnimationFrame(frame);
    })();
  }

  function generateQRCode(code, name, contact, date, slot) {
    if (!window.QRCode || !els.qrContainer) return;
    
    const qrData = JSON.stringify({
      code, name, contact, date, slot,
      venue: 'KŌRA Coffee Lab',
      address: 'הרצל 16, תל אביב',
      issued: new Date().toISOString()
    });

    els.qrContainer.innerHTML = '';
    new QRCode(els.qrContainer, {
      text: qrData,
      width: 180,
      height: 180,
      colorDark: '#0c0a09',
      colorLight: '#fafaf9',
      correctLevel: QRCode.CorrectLevel.M
    });
  }

  function showPassModal(code, name, date, slot) {
    if (!els.passModal) return;
    
    const formattedDate = new Date(date).toLocaleDateString('he-IL', { 
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
    });

    const passHTML = `
      <div class="pass-card glass" role="dialog" aria-modal="true" aria-labelledby="pass-title">
        <button class="pass-close" id="close-pass" aria-label="סגירת כרטיס">&times;</button>
        <div class="pass-header">
          <span class="pass-badge">VIP TASTING PASS</span>
          <h2 id="pass-title">KŌRA Coffee Lab</h2>
        </div>
        <div class="pass-body">
          <div class="pass-field"><span class="pass-label">אורח</span><span class="pass-value">${name}</span></div>
          <div class="pass-field"><span class="pass-label">תאריך</span><span class="pass-value">${formattedDate}</span></div>
          <div class="pass-field"><span class="pass-label">שעה</span><span class="pass-value">${slot}</span></div>
          <div class="pass-field"><span class="pass-label">קוד הזמנה</span><span class="pass-value code">${code}</span></div>
        </div>
        <div class="pass-qr" id="qr-container"></div>
        <p class="pass-note">הציגו קוד QR זה בכניסה למעבדת הטעימות</p>
      </div>
    `;

    els.passModal.innerHTML = passHTML;
    els.passModal.classList.add('open');
    document.body.style.overflow = 'hidden';

    // Re-generate QR in modal
    const modalQr = els.passModal.querySelector('#qr-container');
    if (modalQr && window.QRCode) {
      const qrData = JSON.stringify({ code, name, contact: els.guestContact.value.trim(), date, slot, venue: 'KŌRA Coffee Lab' });
      new QRCode(modalQr, {
        text: qrData, width: 160, height: 160,
        colorDark: '#0c0a09', colorLight: '#fafaf9',
        correctLevel: QRCode.CorrectLevel.M
      });
    }

    // Close handlers
    const closeBtn = els.passModal.querySelector('#close-pass');
    on(closeBtn, 'click', closePassModal);
    on(els.passModal, 'click', (e) => {
      if (e.target === els.passModal) closePassModal();
    });
    on(document, 'keydown', onPassKeydown);
  }

  function closePassModal() {
    if (!els.passModal) return;
    els.passModal.classList.remove('open');
    document.body.style.overflow = '';
    off(document, 'keydown', onPassKeydown);
  }

  function onPassKeydown(e) {
    if (e.key === 'Escape') closePassModal();
  }

  // ============================================
  // FOOTER YEAR
  // ============================================
  function setFooterYear() {
    if (els.footerYear) els.footerYear.textContent = new Date().getFullYear();
  }

  // ============================================
  // LUCIDE ICONS
  // ============================================
  function initLucide() {
    if (window.lucide) {
      window.lucide.createIcons({ attrs: { 'stroke-width': 1.5 } });
    }
  }

  // ============================================
  // INITIALIZATION
  // ============================================
  async function init() {
    // Parallel initialization
    await Promise.all([
      fetchWeather(),
      fetchCurrencyRates()
    ]);

    initHeader();
    initRoastTabs();
    initCurrencyToggle();
    initMap();
    initBookingForm();
    setFooterYear();
    initLucide();

    // Re-create icons after dynamic content
    setTimeout(initLucide, 100);
  }

  // Start when DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();