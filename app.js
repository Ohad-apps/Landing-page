(() => {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sections = Array.from({ length: 6 }, (_, i) => document.getElementById(`section-0${i + 1}`)).filter(Boolean);
  const sectionNumbers = Array.from({ length: 6 }, (_, i) => document.getElementById(`section-number-${i + 1}`)).filter(Boolean);
  const scrollProgress = document.getElementById('scroll-progress');
  const heroImage = document.getElementById('hero-image');
  const heroHeadline = document.getElementById('hero-headline');
  const hairlineRule = document.getElementById('hairline-rule');
  const roastTemp = document.getElementById('roast-temp');
  const roastCurve = document.getElementById('roast-curve');
  const roastBlendName = document.getElementById('roast-blend-name');
  const roastBlendNotes = document.getElementById('roast-blend-notes');
  const roastTabs = document.getElementById('roast-tabs');
  const flavorChartCanvas = document.getElementById('flavor-chart');
  const subPlans = document.getElementById('sub-plans');
  const subCurrency = document.getElementById('sub-currency');
  const vipForm = document.getElementById('vip-form');
  const vipName = document.getElementById('vip-name');
  const vipEmail = document.getElementById('vip-email');
  const vipQr = document.getElementById('vip-qr');
  const vipPass = document.getElementById('vip-pass');
  const confettiCanvas = document.getElementById('confetti-canvas');
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  const mapDiv = document.getElementById('map');
  const weatherTemp = document.getElementById('weather-temp');
  const weatherCondition = document.getElementById('weather-condition');
  const weatherDrink = document.getElementById('weather-drink');
  const weatherCard = document.getElementById('weather-card');

  const blends = [
    { id: 'ethiopia', name: 'אתיופיה יירגשף', notes: 'יסמין, ברגמוט, אפרסק לבן, גוף משיי', flavor: [8, 9, 7, 6, 8, 7], img: './assets/asset-fe62bad0.jpg', tempCurve: [18, 95, 165, 195, 205, 210, 218] },
    { id: 'colombia', name: 'קולומביה הואילה', notes: 'שוקולד חלב, קרמל, תפוח ירוק, חמיצות מאוזנת', flavor: [7, 7, 8, 8, 7, 8], img: './assets/asset-632bffbf.jpg', tempCurve: [18, 90, 160, 190, 202, 208, 216] },
    { id: 'night', name: 'תערובת לילה', notes: 'שוקולד מריר, אגוזי לוז, דבש, גוף מלא', flavor: [6, 6, 9, 9, 6, 9], img: './assets/asset-e1756aa1.jpg', tempCurve: [18, 85, 155, 185, 200, 212, 218] }
  ];

  const plans = [
    { id: 'studio', name: 'סטודיו', basePrice: 89, desc: '250 גר׳ לחודש, קלייה טרייה שבועית, משלוח חינם' },
    { id: 'roaster', name: 'רוסטר', basePrice: 169, desc: '500 גר׳ לחודש, גישה למיקרו-לוטים, כוס טעימה חודשית' },
    { id: 'lab', name: 'מעבדה', basePrice: 299, desc: '1 ק״ג לחודש, סדנת קלייה רבעונית, קפה נסיוני בלעדי' }
  ];

  let currentBlend = 0;
  let currentCurrency = 'ILS';
  let rates = { ILS: 1, USD: 0.27, EUR: 0.25 };
  let flavorChart = null;
  let map = null;
  let scrollY = 0;
  let maxScroll = 0;
  let sectionProgress = [0, 0, 0, 0, 0, 0];
  let weatherData = null;

  function init() {
    setupNavigation();
    setupRoastTabs();
    setupCurrencySwitcher();
    setupVipForm();
    initFlavorChart();
    fetchWeather();
    fetchCurrencyRates();
    initMap();
    setupMonograms();
    if (!prefersReduced) requestAnimationFrame(scrollLoop);
    else applyReducedMotionStyles();
    updateTheme();
  }

  function setupNavigation() {
    navToggle?.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', !expanded);
      navMenu?.classList.toggle('open');
    });
    navMenu?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      navMenu.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    }));
  }

  function setupMonograms() {
    const roaster = document.getElementById('monogram-roaster');
    const review1 = document.getElementById('monogram-review1');
    const review2 = document.getElementById('monogram-review2');
    if (roaster) roaster.textContent = 'ר.ק';
    if (review1) review1.textContent = 'ד.מ';
    if (review2) review2.textContent = 'ש.א';
  }

  function applyReducedMotionStyles() {
    document.documentElement.classList.add('no-motion');
    sections.forEach(s => s?.classList.add('reveal-clip'));
    if (heroImage) heroImage.style.transform = 'none';
    if (hairlineRule) hairlineRule.style.transform = 'scaleX(1)';
  }

  function scrollLoop() {
    scrollY = window.scrollY;
    maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const overallProgress = maxScroll > 0 ? Math.min(scrollY / maxScroll, 1) : 0;

    if (scrollProgress) scrollProgress.style.transform = `scaleX(${overallProgress})`;

    updateSectionProgress();
    updateHeroParallax(overallProgress);
    updateStickyRoast();
    updateTheme();
    updateReveals();

    requestAnimationFrame(scrollLoop);
  }

  function updateSectionProgress() {
    const viewportCenter = scrollY + window.innerHeight / 2;
    sections.forEach((section, i) => {
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const sectionTop = rect.top + scrollY;
      const sectionHeight = rect.height;
      const start = sectionTop - window.innerHeight / 2;
      const end = sectionTop + sectionHeight - window.innerHeight / 2;
      let p = 0;
      if (viewportCenter <= start) p = 0;
      else if (viewportCenter >= end) p = 1;
      else p = (viewportCenter - start) / (end - start);
      sectionProgress[i] = Math.max(0, Math.min(1, p));
      section.style.setProperty('--p', p.toFixed(3));
    });
  }

  function updateHeroParallax(overallProgress) {
    if (!heroImage || !heroHeadline) return;
    const heroSection = document.getElementById('section-01');
    if (!heroSection) return;
    const rect = heroSection.getBoundingClientRect();
    const heroProgress = rect.bottom > 0 && rect.top < window.innerHeight
      ? 1 - Math.max(0, Math.min(1, rect.bottom / window.innerHeight))
      : rect.bottom <= 0 ? 1 : 0;

    const scale = 1 + heroProgress * 0.12;
    const translateY = heroProgress * -60;
    heroImage.style.transform = `translateY(${translateY}px) scale(${scale})`;
    heroHeadline.style.transform = `translateY(${heroProgress * -30}px)`;
    heroHeadline.style.opacity = (1 - heroProgress * 0.8).toFixed(2);
  }

  function updateStickyRoast() {
    const roastSection = document.getElementById('section-03');
    if (!roastSection || !roastTemp || !roastCurve) return;
    const rect = roastSection.getBoundingClientRect();
    if (rect.top <= 0 && rect.bottom > window.innerHeight) {
      const p = Math.min(1, Math.max(0, -rect.top / (rect.height - window.innerHeight)));
      const blend = blends[currentBlend];
      const tempStart = 18;
      const tempEnd = blend.tempCurve[blend.tempCurve.length - 1];
      const currentTemp = Math.round(tempStart + (tempEnd - tempStart) * p);
      roastTemp.textContent = `${currentTemp}°C`;

      const curveLength = roastCurve.getTotalLength ? roastCurve.getTotalLength() : 1000;
      const offset = curveLength * (1 - p);
      roastCurve.style.strokeDashoffset = offset;
    }
  }

  function updateTheme() {
    const root = document.documentElement;
    const p1 = sectionProgress[0] || 0;
    const p2 = sectionProgress[1] || 0;
    const p3 = sectionProgress[2] || 0;
    const p4 = sectionProgress[3] || 0;
    const p5 = sectionProgress[4] || 0;
    const p6 = sectionProgress[5] || 0;

    if (p1 > 0.5 || p2 > 0.5) {
      root.classList.add('matte-bg');
      root.classList.remove('parchment-bg', 'dark-bg');
    } else if (p3 > 0.5 || p4 > 0.5) {
      root.classList.add('parchment-bg');
      root.classList.remove('matte-bg', 'dark-bg');
    } else {
      root.classList.add('dark-bg');
      root.classList.remove('matte-bg', 'parchment-bg');
    }
  }

  function updateReveals() {
    sections.forEach((section, i) => {
      if (!section) return;
      const p = sectionProgress[i];
      const reveals = section.querySelectorAll('.reveal-clip');
      reveals.forEach(el => {
        const clip = `inset(0 ${100 - p * 100}% 0 0)`;
        el.style.clipPath = clip;
        el.style.webkitClipPath = clip;
      });
      const hairlines = section.querySelectorAll('.hairline');
      hairlines.forEach(el => {
        el.style.transform = `scaleX(${p})`;
      });
    });
  }

  function setupRoastTabs() {
    if (!roastTabs) return;
    roastTabs.querySelectorAll('button').forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        roastTabs.querySelectorAll('button').forEach(b => b.classList.remove('blend-active'));
        btn.classList.add('blend-active');
        currentBlend = idx;
        updateBlendDisplay();
      });
    });
    updateBlendDisplay();
  }

  function updateBlendDisplay() {
    const blend = blends[currentBlend];
    if (roastBlendName) roastBlendName.textContent = blend.name;
    if (roastBlendNotes) roastBlendNotes.textContent = blend.notes;
    updateFlavorChart(blend.flavor);
    const activeImg = document.querySelector('.roast-chapter .blend-active img');
    if (activeImg) activeImg.src = blend.img;
  }

  function initFlavorChart() {
    if (!flavorChartCanvas || typeof Chart === 'undefined') return;
    const ctx = flavorChartCanvas.getContext('2d');
    flavorChart = new Chart(ctx, {
      type: 'radar',
      data: {
        labels: ['ארומה', 'חמיצות', 'גוף', 'מתיקות', 'אפטרטייסט', 'איזון'],
        datasets: [{
          label: 'פרופיל טעם',
          data: blends[0].flavor,
          backgroundColor: 'rgba(164, 90, 54, 0.15)',
          borderColor: '#A45A36',
          borderWidth: 2,
          pointBackgroundColor: '#A45A36',
          pointBorderColor: '#F2ECE4',
          pointRadius: 4,
          pointHoverRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        animation: { duration: 800, easing: 'easeOutQuart' },
        scales: {
          r: {
            min: 0, max: 10,
            grid: { color: 'rgba(25, 22, 20, 0.1)' },
            angleLines: { color: 'rgba(25, 22, 20, 0.1)' },
            pointLabels: { font: { family: 'Heebo', size: 11 }, color: '#191614' },
            ticks: { display: false }
          }
        },
        plugins: { legend: { display: false } }
      }
    });
  }

  function updateFlavorChart(data) {
    if (flavorChart) {
      flavorChart.data.datasets[0].data = data;
      flavorChart.update('active');
    }
  }

  async function fetchWeather() {
    try {
      const res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=32.0853&longitude=34.7818&current_weather=true');
      if (!res.ok) throw new Error('Weather fetch failed');
      const data = await res.json();
      weatherData = data.current_weather;
      updateWeatherDisplay();
    } catch {
      weatherCard?.classList.add('weather-offline');
      if (weatherTemp) weatherTemp.textContent = '24°C';
      if (weatherCondition) weatherCondition.textContent = 'מצב לא זמין — מצב אופליין';
      if (weatherDrink) weatherDrink.textContent = 'המלצה: קפה קר ניטרו';
    }
  }

  function updateWeatherDisplay() {
    if (!weatherData) return;
    const temp = Math.round(weatherData.temperature);
    const code = weatherData.weathercode;
    let condition = '', drink = '';
    if (code === 0) { condition = 'שמיים בהירים'; drink = temp > 25 ? 'קפה קר ניטרו' : 'אספרסו כפול'; }
    else if (code <= 3) { condition = 'מעונן חלקית'; drink = 'פילטר וי-60'; }
    else if (code <= 48) { condition = 'ערפל'; drink = 'קפה חם עם הל'; }
    else if (code <= 67) { condition = 'גשם'; drink = 'קפה קר יפני'; }
    else if (code <= 77) { condition = 'שלג/ברד'; drink = 'מוקה חם'; }
    else if (code <= 82) { condition = 'גשם חזק'; drink = 'קפה קר ניטרו'; }
    else if (code <= 99) { condition = 'סערה'; drink = 'אספרסו כפול'; }
    if (weatherTemp) weatherTemp.textContent = `${temp}°C`;
    if (weatherCondition) weatherCondition.textContent = condition;
    if (weatherDrink) weatherDrink.textContent = `המלצה: ${drink}`;
  }

  async function fetchCurrencyRates() {
    try {
      const res = await fetch('https://api.frankfurter.app/latest?from=ILS&to=USD,EUR');
      if (!res.ok) throw new Error('Currency fetch failed');
      const data = await res.json();
      rates = { ILS: 1, USD: data.rates.USD, EUR: data.rates.EUR };
      updateSubscriptionPrices();
    } catch {
      rates = { ILS: 1, USD: 0.27, EUR: 0.25 };
      updateSubscriptionPrices();
    }
  }

  function setupCurrencySwitcher() {
    if (!subCurrency) return;
    subCurrency.addEventListener('change', e => {
      currentCurrency = e.target.value;
      updateSubscriptionPrices();
    });
  }

  function updateSubscriptionPrices() {
    if (!subPlans) return;
    const symbol = currentCurrency === 'ILS' ? '₪' : currentCurrency === 'USD' ? '$' : '€';
    const rate = rates[currentCurrency] || 1;
    subPlans.querySelectorAll('.plan-card').forEach((card, i) => {
      const priceEl = card.querySelector('[data-price]');
      if (priceEl) {
        const converted = Math.round(plans[i].basePrice * rate);
        priceEl.textContent = `${symbol}${converted}`;
      }
    });
  }

  function initMap() {
    if (!mapDiv || typeof L === 'undefined') return;
    map = L.map('map', { zoomControl: false, attributionControl: false }).setView([32.0753, 34.7748], 15);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19
    }).addTo(map);
    L.marker([32.0753, 34.7748]).addTo(map)
      .bindPopup('KŌRA קורה — מעבדת קלייה וקפה ספיישלטי')
      .openPopup();
    const attribution = document.getElementById('map-attribution');
    if (attribution) attribution.innerHTML = '&copy; <a href="https://openstreetmap.org/copyright">OpenStreetMap</a> contributors';
  }

  function setupVipForm() {
    if (!vipForm) return;
    vipForm.addEventListener('submit', e => {
      e.preventDefault();
      const name = vipName?.value.trim();
      const email = vipEmail?.value.trim();
      if (!name || !email || !email.includes('@')) return;
      generateQrPass(name, email);
      triggerConfetti();
    });
  }

  function generateQrPass(name, email) {
    if (!vipQr || !vipPass || typeof QRCode === 'undefined') return;
    vipQr.innerHTML = '';
    const passData = JSON.stringify({ name, email, tier: 'VIP', issued: new Date().toISOString(), id: 'KORA-' + Math.random().toString(36).substr(2, 9).toUpperCase() });
    new QRCode(vipQr, {
      text: passData,
      width: 160,
      height: 160,
      colorDark: '#14110F',
      colorLight: '#F2ECE4',
      correctLevel: QRCode.CorrectLevel.M
    });
    vipPass.classList.add('active');
    const passNameEl = vipPass.querySelector('.pass-name');
    if (passNameEl) passNameEl.textContent = name;
    const passEmailEl = vipPass.querySelector('.pass-email');
    if (passEmailEl) passEmailEl.textContent = email;
  }

  function triggerConfetti() {
    if (typeof confetti === 'function' && confettiCanvas) {
      confetti({
        canvas: confettiCanvas,
        particleCount: 120,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#A45A36', '#F2ECE4', '#14110F', '#EDE6DC'],
        scalar: 1.2
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();