/* ==========================================================================
   ATHARVA'S HERO HQ — Main App Engine (Maths, English, Chinese, Boss Battle)
   ========================================================================== */

(() => {
  const DATA = window.HERO_DATA;
  const SYNC = window.HeroSync;

  const LS = {
    CONFIG: 'atharva_hq_config_v1',
    PHOTO: 'atharva_hq_avatar_photo_v1',
    ENG_CUSTOM: 'atharva_hq_eng_custom_v1',
    CHN_CUSTOM: 'atharva_hq_chn_custom_v1',
    SCORES: 'atharva_hq_scores_v1'
  };

  /* -------------------- STATE -------------------- */
  let state = {
    config: loadJSON(LS.CONFIG, { ...DATA.DEFAULT_CONFIG }),
    customEnglish: loadJSON(LS.ENG_CUSTOM, []),
    customChinese: loadJSON(LS.CHN_CUSTOM, []),
    scores: loadJSON(LS.SCORES, []),
    mission: null, // { subject, mode, villain, progress, total, firstTryCorrect, hadMissOnCurrent, startedAt, currentItem, typedAnswer, showBlocks, cardRevealed, deckQueue }
    bossHits: 0,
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

  /* -------------------- WEB AUDIO SYNTH (ZERO MP3S, 100% OFFLINE) -------------------- */
  const HeroSound = (() => {
    let ctx = null;
    function getCtx() {
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) ctx = new AudioCtx();
      }
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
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
      victory() {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((n, i) => tone(n, 0.22, 'triangle', 0.18, i * 0.12));
        tone(1046.5, 0.45, 'square', 0.10, 0.48);
      }
    };
  })();

  /* -------------------- IOS SPEECH SYNTHESIS MANAGER -------------------- */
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

    function speak(text, lang = 'en-US', rate = 0.92) {
      if (!('speechSynthesis' in window) || !text) return;
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(String(text));
        u.lang = lang;
        u.rate = rate;
        u.pitch = 1.05;
        const v = pickVoice(lang);
        if (v) u.voice = v;
        window.speechSynthesis.speak(u);
      } catch {
        // Silently ignore if speech unavailable
      }
    }

    return { speak };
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

  function getAllEnglishWords() {
    return [...state.customEnglish, ...DATA.DEFAULT_ENGLISH_WORDS];
  }

  function getAllChineseWords() {
    return [...state.customChinese, ...DATA.DEFAULT_CHINESE_WORDS];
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

    // Active Hero Squad Picker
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
        const id = el.dataset.heroId;
        const target = DATA.HEROES.find((x) => x.id === id);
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

    // Dynamic Math Subtitle
    const cap = state.config.mathMaxCap || 50;
    const opLabel = state.config.mathOperation === 'add' ? 'Addition' :
                    state.config.mathOperation === 'sub' ? 'Subtraction' : 'Add & Subtract';
    $('homeMathSub').textContent = `Rank ${state.config.mathTier} • ${opLabel} up to ${cap}`;
  }

  /* -------------------- MISSION LIFECYCLE -------------------- */
  function startMission(subject, forcedMode = null) {
    HeroSound.unlock();
    HeroSound.tap();

    // Pick Megatron 65% of the time so Atharva gets to kick Megatron often!
    const villain = Math.random() < 0.65
      ? DATA.VILLAINS[0]
      : DATA.VILLAINS[Math.floor(Math.random() * DATA.VILLAINS.length)];

    let mode = forcedMode;
    if (!mode) {
      if (subject === 'maths') mode = state.config.mathInputMode || 'keypad';
      if (subject === 'english') mode = 'soundout';
      if (subject === 'chinese') mode = 'study';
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
      cardRevealed: false,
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
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    state.mission = null;
    $('missionView').classList.add('hidden');
    $('bossOverlay').classList.add('hidden');
    $('homeView').classList.remove('hidden');
    renderHome();
  }

  function renderMissionHUD() {
    const m = state.mission;
    if (!m) return;
    const hero = getSelectedHero();

    $('hudHeroSlot').innerHTML = renderCharacterHTML(hero);
    $('hudVillainSlot').innerHTML = renderCharacterHTML(m.villain);

    const cubes = $('energonBar').querySelectorAll('.energon-cube');
    cubes.forEach((c, idx) => {
      c.classList.toggle('charged', idx < m.progress);
    });

    // Mode switcher for English & Chinese
    const sw = $('modeSwitcher');
    if (m.subject === 'english') {
      sw.classList.remove('hidden');
      sw.innerHTML = `
        <button class="mode-pill ${m.mode === 'soundout' ? 'active' : ''}" data-mode="soundout">🔊 Sound-Out</button>
        <button class="mode-pill ${m.mode === 'quiz' ? 'active' : ''}" data-mode="quiz">🎯 Word Rescue</button>
      `;
    } else if (m.subject === 'chinese') {
      sw.classList.remove('hidden');
      sw.innerHTML = `
        <button class="mode-pill ${m.mode === 'study' ? 'active' : ''}" data-mode="study">🃏 Flip & Speak</button>
        <button class="mode-pill ${m.mode === 'quiz' ? 'active' : ''}" data-mode="quiz">🎯 Listen & Blast</button>
      `;
    } else {
      sw.classList.add('hidden');
      sw.innerHTML = '';
    }

    sw.querySelectorAll('.mode-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (m.mode === btn.dataset.mode) return;
        HeroSound.tap();
        m.mode = btn.dataset.mode;
        renderMissionHUD();
        nextMissionStep(false);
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
        launchBossBattle();
      } else {
        nextMissionStep();
      }
    }, 820);
  }

  function markStepMiss(wobbleEl) {
    const m = state.mission;
    if (!m) return;
    m.hadMissOnCurrent = true;
    HeroSound.gentleRetry();
    const name = state.config.childName || 'Atharva';
    const encouragements = [
      `🛡️ Try another shield, ${name}!`,
      `⚡ Almost! Give it one more try!`,
      `🤖 Optimus says: Check again, you got this!`
    ];
    setFeedback(encouragements[Math.floor(Math.random() * encouragements.length)], 'retry');
    if (wobbleEl) {
      wobbleEl.classList.remove('wobble');
      void wobbleEl.offsetWidth;
      wobbleEl.classList.add('wobble');
    }
  }

  function nextMissionStep(advance = true) {
    const m = state.mission;
    if (!m) return;
    if (advance) {
      m.hadMissOnCurrent = false;
      m.typedAnswer = '';
      m.showBlocks = false;
      m.cardRevealed = false;
    }
    setFeedback('');

    if (m.subject === 'maths') renderMathsStage();
    else if (m.subject === 'english') renderEnglishStage();
    else if (m.subject === 'chinese') renderChineseStage();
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
          ${q.choices.map((val) => `
            <button class="big-choice-card" data-choice="${val}">${val}</button>
          `).join('')}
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

      const speakEq = () => {
        const wordOp = q.op === '+' ? 'plus' : 'minus';
        HeroSpeech.speak(`${q.a} ${wordOp} ${q.b} equals?`, 'en-US', 0.9);
      };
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
          if (m.typedAnswer === '') {
            markStepMiss($('mathProblemBox'));
            return;
          }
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

  /* ==================== SUBJECT 2: ENGLISH HERO (SK) ==================== */
  function pickEnglishPool() {
    const all = getAllEnglishWords();
    const tierFilter = String(state.config.englishTier || 'all');
    if (tierFilter === 'all') return all;
    const filtered = all.filter((w) => String(w.tier) === tierFilter);
    return filtered.length >= 3 ? filtered : all;
  }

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

  function renderEnglishStage() {
    const m = state.mission;
    const pool = pickEnglishPool();
    const item = pickFreshFromPool(pool, m.usedIds);
    m.currentItem = item;
    const stage = $('stageContent');

    if (m.mode === 'soundout') {
      const chunks = String(item.chunks || item.word).split('-').filter(Boolean);
      stage.innerHTML = `
        <div class="study-card-wrap">
          <div class="study-card">
            <div style="font-size:13px; font-weight:800; color:var(--energon-bright); text-transform:uppercase; letter-spacing:1px;">
              Tap each color chunk, then blend the word!
            </div>
            <div class="big-emoji">${escapeHtml(item.emoji || '⭐')}</div>
            <div class="phonics-row" id="phonicsRow">
              ${chunks.map((c, idx) => `
                <button class="phonics-chunk c${idx % 5}" data-chunk="${escapeHtml(c)}">${escapeHtml(c)}</button>
              `).join('')}
            </div>
            <div class="action-btn-row">
              <button class="hero-btn primary" id="engBlendBtn">🔊 Hear Word</button>
              <button class="hero-btn success" id="engReadDoneBtn">✅ I Read It!</button>
            </div>
          </div>
        </div>
      `;

      stage.querySelectorAll('.phonics-chunk').forEach((btn) => {
        btn.addEventListener('click', () => {
          HeroSound.tap();
          HeroSpeech.speak(btn.dataset.chunk, 'en-US', 0.78);
        });
      });

      $('engBlendBtn').addEventListener('click', () => {
        HeroSpeech.speak(item.word, 'en-US', 0.85);
      });

      $('engReadDoneBtn').addEventListener('click', () => {
        HeroSpeech.speak(item.word, 'en-US', 0.92);
        markStepSuccess(`📖 Great reading: "${item.word}"!`);
      });
    } else {
      // Word Rescue Quiz: hear word + picture clue, pick from 3 word cards
      const distractors = pool
        .filter((x) => x.id !== item.id)
        .sort(() => Math.random() - 0.5)
        .slice(0, 2);
      const options = [item, ...distractors].sort(() => Math.random() - 0.5);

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

  /* ==================== SUBJECT 3: CHINESE DRAGON (K2 SIMPLIFIED) ==================== */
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
    m.cardRevealed = false;
    const stage = $('stageContent');

    if (m.mode === 'study') {
      const renderCard = () => {
        stage.innerHTML = `
          <div class="study-card-wrap">
            <div class="study-card">
              <div style="font-size:13px; font-weight:800; color:#fda4af; text-transform:uppercase; letter-spacing:1px;">
                ${escapeHtml(item.category || 'K2 Chinese')}
              </div>
              <div class="big-emoji">${escapeHtml(item.emoji || '🐉')}</div>
              <div class="hanzi-display">${escapeHtml(item.hanzi)}</div>

              <div class="chinese-reveal-box" id="chnRevealBox" role="button" tabindex="0">
                ${m.cardRevealed ? `
                  <div class="pinyin-text">${escapeHtml(item.pinyin)}</div>
                  <div class="english-meaning">${escapeHtml(item.english)}</div>
                ` : `
                  <div class="tap-hint">👆 Tap to see Pinyin & English meaning</div>
                `}
              </div>

              <div class="action-btn-row">
                <button class="hero-btn primary" id="chnSpeakNormal">🔊 Say It</button>
                <button class="hero-btn gold" id="chnSpeakSlow">🐢 Slow</button>
                <button class="hero-btn success" id="chnGotItBtn">⭐ Got It!</button>
              </div>
            </div>
          </div>
        `;

        $('chnRevealBox').addEventListener('click', () => {
          HeroSound.tap();
          m.cardRevealed = !m.cardRevealed;
          renderCard();
        });
        $('chnSpeakNormal').addEventListener('click', () => HeroSpeech.speak(item.hanzi, 'zh-CN', 0.92));
        $('chnSpeakSlow').addEventListener('click', () => HeroSpeech.speak(item.hanzi, 'zh-CN', 0.62));
        $('chnGotItBtn').addEventListener('click', () => {
          HeroSpeech.speak(item.hanzi, 'zh-CN', 0.92);
          markStepSuccess(`🐉 太棒了! ${item.hanzi} (${item.english})`);
        });
      };

      renderCard();
      setTimeout(() => HeroSpeech.speak(item.hanzi, 'zh-CN', 0.88), 260);
    } else {
      // Listen & Blast Quiz
      const showPic = Boolean(state.config.chineseShowPicture);
      const showPinyin = Boolean(state.config.chineseShowPinyinInQuiz);

      const distractors = pool
        .filter((x) => x.id !== item.id)
        .sort(() => Math.random() - 0.5)
        .slice(0, 2);
      const options = [item, ...distractors].sort(() => Math.random() - 0.5);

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

  /* ==================== MEGATRON BOSS BATTLE FINALE ==================== */
  function launchBossBattle() {
    const m = state.mission;
    if (!m) return;
    const hero = getSelectedHero();
    state.bossHits = 0;

    $('bossTitle').textContent = '⚡ ENERGON FULL! ⚡';
    $('bossSubtitle').textContent = `Tap 3 times to unleash ${hero.attackName}`;
    $('bossHeroArt').innerHTML = renderCharacterHTML(hero);
    $('bossVillainArt').innerHTML = renderCharacterHTML(m.villain);
    $('bossVillainWrap').classList.remove('defeated');
    $('bossHpFill').style.width = '100%';
    $('kickMegaBtn').classList.remove('hidden');
    $('kickMegaBtn').textContent = `⚡ KICK ${m.villain.name.toUpperCase()}! ⚡`;
    $('victoryActions').classList.add('hidden');
    $('bossOverlay').classList.remove('hidden');

    HeroSpeech.speak(`Energon full! Kick ${m.villain.name}!`, 'en-US', 1.0);
  }

  function handleBossKick() {
    const m = state.mission;
    if (!m) return;
    const hero = getSelectedHero();
    state.bossHits++;
    HeroSound.kick();

    // Animate hero dash + comic POW/ZAP/BOOM
    const boomWords = ['POW!', 'ZAP!', 'MEGA BOOM!'];
    const boom = $('comicBoom');
    boom.textContent = boomWords[Math.min(state.bossHits - 1, 2)];
    boom.classList.remove('pop');
    void boom.offsetWidth;
    boom.classList.add('pop');

    const heroEl = $('bossHeroArt');
    heroEl.style.transform = 'translateX(36px) scale(1.18)';
    setTimeout(() => { heroEl.style.transform = ''; }, 200);

    const hpLeft = Math.max(0, Math.round(((3 - state.bossHits) / 3) * 100));
    $('bossHpFill').style.width = hpLeft + '%';

    if (state.bossHits >= 3) {
      $('kickMegaBtn').classList.add('hidden');
      $('bossVillainWrap').classList.add('defeated');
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
          : (m.subject === 'english' ? `Tier ${state.config.englishTier}` : `Cat: ${state.config.chineseCategory}`),
        correct: m.firstTryCorrect,
        total: m.total,
        energonEarned: earned,
        durationSec,
        heroUsed: hero.name,
        totalEnergon: state.config.totalEnergon,
        megatronDefeats: state.config.megatronDefeats
      };

      state.scores.unshift(scoreEntry);
      saveState();
      renderHeader();

      // Queue or send scorecard to private Google Sheet
      SYNC.enqueueOrSend('logScore', scoreEntry);

      const childName = state.config.childName || 'Atharva';
      $('bossTitle').textContent = `🏆 ${m.villain.name.toUpperCase()} DEFEATED!`;
      $('bossSubtitle').textContent = `Way to go, Commander ${childName}! +${earned} Energon 🧊${bonus ? ' (Perfect Streak Bonus!)' : ''}`;
      $('victoryActions').classList.remove('hidden');

      HeroSpeech.speak(`Victory! Way to go, ${childName}!`, 'en-US', 1.0);
    }
  }

  function spawnConfetti() {
    const colors = ['#facc15', '#38bdf8', '#ef4444', '#22c55e', '#a855f7', '#fb923c'];
    for (let i = 0; i < 48; i++) {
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
        When you're ready for Phase 2, these timed movement missions will award the exact same Energon Cubes to unlock heroes and battle Megatron!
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
      if (!opened) {
        showToast('Hold 🔒 for 1 second to open Parent Zone');
      }
    };

    btn.addEventListener('pointerdown', startHold);
    btn.addEventListener('pointerup', cancelHold);
    btn.addEventListener('pointerleave', () => {
      clearTimeout(holdTimer);
      btn.classList.remove('holding');
    });
    btn.addEventListener('pointercancel', () => {
      clearTimeout(holdTimer);
      btn.classList.remove('holding');
    });
  }

  function openPinModal() {
    state.pinBuffer = '';
    $('pinError').textContent = '';
    renderPinDots();
    renderPinPad();
    $('pinModal').classList.remove('hidden');
  }

  function renderPinDots() {
    const dots = $('pinDots').querySelectorAll('.pin-dot');
    dots.forEach((d, i) => d.classList.toggle('filled', i < state.pinBuffer.length));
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
          <h4>🤖 Hero Squad & Rewards</h4>
          <div style="display:flex; gap:12px; flex-wrap:wrap; align-items:center;">
            <label style="display:flex; align-items:center; gap:8px; font-weight:800; cursor:pointer;">
              <input type="checkbox" id="pUnlockAll" ${state.config.unlockAllHeroes ? 'checked' : ''} style="width:20px; height:20px;" />
              Unlock All Heroes Right Away (T-Rex, X-Claw, Fantastic 4, Rocket)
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
        if (pin.length !== 4) {
          showToast('PIN must be exactly 4 digits');
          return;
        }
        saveConfigAndSync({ childName: name, pin }, 'Profile saved!');
      });

      $('pUnlockAll').addEventListener('change', (e) => {
        saveConfigAndSync({ unlockAllHeroes: e.target.checked }, e.target.checked ? 'All Heroes Unlocked!' : 'Unlock progress restored');
      });

      $('pBonusEnergon').addEventListener('click', () => {
        const next = Number(state.config.totalEnergon || 0) + 10;
        saveConfigAndSync({ totalEnergon: next }, '+10 Bonus Energon Awarded!');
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
      const categories = ['all', ...Array.from(new Set(getAllChineseWords().map((w) => w.category)))];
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
          <h4>📖 English & 🐉 Chinese Settings</h4>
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
                ${categories.map((c) => `
                  <option value="${escapeHtml(c)}" ${state.config.chineseCategory === c ? 'selected' : ''}>
                    ${c === 'all' ? 'All K2 Topics' : escapeHtml(c)}
                  </option>
                `).join('')}
              </select>
            </div>
            <div class="form-field full" style="gap:10px;">
              <label style="display:flex; align-items:center; gap:10px; color:#f8fafc; font-size:15px; cursor:pointer;">
                <input type="checkbox" id="pChnPic" ${state.config.chineseShowPicture ? 'checked' : ''} style="width:20px; height:20px;" />
                Show Picture/Emoji Hints in Chinese Quiz (Uncheck for Hanzi-Only recognition)
              </label>
              <label style="display:flex; align-items:center; gap:10px; color:#f8fafc; font-size:15px; cursor:pointer;">
                <input type="checkbox" id="pChnPinyin" ${state.config.chineseShowPinyinInQuiz ? 'checked' : ''} style="width:20px; height:20px;" />
                Show Pinyin on Chinese Quiz Cards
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
          chineseShowPicture: $('pChnPic').checked,
          chineseShowPinyinInQuiz: $('pChnPinyin').checked
        }, 'Learning controls updated!');
      });
    }

    else if (tab === 'words') {
      body.innerHTML = `
        <div class="parent-box">
          <h4>➕ Add Custom English Word (Syncs to Google Sheet)</h4>
          <div class="form-grid">
            <div class="form-field">
              <label>Word or Short Phrase</label>
              <input type="text" id="addEngWord" placeholder="e.g. shield" />
            </div>
            <div class="form-field">
              <label>Phonics Chunks (use hyphens)</label>
              <input type="text" id="addEngChunks" placeholder="e.g. sh-ie-ld" />
            </div>
            <div class="form-field">
              <label>SK Tier</label>
              <select id="addEngTier">
                <option value="1">Tier 1 (CVC)</option>
                <option value="2" selected>Tier 2 (Blends/Digraphs)</option>
                <option value="3">Tier 3 (Magic-E/Long)</option>
                <option value="4">Tier 4 (Sight/Phrase)</option>
              </select>
            </div>
            <div class="form-field">
              <label>Emoji Picture</label>
              <input type="text" id="addEngEmoji" value="🛡️" />
            </div>
          </div>
          <button class="hero-btn primary" id="btnAddEng" style="padding:10px 18px; font-size:15px;">➕ Add English Word</button>

          ${state.customEnglish.length ? `
            <div style="margin-top:12px; font-size:13px; color:#94a3b8; font-weight:800;">Your Custom English Words (${state.customEnglish.length}):</div>
            <div class="word-list-scroll" style="margin-top:6px;">
              ${state.customEnglish.map((w) => `
                <div class="word-row">
                  <span>${escapeHtml(w.emoji)} <strong>${escapeHtml(w.word)}</strong> (${escapeHtml(w.chunks)}) • T${w.tier}</span>
                  <button class="del-small" data-del-eng="${escapeHtml(w.id)}">Remove</button>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>

        <div class="parent-box">
          <h4>➕ Add Custom Chinese Word / Phrase (Syncs to Google Sheet)</h4>
          <div class="form-grid">
            <div class="form-field">
              <label>Simplified Hanzi</label>
              <input type="text" id="addChnHanzi" placeholder="e.g. 变形金刚" />
            </div>
            <div class="form-field">
              <label>Pinyin (with tones)</label>
              <input type="text" id="addChnPinyin" placeholder="e.g. biàn xíng jīn gāng" />
            </div>
            <div class="form-field">
              <label>English Meaning</label>
              <input type="text" id="addChnEng" placeholder="e.g. Transformers" />
            </div>
            <div class="form-field">
              <label>Emoji</label>
              <input type="text" id="addChnEmoji" value="🤖" />
            </div>
          </div>
          <button class="hero-btn gold" id="btnAddChn" style="padding:10px 18px; font-size:15px;">➕ Add Chinese Word</button>

          ${state.customChinese.length ? `
            <div style="margin-top:12px; font-size:13px; color:#94a3b8; font-weight:800;">Your Custom Chinese Words (${state.customChinese.length}):</div>
            <div class="word-list-scroll" style="margin-top:6px;">
              ${state.customChinese.map((w) => `
                <div class="word-row">
                  <span>${escapeHtml(w.emoji)} <strong>${escapeHtml(w.hanzi)}</strong> (${escapeHtml(w.pinyin)}) — ${escapeHtml(w.english)}</span>
                  <button class="del-small" data-del-chn="${escapeHtml(w.id)}">Remove</button>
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
          <h4>🔗 Private Google Sheets Pairing (Apps Script)</h4>
          <div class="form-field">
            <label>Google Apps Script Web App URL</label>
            <input type="url" id="pSheetUrl" placeholder="https://script.google.com/macros/s/.../exec" value="${escapeHtml(creds.url || '')}" />
          </div>
          <div class="form-field">
            <label>Secret Access Key (Matches ACCESS_KEY in Code.gs)</label>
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
                  <tr><th>Time</th><th>Subject</th><th>Level</th><th>1st-Try</th><th>Energon</th></tr>
                </thead>
                <tbody>
                  ${state.scores.slice(0, 15).map((s) => `
                    <tr>
                      <td>${s.timestamp ? new Date(s.timestamp).toLocaleString([], { month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' }) : '-'}</td>
                      <td><strong>${escapeHtml(s.subject)}</strong></td>
                      <td>${escapeHtml(s.level)}</td>
                      <td>${s.correct}/${s.total}</td>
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
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, sx, sy, side, side, 0, 0, maxSize, maxSize);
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
          unlockAllHeroes: bool(c.unlockAllHeroes, state.config.unlockAllHeroes)
        };
      }

      if (Array.isArray(data.englishWords)) {
        state.customEnglish = data.englishWords.map((r) => ({
          id: String(r.ID),
          word: String(r.Word),
          chunks: String(r.PhonicsChunks || r.Word),
          tier: Number(r.Tier || 1),
          emoji: String(r.Emoji || '⭐')
        }));
      }

      if (Array.isArray(data.chineseWords)) {
        state.customChinese = data.chineseWords.map((r) => ({
          id: String(r.ID),
          hanzi: String(r.Hanzi),
          pinyin: String(r.Pinyin || ''),
          english: String(r.English || ''),
          category: String(r.Category || 'Custom'),
          emoji: String(r.Emoji || '🌟')
        }));
      }

      if (Array.isArray(data.recentScores) && data.recentScores.length) {
        state.scores = data.recentScores.map((r) => ({
          timestamp: r.Timestamp,
          section: r.Section,
          subject: r.Subject,
          mode: r.Mode,
          level: r.Level,
          correct: r.Correct,
          total: r.Total,
          energonEarned: r.EnergonEarned,
          durationSec: r.DurationSec,
          heroUsed: r.HeroUsed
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

    // Launch Mission Cards
    document.querySelectorAll('[data-launch]').forEach((btn) => {
      btn.addEventListener('click', () => startMission(btn.dataset.launch));
    });

    // Portal 2 Preview
    $('portal2Btn').addEventListener('click', openPhase2Preview);

    // Back to HQ
    $('missionBackBtn').addEventListener('click', exitMission);

    // Boss Battle Controls
    $('kickMegaBtn').addEventListener('click', handleBossKick);
    $('playAgainBtn').addEventListener('click', () => {
      const subj = state.mission ? state.mission.subject : 'maths';
      const prevMode = state.mission ? state.mission.mode : null;
      startMission(subj, prevMode);
    });
    $('returnHqBtn').addEventListener('click', exitMission);

    // Modal Closers
    document.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => {
        HeroSound.tap();
        $(btn.dataset.close).classList.add('hidden');
      });
    });

    // Parent Tabs
    $('parentTabs').querySelectorAll('.ptab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        HeroSound.tap();
        renderParentTab(btn.dataset.ptab);
      });
    });

    // Register Service Worker for Offline iOS PWA
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    // Background Sync on Startup & Reconnect
    window.addEventListener('online', () => {
      SYNC.flushQueue().then(() => pullFromCloud(false));
    });
    pullFromCloud(false);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
