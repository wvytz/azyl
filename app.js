/**
 * AZYL – Osobisty asystent redukcji, stabilizacji diety i regulacji układu nerwowego (ADHD)
 * W pełni lokalny (localStorage), bez backendu, gotowy do pracy offline (PWA).
 */

(() => {
  'use strict';

  const STORAGE_KEY = 'azyl_pwa_state_v1';

  /* ========================================================================
     1. DANE STATYCZNE I PROTOKOŁY
     ======================================================================== */

  const REDUCTION_PROTOCOL = [
    {
      id: 'stage-1',
      minDay: 1,
      maxDay: 3,
      badge: 'Dni 1–3 • Etap 1',
      headline: 'Max 7 porcji (~70g etanolu)',
      description: 'Np. 2 piwa (500 ml 5%) + max 100 ml wódki 26–28% (lub 3,5 piwa).',
      maxPortions: 7,
      noSpirits: false,
      guidance: 'Łagodny start z bezpiecznym buforem. Każdą porcję przeplataj pełną szklanką wody.'
    },
    {
      id: 'stage-2',
      minDay: 4,
      maxDay: 6,
      badge: 'Dni 4–6 • Etap 2',
      headline: 'Max 6 porcji (~60g etanolu)',
      description: '0 wódki, max 3 piwa (500 ml 5%).',
      maxPortions: 6,
      noSpirits: true,
      guidance: 'Rezygnacja z mocniejszego alkoholu stabilizuje skoki stężenia we krwi i chroni układ nerwowy.'
    },
    {
      id: 'stage-3',
      minDay: 7,
      maxDay: 10,
      badge: 'Dni 7–10 • Etap 3',
      headline: 'Max 4 porcje (~40g etanolu)',
      description: 'Max 2 piwa (500 ml 5%), przesunięcie pierwszej dawki na godziny popołudniowe.',
      maxPortions: 4,
      noSpirits: true,
      guidance: 'Poranek i południe należą do regeneracji. Pierwszą porcję przesuń na godziny popołudniowe.'
    },
    {
      id: 'stage-4',
      minDay: 11,
      maxDay: 14,
      badge: 'Dni 11–14 • Etap 4',
      headline: 'Max 2–3 porcje (~20–30g etanolu)',
      description: 'Max 1,5 piwa + zamienniki piwa 0,0%.',
      maxPortions: 3,
      softTarget: 2,
      noSpirits: true,
      guidance: 'Wieczorny odruch sięgania zastąp mocno schłodzonym piwem 0,0%. Celuj spokojnie w 2–3 porcje.'
    },
    {
      id: 'stage-5',
      minDay: 15,
      maxDay: 18,
      badge: 'Dni 15–18 • Etap 5',
      headline: 'Max 1–1,5 porcji (~10–15g etanolu)',
      description: 'Max 1 piwo (330–500 ml).',
      maxPortions: 1.5,
      softTarget: 1,
      noSpirits: true,
      guidance: 'Końcowe wygaszanie fizjologiczne. Maksymalnie jedno piwo (330–500 ml) i dużo elektrolitów.'
    },
    {
      id: 'stage-6',
      minDay: 19,
      maxDay: Infinity,
      badge: 'Dzień 19+ • Etap 6',
      headline: '0 porcji (utrzymanie abstynencji)',
      description: 'Utrzymanie abstynencji, wsparcie zamiennikami 0,0%.',
      maxPortions: 0,
      noSpirits: true,
      guidance: 'Pełna wolność i odbudowa receptorów dopaminowych. Wspieraj wieczorny rytuał piwem 0,0% oraz kefirem.'
    }
  ];

  const INTAKE_TYPES = {
    beer_half: {
      label: '0,5 piwa (1 porcja)',
      portions: 1,
      grams: 10,
      category: 'alcohol'
    },
    beer_full: {
      label: '1 piwo 500 ml (2 porcje)',
      portions: 2,
      grams: 20,
      category: 'alcohol'
    },
    vodka_50: {
      label: '50 ml 28% (1,1 porcji)',
      portions: 1.1,
      grams: 11,
      category: 'alcohol',
      isSpirit: true
    },
    water: {
      label: 'Woda / Elektrolity',
      portions: 0,
      grams: 0,
      category: 'water'
    },
    beer_zero: {
      label: 'Piwo 0,0% (Sukces)',
      portions: 0,
      grams: 0,
      category: 'zero'
    }
  };

  const MEAL_PLANS = {
    sniadanie: {
      title: 'Śniadanie białkowo-tłuszczowe',
      sets: [
        {
          id: 'sn-1',
          name: 'Zestaw 1: Bez gotowania',
          timeBadge: '2 minuty',
          ingredients: 'Serek wiejski + chleb żytni pełnoziarnisty + garść orzechów włoskich lub pestek dyni.',
          why: 'Stabilna glukoza bez senności i porcja tyrozyny do produkcji dopaminy.'
        },
        {
          id: 'sn-2',
          name: 'Zestaw 2: Ciepły start',
          timeBadge: '5 minut',
          ingredients: 'Jajecznica z 3 jajek na maśle z pomidorem (+ opcjonalnie kromka chleba żytniego).',
          why: 'Cholina i pełnowartościowe białko chronią przed porannym rozdrażnieniem.'
        }
      ]
    },
    obiad: {
      title: 'Obiad do piekarnika / bez gotowania',
      sets: [
        {
          id: 'ob-1',
          name: 'Zestaw 1: Piekarnik sam robi',
          timeBadge: '3 min pracy + 20 min pieczenia',
          ingredients: 'Gotowy filet z łososia lub pstrąga z tacki + mrożone warzywa skropione oliwą prosto do piekarnika (190°C).',
          why: 'Kwasy Omega-3 redukują neurozapalenie i popołudniowy zjazd energii.'
        },
        {
          id: 'ob-2',
          name: 'Zestaw 2: Zero podgrzewania',
          timeBadge: '3 minuty składania',
          ingredients: 'Hummus + wędzona makrela lub łosoś + grahamka + pomidorki koktajlowe (bez krojenia).',
          why: 'Natychmiastowa sytość, zero zmywania garnków w chwili przebodźcowania.'
        }
      ]
    },
    kolacja: {
      title: 'Kolacja wyciszająca przed snem',
      sets: [
        {
          id: 'ko-1',
          name: 'Zestaw 1: Ciepłe tosty + probiotyk',
          timeBadge: '5 minut',
          ingredients: 'Tosty z chleba razowego z szynką, serem i awokado + szklanka kefiru lub maślanki.',
          why: 'Odbudowa flory jelitowej, produkcja serotoniny i łatwiejsze zasypianie.'
        },
        {
          id: 'ko-2',
          name: 'Zestaw 2: Lekka kolacja + dodatek dopaminowy',
          timeBadge: '3 minuty',
          ingredients: 'Kanapki razowe z awokado/serem + szklanka kefiru + banan z masłem orzechowym LUB 2–3 kostki gorzkiej czekolady min. 80%.',
          why: 'Magnez i tryptofan wyciszają wieczorny niepokój bez skoku cukru.'
        }
      ]
    }
  };

  const SHOPPING_DEPARTMENTS = [
    {
      id: 'dept-dairy',
      title: 'Nabiał i jajka',
      items: [
        { id: 'sh-serek', label: 'Serek wiejski (3–4 opakowania)' },
        { id: 'sh-jajka', label: 'Jajka (10 szt.)' },
        { id: 'sh-kefir', label: 'Kefir naturalny lub maślanka' },
        { id: 'sh-maslo', label: 'Masło prawdziwe 82%' },
        { id: 'sh-ser', label: 'Ser żółty w plastrach' }
      ]
    },
    {
      id: 'dept-protein',
      title: 'Ryby i białko',
      items: [
        { id: 'sh-losos', label: 'Gotowy filet z łososia lub pstrąga na tacce' },
        { id: 'sh-makrela', label: 'Wędzona makrela lub łosoś wędzony' },
        { id: 'sh-szynka', label: 'Dobra szynka w plastrach' },
        { id: 'sh-hummus', label: 'Hummus klasyczny (gotowy kubeczek)' }
      ]
    },
    {
      id: 'dept-bread',
      title: 'Pieczywo pełnoziarniste',
      items: [
        { id: 'sh-chleb', label: 'Chleb żytni pełnoziarnisty / razowy (krojony)' },
        { id: 'sh-grahamki', label: 'Grahamki (3–4 szt.)' }
      ]
    },
    {
      id: 'dept-veg',
      title: 'Warzywa i owoce bez krojenia',
      items: [
        { id: 'sh-koktajlowe', label: 'Pomidorki koktajlowe (do jedzenia w całości)' },
        { id: 'sh-mrozonka', label: 'Mrożone warzywa do piekarnika / na patelnię' },
        { id: 'sh-awokado', label: 'Miękkie awokado lub gotowa pasta z awokado' },
        { id: 'sh-pomidory', label: 'Pomidory do jajecznicy' },
        { id: 'sh-banany', label: 'Banany' },
        { id: 'sh-oliwa', label: 'Oliwa z oliwek' }
      ]
    },
    {
      id: 'dept-snacks',
      title: 'Przekąski dopaminowe',
      items: [
        { id: 'sh-orzechy', label: 'Orzechy włoskie' },
        { id: 'sh-pestki', label: 'Pestki dyni łuskane' },
        { id: 'sh-czekolada', label: 'Gorzka czekolada min. 80% kakao' },
        { id: 'sh-maslo-orz', label: 'Masło orzechowe 100%' }
      ]
    },
    {
      id: 'dept-pharma',
      title: 'Apteka i nawodnienie',
      items: [
        { id: 'sh-elektrolity', label: 'Elektrolity bez cukru (saszetki / tabletki)' },
        { id: 'sh-woda', label: 'Woda mineralna (zgrzewka pod ręką)' },
        { id: 'sh-piwo-zero', label: 'Piwo 0,0% (bezpieczny zamiennik rytuału)' },
        { id: 'sh-bcomplex', label: 'Witamina B1 / B-Complex' },
        { id: 'sh-magnez', label: 'Magnez (cytrynian lub diglicynian) + B6' },
        { id: 'sh-omega3', label: 'Omega-3 (wysokie EPA/DHA)' }
      ]
    }
  ];

  const ADHD_STRATEGIES = [
    {
      id: 'strat-1',
      num: '1',
      title: 'Zasada braku zapasów w domu',
      tagline: 'Ochrona przed impulsywnością po pierwszej dawce',
      mechanism: 'W mózgu z ADHD pierwsza dawka alkoholu natychmiast osłabia hamulce w korze przedczołowej. Jeśli w szafce lub lodówce stoi więcej niż dzisiejszy limit, powstrzymanie się wymaga ogromnej siły woli.',
      action: 'Kupuj wyłącznie dokładną ilość mieszczącą się w limicie na dany dzień. W domu miej duży zapas wyłącznie wody, elektrolitów i piwa 0,0%.',
      amber: false
    },
    {
      id: 'strat-2',
      num: '2',
      title: '15 minut ciszy przed obiadem',
      tagline: 'Odcięcie przebodźcowania sensorycznego zamiast sięgania po alkohol',
      mechanism: 'Po południu mózg z ADHD często jest przeciążony hałasem, światłem i decyzjami. To napięcie sensoryczne bardzo łatwo pomylić z chęcią wypicia dla „ulgi”.',
      action: 'Zanim otworzysz lodówkę po pracy: połóż się na 15 minut w półmroku, wycisz telefon i zamknij oczy. Dopiero po opadnięciu bodźców zjedz obiad.',
      amber: false
    },
    {
      id: 'strat-3',
      num: '3',
      title: 'Pułapka kofeiny',
      tagline: 'Kawa tylko do 12:00, żeby nie napędzać lęków i bezsenności',
      mechanism: 'Podczas redukcji alkoholu układ nerwowy jest chwilowo bardziej pobudliwy (nadmiar glutaminianu i kortyzolu). Kawa lub energetyk po południu potęguje niepokój, który wieczorem mózg próbuje „zgasić” alkoholem.',
      action: 'Ostatnią kawę wypij najpóźniej do godziny 12:00. Po południu wybieraj wodę z elektrolitami, rooibos lub napar z melisy.',
      amber: true
    },
    {
      id: 'strat-4',
      num: '4',
      title: 'Zasada braku perfekcjonizmu',
      tagline: 'Gdy zdarzy się gorszy dzień – nie przekreślasz planu, następnego dnia wracasz do harmonogramu',
      mechanism: 'Myślenie „wszystko albo nic” to klasyczna pułapka ADHD: drobne przekroczenie limitu uruchamia poczucie winy i impuls „skoro nie wyszło, to już wszystko jedno”.',
      action: 'Jeden trudniejszy wieczór nie kasuje Twojej dotychczasowej pracy. Nie karz się i nie nadrabiaj gwałtownym skokiem do zera – rano wypij wodę, zjedz białko i spokojnie wróć do swojego dnia planu.',
      amber: false
    }
  ];

  /* ========================================================================
     2. NARZĘDZIA DAT, FORMATOWANIA I WIBRACJI
     ======================================================================== */

  function getLocalDateKey(dateObj = new Date()) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function formatPolishDateNice(dateObj = new Date()) {
    try {
      return dateObj.toLocaleDateString('pl-PL', {
        weekday: 'long',
        day: 'numeric',
        month: 'long'
      });
    } catch {
      return getLocalDateKey(dateObj);
    }
  }

  function formatNumPL(num) {
    const rounded = Math.round(num * 10) / 10;
    return rounded.toLocaleString('pl-PL', { maximumFractionDigits: 1 });
  }

  function formatPortionsWord(num) {
    const rounded = Math.round(num * 10) / 10;
    if (!Number.isInteger(rounded)) {
      return 'porcji';
    }
    const abs = Math.abs(rounded);
    if (abs === 1) return 'porcja';
    const mod10 = abs % 10;
    const mod100 = abs % 100;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
      return 'porcje';
    }
    return 'porcji';
  }

  function calculateDayFromStart(startDateStr, todayStr) {
    const [sy, sm, sd] = startDateStr.split('-').map(Number);
    const [ty, tm, td] = todayStr.split('-').map(Number);
    if (!sy || !ty) return 1;
    const startUTC = Date.UTC(sy, sm - 1, sd);
    const todayUTC = Date.UTC(ty, tm - 1, td);
    const diffDays = Math.floor((todayUTC - startUTC) / 86400000) + 1;
    return Math.max(1, diffDays);
  }

  function getProtocolForDay(day) {
    const d = Math.max(1, day);
    return (
      REDUCTION_PROTOCOL.find((stage) => d >= stage.minDay && d <= stage.maxDay) ||
      REDUCTION_PROTOCOL[REDUCTION_PROTOCOL.length - 1]
    );
  }

  /* ========================================================================
     3. ZARZĄDZANIE STANEM (localStorage)
     ======================================================================== */

  function createEmptyDayLog() {
    return {
      alcoholPortions: 0,
      ethanolGrams: 0,
      waterCount: 0,
      zeroBeerCount: 0,
      entries: [],
      anchors: {
        breakfast: false,
        supplements: false,
        nervousSystem: false
      },
      mood: '',
      note: ''
    };
  }

  function createDefaultState() {
    const today = getLocalDateKey();
    return {
      version: 1,
      program: {
        mode: 'auto', // 'auto' | 'manual'
        startDate: today,
        manualDay: 1
      },
      settings: {
        haptics: true
      },
      dailyLogs: {
        [today]: createEmptyDayLog()
      },
      shopping: {
        checked: {},
        customItems: []
      },
      companion: {
        name: 'Mori',
        bondCount: 0
      },
      ui: {
        activeMealTab: 'sniadanie',
        openStrategies: { 'strat-1': true }
      }
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const base = createDefaultState();
      return {
        ...base,
        ...parsed,
        program: { ...base.program, ...(parsed.program || {}) },
        settings: { ...base.settings, ...(parsed.settings || {}) },
        dailyLogs: { ...(parsed.dailyLogs || {}) },
        shopping: {
          checked: { ...(parsed.shopping?.checked || {}) },
          customItems: Array.isArray(parsed.shopping?.customItems) ? parsed.shopping.customItems : []
        },
        companion: {
          ...base.companion,
          ...(parsed.companion || {})
        },
        ui: {
          ...base.ui,
          ...(parsed.ui || {}),
          openStrategies: { ...base.ui.openStrategies, ...(parsed.ui?.openStrategies || {}) }
        }
      };
    } catch {
      return createDefaultState();
    }
  }

  let state = loadState();
  let activeTodayKey = getLocalDateKey();
  const syncChannel =
    typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('azyl_sync_v1') : null;

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      syncChannel?.postMessage({ type: 'state-updated' });
    } catch {
      // Ignoruj błąd przepełnienia / trybu prywatnego bez przerywania działania UI
    }
  }

  function getTodayLog() {
    const today = getLocalDateKey();
    activeTodayKey = today;
    if (!state.dailyLogs[today]) {
      state.dailyLogs[today] = createEmptyDayLog();
      saveState();
    }
    return state.dailyLogs[today];
  }

  function getActiveProgramDay() {
    if (state.program.mode === 'manual') {
      return Math.max(1, Number(state.program.manualDay) || 1);
    }
    return calculateDayFromStart(state.program.startDate, getLocalDateKey());
  }

  /* ========================================================================
     4. MIKRO-NAGRODY: WIBRACJE I KOMUNIKATY TOAST
     ======================================================================== */

  function triggerHaptic(pattern = 20) {
    if (!state.settings.haptics) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Niektóre przeglądarki blokują vibrate przed interakcją
      }
    }
  }

  let toastTimeout = null;
  function showToast(message, tone = 'sage') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    container.innerHTML = '';
    if (toastTimeout) clearTimeout(toastTimeout);

    const toast = document.createElement('div');
    toast.className = `toast ${tone === 'amber' ? 'toast--amber' : ''}`;
    toast.innerHTML = `<span class="toast-dot" aria-hidden="true"></span><span></span>`;
    toast.querySelector('span:last-child').textContent = message;
    container.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.add('is-visible');
    });

    toastTimeout = setTimeout(() => {
      toast.classList.remove('is-visible');
      setTimeout(() => {
        if (toast.parentNode === container) container.removeChild(toast);
      }, 260);
    }, 2800);
  }

  /* ========================================================================
     5. NAWIGACJA WIDOKÓW (4 ZAKŁADKI)
     ======================================================================== */

  let currentView = 'dzis';

  function switchView(viewName) {
    const validViews = ['dzis', 'sos', 'jedzenie', 'strategie'];
    const target = validViews.includes(viewName) ? viewName : 'dzis';

    // Zamknij modal ustawień, jeśli ktoś kliknął SOS lub inną zakładkę
    closeSettingsModal();

    // Zatrzymaj aktywne odliczanie oddechu przy wyjściu z SOS, aby nie działało w tle
    if (currentView === 'sos' && target !== 'sos') {
      pauseBreathingTrainer();
      stopSos60sTimer();
    }

    currentView = target;

    document.querySelectorAll('.view').forEach((sec) => {
      sec.classList.toggle('is-active', sec.id === `view-${target}`);
    });

    document.querySelectorAll('.nav-tab').forEach((btn) => {
      const isMatch = btn.dataset.nav === target;
      btn.classList.toggle('is-active', isMatch);
      if (isMatch) {
        btn.setAttribute('aria-current', 'page');
      } else {
        btn.removeAttribute('aria-current');
      }
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ========================================================================
     6. WIDOK 1: „DZIŚ” – RENDEROWANIE I INTERAKCJE
     ======================================================================== */

  function renderHeaderDate() {
    const label = document.getElementById('header-date-label');
    if (label) {
      const formatted = formatPolishDateNice(new Date());
      label.textContent = formatted.charAt(0).toUpperCase() + formatted.slice(1);
    }
  }

  function renderProtocolFullList(activeStageId) {
    const listEl = document.getElementById('protocol-full-list');
    if (!listEl) return;

    listEl.innerHTML = '';
    REDUCTION_PROTOCOL.forEach((stage) => {
      const li = document.createElement('li');
      li.className = `protocol-item ${stage.id === activeStageId ? 'is-current' : ''}`;
      const strong = document.createElement('strong');
      strong.textContent = `${stage.badge.split('•')[0].trim()}: ${stage.headline}`;
      const span = document.createElement('span');
      span.textContent = stage.description;
      li.appendChild(strong);
      li.appendChild(span);
      listEl.appendChild(li);
    });
  }

  function renderTodayView() {
    renderHeaderDate();
    const day = getActiveProgramDay();
    const stage = getProtocolForDay(day);
    const todayLog = getTodayLog();

    // 1. Licznik dnia i limitu
    const stageBadge = document.getElementById('limit-stage-badge');
    const dayLabel = document.getElementById('day-number-label');
    const modeCaption = document.getElementById('day-mode-caption');
    const prevBtn = document.getElementById('btn-day-prev');
    const nextBtn = document.getElementById('btn-day-next');
    const startInput = document.getElementById('input-start-date');
    const syncBtn = document.getElementById('btn-sync-auto-day');
    const limitHeadline = document.getElementById('limit-headline');
    const limitDesc = document.getElementById('limit-description');

    stageBadge.textContent = stage.badge;
    dayLabel.textContent = day <= 21 ? `Dzień ${day} z 21` : `Dzień ${day} (Etap 19+)`;
    modeCaption.textContent =
      state.program.mode === 'auto'
        ? 'Wyliczony z daty startu'
        : 'Wybrany ręcznie (Dzień 1–21)';

    prevBtn.disabled = day <= 1;
    nextBtn.disabled = state.program.mode === 'manual' && day >= 21;
    startInput.value = state.program.startDate;
    syncBtn.hidden = state.program.mode === 'auto';

    limitHeadline.textContent = stage.headline;
    limitDesc.textContent = stage.description;

    renderProtocolFullList(stage.id);

    // 2. Licznik spożycia na żywo i pasek postępu
    const used = Math.round(todayLog.alcoholPortions * 10) / 10;
    const grams = Math.round(todayLog.ethanolGrams);
    const max = stage.maxPortions;

    document.getElementById('ethanol-grams-badge').textContent = `~${grams}g etanolu`;

    const currentReadout = document.getElementById('intake-current-readout');
    currentReadout.innerHTML = `${formatNumPL(used)} <span>/ ${formatNumPL(max)} ${formatPortionsWord(max)}</span>`;

    const remainingEl = document.getElementById('intake-remaining-readout');
    const fillEl = document.getElementById('intake-progress-fill');
    const barEl = document.getElementById('intake-progressbar');
    const guidanceEl = document.getElementById('intake-guidance');

    let pct = 0;
    let isWarning = false;

    if (max === 0) {
      if (used === 0) {
        pct = 0;
        remainingEl.textContent = 'Cel na dziś: 0 porcji';
      } else {
        pct = 100;
        isWarning = true;
        remainingEl.textContent = `Przekroczono o ${formatNumPL(used)} ${formatPortionsWord(used)}`;
      }
    } else {
      pct = Math.min(100, Math.round((used / max) * 100));
      const diff = Math.round((max - used) * 10) / 10;
      if (diff > 0) {
        remainingEl.textContent = `Zostało w limicie: ${formatNumPL(diff)} ${formatPortionsWord(diff)}`;
        isWarning = used / max >= 0.8;
      } else if (diff === 0) {
        remainingEl.textContent = 'Osiągnięto dzienny limit';
        isWarning = true;
      } else {
        const over = Math.abs(diff);
        remainingEl.textContent = `Ponad limit: +${formatNumPL(over)} ${formatPortionsWord(over)}`;
        isWarning = true;
      }
    }

    remainingEl.classList.toggle('is-warning', isWarning);
    fillEl.style.width = `${pct}%`;
    fillEl.classList.toggle('is-amber', isWarning);
    barEl.setAttribute('aria-valuenow', String(pct));

    // Komunikat wspierający bez moralizowania
    if (used > max) {
      guidanceEl.textContent =
        'Dzisiejszy limit został przekroczony. Bez poczucia winy: zatrzymaj się teraz na dużej szklance wody z elektrolitami, a jutro spokojnie wróć do harmonogramu.';
      guidanceEl.classList.add('is-amber');
    } else if (max > 0 && used / max >= 0.8) {
      guidanceEl.textContent =
        'Zbliżasz się do końca dzisiejszego limitu. Dobry moment, aby przestawić się teraz na wodę z elektrolitami lub piwo 0,0%.';
      guidanceEl.classList.add('is-amber');
    } else {
      guidanceEl.textContent = stage.guidance;
      guidanceEl.classList.remove('is-amber');
    }

    // Liczniki pozytywne: Woda i Piwo 0,0%
    document.getElementById('water-btn-count').textContent = `${todayLog.waterCount} szkl.`;
    document.getElementById('zero-btn-count').textContent = `${todayLog.zeroBeerCount} szt.`;

    // Historia wpisów i przycisk Cofnij
    const entries = todayLog.entries || [];
    document.getElementById('today-entries-count').textContent = String(entries.length);
    document.getElementById('btn-undo-intake').disabled = entries.length === 0;

    const entriesList = document.getElementById('today-entries-list');
    entriesList.innerHTML = '';
    if (entries.length === 0) {
      const emptyLi = document.createElement('li');
      emptyLi.className = 'log-entry-item';
      emptyLi.textContent = 'Brak wpisów w dniu dzisiejszym.';
      entriesList.appendChild(emptyLi);
    } else {
      [...entries].reverse().forEach((entry) => {
        const li = document.createElement('li');
        li.className = 'log-entry-item';
        const nameSpan = document.createElement('span');
        nameSpan.textContent = entry.label;
        const timeSpan = document.createElement('span');
        timeSpan.textContent = entry.time;
        li.appendChild(nameSpan);
        li.appendChild(timeSpan);
        entriesList.appendChild(li);
      });
    }

    // 3. Kotwice Dnia
    let doneCount = 0;
    document.querySelectorAll('.anchor-btn').forEach((btn) => {
      const key = btn.dataset.anchor;
      const isDone = Boolean(todayLog.anchors[key]);
      if (isDone) doneCount += 1;
      btn.classList.toggle('is-done', isDone);
      btn.setAttribute('aria-pressed', String(isDone));
    });
    document.getElementById('anchors-badge').textContent = `${doneCount} / 3`;

    // 4. Samopoczucie i notatka
    document.querySelectorAll('.mood-chip').forEach((chip) => {
      const isSel = todayLog.mood === chip.dataset.mood;
      chip.classList.toggle('is-selected', isSel);
      chip.setAttribute('aria-pressed', String(isSel));
    });

    const noteArea = document.getElementById('mood-note-textarea');
    if (document.activeElement !== noteArea) {
      noteArea.value = todayLog.note || '';
    }

    // 5. Synchronizacja Wirtualnego Przyjaciela (Mori)
    syncCompanionWithToday(day, stage, todayLog, doneCount);
  }

  function handleIntakeAdd(typeKey) {
    const def = INTAKE_TYPES[typeKey];
    if (!def) return;

    const todayLog = getTodayLog();
    const day = getActiveProgramDay();
    const stage = getProtocolForDay(day);
    const nowTime = new Date().toLocaleTimeString('pl-PL', {
      hour: '2-digit',
      minute: '2-digit'
    });

    todayLog.entries.push({
      type: typeKey,
      label: def.label,
      portions: def.portions,
      grams: def.grams,
      time: nowTime
    });

    if (def.category === 'alcohol') {
      todayLog.alcoholPortions = Math.round((todayLog.alcoholPortions + def.portions) * 10) / 10;
      todayLog.ethanolGrams = Math.round(todayLog.ethanolGrams + def.grams);
      triggerHaptic(20);

      if (def.isSpirit && stage.noSpirits) {
        showToast('Zapisano. Pamiętaj: w tym etapie planu celujemy w 0% mocnego alkoholu.', 'amber');
      } else if (todayLog.alcoholPortions > stage.maxPortions) {
        showToast('Zapisano porcję. Sięgnij teraz po szklankę wody z elektrolitami.', 'amber');
        updateCompanionWhisper('comfort');
      } else {
        showToast(`Dodano: ${def.label}`);
      }
    } else if (def.category === 'water') {
      todayLog.waterCount += 1;
      triggerHaptic([18, 30, 24]);
      showToast('Świetnie! Nawodnienie wycisza układ nerwowy.');
      moriSanctuary?.celebrate('water');
      updateCompanionWhisper('water');
    } else if (def.category === 'zero') {
      todayLog.zeroBeerCount += 1;
      triggerHaptic([22, 35, 30]);
      showToast('Sukces! Piwo 0,0% bezpiecznie rozładowuje nawyk.');
      moriSanctuary?.celebrate('zero');
      updateCompanionWhisper('zero');
    }

    saveState();
    renderTodayView();
  }

  function handleUndoLastIntake() {
    const todayLog = getTodayLog();
    if (!todayLog.entries || todayLog.entries.length === 0) return;

    const removed = todayLog.entries.pop();
    const def = INTAKE_TYPES[removed.type];
    if (def) {
      if (def.category === 'alcohol') {
        todayLog.alcoholPortions = Math.max(
          0,
          Math.round((todayLog.alcoholPortions - removed.portions) * 10) / 10
        );
        todayLog.ethanolGrams = Math.max(0, Math.round(todayLog.ethanolGrams - removed.grams));
      } else if (def.category === 'water') {
        todayLog.waterCount = Math.max(0, todayLog.waterCount - 1);
      } else if (def.category === 'zero') {
        todayLog.zeroBeerCount = Math.max(0, todayLog.zeroBeerCount - 1);
      }
    }

    triggerHaptic(15);
    saveState();
    renderTodayView();
    showToast(`Cofnięto: ${removed.label}`);
  }

  function handleToggleAnchor(anchorKey) {
    const todayLog = getTodayLog();
    if (!(anchorKey in todayLog.anchors)) return;

    const nextVal = !todayLog.anchors[anchorKey];
    todayLog.anchors[anchorKey] = nextVal;
    saveState();
    renderTodayView();

    if (nextVal) {
      triggerHaptic([22, 35, 32]);
      moriSanctuary?.celebrate('anchor');
      updateCompanionWhisper('anchor');
      const completedAll = Object.values(todayLog.anchors).every(Boolean);
      if (completedAll) {
        showToast('Brawo! Wszystkie 3 Kotwice Dnia odhaczone.');
      } else {
        showToast('Kotwica dnia odhaczona – dobra robota.');
      }
    } else {
      triggerHaptic(12);
    }
  }

  /* ========================================================================
     7. WIDOK 2: „SOS” – PROTOKÓŁ 3 KROKÓW I TRENER ODDECHU 4s–6s
     ======================================================================== */

  let currentSosStep = 1; // 1 | 2 | 3 | 'done'

  // Minutnik pomocniczy 60s w Kroku 1
  let sos60Interval = null;
  let sos60Remaining = 60;

  function stopSos60sTimer(reset = false) {
    if (sos60Interval) {
      clearInterval(sos60Interval);
      sos60Interval = null;
    }
    if (reset) {
      sos60Remaining = 60;
    }
    updateSos60sUI();
  }

  function updateSos60sUI() {
    const readout = document.getElementById('sos-60s-readout');
    const fill = document.getElementById('sos-60s-fill');
    const btn = document.getElementById('btn-sos-60s-toggle');
    if (!readout || !fill || !btn) return;

    readout.textContent = `${sos60Remaining} s`;
    const pct = Math.round(((60 - sos60Remaining) / 60) * 100);
    fill.style.width = `${pct}%`;

    if (sos60Interval) {
      btn.textContent = 'Wstrzymaj minutnik';
    } else if (sos60Remaining === 0) {
      btn.textContent = 'Minutnik ukończony (60 s)';
    } else if (sos60Remaining < 60) {
      btn.textContent = 'Wznów minutnik';
    } else {
      btn.textContent = 'Odliczaj 60 sekund (opcjonalnie)';
    }
  }

  function toggleSos60sTimer() {
    if (sos60Interval) {
      stopSos60sTimer(false);
      return;
    }
    if (sos60Remaining <= 0) {
      sos60Remaining = 60;
    }
    triggerHaptic(15);
    sos60Interval = setInterval(() => {
      sos60Remaining -= 1;
      if (sos60Remaining <= 0) {
        sos60Remaining = 0;
        stopSos60sTimer(false);
        triggerHaptic([25, 40, 25]);
      }
      updateSos60sUI();
    }, 1000);
    updateSos60sUI();
  }

  function setSosStep(step) {
    if (step !== 3) {
      pauseBreathingTrainer();
    }
    if (step !== 1) {
      stopSos60sTimer(false);
    }

    currentSosStep = step;

    document.getElementById('sos-stage-1').hidden = step !== 1;
    document.getElementById('sos-stage-2').hidden = step !== 2;
    document.getElementById('sos-stage-3').hidden = step !== 3;
    document.getElementById('sos-stage-done').hidden = step !== 'done';

    document.querySelectorAll('.sos-step-pill[data-sos-goto]').forEach((pill) => {
      const pStep = Number(pill.dataset.sosGoto);
      const isActive = step === pStep;
      const isCompleted = step === 'done' || (typeof step === 'number' && pStep < step);
      pill.classList.toggle('is-active', isActive);
      pill.classList.toggle('is-completed', isCompleted);
      pill.setAttribute('aria-selected', String(isActive));
    });

    if (step === 3) {
      drawBreathingCanvas(0, 'idle');
    }
  }

  /* --- Interaktywny Trener Oddechu: 4s wdech - 6s powolny wydech (120s) --- */
  const BREATH_TOTAL_MS = 120000; // 2 minuty
  const INHALE_MS = 4000;
  const EXHALE_MS = 6000;
  const CYCLE_MS = INHALE_MS + EXHALE_MS; // 10 sekund na cykl

  let breathRunning = false;
  let breathElapsedMs = 0;
  let breathLastTick = 0;
  let breathRafId = null;
  let lastBreathPhase = null;

  function formatMMSS(ms) {
    const totalSec = Math.max(0, Math.ceil(ms / 1000));
    const m = String(Math.floor(totalSec / 60)).padStart(2, '0');
    const s = String(totalSec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function drawBreathingCanvas(cycleProgress, phase) {
    const canvas = document.getElementById('breath-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const radius = 208;

    ctx.clearRect(0, 0, w, h);

    // Tło ścieżki koła
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = 10;
    ctx.stroke();

    // Znacznik granicy 4s (40% obwodu = przejście z wdechu na wydech)
    const transitionAngle = -Math.PI / 2 + Math.PI * 2 * (INHALE_MS / CYCLE_MS);
    const tx = cx + Math.cos(transitionAngle) * radius;
    const ty = cy + Math.sin(transitionAngle) * radius;
    ctx.beginPath();
    ctx.arc(tx, ty, 6, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.fill();

    if (phase === 'idle') return;

    // Łuk aktualnego cyklu 10-sekundowego
    const startAngle = -Math.PI / 2;
    const endAngle = startAngle + Math.PI * 2 * cycleProgress;

    ctx.beginPath();
    ctx.arc(cx, cy, radius, startAngle, endAngle);
    ctx.strokeStyle = '#10B981';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  function updateBreathingVisuals() {
    const orb = document.getElementById('breath-orb');
    const phaseLabel = document.getElementById('breath-phase-label');
    const phaseSec = document.getElementById('breath-phase-sec');
    const timeLeftEl = document.getElementById('breath-time-left');
    const cycleInfoEl = document.getElementById('breath-cycle-info');
    const toggleBtn = document.getElementById('btn-breath-toggle');

    if (!orb || !phaseLabel || !phaseSec || !timeLeftEl) return;

    const remainingMs = Math.max(0, BREATH_TOTAL_MS - breathElapsedMs);
    timeLeftEl.textContent = formatMMSS(remainingMs);

    if (!breathRunning && breathElapsedMs === 0) {
      orb.style.transform = 'scale(0.72)';
      phaseLabel.textContent = 'Gotowy?';
      phaseSec.textContent = '4–6';
      cycleInfoEl.textContent = '12 spokojnych oddechów';
      toggleBtn.textContent = 'Start (2 min)';
      drawBreathingCanvas(0, 'idle');
      return;
    }

    const cyclePos = breathElapsedMs % CYCLE_MS;
    const currentCycleNum = Math.min(12, Math.floor(breathElapsedMs / CYCLE_MS) + 1);
    cycleInfoEl.textContent = `Oddech ${currentCycleNum} z 12`;

    const minScale = 0.68;
    const maxScale = 1.12;
    let scale = minScale;
    let phase = 'inhale';

    if (cyclePos < INHALE_MS) {
      phase = 'inhale';
      const p = cyclePos / INHALE_MS;
      const eased = 0.5 - 0.5 * Math.cos(Math.PI * p);
      scale = minScale + (maxScale - minScale) * eased;
      const secLeft = Math.max(1, Math.ceil((INHALE_MS - cyclePos) / 1000));
      phaseLabel.textContent = 'Wdech nosem';
      phaseSec.textContent = `${secLeft} s`;
    } else {
      phase = 'exhale';
      const p = (cyclePos - INHALE_MS) / EXHALE_MS;
      const eased = 0.5 - 0.5 * Math.cos(Math.PI * p);
      scale = maxScale - (maxScale - minScale) * eased;
      const secLeft = Math.max(1, Math.ceil((CYCLE_MS - cyclePos) / 1000));
      phaseLabel.textContent = 'Powolny wydech';
      phaseSec.textContent = `${secLeft} s`;
    }

    if (breathRunning && lastBreathPhase && lastBreathPhase !== phase) {
      triggerHaptic(14);
    }
    lastBreathPhase = phase;

    orb.style.transform = `scale(${scale.toFixed(4)})`;
    drawBreathingCanvas(cyclePos / CYCLE_MS, phase);

    toggleBtn.textContent = breathRunning ? 'Wstrzymaj' : 'Wznów';
  }

  function breathTick(now) {
    if (!breathRunning) return;
    const delta = now - breathLastTick;
    breathLastTick = now;
    breathElapsedMs += Math.min(delta, 250);

    if (breathElapsedMs >= BREATH_TOTAL_MS) {
      breathElapsedMs = BREATH_TOTAL_MS;
      breathRunning = false;
      triggerHaptic([30, 50, 40]);
      resetBreathingTrainer(false);
      setSosStep('done');
      showToast('Ukończono 2 minuty spokojnego oddechu.');
      return;
    }

    updateBreathingVisuals();
    breathRafId = requestAnimationFrame(breathTick);
  }

  function toggleBreathingTrainer() {
    if (breathRunning) {
      pauseBreathingTrainer();
    } else {
      breathRunning = true;
      breathLastTick = performance.now();
      triggerHaptic(20);
      updateBreathingVisuals();
      breathRafId = requestAnimationFrame(breathTick);
    }
  }

  function pauseBreathingTrainer() {
    breathRunning = false;
    if (breathRafId) {
      cancelAnimationFrame(breathRafId);
      breathRafId = null;
    }
    updateBreathingVisuals();
  }

  function resetBreathingTrainer(notify = false) {
    breathRunning = false;
    if (breathRafId) {
      cancelAnimationFrame(breathRafId);
      breathRafId = null;
    }
    breathElapsedMs = 0;
    lastBreathPhase = null;
    updateBreathingVisuals();
    if (notify) {
      triggerHaptic(15);
      showToast('Trener oddechu został zatrzymany.');
    }
  }

  /* ========================================================================
     8. WIDOK 3: „JEDZENIE” – GENERATOR ŻABKA 2.0 I LISTA ZAKUPÓW
     ======================================================================== */

  let highlightedMealCardId = null;

  function renderMealGenerator() {
    const activeTab = state.ui.activeMealTab || 'sniadanie';
    const plan = MEAL_PLANS[activeTab] || MEAL_PLANS.sniadanie;

    document.querySelectorAll('.meal-tab-btn').forEach((btn) => {
      const isMatch = btn.dataset.mealTab === activeTab;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-selected', String(isMatch));
    });

    const container = document.getElementById('meal-options-container');
    container.innerHTML = '';

    plan.sets.forEach((set, idx) => {
      if (idx > 0) {
        const divider = document.createElement('div');
        divider.className = 'meal-or-divider';
        divider.textContent = 'LUB';
        container.appendChild(divider);
      }

      const card = document.createElement('div');
      card.className = `meal-option-card ${highlightedMealCardId === set.id ? 'is-highlighted' : ''}`;
      card.id = `meal-card-${set.id}`;

      const top = document.createElement('div');
      top.className = 'meal-option-top';

      const name = document.createElement('h4');
      name.className = 'meal-option-name';
      name.textContent = set.name;

      const badge = document.createElement('span');
      badge.className = 'badge badge--sage';
      badge.textContent = set.timeBadge;

      top.appendChild(name);
      top.appendChild(badge);

      const ing = document.createElement('p');
      ing.className = 'meal-option-ingredients';
      ing.textContent = set.ingredients;

      const why = document.createElement('p');
      why.className = 'meal-option-why';
      why.textContent = `✓ ${set.why}`;

      card.appendChild(top);
      card.appendChild(ing);
      card.appendChild(why);
      container.appendChild(card);
    });
  }

  function pickMealForMeNow() {
    const hour = new Date().getHours();
    let targetTab = 'obiad';
    if (hour < 11) {
      targetTab = 'sniadanie';
    } else if (hour >= 18) {
      targetTab = 'kolacja';
    }

    state.ui.activeMealTab = targetTab;
    const sets = MEAL_PLANS[targetTab].sets;
    const chosen = sets[Math.floor(Math.random() * sets.length)];
    highlightedMealCardId = chosen.id;

    saveState();
    renderMealGenerator();
    triggerHaptic([20, 35, 25]);
    showToast(`Wybrano na teraz: ${chosen.name}`);

    const cardEl = document.getElementById(`meal-card-${chosen.id}`);
    if (cardEl) {
      cardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function getShoppingDepartmentsWithCustom() {
    const departments = SHOPPING_DEPARTMENTS.map((d) => ({
      ...d,
      items: [...d.items]
    }));

    if (state.shopping.customItems.length > 0) {
      departments.unshift({
        id: 'dept-custom',
        title: 'Twoje dodatkowe produkty',
        items: state.shopping.customItems
      });
    }
    return departments;
  }

  function renderShoppingList() {
    const container = document.getElementById('shop-departments-container');
    const badge = document.getElementById('shop-progress-badge');
    const clearBtn = document.getElementById('btn-clear-checked-shop');
    if (!container) return;

    const departments = getShoppingDepartmentsWithCustom();
    let totalChecked = 0;
    let totalItems = 0;

    container.innerHTML = '';

    departments.forEach((dept) => {
      const deptWrap = document.createElement('div');
      deptWrap.className = 'shop-dept';

      let deptChecked = 0;
      dept.items.forEach((item) => {
        totalItems += 1;
        if (state.shopping.checked[item.id]) {
          deptChecked += 1;
          totalChecked += 1;
        }
      });

      const header = document.createElement('div');
      header.className = 'shop-dept-header';

      const title = document.createElement('h4');
      title.className = 'shop-dept-title';
      title.textContent = dept.title;

      const count = document.createElement('span');
      count.className = 'shop-dept-count';
      count.textContent = `${deptChecked} / ${dept.items.length}`;

      header.appendChild(title);
      header.appendChild(count);
      deptWrap.appendChild(header);

      const itemsList = document.createElement('div');
      itemsList.className = 'shop-items';

      dept.items.forEach((item) => {
        const isChecked = Boolean(state.shopping.checked[item.id]);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `shop-item-btn ${isChecked ? 'is-checked' : ''}`;
        btn.setAttribute('aria-pressed', String(isChecked));
        btn.dataset.shopItem = item.id;

        btn.innerHTML = `
          <span class="check-circle" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </span>
          <span class="shop-item-label"></span>
        `;
        btn.querySelector('.shop-item-label').textContent = item.label;
        itemsList.appendChild(btn);
      });

      deptWrap.appendChild(itemsList);
      container.appendChild(deptWrap);
    });

    badge.textContent = `${totalChecked} / ${totalItems} kupione`;
    clearBtn.disabled = totalChecked === 0;
  }

  function handleToggleShopItem(itemId) {
    const next = !state.shopping.checked[itemId];
    if (next) {
      state.shopping.checked[itemId] = true;
      triggerHaptic(18);
    } else {
      delete state.shopping.checked[itemId];
      triggerHaptic(10);
    }
    saveState();
    renderShoppingList();
  }

  function handleClearCheckedShopping() {
    // Usuń również odhaczone produkty własne, a ze stałych zdejmij zaznaczenie
    state.shopping.customItems = state.shopping.customItems.filter(
      (item) => !state.shopping.checked[item.id]
    );
    state.shopping.checked = {};
    saveState();
    renderShoppingList();
    triggerHaptic([18, 30, 18]);
    showToast('Wyczyszczono odhaczone produkty z listy.');
  }

  /* ========================================================================
     9. WIDOK 4: „STRATEGIE ADHD” – KARTY 15-SEKUNDOWE
     ======================================================================== */

  function renderStrategies() {
    const container = document.getElementById('strategies-container');
    const toggleAllBtn = document.getElementById('btn-toggle-all-strategies');
    if (!container) return;

    container.innerHTML = '';
    let openCount = 0;

    ADHD_STRATEGIES.forEach((strat) => {
      const isOpen = Boolean(state.ui.openStrategies[strat.id]);
      if (isOpen) openCount += 1;

      const article = document.createElement('article');
      article.className = `strategy-card ${isOpen ? 'is-open' : ''}`;

      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'strategy-trigger';
      trigger.setAttribute('aria-expanded', String(isOpen));
      trigger.dataset.strategyId = strat.id;

      trigger.innerHTML = `
        <span class="strategy-header-left">
          <span class="strategy-num">${strat.num}</span>
          <span>
            <span class="strategy-title" style="display:block;"></span>
            <span class="strategy-tagline" style="display:block;"></span>
          </span>
        </span>
        <svg class="strategy-chevron" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="m6 9 6 6 6-6"/>
        </svg>
      `;
      trigger.querySelector('.strategy-title').textContent = strat.title;
      trigger.querySelector('.strategy-tagline').textContent = strat.tagline;

      const body = document.createElement('div');
      body.className = 'strategy-body';

      const mechBox = document.createElement('div');
      mechBox.className = `strategy-point ${strat.amber ? 'strategy-point--amber' : ''}`;
      mechBox.innerHTML = `<strong>Dlaczego mózg z ADHD tak reaguje:</strong><span></span>`;
      mechBox.querySelector('span').textContent = strat.mechanism;

      const actBox = document.createElement('div');
      actBox.className = 'strategy-point';
      actBox.innerHTML = `<strong>Konkretne działanie:</strong><span></span>`;
      actBox.querySelector('span').textContent = strat.action;

      body.appendChild(mechBox);
      body.appendChild(actBox);

      article.appendChild(trigger);
      article.appendChild(body);
      container.appendChild(article);
    });

    if (toggleAllBtn) {
      toggleAllBtn.textContent =
        openCount === ADHD_STRATEGIES.length ? 'Zwiń wszystkie karty' : 'Rozwiń wszystkie karty';
    }
  }

  /* ========================================================================
     10. USTAWIENIA, EKSPORT, IMPORT I RESET DANYCH
     ======================================================================== */

  let confirmResetAllPending = false;

  function openSettingsModal() {
    confirmResetAllPending = false;
    const resetAllBtn = document.getElementById('btn-reset-all');
    if (resetAllBtn) {
      resetAllBtn.textContent = 'Usuń wszystkie dane i zacznij od nowa';
    }
    syncSettingsUI();
    document.getElementById('settings-modal').hidden = false;
  }

  function closeSettingsModal() {
    const modal = document.getElementById('settings-modal');
    if (modal) modal.hidden = true;
  }

  function syncSettingsUI() {
    const hapticsBtn = document.getElementById('btn-toggle-haptics');
    if (hapticsBtn) {
      const enabled = Boolean(state.settings.haptics);
      hapticsBtn.setAttribute('aria-pressed', String(enabled));
      hapticsBtn.textContent = enabled ? 'WŁ.' : 'WYŁ.';
    }
  }

  function exportStateAsJson() {
    const payload = {
      exportedAt: new Date().toISOString(),
      app: 'AZYL',
      data: state
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `azyl-kopia-${getLocalDateKey()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    triggerHaptic(20);
    showToast('Pobrano kopię zapasową danych (.json).');
  }

  async function copyReadableSummary() {
    const day = getActiveProgramDay();
    const stage = getProtocolForDay(day);
    const todayLog = getTodayLog();
    const anchorsDone = Object.values(todayLog.anchors).filter(Boolean).length;

    const lines = [
      `AZYL – Podsumowanie (${getLocalDateKey()})`,
      `Aktualny dzień programu: Dzień ${day} (${stage.headline})`,
      `Dzisiejsze porcje alkoholu: ${formatNumPL(todayLog.alcoholPortions)} / ${formatNumPL(stage.maxPortions)} (~${todayLog.ethanolGrams}g etanolu)`,
      `Woda / Elektrolity: ${todayLog.waterCount} szkl.`,
      `Piwo 0,0% (sukces): ${todayLog.zeroBeerCount} szt.`,
      `Kotwice dnia: ${anchorsDone} / 3`,
      todayLog.mood ? `Samopoczucie: ${todayLog.mood}` : '',
      todayLog.note ? `Notatka: ${todayLog.note}` : ''
    ].filter(Boolean);

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      triggerHaptic(20);
      showToast('Skopiowano podsumowanie do schowka.');
    } catch {
      showToast('Nie udało się skopiować automatycznie – użyj eksportu pliku .json.', 'amber');
    }
  }

  function handleImportJsonFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const incoming = parsed.data && parsed.app === 'AZYL' ? parsed.data : parsed;
        if (!incoming || typeof incoming !== 'object' || !incoming.program) {
          showToast('Nieprawidłowy plik kopii zapasowej.', 'amber');
          return;
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(incoming));
        state = loadState();
        renderAll();
        closeSettingsModal();
        triggerHaptic([20, 35, 25]);
        showToast('Pomyślnie przywrócono dane z kopii zapasowej.');
      } catch {
        showToast('Błąd odczytu pliku .json.', 'amber');
      }
    };
    reader.readAsText(file);
  }

  /* ========================================================================
     11. AUTOMATYCZNY RESET O PÓŁNOCY
     ======================================================================== */

  function checkMidnightRollover() {
    const nowKey = getLocalDateKey();
    if (nowKey !== activeTodayKey) {
      activeTodayKey = nowKey;
      getTodayLog();
      renderTodayView();
    }
  }

  /* ========================================================================
     12. INSTALACJA PWA I SERVICE WORKER
     ======================================================================== */

  let deferredInstallPrompt = null;

  function setupPwaInstallAndSW() {
    const installBtn = document.getElementById('btn-install-pwa');

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      if (installBtn) installBtn.hidden = false;
    });

    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      if (installBtn) installBtn.hidden = true;
      showToast('AZYL został dodany do ekranu głównego.');
    });

    if (installBtn) {
      installBtn.addEventListener('click', async () => {
        if (!deferredInstallPrompt) return;
        deferredInstallPrompt.prompt();
        await deferredInstallPrompt.userChoice;
        deferredInstallPrompt = null;
        installBtn.hidden = true;
      });
    }

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {
          // Ciche pominięcie, jeśli otwarto bezpośrednio przez protokół file://
        });
      });
    }
  }

  /* ========================================================================
     12B. WIRTUALNY PRZYJACIEL „MORI” I WYCIĄGANIE NA PULPIT (Always-On-Top PiP)
     ======================================================================== */

  let moriSanctuary = null;
  let moriBreathingActive = false;
  let moriNapActive = false;
  let lastMoriWhisper = '';
  let activePipWindow = null;

  function buildCompanionSnapshot() {
    const day = getActiveProgramDay();
    const stage = getProtocolForDay(day);
    const todayLog = getTodayLog();
    const anchorsDone = Object.values(todayLog.anchors).filter(Boolean).length;
    return {
      companionName: state.companion?.name || 'Mori',
      anchorsDone,
      anchorsMap: todayLog.anchors,
      waterCount: todayLog.waterCount || 0,
      zeroBeerCount: todayLog.zeroBeerCount || 0,
      mood: todayLog.mood || '',
      day,
      overLimit: todayLog.alcoholPortions > stage.maxPortions
    };
  }

  function syncCompanionWithToday(day, stage, todayLog, anchorsDone) {
    const name = state.companion?.name || 'Mori';
    const bond = state.companion?.bondCount || 0;

    const nameEl = document.getElementById('mori-card-name');
    if (nameEl) nameEl.textContent = name;

    const bondEl = document.getElementById('mori-bond-badge');
    if (bondEl) bondEl.textContent = `Więź: ${bond}`;

    if (moriSanctuary) {
      moriSanctuary.setStateSnapshot({
        companionName: name,
        anchorsDone,
        anchorsMap: todayLog.anchors,
        waterCount: todayLog.waterCount || 0,
        zeroBeerCount: todayLog.zeroBeerCount || 0,
        mood: todayLog.mood || '',
        day,
        overLimit: todayLog.alcoholPortions > stage.maxPortions
      });
    }
  }

  function updateCompanionWhisper(kind = 'ambient') {
    if (moriBreathingActive || !window.AzylCompanion) return;
    const whisperBtn = document.getElementById('mori-main-whisper');
    if (!whisperBtn) return;
    const snap = buildCompanionSnapshot();
    lastMoriWhisper = window.AzylCompanion.pickSoulmateWhisper(kind, snap, lastMoriWhisper);
    whisperBtn.textContent = `„${lastMoriWhisper}”`;
  }

  function setMoriBreathing(nextState) {
    moriBreathingActive = Boolean(nextState);
    moriSanctuary?.setBreathingMode(moriBreathingActive);

    const breatheBtn = document.getElementById('btn-mori-breathe');
    if (breatheBtn) {
      breatheBtn.setAttribute('aria-pressed', String(moriBreathingActive));
      breatheBtn.querySelector('span').textContent = moriBreathingActive
        ? 'Zakończ wspólny oddech'
        : 'Oddychaj z nim (4–6 s)';
    }

    if (!moriBreathingActive) {
      const whisperBtn = document.getElementById('mori-main-whisper');
      if (whisperBtn) whisperBtn.classList.remove('is-breathing');
      updateCompanionWhisper('ambient');
    }
  }

  function openStandaloneWidgetPopup() {
    const popup = window.open(
      './companion.html',
      'AzylMoriWidget',
      'width=355,height=445,menubar=no,toolbar=no,location=no,status=no,resizable=yes'
    );
    if (!popup) {
      window.location.href = './companion.html';
    } else {
      showToast('Otwarto widżet pupila w osobnym okienku.');
    }
  }

  async function popoutMoriToDesktop() {
    // Jeśli okienko PiP już istnieje – zamknij i zadokuj z powrotem
    if (activePipWindow && !activePipWindow.closed) {
      activePipWindow.close();
      return;
    }

    if (!('documentPictureInPicture' in window)) {
      openStandaloneWidgetPopup();
      return;
    }

    try {
      const pipWin = await window.documentPictureInPicture.requestWindow({
        width: 350,
        height: 430
      });
      activePipWindow = pipWin;

      // Stylistyka pływającego okienka Zawsze na wierzchu na pulpicie Windows
      const cssHref = new URL('./styles.css', window.location.href).href;
      const linkEl = pipWin.document.createElement('link');
      linkEl.rel = 'stylesheet';
      linkEl.href = cssHref;
      pipWin.document.head.appendChild(linkEl);

      const pipStyle = pipWin.document.createElement('style');
      pipStyle.textContent = `
        html, body {
          margin: 0; padding: 0; width: 100%; height: 100%;
          background: #09101E; color: #F1F5F9; overflow: hidden;
          display: flex; flex-direction: column;
        }
        .mori-live-dock { flex: 1; display: flex; flex-direction: column; height: 100%; }
        .mori-canvas-box { flex: 1; height: auto !important; min-height: 180px; }
        .pip-quick-bar {
          display: grid; grid-template-columns: 1.2fr 1fr 0.8fr; gap: 6px;
          padding: 8px 10px 10px; background: #0B1221;
          border-top: 1px solid rgba(148, 163, 184, 0.14);
        }
        .pip-qbtn {
          min-height: 40px; border-radius: 10px; border: 1px solid rgba(16, 185, 129, 0.35);
          background: rgba(30, 41, 59, 0.9); color: #F1F5F9; font-size: 0.78rem; font-weight: 600;
          cursor: pointer;
        }
        .pip-qbtn.is-on { background: #10B981; color: #04261a; font-weight: 700; }
        body.pip-zen .mori-overlay-pills,
        body.pip-zen .mori-whisper-bar,
        body.pip-zen .pip-quick-bar { opacity: 0; pointer-events: none; transition: opacity 0.3s ease; }
        body.pip-zen:hover .mori-overlay-pills,
        body.pip-zen:hover .mori-whisper-bar,
        body.pip-zen:hover .pip-quick-bar { opacity: 1; pointer-events: auto; }
      `;
      pipWin.document.head.appendChild(pipStyle);
      pipWin.document.title = `${state.companion?.name || 'Mori'} – Twój Azyl`;

      const dock = document.getElementById('mori-live-dock');
      const placeholder = document.getElementById('mori-pip-placeholder');

      // Dodatkowy dolny pasek szybkich akcji w okienku pulpitowym
      const quickBar = pipWin.document.createElement('div');
      quickBar.className = 'pip-quick-bar';
      quickBar.innerHTML = `
        <button type="button" id="pip-btn-breathe" class="pip-qbtn">Oddech 4–6 s</button>
        <button type="button" id="pip-btn-water" class="pip-qbtn">+ Woda</button>
        <button type="button" id="pip-btn-zen" class="pip-qbtn" title="Ukryj przyciski, zostaw samą żywą polanę">Zen</button>
      `;

      pipWin.document.body.appendChild(dock);
      dock.appendChild(quickBar);
      placeholder.hidden = false;

      const pipBreatheBtn = quickBar.querySelector('#pip-btn-breathe');
      pipBreatheBtn.classList.toggle('is-on', moriBreathingActive);
      pipBreatheBtn.addEventListener('click', () => {
        setMoriBreathing(!moriBreathingActive);
        pipBreatheBtn.classList.toggle('is-on', moriBreathingActive);
      });

      quickBar.querySelector('#pip-btn-water').addEventListener('click', () => {
        handleIntakeAdd('water');
      });

      const pipZenBtn = quickBar.querySelector('#pip-btn-zen');
      pipZenBtn.addEventListener('click', () => {
        const zen = !pipWin.document.body.classList.contains('pip-zen');
        pipWin.document.body.classList.toggle('pip-zen', zen);
        pipZenBtn.classList.toggle('is-on', zen);
      });

      moriSanctuary?.setHostWindow(pipWin);
      triggerHaptic([18, 30, 20]);
      showToast('Wyciągnięto pupila na pulpit (Zawsze na wierzchu).');

      pipWin.addEventListener('pagehide', () => {
        if (quickBar.parentNode === dock) dock.removeChild(quickBar);
        const stageWrap = document.getElementById('mori-stage-wrap');
        stageWrap.insertBefore(dock, placeholder);
        placeholder.hidden = true;
        activePipWindow = null;
        moriSanctuary?.setHostWindow(window);
      });
    } catch {
      openStandaloneWidgetPopup();
    }
  }

  function initCompanion() {
    if (!window.AzylCompanion) return;
    const canvas = document.getElementById('mori-main-canvas');
    if (!canvas) return;

    const whisperBtn = document.getElementById('mori-main-whisper');

    moriSanctuary = new window.AzylCompanion.MoriSanctuary(canvas, {
      onPet: () => {
        if (!state.companion) state.companion = { name: 'Mori', bondCount: 0 };
        state.companion.bondCount = (state.companion.bondCount || 0) + 1;
        saveState();
        triggerHaptic([14, 26, 16]);
        renderTodayView();
        updateCompanionWhisper('pet');
      },
      onBreathTick: (info) => {
        if (!whisperBtn) return;
        if (!info) {
          whisperBtn.classList.remove('is-breathing');
          return;
        }
        whisperBtn.classList.add('is-breathing');
        whisperBtn.textContent = `${info.label}  •  Podążaj wzrokiem za światłem brzuszka`;
      }
    });

    renderTodayView();
    updateCompanionWhisper('ambient');
  }

  /* ========================================================================
     13. PODPIĘCIE ZDARZEŃ I INICJALIZACJA
     ======================================================================== */

  function renderAll() {
    renderTodayView();
    renderMealGenerator();
    renderShoppingList();
    renderStrategies();
    syncSettingsUI();
  }

  function bindEvents() {
    // Nawigacja dolna
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        triggerHaptic(12);
        switchView(btn.dataset.nav);
      });
    });

    // Zmiana dnia programu (- / + / kalendarz)
    document.getElementById('btn-day-prev').addEventListener('click', () => {
      const current = getActiveProgramDay();
      state.program.mode = 'manual';
      state.program.manualDay = Math.max(1, Math.min(21, current - 1));
      saveState();
      triggerHaptic(15);
      renderTodayView();
    });

    document.getElementById('btn-day-next').addEventListener('click', () => {
      const current = getActiveProgramDay();
      state.program.mode = 'manual';
      state.program.manualDay = Math.min(21, current + 1);
      saveState();
      triggerHaptic(15);
      renderTodayView();
    });

    document.getElementById('input-start-date').addEventListener('change', (e) => {
      if (!e.target.value) return;
      state.program.startDate = e.target.value;
      state.program.mode = 'auto';
      saveState();
      triggerHaptic(18);
      renderTodayView();
      showToast('Zaktualizowano datę startu programu.');
    });

    document.getElementById('btn-sync-auto-day').addEventListener('click', () => {
      state.program.mode = 'auto';
      saveState();
      triggerHaptic(15);
      renderTodayView();
      showToast('Przywrócono wyliczanie dnia wg kalendarza.');
    });

    // Licznik spożycia na żywo
    document.querySelectorAll('[data-intake]').forEach((btn) => {
      btn.addEventListener('click', () => {
        handleIntakeAdd(btn.dataset.intake);
      });
    });

    document.getElementById('btn-undo-intake').addEventListener('click', handleUndoLastIntake);

    // 3 Kotwice Dnia
    document.querySelectorAll('.anchor-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        handleToggleAnchor(btn.dataset.anchor);
      });
    });

    // Samopoczucie i notatka
    document.querySelectorAll('.mood-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const todayLog = getTodayLog();
        todayLog.mood = todayLog.mood === chip.dataset.mood ? '' : chip.dataset.mood;
        saveState();
        triggerHaptic(14);
        renderTodayView();
        if (todayLog.mood === 'napiecie' || todayLog.mood === 'przebodzcowanie') {
          updateCompanionWhisper('comfort');
        }
      });
    });

    // Zdarzenia Wirtualnego Przyjaciela (Mori)
    document.getElementById('btn-popout-mori').addEventListener('click', popoutMoriToDesktop);
    document.getElementById('btn-open-standalone-widget').addEventListener('click', openStandaloneWidgetPopup);

    document.getElementById('btn-mori-dock-back').addEventListener('click', () => {
      if (activePipWindow && !activePipWindow.closed) {
        activePipWindow.close();
      }
    });

    document.getElementById('btn-mori-breathe').addEventListener('click', () => {
      triggerHaptic(18);
      setMoriBreathing(!moriBreathingActive);
    });

    document.getElementById('mori-main-whisper').addEventListener('click', () => {
      triggerHaptic(10);
      updateCompanionWhisper('ambient');
    });

    document.getElementById('btn-mori-sound').addEventListener('click', (e) => {
      if (!window.AzylCompanion) return;
      const active = window.AzylCompanion.soundscape.toggle();
      e.currentTarget.setAttribute('aria-pressed', String(active));
      e.currentTarget.textContent = active ? 'Las: WŁ.' : 'Szum lasu';
      triggerHaptic(15);
    });

    document.getElementById('btn-mori-nap').addEventListener('click', (e) => {
      moriNapActive = !moriNapActive;
      moriSanctuary?.setNightRestMode(moriNapActive);
      e.currentTarget.setAttribute('aria-pressed', String(moriNapActive));
      triggerHaptic(14);
      if (!moriBreathingActive) {
        const whisperBtn = document.getElementById('mori-main-whisper');
        if (whisperBtn) {
          whisperBtn.textContent = moriNapActive
            ? '„Zwijam się w miękki mech do drzemki. Daj swoim oczom odpocząć.”'
            : '„Budzę się cicho i czuwam przy Tobie.”';
        }
      }
    });

    document.getElementById('btn-mori-rename').addEventListener('click', () => {
      if (!state.companion) state.companion = { name: 'Mori', bondCount: 0 };
      const next = window.prompt(
        'Nadaj imię swojemu Duszkowi Mchu i Światła:',
        state.companion.name || 'Mori'
      );
      if (next && next.trim()) {
        state.companion.name = next.trim().slice(0, 24);
        saveState();
        renderTodayView();
        showToast(`Twój przyjaciel nazywa się teraz: ${state.companion.name}`);
      }
    });

    // Synchronizacja na żywo z osobnym okienkiem widżetu (companion.html)
    const reloadFromExternalWidget = () => {
      state = loadState();
      renderAll();
    };
    window.addEventListener('storage', reloadFromExternalWidget);
    syncChannel?.addEventListener('message', reloadFromExternalWidget);

    let noteSaveTimer = null;
    document.getElementById('mood-note-textarea').addEventListener('input', (e) => {
      const indicator = document.getElementById('mood-save-indicator');
      if (indicator) indicator.textContent = 'Zapisywanie...';
      if (noteSaveTimer) clearTimeout(noteSaveTimer);
      noteSaveTimer = setTimeout(() => {
        const todayLog = getTodayLog();
        todayLog.note = e.target.value;
        saveState();
        if (indicator) indicator.textContent = 'Zapisano lokalnie ✓';
      }, 280);
    });

    // Protokół SOS
    document.querySelectorAll('[data-sos-goto]').forEach((btn) => {
      btn.addEventListener('click', () => {
        triggerHaptic(14);
        setSosStep(Number(btn.dataset.sosGoto));
      });
    });

    document.getElementById('btn-sos-60s-toggle').addEventListener('click', toggleSos60sTimer);

    document.getElementById('btn-sos-step1-done').addEventListener('click', () => {
      // Zapisz także szklankę wody do dzisiejszego nawodnienia jako nagrodę
      const todayLog = getTodayLog();
      todayLog.waterCount += 1;
      todayLog.entries.push({
        type: 'water',
        label: 'Woda z elektrolitami (SOS)',
        portions: 0,
        grams: 0,
        time: new Date().toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' })
      });
      saveState();
      renderTodayView();
      stopSos60sTimer(true);
      triggerHaptic([22, 35, 25]);
      setSosStep(2);
    });

    document.getElementById('btn-sos-step2-done').addEventListener('click', () => {
      triggerHaptic([22, 35, 25]);
      setSosStep(3);
    });

    document.getElementById('btn-breath-toggle').addEventListener('click', toggleBreathingTrainer);
    document.getElementById('btn-breath-abort').addEventListener('click', () => {
      resetBreathingTrainer(true);
    });

    document.getElementById('btn-sos-restart').addEventListener('click', () => {
      resetBreathingTrainer(false);
      stopSos60sTimer(true);
      triggerHaptic(15);
      setSosStep(1);
    });

    document.getElementById('btn-sos-back-today').addEventListener('click', () => {
      setSosStep(1);
      switchView('dzis');
    });

    // Widok Jedzenie – zakładki i losowanie
    document.querySelectorAll('.meal-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        highlightedMealCardId = null;
        state.ui.activeMealTab = btn.dataset.mealTab;
        saveState();
        triggerHaptic(14);
        renderMealGenerator();
      });
    });

    document.getElementById('btn-pick-meal-for-me').addEventListener('click', pickMealForMeNow);

    // Lista zakupów
    document.getElementById('shop-departments-container').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-shop-item]');
      if (!btn) return;
      handleToggleShopItem(btn.dataset.shopItem);
    });

    document.getElementById('shop-add-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('shop-custom-input');
      const val = input.value.trim();
      if (!val) return;
      const id = `custom-${Date.now()}`;
      state.shopping.customItems.push({ id, label: val });
      input.value = '';
      saveState();
      triggerHaptic(18);
      renderShoppingList();
      showToast(`Dodano do listy: ${val}`);
    });

    document.getElementById('btn-clear-checked-shop').addEventListener('click', handleClearCheckedShopping);

    // Widok Strategie ADHD
    document.getElementById('strategies-container').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-strategy-id]');
      if (!btn) return;
      const id = btn.dataset.strategyId;
      state.ui.openStrategies[id] = !state.ui.openStrategies[id];
      saveState();
      triggerHaptic(14);
      renderStrategies();
    });

    document.getElementById('btn-toggle-all-strategies').addEventListener('click', () => {
      const allOpen = ADHD_STRATEGIES.every((s) => state.ui.openStrategies[s.id]);
      ADHD_STRATEGIES.forEach((s) => {
        state.ui.openStrategies[s.id] = !allOpen;
      });
      saveState();
      triggerHaptic(14);
      renderStrategies();
    });

    // Ustawienia i modal
    document.getElementById('btn-open-settings').addEventListener('click', () => {
      triggerHaptic(12);
      openSettingsModal();
    });

    document.getElementById('btn-close-settings').addEventListener('click', closeSettingsModal);

    document.getElementById('settings-modal').addEventListener('click', (e) => {
      if (e.target.id === 'settings-modal') closeSettingsModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeSettingsModal();
    });

    document.getElementById('btn-toggle-haptics').addEventListener('click', () => {
      state.settings.haptics = !state.settings.haptics;
      saveState();
      syncSettingsUI();
      if (state.settings.haptics) triggerHaptic(22);
    });

    document.getElementById('btn-export-json').addEventListener('click', exportStateAsJson);
    document.getElementById('btn-copy-summary').addEventListener('click', copyReadableSummary);

    document.getElementById('input-import-json').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) handleImportJsonFile(file);
      e.target.value = '';
    });

    document.getElementById('btn-reset-today').addEventListener('click', () => {
      const today = getLocalDateKey();
      state.dailyLogs[today] = createEmptyDayLog();
      saveState();
      renderTodayView();
      closeSettingsModal();
      triggerHaptic(20);
      showToast('Wyzerowano dzisiejszy licznik i kotwice.');
    });

    document.getElementById('btn-reset-all').addEventListener('click', (e) => {
      if (!confirmResetAllPending) {
        confirmResetAllPending = true;
        e.currentTarget.textContent = 'Kliknij ponownie, aby potwierdzić pełny reset';
        triggerHaptic(25);
        return;
      }
      localStorage.removeItem(STORAGE_KEY);
      state = createDefaultState();
      saveState();
      confirmResetAllPending = false;
      renderAll();
      closeSettingsModal();
      showToast('Wszystkie dane zostały zresetowane.');
    });

    // Czujnik północy i powrotu do karty
    setInterval(checkMidnightRollover, 30000);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        checkMidnightRollover();
      }
    });
  }

  function init() {
    renderAll();
    initCompanion();
    updateSos60sUI();
    updateBreathingVisuals();
    bindEvents();
    setupPwaInstallAndSW();

    // Obsługa skrótów PWA z ekranu głównego Androida (np. ?view=sos)
    const params = new URLSearchParams(window.location.search);
    const requestedView = params.get('view');
    if (requestedView) {
      switchView(requestedView);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
