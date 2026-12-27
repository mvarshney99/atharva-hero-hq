/* ==========================================================================
   ATHARVA'S HERO HQ (Iteration 2)
   - Zero-Cheat Voice + Picture-Lock Verification (English, Chinese, Hindi)
   - 4th Subject: Hindi Hero (52 Conversational Words & Phrases)
   - 8 Mystery Boss Finishers + 4 Rotating Villains
   ========================================================================== */

(() => {
  const DATA = window.HERO_DATA;
  const SYNC = window.HeroSync;

  const LS = {
    CONFIG: 'atharva_hq_config_v1',
    PHOTO: 'atharva_hq_avatar_photo_v1',
    ENG_CUSTOM: 'atharva_hq_eng_custom_v1',
    CHN_CUSTOM: 'atharva_hq_chn_custom_v1',
    HIN_CUSTOM: 'atharva_hq_hin_custom_v2',
    SCORES: 'atharva_hq_scores_v1'
  };

  /* -------------------- STATE -------------------- */
  let state = {
    config: loadJSON(LS.CONFIG, { ...DATA.DEFAULT_CONFIG }),
    customEnglish: loadJSON(LS.ENG_CUSTOM, []),
    customChinese: loadJSON(LS.CHN_CUSTOM, []),
    customHindi: loadJSON(LS.HIN_CUSTOM, []),
    scores: loadJSON(LS.SCORES, []),
    mission: null,
    lastFinisherId: null,
    activeFinisher: null,
    finisherTimers: [],
    finisherRAFs: [],
    pinBuffer: '',
    activeParentTab: 'profile'
  };

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return Array.isArray(fallback) ? (Array.isArray(parsed) ? parsed : fallback) : { ...fallback, ...parsed };
    } catch {
      return fallback;
    }
  }

  function saveState() {
    localStorage.setItem(LS.CONFIG, JSON.stringify(state.config));
    localStorage.setItem(LS.ENG_CUSTOM, JSON.stringify(state.customEnglish));
    localStorage.setItem(LS.CHN_CUSTOM, JSON.stringify(state.customChinese));
    localStorage.setItem(LS.HIN_CUSTOM, JSON.stringify(state.customHindi));
    localStorage.setItem(LS.SCORES, JSON.stringify(state.scores.slice(0, 100)));
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* -------------------- WEB AUDIO SYNTH (ZERO MP3S, OFFLINE) -------------------- */
  const HeroSound = (() => {
    let ctx = null;
    function getCtx() {
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) ctx = new AudioCtx();
      }
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }

    function tone(freq, duration, type = 'triangle', vol = 0.14, delay = 0) {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime + delay;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(vol, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    return {
      unlock() { getCtx(); },
      tap() { tone(520, 0.06, 'sine', 0.09); },
      spin() { tone(360 + Math.random() * 280, 0.05, 'square', 0.07); },
      correct() {
        tone(523.25, 0.11, 'triangle', 0.16, 0);
        tone(659.25, 0.11, 'triangle', 0.16, 0.09);
        tone(783.99, 0.18, 'triangle', 0.18, 0.18);
      },
      gentleRetry() {
        tone(280, 0.14, 'sine', 0.12, 0);
        tone(235, 0.16, 'sine', 0.10, 0.11);
      },
      kick() {
        tone(150, 0.16, 'sawtooth', 0.22, 0);
        tone(90, 0.22, 'square', 0.22, 0.06);
        tone(680, 0.09, 'triangle', 0.15, 0.04);
      },
      slash() {
        tone(920, 0.08, 'sawtooth', 0.16, 0);
        tone(420, 0.12, 'sawtooth', 0.14, 0.05);
      },
      freeze() {
        tone(1200, 0.12, 'sine', 0.15, 0);
        tone(1560, 0.18, 'triangle', 0.14, 0.08);
      },
      victory() {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((n, i) => tone(n, 0.22, 'triangle', 0.18, i * 0.12));
        tone(1046.5, 0.45, 'square', 0.10, 0.48);
      }
    };
  })();

  /* -------------------- IOS SPEECH SYNTHESIS (EN / ZH / HI) -------------------- */
  const HeroSpeech = (() => {
    let voices = [];
    function refreshVoices() {
      if ('speechSynthesis' in window) {
        voices = window.speechSynthesis.getVoices() || [];
      }
    }
    refreshVoices();
    if ('speechSynthesis' in window && window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = refreshVoices;
    }

    function pickVoice(langPrefix) {
      refreshVoices();
      const lower = langPrefix.toLowerCase();
      return (
        voices.find((v) => v.lang.toLowerCase() === lower) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(lower.split('-')[0])) ||
        null
      );
    }

    function speak(text, lang = 'en-US', rate = 0.9) {
      if (!('speechSynthesis' in window) || !text) return;
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(String(text));
        u.lang = lang;
        u.rate = rate;
        u.pitch = 1.04;
        const v = pickVoice(lang);
        if (v) u.voice = v;
        window.speechSynthesis.speak(u);
      } catch {
        // Ignore if unavailable
      }
    }

    function stop() {
      if ('speechSynthesis' in window) {
        try { window.speechSynthesis.cancel(); } catch {}
      }
    }

    return { speak, stop };
  })();

  /* -------------------- KID-FRIENDLY VOICE RECOGNITION + FUZZY MATCHER -------------------- */
  const HeroVoice = (() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
    let activeRec = null;

    function isSupported() {
      return Boolean(SR) && navigator.onLine;
    }

    function stop() {
      if (activeRec) {
        try { activeRec.abort(); } catch {}
        activeRec = null;
      }
    }

    function normalize(str) {
      return String(str || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9\u4e00-\u9fff\u0900-\u097f\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    }

    function levenshtein(a, b) {
      if (a === b) return 0;
      if (!a.length) return b.length;
      if (!b.length) return a.length;
      const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
      for (let j = 0; j <= b.length; j++) dp[0][j] = j;
      for (let i = 1; i <= a.length; i++) {
        for (let j = 1; j <= b.length; j++) {
          const cost = a[i - 1] === b[j - 1] ? 0 : 1;
          dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
        }
      }
      return dp[a.length][b.length];
    }

    function expandTargets(rawList) {
      const out = new Set();
      rawList.forEach((raw) => {
        if (!raw) return;
        // Split slash/parenthesis variants like "Dad / Papa" or "Grandpa (Dad side)"
        const strippedParens = String(raw).replace(/\([^)]*\)/g, ' ');
        strippedParens.split(/[/,]/).forEach((part) => {
          const n = normalize(part);
          if (n) out.add(n);
        });
        const full = normalize(raw);
        if (full) out.add(full);
      });
      return Array.from(out);
    }

    function matchesTargets(transcripts, rawTargets) {
      const targets = expandTargets(rawTargets);
      const heardList = transcripts.map(normalize).filter(Boolean);
      if (!heardList.length || !targets.length) return false;

      for (const heard of heardList) {
        const heardWords = heard.split(' ').filter(Boolean);
        for (const target of targets) {
          if (!target) continue;
          // 1. Exact or substring match
          if (heard === target || heard.includes(target)) return true;
          if (target.length >= 3 && target.includes(heard) && heard.length >= target.length * 0.75) return true;

          // 2. Multi-word phrase keyword overlap (e.g. "The red bot can run" or "I want to drink water")
          const targetWords = target.split(' ').filter((w) => w.length > 1);
          if (targetWords.length >= 2) {
            let hits = 0;
            targetWords.forEach((tw) => {
              if (heardWords.some((hw) => hw === tw || (tw.length >= 4 && levenshtein(hw, tw) <= 1))) {
                hits++;
              }
            });
            if (hits / targetWords.length >= 0.55) return true;
          }

          // 3. Single-word fuzzy phonetic tolerance for 5-year-olds
          const maxDist = target.length <= 3 ? 1 : (target.length <= 6 ? 1 : 2);
          if (target.length >= 3 && levenshtein(heard, target) <= maxDist) return true;
          for (const hw of heardWords) {
            if (target.length >= 3 && levenshtein(hw, target) <= maxDist) return true;
          }
        }
      }
      return false;
    }

    function listen(lang, { onResult, onError, onEnd }) {
      stop();
      HeroSpeech.stop();
      if (!SR) {
        if (onError) onError('unsupported');
        if (onEnd) onEnd();
        return;
      }
      if (!navigator.onLine) {
        if (onError) onError('offline');
        if (onEnd) onEnd();
        return;
      }
      try {
        const rec = new SR();
        activeRec = rec;
        rec.lang = lang || 'en-US';
        rec.interimResults = false;
        rec.maxAlternatives = 5;
        rec.continuous = false;

        let gotResult = false;
        const safetyTimer = setTimeout(() => {
          if (activeRec === rec) {
            try { rec.stop(); } catch {}
          }
        }, 5500);

        rec.onresult = (ev) => {
          gotResult = true;
          clearTimeout(safetyTimer);
          const alts = [];
          const res = ev.results && ev.results[0];
          if (res) {
            for (let i = 0; i < res.length; i++) {
              if (res[i] && res[i].transcript) alts.push(res[i].transcript);
            }
          }
          if (onResult) onResult(alts);
        };

        rec.onerror = (ev) => {
          clearTimeout(safetyTimer);
          if (onError) onError(ev.error || 'error');
        };

        rec.onend = () => {
          clearTimeout(safetyTimer);
          if (activeRec === rec) activeRec = null;
          if (!gotResult && onError) onError('no-speech');
          if (onEnd) onEnd();
        };

        rec.start();
      } catch {
        activeRec = null;
        if (onError) onError('start-failed');
        if (onEnd) onEnd();
      }
    }

    return { isSupported, listen, stop, matchesTargets };
  })();

  /* -------------------- UI HELPERS -------------------- */
  const $ = (id) => document.getElementById(id);

  let toastTimer = null;
  function showToast(msg, ms = 2400) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.add('hidden'), ms);
  }

  function getSelectedHero() {
    return DATA.HEROES.find((h) => h.id === state.config.selectedHeroId) || DATA.HEROES[0];
  }

  function isHeroUnlocked(hero) {
    return Boolean(
      state.config.unlockAllHeroes ||
      Number(state.config.totalEnergon || 0) >= hero.unlockCost
    );
  }

  function renderCharacterHTML(charObj) {
    return `
      <div class="char-frame">
        ${charObj.svg}
        <img class="char-custom-img"
             src="images/${escapeHtml(charObj.imageFile)}"
             alt="${escapeHtml(charObj.name)}"
             onload="this.parentElement.classList.add('has-photo')"
             onerror="this.remove()" />
      </div>
    `;
  }

  function getAllEnglishWords() { return [...state.customEnglish, ...DATA.DEFAULT_ENGLISH_WORDS]; }
  function getAllChineseWords() { return [...state.customChinese, ...DATA.DEFAULT_CHINESE_WORDS]; }
  function getAllHindiWords()   { return [...state.customHindi, ...DATA.DEFAULT_HINDI_WORDS]; }

  function pickFreshFromPool(pool, usedSet) {
    let available = pool.filter((item) => !usedSet.has(item.id));
    if (available.length === 0) {
      usedSet.clear();
      available = pool;
    }
    const chosen = available[Math.floor(Math.random() * available.length)];
    usedSet.add(chosen.id);
    return chosen;
  }

  function buildProofOptions(pool, target) {
    const distractors = pool
      .filter((x) => x.id !== target.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 2);
    return [target, ...distractors].sort(() => Math.random() - 0.5);
  }

  /* -------------------- RENDER HEADER & HOME HQ -------------------- */
  function renderHeader() {
    const name = state.config.childName || 'Atharva';
    $('headerChildName').textContent = name;
    $('statEnergon').textContent = Number(state.config.totalEnergon || 0);
    $('statDefeats').textContent = Number(state.config.megatronDefeats || 0);

    const photo = localStorage.getItem(LS.PHOTO);
    const av = $('headerAvatar');
    if (photo) {
      av.innerHTML = `<img src="${photo}" alt="${escapeHtml(name)}" />`;
    } else {
      av.innerHTML = `<span class="avatar-placeholder">${escapeHtml(name.charAt(0).toUpperCase() || 'A')}</span>`;
    }
  }

  function renderHome() {
    renderHeader();
    const hero = getSelectedHero();
    $('activeHeroLabel').textContent = `${hero.name} Ready`;

    const strip = $('heroSquadStrip');
    strip.innerHTML = DATA.HEROES.map((h) => {
      const unlocked = isHeroUnlocked(h);
      const selected = h.id === hero.id;
      return `
        <div class="hero-chip ${selected ? 'selected' : ''} ${unlocked ? '' : 'locked'}"
             data-hero-id="${h.id}" role="button" tabindex="0">
          ${selected ? '<span class="hero-chip-active-dot"></span>' : ''}
          <div class="hero-chip-art">${renderCharacterHTML(h)}</div>
          <div class="hero-chip-name">${escapeHtml(h.shortName)}</div>
          <div class="hero-chip-cost">
            ${unlocked ? (selected ? '⚡ Active' : '✅ Ready') : `🔒 ${h.unlockCost} 🧊`}
          </div>
        </div>
      `;
    }).join('');

    strip.querySelectorAll('.hero-chip').forEach((el) => {
      el.addEventListener('click', () => {
        HeroSound.unlock();
        const target = DATA.HEROES.find((x) => x.id === el.dataset.heroId);
        if (!target) return;
        if (!isHeroUnlocked(target)) {
          HeroSound.gentleRetry();
          const need = target.unlockCost - Number(state.config.totalEnergon || 0);
          showToast(`Earn ${need} more Energon 🧊 to unlock ${target.name}!`);
          return;
        }
        HeroSound.tap();
        state.config.selectedHeroId = target.id;
        saveState();
        renderHome();
        HeroSpeech.speak(`${target.name}, ready for action!`, 'en-US', 1.0);
      });
    });

    const cap = state.config.mathMaxCap || 50;
    const opLabel = state.config.mathOperation === 'add' ? 'Addition' :
                    state.config.mathOperation === 'sub' ? 'Subtraction' : 'Add & Subtract';
    $('homeMathSub').textContent = `Rank ${state.config.mathTier} • ${opLabel} up to ${cap}`;
  }

  /* -------------------- MISSION LIFECYCLE -------------------- */
  function startMission(subject, forcedMode = null) {
    HeroSound.unlock();
    HeroSound.tap();
    HeroVoice.stop();
    stopFinisherTimers();

    // Megatron appears ~50% of the time; Star-Seeker, Dr. Doom-Bot & Magneto-Bot rotate the rest!
    const villain = Math.random() < 0.50
      ? DATA.VILLAINS[0]
      : DATA.VILLAINS[1 + Math.floor(Math.random() * (DATA.VILLAINS.length - 1))];

    let mode = forcedMode;
    if (!mode) {
      if (subject === 'maths') mode = state.config.mathInputMode || 'keypad';
      if (subject === 'english') mode = 'speak';
      if (subject === 'chinese') mode = 'speak';
      if (subject === 'hindi') mode = 'listen';
    }

    state.mission = {
      subject,
      mode,
      villain,
      progress: 0,
      total: 5,
      firstTryCorrect: 0,
      hadMissOnCurrent: false,
      startedAt: Date.now(),
      currentItem: null,
      typedAnswer: '',
      showBlocks: false,
      voiceMisses: 0,
      showProofLock: false,
      listening: false,
      lastHeard: '',
      speakLangPref: subject === 'hindi' ? 'hi-IN' : 'en-US',
      proofOptions: [],
      usedIds: new Set()
    };

    $('homeView').classList.add('hidden');
    $('missionView').classList.remove('hidden');
    $('bossOverlay').classList.add('hidden');

    renderMissionHUD();
    nextMissionStep();
  }

  function exitMission() {
    HeroSound.tap();
    HeroSpeech.stop();
    HeroVoice.stop();
    stopFinisherTimers();
    state.mission = null;
    $('missionView').classList.add('hidden');
    $('bossOverlay').classList.add('hidden');
    $('bossOverlay').classList.remove('quake-shake');
    $('homeView').classList.remove('hidden');
    renderHome();
  }

  function renderMissionHUD() {
    const m = state.mission;
    if (!m) return;
    const hero = getSelectedHero();

    $('hudHeroSlot').innerHTML = renderCharacterHTML(hero);
    $('hudVillainSlot').innerHTML = renderCharacterHTML(m.villain);

    $('energonBar').querySelectorAll('.energon-cube').forEach((c, idx) => {
      c.classList.toggle('charged', idx < m.progress);
    });

    const sw = $('modeSwitcher');
    if (m.subject === 'english') {
      sw.classList.remove('hidden');
      sw.innerHTML = `
        <button class="mode-pill ${m.mode === 'speak' ? 'active' : ''}" data-mode="speak">🎤 Speak & Blast</button>
        <button class="mode-pill ${m.mode === 'quiz' ? 'active' : ''}" data-mode="quiz">🎯 Word Rescue</button>
      `;
    } else if (m.subject === 'chinese') {
      sw.classList.remove('hidden');
      sw.innerHTML = `
        <button class="mode-pill ${m.mode === 'speak' ? 'active' : ''}" data-mode="speak">🎤 Speak Meaning</button>
        <button class="mode-pill ${m.mode === 'quiz' ? 'active' : ''}" data-mode="quiz">🎯 Listen & Blast</button>
      `;
    } else if (m.subject === 'hindi') {
      sw.classList.remove('hidden');
      sw.innerHTML = `
        <button class="mode-pill ${m.mode === 'listen' ? 'active' : ''}" data-mode="listen">👂 Listen & Catch</button>
        <button class="mode-pill ${m.mode === 'speak' ? 'active' : ''}" data-mode="speak">🎤 Speak Hindi</button>
      `;
    } else {
      sw.classList.add('hidden');
      sw.innerHTML = '';
    }

    sw.querySelectorAll('.mode-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (m.mode === btn.dataset.mode) return;
        HeroSound.tap();
        HeroVoice.stop();
        m.mode = btn.dataset.mode;
        renderMissionHUD();
        nextMissionStep(true);
      });
    });
  }

  function setFeedback(text, type = '') {
    const el = $('feedbackBanner');
    el.textContent = text;
    el.className = 'feedback-banner ' + type;
  }

  function animateHeroStrike() {
    const h = $('hudHeroSlot');
    const v = $('hudVillainSlot');
    h.classList.remove('attacking');
    v.classList.remove('hit');
    void h.offsetWidth;
    h.classList.add('attacking');
    setTimeout(() => v.classList.add('hit'), 160);
  }

  function markStepSuccess(praiseText = null) {
    const m = state.mission;
    if (!m) return;
    HeroVoice.stop();
    HeroSound.correct();
    animateHeroStrike();
    if (!m.hadMissOnCurrent) m.firstTryCorrect++;
    m.progress++;

    const name = state.config.childName || 'Atharva';
    const praises = [
      `⚡ Awesome, ${name}! Energon Charged!`,
      `💥 Boom! Great job, Commander ${name}!`,
      `🚀 Super Hero Power!`,
      `⭐ Unstoppable, ${name}!`
    ];
    setFeedback(praiseText || praises[m.progress % praises.length], 'good');
    renderMissionHUD();

    setTimeout(() => {
      if (!state.mission) return;
      if (m.progress >= m.total) {
        launchMysteryBossFinisher();
      } else {
        nextMissionStep();
      }
    }, 900);
  }

  function markStepMiss(wobbleEl, customMsg = null) {
    const m = state.mission;
    if (!m) return;
    m.hadMissOnCurrent = true;
    HeroSound.gentleRetry();
    const name = state.config.childName || 'Atharva';
    const encouragements = [
      `🛡️ Try another shield, ${name}!`,
      `⚡ Almost! Give it one more try!`,
      `🤖 Optimus says: Try again, you got this!`
    ];
    setFeedback(customMsg || encouragements[Math.floor(Math.random() * encouragements.length)], 'retry');
    if (wobbleEl) {
      wobbleEl.classList.remove('wobble');
      void wobbleEl.offsetWidth;
      wobbleEl.classList.add('wobble');
    }
  }

  function nextMissionStep(advance = true) {
    const m = state.mission;
    if (!m) return;
    HeroVoice.stop();
    if (advance) {
      m.hadMissOnCurrent = false;
      m.typedAnswer = '';
      m.showBlocks = false;
      m.voiceMisses = 0;
      m.showProofLock = !HeroVoice.isSupported();
      m.listening = false;
      m.lastHeard = '';
      m.proofOptions = [];
    }
    setFeedback('');

    if (m.subject === 'maths') renderMathsStage();
    else if (m.subject === 'english') renderEnglishStage();
    else if (m.subject === 'chinese') renderChineseStage();
    else if (m.subject === 'hindi') renderHindiStage();
  }

  /* ==================== SUBJECT 1: MATHS BLASTER ==================== */
  function buildBlocksHTML(num) {
    const tens = Math.floor(num / 10);
    const ones = num % 10;
    let rods = '';
    for (let i = 0; i < tens; i++) rods += '<div class="ten-rod" title="10"></div>';
    let cubes = '';
    for (let i = 0; i < ones; i++) cubes += '<div class="one-cube" title="1"></div>';
    return `
      <div class="blocks-group">
        ${rods}
        ${ones > 0 ? `<div class="ones-col">${cubes}</div>` : ''}
      </div>
    `;
  }

  function renderMathsStage() {
    const m = state.mission;
    const q = DATA.generateMathQuestion(state.config);
    m.currentItem = q;
    m.typedAnswer = '';
    m.showBlocks = false;

    const inputMode = state.config.mathInputMode || 'keypad';
    const stage = $('stageContent');

    const updateScreen = () => {
      const blocksHTML = m.showBlocks ? `
        <div class="blocks-panel">
          ${buildBlocksHTML(q.a)}
          <div class="blocks-op">${q.op}</div>
          ${buildBlocksHTML(q.b)}
        </div>
      ` : '';

      const controlsHTML = inputMode === 'choices' ? `
        <div class="choice-grid">
          ${q.choices.map((val) => `<button class="big-choice-card" data-choice="${val}">${val}</button>`).join('')}
        </div>
      ` : `
        <div class="numpad-grid">
          ${[1,2,3,4,5,6,7,8,9].map((n) => `<button class="num-btn" data-num="${n}">${n}</button>`).join('')}
          <button class="num-btn del" data-action="del">⌫</button>
          <button class="num-btn" data-num="0">0</button>
          <button class="num-btn fire" data-action="fire">⚡ FIRE!</button>
        </div>
      `;

      stage.innerHTML = `
        <div class="${inputMode === 'choices' ? '' : 'math-layout'}">
          <div class="math-problem-box" id="mathProblemBox">
            <div class="math-equation" id="mathEqSpeak" title="Tap to hear">
              <span>${q.a}</span>
              <span style="color:var(--energon-bright);">${q.op}</span>
              <span>${q.b}</span>
              <span>=</span>
              <span class="math-answer-slot ${m.typedAnswer !== '' ? 'filled' : ''}" id="mathAnsSlot">
                ${m.typedAnswer !== '' ? escapeHtml(m.typedAnswer) : '?'}
              </span>
            </div>
            <div class="math-helper-row">
              <button class="helper-btn" id="speakMathBtn">🔊 Hear Problem</button>
              <button class="helper-btn" id="toggleBlocksBtn">
                ${m.showBlocks ? '🧊 Hide Blocks' : '🧊 Show Energon Blocks'}
              </button>
            </div>
            ${blocksHTML}
          </div>
          <div>${controlsHTML}</div>
        </div>
      `;

      const speakEq = () => HeroSpeech.speak(`${q.a} ${q.op === '+' ? 'plus' : 'minus'} ${q.b} equals?`, 'en-US', 0.9);
      $('speakMathBtn').addEventListener('click', speakEq);
      $('mathEqSpeak').addEventListener('click', speakEq);
      $('toggleBlocksBtn').addEventListener('click', () => {
        HeroSound.tap();
        m.showBlocks = !m.showBlocks;
        updateScreen();
      });

      if (inputMode === 'choices') {
        stage.querySelectorAll('[data-choice]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const val = Number(btn.dataset.choice);
            if (val === q.answer) {
              btn.classList.add('correct-flash');
              m.typedAnswer = String(val);
              $('mathAnsSlot').textContent = String(val);
              markStepSuccess(`⚡ ${q.a} ${q.op} ${q.b} = ${q.answer}!`);
            } else {
              markStepMiss(btn);
            }
          });
        });
      } else {
        stage.querySelectorAll('[data-num]').forEach((btn) => {
          btn.addEventListener('click', () => {
            HeroSound.tap();
            if (m.typedAnswer.length < 3) {
              m.typedAnswer += btn.dataset.num;
              const slot = $('mathAnsSlot');
              slot.textContent = m.typedAnswer;
              slot.classList.add('filled');
            }
          });
        });
        stage.querySelector('[data-action="del"]').addEventListener('click', () => {
          HeroSound.tap();
          m.typedAnswer = m.typedAnswer.slice(0, -1);
          const slot = $('mathAnsSlot');
          slot.textContent = m.typedAnswer || '?';
          slot.classList.toggle('filled', m.typedAnswer !== '');
        });
        stage.querySelector('[data-action="fire"]').addEventListener('click', () => {
          if (m.typedAnswer === '') return markStepMiss($('mathProblemBox'));
          if (Number(m.typedAnswer) === q.answer) {
            markStepSuccess(`⚡ ${q.a} ${q.op} ${q.b} = ${q.answer}!`);
          } else {
            m.typedAnswer = '';
            const slot = $('mathAnsSlot');
            slot.textContent = '?';
            slot.classList.remove('filled');
            markStepMiss($('mathProblemBox'));
          }
        });
      }
    };

    updateScreen();
  }

  /* ==================== SUBJECT 2: ENGLISH HERO (ZERO-CHEAT VOICE + PICTURE LOCK) ==================== */
  function pickEnglishPool() {
    const all = getAllEnglishWords();
    const tierFilter = String(state.config.englishTier || 'all');
    if (tierFilter === 'all') return all;
    const filtered = all.filter((w) => String(w.tier) === tierFilter);
    return filtered.length >= 3 ? filtered : all;
  }

  function renderEnglishStage() {
    const m = state.mission;
    const pool = pickEnglishPool();
    const item = pickFreshFromPool(pool, m.usedIds);
    m.currentItem = item;
    m.proofOptions = buildProofOptions(pool, item);
    const stage = $('stageContent');

    if (m.mode === 'speak') {
      const chunks = String(item.chunks || item.word).split('-').filter(Boolean);

      const paintSpeakCard = (solved = false) => {
        const micOk = HeroVoice.isSupported();
        const showProof = !solved && (m.showProofLock || !micOk);
        stage.innerHTML = `
          <div class="study-card-wrap">
            <div class="study-card" id="engSpeakCard">
              <div style="font-size:13px; font-weight:800; color:var(--energon-bright); text-transform:uppercase; letter-spacing:1px;">
                ${solved ? '🎉 Unlocked!' : 'Sound out the chunks, then SPEAK the word aloud!'}
              </div>
              <div class="big-emoji" style="transition:all 0.25s;">${solved ? escapeHtml(item.emoji || '⭐') : '🔒'}</div>

              <div class="phonics-row">
                ${chunks.map((c, idx) => `
                  <button class="phonics-chunk c${idx % 5}" data-chunk="${escapeHtml(c)}">${escapeHtml(c)}</button>
                `).join('')}
              </div>

              ${!solved ? `
                <div class="action-btn-row">
                  ${micOk ? `
                    <button class="mic-btn ${m.listening ? 'listening' : ''}" id="engMicBtn">
                      ${m.listening ? '🎙️ Listening...' : '🎤 Tap & Say Word'}
                    </button>
                  ` : ''}
                  ${!showProof ? `<button class="hero-btn secondary" id="engOpenLockBtn" style="font-size:15px; padding:13px 16px;">🔒 Picture Lock</button>` : ''}
                  ${state.config.parentApproveBtn ? `<button class="hero-btn success" id="engParentOkBtn" style="font-size:14px; padding:12px 14px;">✅ Parent OK</button>` : ''}
                </div>
                ${m.lastHeard ? `<div class="heard-pill">👂 Heard: "${escapeHtml(m.lastHeard)}"</div>` : ''}

                ${showProof ? `
                  <div class="proof-lock-box">
                    <div class="proof-lock-title">🔒 Prove you read "${escapeHtml(item.word)}" — Tap the matching picture!</div>
                    <div class="proof-lock-grid">
                      ${m.proofOptions.map((opt) => `
                        <button class="proof-choice-btn" data-proof-id="${escapeHtml(opt.id)}">
                          <span class="proof-emoji">${escapeHtml(opt.emoji || '⭐')}</span>
                        </button>
                      `).join('')}
                    </div>
                  </div>
                ` : ''}
              ` : `
                <div style="font-size:26px; font-weight:900; color:#4ade80;">"${escapeHtml(item.word)}" ✅</div>
              `}
            </div>
          </div>
        `;

        stage.querySelectorAll('.phonics-chunk').forEach((btn) => {
          btn.addEventListener('click', () => {
            HeroSound.tap();
            HeroSpeech.speak(btn.dataset.chunk, 'en-US', 0.78);
          });
        });

        const micBtn = $('engMicBtn');
        if (micBtn) {
          micBtn.addEventListener('click', () => {
            if (m.listening) {
              HeroVoice.stop();
              m.listening = false;
              paintSpeakCard(false);
              return;
            }
            HeroSound.tap();
            m.listening = true;
            m.lastHeard = '';
            paintSpeakCard(false);

            HeroVoice.listen('en-US', {
              onResult(alts) {
                m.listening = false;
                m.lastHeard = alts[0] || '';
                if (HeroVoice.matchesTargets(alts, [item.word])) {
                  paintSpeakCard(true);
                  HeroSpeech.speak(item.word, 'en-US', 0.92);
                  markStepSuccess(`🎤 Awesome reading: "${item.word}"!`);
                } else {
                  m.voiceMisses++;
                  if (m.voiceMisses >= 2) m.showProofLock = true;
                  paintSpeakCard(false);
                  markStepMiss(
                    $('engSpeakCard'),
                    m.voiceMisses >= 2
                      ? `🎤 Heard "${m.lastHeard}" — Try mic again OR unlock with the picture below!`
                      : `🎤 I heard "${m.lastHeard}". Say "${item.word}" loud and clear!`
                  );
                }
              },
              onError(err) {
                m.listening = false;
                if (err === 'not-allowed' || err === 'service-not-allowed' || err === 'unsupported' || err === 'offline') {
                  m.showProofLock = true;
                  paintSpeakCard(false);
                  setFeedback('🔒 Mic unavailable — tap the matching picture below to prove it!', 'retry');
                } else {
                  m.voiceMisses++;
                  if (m.voiceMisses >= 2) m.showProofLock = true;
                  paintSpeakCard(false);
                  setFeedback('🎤 Did not catch that — tap the mic and speak louder!', 'retry');
                }
              },
              onEnd() {
                if (m.listening) {
                  m.listening = false;
                  paintSpeakCard(false);
                }
              }
            });
          });
        }

        const openLock = $('engOpenLockBtn');
        if (openLock) {
          openLock.addEventListener('click', () => {
            HeroSound.tap();
            m.showProofLock = true;
            paintSpeakCard(false);
          });
        }

        const pOk = $('engParentOkBtn');
        if (pOk) {
          pOk.addEventListener('click', () => {
            paintSpeakCard(true);
            markStepSuccess(`✅ Great reading: "${item.word}"!`);
          });
        }

        stage.querySelectorAll('[data-proof-id]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (btn.dataset.proofId === item.id) {
              btn.classList.add('correct-flash');
              paintSpeakCard(true);
              HeroSpeech.speak(item.word, 'en-US', 0.92);
              markStepSuccess(`🔓 Unlocked "${item.word}"!`);
            } else {
              markStepMiss(btn);
            }
          });
        });
      };

      paintSpeakCard(false);
    } else {
      // Word Rescue Quiz
      const options = m.proofOptions;
      stage.innerHTML = `
        <div class="quiz-prompt-box">
          <div class="big-emoji">${escapeHtml(item.emoji || '⭐')}</div>
          <div class="action-btn-row" style="margin-top:4px;">
            <button class="hero-btn gold" id="engQuizSpeak">🔊 Tap to Hear Word</button>
          </div>
        </div>
        <div class="choice-grid">
          ${options.map((opt) => `
            <button class="big-choice-card" data-opt-id="${escapeHtml(opt.id)}">
              <span style="font-size:${opt.word.length > 10 ? '22px' : '36px'};">${escapeHtml(opt.word)}</span>
            </button>
          `).join('')}
        </div>
      `;

      const speakTarget = () => HeroSpeech.speak(item.word, 'en-US', 0.85);
      $('engQuizSpeak').addEventListener('click', speakTarget);
      setTimeout(speakTarget, 220);

      stage.querySelectorAll('[data-opt-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (btn.dataset.optId === item.id) {
            btn.classList.add('correct-flash');
            markStepSuccess(`⚡ You rescued "${item.word}"!`);
          } else {
            markStepMiss(btn);
          }
        });
      });
    }
  }

  /* ==================== SUBJECT 3: CHINESE DRAGON (ZERO-CHEAT VOICE + MEANING LOCK) ==================== */
  function pickChinesePool() {
    const all = getAllChineseWords();
    const cat = state.config.chineseCategory || 'all';
    if (cat === 'all') return all;
    const filtered = all.filter((w) => w.category === cat);
    return filtered.length >= 3 ? filtered : all;
  }

  function renderChineseStage() {
    const m = state.mission;
    const pool = pickChinesePool();
    const item = pickFreshFromPool(pool, m.usedIds);
    m.currentItem = item;
    m.proofOptions = buildProofOptions(pool, item);
    if (m.speakLangPref !== 'zh-CN' && m.speakLangPref !== 'en-US') m.speakLangPref = 'en-US';
    const stage = $('stageContent');

    if (m.mode === 'speak') {
      const paintCard = (solved = false) => {
        const micOk = HeroVoice.isSupported();
        const showProof = !solved && (m.showProofLock || !micOk);
        const isMandarinMic = m.speakLangPref === 'zh-CN';

        stage.innerHTML = `
          <div class="study-card-wrap">
            <div class="study-card" id="chnSpeakCard">
              <div style="font-size:13px; font-weight:800; color:#fda4af; text-transform:uppercase; letter-spacing:1px;">
                ${escapeHtml(item.category || 'K2 Chinese')} • ${solved ? '🎉 Unlocked!' : 'Listen & Speak the Meaning!'}
              </div>
              <div class="big-emoji">${solved ? escapeHtml(item.emoji || '🐉') : '🔒'}</div>
              <div class="hanzi-display">${escapeHtml(item.hanzi)}</div>

              ${solved ? `
                <div class="pinyin-text">${escapeHtml(item.pinyin)}</div>
                <div class="english-meaning">${escapeHtml(item.english)} ✅</div>
              ` : `
                <div class="action-btn-row" style="margin-top:6px;">
                  <button class="hero-btn primary" id="chnSayNormal" style="padding:10px 16px; font-size:15px;">🔊 Hear Chinese</button>
                  <button class="hero-btn gold" id="chnSaySlow" style="padding:10px 16px; font-size:15px;">🐢 Slow</button>
                </div>

                ${micOk ? `
                  <div class="lang-toggle-row">
                    <button class="mini-toggle-btn ${!isMandarinMic ? 'active' : ''}" data-mic-lang="en-US">🗣️ Answer in English</button>
                    <button class="mini-toggle-btn ${isMandarinMic ? 'active' : ''}" data-mic-lang="zh-CN">🇨🇳 Say in Mandarin</button>
                  </div>
                ` : ''}

                <div class="action-btn-row">
                  ${micOk ? `
                    <button class="mic-btn ${m.listening ? 'listening' : ''}" id="chnMicBtn">
                      ${m.listening ? '🎙️ Listening...' : (isMandarinMic ? '🎤 Say in Mandarin' : '🎤 Say English Meaning')}
                    </button>
                  ` : ''}
                  ${!showProof ? `<button class="hero-btn secondary" id="chnOpenLockBtn" style="font-size:15px; padding:13px 16px;">🔒 Meaning Lock</button>` : ''}
                  ${state.config.parentApproveBtn ? `<button class="hero-btn success" id="chnParentOkBtn" style="font-size:14px; padding:12px 14px;">✅ Parent OK</button>` : ''}
                </div>

                ${m.lastHeard ? `<div class="heard-pill">👂 Heard: "${escapeHtml(m.lastHeard)}"</div>` : ''}

                ${showProof ? `
                  <div class="proof-lock-box">
                    <div class="proof-lock-title">🔒 Tap what "${escapeHtml(item.hanzi)}" means!</div>
                    <div class="proof-lock-grid">
                      ${m.proofOptions.map((opt) => `
                        <button class="proof-choice-btn" data-proof-id="${escapeHtml(opt.id)}">
                          <span class="proof-emoji">${escapeHtml(opt.emoji || '🌟')}</span>
                          <span>${escapeHtml(opt.english)}</span>
                        </button>
                      `).join('')}
                    </div>
                  </div>
                ` : ''}
              `}
            </div>
          </div>
        `;

        const sn = $('chnSayNormal');
        const ss = $('chnSaySlow');
        if (sn) sn.addEventListener('click', () => HeroSpeech.speak(item.hanzi, 'zh-CN', 0.9));
        if (ss) ss.addEventListener('click', () => HeroSpeech.speak(item.hanzi, 'zh-CN', 0.62));

        stage.querySelectorAll('[data-mic-lang]').forEach((b) => {
          b.addEventListener('click', () => {
            HeroSound.tap();
            m.speakLangPref = b.dataset.micLang;
            paintCard(false);
          });
        });

        const micBtn = $('chnMicBtn');
        if (micBtn) {
          micBtn.addEventListener('click', () => {
            if (m.listening) {
              HeroVoice.stop();
              m.listening = false;
              paintCard(false);
              return;
            }
            HeroSound.tap();
            m.listening = true;
            m.lastHeard = '';
            paintCard(false);

            const targets = isMandarinMic ? [item.hanzi, item.pinyin] : [item.english];
            HeroVoice.listen(m.speakLangPref, {
              onResult(alts) {
                m.listening = false;
                m.lastHeard = alts[0] || '';
                if (HeroVoice.matchesTargets(alts, targets)) {
                  paintCard(true);
                  markStepSuccess(`🐉 太棒了! ${item.hanzi} = ${item.english}!`);
                } else {
                  m.voiceMisses++;
                  if (m.voiceMisses >= 2) m.showProofLock = true;
                  paintCard(false);
                  markStepMiss(
                    $('chnSpeakCard'),
                    m.voiceMisses >= 2
                      ? `🎤 Heard "${m.lastHeard}" — Try again OR tap the meaning below!`
                      : `🎤 I heard "${m.lastHeard}". Try saying it clearly!`
                  );
                }
              },
              onError(err) {
                m.listening = false;
                if (err === 'not-allowed' || err === 'service-not-allowed' || err === 'unsupported' || err === 'offline') {
                  m.showProofLock = true;
                  paintCard(false);
                  setFeedback('🔒 Mic unavailable — tap the matching meaning below!', 'retry');
                } else {
                  m.voiceMisses++;
                  if (m.voiceMisses >= 2) m.showProofLock = true;
                  paintCard(false);
                  setFeedback('🎤 Did not hear you — tap the mic and speak clearly!', 'retry');
                }
              },
              onEnd() {
                if (m.listening) {
                  m.listening = false;
                  paintCard(false);
                }
              }
            });
          });
        }

        const openLock = $('chnOpenLockBtn');
        if (openLock) {
          openLock.addEventListener('click', () => {
            HeroSound.tap();
            m.showProofLock = true;
            paintCard(false);
          });
        }

        const pOk = $('chnParentOkBtn');
        if (pOk) {
          pOk.addEventListener('click', () => {
            paintCard(true);
            markStepSuccess(`🐉 太棒了! ${item.hanzi} (${item.english})`);
          });
        }

        stage.querySelectorAll('[data-proof-id]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (btn.dataset.proofId === item.id) {
              btn.classList.add('correct-flash');
              paintCard(true);
              HeroSpeech.speak(item.hanzi, 'zh-CN', 0.9);
              markStepSuccess(`🐉 ${item.hanzi} (${item.pinyin}) = ${item.english}!`);
            } else {
              markStepMiss(btn);
            }
          });
        });
      };

      paintCard(false);
      setTimeout(() => HeroSpeech.speak(item.hanzi, 'zh-CN', 0.88), 240);
    } else {
      // Listen & Blast Quiz
      const showPic = Boolean(state.config.chineseShowPicture);
      const showPinyin = Boolean(state.config.chineseShowPinyinInQuiz);
      const options = m.proofOptions;

      stage.innerHTML = `
        <div class="quiz-prompt-box">
          <div style="font-size:18px; font-weight:900; color:#bae6fd; margin-bottom:10px;">
            🎧 Listen and tap the matching Chinese card!
          </div>
          <div class="action-btn-row" style="margin-top:0;">
            <button class="hero-btn primary" id="chnQNormal">🔊 Hear Word</button>
            <button class="hero-btn gold" id="chnQSlow">🐢 Hear Slowly</button>
          </div>
        </div>
        <div class="choice-grid">
          ${options.map((opt) => `
            <button class="big-choice-card" data-opt-id="${escapeHtml(opt.id)}">
              ${showPic ? `<span class="quiz-emoji-choice">${escapeHtml(opt.emoji || '🌟')}</span>` : ''}
              <span class="quiz-hanzi-choice">${escapeHtml(opt.hanzi)}</span>
              ${showPinyin ? `<span class="quiz-sub-choice">${escapeHtml(opt.pinyin)}</span>` : ''}
            </button>
          `).join('')}
        </div>
      `;

      const speakNormal = () => HeroSpeech.speak(item.hanzi, 'zh-CN', 0.9);
      const speakSlow = () => HeroSpeech.speak(item.hanzi, 'zh-CN', 0.62);
      $('chnQNormal').addEventListener('click', speakNormal);
      $('chnQSlow').addEventListener('click', speakSlow);
      setTimeout(speakNormal, 240);

      stage.querySelectorAll('[data-opt-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (btn.dataset.optId === item.id) {
            btn.classList.add('correct-flash');
            markStepSuccess(`🐉 ${item.hanzi} • ${item.pinyin} = ${item.english}!`);
          } else {
            markStepMiss(btn);
          }
        });
      });
    }
  }

  /* ==================== SUBJECT 4: HINDI HERO (BEGINNER SPOKEN HINDI) ==================== */
  function pickHindiPool() {
    const all = getAllHindiWords();
    const cat = state.config.hindiCategory || 'all';
    if (cat === 'all') return all;
    const filtered = all.filter((w) => w.category === cat);
    return filtered.length >= 3 ? filtered : all;
  }

  function renderHindiStage() {
    const m = state.mission;
    const pool = pickHindiPool();
    const item = pickFreshFromPool(pool, m.usedIds);
    m.currentItem = item;
    m.proofOptions = buildProofOptions(pool, item);
    if (m.speakLangPref !== 'hi-IN' && m.speakLangPref !== 'en-US') m.speakLangPref = 'hi-IN';
    const stage = $('stageContent');

    const speakHindiNormal = () => HeroSpeech.speak(item.devanagari || item.hinglish, 'hi-IN', 0.9);
    const speakHindiSlow = () => HeroSpeech.speak(item.devanagari || item.hinglish, 'hi-IN', 0.62);

    if (m.mode === 'listen') {
      // Listen & Catch: Pure Ear Training + Hinglish/Devanagari exposure -> Tap matching Picture + English
      const options = m.proofOptions;
      stage.innerHTML = `
        <div class="quiz-prompt-box">
          <div style="font-size:13px; font-weight:800; color:#fdba74; text-transform:uppercase; letter-spacing:1px;">
            ${escapeHtml(item.category || 'Hindi Hero')} • Listen & Catch!
          </div>
          <div class="hindi-hinglish">${escapeHtml(item.hinglish)}</div>
          <div class="hindi-devanagari">${escapeHtml(item.devanagari)}</div>
          <div class="action-btn-row" style="margin-top:4px;">
            <button class="hero-btn primary" id="hinHearNormal">🔊 Hear Hindi</button>
            <button class="hero-btn gold" id="hinHearSlow">🐢 Slow</button>
          </div>
        </div>
        <div class="choice-grid">
          ${options.map((opt) => `
            <button class="big-choice-card" data-opt-id="${escapeHtml(opt.id)}">
              <span class="quiz-emoji-choice">${escapeHtml(opt.emoji || '🦁')}</span>
              <span style="font-size:20px; color:#e2e8f0;">${escapeHtml(opt.english)}</span>
            </button>
          `).join('')}
        </div>
      `;

      $('hinHearNormal').addEventListener('click', speakHindiNormal);
      $('hinHearSlow').addEventListener('click', speakHindiSlow);
      setTimeout(speakHindiNormal, 240);

      stage.querySelectorAll('[data-opt-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (btn.dataset.optId === item.id) {
            btn.classList.add('correct-flash');
            markStepSuccess(`🦁 शाबाश! ${item.hinglish} = ${item.english}!`);
          } else {
            markStepMiss(btn);
          }
        });
      });
    } else {
      // Speak Hindi (Zero-Cheat Voice + Picture Lock)
      const paintCard = (solved = false) => {
        const micOk = HeroVoice.isSupported();
        const showProof = !solved && (m.showProofLock || !micOk);
        const isHindiMic = m.speakLangPref === 'hi-IN';

        stage.innerHTML = `
          <div class="study-card-wrap">
            <div class="study-card" id="hinSpeakCard">
              <div style="font-size:13px; font-weight:800; color:#fdba74; text-transform:uppercase; letter-spacing:1px;">
                ${escapeHtml(item.category || 'Hindi Hero')} • ${solved ? '🎉 Shabash!' : 'Listen & Say It Back!'}
              </div>
              <div class="big-emoji">${escapeHtml(item.emoji || '🦁')}</div>
              <div class="hindi-hinglish">${escapeHtml(item.hinglish)}</div>
              <div class="hindi-devanagari">${escapeHtml(item.devanagari)}</div>
              <div style="font-size:18px; font-weight:800; color:#bae6fd; margin-bottom:10px;">
                Means: <strong>${escapeHtml(item.english)}</strong>
              </div>

              ${!solved ? `
                <div class="action-btn-row" style="margin-top:6px;">
                  <button class="hero-btn primary" id="hinSayNormal" style="padding:10px 16px; font-size:15px;">🔊 Hear Hindi</button>
                  <button class="hero-btn gold" id="hinSaySlow" style="padding:10px 16px; font-size:15px;">🐢 Slow</button>
                </div>

                ${micOk ? `
                  <div class="lang-toggle-row">
                    <button class="mini-toggle-btn ${isHindiMic ? 'active' : ''}" data-mic-lang="hi-IN">🇮🇳 Say in Hindi</button>
                    <button class="mini-toggle-btn ${!isHindiMic ? 'active' : ''}" data-mic-lang="en-US">🗣️ Say English Meaning</button>
                  </div>
                ` : ''}

                <div class="action-btn-row">
                  ${micOk ? `
                    <button class="mic-btn ${m.listening ? 'listening' : ''}" id="hinMicBtn">
                      ${m.listening ? '🎙️ Listening...' : (isHindiMic ? `🎤 Say "${item.hinglish}"` : '🎤 Say English Meaning')}
                    </button>
                  ` : ''}
                  ${!showProof ? `<button class="hero-btn secondary" id="hinOpenLockBtn" style="font-size:15px; padding:13px 16px;">🔒 Meaning Lock</button>` : ''}
                  ${state.config.parentApproveBtn ? `<button class="hero-btn success" id="hinParentOkBtn" style="font-size:14px; padding:12px 14px;">✅ Parent OK</button>` : ''}
                </div>

                ${m.lastHeard ? `<div class="heard-pill">👂 Heard: "${escapeHtml(m.lastHeard)}"</div>` : ''}

                ${showProof ? `
                  <div class="proof-lock-box">
                    <div class="proof-lock-title">🔒 Tap the matching English meaning for "${escapeHtml(item.hinglish)}"!</div>
                    <div class="proof-lock-grid">
                      ${m.proofOptions.map((opt) => `
                        <button class="proof-choice-btn" data-proof-id="${escapeHtml(opt.id)}">
                          <span class="proof-emoji">${escapeHtml(opt.emoji || '🦁')}</span>
                          <span>${escapeHtml(opt.english)}</span>
                        </button>
                      `).join('')}
                    </div>
                  </div>
                ` : ''}
              ` : `
                <div style="font-size:24px; font-weight:900; color:#4ade80;">शाबाश! (Shabash!) ✅</div>
              `}
            </div>
          </div>
        `;

        const sn = $('hinSayNormal');
        const ss = $('hinSaySlow');
        if (sn) sn.addEventListener('click', speakHindiNormal);
        if (ss) ss.addEventListener('click', speakHindiSlow);

        stage.querySelectorAll('[data-mic-lang]').forEach((b) => {
          b.addEventListener('click', () => {
            HeroSound.tap();
            m.speakLangPref = b.dataset.micLang;
            paintCard(false);
          });
        });

        const micBtn = $('hinMicBtn');
        if (micBtn) {
          micBtn.addEventListener('click', () => {
            if (m.listening) {
              HeroVoice.stop();
              m.listening = false;
              paintCard(false);
              return;
            }
            HeroSound.tap();
            m.listening = true;
            m.lastHeard = '';
            paintCard(false);

            const targets = isHindiMic ? [item.devanagari, item.hinglish] : [item.english];
            HeroVoice.listen(m.speakLangPref, {
              onResult(alts) {
                m.listening = false;
                m.lastHeard = alts[0] || '';
                if (HeroVoice.matchesTargets(alts, targets)) {
                  paintCard(true);
                  markStepSuccess(`🦁 शाबाश! You said "${item.hinglish}"!`);
                } else {
                  m.voiceMisses++;
                  if (m.voiceMisses >= 2) m.showProofLock = true;
                  paintCard(false);
                  markStepMiss(
                    $('hinSpeakCard'),
                    m.voiceMisses >= 2
                      ? `🎤 Heard "${m.lastHeard}" — Try mic again OR tap the lock below!`
                      : `🎤 I heard "${m.lastHeard}". Listen once more and say "${item.hinglish}"!`
                  );
                }
              },
              onError(err) {
                m.listening = false;
                if (err === 'not-allowed' || err === 'service-not-allowed' || err === 'unsupported' || err === 'offline') {
                  m.showProofLock = true;
                  paintCard(false);
                  setFeedback('🔒 Mic unavailable — tap the matching meaning below!', 'retry');
                } else {
                  m.voiceMisses++;
                  if (m.voiceMisses >= 2) m.showProofLock = true;
                  paintCard(false);
                  setFeedback('🎤 Did not catch that — tap the mic and try again!', 'retry');
                }
              },
              onEnd() {
                if (m.listening) {
                  m.listening = false;
                  paintCard(false);
                }
              }
            });
          });
        }

        const openLock = $('hinOpenLockBtn');
        if (openLock) {
          openLock.addEventListener('click', () => {
            HeroSound.tap();
            m.showProofLock = true;
            paintCard(false);
          });
        }

        const pOk = $('hinParentOkBtn');
        if (pOk) {
          pOk.addEventListener('click', () => {
            paintCard(true);
            markStepSuccess(`🦁 शाबाश! ${item.hinglish} (${item.english})`);
          });
        }

        stage.querySelectorAll('[data-proof-id]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (btn.dataset.proofId === item.id) {
              btn.classList.add('correct-flash');
              paintCard(true);
              markStepSuccess(`🦁 ${item.hinglish} = ${item.english}!`);
            } else {
              markStepMiss(btn);
            }
          });
        });
      };

      paintCard(false);
      setTimeout(speakHindiNormal, 240);
    }
  }

  /* ==================== 8 MYSTERY BOSS FINISHERS ==================== */
  function stopFinisherTimers() {
    state.finisherTimers.forEach((t) => { clearTimeout(t); clearInterval(t); });
    state.finisherTimers = [];
    state.finisherRAFs.forEach((id) => cancelAnimationFrame(id));
    state.finisherRAFs = [];
    $('bossOverlay').classList.remove('quake-shake');
  }

  function addFinisherInterval(fn, ms) {
    const id = setInterval(fn, ms);
    state.finisherTimers.push(id);
    return id;
  }

  function addFinisherTimeout(fn, ms) {
    const id = setTimeout(fn, ms);
    state.finisherTimers.push(id);
    return id;
  }

  function launchMysteryBossFinisher() {
    const m = state.mission;
    if (!m) return;
    stopFinisherTimers();

    // Pick a finisher that is NEVER the same as last time
    const candidates = DATA.MYSTERY_FINISHERS.filter((f) => f.id !== state.lastFinisherId);
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    state.lastFinisherId = chosen.id;
    state.activeFinisher = chosen;

    $('bossOverlay').classList.remove('hidden');
    $('victoryActions').classList.add('hidden');
    $('finisherBadge').textContent = '🎲 SPINNING MYSTERY FINISHER...';
    $('bossTitle').textContent = '⚡ ENERGON FULL! ⚡';
    $('bossSubtitle').textContent = `Get ready to battle ${m.villain.name}!`;
    $('finisherStage').innerHTML = `<div style="font-size:84px; margin:24px 0;" id="rouletteIcon">🎲</div>`;

    // Fun 1.1s mystery roulette flash
    let ticks = 0;
    const spinId = addFinisherInterval(() => {
      ticks++;
      HeroSound.spin();
      const randF = DATA.MYSTERY_FINISHERS[ticks % DATA.MYSTERY_FINISHERS.length];
      const ri = $('rouletteIcon');
      if (ri) ri.textContent = randF.icon;
      $('finisherBadge').textContent = `🎲 ${randF.icon} ${randF.name.toUpperCase()}`;

      if (ticks >= 10) {
        clearInterval(spinId);
        $('finisherBadge').textContent = `${chosen.icon} ${chosen.name.toUpperCase()}`;
        $('bossTitle').textContent = `${chosen.icon} ${chosen.name}!`;
        $('bossSubtitle').textContent = chosen.hint;
        HeroSpeech.speak(`${chosen.name}! Defeat ${m.villain.name}!`, 'en-US', 1.0);
        startFinisherGame(chosen);
      }
    }, 105);
  }

  function renderStandardBossArena(hero, villain, hpPct = 100) {
    return `
      <div class="boss-arena">
        <div class="boss-fighter" id="bossHeroArt">${renderCharacterHTML(hero)}</div>
        <div style="font-size:34px; font-weight:900; color:#facc15;">VS</div>
        <div class="boss-villain-wrap" id="bossVillainWrap">
          <div class="comic-boom" id="comicBoom">POW!</div>
          <div class="boss-fighter" id="bossVillainArt">${renderCharacterHTML(villain)}</div>
          <div class="boss-hp-track">
            <div class="boss-hp-fill" id="bossHpFill" style="width:${hpPct}%"></div>
          </div>
        </div>
      </div>
    `;
  }

  function triggerBoomText(word) {
    const boom = $('comicBoom');
    if (!boom) return;
    boom.textContent = word;
    boom.classList.remove('pop');
    void boom.offsetWidth;
    boom.classList.add('pop');
  }

  function finishBossVictory() {
    const m = state.mission;
    if (!m || m._victoryLogged) return;
    m._victoryLogged = true;
    stopFinisherTimers();

    const hero = getSelectedHero();
    const wrap = $('bossVillainWrap');
    if (wrap) wrap.classList.add('defeated');

    HeroSound.victory();
    spawnConfetti();

    const bonus = m.firstTryCorrect === m.total ? 2 : 0;
    const earned = 5 + bonus;
    const durationSec = Math.max(1, Math.round((Date.now() - m.startedAt) / 1000));

    state.config.totalEnergon = Number(state.config.totalEnergon || 0) + earned;
    state.config.megatronDefeats = Number(state.config.megatronDefeats || 0) + 1;

    const scoreEntry = {
      timestamp: new Date().toISOString(),
      section: 'Learning',
      subject: m.subject.charAt(0).toUpperCase() + m.subject.slice(1),
      mode: m.mode,
      level: m.subject === 'maths'
        ? `Rank ${state.config.mathTier} (≤${state.config.mathMaxCap})`
        : (m.subject === 'english' ? `Tier ${state.config.englishTier}` :
          (m.subject === 'chinese' ? `Cat: ${state.config.chineseCategory}` : `Cat: ${state.config.hindiCategory}`)),
      correct: m.firstTryCorrect,
      total: m.total,
      energonEarned: earned,
      durationSec,
      heroUsed: hero.name,
      finisherUsed: state.activeFinisher ? state.activeFinisher.name : '',
      totalEnergon: state.config.totalEnergon,
      megatronDefeats: state.config.megatronDefeats
    };

    state.scores.unshift(scoreEntry);
    saveState();
    renderHeader();
    SYNC.enqueueOrSend('logScore', scoreEntry);

    const childName = state.config.childName || 'Atharva';
    $('bossTitle').textContent = `🏆 ${m.villain.name.toUpperCase()} DEFEATED!`;
    $('bossSubtitle').textContent = `Way to go, Commander ${childName}! +${earned} Energon 🧊${bonus ? ' (Perfect Streak Bonus!)' : ''}`;
    $('victoryActions').classList.remove('hidden');

    HeroSpeech.speak(`Victory! Way to go, ${childName}!`, 'en-US', 1.0);
  }

  function startFinisherGame(finisher) {
    const m = state.mission;
    const hero = getSelectedHero();
    const villain = m.villain;
    const stage = $('finisherStage');

    /* --- FINISHER 1: 🥋 FLYING KICK COMBO (5 Rapid Taps) --- */
    if (finisher.id === 'kick_combo') {
      let hits = 0;
      const words = ['KICK!', 'WHAM!', 'POW!', 'ZAP!', 'MEGA KICK!'];
      stage.innerHTML = `
        ${renderStandardBossArena(hero, villain, 100)}
        <button class="kick-mega-btn" id="fKickBtn">🥋 KICK ${villain.name.toUpperCase()}! (0/5)</button>
      `;
      $('fKickBtn').addEventListener('click', () => {
        hits++;
        HeroSound.kick();
        triggerBoomText(words[Math.min(hits - 1, 4)]);
        const hEl = $('bossHeroArt');
        if (hEl) {
          hEl.style.transform = 'translateX(38px) rotate(-14deg) scale(1.16)';
          addFinisherTimeout(() => { if (hEl) hEl.style.transform = ''; }, 160);
        }
        $('bossHpFill').style.width = Math.max(0, Math.round(((5 - hits) / 5) * 100)) + '%';
        $('fKickBtn').textContent = `🥋 KICK ${villain.name.toUpperCase()}! (${hits}/5)`;
        if (hits >= 5) {
          $('fKickBtn').classList.add('hidden');
          finishBossVictory();
        }
      });
    }

    /* --- FINISHER 2: 🥊 POWER PUNCH METER (Timing Bar — 2 Gold Hits) --- */
    else if (finisher.id === 'power_punch') {
      let hits = 0;
      let pos = 10;
      let dir = 1;
      stage.innerHTML = `
        ${renderStandardBossArena(hero, villain, 100)}
        <div class="punch-meter-wrap">
          <div class="punch-meter-track">
            <div class="punch-gold-zone"></div>
            <div class="punch-needle" id="punchNeedle" style="left:10%;"></div>
          </div>
        </div>
        <button class="kick-mega-btn" id="fPunchBtn">🥊 SUPER PUNCH! (${hits}/2)</button>
      `;

      const tick = () => {
        pos += dir * 2.1;
        if (pos >= 96) { pos = 96; dir = -1; }
        if (pos <= 4) { pos = 4; dir = 1; }
        const n = $('punchNeedle');
        if (n) n.style.left = pos + '%';
        const raf = requestAnimationFrame(tick);
        state.finisherRAFs = [raf];
      };
      state.finisherRAFs = [requestAnimationFrame(tick)];

      $('fPunchBtn').addEventListener('click', () => {
        // Generous gold zone: 33% to 67%
        if (pos >= 33 && pos <= 67) {
          hits++;
          HeroSound.kick();
          triggerBoomText(hits === 1 ? 'MEGA PUNCH!' : 'KNOCKOUT!!');
          $('bossHpFill').style.width = Math.max(0, (2 - hits) * 50) + '%';
          $('fPunchBtn').textContent = `🥊 SUPER PUNCH! (${hits}/2)`;
          if (hits >= 2) {
            $('fPunchBtn').classList.add('hidden');
            finishBossVictory();
          }
        } else {
          HeroSound.gentleRetry();
          triggerBoomText('ALMOST!');
        }
      });
    }

    /* --- FINISHER 3: 🎯 SKY TARGET BLASTER (Moving Villain — Tap 3x) --- */
    else if (finisher.id === 'jet_blaster') {
      let hits = 0;
      let tx = 50, ty = 50, vx = 1.6, vy = 1.1;
      stage.innerHTML = `
        <div class="interactive-arena" id="skyArena">
          <div class="moving-target" id="skyVillain" style="left:50%; top:50%;">
            ${renderCharacterHTML(villain)}
          </div>
          <div class="comic-boom" id="comicBoom" style="top:35%;">HIT!</div>
        </div>
        <div style="font-size:20px; font-weight:900; color:#fde047;" id="skyCounter">🎯 Hits: 0 / 3</div>
      `;

      const moveLoop = () => {
        tx += vx;
        ty += vy;
        if (tx < 16 || tx > 84) vx = -vx;
        if (ty < 24 || ty > 76) vy = -vy;
        const el = $('skyVillain');
        if (el) {
          el.style.left = tx + '%';
          el.style.top = ty + '%';
        }
        state.finisherRAFs = [requestAnimationFrame(moveLoop)];
      };
      state.finisherRAFs = [requestAnimationFrame(moveLoop)];

      $('skyVillain').addEventListener('pointerdown', (e) => {
        e.preventDefault();
        hits++;
        HeroSound.kick();
        triggerBoomText(hits < 3 ? 'DIRECT HIT!' : 'BLASTED!');
        $('skyCounter').textContent = `🎯 Hits: ${hits} / 3`;
        if (hits >= 3) {
          $('skyVillain').style.transition = 'all 0.7s';
          $('skyVillain').style.transform = 'translate(-50%, -220%) rotate(540deg) scale(0.1)';
          $('skyVillain').style.opacity = '0';
          finishBossVictory();
        }
      });
    }

    /* --- FINISHER 4: 🦖 T-REX STOMP QUAKE (Hold to 100% & Release!) --- */
    else if (finisher.id === 'dino_quake') {
      let power = 0;
      let holding = false;
      let done = false;
      stage.innerHTML = `
        ${renderStandardBossArena(hero, villain, 100)}
        <div class="charge-track"><div class="charge-fill" id="quakeFill"></div></div>
        <button class="kick-mega-btn" id="fQuakeBtn">🦖 HOLD TO CHARGE STOMP!</button>
      `;

      addFinisherInterval(() => {
        if (done) return;
        if (holding) {
          power = Math.min(100, power + 4.5);
          $('bossOverlay').classList.add('quake-shake');
          if (power >= 100) {
            done = true;
            $('bossOverlay').classList.remove('quake-shake');
            HeroSound.kick();
            triggerBoomText('MEGA QUAKE!!');
            $('bossHpFill').style.width = '0%';
            $('fQuakeBtn').classList.add('hidden');
            finishBossVictory();
          }
        } else {
          $('bossOverlay').classList.remove('quake-shake');
          power = Math.max(0, power - 2.5);
        }
        const f = $('quakeFill');
        if (f) f.style.width = power + '%';
      }, 50);

      const qBtn = $('fQuakeBtn');
      const startHold = (e) => {
        e.preventDefault();
        holding = true;
        HeroSound.tap();
        qBtn.textContent = '🦖 CHARGING EARTHQUAKE...';
      };
      const endHold = () => {
        holding = false;
        if (done) return;
        if (power >= 80) {
          done = true;
          HeroSound.kick();
          triggerBoomText('MEGA QUAKE!!');
          $('bossHpFill').style.width = '0%';
          qBtn.classList.add('hidden');
          finishBossVictory();
        } else {
          qBtn.textContent = '🦖 KEEP HOLDING TO 100%!';
        }
      };
      qBtn.addEventListener('pointerdown', startHold);
      qBtn.addEventListener('pointerup', endHold);
      qBtn.addEventListener('pointercancel', endHold);
      qBtn.addEventListener('pointerleave', endHold);
    }

    /* --- FINISHER 5: 🛡️ PLASMA SHIELD BOUNCE (Tap 3 Incoming Fireballs!) --- */
    else if (finisher.id === 'shield_bounce') {
      let deflected = 0;
      stage.innerHTML = `
        <div class="interactive-arena" id="bounceArena">
          <div style="position:absolute; left:10px; top:50%; transform:translateY(-50%); width:95px; height:95px;">
            ${renderCharacterHTML(hero)}
          </div>
          <div style="position:absolute; right:10px; top:50%; transform:translateY(-50%); width:95px; height:95px;" id="bounceVillain">
            ${renderCharacterHTML(villain)}
          </div>
          <div class="comic-boom" id="comicBoom" style="top:18%;">BOUNCE!</div>
        </div>
        <div style="font-size:20px; font-weight:900; color:#38bdf8;" id="bounceCounter">🛡️ Deflected: 0 / 3</div>
      `;

      const spawnFireball = () => {
        if (deflected >= 3) return;
        const arena = $('bounceArena');
        if (!arena) return;
        const orb = document.createElement('div');
        orb.className = 'fireball-orb';
        orb.textContent = '🔥';
        let x = 78;
        const y = 30 + Math.random() * 40;
        let returning = false;
        orb.style.left = x + '%';
        orb.style.top = y + '%';
        arena.appendChild(orb);

        orb.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          if (returning) return;
          returning = true;
          orb.classList.add('deflected');
          orb.textContent = '🛡️';
          HeroSound.kick();
          triggerBoomText('DEFLECTED!');
        });

        const stepId = addFinisherInterval(() => {
          if (!orb.parentElement) return clearInterval(stepId);
          x += returning ? 4.2 : -1.35;
          orb.style.left = x + '%';
          if (!returning && x <= 18) {
            // Reset gently if missed so kid always succeeds
            x = 78;
            HeroSound.gentleRetry();
          }
          if (returning && x >= 82) {
            clearInterval(stepId);
            orb.remove();
            deflected++;
            $('bounceCounter').textContent = `🛡️ Deflected: ${deflected} / 3`;
            if (deflected >= 3) {
              const bv = $('bounceVillain');
              if (bv) { bv.style.transition = 'all 0.7s'; bv.style.transform = 'translate(180px, -180px) rotate(360deg)'; bv.style.opacity = '0'; }
              finishBossVictory();
            } else {
              addFinisherTimeout(spawnFireball, 350);
            }
          }
        }, 35);
      };

      spawnFireball();
    }

    /* --- FINISHER 6: ⚡ X-CLAW SUPER SLASH (Swipe Across Shield 3x!) --- */
    else if (finisher.id === 'claw_slash') {
      let slashes = 0;
      let startPt = null;
      stage.innerHTML = `
        <div class="slash-zone" id="slashZone">
          <div style="width:150px; height:150px;" id="slashVillain">${renderCharacterHTML(villain)}</div>
          <div class="comic-boom" id="comicBoom" style="top:20%;">SLASH!</div>
        </div>
        <div style="font-size:20px; font-weight:900; color:#fde047; margin-top:14px;" id="slashCounter">⚡ Claw Slashes: 0 / 3</div>
      `;

      const registerSlash = (angleDeg) => {
        if (slashes >= 3) return;
        slashes++;
        HeroSound.slash();
        triggerBoomText(slashes < 3 ? 'SNIKT!' : 'SHIELD BROKEN!');
        const mark = document.createElement('div');
        mark.className = 'slash-mark';
        mark.style.transform = `rotate(${angleDeg}deg)`;
        $('slashZone').appendChild(mark);
        $('slashCounter').textContent = `⚡ Claw Slashes: ${slashes} / 3`;
        if (slashes >= 3) {
          $('slashZone').style.borderColor = '#4ade80';
          const sv = $('slashVillain');
          if (sv) { sv.style.transition = 'all 0.7s'; sv.style.transform = 'scale(0.1) rotate(540deg)'; sv.style.opacity = '0'; }
          finishBossVictory();
        }
      };

      const zone = $('slashZone');
      zone.addEventListener('pointerdown', (e) => {
        startPt = { x: e.clientX, y: e.clientY };
      });
      zone.addEventListener('pointerup', (e) => {
        if (!startPt) return;
        const dx = e.clientX - startPt.x;
        const dy = e.clientY - startPt.y;
        const angle = Math.hypot(dx, dy) > 25 ? (Math.atan2(dy, dx) * 180 / Math.PI) : (-35 + slashes * 35);
        startPt = null;
        registerSlash(angle);
      });
    }

    /* --- FINISHER 7: 🔥 COSMIC 4 POWER CORES (Tap All 4 Glowing Orbs!) --- */
    else if (finisher.id === 'cosmic_cores') {
      let popped = 0;
      const positions = [
        { left: '12%', top: '12%', label: '1' },
        { left: '72%', top: '12%', label: '2' },
        { left: '12%', top: '62%', label: '3' },
        { left: '72%', top: '62%', label: '4' }
      ];
      stage.innerHTML = `
        <div class="interactive-arena" id="coresArena">
          <div style="position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); width:128px; height:128px;" id="coresVillain">
            ${renderCharacterHTML(villain)}
          </div>
          <div class="comic-boom" id="comicBoom" style="top:25%;">CORE!</div>
          ${positions.map((p, idx) => `
            <button class="core-orb" data-core="${idx}" style="left:${p.left}; top:${p.top};">⚡${p.label}</button>
          `).join('')}
        </div>
        <div style="font-size:20px; font-weight:900; color:#7dd3fc;" id="coresCounter">🔥 Power Cores Activated: 0 / 4</div>
      `;

      stage.querySelectorAll('[data-core]').forEach((orb) => {
        orb.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          if (orb.classList.contains('popped')) return;
          orb.classList.add('popped');
          popped++;
          HeroSound.kick();
          triggerBoomText(popped < 4 ? `CORE ${popped}!` : 'COSMIC BLAST!!');
          $('coresCounter').textContent = `🔥 Power Cores Activated: ${popped} / 4`;
          if (popped >= 4) {
            const cv = $('coresVillain');
            if (cv) { cv.style.transition = 'all 0.7s'; cv.style.transform = 'translate(-50%,-220%) rotate(540deg) scale(0.1)'; cv.style.opacity = '0'; }
            finishBossVictory();
          }
        });
      });
    }

    /* --- FINISHER 8: 🧊 FREEZE & SPACE LAUNCH (Tap 2x to Freeze, Swipe UP to Launch!) --- */
    else {
      let freezeStage = 0; // 0 -> 1 -> 2 (frozen) -> 3 (launched)
      let startY = null;
      stage.innerHTML = `
        <div class="ice-cage" id="iceCage">
          <div style="width:155px; height:155px;">${renderCharacterHTML(villain)}</div>
          <div class="comic-boom" id="comicBoom" style="top:10%;">FREEZE!</div>
        </div>
        <button class="kick-mega-btn" id="fFreezeBtn" style="margin-top:16px;">🧊 TAP TO FREEZE! (0/2)</button>
      `;

      const doLaunch = () => {
        if (freezeStage !== 2) return;
        freezeStage = 3;
        HeroSound.kick();
        triggerBoomText('BLAST OFF!! 🚀');
        $('iceCage').classList.add('launched');
        $('fFreezeBtn').classList.add('hidden');
        finishBossVictory();
      };

      $('fFreezeBtn').addEventListener('click', () => {
        if (freezeStage < 2) {
          freezeStage++;
          HeroSound.freeze();
          triggerBoomText(freezeStage === 1 ? 'CHILL!' : 'FROZEN SOLID! 🧊');
          if (freezeStage === 1) {
            $('fFreezeBtn').textContent = '🧊 TAP AGAIN TO FREEZE! (1/2)';
          } else {
            $('iceCage').classList.add('frozen');
            $('fFreezeBtn').textContent = '🚀 SWIPE UP OR TAP TO LAUNCH!';
          }
        } else {
          doLaunch();
        }
      });

      const cage = $('iceCage');
      cage.addEventListener('pointerdown', (e) => { startY = e.clientY; });
      cage.addEventListener('pointerup', (e) => {
        if (freezeStage === 2 && startY !== null && (startY - e.clientY) > 35) {
          doLaunch();
        }
        startY = null;
      });
    }
  }

  function spawnConfetti() {
    const colors = ['#facc15', '#38bdf8', '#ef4444', '#22c55e', '#a855f7', '#fb923c'];
    for (let i = 0; i < 52; i++) {
      const p = document.createElement('div');
      p.className = 'confetti-piece';
      p.style.left = Math.random() * 100 + 'vw';
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = (Math.random() * 0.45) + 's';
      p.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 2600);
    }
  }

  /* ==================== PHASE 2 PREVIEW MODAL ==================== */
  function openPhase2Preview() {
    HeroSound.tap();
    $('phase2Body').innerHTML = `
      <p style="margin-top:0; color:#cbd5e1; font-weight:700;">
        Zone 2 is pre-wired into your Hero HQ router and Google Sheets Scorecard (<code>Section = "Exercise"</code>).
        When you're ready for Phase 2, these timed movement missions will award the exact same Energon Cubes and unlock Mystery Boss Finishers!
      </p>
      <div class="form-grid">
        ${DATA.PHASE2_EXERCISES.map((ex) => `
          <div class="parent-box" style="margin:0;">
            <div style="font-size:34px; margin-bottom:6px;">${ex.emoji}</div>
            <h4 style="margin-bottom:4px;">${escapeHtml(ex.name)} <span style="color:#facc15;">(${ex.duration})</span></h4>
            <div style="font-size:13.5px; color:#cbd5e1;">${escapeHtml(ex.desc)}</div>
          </div>
        `).join('')}
      </div>
    `;
    $('phase2Modal').classList.remove('hidden');
  }

  /* ==================== PARENT LOCK & PIN ENTRY ==================== */
  function setupParentLockHold() {
    const btn = $('parentLockBtn');
    let holdTimer = null;
    let opened = false;

    const startHold = (e) => {
      e.preventDefault();
      opened = false;
      btn.classList.add('holding');
      holdTimer = setTimeout(() => {
        opened = true;
        btn.classList.remove('holding');
        openPinModal();
      }, 1100);
    };

    const cancelHold = () => {
      clearTimeout(holdTimer);
      btn.classList.remove('holding');
      if (!opened) showToast('Hold 🔒 for 1 second to open Parent Zone');
    };

    btn.addEventListener('pointerdown', startHold);
    btn.addEventListener('pointerup', cancelHold);
    btn.addEventListener('pointerleave', () => { clearTimeout(holdTimer); btn.classList.remove('holding'); });
    btn.addEventListener('pointercancel', () => { clearTimeout(holdTimer); btn.classList.remove('holding'); });
  }

  function openPinModal() {
    state.pinBuffer = '';
    $('pinError').textContent = '';
    renderPinDots();
    renderPinPad();
    $('pinModal').classList.remove('hidden');
  }

  function renderPinDots() {
    $('pinDots').querySelectorAll('.pin-dot').forEach((d, i) => d.classList.toggle('filled', i < state.pinBuffer.length));
  }

  function renderPinPad() {
    const pad = $('pinPad');
    pad.innerHTML = `
      ${[1,2,3,4,5,6,7,8,9].map((n) => `<button class="num-btn" data-p="${n}">${n}</button>`).join('')}
      <button class="num-btn del" data-p="clr">C</button>
      <button class="num-btn" data-p="0">0</button>
      <button class="num-btn del" data-p="del">⌫</button>
    `;
    pad.querySelectorAll('[data-p]').forEach((b) => {
      b.addEventListener('click', () => {
        HeroSound.tap();
        const v = b.dataset.p;
        if (v === 'clr') state.pinBuffer = '';
        else if (v === 'del') state.pinBuffer = state.pinBuffer.slice(0, -1);
        else if (state.pinBuffer.length < 4) state.pinBuffer += v;
        renderPinDots();

        if (state.pinBuffer.length === 4) {
          const expected = String(state.config.pin || '1234');
          if (state.pinBuffer === expected) {
            $('pinModal').classList.add('hidden');
            openParentZone();
          } else {
            $('pinError').textContent = 'Incorrect PIN. Try again.';
            state.pinBuffer = '';
            renderPinDots();
          }
        }
      });
    });
  }

  /* ==================== PARENT COMMAND ZONE (4 TABS) ==================== */
  function openParentZone() {
    $('parentModal').classList.remove('hidden');
    renderParentTab(state.activeParentTab);
  }

  function saveConfigAndSync(patch, toastMsg = 'Saved!') {
    state.config = { ...state.config, ...patch };
    saveState();
    renderHome();
    SYNC.enqueueOrSend('saveConfig', patch);
    if (toastMsg) showToast(toastMsg);
  }

  function renderParentTab(tab) {
    state.activeParentTab = tab;
    $('parentTabs').querySelectorAll('.ptab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.ptab === tab);
    });

    const body = $('parentTabContent');

    if (tab === 'profile') {
      const photo = localStorage.getItem(LS.PHOTO);
      body.innerHTML = `
        <div class="parent-box">
          <h4>👦 Child Profile & Hero Badge Photo</h4>
          <div class="form-grid">
            <div class="form-field">
              <label>Hero Name</label>
              <input type="text" id="pChildName" value="${escapeHtml(state.config.childName || 'Atharva')}" />
            </div>
            <div class="form-field">
              <label>4-Digit Parent PIN</label>
              <input type="password" id="pPin" maxlength="4" inputmode="numeric" value="${escapeHtml(state.config.pin || '1234')}" />
            </div>
            <div class="form-field full">
              <label>Atharva's Photo (Stored privately on this device only — never uploaded to GitHub)</label>
              <div style="display:flex; align-items:center; gap:14px; flex-wrap:wrap;">
                <div class="avatar-ring" style="width:68px; height:68px;">
                  ${photo ? `<img src="${photo}" />` : `<span class="avatar-placeholder">${escapeHtml((state.config.childName || 'A')[0])}</span>`}
                </div>
                <input type="file" id="pPhotoInput" accept="image/*" style="max-width:260px;" />
                ${photo ? `<button class="del-small" id="pRemovePhoto">Remove Photo</button>` : ''}
              </div>
            </div>
          </div>
          <button class="hero-btn primary" id="pSaveProfile" style="padding:11px 20px; font-size:16px;">💾 Save Profile</button>
        </div>

        <div class="parent-box">
          <h4>🤖 Hero Squad & Voice Assist</h4>
          <div style="display:flex; flex-direction:column; gap:10px;">
            <label style="display:flex; align-items:center; gap:8px; font-weight:800; cursor:pointer;">
              <input type="checkbox" id="pUnlockAll" ${state.config.unlockAllHeroes ? 'checked' : ''} style="width:20px; height:20px;" />
              Unlock All Heroes Right Away (T-Rex, X-Claw, Fantastic 4, Rocket)
            </label>
            <label style="display:flex; align-items:center; gap:8px; font-weight:800; cursor:pointer;">
              <input type="checkbox" id="pParentApprove" ${state.config.parentApproveBtn ? 'checked' : ''} style="width:20px; height:20px;" />
              Show "Parent OK" button on Voice screens (if sitting beside Atharva)
            </label>
          </div>
          <div class="action-btn-row" style="justify-content:flex-start;">
            <button class="hero-btn gold" id="pBonusEnergon" style="padding:10px 18px; font-size:15px;">➕ Award +10 Bonus Energon</button>
          </div>
        </div>
      `;

      $('pSaveProfile').addEventListener('click', () => {
        const name = $('pChildName').value.trim() || 'Atharva';
        const pin = $('pPin').value.replace(/\D/g, '').slice(0, 4);
        if (pin.length !== 4) return showToast('PIN must be exactly 4 digits');
        saveConfigAndSync({ childName: name, pin }, 'Profile saved!');
      });

      $('pUnlockAll').addEventListener('change', (e) => {
        saveConfigAndSync({ unlockAllHeroes: e.target.checked }, e.target.checked ? 'All Heroes Unlocked!' : 'Unlock progress restored');
      });

      $('pParentApprove').addEventListener('change', (e) => {
        saveConfigAndSync({ parentApproveBtn: e.target.checked }, e.target.checked ? 'Parent OK button enabled' : 'Parent OK button hidden');
      });

      $('pBonusEnergon').addEventListener('click', () => {
        saveConfigAndSync({ totalEnergon: Number(state.config.totalEnergon || 0) + 10 }, '+10 Bonus Energon Awarded!');
      });

      $('pPhotoInput').addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        resizeImageToDataURL(file, 256, (dataUrl) => {
          localStorage.setItem(LS.PHOTO, dataUrl);
          renderHeader();
          renderParentTab('profile');
          showToast('Hero Badge photo updated!');
        });
      });

      const rem = $('pRemovePhoto');
      if (rem) {
        rem.addEventListener('click', () => {
          localStorage.removeItem(LS.PHOTO);
          renderHeader();
          renderParentTab('profile');
          showToast('Photo removed');
        });
      }
    }

    else if (tab === 'controls') {
      const chnCats = ['all', ...Array.from(new Set(getAllChineseWords().map((w) => w.category)))];
      const hinCats = ['all', ...Array.from(new Set(getAllHindiWords().map((w) => w.category)))];
      body.innerHTML = `
        <div class="parent-box">
          <h4>🔢 Maths Difficulty & Cap</h4>
          <div class="form-grid">
            <div class="form-field">
              <label>Difficulty Rank</label>
              <select id="pMathTier">
                <option value="1" ${Number(state.config.mathTier) === 1 ? 'selected' : ''}>Rank 1: No Regrouping (e.g. 44+5, 38-6)</option>
                <option value="2" ${Number(state.config.mathTier) === 2 ? 'selected' : ''}>Rank 2: Bridging 10 (e.g. 27+6, 34-8)</option>
                <option value="3" ${Number(state.config.mathTier) === 3 ? 'selected' : ''}>Rank 3: 2-Digit ± 2-Digit Easy (e.g. 23+15)</option>
                <option value="4" ${Number(state.config.mathTier) === 4 ? 'selected' : ''}>Rank 4: Hero Master w/ Regrouping (e.g. 48+37)</option>
              </select>
            </div>
            <div class="form-field">
              <label>Max Number Cap</label>
              <select id="pMathCap">
                <option value="20" ${Number(state.config.mathMaxCap) === 20 ? 'selected' : ''}>Up to 20</option>
                <option value="50" ${Number(state.config.mathMaxCap) === 50 ? 'selected' : ''}>Up to 50 (Default)</option>
                <option value="100" ${Number(state.config.mathMaxCap) === 100 ? 'selected' : ''}>Up to 100</option>
              </select>
            </div>
            <div class="form-field">
              <label>Operations</label>
              <select id="pMathOp">
                <option value="mixed" ${state.config.mathOperation === 'mixed' ? 'selected' : ''}>Mixed (+ and -)</option>
                <option value="add" ${state.config.mathOperation === 'add' ? 'selected' : ''}>Addition (+) Only</option>
                <option value="sub" ${state.config.mathOperation === 'sub' ? 'selected' : ''}>Subtraction (-) Only</option>
              </select>
            </div>
            <div class="form-field">
              <label>Answer Input Mode</label>
              <select id="pMathInput">
                <option value="keypad" ${state.config.mathInputMode === 'keypad' ? 'selected' : ''}>Big Number Pad (Recommended)</option>
                <option value="choices" ${state.config.mathInputMode === 'choices' ? 'selected' : ''}>3-Choice Speed Mode</option>
              </select>
            </div>
          </div>
        </div>

        <div class="parent-box">
          <h4>📖 English, 🐉 Chinese & 🦁 Hindi Settings</h4>
          <div class="form-grid">
            <div class="form-field">
              <label>English SK Reading Tier</label>
              <select id="pEngTier">
                <option value="all" ${String(state.config.englishTier) === 'all' ? 'selected' : ''}>All SK Tiers Mixed</option>
                <option value="1" ${String(state.config.englishTier) === '1' ? 'selected' : ''}>Tier 1: CVC & Floss (cat, duck)</option>
                <option value="2" ${String(state.config.englishTier) === '2' ? 'selected' : ''}>Tier 2: Digraphs & Blends (ship, frog)</option>
                <option value="3" ${String(state.config.englishTier) === '3' ? 'selected' : ''}>Tier 3: Magic-E & Long Vowels (space, cake)</option>
                <option value="4" ${String(state.config.englishTier) === '4' ? 'selected' : ''}>Tier 4: Sight Words & Hero Sentences</option>
              </select>
            </div>
            <div class="form-field">
              <label>Chinese K2 Topic Filter</label>
              <select id="pChnCat">
                ${chnCats.map((c) => `
                  <option value="${escapeHtml(c)}" ${state.config.chineseCategory === c ? 'selected' : ''}>
                    ${c === 'all' ? 'All K2 Topics' : escapeHtml(c)}
                  </option>
                `).join('')}
              </select>
            </div>
            <div class="form-field">
              <label>Hindi Topic Filter</label>
              <select id="pHinCat">
                ${hinCats.map((c) => `
                  <option value="${escapeHtml(c)}" ${state.config.hindiCategory === c ? 'selected' : ''}>
                    ${c === 'all' ? 'All Hindi Topics' : escapeHtml(c)}
                  </option>
                `).join('')}
              </select>
            </div>
            <div class="form-field full" style="gap:10px;">
              <label style="display:flex; align-items:center; gap:10px; color:#f8fafc; font-size:15px; cursor:pointer;">
                <input type="checkbox" id="pChnPic" ${state.config.chineseShowPicture ? 'checked' : ''} style="width:20px; height:20px;" />
                Show Picture/Emoji Hints in Chinese Listen Quiz (Uncheck for Hanzi-Only)
              </label>
              <label style="display:flex; align-items:center; gap:10px; color:#f8fafc; font-size:15px; cursor:pointer;">
                <input type="checkbox" id="pChnPinyin" ${state.config.chineseShowPinyinInQuiz ? 'checked' : ''} style="width:20px; height:20px;" />
                Show Pinyin on Chinese Listen Quiz Cards
              </label>
            </div>
          </div>
          <button class="hero-btn success" id="pSaveControls" style="padding:11px 22px; font-size:16px;">💾 Save Learning Controls</button>
        </div>
      `;

      $('pSaveControls').addEventListener('click', () => {
        saveConfigAndSync({
          mathTier: Number($('pMathTier').value),
          mathMaxCap: Number($('pMathCap').value),
          mathOperation: $('pMathOp').value,
          mathInputMode: $('pMathInput').value,
          englishTier: $('pEngTier').value,
          chineseCategory: $('pChnCat').value,
          hindiCategory: $('pHinCat').value,
          chineseShowPicture: $('pChnPic').checked,
          chineseShowPinyinInQuiz: $('pChnPinyin').checked
        }, 'Learning controls updated!');
      });
    }

    else if (tab === 'words') {
      body.innerHTML = `
        <div class="parent-box">
          <h4>➕ Add Custom English Word</h4>
          <div class="form-grid">
            <div class="form-field"><label>Word / Phrase</label><input type="text" id="addEngWord" placeholder="e.g. shield" /></div>
            <div class="form-field"><label>Phonics Chunks</label><input type="text" id="addEngChunks" placeholder="e.g. sh-ie-ld" /></div>
            <div class="form-field">
              <label>SK Tier</label>
              <select id="addEngTier">
                <option value="1">Tier 1 (CVC)</option>
                <option value="2" selected>Tier 2 (Blends/Digraphs)</option>
                <option value="3">Tier 3 (Magic-E/Long)</option>
                <option value="4">Tier 4 (Sight/Phrase)</option>
              </select>
            </div>
            <div class="form-field"><label>Emoji</label><input type="text" id="addEngEmoji" value="🛡️" /></div>
          </div>
          <button class="hero-btn primary" id="btnAddEng" style="padding:10px 18px; font-size:15px;">➕ Add English Word</button>
          ${state.customEnglish.length ? `
            <div class="word-list-scroll" style="margin-top:10px;">
              ${state.customEnglish.map((w) => `
                <div class="word-row">
                  <span>${escapeHtml(w.emoji)} <strong>${escapeHtml(w.word)}</strong> (${escapeHtml(w.chunks)})</span>
                  <button class="del-small" data-del-eng="${escapeHtml(w.id)}">Remove</button>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>

        <div class="parent-box">
          <h4>➕ Add Custom Chinese Word / Phrase</h4>
          <div class="form-grid">
            <div class="form-field"><label>Simplified Hanzi</label><input type="text" id="addChnHanzi" placeholder="e.g. 变形金刚" /></div>
            <div class="form-field"><label>Pinyin</label><input type="text" id="addChnPinyin" placeholder="e.g. biàn xíng jīn gāng" /></div>
            <div class="form-field"><label>English Meaning</label><input type="text" id="addChnEng" placeholder="e.g. Transformers" /></div>
            <div class="form-field"><label>Emoji</label><input type="text" id="addChnEmoji" value="🤖" /></div>
          </div>
          <button class="hero-btn gold" id="btnAddChn" style="padding:10px 18px; font-size:15px;">➕ Add Chinese Word</button>
          ${state.customChinese.length ? `
            <div class="word-list-scroll" style="margin-top:10px;">
              ${state.customChinese.map((w) => `
                <div class="word-row">
                  <span>${escapeHtml(w.emoji)} <strong>${escapeHtml(w.hanzi)}</strong> (${escapeHtml(w.pinyin)}) — ${escapeHtml(w.english)}</span>
                  <button class="del-small" data-del-chn="${escapeHtml(w.id)}">Remove</button>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>

        <div class="parent-box">
          <h4>➕ Add Custom Hindi Word / Phrase (Syncs to Hindi_Words Tab)</h4>
          <div class="form-grid">
            <div class="form-field"><label>Hinglish (Easy to Read)</label><input type="text" id="addHinHinglish" placeholder="e.g. Shabaash" /></div>
            <div class="form-field"><label>Devanagari (Optional)</label><input type="text" id="addHinDeva" placeholder="e.g. शाबाश" /></div>
            <div class="form-field"><label>English Meaning</label><input type="text" id="addHinEng" placeholder="e.g. Well done" /></div>
            <div class="form-field"><label>Emoji</label><input type="text" id="addHinEmoji" value="🦁" /></div>
          </div>
          <button class="hero-btn success" id="btnAddHin" style="padding:10px 18px; font-size:15px;">➕ Add Hindi Word</button>
          ${state.customHindi.length ? `
            <div class="word-list-scroll" style="margin-top:10px;">
              ${state.customHindi.map((w) => `
                <div class="word-row">
                  <span>${escapeHtml(w.emoji)} <strong>${escapeHtml(w.hinglish)}</strong> ${escapeHtml(w.devanagari)} — ${escapeHtml(w.english)}</span>
                  <button class="del-small" data-del-hin="${escapeHtml(w.id)}">Remove</button>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>
      `;

      $('btnAddEng').addEventListener('click', () => {
        const word = $('addEngWord').value.trim();
        if (!word) return showToast('Enter an English word first');
        const item = {
          id: 'eng_c_' + Date.now(),
          word,
          chunks: $('addEngChunks').value.trim() || word,
          tier: Number($('addEngTier').value),
          emoji: $('addEngEmoji').value.trim() || '⭐'
        };
        state.customEnglish.unshift(item);
        saveState();
        SYNC.enqueueOrSend('addEnglishWord', item);
        showToast(`Added "${word}"!`);
        renderParentTab('words');
      });

      $('btnAddChn').addEventListener('click', () => {
        const hanzi = $('addChnHanzi').value.trim();
        const english = $('addChnEng').value.trim();
        if (!hanzi || !english) return showToast('Enter Hanzi and English meaning');
        const item = {
          id: 'chn_c_' + Date.now(),
          hanzi,
          pinyin: $('addChnPinyin').value.trim() || '',
          english,
          category: 'Custom',
          emoji: $('addChnEmoji').value.trim() || '🌟'
        };
        state.customChinese.unshift(item);
        saveState();
        SYNC.enqueueOrSend('addChineseWord', item);
        showToast(`Added "${hanzi}"!`);
        renderParentTab('words');
      });

      $('btnAddHin').addEventListener('click', () => {
        const hinglish = $('addHinHinglish').value.trim();
        const english = $('addHinEng').value.trim();
        if (!hinglish || !english) return showToast('Enter Hinglish and English meaning');
        const item = {
          id: 'hin_c_' + Date.now(),
          hinglish,
          devanagari: $('addHinDeva').value.trim() || hinglish,
          english,
          category: 'Custom',
          emoji: $('addHinEmoji').value.trim() || '🦁'
        };
        state.customHindi.unshift(item);
        saveState();
        SYNC.enqueueOrSend('addHindiWord', item);
        showToast(`Added "${hinglish}"!`);
        renderParentTab('words');
      });

      body.querySelectorAll('[data-del-eng]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.delEng;
          state.customEnglish = state.customEnglish.filter((x) => x.id !== id);
          saveState();
          SYNC.enqueueOrSend('deleteEnglishWord', { id });
          renderParentTab('words');
        });
      });

      body.querySelectorAll('[data-del-chn]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.delChn;
          state.customChinese = state.customChinese.filter((x) => x.id !== id);
          saveState();
          SYNC.enqueueOrSend('deleteChineseWord', { id });
          renderParentTab('words');
        });
      });

      body.querySelectorAll('[data-del-hin]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.delHin;
          state.customHindi = state.customHindi.filter((x) => x.id !== id);
          saveState();
          SYNC.enqueueOrSend('deleteHindiWord', { id });
          renderParentTab('words');
        });
      });
    }

    else if (tab === 'sync') {
      const creds = SYNC.getCreds();
      const queueLen = SYNC.getQueue().length;
      const lastSync = SYNC.getLastSync();
      const todayKey = new Date().toISOString().slice(0, 10);
      const todayScores = state.scores.filter((s) => String(s.timestamp || '').startsWith(todayKey));
      const totalC = todayScores.reduce((acc, s) => acc + Number(s.correct || 0), 0);
      const totalQ = todayScores.reduce((acc, s) => acc + Number(s.total || 5), 0);
      const accPct = totalQ > 0 ? Math.round((totalC / totalQ) * 100) : 0;

      body.innerHTML = `
        <div class="parent-box">
          <h4>🔗 Private Google Sheets Pairing (Apps Script v2)</h4>
          <div class="form-field">
            <label>Google Apps Script Web App URL</label>
            <input type="url" id="pSheetUrl" placeholder="https://script.google.com/macros/s/.../exec" value="${escapeHtml(creds.url || '')}" />
          </div>
          <div class="form-field">
            <label>Secret Access Key</label>
            <input type="password" id="pSheetKey" placeholder="Your secret key" value="${escapeHtml(creds.key || '')}" />
          </div>
          <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
            <button class="hero-btn primary" id="pTestSync" style="padding:10px 18px; font-size:15px;">🔄 Save & Sync Now</button>
            <span style="font-size:13px; color:#94a3b8; font-weight:700;" id="pSyncStatus">
              ${SYNC.isConfigured()
                ? `Queued offline: ${queueLen} • Last sync: ${lastSync ? new Date(lastSync).toLocaleTimeString() : 'Never'}`
                : 'Not paired yet (Playing in local offline mode)'}
            </span>
          </div>
        </div>

        <div class="parent-box">
          <h4>📊 Today's Scorecard (${todayScores.length} Missions • ${accPct}% First-Try Accuracy)</h4>
          ${state.scores.length === 0 ? `
            <p style="color:#94a3b8; margin:0;">No completed missions yet. Finish a 5-question mission to see logs here!</p>
          ` : `
            <div style="overflow-x:auto;">
              <table class="score-table">
                <thead>
                  <tr><th>Time</th><th>Subject</th><th>1st-Try</th><th>Finisher</th><th>Energon</th></tr>
                </thead>
                <tbody>
                  ${state.scores.slice(0, 15).map((s) => `
                    <tr>
                      <td>${s.timestamp ? new Date(s.timestamp).toLocaleString([], { month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' }) : '-'}</td>
                      <td><strong>${escapeHtml(s.subject)}</strong></td>
                      <td>${s.correct}/${s.total}</td>
                      <td>${escapeHtml(s.finisherUsed || 'Kick')}</td>
                      <td>+${s.energonEarned} 🧊</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          `}
        </div>
      `;

      $('pTestSync').addEventListener('click', async () => {
        const url = $('pSheetUrl').value.trim();
        const key = $('pSheetKey').value.trim();
        if (!url || !key) return showToast('Enter both Web App URL and Access Key');
        SYNC.saveCreds(url, key);
        $('pSyncStatus').textContent = 'Syncing with Google Sheets...';
        try {
          await SYNC.flushQueue();
          await pullFromCloud(true);
          showToast('✅ Connected & synced with Google Sheets!');
          renderParentTab('sync');
        } catch (err) {
          $('pSyncStatus').textContent = '❌ ' + err.message;
          showToast('Sync error: ' + err.message, 3600);
        }
      });
    }
  }

  function resizeImageToDataURL(file, maxSize, cb) {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        canvas.width = maxSize;
        canvas.height = maxSize;
        canvas.getContext('2d').drawImage(img, sx, sy, side, side, 0, 0, maxSize, maxSize);
        cb(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  /* ==================== CLOUD SYNC PULL ==================== */
  async function pullFromCloud(throwOnError = false) {
    if (!SYNC.isConfigured() || !navigator.onLine) return;
    try {
      await SYNC.flushQueue();
      const data = await SYNC.pullAll();
      if (!data || !data.ok) return;

      if (data.config) {
        const c = data.config;
        const bool = (v, fallback) => v === undefined ? fallback : String(v).toLowerCase() === 'true';
        const num = (v, fallback) => v === undefined || isNaN(Number(v)) ? fallback : Number(v);

        state.config = {
          ...state.config,
          childName: c.childName || state.config.childName,
          pin: c.pin || state.config.pin,
          totalEnergon: Math.max(Number(state.config.totalEnergon || 0), num(c.totalEnergon, 0)),
          megatronDefeats: Math.max(Number(state.config.megatronDefeats || 0), num(c.megatronDefeats, 0)),
          mathTier: num(c.mathTier, state.config.mathTier),
          mathMaxCap: num(c.mathMaxCap, state.config.mathMaxCap),
          mathOperation: c.mathOperation || state.config.mathOperation,
          mathInputMode: c.mathInputMode || state.config.mathInputMode,
          englishTier: c.englishTier || state.config.englishTier,
          chineseShowPicture: bool(c.chineseShowPicture, state.config.chineseShowPicture),
          chineseShowPinyinInQuiz: bool(c.chineseShowPinyinInQuiz, state.config.chineseShowPinyinInQuiz),
          chineseCategory: c.chineseCategory || state.config.chineseCategory,
          hindiCategory: c.hindiCategory || state.config.hindiCategory,
          parentApproveBtn: bool(c.parentApproveBtn, state.config.parentApproveBtn),
          unlockAllHeroes: bool(c.unlockAllHeroes, state.config.unlockAllHeroes)
        };
      }

      if (Array.isArray(data.englishWords)) {
        state.customEnglish = data.englishWords.map((r) => ({
          id: String(r.ID), word: String(r.Word), chunks: String(r.PhonicsChunks || r.Word),
          tier: Number(r.Tier || 1), emoji: String(r.Emoji || '⭐')
        }));
      }

      if (Array.isArray(data.chineseWords)) {
        state.customChinese = data.chineseWords.map((r) => ({
          id: String(r.ID), hanzi: String(r.Hanzi), pinyin: String(r.Pinyin || ''),
          english: String(r.English || ''), category: String(r.Category || 'Custom'), emoji: String(r.Emoji || '🌟')
        }));
      }

      if (Array.isArray(data.hindiWords)) {
        state.customHindi = data.hindiWords.map((r) => ({
          id: String(r.ID), hinglish: String(r.Hinglish), devanagari: String(r.Devanagari || r.Hinglish),
          english: String(r.English || ''), category: String(r.Category || 'Custom'), emoji: String(r.Emoji || '🦁')
        }));
      }

      if (Array.isArray(data.recentScores) && data.recentScores.length) {
        state.scores = data.recentScores.map((r) => ({
          timestamp: r.Timestamp, section: r.Section, subject: r.Subject, mode: r.Mode,
          level: r.Level, correct: r.Correct, total: r.Total, energonEarned: r.EnergonEarned,
          durationSec: r.DurationSec, heroUsed: r.HeroUsed, finisherUsed: r.FinisherUsed || ''
        }));
      }

      saveState();
      renderHome();
    } catch (err) {
      if (throwOnError) throw err;
    }
  }

  /* ==================== BOOTSTRAP & EVENT WIRING ==================== */
  function init() {
    renderHome();
    setupParentLockHold();

    document.querySelectorAll('[data-launch]').forEach((btn) => {
      btn.addEventListener('click', () => startMission(btn.dataset.launch));
    });

    $('portal2Btn').addEventListener('click', openPhase2Preview);
    $('missionBackBtn').addEventListener('click', exitMission);

    $('playAgainBtn').addEventListener('click', () => {
      const subj = state.mission ? state.mission.subject : 'maths';
      const prevMode = state.mission ? state.mission.mode : null;
      startMission(subj, prevMode);
    });
    $('returnHqBtn').addEventListener('click', exitMission);

    document.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => {
        HeroSound.tap();
        $(btn.dataset.close).classList.add('hidden');
      });
    });

    $('parentTabs').querySelectorAll('.ptab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        HeroSound.tap();
        renderParentTab(btn.dataset.ptab);
      });
    });

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    window.addEventListener('online', () => {
      SYNC.flushQueue().then(() => pullFromCloud(false));
    });
    pullFromCloud(false);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
