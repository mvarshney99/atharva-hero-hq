/* ==========================================================================
   ATHARVA'S HERO HQ — Default Characters, SK English & K2 Chinese Decks
   ========================================================================== */

window.HERO_DATA = (() => {
  const DEFAULT_CONFIG = {
    childName: 'Atharva',
    pin: '1234',
    totalEnergon: 0,
    megatronDefeats: 0,
    selectedHeroId: 'optimus',
    mathTier: 1,              // 1: <=50 no regroup, 2: <=50 bridge 10, 3: 2d±2d no regroup, 4: 2d±2d regroup
    mathMaxCap: 50,           // 20 | 50 | 100
    mathOperation: 'mixed',   // 'add' | 'sub' | 'mixed'
    mathInputMode: 'keypad',  // 'keypad' | 'choices'
    englishTier: 'all',       // 'all' | '1' | '2' | '3' | '4'
    chineseShowPicture: true, // true = Hanzi + Emoji; false = Hanzi-only
    chineseShowPinyinInQuiz: false,
    chineseCategory: 'all',
    hindiCategory: 'all',
    parentApproveBtn: false,
    unlockAllHeroes: false
  };

  /* -------------------- COMIC-GRADE VECTOR HERO ART -------------------- */
  const HEROES = [
    {
      id: 'optimus',
      name: 'Optimus Prime',
      shortName: 'Optimus',
      theme: 'Transformers',
      unlockCost: 0,
      color: '#ef4444',
      accent: '#2563eb',
      attackName: 'PRIME SHIELD BASH!',
      imageFile: 'optimus.png',
      svg: `
        <svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg" class="hero-svg">
          <defs>
            <linearGradient id="opRed" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#ff4d4d"/><stop offset="100%" stop-color="#b91c1c"/>
            </linearGradient>
            <linearGradient id="opBlue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#3b82f6"/><stop offset="100%" stop-color="#1d4ed8"/>
            </linearGradient>
            <linearGradient id="opMetal" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#f1f5f9"/><stop offset="100%" stop-color="#94a3b8"/>
            </linearGradient>
            <linearGradient id="opGlass" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#7dd3fc"/><stop offset="100%" stop-color="#0284c7"/>
            </linearGradient>
          </defs>
          <!-- Energy Aura -->
          <circle cx="90" cy="95" r="74" fill="rgba(59,130,246,0.16)"/>
          <!-- Smokestacks -->
          <rect x="26" y="48" width="12" height="54" rx="4" fill="url(#opMetal)" stroke="#1e293b" stroke-width="3"/>
          <rect x="142" y="48" width="12" height="54" rx="4" fill="url(#opMetal)" stroke="#1e293b" stroke-width="3"/>
          <!-- Shoulders & Chest -->
          <path d="M32 104 L148 104 L158 164 L22 164 Z" fill="url(#opRed)" stroke="#1e293b" stroke-width="4" stroke-linejoin="round"/>
          <!-- Windshield Chest Plates -->
          <rect x="44" y="114" width="38" height="28" rx="4" fill="url(#opGlass)" stroke="#1e293b" stroke-width="3"/>
          <rect x="98" y="114" width="38" height="28" rx="4" fill="url(#opGlass)" stroke="#1e293b" stroke-width="3"/>
          <!-- Matrix Core -->
          <polygon points="90,118 98,128 90,138 82,128" fill="#38bdf8" stroke="#facc15" stroke-width="2.5"/>
          <!-- Grill Abdomen -->
          <rect x="72" y="146" width="36" height="18" rx="3" fill="url(#opMetal)" stroke="#1e293b" stroke-width="2.5"/>
          <line x1="78" y1="152" x2="102" y2="152" stroke="#475569" stroke-width="2.5"/>
          <line x1="78" y1="158" x2="102" y2="158" stroke="#475569" stroke-width="2.5"/>
          <!-- Head Helmet -->
          <rect x="44" y="42" width="12" height="44" rx="4" fill="url(#opBlue)" stroke="#1e293b" stroke-width="3"/>
          <rect x="124" y="42" width="12" height="44" rx="4" fill="url(#opBlue)" stroke="#1e293b" stroke-width="3"/>
          <polygon points="48,34 56,14 60,38" fill="url(#opBlue)" stroke="#1e293b" stroke-width="2.5"/>
          <polygon points="132,34 124,14 120,38" fill="url(#opBlue)" stroke="#1e293b" stroke-width="2.5"/>
          <path d="M54 34 Q90 22 126 34 L128 92 Q90 108 52 92 Z" fill="url(#opBlue)" stroke="#1e293b" stroke-width="4"/>
          <!-- Center Crest -->
          <polygon points="82,24 98,24 95,62 85,62" fill="url(#opMetal)" stroke="#1e293b" stroke-width="2.5"/>
          <!-- Glowing Blue Optics -->
          <polygon points="62,58 83,62 81,70 63,68" fill="#38bdf8" stroke="#0c4a6e" stroke-width="2"/>
          <polygon points="118,58 97,62 99,70 117,68" fill="#38bdf8" stroke="#0c4a6e" stroke-width="2"/>
          <!-- Iconic Silver Mouthplate -->
          <polygon points="62,74 90,68 118,74 114,98 90,104 66,98" fill="url(#opMetal)" stroke="#1e293b" stroke-width="3"/>
          <line x1="90" y1="69" x2="90" y2="103" stroke="#64748b" stroke-width="2.5"/>
          <line x1="68" y1="84" x2="86" y2="82" stroke="#64748b" stroke-width="2"/>
          <line x1="112" y1="84" x2="94" y2="82" stroke="#64748b" stroke-width="2"/>
        </svg>`
    },
    {
      id: 'bumblebee',
      name: 'Bumblebee',
      shortName: 'Bumblebee',
      theme: 'Transformers',
      unlockCost: 0,
      color: '#facc15',
      accent: '#1e293b',
      attackName: 'STINGER TURBO BLAST!',
      imageFile: 'bumblebee.png',
      svg: `
        <svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg" class="hero-svg">
          <defs>
            <linearGradient id="beeYel" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fde047"/><stop offset="100%" stop-color="#eab308"/>
            </linearGradient>
            <linearGradient id="beeDark" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#334155"/><stop offset="100%" stop-color="#0f172a"/>
            </linearGradient>
          </defs>
          <circle cx="90" cy="95" r="74" fill="rgba(250,204,21,0.18)"/>
          <!-- Door Wings -->
          <polygon points="36,108 10,74 28,62 56,96" fill="url(#beeYel)" stroke="#0f172a" stroke-width="3.5"/>
          <polygon points="144,108 170,74 152,62 124,96" fill="url(#beeYel)" stroke="#0f172a" stroke-width="3.5"/>
          <!-- Car Hood Chest -->
          <path d="M36 106 L144 106 L152 164 L28 164 Z" fill="url(#beeYel)" stroke="#0f172a" stroke-width="4" stroke-linejoin="round"/>
          <!-- Racing Stripes -->
          <rect x="64" y="108" width="14" height="54" fill="#0f172a"/>
          <rect x="102" y="108" width="14" height="54" fill="#0f172a"/>
          <!-- Chest Headlights -->
          <ellipse cx="47" cy="126" rx="10" ry="6" fill="#e0f2fe" stroke="#0f172a" stroke-width="2.5"/>
          <ellipse cx="133" cy="126" rx="10" ry="6" fill="#e0f2fe" stroke="#0f172a" stroke-width="2.5"/>
          <!-- Scout Horns -->
          <polygon points="56,42 40,16 68,32" fill="url(#beeYel)" stroke="#0f172a" stroke-width="3.5"/>
          <polygon points="124,42 140,16 112,32" fill="url(#beeYel)" stroke="#0f172a" stroke-width="3.5"/>
          <!-- Helmet -->
          <path d="M52 40 Q90 20 128 40 L132 82 Q90 106 48 82 Z" fill="url(#beeYel)" stroke="#0f172a" stroke-width="4"/>
          <rect x="83" y="26" width="14" height="24" rx="4" fill="#0f172a"/>
          <!-- Face Inner Armor -->
          <path d="M60 56 L120 56 L114 90 Q90 100 66 90 Z" fill="url(#beeDark)" stroke="#0f172a" stroke-width="2.5"/>
          <!-- Bright Friendly Blue Optics -->
          <circle cx="74" cy="68" r="9" fill="#38bdf8" stroke="#0284c7" stroke-width="2"/>
          <circle cx="72" cy="66" r="3" fill="#ffffff"/>
          <circle cx="106" cy="68" r="9" fill="#38bdf8" stroke="#0284c7" stroke-width="2"/>
          <circle cx="104" cy="66" r="3" fill="#ffffff"/>
          <!-- Speaker Mouth Grill -->
          <rect x="78" y="83" width="24" height="10" rx="5" fill="#94a3b8" stroke="#0f172a" stroke-width="2"/>
          <line x1="84" y1="84" x2="84" y2="92" stroke="#0f172a" stroke-width="2"/>
          <line x1="90" y1="84" x2="90" y2="92" stroke="#0f172a" stroke-width="2"/>
          <line x1="96" y1="84" x2="96" y2="92" stroke="#0f172a" stroke-width="2"/>
        </svg>`
    },
    {
      id: 'trex',
      name: 'T-Rex Titan',
      shortName: 'T-Rex',
      theme: 'Dinosaurs',
      unlockCost: 10,
      color: '#22c55e',
      accent: '#15803d',
      attackName: 'MEGA DINO CHOMP!',
      imageFile: 'trex.png',
      svg: `
        <svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg" class="hero-svg">
          <defs>
            <linearGradient id="dinoGrn" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#4ade80"/><stop offset="100%" stop-color="#15803d"/>
            </linearGradient>
            <linearGradient id="dinoBelly" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#bef264"/><stop offset="100%" stop-color="#84cc16"/>
            </linearGradient>
          </defs>
          <circle cx="90" cy="95" r="74" fill="rgba(34,197,94,0.18)"/>
          <!-- Neck & Back Spikes -->
          <polygon points="48,54 34,46 44,68" fill="#facc15" stroke="#14532d" stroke-width="2.5"/>
          <polygon points="42,76 26,72 38,92" fill="#facc15" stroke="#14532d" stroke-width="2.5"/>
          <polygon points="38,100 22,100 36,118" fill="#facc15" stroke="#14532d" stroke-width="2.5"/>
          <!-- Body -->
          <path d="M40 94 Q34 140 46 168 L118 168 Q112 130 98 106 Z" fill="url(#dinoGrn)" stroke="#14532d" stroke-width="4"/>
          <path d="M74 114 Q96 132 100 166 L76 166 Q70 138 66 118 Z" fill="url(#dinoBelly)"/>
          <!-- Roaring T-Rex Head -->
          <path d="M46 46 Q68 20 120 26 L156 44 Q162 56 150 66 L104 72 L144 88 Q146 104 124 106 L62 102 Q40 88 46 46 Z" fill="url(#dinoGrn)" stroke="#14532d" stroke-width="4" stroke-linejoin="round"/>
          <!-- Open Mouth Interior -->
          <path d="M98 72 L148 64 L138 86 L98 84 Z" fill="#dc2626"/>
          <!-- Sharp White Teeth -->
          <polygon points="108,71 114,81 120,69" fill="#ffffff" stroke="#14532d" stroke-width="1.5"/>
          <polygon points="122,68 128,79 134,67" fill="#ffffff" stroke="#14532d" stroke-width="1.5"/>
          <polygon points="136,66 142,76 146,65" fill="#ffffff" stroke="#14532d" stroke-width="1.5"/>
          <polygon points="116,86 121,77 126,86" fill="#ffffff" stroke="#14532d" stroke-width="1.5"/>
          <polygon points="130,87 135,78 140,87" fill="#ffffff" stroke="#14532d" stroke-width="1.5"/>
          <!-- Fierce Amber Eye -->
          <circle cx="96" cy="46" r="11" fill="#facc15" stroke="#14532d" stroke-width="3"/>
          <ellipse cx="98" cy="46" rx="3.5" ry="7.5" fill="#0f172a"/>
          <circle cx="94" cy="43" r="2.5" fill="#ffffff"/>
          <!-- Brow Ridge & Nostril -->
          <path d="M80 34 Q96 28 112 36" fill="none" stroke="#14532d" stroke-width="4" stroke-linecap="round"/>
          <circle cx="144" cy="44" r="3" fill="#14532d"/>
          <!-- Tiny Fierce Claws -->
          <path d="M104 128 L128 130 L122 142" fill="none" stroke="#14532d" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M104 128 L128 130 L122 142" fill="none" stroke="#4ade80" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`
    },
    {
      id: 'wolverine',
      name: 'X-Claw',
      shortName: 'X-Claw',
      theme: 'X-Men',
      unlockCost: 20,
      color: '#eab308',
      accent: '#2563eb',
      attackName: 'X-CLAW SUPER SLASH!',
      imageFile: 'wolverine.png',
      svg: `
        <svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg" class="hero-svg">
          <defs>
            <linearGradient id="xYel" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fde047"/><stop offset="100%" stop-color="#ca8a04"/>
            </linearGradient>
            <linearGradient id="xClaw" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#94a3b8"/>
            </linearGradient>
          </defs>
          <circle cx="90" cy="95" r="74" fill="rgba(234,179,8,0.18)"/>
          <!-- Suit Shoulders -->
          <path d="M30 112 L150 112 L160 166 L20 166 Z" fill="url(#xYel)" stroke="#0f172a" stroke-width="4"/>
          <polygon points="30,112 62,112 52,164 20,164" fill="#2563eb" stroke="#0f172a" stroke-width="3"/>
          <polygon points="150,112 118,112 128,164 160,164" fill="#2563eb" stroke="#0f172a" stroke-width="3"/>
          <!-- X Belt Emblem -->
          <circle cx="90" cy="148" r="14" fill="#dc2626" stroke="#0f172a" stroke-width="3"/>
          <path d="M82 140 L98 156 M98 140 L82 156" stroke="#facc15" stroke-width="4" stroke-linecap="round"/>
          <!-- Iconic Winged Mask -->
          <path d="M52 60 L26 24 L68 42 Q90 32 112 42 L154 24 L128 60 L124 96 Q90 114 56 96 Z" fill="url(#xYel)" stroke="#0f172a" stroke-width="4" stroke-linejoin="round"/>
          <!-- Black Mask Fins -->
          <path d="M52 60 L26 24 L66 48 L82 72 L56 76 Z" fill="#0f172a"/>
          <path d="M128 60 L154 24 L114 48 L98 72 L124 76 Z" fill="#0f172a"/>
          <!-- Intense White Hero Eyes -->
          <polygon points="62,62 82,68 78,74 60,70" fill="#ffffff"/>
          <polygon points="118,62 98,68 102,74 120,70" fill="#ffffff"/>
          <!-- Lower Face -->
          <path d="M64 80 L116 80 L112 98 Q90 112 68 98 Z" fill="#fed7aa" stroke="#0f172a" stroke-width="2.5"/>
          <path d="M78 92 Q90 96 102 92" fill="none" stroke="#0f172a" stroke-width="3.5" stroke-linecap="round"/>
          <!-- 3 Gleaming Adamantium Claws -->
          <polygon points="134,126 168,72 144,132" fill="url(#xClaw)" stroke="#1e293b" stroke-width="2.5"/>
          <polygon points="142,134 174,84 152,140" fill="url(#xClaw)" stroke="#1e293b" stroke-width="2.5"/>
          <polygon points="148,144 176,100 156,150" fill="url(#xClaw)" stroke="#1e293b" stroke-width="2.5"/>
        </svg>`
    },
    {
      id: 'thing',
      name: 'Cosmic Four',
      shortName: 'Fantastic 4',
      theme: 'Fantastic Four',
      unlockCost: 30,
      color: '#f97316',
      accent: '#0284c7',
      attackName: 'COSMIC ROCK SMASH!',
      imageFile: 'thing.png',
      svg: `
        <svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg" class="hero-svg">
          <defs>
            <linearGradient id="f4Rock" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fb923c"/><stop offset="100%" stop-color="#c2410c"/>
            </linearGradient>
            <linearGradient id="f4Blue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0369a1"/>
            </linearGradient>
          </defs>
          <circle cx="90" cy="95" r="74" fill="rgba(56,189,248,0.2)"/>
          <!-- Cosmic Suit & 4 Badge -->
          <path d="M24 106 L156 106 L164 168 L16 168 Z" fill="url(#f4Blue)" stroke="#0f172a" stroke-width="4"/>
          <circle cx="90" cy="138" r="22" fill="#ffffff" stroke="#0f172a" stroke-width="3.5"/>
          <text x="90" y="148" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="30" font-weight="900" fill="#0284c7">4</text>
          <!-- Craggy Rock Head -->
          <polygon points="56,36 74,24 106,24 126,38 134,64 128,96 104,108 76,108 52,96 46,64" fill="url(#f4Rock)" stroke="#431407" stroke-width="4" stroke-linejoin="round"/>
          <!-- Stone Plate Cracks -->
          <path d="M74 24 L78 48 M106 24 L102 48 M46 64 L64 62 M134 64 L116 62 M58 94 L72 82 M122 94 L108 82" stroke="#7c2d12" stroke-width="3"/>
          <!-- Heavy Rock Brow -->
          <path d="M54 54 L90 60 L126 54" fill="none" stroke="#431407" stroke-width="6" stroke-linecap="round"/>
          <!-- Bright Blue Hero Eyes -->
          <ellipse cx="73" cy="66" rx="8" ry="6" fill="#38bdf8" stroke="#0f172a" stroke-width="2"/>
          <circle cx="73" cy="66" r="3" fill="#0f172a"/>
          <ellipse cx="107" cy="66" rx="8" ry="6" fill="#38bdf8" stroke="#0f172a" stroke-width="2"/>
          <circle cx="107" cy="66" r="3" fill="#0f172a"/>
          <!-- Confident Grin -->
          <path d="M68 86 Q90 98 112 86" fill="none" stroke="#431407" stroke-width="4" stroke-linecap="round"/>
        </svg>`
    },
    {
      id: 'rocket',
      name: 'Star Rocket',
      shortName: 'Space Rocket',
      theme: 'Space',
      unlockCost: 40,
      color: '#38bdf8',
      accent: '#f43f5e',
      attackName: 'SUPERNOVA BLASTOFF!',
      imageFile: 'rocket.png',
      svg: `
        <svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg" class="hero-svg">
          <defs>
            <linearGradient id="rkBody" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#f8fafc"/><stop offset="100%" stop-color="#cbd5e1"/>
            </linearGradient>
            <linearGradient id="rkFire" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#f97316"/><stop offset="100%" stop-color="#dc2626"/>
            </linearGradient>
          </defs>
          <circle cx="90" cy="95" r="74" fill="rgba(139,92,246,0.2)"/>
          <!-- Stars -->
          <circle cx="34" cy="44" r="4" fill="#fde047"/>
          <circle cx="148" cy="54" r="5" fill="#38bdf8"/>
          <circle cx="142" cy="134" r="3.5" fill="#fde047"/>
          <!-- Thruster Flame -->
          <path d="M72 134 Q90 178 108 134 Z" fill="url(#rkFire)"/>
          <path d="M80 134 Q90 160 100 134 Z" fill="#fef9c3"/>
          <!-- Fins -->
          <path d="M58 96 L32 136 L64 128 Z" fill="#ef4444" stroke="#0f172a" stroke-width="3.5" stroke-linejoin="round"/>
          <path d="M122 96 L148 136 L116 128 Z" fill="#ef4444" stroke="#0f172a" stroke-width="3.5" stroke-linejoin="round"/>
          <!-- Rocket Hull -->
          <path d="M90 14 Q128 54 120 134 L60 134 Q52 54 90 14 Z" fill="url(#rkBody)" stroke="#0f172a" stroke-width="4"/>
          <!-- Nose Cone -->
          <path d="M90 14 Q109 34 115 54 L65 54 Q71 34 90 14 Z" fill="#ef4444" stroke="#0f172a" stroke-width="3.5"/>
          <!-- Glowing Space Window -->
          <circle cx="90" cy="84" r="20" fill="#38bdf8" stroke="#0f172a" stroke-width="4"/>
          <circle cx="84" cy="78" r="6" fill="rgba(255,255,255,0.7)"/>
          <!-- Booster Nozzle -->
          <rect x="70" y="128" width="40" height="10" rx="3" fill="#334155" stroke="#0f172a" stroke-width="3"/>
        </svg>`
    }
  ];

  /* -------------------- COMIC-GRADE VILLAIN BOSS ART -------------------- */
  const VILLAINS = [
    {
      id: 'megatron',
      name: 'Megatron',
      imageFile: 'megatron.png',
      taunt: 'Ha! Can you solve this, Atharva?',
      defeatCry: 'NOOO! MY FUSION CANNON!',
      svg: `
        <svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg" class="hero-svg">
          <defs>
            <linearGradient id="mgSteel" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#475569"/>
            </linearGradient>
            <linearGradient id="mgPurp" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#a855f7"/><stop offset="100%" stop-color="#581c87"/>
            </linearGradient>
          </defs>
          <circle cx="90" cy="95" r="74" fill="rgba(168,85,247,0.22)"/>
          <!-- Fusion Cannon on Arm -->
          <rect x="134" y="80" width="26" height="72" rx="6" fill="#1e293b" stroke="#0f172a" stroke-width="3.5"/>
          <circle cx="147" cy="94" r="7" fill="#ef4444"/>
          <!-- Armored Torso -->
          <path d="M32 106 L144 106 L152 166 L24 166 Z" fill="url(#mgSteel)" stroke="#0f172a" stroke-width="4"/>
          <!-- Decepticon-inspired Purple Crest -->
          <polygon points="74,118 90,126 106,118 100,146 90,154 80,146" fill="url(#mgPurp)" stroke="#0f172a" stroke-width="3"/>
          <!-- Iconic Megatron Helmet -->
          <path d="M44 46 Q90 12 136 46 L142 92 L122 104 L58 104 L38 92 Z" fill="url(#mgSteel)" stroke="#0f172a" stroke-width="4" stroke-linejoin="round"/>
          <!-- Dark Forehead Crest -->
          <polygon points="74,26 106,26 100,56 80,56" fill="#1e293b"/>
          <!-- Face Plate -->
          <polygon points="56,56 124,56 118,98 90,106 62,98" fill="#64748b" stroke="#0f172a" stroke-width="3"/>
          <!-- Glowing Crimson Villain Eyes -->
          <polygon points="62,64 85,70 83,76 63,72" fill="#ef4444"/>
          <polygon points="118,64 95,70 97,76 117,72" fill="#ef4444"/>
          <!-- Scowl -->
          <path d="M72 90 L90 84 L108 90" fill="none" stroke="#0f172a" stroke-width="4" stroke-linecap="round"/>
        </svg>`
    },
    {
      id: 'decepticon',
      name: 'Star-Seeker',
      imageFile: 'decepticon.png',
      taunt: 'You will never catch me!',
      defeatCry: 'MY JET WINGS! RETREAT!',
      svg: `
        <svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg" class="hero-svg">
          <circle cx="90" cy="95" r="74" fill="rgba(239,68,68,0.18)"/>
          <polygon points="44,114 8,60 48,84" fill="#9333ea" stroke="#0f172a" stroke-width="3.5"/>
          <polygon points="136,114 172,60 132,84" fill="#9333ea" stroke="#0f172a" stroke-width="3.5"/>
          <path d="M36 108 L144 108 L150 166 L30 166 Z" fill="#dc2626" stroke="#0f172a" stroke-width="4"/>
          <rect x="76" y="114" width="28" height="36" rx="4" fill="#facc15" stroke="#0f172a" stroke-width="3"/>
          <polygon points="54,40 90,18 126,40 128,94 90,108 52,94" fill="#1e293b" stroke="#0f172a" stroke-width="4"/>
          <polygon points="64,62 116,62 110,74 70,74" fill="#ef4444"/>
          <path d="M76 88 L104 88" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/>
        </svg>`
    },
    {
      id: 'drdoom',
      name: 'Dr. Doom-Bot',
      imageFile: 'drdoom.png',
      taunt: 'My armor is unstoppable!',
      defeatCry: 'IMPOSSIBLE! DEFEATED!',
      svg: `
        <svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg" class="hero-svg">
          <circle cx="90" cy="95" r="74" fill="rgba(22,163,74,0.2)"/>
          <path d="M26 112 L154 112 L162 168 L18 168 Z" fill="#15803d" stroke="#0f172a" stroke-width="4"/>
          <circle cx="54" cy="128" r="10" fill="#facc15" stroke="#0f172a" stroke-width="2.5"/>
          <circle cx="126" cy="128" r="10" fill="#facc15" stroke="#0f172a" stroke-width="2.5"/>
          <!-- Green Hood -->
          <path d="M42 52 Q90 10 138 52 L144 108 L36 108 Z" fill="#166534" stroke="#0f172a" stroke-width="4"/>
          <!-- Iron Mask -->
          <path d="M60 46 L120 46 L116 98 L90 108 L64 98 Z" fill="#cbd5e1" stroke="#0f172a" stroke-width="3.5"/>
          <polygon points="68,62 86,66 84,72 68,70" fill="#ef4444"/>
          <polygon points="112,62 94,66 96,72 112,70" fill="#ef4444"/>
          <rect x="72" y="84" width="36" height="12" rx="3" fill="#475569" stroke="#0f172a" stroke-width="2"/>
          <line x1="80" y1="84" x2="80" y2="96" stroke="#0f172a" stroke-width="2"/>
          <line x1="90" y1="84" x2="90" y2="96" stroke="#0f172a" stroke-width="2"/>
          <line x1="100" y1="84" x2="100" y2="96" stroke="#0f172a" stroke-width="2"/>
        </svg>`
    },
    {
      id: 'magneto',
      name: 'Magneto-Bot',
      imageFile: 'magneto.png',
      taunt: 'My magnetic shield will stop you!',
      defeatCry: 'MY MAGNETIC POWER IS BROKEN!',
      svg: `
        <svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg" class="hero-svg">
          <defs>
            <linearGradient id="magRed" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#e11d48"/><stop offset="100%" stop-color="#881337"/>
            </linearGradient>
            <linearGradient id="magPurp" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#9333ea"/><stop offset="100%" stop-color="#581c87"/>
            </linearGradient>
          </defs>
          <circle cx="90" cy="95" r="74" fill="rgba(225,29,72,0.22)"/>
          <!-- Cape & Armor -->
          <path d="M22 106 L158 106 L168 168 L12 168 Z" fill="url(#magPurp)" stroke="#0f172a" stroke-width="4"/>
          <path d="M44 108 L136 108 L142 166 L38 166 Z" fill="url(#magRed)" stroke="#0f172a" stroke-width="3.5"/>
          <path d="M64 114 L90 134 L116 114" fill="none" stroke="#facc15" stroke-width="5" stroke-linecap="round"/>
          <!-- Iconic Magneto Helmet -->
          <path d="M44 50 Q90 10 136 50 L138 102 L116 106 L112 72 L90 62 L68 72 L64 106 L42 102 Z" fill="url(#magRed)" stroke="#0f172a" stroke-width="4" stroke-linejoin="round"/>
          <!-- Helmet Trim -->
          <path d="M48 48 Q90 22 132 48" fill="none" stroke="url(#magPurp)" stroke-width="8" stroke-linecap="round"/>
          <!-- Shadowed Face & Glowing White Eyes -->
          <path d="M68 72 L90 62 L112 72 L112 102 Q90 112 68 102 Z" fill="#1e293b"/>
          <polygon points="72,76 86,80 84,86 72,83" fill="#ffffff"/>
          <polygon points="108,76 94,80 96,86 108,83" fill="#ffffff"/>
          <!-- Magnetic Lightning Arcs -->
          <path d="M18 64 L32 54 L26 72 L40 62" fill="none" stroke="#38bdf8" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M162 64 L148 54 L154 72 L140 62" fill="none" stroke="#38bdf8" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`
    }
  ];

  /* -------------------- SK ENGLISH STARTER DECK (60 ITEMS) -------------------- */
  const DEFAULT_ENGLISH_WORDS = [
    // Tier 1: CVC & Floss Words
    { id: 'eng_01', word: 'cat', chunks: 'c-a-t', tier: 1, emoji: '🐱' },
    { id: 'eng_02', word: 'sun', chunks: 's-u-n', tier: 1, emoji: '☀️' },
    { id: 'eng_03', word: 'hop', chunks: 'h-o-p', tier: 1, emoji: '🐰' },
    { id: 'eng_04', word: 'red', chunks: 'r-e-d', tier: 1, emoji: '🔴' },
    { id: 'eng_05', word: 'bug', chunks: 'b-u-g', tier: 1, emoji: '🐞' },
    { id: 'eng_06', word: 'bell', chunks: 'b-e-ll', tier: 1, emoji: '🔔' },
    { id: 'eng_07', word: 'duck', chunks: 'd-u-ck', tier: 1, emoji: '🦆' },
    { id: 'eng_08', word: 'hill', chunks: 'h-i-ll', tier: 1, emoji: '⛰️' },
    { id: 'eng_09', word: 'fox', chunks: 'f-o-x', tier: 1, emoji: '🦊' },
    { id: 'eng_10', word: 'jam', chunks: 'j-a-m', tier: 1, emoji: '🍓' },
    { id: 'eng_11', word: 'web', chunks: 'w-e-b', tier: 1, emoji: '🕸️' },
    { id: 'eng_12', word: 'bus', chunks: 'b-u-s', tier: 1, emoji: '🚌' },
    { id: 'eng_13', word: 'hat', chunks: 'h-a-t', tier: 1, emoji: '🎩' },
    { id: 'eng_14', word: 'pig', chunks: 'p-i-g', tier: 1, emoji: '🐷' },
    { id: 'eng_15', word: 'cup', chunks: 'c-u-p', tier: 1, emoji: '🥤' },

    // Tier 2: Digraphs & Consonant Blends
    { id: 'eng_16', word: 'ship', chunks: 'sh-i-p', tier: 2, emoji: '🚢' },
    { id: 'eng_17', word: 'chip', chunks: 'ch-i-p', tier: 2, emoji: '🍟' },
    { id: 'eng_18', word: 'thin', chunks: 'th-i-n', tier: 2, emoji: '📏' },
    { id: 'eng_19', word: 'whale', chunks: 'wh-a-le', tier: 2, emoji: '🐳' },
    { id: 'eng_20', word: 'star', chunks: 'st-ar', tier: 2, emoji: '⭐' },
    { id: 'eng_21', word: 'frog', chunks: 'fr-o-g', tier: 2, emoji: '🐸' },
    { id: 'eng_22', word: 'truck', chunks: 'tr-u-ck', tier: 2, emoji: '🚚' },
    { id: 'eng_23', word: 'clap', chunks: 'cl-a-p', tier: 2, emoji: '👏' },
    { id: 'eng_24', word: 'green', chunks: 'gr-ee-n', tier: 2, emoji: '🟢' },
    { id: 'eng_25', word: 'brush', chunks: 'br-u-sh', tier: 2, emoji: '🖌️' },
    { id: 'eng_26', word: 'clock', chunks: 'cl-o-ck', tier: 2, emoji: '⏰' },
    { id: 'eng_27', word: 'drum', chunks: 'dr-u-m', tier: 2, emoji: '🥁' },
    { id: 'eng_28', word: 'flag', chunks: 'fl-a-g', tier: 2, emoji: '🚩' },
    { id: 'eng_29', word: 'swim', chunks: 'sw-i-m', tier: 2, emoji: '🏊' },
    { id: 'eng_30', word: 'king', chunks: 'k-i-ng', tier: 2, emoji: '👑' },

    // Tier 3: Magic-E & Long Vowels
    { id: 'eng_31', word: 'cake', chunks: 'c-a-ke', tier: 3, emoji: '🎂' },
    { id: 'eng_32', word: 'space', chunks: 'sp-a-ce', tier: 3, emoji: '🌌' },
    { id: 'eng_33', word: 'bike', chunks: 'b-i-ke', tier: 3, emoji: '🚲' },
    { id: 'eng_34', word: 'rope', chunks: 'r-o-pe', tier: 3, emoji: '🪢' },
    { id: 'eng_35', word: 'cube', chunks: 'c-u-be', tier: 3, emoji: '🧊' },
    { id: 'eng_36', word: 'tree', chunks: 'tr-ee', tier: 3, emoji: '🌳' },
    { id: 'eng_37', word: 'rain', chunks: 'r-ai-n', tier: 3, emoji: '🌧️' },
    { id: 'eng_38', word: 'boat', chunks: 'b-oa-t', tier: 3, emoji: '⛵' },
    { id: 'eng_39', word: 'moon', chunks: 'm-oo-n', tier: 3, emoji: '🌙' },
    { id: 'eng_40', word: 'kite', chunks: 'k-i-te', tier: 3, emoji: '🪁' },
    { id: 'eng_41', word: 'fire', chunks: 'f-i-re', tier: 3, emoji: '🔥' },
    { id: 'eng_42', word: 'hero', chunks: 'he-ro', tier: 3, emoji: '🦸' },
    { id: 'eng_43', word: 'blue', chunks: 'bl-ue', tier: 3, emoji: '🔵' },
    { id: 'eng_44', word: 'bone', chunks: 'b-o-ne', tier: 3, emoji: '🦴' },
    { id: 'eng_45', word: 'cape', chunks: 'c-a-pe', tier: 3, emoji: '🦸‍♂️' },

    // Tier 4: SK Sight Words & Mini Hero Phrases
    { id: 'eng_46', word: 'they', chunks: 'th-ey', tier: 4, emoji: '👫' },
    { id: 'eng_47', word: 'said', chunks: 's-ai-d', tier: 4, emoji: '💬' },
    { id: 'eng_48', word: 'come', chunks: 'c-o-me', tier: 4, emoji: '👋' },
    { id: 'eng_49', word: 'here', chunks: 'h-e-re', tier: 4, emoji: '📍' },
    { id: 'eng_50', word: 'with', chunks: 'w-i-th', tier: 4, emoji: '🤝' },
    { id: 'eng_51', word: 'look', chunks: 'l-oo-k', tier: 4, emoji: '👀' },
    { id: 'eng_52', word: 'like', chunks: 'l-i-ke', tier: 4, emoji: '❤️' },
    { id: 'eng_53', word: 'friend', chunks: 'fr-ie-nd', tier: 4, emoji: '🧑‍🤝‍🧑' },
    { id: 'eng_54', word: 'because', chunks: 'be-cau-se', tier: 4, emoji: '💡' },
    { id: 'eng_55', word: 'play', chunks: 'pl-ay', tier: 4, emoji: '🎮' },
    { id: 'eng_56', word: 'jump', chunks: 'j-u-mp', tier: 4, emoji: '🦘' },
    { id: 'eng_57', word: 'fast', chunks: 'f-a-st', tier: 4, emoji: '⚡' },
    { id: 'eng_58', word: 'The red bot can run.', chunks: 'The-red-bot-can-run.', tier: 4, emoji: '🤖' },
    { id: 'eng_59', word: 'Look at the big dino.', chunks: 'Look-at-the-big-dino.', tier: 4, emoji: '🦖' },
    { id: 'eng_60', word: 'My hero can fly!', chunks: 'My-hero-can-fly!', tier: 4, emoji: '🚀' }
  ];

  /* -------------------- SINGAPORE K2 SIMPLIFIED CHINESE DECK (52 ITEMS) -------------------- */
  const DEFAULT_CHINESE_WORDS = [
    // Greetings & Daily Phrases
    { id: 'chn_01', hanzi: '你好', pinyin: 'nǐ hǎo', english: 'Hello', category: 'Phrases', emoji: '👋' },
    { id: 'chn_02', hanzi: '谢谢', pinyin: 'xiè xie', english: 'Thank you', category: 'Phrases', emoji: '🙏' },
    { id: 'chn_03', hanzi: '对不起', pinyin: 'duì bu qǐ', english: 'Sorry', category: 'Phrases', emoji: '😔' },
    { id: 'chn_04', hanzi: '早安', pinyin: 'zǎo ān', english: 'Good morning', category: 'Phrases', emoji: '🌅' },
    { id: 'chn_05', hanzi: '再见', pinyin: 'zài jiàn', english: 'Goodbye', category: 'Phrases', emoji: '🖐️' },
    { id: 'chn_06', hanzi: '我要喝水', pinyin: 'wǒ yào hē shuǐ', english: 'I want to drink water', category: 'Phrases', emoji: '💧' },
    { id: 'chn_07', hanzi: '请帮我', pinyin: 'qǐng bāng wǒ', english: 'Please help me', category: 'Phrases', emoji: '🤝' },
    { id: 'chn_08', hanzi: '我喜欢', pinyin: 'wǒ xǐ huan', english: 'I like...', category: 'Phrases', emoji: '❤️' },
    { id: 'chn_09', hanzi: '晚安', pinyin: 'wǎn ān', english: 'Good night', category: 'Phrases', emoji: '🌙' },
    { id: 'chn_10', hanzi: '没关系', pinyin: 'méi guān xi', english: "It's okay", category: 'Phrases', emoji: '😊' },

    // Family & People
    { id: 'chn_11', hanzi: '爸爸', pinyin: 'bà ba', english: 'Dad / Papa', category: 'Family', emoji: '👨' },
    { id: 'chn_12', hanzi: '妈妈', pinyin: 'mā ma', english: 'Mom / Mama', category: 'Family', emoji: '👩' },
    { id: 'chn_13', hanzi: '哥哥', pinyin: 'gē ge', english: 'Older brother', category: 'Family', emoji: '👦' },
    { id: 'chn_14', hanzi: '姐姐', pinyin: 'jiě jie', english: 'Older sister', category: 'Family', emoji: '👧' },
    { id: 'chn_15', hanzi: '弟弟', pinyin: 'dì di', english: 'Younger brother', category: 'Family', emoji: '🧒' },
    { id: 'chn_16', hanzi: '妹妹', pinyin: 'mèi mei', english: 'Younger sister', category: 'Family', emoji: '👧' },
    { id: 'chn_17', hanzi: '爷爷', pinyin: 'yé ye', english: 'Grandpa', category: 'Family', emoji: '👴' },
    { id: 'chn_18', hanzi: '奶奶', pinyin: 'nǎi nai', english: 'Grandma', category: 'Family', emoji: '👵' },
    { id: 'chn_19', hanzi: '老师', pinyin: 'lǎo shī', english: 'Teacher', category: 'Family', emoji: '👩‍🏫' },
    { id: 'chn_20', hanzi: '朋友', pinyin: 'péng you', english: 'Friend', category: 'Family', emoji: '🧑‍🤝‍🧑' },

    // Atharva's Favorites: Dinos, Space & Heroes
    { id: 'chn_21', hanzi: '恐龙', pinyin: 'kǒng lóng', english: 'Dinosaur', category: 'Heroes & Space', emoji: '🦖' },
    { id: 'chn_22', hanzi: '机器人', pinyin: 'jī qì rén', english: 'Robot', category: 'Heroes & Space', emoji: '🤖' },
    { id: 'chn_23', hanzi: '火箭', pinyin: 'huǒ jiàn', english: 'Rocket', category: 'Heroes & Space', emoji: '🚀' },
    { id: 'chn_24', hanzi: '超人', pinyin: 'chāo rén', english: 'Superhero', category: 'Heroes & Space', emoji: '🦸' },
    { id: 'chn_25', hanzi: '星星', pinyin: 'xīng xing', english: 'Star', category: 'Heroes & Space', emoji: '⭐' },
    { id: 'chn_26', hanzi: '月亮', pinyin: 'yuè liang', english: 'Moon', category: 'Heroes & Space', emoji: '🌕' },
    { id: 'chn_27', hanzi: '太阳', pinyin: 'tài yáng', english: 'Sun', category: 'Heroes & Space', emoji: '☀️' },
    { id: 'chn_28', hanzi: '地球', pinyin: 'dì qiú', english: 'Earth', category: 'Heroes & Space', emoji: '🌍' },

    // Nature
    { id: 'chn_29', hanzi: '下雨', pinyin: 'xià yǔ', english: 'Raining', category: 'Nature', emoji: '🌧️' },
    { id: 'chn_30', hanzi: '大树', pinyin: 'dà shù', english: 'Big tree', category: 'Nature', emoji: '🌳' },
    { id: 'chn_31', hanzi: '云朵', pinyin: 'yún duǒ', english: 'Cloud', category: 'Nature', emoji: '☁️' },
    { id: 'chn_32', hanzi: '花朵', pinyin: 'huā duǒ', english: 'Flower', category: 'Nature', emoji: '🌸' },

    // Animals
    { id: 'chn_33', hanzi: '小狗', pinyin: 'xiǎo gǒu', english: 'Puppy / Dog', category: 'Animals', emoji: '🐶' },
    { id: 'chn_34', hanzi: '小猫', pinyin: 'xiǎo māo', english: 'Kitten / Cat', category: 'Animals', emoji: '🐱' },
    { id: 'chn_35', hanzi: '老虎', pinyin: 'lǎo hǔ', english: 'Tiger', category: 'Animals', emoji: '🐯' },
    { id: 'chn_36', hanzi: '狮子', pinyin: 'shī zi', english: 'Lion', category: 'Animals', emoji: '🦁' },
    { id: 'chn_37', hanzi: '大象', pinyin: 'dà xiàng', english: 'Elephant', category: 'Animals', emoji: '🐘' },
    { id: 'chn_38', hanzi: '小鸟', pinyin: 'xiǎo niǎo', english: 'Little bird', category: 'Animals', emoji: '🐦' },

    // Food
    { id: 'chn_39', hanzi: '苹果', pinyin: 'píng guǒ', english: 'Apple', category: 'Food', emoji: '🍎' },
    { id: 'chn_40', hanzi: '香蕉', pinyin: 'xiāng jiāo', english: 'Banana', category: 'Food', emoji: '🍌' },
    { id: 'chn_41', hanzi: '牛奶', pinyin: 'niú nǎi', english: 'Milk', category: 'Food', emoji: '🥛' },
    { id: 'chn_42', hanzi: '米饭', pinyin: 'mǐ fàn', english: 'Rice', category: 'Food', emoji: '🍚' },
    { id: 'chn_43', hanzi: '面包', pinyin: 'miàn bāo', english: 'Bread', category: 'Food', emoji: '🍞' },
    { id: 'chn_44', hanzi: '西瓜', pinyin: 'xī guā', english: 'Watermelon', category: 'Food', emoji: '🍉' },

    // Colors & Opposites
    { id: 'chn_45', hanzi: '红色', pinyin: 'hóng sè', english: 'Red', category: 'Colors & Basics', emoji: '🔴' },
    { id: 'chn_46', hanzi: '蓝色', pinyin: 'lán sè', english: 'Blue', category: 'Colors & Basics', emoji: '🔵' },
    { id: 'chn_47', hanzi: '黄色', pinyin: 'huáng sè', english: 'Yellow', category: 'Colors & Basics', emoji: '🟡' },
    { id: 'chn_48', hanzi: '绿色', pinyin: 'lǜ sè', english: 'Green', category: 'Colors & Basics', emoji: '🟢' },
    { id: 'chn_49', hanzi: '大', pinyin: 'dà', english: 'Big', category: 'Colors & Basics', emoji: '🦣' },
    { id: 'chn_50', hanzi: '小', pinyin: 'xiǎo', english: 'Small', category: 'Colors & Basics', emoji: '🐜' },
    { id: 'chn_51', hanzi: '上', pinyin: 'shàng', english: 'Up', category: 'Colors & Basics', emoji: '⬆️' },
    { id: 'chn_52', hanzi: '下', pinyin: 'xià', english: 'Down', category: 'Colors & Basics', emoji: '⬇️' }
  ];


  /* -------------------- BEGINNER CONVERSATIONAL HINDI DECK (52 ITEMS) -------------------- */
  const DEFAULT_HINDI_WORDS = [
    // Magic Words & Greetings (10)
    { id: 'hin_01', hinglish: 'Namaste', devanagari: 'नमस्ते', english: 'Hello', category: 'Magic Words', emoji: '🙏' },
    { id: 'hin_02', hinglish: 'Dhanyavaad', devanagari: 'धन्यवाद', english: 'Thank you', category: 'Magic Words', emoji: '💐' },
    { id: 'hin_03', hinglish: 'Maaf kijiye', devanagari: 'माफ़ कीजिए', english: 'Sorry', category: 'Magic Words', emoji: '😔' },
    { id: 'hin_04', hinglish: 'Shubh prabhat', devanagari: 'सुप्रभात', english: 'Good morning', category: 'Magic Words', emoji: '🌅' },
    { id: 'hin_05', hinglish: 'Alvida', devanagari: 'अलविदा', english: 'Goodbye', category: 'Magic Words', emoji: '👋' },
    { id: 'hin_06', hinglish: 'Bahut achha', devanagari: 'बहुत अच्छा', english: 'Very good', category: 'Magic Words', emoji: '👍' },
    { id: 'hin_07', hinglish: 'Haan', devanagari: 'हाँ', english: 'Yes', category: 'Magic Words', emoji: '✅' },
    { id: 'hin_08', hinglish: 'Nahin', devanagari: 'नहीं', english: 'No', category: 'Magic Words', emoji: '❌' },
    { id: 'hin_09', hinglish: 'Theek hai', devanagari: 'ठीक है', english: 'Okay', category: 'Magic Words', emoji: '👌' },
    { id: 'hin_10', hinglish: 'Kripya', devanagari: 'कृपया', english: 'Please', category: 'Magic Words', emoji: '🤝' },

    // Family & People (10)
    { id: 'hin_11', hinglish: 'Papa', devanagari: 'पापा', english: 'Dad', category: 'Family', emoji: '👨' },
    { id: 'hin_12', hinglish: 'Mummy', devanagari: 'मम्मी', english: 'Mom', category: 'Family', emoji: '👩' },
    { id: 'hin_13', hinglish: 'Dada', devanagari: 'दादा', english: 'Grandpa (Dad side)', category: 'Family', emoji: '👴' },
    { id: 'hin_14', hinglish: 'Dadi', devanagari: 'दादी', english: 'Grandma (Dad side)', category: 'Family', emoji: '👵' },
    { id: 'hin_15', hinglish: 'Nana', devanagari: 'नाना', english: 'Grandpa (Mom side)', category: 'Family', emoji: '🧓' },
    { id: 'hin_16', hinglish: 'Nani', devanagari: 'नानी', english: 'Grandma (Mom side)', category: 'Family', emoji: '👵' },
    { id: 'hin_17', hinglish: 'Bhaiya', devanagari: 'भैया', english: 'Older brother', category: 'Family', emoji: '👦' },
    { id: 'hin_18', hinglish: 'Didi', devanagari: 'दीदी', english: 'Older sister', category: 'Family', emoji: '👧' },
    { id: 'hin_19', hinglish: 'Dost', devanagari: 'दोस्त', english: 'Friend', category: 'Family', emoji: '🧑‍🤝‍🧑' },
    { id: 'hin_20', hinglish: 'Parivar', devanagari: 'परिवार', english: 'Family', category: 'Family', emoji: '👨‍👩‍👦' },

    // Everyday Spoken Phrases (8)
    { id: 'hin_21', hinglish: 'Mera naam Atharva hai', devanagari: 'मेरा नाम अथर्व है', english: 'My name is Atharva', category: 'Phrases', emoji: '🦸' },
    { id: 'hin_22', hinglish: 'Mujhe paani chahiye', devanagari: 'मुझे पानी चाहिए', english: 'I want water', category: 'Phrases', emoji: '💧' },
    { id: 'hin_23', hinglish: 'Mujhe bhook lagi hai', devanagari: 'मुझे भूख लगी है', english: 'I am hungry', category: 'Phrases', emoji: '🍽️' },
    { id: 'hin_24', hinglish: 'Chalo khelein', devanagari: 'चलो खेलें', english: 'Let us play', category: 'Phrases', emoji: '🎮' },
    { id: 'hin_25', hinglish: 'Main theek hoon', devanagari: 'मैं ठीक हूँ', english: 'I am fine', category: 'Phrases', emoji: '😊' },
    { id: 'hin_26', hinglish: 'Yeh kya hai', devanagari: 'यह क्या है', english: 'What is this', category: 'Phrases', emoji: '❓' },
    { id: 'hin_27', hinglish: 'Mujhe pasand hai', devanagari: 'मुझे पसंद है', english: 'I like it', category: 'Phrases', emoji: '❤️' },
    { id: 'hin_28', hinglish: 'Paani piyo', devanagari: 'पानी पियो', english: 'Drink water', category: 'Phrases', emoji: '🥤' },

    // Animals & Heroes (10)
    { id: 'hin_29', hinglish: 'Sher', devanagari: 'शेर', english: 'Lion', category: 'Animals & Heroes', emoji: '🦁' },
    { id: 'hin_30', hinglish: 'Haathi', devanagari: 'हाथी', english: 'Elephant', category: 'Animals & Heroes', emoji: '🐘' },
    { id: 'hin_31', hinglish: 'Kutta', devanagari: 'कुत्ता', english: 'Dog', category: 'Animals & Heroes', emoji: '🐶' },
    { id: 'hin_32', hinglish: 'Billi', devanagari: 'बिल्ली', english: 'Cat', category: 'Animals & Heroes', emoji: '🐱' },
    { id: 'hin_33', hinglish: 'Bandar', devanagari: 'बंदर', english: 'Monkey', category: 'Animals & Heroes', emoji: '🐒' },
    { id: 'hin_34', hinglish: 'Mor', devanagari: 'मोर', english: 'Peacock', category: 'Animals & Heroes', emoji: '🦚' },
    { id: 'hin_35', hinglish: 'Machhli', devanagari: 'मछली', english: 'Fish', category: 'Animals & Heroes', emoji: '🐟' },
    { id: 'hin_36', hinglish: 'Taakatvar', devanagari: 'ताक़तवर', english: 'Strong Hero', category: 'Animals & Heroes', emoji: '💪' },
    { id: 'hin_37', hinglish: 'Raja', devanagari: 'राजा', english: 'King', category: 'Animals & Heroes', emoji: '👑' },
    { id: 'hin_38', hinglish: 'Gaadi', devanagari: 'गाड़ी', english: 'Car', category: 'Animals & Heroes', emoji: '🚗' },

    // Space, Nature, Food & Colors (14)
    { id: 'hin_39', hinglish: 'Sooraj', devanagari: 'सूरज', english: 'Sun', category: 'Space & Nature', emoji: '☀️' },
    { id: 'hin_40', hinglish: 'Chaand', devanagari: 'चाँद', english: 'Moon', category: 'Space & Nature', emoji: '🌙' },
    { id: 'hin_41', hinglish: 'Taara', devanagari: 'तारा', english: 'Star', category: 'Space & Nature', emoji: '⭐' },
    { id: 'hin_42', hinglish: 'Baarish', devanagari: 'बारिश', english: 'Rain', category: 'Space & Nature', emoji: '🌧️' },
    { id: 'hin_43', hinglish: 'Paani', devanagari: 'पानी', english: 'Water', category: 'Food & Colors', emoji: '💧' },
    { id: 'hin_44', hinglish: 'Doodh', devanagari: 'दूध', english: 'Milk', category: 'Food & Colors', emoji: '🥛' },
    { id: 'hin_45', hinglish: 'Seb', devanagari: 'सेब', english: 'Apple', category: 'Food & Colors', emoji: '🍎' },
    { id: 'hin_46', hinglish: 'Kela', devanagari: 'केला', english: 'Banana', category: 'Food & Colors', emoji: '🍌' },
    { id: 'hin_47', hinglish: 'Roti', devanagari: 'रोटी', english: 'Bread', category: 'Food & Colors', emoji: '🫓' },
    { id: 'hin_48', hinglish: 'Laal', devanagari: 'लाल', english: 'Red', category: 'Food & Colors', emoji: '🔴' },
    { id: 'hin_49', hinglish: 'Neela', devanagari: 'नीला', english: 'Blue', category: 'Food & Colors', emoji: '🔵' },
    { id: 'hin_50', hinglish: 'Peela', devanagari: 'पीला', english: 'Yellow', category: 'Food & Colors', emoji: '🟡' },
    { id: 'hin_51', hinglish: 'Hara', devanagari: 'हरा', english: 'Green', category: 'Food & Colors', emoji: '🟢' },
    { id: 'hin_52', hinglish: 'Aam', devanagari: 'आम', english: 'Mango', category: 'Food & Colors', emoji: '🥭' }
  ];

  /* -------------------- 8 MYSTERY BOSS FINISHERS -------------------- */
  const MYSTERY_FINISHERS = [
    { id: 'kick_combo',   icon: '🥋', name: 'Flying Kick Combo',    hint: 'Tap 5 times FAST to kick the villain away!' },
    { id: 'power_punch',  icon: '🥊', name: 'Power Punch Meter',    hint: 'Tap PUNCH when the laser hits the GOLD ZONE!' },
    { id: 'jet_blaster',  icon: '🎯', name: 'Sky Target Blaster',   hint: 'Tap the moving villain 3 times to blast them!' },
    { id: 'dino_quake',   icon: '🦖', name: 'T-Rex Stomp Quake',    hint: 'HOLD the giant stomp button to 100%, then RELEASE!' },
    { id: 'shield_bounce',icon: '🛡️', name: 'Plasma Shield Bounce', hint: 'Tap 3 incoming fireballs to bounce them back!' },
    { id: 'claw_slash',   icon: '⚡', name: 'X-Claw Super Slash',   hint: 'SWIPE across the villain shield 3 times to slice it!' },
    { id: 'cosmic_cores', icon: '🔥', name: 'Cosmic 4 Power Cores', hint: 'Tap all 4 glowing power cores to blast the villain!' },
    { id: 'freeze_launch',icon: '🧊', name: 'Freeze & Space Launch',hint: 'Tap twice to FREEZE, then SWIPE UP to launch!' }
  ];

  /* -------------------- PHASE 2 PREVIEW (HERO TRAINING GYM) -------------------- */
  const PHASE2_EXERCISES = [
    { name: 'T-Rex Stomps', duration: '30 sec', emoji: '🦖', desc: 'High-knee dinosaur stomps around the room!' },
    { name: 'Optimus Power Squats', duration: '30 sec', emoji: '🤖', desc: 'Drop into truck mode and stand tall!' },
    { name: 'Rocket Star Jumps', duration: '30 sec', emoji: '🚀', desc: 'Blast off into space with big star jumps!' },
    { name: 'Fantastic 4 Freeze', duration: '30 sec', emoji: '🦸', desc: 'Balance on one leg like a cosmic statue!' }
  ];

  /* -------------------- ADAPTIVE MATHS QUESTION GENERATOR -------------------- */
  function generateMathQuestion(config) {
    const cap = Number(config.mathMaxCap) || 50;
    const tier = Number(config.mathTier) || 1;
    let opMode = config.mathOperation || 'mixed';
    const op = opMode === 'mixed' ? (Math.random() < 0.5 ? '+' : '-') : (opMode === 'add' ? '+' : '-');

    const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
    let a = 10, b = 5, ans = 15;

    for (let tries = 0; tries < 40; tries++) {
      if (tier === 1) {
        // Comfort Zone: 2-digit ± 1-digit up to cap, NO regrouping (e.g., 44+5, 32+7, 48-6)
        if (op === '+') {
          const tens = rand(1, Math.max(1, Math.floor((cap - 1) / 10)));
          const onesA = rand(0, 8);
          a = tens * 10 + onesA;
          const maxB = Math.min(9 - onesA, cap - a);
          if (maxB < 1) continue;
          b = rand(1, maxB);
          ans = a + b;
        } else {
          const tens = rand(1, Math.max(1, Math.floor(cap / 10)));
          const onesA = rand(2, 9);
          a = Math.min(cap, tens * 10 + onesA);
          const actualOnes = a % 10;
          if (actualOnes < 1) continue;
          b = rand(1, actualOnes);
          ans = a - b;
        }
      } else if (tier === 2) {
        // Bridging 10: 2-digit ± 1-digit WITH regrouping (e.g., 27+6, 34-8)
        if (op === '+') {
          const maxTens = Math.max(1, Math.floor((cap - 10) / 10));
          const tens = rand(1, maxTens);
          const onesA = rand(3, 9);
          a = tens * 10 + onesA;
          const minB = 10 - onesA;
          const maxB = Math.min(9, cap - a);
          if (maxB < minB) continue;
          b = rand(minB, maxB);
          ans = a + b;
        } else {
          const maxTens = Math.max(2, Math.floor(cap / 10));
          const tens = rand(2, maxTens);
          const onesA = rand(0, 7);
          a = Math.min(cap, tens * 10 + onesA);
          const actualOnes = a % 10;
          const minB = actualOnes + 1;
          if (minB > 9) continue;
          b = rand(minB, 9);
          ans = a - b;
        }
      } else if (tier === 3) {
        // 2-digit ± 2-digit up to cap, NO regrouping (e.g., 23+15, 64-21)
        if (op === '+') {
          const maxTenSum = Math.max(2, Math.floor(cap / 10));
          const tA = rand(1, Math.max(1, maxTenSum - 1));
          const tB = rand(1, Math.max(1, maxTenSum - tA));
          const oA = rand(0, 8);
          const oB = rand(1, 9 - oA);
          a = tA * 10 + oA;
          b = tB * 10 + oB;
          ans = a + b;
          if (ans > cap) continue;
        } else {
          const maxT = Math.max(2, Math.floor(cap / 10));
          const tA = rand(2, maxT);
          const tB = rand(1, tA - 1);
          const oA = rand(1, 9);
          const oB = rand(0, oA);
          a = tA * 10 + oA;
          b = tB * 10 + oB;
          if (a > cap) continue;
          ans = a - b;
        }
      } else {
        // Tier 4: Hero Master — 2-digit ± 2-digit WITH regrouping up to cap
        if (op === '+') {
          a = rand(15, Math.max(16, cap - 15));
          b = rand(11, Math.max(12, cap - a));
          if ((a % 10) + (b % 10) < 10 && tries < 25) continue;
          ans = a + b;
          if (ans > cap) continue;
        } else {
          a = rand(25, cap);
          b = rand(12, a - 5);
          if ((a % 10) >= (b % 10) && tries < 25) continue;
          ans = a - b;
        }
      }
      if (ans >= 0 && ans <= cap) break;
    }

    // Build 3 smart choices if speed-choice mode is active
    const choiceSet = new Set([ans]);
    const offsets = [-10, -2, -1, 1, 2, 10, -3, 3];
    while (choiceSet.size < 3) {
      const delta = offsets[rand(0, offsets.length - 1)];
      const cand = ans + delta;
      if (cand >= 0 && cand <= Math.max(cap + 10, 100) && cand !== ans) {
        choiceSet.add(cand);
      }
    }
    const choices = Array.from(choiceSet).sort(() => Math.random() - 0.5);

    return { a, b, op, answer: ans, choices };
  }

  return {
    DEFAULT_CONFIG,
    HEROES,
    VILLAINS,
    DEFAULT_ENGLISH_WORDS,
    DEFAULT_CHINESE_WORDS,
    DEFAULT_HINDI_WORDS,
    MYSTERY_FINISHERS,
    PHASE2_EXERCISES,
    generateMathQuestion
  };
})();
