(() => {
  'use strict';

  const state = {
    scrollP: 0,
    weather: null,
    currencyRates: { ILS: 1, USD: 1, EUR: 1 },
    currentCurrency: 'ILS',
    currentBlend: 0,
    blends: [
      {
        id: 'ethiopia',
        name: 'אתיופיה יירגשף',
        origin: 'יירגשף, אתיופיה',
        altitude: '1,950–2,100 מ׳',
        process: 'שטוף (Washed)',
        notes: 'יסמין, ברגמוט, אפרסק לבן, תה ירוק',
        recipe: 'V60 • 15 גר׳ • 250 מ״ל • 93°C • 2:30 דק׳',
        temp: '205°C',
        photo: './assets/asset-fe62bad0.jpg',
        chartData: [85, 90, 70, 80, 75, 88]
      },
      {
        id: 'colombia',
        name: 'קולומביה הואילה',
        origin: 'הואילה, קולומביה',
        altitude: '1,600–1,850 מ׳',
        process: 'טבעי (Natural)',
        notes: 'שוקולד מריר, דובדבן, קנה סוכר, שקדים',
        recipe: 'אירופרס • 18 גר׳ • 220 מ״ל • 94°C • 2:00 דק׳',
        temp: '210°C',
        photo: './assets/asset-632bffbf.jpg',
        chartData: [75, 80, 88, 85, 90, 78]
      },
      {
        id: 'kora-night',
        name: 'תערובת לילה קורה',
        origin: 'ברזיל + אתיופיה + גואטמלה',
        altitude: '1,200–1,900 מ׳',
        process: 'מעורב (Blended)',
        notes: 'קרמל מלוח, אגוזי לוז, שוקולד חלב, גוף מלא',
        recipe: 'אספרסו • 19 גר׳ • 38 מ״ל • 93°C • 28 ש׳',
        temp: '218°C',
        photo: './assets/asset-7eded6df.jpg',
        chartData: [90, 70, 92, 88, 85, 82]
      }
    ],
    plans: [
      {
        id: 'studio',
        name: 'סטודיו',
        basePriceUSD: 45,
        features: ['שקית 250 גר׳ בחודש', 'בחירת קלייה שבועית', 'משלוח חינם בישראל', 'גישה למהדורות מוגבלות', 'הנחה 10% בחנות']
      },
      {
        id: 'roaster',
        name: 'רוסטר',
        basePriceUSD: 78,
        features: ['2 שקיות 250 גר׳ בחודש', 'בחירת קלייה שבועית', 'משלוח חינם עולמי', 'גישה מוקדמת למיקרולוטים', 'הנחה 15% בחנות', 'סדנת טעימה רבעונית']
      },
      {
        id: 'lab',
        name: 'מעבדה',
        basePriceUSD: 135,
        features: ['4 שקיות 250 גר׳ בחודש', 'קלייה מותאמת אישית', 'משלוח אקספרס עולמי', 'גישה מלאה לכל המיקרולוטים', 'הנחה 20% בחנות', 'סדנה חודשית + סיור מעבדה', 'קו ישיר לראש הקלייה']
      }
    ],
    chartInstance: null,
    mapInstance: null,
    rafId: null,
    reducedMotion: false
  };

  const els = {};
  const qs = (id) => document.getElementById(id);
  const qsa = (sel) => document.querySelectorAll(sel);

  function cacheElements() {
    els.ticker = qs('ticker');
    els.header = qs('header');
    els.logo = qs('logo');
    els.navDrawer = qs('nav-drawer');
    els.navLinks = qs('nav-links');
    els.hero = qs('hero');
    els.heroHeadline = qs('hero-headline');
    els.heroSubhead = qs('hero-subhead');
    els.heroCta = qs('hero-cta');
    els.weatherBadge = qs('weather-badge');
    els.weatherTemp = qs('weather-temp');
    els.weatherDesc = qs('weather-desc');
    els.photoFrame = qs('photo-frame');
    els.scrollProgress = qs('scroll-progress');
    els.chapterStrip = qs('chapter-strip');
    els.chapterItems = qs('chapter-items');
    els.chapterTemp = qs('chapter-temp');
    els.roastCurve = qs('roast-curve');
    els.brewLab = qs('brew-lab');
    els.blendSelector = qs('blend-selector');
    els.blendOptions = qs('blend-options');
    els.blendPhoto = qs('blend-photo');
    els.blendSpecs = qs('blend-specs');
    els.blendChart = qs('blend-chart');
    els.subscriptions = qs('subscriptions');
    els.planRows = qs('plan-rows');
    els.currencySwitcher = qs('currency-switcher');
    els.visitSection = qs('visit-section');
    els.map = qs('map');
    els.address = qs('address');
    els.hoursTable = qs('hours-table');
    els.vipForm = qs('vip-form');
    els.vipName = qs('vip-name');
    els.vipContact = qs('vip-contact');
    els.vipDate = qs('vip-date');
    els.vipTime = qs('vip-time');
    els.vipSubmit = qs('vip-submit');
    els.vipConfirmation = qs('vip-confirmation');
    els.qrcode = qs('qrcode');
    els.confettiCanvas = qs('confetti-canvas');
    els.footer = qs('footer');
    els.footerLinks = qs('footer-links');
    els.footerCopy = qs('footer-copy');
  }

  function initReducedMotion() {
    state.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function setScrollProgress(p) {
    state.scrollP = Math.max(0, Math.min(1, p));
    document.documentElement.style.setProperty('--scroll-p', state.scrollP.toFixed(4));
    if (els.scrollProgress) els.scrollProgress.textContent = `${Math.round(state.scrollP * 100)}%`;
  }

  function onScroll() {
    const scrollY = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    setScrollProgress(maxScroll > 0 ? scrollY / maxScroll : 0);
    updateChapterStrip();
    updatePhotoParallax();
  }

  function rafLoop() {
    if (!state.reducedMotion) {
      onScroll();
    }
    state.rafId = requestAnimationFrame(rafLoop);
  }

  function updateChapterStrip() {
    if (!els.chapterItems) return;
    const items = els.chapterItems.querySelectorAll('.chapter-item');
    const heroRect = els.hero?.getBoundingClientRect();
    const labRect = els.brewLab?.getBoundingClientRect();
    
    if (!heroRect || !labRect) return;

    const heroBottom = heroRect.bottom;
    const labTop = labRect.top;
    const viewportH = window.innerHeight;
    
    let activeIndex = 0;
    let progress = 0;

    if (heroBottom <= viewportH * 0.5 && labTop >= viewportH * 0.5) {
      const range = labTop - heroBottom;
      const current = viewportH * 0.5 - heroBottom;
      progress = Math.max(0, Math.min(1, current / range));
      activeIndex = Math.min(2, Math.floor(progress * 3));
    } else if (labTop < viewportH * 0.5) {
      activeIndex = 2;
      progress = 1;
    }

    items.forEach((item, i) => {
      item.classList.toggle('chapter-active', i === activeIndex);
    });

    if (els.chapterTemp && state.blends[activeIndex]) {
      els.chapterTemp.textContent = state.blends[activeIndex].temp;
    }

    drawRoastCurve(progress);
  }

  function drawRoastCurve(progress) {
    if (!els.roastCurve) return;
    const svg = els.roastCurve;
    const path = svg.querySelector('path');
    if (!path) return;
    
    const length = path.getTotalLength();
    const drawLength = length * progress;
    path.style.strokeDashoffset = `${length - drawLength}`;
  }

  function updatePhotoParallax() {
    if (!els.photoFrame) return;
    const rect = els.photoFrame.getBoundingClientRect();
    const viewportH = window.innerHeight;
    if (rect.bottom < 0 || rect.top > viewportH) return;
    
    const progress = 1 - Math.max(0, Math.min(1, rect.top / viewportH));
    const scale = 1 + progress * 0.15;
    const translateY = -progress * 40;
    els.photoFrame.style.transform = `translateY(${translateY}px) scale(${scale})`;
  }

  function initNavigation() {
    const toggle = document.querySelector('[data-nav-toggle]');
    const closeBtn = document.querySelector('[data-nav-close]');
    const links = els.navLinks?.querySelectorAll('a');

    toggle?.addEventListener('click', () => {
      els.navDrawer?.classList.add('nav-drawer-open');
      document.body.style.overflow = 'hidden';
    });

    closeBtn?.addEventListener('click', closeNav);
    links?.forEach(link => link.addEventListener('click', closeNav));

    function closeNav() {
      els.navDrawer?.classList.remove('nav-drawer-open');
      document.body.style.overflow = '';
    }
  }

  async function fetchWeather() {
    try {
      const lat = 32.0753;
      const lon = 34.7748;
      const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&timezone=Asia/Jerusalem`);
      if (!res.ok) throw new Error('Weather fetch failed');
      const data = await res.json();
      state.weather = data.current_weather;
      renderWeather();
    } catch (e) {
      console.warn('Weather API failed, using fallback:', e);
      state.weather = { temperature: 24, windspeed: 12, weathercode: 0 };
      renderWeather();
    }
  }

  function renderWeather() {
    if (!state.weather) return;
    const w = state.weather;
    const descMap = {
      0: 'בהיר', 1: 'בהיר ברובו', 2: 'חלקית מעונן', 3: 'מעונן',
      45: 'ערפל', 48: 'ערפל כפור', 51: 'טפטוף קל', 53: 'טפטוף בינוני',
      55: 'טפטוף כבד', 61: 'גשם קל', 63: 'גשם בינוני', 65: 'גשם כבד',
      71: 'שלג קל', 73: 'שלג בינוני', 75: 'שלג כבד', 95: 'סופת רעמים'
    };
    const desc = descMap[w.weathercode] || 'לא ידוע';
    const recommendation = w.temperature > 25 ? 'מומלץ: קפה קר או חליטה יפנית' : 
                          w.temperature < 15 ? 'מומלץ: אספרסו כפול או קפוצ׳ינו חם' :
                          'מומלץ: פור-אובר V60 מאוזן';
    
    if (els.weatherTemp) els.weatherTemp.textContent = `${Math.round(w.temperature)}°C`;
    if (els.weatherDesc) els.weatherDesc.textContent = `${desc} • ${recommendation}`;
  }

  function initChapterStrip() {
    if (!els.chapterItems) return;
    els.chapterItems.innerHTML = state.blends.map((blend, i) => `
      <button class="chapter-item" data-blend="${i}" aria-label="${blend.name}">
        <span class="chapter-label">${blend.name}</span>
      </button>
    `).join('');

    els.chapterItems.querySelectorAll('.chapter-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.blend, 10);
        selectBlend(idx);
      });
    });
  }

  function selectBlend(index) {
    state.currentBlend = index;
    const blend = state.blends[index];
    
    els.blendOptions?.querySelectorAll('.blend-option').forEach((opt, i) => {
      opt.classList.toggle('blend-active', i === index);
    });

    if (els.blendPhoto) {
      els.blendPhoto.style.backgroundImage = `url("${blend.photo}")`;
      els.blendPhoto.style.backgroundSize = 'cover';
      els.blendPhoto.style.backgroundPosition = 'center';
    }

    renderBlendSpecs(blend);
    updateChart(blend);
  }

  function renderBlendSpecs(blend) {
    if (!els.blendSpecs) return;
    els.blendSpecs.innerHTML = `
      <table class="spec-table" aria-label="מפרט ${blend.name}">
        <tbody>
          <tr><th>מוצא</th><td>${blend.origin}</td></tr>
          <tr><th>גובה</th><td>${blend.altitude}</td></tr>
          <tr><th>עיבוד</th><td>${blend.process}</td></tr>
          <tr><th>תווי טעם</th><td>${blend.notes}</td></tr>
          <tr><th>מתכון חליטה</th><td>${blend.recipe}</td></tr>
        </tbody>
      </table>
    `;
  }

  function initChart() {
    if (!els.blendChart || typeof Chart === 'undefined') return;
    const ctx = els.blendChart.getContext('2d');
    const blend = state.blends[state.currentBlend];
    
    state.chartInstance = new Chart(ctx, {
      type: 'radar',
      data: {
        labels: ['חמיצות', 'מתיקות', 'גוף', 'אפטרטייסט', 'איזון', 'מורכבות'],
        datasets: [{
          label: blend.name,
          data: blend.chartData,
          borderColor: '#B5482A',
          backgroundColor: 'rgba(181, 72, 42, 0.15)',
          pointBackgroundColor: '#B5482A',
          pointBorderColor: '#F5F2EC',
          pointBorderWidth: 2,
          pointRadius: 4,
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        animation: state.reducedMotion ? false : { duration: 800, easing: 'easeOutQuart' },
        scales: {
          r: {
            min: 0,
            max: 100,
            ticks: { display: false },
            grid: { color: 'rgba(245,242,236,0.12)' },
            angleLines: { color: 'rgba(245,242,236,0.12)' },
            pointLabels: {
              color: '#F5F2EC',
              font: { family: 'Heebo', size: 11 }
            }
          }
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#151A17',
            titleColor: '#F5F2EC',
            bodyColor: '#F5F2EC',
            borderColor: 'rgba(245,242,236,0.16)',
            borderWidth: 1,
            padding: 12,
            titleFont: { family: 'Frank Ruhl Libre', size: 13 },
            bodyFont: { family: 'Heebo', size: 12 }
          }
        }
      }
    });
  }

  function updateChart(blend) {
    if (!state.chartInstance) return;
    state.chartInstance.data.labels = ['חמיצות', 'מתיקות', 'גוף', 'אפטרטייסט', 'איזון', 'מורכבות'];
    state.chartInstance.data.datasets[0].data = blend.chartData;
    state.chartInstance.data.datasets[0].label = blend.name;
    state.chartInstance.update(state.reducedMotion ? 0 : 600);
  }

  async function fetchCurrencyRates() {
    try {
      const res = await fetch('https://api.frankfurter.app/latest?from=USD&to=ILS,EUR');
      if (!res.ok) throw new Error('Currency fetch failed');
      const data = await res.json();
      state.currencyRates = {
        USD: 1,
        ILS: data.rates.ILS || 3.65,
        EUR: data.rates.EUR || 0.92
      };
      renderPlans();
    } catch (e) {
      console.warn('Currency API failed, using fallback:', e);
      state.currencyRates = { USD: 1, ILS: 3.65, EUR: 0.92 };
      renderPlans();
    }
  }

  function renderPlans() {
    if (!els.planRows) return;
    const rate = state.currencyRates[state.currentCurrency];
    const symbol = state.currentCurrency === 'ILS' ? '₪' : state.currentCurrency === 'USD' ? '$' : '€';
    
    els.planRows.innerHTML = state.plans.map((plan, i) => `
      <article class="plan-row ${i === 1 ? 'plan-active' : ''}" data-plan="${plan.id}">
        <header class="plan-header">
          <h3 class="plan-name">${plan.name}</h3>
          <div class="plan-price" data-base="${plan.basePriceUSD}">
            <span class="currency-symbol">${symbol}</span>
            <span class="price-value">${(plan.basePriceUSD * rate).toFixed(0)}</span>
            <span class="price-period">/חודש</span>
          </div>
        </header>
        <ul class="feature-list" aria-label="תכולות תוכנית ${plan.name}">
          ${plan.features.map(f => `<li>${f}</li>`).join('')}
        </ul>
        <button class="plan-cta" data-plan="${plan.id}">בחר תוכנית</button>
      </article>
    `).join('');

    els.planRows.querySelectorAll('.plan-cta').forEach(btn => {
      btn.addEventListener('click', () => {
        const planId = btn.dataset.plan;
        const plan = state.plans.find(p => p.id === planId);
        if (plan) {
          showVipConfirmation(plan);
        }
      });
    });
  }

  function initCurrencySwitcher() {
    if (!els.currencySwitcher) return;
    els.currencySwitcher.innerHTML = `
      <button class="currency-btn ${state.currentCurrency === 'ILS' ? 'currency-active' : ''}" data-currency="ILS">₪ ILS</button>
      <button class="currency-btn ${state.currentCurrency === 'USD' ? 'currency-active' : ''}" data-currency="USD">$ USD</button>
      <button class="currency-btn ${state.currentCurrency === 'EUR' ? 'currency-active' : ''}" data-currency="EUR">€ EUR</button>
    `;

    els.currencySwitcher.querySelectorAll('.currency-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.currentCurrency = btn.dataset.currency;
        els.currencySwitcher.querySelectorAll('.currency-btn').forEach(b => 
          b.classList.toggle('currency-active', b.dataset.currency === state.currentCurrency)
        );
        renderPlans();
      });
    });
  }

  function initMap() {
    if (!els.map || typeof L === 'undefined') return;
    try {
      state.mapInstance = L.map('map', {
        center: [32.0753, 34.7748],
        zoom: 16,
        zoomControl: false,
        scrollWheelZoom: false,
        draggable: !state.reducedMotion
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19
      }).addTo(state.mapInstance);

      L.marker([32.0753, 34.7748], {
        icon: L.divIcon({
          className: 'kora-marker',
          html: '<div style="width:12px;height:12px;border-radius:50%;background:#B5482A;border:2px solid #F5F2EC;box-shadow:0 2px 8px rgba(0,0,0,0.3)"></div>',
          iconSize: [16, 16],
          iconAnchor: [8, 8]
        })
      }).addTo(state.mapInstance);

      setTimeout(() => state.mapInstance?.invalidateSize(), 100);
    } catch (e) {
      console.warn('Map init failed:', e);
      if (els.map) els.map.innerHTML = '<div style="padding:24px;text-align:center;color:#6B7A75">מפה לא זמינה כרגע</div>';
    }
  }

  function renderAddressAndHours() {
    if (els.address) {
      els.address.innerHTML = `
        <address class="address-block">
          <p><strong>קורה — מעבדת קלייה וקפה ספיישלטי</strong></p>
          <p>שינקין 42, תל אביב 6510001</p>
          <p><a href="tel:+97235551234">03-555-1234</a> • <a href="mailto:hello@kora.coffee">hello@kora.coffee</a></p>
        </address>
      `;
    }

    if (els.hoursTable) {
      els.hoursTable.innerHTML = `
        <table class="hours-table" aria-label="שעות פתיחה">
          <thead><tr><th>יום</th><th>שעות</th></tr></thead>
          <tbody>
            <tr><td>ראשון</td><td>סגור</td></tr>
            <tr><td>שני–חמישי</td><td>07:30–19:00</td></tr>
            <tr><td>שישי</td><td>07:30–15:00</td></tr>
            <tr><td>שבת</td><td>סגור</td></tr>
          </tbody>
        </table>
      `;
    }
  }

  function initVipForm() {
    if (!els.vipForm) return;
    
    els.vipForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (validateForm()) {
        await submitVipForm();
      }
    });

    [els.vipName, els.vipContact, els.vipDate, els.vipTime].forEach(input => {
      input?.addEventListener('input', () => clearError(input));
      input?.addEventListener('blur', () => validateField(input));
    });

    setMinDate();
  }

  function setMinDate() {
    if (!els.vipDate) return;
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    els.vipDate.min = tomorrow.toISOString().split('T')[0];
    els.vipDate.value = tomorrow.toISOString().split('T')[0];
  }

  function validateField(input) {
    if (!input) return true;
    const value = input.value.trim();
    let valid = true;
    let message = '';

    switch (input.id) {
      case 'vip-name':
        if (!value) { valid = false; message = 'נא להזין שם מלא'; }
        else if (value.length < 2) { valid = false; message = 'שם קצר מדי'; }
        break;
      case 'vip-contact':
        if (!value) { valid = false; message = 'נא להזין טלפון או אימייל'; }
        else if (!/^[\d\s\-\+\(\)]{9,}$/.test(value) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          valid = false; message = 'פורמט טלפון או אימייל לא תקין';
        }
        break;
      case 'vip-date':
        if (!value) { valid = false; message = 'נא לבחור תאריך'; }
        else {
          const selected = new Date(value);
          const tomorrow = new Date();
          tomorrow.setDate(tomorrow.getDate() + 1);
          tomorrow.setHours(0,0,0,0);
          if (selected < tomorrow) { valid = false; message = 'התאריך חייב להיות ממחר ואילך'; }
        }
        break;
      case 'vip-time':
        if (!value) { valid = false; message = 'נא לבחור שעה'; }
        break;
    }

    if (!valid) showError(input, message);
    return valid;
  }

  function validateForm() {
    let valid = true;
    [els.vipName, els.vipContact, els.vipDate, els.vipTime].forEach(input => {
      if (!validateField(input)) valid = false;
    });
    return valid;
  }

  function showError(input, message) {
    const group = input.closest('.form-group');
    group?.classList.add('input-error');
    let errorEl = group?.querySelector('.error-msg');
    if (!errorEl) {
      errorEl = document.createElement('span');
      errorEl.className = 'error-msg';
      group?.appendChild(errorEl);
    }
    errorEl.textContent = message;
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', errorEl.id || 'error-msg');
  }

  function clearError(input) {
    const group = input.closest('.form-group');
    group?.classList.remove('input-error');
    const errorEl = group?.querySelector('.error-msg');
    errorEl?.remove();
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-describedby');
  }

  async function submitVipForm() {
    const plan = state.plans.find(p => p.id === 'lab');
    const name = els.vipName.value.trim();
    const contact = els.vipContact.value.trim();
    const date = els.vipDate.value;
    const time = els.vipTime.value;
    
    els.vipSubmit.disabled = true;
    els.vipSubmit.textContent = 'מייצר כרטיס…';

    try {
      await new Promise(r => setTimeout(r, 600));
      
      const ticketData = JSON.stringify({
        type: 'KŌRA VIP Pass',
        name,
        contact,
        date,
        time,
        plan: plan?.name,
        issued: new Date().toISOString(),
        id: 'KORA-' + Date.now().toString(36).toUpperCase()
      });

      renderQrCode(ticketData);
      showConfirmation(name, date, time, plan);
      fireConfetti();
    } catch (e) {
      console.error('VIP submit failed:', e);
      showError(els.vipName, 'אירעה שגיאה, נסה שוב');
    } finally {
      els.vipSubmit.disabled = false;
      els.vipSubmit.textContent = 'קבל כרטיס VIP';
    }
  }

  function renderQrCode(data) {
    if (!els.qrcode || typeof QRCode === 'undefined') return;
    els.qrcode.innerHTML = '';
    try {
      new QRCode(els.qrcode, {
        text: data,
        width: 160,
        height: 160,
        colorDark: '#151A17',
        colorLight: '#F5F2EC',
        correctLevel: QRCode.CorrectLevel.M
      });
    } catch (e) {
      console.warn('QRCode generation failed:', e);
      els.qrcode.innerHTML = '<div style="padding:20px;color:#6B7A75">קוד QR לא זמין</div>';
    }
  }

  function showConfirmation(name, date, time, plan) {
    if (!els.vipConfirmation) return;
    const formattedDate = new Date(date).toLocaleDateString('he-IL', { 
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
    });
    
    els.vipConfirmation.innerHTML = `
      <div class="ticket-stub">
        <header class="ticket-header">
          <span class="brand-monogram">ק.ו</span>
          <h2>כרטיס VIP — מעבדת קורה</h2>
        </header>
        <div class="ticket-body">
          <dl class="ticket-details">
            <dt>אורח</dt><dd>${name}</dd>
            <dt>תאריך</dt><dd>${formattedDate}</dd>
            <dt>שעה</dt><dd>${time}</dd>
            <dt>תוכנית</dt><dd>${plan?.name || 'מעבדה'}</dd>
            <dt>מספר הזמנה</dt><dd>KORA-${Date.now().toString(36).toUpperCase()}</dd>
          </dl>
          <p class="ticket-note">הצג קוד זה בכניסה לסניף שינקין 42, תל אביב. הכרטיס מקנה גישה מלאה למעבדה, טעימות מודרכות והנחת מעבדה ברכישת פולים.</p>
        </div>
        <footer class="ticket-footer">
          <span>קורה — מעבדת קלייה וקפה ספיישלטי</span>
          <span>שינקין 42, תל אביב</span>
        </footer>
      </div>
    `;
    els.vipConfirmation.hidden = false;
    els.vipConfirmation.scrollIntoView({ behavior: state.reducedMotion ? 'auto' : 'smooth', block: 'center' });
  }

  function fireConfetti() {
    if (typeof confetti === 'undefined') return;
    try {
      const canvas = els.confettiCanvas;
      if (canvas) {
        const myConfetti = confetti.create(canvas, { resize: true, useWorker: true });
        myConfetti({
          particleCount: 120,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#B5482A', '#F5F2EC', '#151A17', '#D4A574'],
          scalar: 1.2
        });
      } else {
        confetti({
          particleCount: 100,
          spread: 60,
          origin: { y: 0.7 },
          colors: ['#B5482A', '#F5F2EC', '#151A17']
        });
      }
    } catch (e) {
      console.warn('Confetti failed:', e);
    }
  }

  function initBlendSelector() {
    if (!els.blendOptions) return;
    els.blendOptions.innerHTML = state.blends.map((blend, i) => `
      <button class="blend-option ${i === 0 ? 'blend-active' : ''}" data-blend="${i}" aria-label="${blend.name}">
        ${blend.name}
      </button>
    `).join('');

    els.blendOptions.querySelectorAll('.blend-option').forEach(btn => {
      btn.addEventListener('click', () => selectBlend(parseInt(btn.dataset.blend, 10)));
    });
  }

  function initTicker() {
    if (!els.ticker) return;
    const marquee = els.ticker.querySelector('.ticker-marquee');
    if (!marquee) return;
    
    const text = 'קלייה יומית בתל אביב • פולים מסחר ישיר • פתוח א׳-ו׳ 07:30-19:00 • קפה ספיישלטי ללא פשרות • ';
    marquee.textContent = text.repeat(4);
    
    if (state.reducedMotion) {
      marquee.style.animation = 'none';
      marquee.style.whiteSpace = 'nowrap';
      marquee.style.overflow = 'hidden';
      marquee.style.textOverflow = 'ellipsis';
    }
  }

  function initFooter() {
    if (!els.footerLinks) return;
    els.footerLinks.innerHTML = `
      <nav class="footer-nav" aria-label="קישורים מהירים">
        <h4>ניווט</h4>
        <ul>
          <li><a href="#hero">בית</a></li>
          <li><a href="#brew-lab">תפריט פולים</a></li>
          <li><a href="#subscriptions">מנויים</a></li>
          <li><a href="#visit-section">הסניף</a></li>
          <li><a href="#vip-form">הזמנת טעימה</a></li>
        </ul>
      </nav>
      <div class="footer-contact">
        <h4>צור קשר</h4>
        <address>
          <p>שינקין 42, תל אביב 6510001</p>
          <p><a href="tel:+97235551234">03-555-1234</a></p>
          <p><a href="mailto:hello@kora.coffee">hello@kora.coffee</a></p>
        </address>
      </div>
      <div class="footer-social">
        <h4>עקבו אחרינו</h4>
        <div class="social-links">
          <a href="https://instagram.com" target="_blank" rel="noopener" aria-label="אינסטגרם">IG</a>
          <a href="https://twitter.com" target="_blank" rel="noopener" aria-label="טוויטר">TW</a>
          <a href="https://linkedin.com" target="_blank" rel="noopener" aria-label="לינקדאין">IN</a>
        </div>
      </div>
    `;

    if (els.footerCopy) {
      els.footerCopy.innerHTML = `
        <p>&copy; ${new Date().getFullYear()} KŌRA — מעבדת קלייה וקפה ספיישלטי. כל הזכויות שמורות.</p>
        <p class="colophon">עוצב ונבנה בגאווה בתל אביב • קוד פתוח • נגישות WCAG 2.1 AA</p>
      `;
    }
  }

  function initHeroContent() {
    if (els.heroHeadline) {
      els.heroHeadline.textContent = 'קורה — מעבדת קלייה וקפה ספיישלטי';
    }
    if (els.heroSubhead) {
      els.heroSubhead.textContent = 'קלייה יומית בתל אביב. פולים מסחר ישיר מחוות מובחרות. חווית קפה ללא פשרות — מהחווה לספל.';
    }
    if (els.heroCta) {
      els.heroCta.textContent = 'הזמן טעימה עכשיו';
      els.heroCta.addEventListener('click', () => {
        els.vipForm?.scrollIntoView({ behavior: state.reducedMotion ? 'auto' : 'smooth', block: 'center' });
        setTimeout(() => els.vipName?.focus(), 300);
      });
    }
  }

  function initRoastCurveSvg() {
    if (!els.roastCurve) return;
    els.roastCurve.innerHTML = `
      <svg viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="curveGrad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#B5482A"/>
            <stop offset="50%" stop-color="#D4A574"/>
            <stop offset="100%" stop-color="#F5F2EC"/>
          </linearGradient>
        </defs>
        <path 
          d="M 10 100 Q 50 80, 100 60 Q 150 30, 200 40 Q 250 55, 290 30" 
          fill="none" 
          stroke="url(#curveGrad)" 
          stroke-width="2.5" 
          stroke-linecap="round"
          stroke-dasharray="380"
          stroke-dashoffset="380"
        />
        <g font-family="IBM Plex Mono" font-size="9" fill="#F5F2EC" opacity="0.6">
          <text x="10" y="115">18°C</text>
          <text x="140" y="115">205°C</text>
          <text x="270" y="115">218°C</text>
        </g>
      </svg>
    `;
  }

  async function init() {
    cacheElements();
    initReducedMotion();
    
    initHeroContent();
    initTicker();
    initNavigation();
    initRoastCurveSvg();
    initChapterStrip();
    initBlendSelector();
    await fetchWeather();
    initChart();
    await fetchCurrencyRates();
    initCurrencySwitcher();
    initMap();
    renderAddressAndHours();
    initVipForm();
    initFooter();

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', () => {
      if (state.mapInstance) state.mapInstance.invalidateSize();
    });
    
    state.rafId = requestAnimationFrame(rafLoop);
    
    if (window.lucide) window.lucide.createIcons();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();