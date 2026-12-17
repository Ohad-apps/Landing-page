(() => {
  'use strict';

  // ============================================
  // STATE & CONFIG
  // ============================================
  const state = {
    scrollP: 0,
    reducedMotion: false,
    weather: null,
    currencyRates: { ILS: 1, USD: 1, EUR: 1 },
    currentCurrency: 'ILS',
    currentBlend: 0,
    map: null,
    chart: null,
    blends: [
      {
        id: 'ethiopia',
        name: 'אתיופיה יירגשף',
        origin: 'יירגשף, אתיופיה',
        altitude: '1,950–2,100 מ׳',
        process: 'טבעי (Natural)',
        notes: 'יסמין, ברגמוט, אוכמניות, גוף משיי',
        recipe: 'V60 • 15 גר׳ • 250 מ״ל • 93°C • 2:30 דק׳',
        photo: './assets/asset-cd8d3272.jpg',
        radar: { aroma: 9, flavor: 9, acidity: 8, body: 7, balance: 8, sweetness: 9 }
      },
      {
        id: 'colombia',
        name: 'קולומביה הואילה',
        origin: 'הואילה, קולומביה',
        altitude: '1,600–1,850 מ׳',
        process: 'שטוף (Washed)',
        notes: 'תפוח ירוק, קרמל, שקדים, חמיצות בהירה',
        recipe: 'Kalita Wave • 18 גר׳ • 300 מ״ל • 94°C • 3:00 דק׳',
        photo: './assets/asset-b4173e7f.jpg',
        radar: { aroma: 8, flavor: 8, acidity: 9, body: 7, balance: 9, sweetness: 8 }
      },
      {
        id: 'kora-night',
        name: 'תערובת לילה קורה',
        origin: 'ברזיל + אתיופיה + גואטמלה',
        altitude: '1,200–1,900 מ׳',
        process: 'מעורב (Natural + Washed)',
        notes: 'שוקולד מריר, אגוזי לוז, דובדבן, גוף מלא',
        recipe: 'Espresso • 18.5 גר׳ • 36 מ״ל • 93°C • 28 ש׳',
        photo: './assets/asset-68fe129a.jpg',
        radar: { aroma: 8, flavor: 9, acidity: 5, body: 9, balance: 8, sweetness: 7 }
      }
    ],
    plans: [
      {
        id: 'studio',
        name: 'סטודיו',
        basePriceUSD: 45,
        features: ['שקית 250 גר׳ בחודש', 'בחירת קלייה שבועית', 'משלוח חינם בישראל', 'גישה למהדורות מוגבלות', 'כרטיס טעימה חודשי']
      },
      {
        id: 'roaster',
        name: 'רוסטר',
        basePriceUSD: 85,
        features: ['2 שקיות 250 גר׳ בחודש', 'בחירת קלייה שבועית', 'משלוח חינם עולמי', 'גישה מוקדמת למיקרולוטים', 'סדנת קלייה רבעונית', 'כרטיס VIP שנתי']
      },
      {
        id: 'lab',
        name: 'מעבדה',
        basePriceUSD: 150,
        features: ['4 שקיות 250 גר׳ בחודש', 'התאמה אישית מלאה', 'משלוח אקספרס עולמי', 'גישה לכל המיקרולוטים', 'סדנה חודשית 1-על-1', 'כרטיס מייסד לכל החיים', 'ייעוץ קלייה אישי']
      }
    ],
    vipForm: { name: '', contact: '', date: '', time: '' },
    vipErrors: {}
  };

  // ============================================
  // DOM REFERENCES (null-guarded)
  // ============================================
  const $ = (id) => document.getElementById(id);
  const els = {
    ticker: $('ticker'),
    header: $('header'),
    logo: $('logo'),
    navDrawer: $('nav-drawer'),
    navLinks: $('nav-links'),
    hero: $('hero'),
    heroHeadline: $('hero-headline'),
    heroSubhead: $('hero-subhead'),
    heroMeta: $('hero-meta'),
    weatherBadge: $('weather-badge'),
    weatherTemp: $('weather-temp'),
    weatherRec: $('weather-rec'),
    heroCta: $('hero-cta'),
    heroPhoto: $('hero-photo'),
    scrollProgress: $('scroll-progress'),
    chapterStrip: $('chapter-strip'),
    chapterItems: $('chapter-items'),
    chapterTemp: $('chapter-temp'),
    roastCurve: $('roast-curve'),
    brewLab: $('brew-lab'),
    blendSelector: $('blend-selector'),
    blendOptions: $('blend-options'),
    blendPhoto: $('blend-photo'),
    blendSpecs: $('blend-specs'),
    blendChart: $('blend-chart'),
    subscriptions: $('subscriptions'),
    planRows: $('plan-rows'),
    currencySwitcher: $('currency-switcher'),
    visitSection: $('visit-section'),
    map: $('map'),
    mapAddress: $('map-address'),
    mapHours: $('map-hours'),
    vipForm: $('vip-form'),
    vipName: $('vip-name'),
    vipContact: $('vip-contact'),
    vipDate: $('vip-date'),
    vipTime: $('vip-time'),
    vipSubmit: $('vip-submit'),
    vipConfirm: $('vip-confirm'),
    vipQr: $('vip-qr'),
    footer: $('footer'),
    footerBrand: $('footer-brand'),
    footerContact: $('footer-contact'),
    footerLinks: $('footer-links'),
    footerCopy: $('footer-copy')
  };

  // ============================================
  // UTILITIES
  // ============================================
  const fmtILS = (n) => new Intl.NumberFormat('he-IL', { style: 'currency', currency: 'ILS', minimumFractionDigits: 0 }).format(n);
  const fmtUSD = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(n);
  const fmtEUR = (n) => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0 }).format(n);
  const formatPrice = (usd) => {
    switch (state.currentCurrency) {
      case 'USD': return fmtUSD(usd);
      case 'EUR': return fmtEUR(usd * state.currencyRates.EUR);
      default: return fmtILS(usd * state.currencyRates.ILS);
    }
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const setCSSVar = (name, val) => document.documentElement.style.setProperty(name, val);

  // ============================================
  // INITIALIZATION
  // ============================================
  function init() {
    // Reduced motion
    state.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Populate static content
    populateStaticContent();

    // Event listeners
    bindEvents();

    // Async fetches
    fetchWeather();
    fetchCurrencyRates();

    // Initialize components
    initChapterStrip();
    initBlendSelector();
    initSubscriptions();
    initMap();
    initVIPForm();

    // Start scroll loop
    if (!state.reducedMotion) requestAnimationFrame(scrollLoop);
    else updateScrollProgress(0);
  }

  // ============================================
  // STATIC CONTENT POPULATION
  // ============================================
  function populateStaticContent() {
    // Ticker
    if (els.ticker) {
      els.ticker.innerHTML = `
        <div class="ticker-marquee" aria-live="polite">
          <span>קלייה יומית בתל אביב • פולים מסחר ישיר • פתוח א׳-ו׳ 07:30-19:00</span>
          <span>קלייה יומית בתל אביב • פולים מסחר ישיר • פתוח א׳-ו׳ 07:30-19:00</span>
        </div>`;
    }

    // Hero copy
    if (els.heroHeadline) els.heroHeadline.textContent = 'קורה — מעבדת קלייה וקפה ספיישלטי';
    if (els.heroSubhead) els.heroSubhead.textContent = 'קולים בתל אביב פולים ממסחר ישיר, בקצוות קטנים, בדיוק כירורגי. בואו לטעום את ההבדל.';
    if (els.heroMeta) els.heroMeta.innerHTML = '<span>שינקין 42, תל אביב</span><span>א׳-ה׳ 07:30-19:00 • ו׳ 08:00-15:00</span>';
    if (els.heroCta) els.heroCta.innerHTML = '<span>הזמנת טעימה</span><span aria-hidden="true">→</span>';

    // Chapter strip
    if (els.chapterItems) {
      els.chapterItems.innerHTML = state.blends.map((b, i) => `
        <button class="chapter-item${i === 0 ? ' chapter-active' : ''}" data-index="${i}" aria-label="${b.name}">
          <span class="chapter-label">${b.name}</span>
          <span class="chapter-dot" aria-hidden="true"></span>
        </button>`).join('');
    }

    // Roast curve SVG
    if (els.roastCurve) {
      els.roastCurve.innerHTML = `
        <svg class="roast-svg" viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true">
          <path class="curve-path" d="M20,100 C60,80 120,40 150,20 C180,0 240,30 280,20" fill="none" stroke="#B5482A" stroke-width="2" stroke-linecap="round" stroke-dasharray="420" stroke-dashoffset="420"/>
          <g class="curve-markers" fill="#151A17" font-family="IBM Plex Mono" font-size="10" text-anchor="middle">
            <text x="20" y="115">18°C</text>
            <text x="150" y="10">205°C</text>
            <text x="280" y="115">218°C</text>
          </g>
        </svg>`;
    }

    // Blend selector
    if (els.blendOptions) {
      els.blendOptions.innerHTML = state.blends.map((b, i) => `
        <button class="blend-option${i === 0 ? ' blend-active' : ''}" data-index="${i}" aria-label="${b.name}">
          ${b.name}
        </button>`).join('');
    }

    // Map address & hours
    if (els.mapAddress) els.mapAddress.innerHTML = '<strong>קורה — מעבדת קלייה</strong><br>שינקין 42, תל אביב 6510001<br><a href="tel:+97235551234">03-555-1234</a>';
    if (els.mapHours) els.mapHours.innerHTML = `
      <table class="hours-table" aria-label="שעות פתיחה">
        <tbody>
          <tr><th>א׳-ה׳</th><td>07:30 – 19:00</td></tr>
          <tr><th>ו׳</th><td>08:00 – 15:00</td></tr>
          <tr><th>שבת</th><td>סגור</td></tr>
        </tbody>
      </table>`;

    // Footer
    if (els.footerBrand) els.footerBrand.innerHTML = '<strong>KŌRA</strong><br>מעבדת קלייה וקפה ספיישלטי<br>שינקין 42, תל אביב';
    if (els.footerContact) els.footerContact.innerHTML = '<a href="tel:+97235551234">03-555-1234</a><br><a href="mailto:hello@kora.coffee">hello@kora.coffee</a><br><a href="https://instagram.com/kora.coffee" target="_blank" rel="noopener">@kora.coffee</a>';
    if (els.footerLinks) els.footerLinks.innerHTML = '<nav aria-label="קישורים מהירים"><a href="#hero">הבית</a><a href="#brew-lab">מעבדת טעמים</a><a href="#subscriptions">מנויים</a><a href="#visit-section">ביקור והזמנה</a></nav>';
    if (els.footerCopy) els.footerCopy.textContent = '© 2025 KŌRA. כל הזכויות שמורות.';

    // Hero photo
    if (els.heroPhoto) {
      els.heroPhoto.innerHTML = `<img class="photo-parallax" src="https://image.pollinations.ai/prompt/bright+minimalist+tokyo+specialty+coffee+bar+natural+daylight+limestone+counter+editorial+photography?width=600&height=360&nologo=true&seed=77" alt="בר קפה מינימליסטי מואר באור יום טבעי" loading="eager">`;
    }
  }

  // ============================================
  // EVENT BINDING
  // ============================================
  function bindEvents() {
    // Nav drawer toggle
    if (els.logo) els.logo.addEventListener('click', toggleNavDrawer);
    if (els.navLinks) {
      els.navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', closeNavDrawer));
    }

    // Chapter items
    if (els.chapterItems) {
      els.chapterItems.addEventListener('click', (e) => {
        const btn = e.target.closest('.chapter-item');
        if (btn) setActiveChapter(parseInt(btn.dataset.index, 10));
      });
    }

    // Blend options
    if (els.blendOptions) {
      els.blendOptions.addEventListener('click', (e) => {
        const btn = e.target.closest('.blend-option');
        if (btn) setActiveBlend(parseInt(btn.dataset.index, 10));
      });
    }

    // Currency switcher
    if (els.currencySwitcher) {
      els.currencySwitcher.addEventListener('click', (e) => {
        const btn = e.target.closest('.currency-btn');
        if (btn) setCurrency(btn.dataset.currency);
      });
    }

    // VIP form inputs
    if (els.vipName) els.vipName.addEventListener('input', (e) => validateField('name', e.target.value));
    if (els.vipContact) els.vipContact.addEventListener('input', (e) => validateField('contact', e.target.value));
    if (els.vipDate) els.vipDate.addEventListener('change', (e) => validateField('date', e.target.value));
    if (els.vipTime) els.vipTime.addEventListener('change', (e) => validateField('time', e.target.value));
    if (els.vipForm) els.vipForm.addEventListener('submit', handleVIPSubmit);

    // Scroll progress click (scroll to top)
    if (els.scrollProgress) els.scrollProgress.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // ============================================
  // NAV DRAWER
  // ============================================
  function toggleNavDrawer() {
    const open = els.navDrawer?.classList.toggle('nav-drawer-open');
    if (els.logo) els.logo.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  function closeNavDrawer() {
    els.navDrawer?.classList.remove('nav-drawer-open');
    if (els.logo) els.logo.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  // ============================================
  // SCROLL CHOREOGRAPHY
  // ============================================
  function scrollLoop() {
    const scrollY = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const p = maxScroll > 0 ? clamp(scrollY / maxScroll, 0, 1) : 0;
    updateScrollProgress(p);
    requestAnimationFrame(scrollLoop);
  }

  function updateScrollProgress(p) {
    state.scrollP = p;
    setCSSVar('--scroll-p', p.toFixed(4));
    if (els.scrollProgress) {
      els.scrollProgress.textContent = `${Math.round(p * 100)}%`;
      els.scrollProgress.style.setProperty('--p', p);
    }
    updateChapterStrip(p);
    updateHeroParallax(p);
  }

  function updateHeroParallax(p) {
    const photo = els.heroPhoto?.querySelector('.photo-parallax');
    if (photo) {
      const translateY = p * 120;
      const scale = 1 + p * 0.15;
      photo.style.transform = `translateY(${translateY}px) scale(${scale})`;
    }
  }

  function updateChapterStrip(p) {
    // Map scroll to chapter (3 chapters)
    const chapterIndex = Math.min(2, Math.floor(p * 3));
    if (chapterIndex !== state.currentBlend) {
      setActiveChapter(chapterIndex, false);
    }
    // Update temperature display based on scroll
    const temps = [18, 205, 218];
    const t = temps[chapterIndex] || 18;
    if (els.chapterTemp) els.chapterTemp.textContent = `${t}°C`;
    // Animate curve
    const path = els.roastCurve?.querySelector('.curve-path');
    if (path && !state.reducedMotion) {
      const totalLen = 420;
      const offset = totalLen * (1 - clamp(p * 1.5, 0, 1));
      path.style.strokeDashoffset = offset;
    }
  }

  // ============================================
  // CHAPTER STRIP & ROAST CURVE
  // ============================================
  function initChapterStrip() {
    // Initial state
    setActiveChapter(0, false);
  }

  function setActiveChapter(index, scroll = true) {
    state.currentBlend = index;
    const items = els.chapterItems?.querySelectorAll('.chapter-item');
    items?.forEach((item, i) => {
      item.classList.toggle('chapter-active', i === index);
      item.setAttribute('aria-selected', i === index);
    });
    // Update blend selector to match
    setActiveBlend(index, false);
    if (scroll && !state.reducedMotion) {
      const section = document.getElementById(['hero', 'brew-lab', 'subscriptions'][index] || 'hero');
      section?.scrollIntoView({ behavior: 'smooth' });
    }
  }

  // ============================================
  // WEATHER (Open-Meteo)
  // ============================================
  async function fetchWeather() {
    try {
      const res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=32.0753&longitude=34.7748&current_weather=true&timezone=Asia/Jerusalem');
      if (!res.ok) throw new Error('Weather fetch failed');
      const data = await res.json();
      state.weather = data.current_weather;
      renderWeather();
    } catch (e) {
      console.warn('Weather fallback:', e);
      state.weather = { temperature: 24, windspeed: 12, weathercode: 0 };
      renderWeather();
    }
  }

  function renderWeather() {
    const w = state.weather;
    if (!w) return;
    const temp = Math.round(w.temperature);
    const codes = {
      0: 'בהיר', 1: 'בהיר בעיקר', 2: 'חלקית מעונן', 3: 'מעונן',
      45: 'ערפל', 48: 'ערפל כפור', 51: 'טפטוף קל', 53: 'טפטוף',
      55: 'טפטוף כבד', 61: 'גשם קל', 63: 'גשם', 65: 'גשם כבד',
      71: 'שלג קל', 73: 'שלג', 75: 'שלג כבד', 80: 'ממטרים קלים',
      81: 'ממטרים', 82: 'ממטרים כבדים', 95: 'סערה', 96: 'סערה עם ברד'
    };
    const desc = codes[w.weathercode] || 'לא ידוע';
    const rec = getWeatherRecommendation(temp, w.weathercode);
    if (els.weatherTemp) els.weatherTemp.textContent = `${temp}°C`;
    if (els.weatherBadge) els.weatherBadge.querySelector('.weather-desc')?.remove();
    if (els.weatherBadge) els.weatherBadge.insertAdjacentHTML('beforeend', `<span class="weather-desc">${desc}</span>`);
    if (els.weatherRec) els.weatherRec.textContent = rec;
  }

  function getWeatherRecommendation(temp, code) {
    if (code >= 61) return 'יום גשום — מושלם לאספרסו כפול בפנים החמימים.';
    if (temp >= 28) return 'חם בחוץ — קולד ברו או אייס וי60 יצננו אתכם.';
    if (temp <= 15) return 'קריר — קפוצ׳ינו חם או פילטר וינטג׳ יחממו את הידיים.';
    return 'מזג אוויר אידיאלי — כל שיטת חליטה תעבוד נפלא.';
  }

  // ============================================
  // CURRENCY (Frankfurter)
  // ============================================
  async function fetchCurrencyRates() {
    try {
      const res = await fetch('https://api.frankfurter.app/latest?from=USD&to=ILS,EUR');
      if (!res.ok) throw new Error('Currency fetch failed');
      const data = await res.json();
      state.currencyRates = { ILS: data.rates.ILS || 3.7, USD: 1, EUR: data.rates.EUR || 0.92 };
      renderSubscriptions();
    } catch (e) {
      console.warn('Currency fallback:', e);
      state.currencyRates = { ILS: 3.7, USD: 1, EUR: 0.92 };
      renderSubscriptions();
    }
  }

  function setCurrency(currency) {
    state.currentCurrency = currency;
    const btns = els.currencySwitcher?.querySelectorAll('.currency-btn');
    btns?.forEach(b => b.classList.toggle('currency-active', b.dataset.currency === currency));
    renderSubscriptions();
  }

  // ============================================
  // BLEND SELECTOR & CHART.JS
  // ============================================
  function initBlendSelector() {
    setActiveBlend(0, false);
  }

  function setActiveBlend(index, renderChart = true) {
    state.currentBlend = index;
    const blend = state.blends[index];
    const options = els.blendOptions?.querySelectorAll('.blend-option');
    options?.forEach((opt, i) => {
      opt.classList.toggle('blend-active', i === index);
      opt.setAttribute('aria-selected', i === index);
    });
    // Update photo
    if (els.blendPhoto) {
      els.blendPhoto.innerHTML = `<img src="${blend.photo}" alt="${blend.name} — פולי קפה" loading="lazy">`;
    }
    // Update specs
    if (els.blendSpecs) {
      els.blendSpecs.innerHTML = `
        <table class="spec-table" aria-label="מפרט ${blend.name}">
          <tbody>
            <tr><th>מקור</th><td>${blend.origin}</td></tr>
            <tr><th>גובה</th><td>${blend.altitude}</td></tr>
            <tr><th>עיבוד</th><td>${blend.process}</td></tr>
            <tr><th>תווי טעם</th><td>${blend.notes}</td></tr>
            <tr><th>מתכון חליטה</th><td>${blend.recipe}</td></tr>
          </tbody>
        </table>`;
    }
    if (renderChart) renderRadarChart(blend.radar);
  }

  function renderRadarChart(data) {
    const ctx = els.blendChart?.getContext('2d');
    if (!ctx) return;
    try {
      if (state.chart) state.chart.destroy();
      state.chart = new Chart(ctx, {
        type: 'radar',
        data: {
          labels: ['ארומה', 'טעם', 'חמיצות', 'גוף', 'איזון', 'מתיקות'],
          datasets: [{
            label: state.blends[state.currentBlend].name,
            data: Object.values(data),
            backgroundColor: 'rgba(181, 72, 42, 0.18)',
            borderColor: '#B5482A',
            borderWidth: 2,
            pointBackgroundColor: '#B5482A',
            pointBorderColor: '#F5F2EC',
            pointRadius: 4,
            pointHoverRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          animation: state.reducedMotion ? false : { duration: 800, easing: 'easeOutQuart' },
          scales: {
            r: {
              min: 0, max: 10,
              grid: { color: 'rgba(21,26,23,0.12)' },
              angleLines: { color: 'rgba(21,26,23,0.12)' },
              pointLabels: { font: { family: 'Heebo', size: 11 }, color: '#151A17' },
              ticks: { display: false, stepSize: 2 },
              suggestedMin: 0, suggestedMax: 10
            }
          },
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#151A17',
              titleFont: { family: 'Frank Ruhl Libre', size: 13 },
              bodyFont: { family: 'Heebo', size: 12 },
              padding: 12,
              cornerRadius: 4
            }
          }
        }
      });
    } catch (e) {
      console.warn('Chart.js error:', e);
      if (els.blendChart) els.blendChart.style.display = 'none';
    }
  }

  // ============================================
  // SUBSCRIPTIONS
  // ============================================
  function initSubscriptions() {
    renderSubscriptions();
  }

  function renderSubscriptions() {
    if (!els.planRows) return;
    els.planRows.innerHTML = state.plans.map((plan, i) => `
      <article class="subscription-row${i === 0 ? ' plan-active' : ''}" data-plan="${plan.id}">
        <header class="plan-header">
          <h3 class="plan-name">${plan.name}</h3>
          <div class="plan-price" data-usd="${plan.basePriceUSD}">${formatPrice(plan.basePriceUSD)}<span class="plan-period">/חודש</span></div>
        </header>
        <ul class="plan-features" aria-label="תכולות ${plan.name}">
          ${plan.features.map(f => `<li><span class="feature-dot" aria-hidden="true"></span>${f}</li>`).join('')}
        </ul>
        <button class="plan-cta" data-plan="${plan.id}">בחירת ${plan.name}</button>
      </article>`).join('');

    // Currency switcher
    if (els.currencySwitcher) {
      els.currencySwitcher.innerHTML = `
        <button class="currency-btn${state.currentCurrency === 'ILS' ? ' currency-active' : ''}" data-currency="ILS" aria-label="שקל ישראלי">ILS ₪</button>
        <button class="currency-btn${state.currentCurrency === 'USD' ? ' currency-active' : ''}" data-currency="USD" aria-label="דולר אמריקאי">USD $</button>
        <button class="currency-btn${state.currentCurrency === 'EUR' ? ' currency-active' : ''}" data-currency="EUR" aria-label="אירו">EUR €</button>`;
    }
  }

  // ============================================
  // MAP (Leaflet)
  // ============================================
  function initMap() {
    if (!els.map) return;
    try {
      // Ensure Leaflet CSS is loaded
      if (!document.querySelector('link[href*="leaflet.css"]')) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);
      }
      // Wait for Leaflet to be available
      const waitForLeaflet = () => {
        if (window.L) {
          state.map = L.map('map', { zoomControl: false, scrollWheelZoom: false, draggable: !state.reducedMotion }).setView([32.0753, 34.7748], 16);
          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19
          }).addTo(state.map);
          L.marker([32.0753, 34.7748]).addTo(state.map)
            .bindPopup('KŌRA — מעבדת קלייה וקפה ספיישלטי<br>שינקין 42, תל אביב')
            .openPopup();
          // Fix map render after drawer toggles
          setTimeout(() => state.map?.invalidateSize(), 100);
        } else {
          setTimeout(waitForLeaflet, 50);
        }
      };
      waitForLeaflet();
    } catch (e) {
      console.warn('Leaflet error:', e);
      els.map.innerHTML = '<div class="map-fallback" style="display:flex;align-items:center;justify-content:center;height:100%;background:#e8e4dc;color:#151A17;font-family:Heebo;">מפה לא זמינה כרגע<br><small>שינקין 42, תל אביב</small></div>';
    }
  }

  // ============================================
  // VIP FORM & VALIDATION
  // ============================================
  function initVIPForm() {
    // Set min date to today
    if (els.vipDate) {
      const today = new Date().toISOString().split('T')[0];
      els.vipDate.min = today;
      els.vipDate.value = today;
    }
    // Time slots
    if (els.vipTime) {
      const slots = ['08:00', '09:30', '11:00', '12:30', '14:00', '15:30', '17:00', '18:30'];
      els.vipTime.innerHTML = '<option value="">בחרו שעה</option>' + slots.map(s => `<option value="${s}">${s}</option>`).join('');
    }
  }

  function validateField(field, value) {
    let error = '';
    switch (field) {
      case 'name':
        if (!value.trim()) error = 'שם מלא הוא שדה חובה';
        else if (value.trim().length < 2) error = 'שם קצר מדי';
        break;
      case 'contact':
        if (!value.trim()) error = 'טלפון או אימייל הם שדה חובה';
        else if (!/^[\d\s\-\+\(\)]{9,}$/.test(value) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          error = 'הזינו טלפון ישראלי תקין או אימייל';
        }
        break;
      case 'date':
        if (!value) error = 'בחרו תאריך';
        else if (new Date(value) < new Date(new Date().setHours(0,0,0,0))) error = 'התאריך חייב להיות היום או בעתיד';
        break;
      case 'time':
        if (!value) error = 'בחרו שעה';
        break;
    }
    state.vipErrors[field] = error;
    const input = els[`vip${field.charAt(0).toUpperCase() + field.slice(1)}`];
    const errorEl = input?.parentElement?.querySelector('.field-error');
    if (errorEl) errorEl.textContent = error;
    input?.setAttribute('aria-invalid', error ? 'true' : 'false');
    return !error;
  }

  function validateAll() {
    return ['name', 'contact', 'date', 'time'].every(f => validateField(f, state.vipForm[f]));
  }

  async function handleVIPSubmit(e) {
    e.preventDefault();
    if (!validateAll()) return;

    // Disable submit
    if (els.vipSubmit) {
      els.vipSubmit.disabled = true;
      els.vipSubmit.textContent = 'מייצר כרטיס…';
    }

    // Generate QR code
    const ticketData = JSON.stringify({
      name: state.vipForm.name,
      contact: state.vipForm.contact,
      date: state.vipForm.date,
      time: state.vipForm.time,
      issued: new Date().toISOString(),
      id: 'KORA-' + Date.now().toString(36).toUpperCase()
    });

    try {
      if (els.vipQr && window.QRCode) {
        els.vipQr.innerHTML = '';
        new QRCode(els.vipQr, {
          text: ticketData,
          width: 120,
          height: 120,
          colorDark: '#151A17',
          colorLight: '#F5F2EC',
          correctLevel: QRCode.CorrectLevel.M
        });
      }
    } catch (e) {
      console.warn('QRCode error:', e);
      if (els.vipQr) els.vipQr.innerHTML = '<div style="width:120px;height:120px;background:#151A17;color:#F5F2EC;display:flex;align-items:center;justify-content:center;font-family:IBM Plex Mono;font-size:10px;">QR לא זמין</div>';
    }

    // Show confirmation
    if (els.vipConfirm) {
      els.vipConfirm.innerHTML = `
        <div class="ticket-stub">
          <header class="ticket-header">
            <span class="ticket-brand">KŌRA</span>
            <span class="ticket-type">כרטיס VIP — טעימה מודרכת</span>
          </header>
          <div class="ticket-body">
            <div class="ticket-field"><strong>שם:</strong> ${state.vipForm.name}</div>
            <div class="ticket-field"><strong>קשר:</strong> ${state.vipForm.contact}</div>
            <div class="ticket-field"><strong>תאריך:</strong> ${formatHebrewDate(state.vipForm.date)}</div>
            <div class="ticket-field"><strong>שעה:</strong> ${state.vipForm.time}</div>
            <div class="ticket-field"><strong>מספר:</strong> KORA-${Date.now().toString(36).toUpperCase()}</div>
          </div>
          <footer class="ticket-footer">
            <span>הציגו בכניסה לקורה, שינקין 42</span>
            <span>בתוקף למועד הנקוב בלבד</span>
          </footer>
        </div>`;
      els.vipConfirm.classList.add('show');
      els.vipConfirm.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    // Confetti
    try {
      if (window.confetti) {
        confetti({
          particleCount: 120,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#B5482A', '#151A17', '#F5F2EC', '#D4A574'],
          scalar: 1.2
        });
      }
    } catch (e) {
      console.warn('Confetti error:', e);
    }

    // Reset form
    state.vipForm = { name: '', contact: '', date: '', time: '' };
    ['vipName', 'vipContact', 'vipDate', 'vipTime'].forEach(id => {
      const el = els[id];
      if (el) el.value = '';
    });
    if (els.vipDate) els.vipDate.value = new Date().toISOString().split('T')[0];

    // Re-enable submit
    if (els.vipSubmit) {
      els.vipSubmit.disabled = false;
      els.vipSubmit.textContent = 'קבלת כרטיס VIP';
    }
  }

  function formatHebrewDate(iso) {
    const d = new Date(iso + 'T00:00:00');
    return d.toLocaleDateString('he-IL', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  }

  // ============================================
  // START
  // ============================================
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();