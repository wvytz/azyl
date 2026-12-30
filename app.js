/**
 * AZYL i MORI – Cicha leśna przystań (100% offline, localStorage, zero lęku i oceniania)
 */

(() => {
  'use strict';

  const STORAGE_KEY = 'azyl_pwa_state_v1';

  /* ========================================================================
     1. ŁAGODNA ŚCIEŻKA POLANY, SPIŻARNIA I LEŚNE DROGOWSKAZY
     ======================================================================== */

  const REDUCTION_PROTOCOL = [
    {
      id: 'stage-1',
      minDay: 1,
      maxDay: 3,
      stageDays: 'Dni 1–3',
      badge: 'Łagodny początek',
      headline: 'Do 7 spokojnych kamyków',
      description: 'Miękkie wejście na leśną ścieżkę — np. do trzech lekkich kufli i małego szkła (lub 3,5 kufla), zawsze przeplatane czystą wodą.',
      maxPortions: 7,
      noSpirits: false,
      guidance: 'Idziemy zupełnie bez pośpiechu. Pomiędzy kolejnymi chwilami podaruj sobie pełną szklankę chłodnej wody.'
    },
    {
      id: 'stage-2',
      minDay: 4,
      maxDay: 6,
      stageDays: 'Dni 4–6',
      badge: 'Spokojniejszy nurt',
      headline: 'Do 6 spokojnych kamyków',
      description: 'Zostajemy już przy samych lekkich kuflach (do trzech wieczorem), żegnając mocniejsze szkło.',
      maxPortions: 6,
      noSpirits: true,
      guidance: 'Lżejszy wieczór daje spokojniejszy sen. Gdy przyjdzie ochota, sięgnij najpierw po wodę lub coś ciepłego z kuchni.'
    },
    {
      id: 'stage-3',
      minDay: 7,
      maxDay: 10,
      stageDays: 'Dni 7–10',
      badge: 'Popołudniowy cień',
      headline: 'Do 4 spokojnych kamyków',
      description: 'Do dwóch lekkich kufli, dopiero gdy słońce zacznie powoli chylić się ku popołudniu.',
      maxPortions: 4,
      noSpirits: true,
      guidance: 'Poranek i południe należą do ciszy. Podaruj oczom chwilę odpoczynku od hałasu i ekranów.'
    },
    {
      id: 'stage-4',
      minDay: 11,
      maxDay: 14,
      stageDays: 'Dni 11–14',
      badge: 'Czas świetlików',
      headline: '2–3 spokojne kamyki',
      description: 'Jeden lub półtora lekkiego kufla, a resztę wieczoru otula chmiel bez mgły (0,0%) i dobra kolacja.',
      maxPortions: 3,
      softTarget: 2,
      noSpirits: true,
      guidance: 'Wieczorny zwyczaj możesz miękko zastąpić schłodzonym chmielem 0,0% — dłonie mają znajomy kufel, a głowa odpoczywa.'
    },
    {
      id: 'stage-5',
      minDay: 15,
      maxDay: 18,
      stageDays: 'Dni 15–18',
      badge: 'Cicha przystań',
      headline: '1 mały kamyk wieczoru',
      description: 'Jedno małe lub lekkie piwo na łagodne pożegnanie dawnego rytmu.',
      maxPortions: 1.5,
      softTarget: 1,
      noSpirits: true,
      guidance: 'Jesteś już tuż przy wolnej polanie. Szklanka wody z minerałami i miękki koc wieczorem otulą ciało.'
    },
    {
      id: 'stage-6',
      minDay: 19,
      maxDay: Infinity,
      stageDays: 'Dzień 19+',
      badge: 'Wolna polana',
      headline: 'Czysta rosa i pełna lekkość',
      description: 'Odpoczywamy już w pełnej lekkości — z chmielem 0,0%, wodą ze strumienia i jasnymi porankami.',
      maxPortions: 0,
      noSpirits: true,
      guidance: 'Polana oddycha czystym, rześkim powietrzem. Ciesz się porankami bez mgły i cichą obecnością Mori.'
    }
  ];

  const INTAKE_TYPES = {
    beer_half: {
      label: '🍃 Mały kufel',
      portions: 1,
      grams: 10,
      category: 'alcohol'
    },
    beer_full: {
      label: '🌾 Pełny kufel',
      portions: 2,
      grams: 20,
      category: 'alcohol'
    },
    vodka_50: {
      label: '🍂 Małe szkło',
      portions: 1.1,
      grams: 11,
      category: 'alcohol',
      isSpirit: true
    },
    water: {
      label: '💧 Łyk ze strumienia (woda)',
      portions: 0,
      grams: 0,
      category: 'water'
    },
    beer_zero: {
      label: '🌿 Chmiel bez mgły (0,0%)',
      portions: 0,
      grams: 0,
      category: 'zero'
    }
  };

  const MEAL_PLANS = {
    sniadanie: {
      title: 'Spokojny poranek',
      sets: [
        {
          id: 'sn-1',
          name: 'Miękki poranek bez gotowania',
          timeBadge: '2 minuty',
          ingredients: 'Serek wiejski + kromka żytniego chleba + garść orzechów włoskich lub pestek dyni.',
          why: 'Daje długie, równe ciepło i spokój w głowie od samego rana.'
        },
        {
          id: 'sn-2',
          name: 'Ciepłe śniadanie z patelni',
          timeBadge: '5 minut',
          ingredients: 'Jajecznica z 3 jajek na prawdziwym maśle z pomidorem (+ kromka dobrego chleba).',
          why: 'Sycący, domowy początek dnia, który chroni przed porannym pośpiechem.'
        }
      ]
    },
    obiad: {
      title: 'Środek dnia bez wysiłku',
      sets: [
        {
          id: 'ob-1',
          name: 'Ciepło prosto z piekarnika',
          timeBadge: '3 min pracy • resztę robi piekarnik',
          ingredients: 'Gotowy filet z łososia lub pstrąga na tacce + mrożone warzywa skropione oliwą (20 min w 190°C).',
          why: 'Dobre rybie tłuszcze koją zmęczone nerwy, a Ty w tym czasie odpoczywasz.'
        },
        {
          id: 'ob-2',
          name: 'Szybki talerz bez podgrzewania',
          timeBadge: '3 minuty składania',
          ingredients: 'Gotowy hummus + wędzona ryba (makrela lub łosoś) + świeża grahamka + garść pomidorków koktajlowych.',
          why: 'Zero garnków i zmywania, kiedy głowa marzy już tylko o ciszy.'
        }
      ]
    },
    kolacja: {
      title: 'Wyciszający wieczór',
      sets: [
        {
          id: 'ko-1',
          name: 'Ciepłe tosty i kubek kefiru',
          timeBadge: '5 minut',
          ingredients: 'Chrupiące tosty z razowego chleba z szynką, serem i awokado + szklanka kefiru lub maślanki.',
          why: 'Przyjemnie rozgrzewa brzuch i pomaga ciału łagodnie zapaść w sen.'
        },
        {
          id: 'ko-2',
          name: 'Lekka kolacja ze słodkim akcentem',
          timeBadge: '3 minuty',
          ingredients: 'Kanapki z awokado lub serem + kubek kefiru + banan z masłem orzechowym albo 2 kostki ciemnej czekolady.',
          why: 'Odrobina magnezu i naturalnej przyjemności na spokojne zamknięcie dnia.'
        }
      ]
    }
  };

  const SHOPPING_DEPARTMENTS = [
    {
      id: 'dept-dairy',
      title: 'Nabiał i jajka',
      items: [
        { id: 'sh-serek', label: 'Serek wiejski (3–4 kubeczki)' },
        { id: 'sh-jajka', label: 'Jajka (10 szt.)' },
        { id: 'sh-kefir', label: 'Kefir naturalny lub maślanka' },
        { id: 'sh-maslo', label: 'Masło prawdziwe' },
        { id: 'sh-ser', label: 'Ser żółty w plastrach' }
      ]
    },
    {
      id: 'dept-protein',
      title: 'Ryby i dobre białko',
      items: [
        { id: 'sh-losos', label: 'Gotowy filet z łososia lub pstrąga na tacce' },
        { id: 'sh-makrela', label: 'Wędzona makrela lub łosoś' },
        { id: 'sh-szynka', label: 'Dobra szynka w plastrach' },
        { id: 'sh-hummus', label: 'Hummus klasyczny' }
      ]
    },
    {
      id: 'dept-bread',
      title: 'Dobre pieczywo',
      items: [
        { id: 'sh-chleb', label: 'Chleb żytni / razowy krojony' },
        { id: 'sh-grahamki', label: 'Grahamki (3–4 szt.)' }
      ]
    },
    {
      id: 'dept-veg',
      title: 'Warzywa i owoce bez krojenia',
      items: [
        { id: 'sh-koktajlowe', label: 'Pomidorki koktajlowe (prosto z pudełka)' },
        { id: 'sh-mrozonka', label: 'Mieszanka warzyw mrożonych do piekarnika' },
        { id: 'sh-awokado', label: 'Miękkie awokado lub gotowe guacamole' },
        { id: 'sh-pomidory', label: 'Pomidory do jajecznicy' },
        { id: 'sh-banany', label: 'Banany' },
        { id: 'sh-oliwa', label: 'Oliwa z oliwek' }
      ]
    },
    {
      id: 'dept-snacks',
      title: 'Małe dary pod rękę',
      items: [
        { id: 'sh-orzechy', label: 'Orzechy włoskie' },
        { id: 'sh-pestki', label: 'Pestki dyni łuskane' },
        { id: 'sh-czekolada', label: 'Ciemna czekolada (ok. 80%)' },
        { id: 'sh-maslo-orz', label: 'Masło orzechowe' }
      ]
    },
    {
      id: 'dept-pharma',
      title: 'Strumień i odnowa',
      items: [
        { id: 'sh-elektrolity', label: 'Minerały / elektrolity do wody (bez cukru)' },
        { id: 'sh-woda', label: 'Dobra woda mineralna (zapas w domu)' },
        { id: 'sh-piwo-zero', label: 'Ulubione piwo 0,0% (chmiel bez mgły)' },
        { id: 'sh-bcomplex', label: 'Witaminy z grupy B (B-Complex)' },
        { id: 'sh-magnez', label: 'Dobry magnez z witaminą B6' },
        { id: 'sh-omega3', label: 'Kwasy Omega-3' }
      ]
    }
  ];

  const ADHD_STRATEGIES = [
    {
      id: 'strat-1',
      num: '🌿',
      title: 'Spokojna chata bez zapasów',
      tagline: 'Niech w domu czeka na Ciebie wyłącznie to, co służy ciszy',
      mechanism: 'Wieczorem zmęczona głowa nie lubi się zastanawiać ani pilnować. Gdy pod ręką stoi więcej niż potrzeba na dany wieczór, samo opieranie się temu zabiera mnóstwo energii.',
      action: 'Miej w domu duży, pyszny zapas wody, ziół i ulubionego chmielu 0,0%, a wszystko inne przynoszone niech będzie tylko na ten jeden spokojny wieczór.',
      amber: false
    },
    {
      id: 'strat-2',
      num: '🍃',
      title: 'Kwadrans pod paprocią przed obiadem',
      tagline: 'Najpierw ukoj przebodźcowane zmysły, zanim poszukasz ulgi gdzie indziej',
      mechanism: 'Po całym dniu gwaru, rozmów i ekranów wrażliwy umysł jest po prostu przepełniony hałasem. Bardzo łatwo pomylić to zwykłe zmęczenie bodźcami z wieczornym niepokojem.',
      action: 'Po powrocie czy zamknięciu pracy połóż się na 15 minut w półmroku. Wycisz telefon, zamknij oczy albo włącz szum lasu u Mori — dopiero potem pomyśl o reszcie wieczoru.',
      amber: false
    },
    {
      id: 'strat-3',
      num: '☀️',
      title: 'Kawa tylko w porannym słońcu',
      tagline: 'Po południu wybieramy napary, które nie budzą niepokoju',
      mechanism: 'Późna kawa lub mocna herbata potrafi cicho rozkołysać serce i myśli aż do wieczora, przez co później trudniej znaleźć naturalne wyciszenie.',
      action: 'Ostatnią kawę wypij przed południem. Gdy słońce minie środek nieba, sięgaj po wodę ze strumienia, rooibos albo ciepłą melisę.',
      amber: true
    },
    {
      id: 'strat-4',
      num: '✨',
      title: 'Miękkość zamiast perfekcjonizmu',
      tagline: 'Trudniejszy wieczór nie psuje ścieżki — rano mech znów jest świeży',
      mechanism: 'Wrażliwe głowy łatwo wpadają w pułapkę „wszystko albo nic”: jedno potknięcie potrafi wywołać niepotrzebny żal do samego siebie.',
      action: 'Na polanie Mori nigdy nie ma kar ani zaczynania od zera. Jeśli zdarzy się gęstszy wieczór, przytul siebie łagodnie, rano wypij szklankę wody i po prostu idź dalej swoim krokiem.',
      amber: false
    }
  ];

  /* ========================================================================
     2. NARZĘDZIA DAT, FORMATOWANIA I DELIKATNEGO DOTYKU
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

  function formatPebblesWord(num) {
    const rounded = Math.round(num * 10) / 10;
    if (!Number.isInteger(rounded)) return 'kamyka';
    const abs = Math.abs(rounded);
    if (abs === 1) return 'kamyk';
    const mod10 = abs % 10;
    const mod100 = abs % 100;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
      return 'kamyki';
    }
    return 'kamyków';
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
      tension: 20,
      note: ''
    };
  }

  function createDefaultState() {
    const today = getLocalDateKey();
    return {
      version: 1,
      program: {
        mode: 'auto',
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
        bondCount: 0,
        messages: []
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
          ...(parsed.companion || {}),
          messages: Array.isArray(parsed.companion?.messages) ? parsed.companion.messages : []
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
    } catch {}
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
     4. DELIKATNE WIBRACJE I SZEPTY POWIADOMIEŃ
     ======================================================================== */

  function triggerHaptic(pattern = 20) {
    if (!state.settings.haptics) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch {}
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
      }, 280);
    }, 2900);
  }

  /* ========================================================================
     5. NAWIGACJA ŚCIEŻEK POLANY (4 ZAKŁADKI)
     ======================================================================== */

  let currentView = 'dzis';

  function switchView(viewName) {
    const validViews = ['dzis', 'sos', 'jedzenie', 'strategie'];
    const target = validViews.includes(viewName) ? viewName : 'dzis';

    closeSettingsModal();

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
     6. WIDOK 1: POLANA – KAMYKI WIECZORU, ŚWIETLIKI I SPOKÓJ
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
      strong.textContent = `${stage.stageDays} (${stage.badge}) — ${stage.headline}`;
      const span = document.createElement('span');
      span.textContent = stage.description;
      li.appendChild(strong);
      li.appendChild(span);
      listEl.appendChild(li);
    });
  }

  function undoSingleAlcoholPebble() {
    const todayLog = getTodayLog();
    if (!todayLog.entries || todayLog.entries.length === 0) return;
    for (let i = todayLog.entries.length - 1; i >= 0; i--) {
      const entry = todayLog.entries[i];
      const def = INTAKE_TYPES[entry.type];
      if (def && def.category === 'alcohol') {
        todayLog.entries.splice(i, 1);
        todayLog.alcoholPortions = Math.max(
          0,
          Math.round((todayLog.alcoholPortions - entry.portions) * 10) / 10
        );
        todayLog.ethanolGrams = Math.max(0, Math.round(todayLog.ethanolGrams - entry.grams));
        triggerHaptic(14);
        saveState();
        renderTodayView();
        showToast('Podniesiono kamyk z powrotem z mchu.');
        return;
      }
    }
  }

  function renderPebblesGarden(used, max) {
    const garden = document.getElementById('pebbles-garden');
    const statusText = document.getElementById('pebbles-status-text');
    if (!garden || !statusText) return;

    garden.innerHTML = '';
    let softAmberTone = false;

    const makeInteractivePebble = (cls, titleText, actionType) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `moss-pebble ${cls}`;
      btn.title = titleText;
      btn.setAttribute('aria-label', titleText);
      btn.addEventListener('click', () => {
        if (actionType === 'add') {
          handleIntakeAdd('beer_half');
        } else {
          undoSingleAlcoholPebble();
        }
      });
      return btn;
    };

    if (max === 0) {
      if (used === 0) {
        const msg = document.createElement('div');
        msg.className = 'pebbles-free-glade';
        msg.textContent = '🌿 Wolna polana — dziś wieczór należy do wody, herbaty i chmielu 0,0%.';
        garden.appendChild(msg);
        statusText.textContent = 'Czysta rosa i lekkość';
      } else {
        softAmberTone = true;
        const extraCount = Math.min(6, Math.max(1, Math.ceil(used)));
        for (let i = 0; i < extraCount; i++) {
          garden.appendChild(
            makeInteractivePebble('moss-pebble--extra', 'Dotknij, by podnieść kamyk z mchu', 'remove')
          );
        }
        statusText.textContent = 'Trudniejszy wieczór • Sięgnij po wodę';
      }
      statusText.classList.toggle('is-soft-amber', softAmberTone);
      return;
    }

    const baseCount = Math.ceil(max);
    for (let i = 0; i < baseCount; i++) {
      const slotStart = i;
      const slotEnd = Math.min(max, i + 1);

      if (used <= slotStart) {
        garden.appendChild(
          makeInteractivePebble(
            'moss-pebble--calm',
            'Spokojny kamyk – dotknij, aby odłożyć 1 kamyk',
            'add'
          )
        );
      } else if (used >= slotEnd - 0.05) {
        garden.appendChild(
          makeInteractivePebble(
            'moss-pebble--settled',
            'Odłożony kamyk – dotknij, aby cofnąć',
            'remove'
          )
        );
      } else {
        garden.appendChild(
          makeInteractivePebble(
            'moss-pebble--half',
            'Częściowo odłożony kamyk – dotknij, aby cofnąć',
            'remove'
          )
        );
      }
    }

    if (used > max + 0.05) {
      softAmberTone = true;
      const extra = Math.min(4, Math.ceil(used - max));
      for (let e = 0; e < extra; e++) {
        garden.appendChild(
          makeInteractivePebble(
            'moss-pebble--extra',
            'Dodatkowy kamyk – dotknij, aby cofnąć',
            'remove'
          )
        );
      }
      statusText.textContent = 'Gęstszy wieczór • Otul się teraz wodą';
    } else if (used === 0) {
      statusText.textContent = `Spokojna przestrzeń (${formatNumPL(max)} ${formatPebblesWord(max)})`;
    } else {
      const left = Math.max(0, Math.round((max - used) * 10) / 10);
      if (left === 0) {
        softAmberTone = true;
        statusText.textContent = 'Kamyki na dziś ułożone • Czas na wodę';
      } else {
        softAmberTone = used / max >= 0.82;
        statusText.textContent = `W zapasie spokoju: ${formatNumPL(left)} ${formatPebblesWord(left)}`;
      }
    }

    statusText.classList.toggle('is-soft-amber', softAmberTone);
  }

  function renderTodayView() {
    renderHeaderDate();
    const day = getActiveProgramDay();
    const stage = getProtocolForDay(day);
    const todayLog = getTodayLog();

    // 1. Etap wędrówki (delikatny, schowany w rozwijanej sekcji na dole karty)
    document.getElementById('limit-stage-badge').textContent = stage.badge;
    document.getElementById('journey-summary-label').textContent =
      `Dzień ${day} na polanie (${stage.badge}) • Opis ścieżki`;

    const dayLabel = document.getElementById('day-number-label');
    const modeCaption = document.getElementById('day-mode-caption');
    const prevBtn = document.getElementById('btn-day-prev');
    const nextBtn = document.getElementById('btn-day-next');
    const startInput = document.getElementById('input-start-date');
    const syncBtn = document.getElementById('btn-sync-auto-day');

    dayLabel.textContent = day <= 21 ? `Dzień ${day} z 21` : `Dzień ${day} • Wolna polana`;
    modeCaption.textContent =
      state.program.mode === 'auto'
        ? 'Płynie spokojnie z kalendarzem'
        : 'Wybrany własnoręcznie';

    prevBtn.disabled = day <= 1;
    nextBtn.disabled = state.program.mode === 'manual' && day >= 21;
    startInput.value = state.program.startDate;
    syncBtn.hidden = state.program.mode === 'auto';

    document.getElementById('limit-headline').textContent = stage.headline;
    document.getElementById('limit-description').textContent = stage.description;

    renderProtocolFullList(stage.id);

    // 2. Ogród Kamyków i łagodne słowo przewodnie
    const used = Math.round(todayLog.alcoholPortions * 10) / 10;
    const max = stage.maxPortions;
    renderPebblesGarden(used, max);

    const guidanceEl = document.getElementById('intake-guidance');
    if (used > max + 0.05) {
      guidanceEl.textContent =
        'Dziś wieczór był cięższy — nic się nie stało i nic nie przekreśliłeś. Napij się teraz powoli czystej wody, a jutro mech na polanie znów będzie świeży.';
      guidanceEl.classList.add('is-amber');
    } else if (max > 0 && used / max >= 0.82) {
      guidanceEl.textContent =
        'Większość dzisiejszych kamyków już cicho odpoczywa. Dobry moment, by przejść teraz na chłodną wodę ze strumienia lub chmiel 0,0%.';
      guidanceEl.classList.add('is-amber');
    } else {
      guidanceEl.textContent = stage.guidance;
      guidanceEl.classList.remove('is-amber');
    }

    // Wizualne naczynia strumienia: rosnący poziom wody w dzbanku i szyszki chmielu 0,0%
    const wCount = todayLog.waterCount || 0;
    const zCount = todayLog.zeroBeerCount || 0;
    const wWord = wCount === 1 ? 'szklanka' : wCount >= 2 && wCount <= 4 ? 'szklanki' : 'szklanek';
    const zWord = zCount === 1 ? 'złota szyszka' : zCount >= 2 && zCount <= 4 ? 'złote szyszki' : 'złotych szyszek';
    document.getElementById('water-btn-count').textContent = `${wCount} ${wWord}`;
    document.getElementById('zero-btn-count').textContent = `${zCount} ${zWord}`;

    const pitcherRect = document.getElementById('pitcher-water-rect');
    if (pitcherRect) {
      const fillRatio = Math.min(1, wCount / 7);
      const yPos = Math.round(54 - fillRatio * 35);
      pitcherRect.setAttribute('y', String(yPos));
    }

    // Ciche ślady dzisiejszego dnia
    const entries = todayLog.entries || [];
    document.getElementById('today-entries-count').textContent = String(entries.length);
    document.getElementById('btn-undo-intake').disabled = entries.length === 0;

    const entriesList = document.getElementById('today-entries-list');
    entriesList.innerHTML = '';
    if (entries.length === 0) {
      const emptyLi = document.createElement('li');
      emptyLi.className = 'log-entry-item';
      emptyLi.textContent = 'Na mchu nie ma jeszcze dzisiejszych śladów.';
      entriesList.appendChild(emptyLi);
    } else {
      [...entries].reverse().forEach((entry) => {
        const li = document.createElement('li');
        li.className = 'log-entry-item';
        const nameSpan = document.createElement('span');
        nameSpan.textContent = cleanLegacyEntryLabel(entry.label);
        const timeSpan = document.createElement('span');
        timeSpan.textContent = entry.time;
        li.appendChild(nameSpan);
        li.appendChild(timeSpan);
        entriesList.appendChild(li);
      });
    }

    // 3. Trzy Świetliki Dnia
    let doneCount = 0;
    document.querySelectorAll('.anchor-btn').forEach((btn) => {
      const key = btn.dataset.anchor;
      const isDone = Boolean(todayLog.anchors[key]);
      if (isDone) doneCount += 1;
      btn.classList.toggle('is-done', isDone);
      btn.setAttribute('aria-pressed', String(isDone));
    });
    document.getElementById('anchors-badge').textContent = `${doneCount} / 3`;

    // 4. Samopoczucie i szept na mchu
    document.querySelectorAll('.mood-chip').forEach((chip) => {
      const isSel = todayLog.mood === chip.dataset.mood;
      chip.classList.toggle('is-selected', isSel);
      chip.setAttribute('aria-pressed', String(isSel));
    });

    const noteArea = document.getElementById('mood-note-textarea');
    if (document.activeElement !== noteArea) {
      noteArea.value = todayLog.note || '';
    }

    // Wizualny suwak gęstości / napięcia na gałązce
    const tensionVal = typeof todayLog.tension === 'number' ? todayLog.tension : 20;
    const tensionSlider = document.getElementById('input-tension-slider');
    if (tensionSlider && document.activeElement !== tensionSlider) {
      tensionSlider.value = String(tensionVal);
    }
    updateTensionReadout(tensionVal);

    // 5. Synchronizacja z Mori i rozmową
    syncCompanionWithToday(day, stage, todayLog, doneCount);
    renderMoriChat();
  }

  function updateTensionReadout(val) {
    const readout = document.getElementById('tension-slider-readout');
    if (readout) {
      if (val < 22) readout.textContent = 'Lekko jak piórko';
      else if (val < 45) readout.textContent = 'Spokojny oddech';
      else if (val < 68) readout.textContent = 'Lekki szum w myślach';
      else if (val < 86) readout.textContent = 'Gęsto pod żebrami';
      else readout.textContent = 'Ciężka fala • Mori tuli światełko';
      readout.style.color = val >= 62 ? 'var(--amber-light)' : 'var(--sage-light)';
    }
    moriSanctuary?.setTensionLevel(val / 100);
  }

  // Zmiękcza ewentualne starsze wpisy w historii localStorage, by nie wracały techniczne słowa
  function cleanLegacyEntryLabel(rawLabel = '') {
    if (rawLabel.includes('50 ml') || rawLabel.includes('28%')) return '🍂 Małe szkło';
    if (rawLabel.includes('0,5 piwa')) return '🍃 Mały kufel';
    if (rawLabel.includes('1 piwo')) return '🌾 Pełny kufel';
    if (rawLabel.includes('0,0%')) return '🌿 Chmiel bez mgły (0,0%)';
    if (rawLabel.toLowerCase().includes('woda')) return '💧 Łyk ze strumienia';
    return rawLabel;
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
      triggerHaptic(18);

      if (todayLog.alcoholPortions > stage.maxPortions + 0.05) {
        showToast('Odłożono kamyk. Otul się teraz szklanką chłodnej wody.', 'amber');
        updateCompanionWhisper('comfort');
      } else if (def.isSpirit && stage.noSpirits) {
        showToast('Odłożono kamyk. Jeśli możesz, wybierz dziś dalej lżejszy kufel lub wodę.', 'amber');
      } else {
        showToast('Cicho odłożono kamyk na mchu.');
      }
    } else if (def.category === 'water') {
      todayLog.waterCount += 1;
      triggerHaptic([18, 30, 24]);
      showToast('Rosa ze strumienia budzi mech — ciało Ci dziękuje.');
      moriSanctuary?.celebrate('water');
      updateCompanionWhisper('water');
    } else if (def.category === 'zero') {
      todayLog.zeroBeerCount += 1;
      triggerHaptic([22, 35, 30]);
      showToast('Chmiel bez mgły! Spokojny rytuał i lekka głowa.');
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

    triggerHaptic(14);
    saveState();
    renderTodayView();
    showToast('Cofnięto ostatni ślad na mchu.');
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
        showToast('Wszystkie 3 Świetliki Dnia krążą już wokół Mori!');
      } else {
        showToast('Rozbłysnął nowy świetlik na polanie.');
      }
    } else {
      triggerHaptic(12);
    }
  }

  /* ========================================================================
     7. WIDOK 2: OTULENIE (SOS) I ODDECH NA MCHU 4s–6s
     ======================================================================== */

  let currentSosStep = 1;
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
      btn.textContent = 'Wstrzymaj spokojną minutę';
    } else if (sos60Remaining === 0) {
      btn.textContent = 'Minuta ukończona • Brawo';
    } else if (sos60Remaining < 60) {
      btn.textContent = 'Wznów odliczanie';
    } else {
      btn.textContent = 'Włącz spokojną minutę (opcjonalnie)';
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

  const BREATH_TOTAL_MS = 120000;
  const INHALE_MS = 4000;
  const EXHALE_MS = 6000;
  const CYCLE_MS = INHALE_MS + EXHALE_MS;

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

    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(110, 231, 183, 0.14)';
    ctx.lineWidth = 10;
    ctx.stroke();

    const transitionAngle = -Math.PI / 2 + Math.PI * 2 * (INHALE_MS / CYCLE_MS);
    const tx = cx + Math.cos(transitionAngle) * radius;
    const ty = cy + Math.sin(transitionAngle) * radius;
    ctx.beginPath();
    ctx.arc(tx, ty, 6, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(110, 231, 183, 0.42)';
    ctx.fill();

    if (phase === 'idle') return;

    const startAngle = -Math.PI / 2;
    const endAngle = startAngle + Math.PI * 2 * cycleProgress;

    ctx.beginPath();
    ctx.arc(cx, cy, radius, startAngle, endAngle);
    ctx.strokeStyle = '#34D399';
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
      phaseLabel.textContent = 'Zaczynamy?';
      phaseSec.textContent = '4–6';
      cycleInfoEl.textContent = '12 miękkich oddechów';
      toggleBtn.textContent = 'Oddychajmy (2 min)';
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
      phaseLabel.textContent = 'Miękki wdech';
      phaseSec.textContent = `${secLeft} s`;
    } else {
      phase = 'exhale';
      const p = (cyclePos - INHALE_MS) / EXHALE_MS;
      const eased = 0.5 - 0.5 * Math.cos(Math.PI * p);
      scale = maxScale - (maxScale - minScale) * eased;
      const secLeft = Math.max(1, Math.ceil((CYCLE_MS - cyclePos) / 1000));
      phaseLabel.textContent = 'Długi wydech';
      phaseSec.textContent = `${secLeft} s`;
    }

    if (breathRunning && lastBreathPhase && lastBreathPhase !== phase) {
      triggerHaptic(14);
    }
    lastBreathPhase = phase;

    orb.style.transform = `scale(${scale.toFixed(4)})`;
    drawBreathingCanvas(cyclePos / CYCLE_MS, phase);

    toggleBtn.textContent = breathRunning ? 'Chwila pauzy' : 'Wznów oddech';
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
      showToast('Dwanaście spokojnych oddechów za nami.');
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
      showToast('Zatrzymano wspólny oddech.');
    }
  }

  /* ========================================================================
     8. WIDOK 3: LEŚNA SPIŻARNIA I KOSZYK DO SKLEPU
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
        divider.textContent = '— albo —';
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
      why.textContent = `🌿 ${set.why}`;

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
    const cname = state.companion?.name || 'Mori';
    showToast(`${cname} podpowiada: ${chosen.name}`);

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
        title: 'Dopisane przez Ciebie',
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
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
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

    badge.textContent = `${totalChecked} / ${totalItems} w koszyku`;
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
    state.shopping.customItems = state.shopping.customItems.filter(
      (item) => !state.shopping.checked[item.id]
    );
    state.shopping.checked = {};
    saveState();
    renderShoppingList();
    triggerHaptic([18, 30, 18]);
    showToast('Koszyk odświeżony na kolejne zakupy.');
  }

  /* ========================================================================
     9. WIDOK 4: LEŚNE DROGOWSKAZY MORI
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
      mechBox.innerHTML = `<strong>Skąd bierze się to uczucie:</strong><span></span>`;
      mechBox.querySelector('span').textContent = strat.mechanism;

      const actBox = document.createElement('div');
      actBox.className = 'strategy-point';
      actBox.innerHTML = `<strong>Mały krok na dziś:</strong><span></span>`;
      actBox.querySelector('span').textContent = strat.action;

      body.appendChild(mechBox);
      body.appendChild(actBox);

      article.appendChild(trigger);
      article.appendChild(body);
      container.appendChild(article);
    });

    if (toggleAllBtn) {
      toggleAllBtn.textContent =
        openCount === ADHD_STRATEGIES.length ? 'Zwiń wszystkie karty' : 'Otwórz wszystkie karty';
    }
  }

  /* ========================================================================
     10. USTAWIENIA, KOPIA POLANY I CZYSTY MECH
     ======================================================================== */

  let confirmResetAllPending = false;

  function openSettingsModal() {
    confirmResetAllPending = false;
    const resetAllBtn = document.getElementById('btn-reset-all');
    if (resetAllBtn) {
      resetAllBtn.textContent = 'Zacznij całą wędrówkę od czystej polany';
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
    a.download = `polana-azyl-${getLocalDateKey()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    triggerHaptic(20);
    showToast('Zapisano kopię Twojej polany (.json).');
  }

  async function copyReadableSummary() {
    const day = getActiveProgramDay();
    const stage = getProtocolForDay(day);
    const todayLog = getTodayLog();
    const anchorsDone = Object.values(todayLog.anchors).filter(Boolean).length;
    const cname = state.companion?.name || 'Mori';

    const lines = [
      `Polana ${cname} • Azyl (${getLocalDateKey()})`,
      `Krok wędrówki: Dzień ${day} (${stage.badge})`,
      `Kamyki wieczoru: ${formatNumPL(todayLog.alcoholPortions)} / ${formatNumPL(stage.maxPortions)}`,
      `Łyki ze strumienia (woda): ${todayLog.waterCount} szkl.`,
      `Chmiel bez mgły (0,0%): ${todayLog.zeroBeerCount} szt.`,
      `Świetliki dnia: ${anchorsDone} / 3`,
      todayLog.mood ? `W środku dziś: ${todayLog.mood}` : '',
      todayLog.note ? `Szept na mchu: ${todayLog.note}` : ''
    ].filter(Boolean);

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      triggerHaptic(20);
      showToast('Skopiowano cichą notatkę z dzisiejszego dnia.');
    } catch {
      showToast('Nie udało się skopiować automatycznie – pobierz plik .json.', 'amber');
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
          showToast('Ten plik nie wygląda jak kopia polany.', 'amber');
          return;
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(incoming));
        state = loadState();
        renderAll();
        closeSettingsModal();
        triggerHaptic([20, 35, 25]);
        showToast('Przywrócono Twoją polanę z kopii.');
      } catch {
        showToast('Nie udało się otworzyć pliku .json.', 'amber');
      }
    };
    reader.readAsText(file);
  }

  /* ========================================================================
     11. AUTOMATYCZNY ŚWIT NOWEGO DNIA O PÓŁNOCY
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
      showToast('Polana Azylu zamieszkała na ekranie głównym.');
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
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }
  }

  /* ========================================================================
     12B. WIRTUALNY PRZYJACIEL „MORI” I WYCIĄGANIE NA PULPIT (Always-On-Top)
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
      overLimit: todayLog.alcoholPortions > stage.maxPortions + 0.05
    };
  }

  function syncCompanionWithToday(day, stage, todayLog, anchorsDone) {
    const name = state.companion?.name || 'Mori';
    const bond = state.companion?.bondCount || 0;

    const nameEl = document.getElementById('mori-card-name');
    if (nameEl) nameEl.textContent = name;

    const bondEl = document.getElementById('mori-bond-badge');
    if (bondEl) bondEl.textContent = `Czułość: ${bond}`;

    if (moriSanctuary) {
      moriSanctuary.setStateSnapshot({
        companionName: name,
        anchorsDone,
        anchorsMap: todayLog.anchors,
        waterCount: todayLog.waterCount || 0,
        zeroBeerCount: todayLog.zeroBeerCount || 0,
        mood: todayLog.mood || '',
        day,
        overLimit: todayLog.alcoholPortions > stage.maxPortions + 0.05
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
      const cap = breatheBtn.querySelector('.talisman-caption');
      if (cap) {
        cap.textContent = moriBreathingActive ? 'Oddychamy' : 'Oddech 4–6';
      }
    }

    if (!moriBreathingActive) {
      const whisperBtn = document.getElementById('mori-main-whisper');
      if (whisperBtn) whisperBtn.classList.remove('is-breathing');
      updateCompanionWhisper('ambient');
    }
  }

  /* --- Rozmowa i przelewanie żali tuż obok Moriego --- */
  let moriReplyTimer = null;
  let typingListenTimeout = null;

  function ensureDefaultChatGreeting() {
    if (!state.companion) {
      state.companion = { name: 'Mori', bondCount: 0, messages: [] };
    }
    if (!Array.isArray(state.companion.messages)) {
      state.companion.messages = [];
    }
    if (state.companion.messages.length === 0) {
      state.companion.messages.push({
        id: 'welcome-1',
        sender: 'mori',
        text: 'Siedzę tuż obok na omszałym kamieniu. Możesz przelać tu wszystko, co Ci leży na sercu — jedno krótkie westchnienie albo długą opowieść bez żadnej cenzury. Słucham Cię.',
        time: ''
      });
    }
  }

  function renderMoriChat() {
    const stream = document.getElementById('mori-chat-stream');
    if (!stream) return;

    ensureDefaultChatGreeting();
    const cname = state.companion?.name || 'Mori';

    stream.innerHTML = '';
    state.companion.messages.forEach((msg) => {
      const bubble = document.createElement('div');
      const isMori = msg.sender === 'mori';
      bubble.className = `chat-bubble ${isMori ? 'chat-bubble--mori' : 'chat-bubble--user'}`;

      const textNode = document.createElement('span');
      textNode.textContent = msg.text;
      bubble.appendChild(textNode);

      if (msg.time || isMori) {
        const meta = document.createElement('span');
        meta.className = 'chat-meta';
        meta.textContent = isMori
          ? `🌿 ${cname}${msg.time ? ' • ' + msg.time : ''}`
          : msg.time;
        bubble.appendChild(meta);
      }

      stream.appendChild(bubble);
    });

    stream.scrollTop = stream.scrollHeight;
  }

  function sendUserMessageToMori(rawText) {
    const text = String(rawText || '').trim();
    if (!text) return;

    ensureDefaultChatGreeting();
    const nowTime = new Date().toLocaleTimeString('pl-PL', {
      hour: '2-digit',
      minute: '2-digit'
    });

    state.companion.messages.push({
      id: `u-${Date.now()}`,
      sender: 'user',
      text,
      time: nowTime
    });
    if (state.companion.messages.length > 60) {
      state.companion.messages = state.companion.messages.slice(-60);
    }

    saveState();
    renderMoriChat();
    triggerHaptic(14);

    const typingEl = document.getElementById('mori-typing-indicator');
    if (typingEl) typingEl.hidden = false;
    moriSanctuary?.setListening(true);

    if (moriReplyTimer) clearTimeout(moriReplyTimer);

    const reply = window.AzylCompanion?.generateMoriReply
      ? window.AzylCompanion.generateMoriReply(text, {
          companionName: state.companion?.name || 'Mori',
          snapshot: buildCompanionSnapshot()
        })
      : {
          text: 'Słyszę każde Twoje słowo i siedzę tuż obok na mchu. Wyrzuć z siebie tyle, ile potrzebujesz.',
          reaction: 'comfort',
          delayMs: 900
        };

    moriReplyTimer = setTimeout(() => {
      if (typingEl) typingEl.hidden = true;
      moriSanctuary?.setListening(false);
      moriSanctuary?.reactToConversation(reply.reaction);

      state.companion.bondCount = (state.companion.bondCount || 0) + 1;
      state.companion.messages.push({
        id: `m-${Date.now()}`,
        sender: 'mori',
        text: reply.text,
        time: new Date().toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' })
      });
      if (state.companion.messages.length > 60) {
        state.companion.messages = state.companion.messages.slice(-60);
      }

      saveState();
      triggerHaptic([14, 28, 16]);
      renderTodayView();
    }, reply.delayMs);
  }

  function washAwayChatSorrows() {
    if (moriReplyTimer) clearTimeout(moriReplyTimer);
    const typingEl = document.getElementById('mori-typing-indicator');
    if (typingEl) typingEl.hidden = true;

    state.companion.messages = [
      {
        id: `wash-${Date.now()}`,
        sender: 'mori',
        text: 'Nurt leśnego strumienia uniósł ciężkie słowa daleko stąd. Mech znów jest cichy i lekki — jestem tu, gdybyś chciał powierzyć mi coś nowego.',
        time: new Date().toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' })
      }
    ];
    saveState();
    moriSanctuary?.washStreamSorrows();
    triggerHaptic([18, 32, 20]);
    renderMoriChat();
    showToast('Strumień uniósł ciężkie słowa w głąb lasu.');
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
      showToast('Otwarto małe okienko Mori.');
    }
  }

  async function popoutMoriToDesktop() {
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

      const cssHref = new URL('./styles-v5.css', window.location.href).href;
      const linkEl = pipWin.document.createElement('link');
      linkEl.rel = 'stylesheet';
      linkEl.href = cssHref;
      pipWin.document.head.appendChild(linkEl);

      const pipStyle = pipWin.document.createElement('style');
      pipStyle.textContent = `
        html, body {
          margin: 0; padding: 0; width: 100%; height: 100%;
          background: #08101D; color: #ECFDF5; overflow: hidden;
          display: flex; flex-direction: column;
        }
        .mori-live-dock { flex: 1; display: flex; flex-direction: column; height: 100%; }
        .mori-canvas-box { flex: 1; height: auto !important; min-height: 180px; }
        .pip-quick-bar {
          display: grid; grid-template-columns: 1.2fr 1fr 0.8fr; gap: 6px;
          padding: 8px 10px 10px; background: #0A1320;
          border-top: 1px solid rgba(110, 231, 183, 0.14);
        }
        .pip-qbtn {
          min-height: 40px; border-radius: 999px; border: 1px solid rgba(52, 211, 153, 0.34);
          background: rgba(19, 34, 51, 0.9); color: #ECFDF5; font-size: 0.78rem; font-weight: 600;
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
      pipWin.document.title = `${state.companion?.name || 'Mori'} • Polana Azylu`;

      const dock = document.getElementById('mori-live-dock');
      const placeholder = document.getElementById('mori-pip-placeholder');

      const quickBar = pipWin.document.createElement('div');
      quickBar.className = 'pip-quick-bar';
      quickBar.innerHTML = `
        <button type="button" id="pip-btn-breathe" class="pip-qbtn">Oddech 4–6 s</button>
        <button type="button" id="pip-btn-water" class="pip-qbtn">💧 Strumień</button>
        <button type="button" id="pip-btn-zen" class="pip-qbtn" title="Ukryj przyciski, zostaw samą polanę">Zen</button>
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
      showToast('Mori czuwa teraz na Twoim pulpicie.');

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
        whisperBtn.textContent = `${info.label}  •  Spoglądaj miękko na światło brzuszka`;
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
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        triggerHaptic(12);
        switchView(btn.dataset.nav);
      });
    });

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
      showToast('Zapisano dzień początku wędrówki.');
    });

    document.getElementById('btn-sync-auto-day').addEventListener('click', () => {
      state.program.mode = 'auto';
      saveState();
      triggerHaptic(15);
      renderTodayView();
      showToast('Ścieżka znów płynie zgodnie z kalendarzem.');
    });

    document.querySelectorAll('[data-intake]').forEach((btn) => {
      btn.addEventListener('click', () => {
        handleIntakeAdd(btn.dataset.intake);
      });
    });

    document.getElementById('btn-undo-intake').addEventListener('click', handleUndoLastIntake);

    document.querySelectorAll('.anchor-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        handleToggleAnchor(btn.dataset.anchor);
      });
    });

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
      const cap = e.currentTarget.querySelector('.talisman-caption');
      if (cap) cap.textContent = active ? 'Las szumi' : 'Szum lasu';
      triggerHaptic(15);
    });

    // Suwak gęstości na gałązce
    document.getElementById('input-tension-slider').addEventListener('input', (e) => {
      const val = Number(e.target.value) || 0;
      const todayLog = getTodayLog();
      todayLog.tension = val;
      updateTensionReadout(val);
      saveState();
    });

    // Kącik rozmowy i przelewania żali obok Moriego
    const chatForm = document.getElementById('mori-chat-form');
    const chatInput = document.getElementById('mori-chat-input');

    chatInput.addEventListener('input', () => {
      chatInput.style.height = 'auto';
      chatInput.style.height = `${Math.min(128, chatInput.scrollHeight)}px`;
      moriSanctuary?.setListening(chatInput.value.trim().length > 0);
      if (typingListenTimeout) clearTimeout(typingListenTimeout);
      typingListenTimeout = setTimeout(() => {
        moriSanctuary?.setListening(false);
      }, 2400);
    });

    chatInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        chatForm.requestSubmit();
      }
    });

    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = chatInput.value.trim();
      if (!val) return;
      chatInput.value = '';
      chatInput.style.height = 'auto';
      sendUserMessageToMori(val);
    });

    document.querySelectorAll('[data-chat-starter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sendUserMessageToMori(btn.dataset.chatStarter);
        chatInput.focus();
      });
    });

    document.getElementById('btn-wash-sorrows').addEventListener('click', washAwayChatSorrows);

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
        'Jak chcesz nazwać swojego Duszka Mchu i Światła?',
        state.companion.name || 'Mori'
      );
      if (next && next.trim()) {
        state.companion.name = next.trim().slice(0, 24);
        saveState();
        renderTodayView();
        showToast(`Twój leśny przyjaciel to teraz: ${state.companion.name}`);
      }
    });

    const reloadFromExternalWidget = () => {
      state = loadState();
      renderAll();
    };
    window.addEventListener('storage', reloadFromExternalWidget);
    syncChannel?.addEventListener('message', reloadFromExternalWidget);

    let noteSaveTimer = null;
    document.getElementById('mood-note-textarea').addEventListener('input', (e) => {
      const indicator = document.getElementById('mood-save-indicator');
      if (indicator) indicator.textContent = 'Zapisuję cicho...';
      if (noteSaveTimer) clearTimeout(noteSaveTimer);
      noteSaveTimer = setTimeout(() => {
        const todayLog = getTodayLog();
        todayLog.note = e.target.value;
        saveState();
        if (indicator) indicator.textContent = 'Zapisane na mchu ✓';
      }, 280);
    });

    document.querySelectorAll('[data-sos-goto]').forEach((btn) => {
      btn.addEventListener('click', () => {
        triggerHaptic(14);
        setSosStep(Number(btn.dataset.sosGoto));
      });
    });

    document.getElementById('btn-sos-60s-toggle').addEventListener('click', toggleSos60sTimer);

    document.getElementById('btn-sos-step1-done').addEventListener('click', () => {
      const todayLog = getTodayLog();
      todayLog.waterCount += 1;
      todayLog.entries.push({
        type: 'water',
        label: '💧 Łyk ze strumienia (w czasie fali)',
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
      showToast(`Dodano do koszyka: ${val}`);
    });

    document.getElementById('btn-clear-checked-shop').addEventListener('click', handleClearCheckedShopping);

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
      showToast('Dzisiejszy mech jest znów czysty i świeży.');
    });

    document.getElementById('btn-reset-all').addEventListener('click', (e) => {
      if (!confirmResetAllPending) {
        confirmResetAllPending = true;
        e.currentTarget.textContent = 'Dotknij jeszcze raz, by zacząć od czystej polany';
        triggerHaptic(25);
        return;
      }
      localStorage.removeItem(STORAGE_KEY);
      state = createDefaultState();
      saveState();
      confirmResetAllPending = false;
      renderAll();
      closeSettingsModal();
      showToast('Polana została cicho odświeżona od początku.');
    });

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
