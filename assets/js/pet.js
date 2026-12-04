/* =========================================
   INTERACTIVE PORTFOLIO PET (16-bit Pixel Art)
   Zero-dependency sprites, physics, reactions,
   avatar switcher, context menu & achievements
   ========================================= */
(function () {
  const STORAGE_KEY = 'sk_portfolio_pet_v1';
  const PET_SIZE = 64;
  const FLOOR_OFFSET = 16;
  const IDLE_SLEEP_MS = 20000;
  const REACTIONS = ['button', 'heart', 'cool', 'yap', 'sing', 'speechless', 'worry'];
  const COLORS = {
    theme: null,
    blue: '#007ACC',
    green: '#24B47E',
  };

  // ---- 16x16 Pixel Art Sprites ----
  const AVATARS = {
    neko: {
      id: 'neko',
      name: 'Neko',
      fullName: 'Neko (Tuxedo Cat)',
      badge: 'Cozy',
      desc: 'Crisp 16-bit tuxedo cat with pink ears, white paws, and a theme-tinted collar.',
      palette: {
        K: '#181825',
        D: '#27272a',
        M: '#3f3f46',
        W: '#f8fafc',
        P: '#f472b6',
        T: 'var(--pet-color)',
        S: 'rgba(15, 23, 42, 0.18)',
      },
      rows: [
        '................',
        '..KK........KK..',
        '.KPKK......KKPK.',
        '.KPDKKKKKKKKDPK.',
        '.KDDDDMMMMDDDDK.',
        'KDDDDDDDDDDDDDDK',
        'KDDDDDDDDDDDDDDK',
        'KDDDDDDDDDDDDDDK',
        'KDDDDDDDDDDDDDDK',
        'KDDDDWWPPWWDDDDK',
        '.KDDDWWWWWWDDDK.',
        '.KTTTTWWWWTTTTKK',
        '..KDDDWWWWDDDKDK',
        '..KDDDDWWDDDDKK.',
        '..KWWKDDDDKWWK..',
        '...SSSSSSSSSS...',
      ],
    },
    mochi: {
      id: 'mochi',
      name: 'Mochi',
      fullName: 'Mochi (Shiba Inu)',
      badge: 'Playful',
      desc: 'Golden Shiba Inu with creamy cheeks, rosy blush, and a curled pixel tail.',
      palette: {
        K: '#181825',
        O: '#e09145',
        H: '#f3b26b',
        D: '#c26a27',
        C: '#fef3c7',
        B: '#fda4af',
        N: '#181825',
        T: 'var(--pet-color)',
        S: 'rgba(15, 23, 42, 0.18)',
      },
      rows: [
        '................',
        '..KK........KK..',
        '.KCKK......KKCK.',
        '.KCDKKKKKKKKDCK.',
        '.KOOOOOHHOOOOOK.',
        'KOOOOOCCCCOOOOOK',
        'KOOOCCOOOOCCOOOK',
        'KOOOOOOOOOOOOOOK',
        'KOOOOOOOOOOOOOOK',
        'KOOBCCCNNNCCBOOK',
        '.KOCCCCCCCCCCOK.',
        '.KTTTTCCCCTTTTKK',
        '..KDDCCCCCCDDKOK',
        '..KDDDCCCCDDDKK.',
        '..KCCKDDDDKCCK..',
        '...SSSSSSSSSS...',
      ],
    },
    bit: {
      id: 'bit',
      name: 'Bit',
      fullName: 'Bit (Retro AI Bot)',
      badge: 'AI / Eng',
      desc: '16-bit AI bot with a glowing antenna, dark CRT visor, and mint status LEDs.',
      palette: {
        K: '#181825',
        A: 'var(--pet-color)',
        G: '#94a3b8',
        B: '#64748b',
        D: '#475569',
        V: '#0f172a',
        E: '#34d399',
        S: 'rgba(15, 23, 42, 0.18)',
      },
      rows: [
        '.......AA.......',
        '.......KK.......',
        '...KKKKKKKKKK...',
        '..KGGGGGGGGGGK..',
        '..KBBBBBBBBBBK..',
        '.KBBVVVVVVVVBBK.',
        'KDBBVVVVVVVVBBDK',
        'KDBBVVVVVVVVBBDK',
        'KDBBVVVVVVVVBBDK',
        'KDBBVVVVVVVVBBDK',
        '.KBBVVVVVVVVBBK.',
        '..KDDDDDDDDDDK..',
        '..KDAAEEEEAADK..',
        '..KDDDDDDDDDDK..',
        '...KKK....KKK...',
        '...SSSSSSSSSS...',
      ],
    },
    nobody: {
      id: 'nobody',
      name: 'Nobody',
      fullName: 'Nobody (Pixel Ghost)',
      badge: 'TheNobody-12',
      desc: 'Floating ice-blue pixel ghost with rosy cheeks—a nod to your GitHub handle.',
      palette: {
        K: '#1e293b',
        H: '#eff6ff',
        W: '#dbeafe',
        L: '#93c5fd',
        P: '#f472b6',
        T: 'var(--pet-color)',
        S: 'rgba(15, 23, 42, 0.14)',
      },
      rows: [
        '................',
        '.....KKKKKK.....',
        '...KKHHHHHHKK...',
        '..KHHHHHHHHHHK..',
        '..KHHWWWWWWWHK..',
        '.KWWWWWWWWWWWWK.',
        '.KWWWWWWWWWWWWK.',
        '.KWWWWWWWWWWWWK.',
        '.KWWWWWWWWWWWWK.',
        '.KWPWWWWWWWWPWK.',
        '.KWWWWTTTTWWWWK.',
        '.KWWLLLLLLLLWWK.',
        '.KWLKWWKKWWKLWK.',
        '.KK..KK..KK..KK.',
        '................',
        '...SSSSSSSSSS...',
      ],
    },
    pabu: {
      id: 'pabu',
      name: 'Pabu',
      fullName: 'Pabu (Red Panda)',
      badge: 'Loki Vibe',
      desc: 'Russet red panda with cream brows, chocolate paws, and a banded tail.',
      palette: {
        K: '#181825',
        R: '#c85a32',
        D: '#9a3412',
        C: '#fef3c7',
        B: '#3b1f16',
        N: '#181825',
        T: 'var(--pet-color)',
        S: 'rgba(15, 23, 42, 0.18)',
      },
      rows: [
        '................',
        '..KK........KK..',
        '.KCKK......KKCK.',
        '.KCRKKKKKKKKRCK.',
        '.KRRRRRRRRRRRRK.',
        'KRRRRRRRRRRRRRRK',
        'KRRCCRRRRRRCCRRK',
        'KRRRRRDRRDRRRRRK',
        'KRRRRRDRRDRRRRRK',
        'KRRCCCCNNCCCCRRK',
        '.KDRCCCCCCCCRDK.',
        '.KTTTBBBBBBTTTKK',
        '..KBBBBBBBBBBKRK',
        '..KBBBBBBBBBBKBK',
        '..KBBKDDDDKBBKK.',
        '...SSSSSSSSSS...',
      ],
    },
    blobby: {
      id: 'blobby',
      name: 'Blobby',
      fullName: 'Blobby (16-bit Slime)',
      badge: 'Classic',
      desc: 'Tamagotchi-style pixel slime wearing your active theme or custom coat color.',
      palette: {
        K: '#181825',
        A: 'var(--pet-color)',
        H: '#ffffff',
        P: '#f472b6',
        S: 'rgba(15, 23, 42, 0.18)',
      },
      rows: [
        '................',
        '................',
        '.....KKKKKK.....',
        '...KKAAAAAAKK...',
        '..KAAHHAAAAAAK..',
        '..KAHAAAAAAAAK..',
        '.KAAAAAAAAAAAAK.',
        '.KAAAAAAAAAAAAK.',
        '.KAAAAAAAAAAAAK.',
        '.KAAPAAAAAAPAAK.',
        '.KAAAAAAAAAAAAK.',
        '.KAAAAAAAAAAAAK.',
        '..KAAAAAAAAAAK..',
        '..KAAAAAAAAAAK..',
        '...KKK....KKK...',
        '...SSSSSSSSSS...',
      ],
    },
  };

  const AVATAR_ORDER = ['bit', 'neko', 'mochi', 'nobody', 'pabu', 'blobby'];

  function renderPixelGrid(rows, palette, keep = () => true) {
    let out = '';
    for (let y = 0; y < rows.length; y++) {
      const row = rows[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === '.' || !palette[ch] || !keep(x, y)) continue;
        // Merge horizontal runs for cleaner, lighter SVG DOM
        let w = 1;
        while (x + w < row.length && row[x + w] === ch && keep(x + w, y)) w++;
        const fill = palette[ch];
        const opacity = ch === 'H' && palette.A ? ' opacity="0.48"' : '';
        out += `<rect x="${x}" y="${y}" width="${w}" height="1" fill="${fill}"${opacity} />`;
        x += w - 1;
      }
    }
    return out;
  }

  function renderAvatarSvg(avatarId) {
    const av = AVATARS[avatarId] || AVATARS.bit;
    const shadowRows = [av.rows[15]];
    const bodyRows = av.rows.slice(0, 15);
    const isBit = av.id === 'bit';
    const pupilColor = isBit ? '#34d399' : '#181825';
    const darkFace = isBit || av.id === 'neko';
    const ink = isBit ? '#34d399' : '#181825';
    const lid = isBit ? '#34d399' : (av.id === 'neko' ? '#d4d4d8' : '#181825');
    const mouthInk = av.id === 'neko' ? '#181825' : ink;
    const isTail = (x, y) => ['neko', 'mochi', 'pabu'].includes(av.id) && x >= 14 && y >= 11;
    const isAntenna = (x, y) => isBit && y === 0;
    const eyeBg = isBit ? '#0f172a' : '#ffffff';

    return `
      <svg class="pet-svg" data-avatar="${av.id}" style="--delay:-${(Math.random() * 5).toFixed(2)}s" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        ${renderPixelGrid(shadowRows, av.palette).replace(/y="0"/g, 'y="15"')}
        <g class="pet-body-group">
          ${renderPixelGrid(bodyRows, av.palette, (x, y) => !isTail(x, y) && !isAntenna(x, y))}
          <g class="pet-tail">${renderPixelGrid(bodyRows, av.palette, isTail)}</g>
          <g class="pet-antenna">${renderPixelGrid(bodyRows, av.palette, isAntenna)}</g>

          <!-- Tracking Pixel Eyes -->
          <g class="pet-eyes-open">
            <rect x="4" y="7" width="2" height="2" fill="${eyeBg}" />
            <rect x="10" y="7" width="2" height="2" fill="${eyeBg}" />
            <rect class="pet-pupil-left" x="4.5" y="7.5" width="1" height="1" fill="${pupilColor}" />
            <rect class="pet-pupil-right" x="10.5" y="7.5" width="1" height="1" fill="${pupilColor}" />
          </g>

          <!-- Blink Eyes -->
          <g class="pet-eyes-blink">
            <rect x="4" y="8" width="2" height="1" fill="${lid}" />
            <rect x="10" y="8" width="2" height="1" fill="${lid}" />
          </g>

          <!-- Sleep Eyes -->
          <g class="pet-eyes-sleep">
            <rect x="4" y="8" width="2" height="1" fill="${lid}" />
            <rect x="10" y="8" width="2" height="1" fill="${lid}" />
          </g>

          <!-- Dizzy Pixel Eyes -->
          <g class="pet-eyes-dizzy">
            <g class="pet-dizzy-spin-l">
              <rect x="4" y="7" width="2" height="2" fill="${eyeBg}" />
              <rect x="4" y="7" width="1" height="1" fill="${pupilColor}" />
              <rect x="5" y="8" width="1" height="1" fill="${pupilColor}" />
            </g>
            <g class="pet-dizzy-spin-r">
              <rect x="10" y="7" width="2" height="2" fill="${eyeBg}" />
              <rect x="11" y="7" width="1" height="1" fill="${pupilColor}" />
              <rect x="10" y="8" width="1" height="1" fill="${pupilColor}" />
            </g>
          </g>

          <!-- Worry Eyes -->
          <g class="pet-eyes-worry">
            <rect x="4" y="7" width="2" height="2" fill="${eyeBg}" />
            <rect x="10" y="7" width="2" height="2" fill="${eyeBg}" />
            <rect x="4" y="8" width="1" height="1" fill="${pupilColor}" />
            <rect x="11" y="8" width="1" height="1" fill="${pupilColor}" />
            <rect x="3" y="6" width="2" height="1" fill="${lid}" />
            <rect x="11" y="6" width="2" height="1" fill="${lid}" />
          </g>

          <!-- Pixel Mouths -->
          <g class="pet-mouth-default">
            <rect x="7" y="10" width="2" height="1" fill="${mouthInk}" opacity="0.65" />
          </g>
          <g class="pet-mouth-happy">
            <rect x="6" y="10" width="4" height="1" fill="${mouthInk}" />
            <rect x="7" y="11" width="2" height="1" fill="#f43f5e" />
          </g>
          <g class="pet-mouth-yap">
            <rect x="7" y="10" width="2" height="2" fill="${mouthInk}" />
          </g>
          <g class="pet-mouth-worry">
            <rect x="6" y="10" width="1" height="1" fill="${mouthInk}" />
            <rect x="7" y="11" width="2" height="1" fill="${mouthInk}" />
            <rect x="9" y="10" width="1" height="1" fill="${mouthInk}" />
          </g>
          <g class="pet-mouth-flat">
            <rect x="6" y="10" width="4" height="1" fill="${mouthInk}" />
          </g>

          <!-- Deal-With-It Pixel Sunglasses -->
          <g class="pet-prop pet-prop-cool">
            ${darkFace ? '<rect x="3" y="6" width="4" height="1" fill="#e4e4e7" /><rect x="9" y="6" width="4" height="1" fill="#e4e4e7" />' : ''}
            <rect x="3" y="7" width="4" height="2" fill="#09090b" />
            <rect x="7" y="7" width="2" height="1" fill="#09090b" />
            <rect x="9" y="7" width="4" height="2" fill="#09090b" />
            <rect x="4" y="7" width="1" height="1" fill="#ffffff" opacity="0.6" />
            <rect x="10" y="7" width="1" height="1" fill="#ffffff" opacity="0.6" />
          </g>

          <!-- Pixel Red Button -->
          <g class="pet-prop pet-prop-button">
            <rect x="12" y="12" width="4" height="2" fill="#475569" />
            <rect class="pet-red-btn-cap" x="13" y="11" width="2" height="1" fill="#ef4444" />
          </g>

          <!-- Pixel Tiny Terminal -->
          <g class="pet-prop pet-prop-typing">
            <rect x="4" y="11" width="8" height="4" fill="#0f172a" />
            <rect x="5" y="12" width="3" height="1" fill="#38bdf8" />
            <rect x="5" y="13" width="5" height="1" fill="#34d399" />
          </g>

          <!-- Pixel Sweat Drop -->
          <g class="pet-prop pet-prop-worry">
            <rect x="14" y="4" width="1" height="2" fill="#60a5fa" />
            <rect x="13" y="5" width="2" height="1" fill="#60a5fa" />
          </g>
        </g>

        <!-- Floating Pixel Props -->
        <g class="pet-prop pet-prop-sleep">
          <g class="pet-sleep-bubble">
            <path d="M15 3h2v1h1v2h-1v1h-2V6h-1V4h1z" fill="#bfdbfe" stroke="#3b82f6" stroke-width="0.35" />
            <rect x="15" y="4" width="1" height="1" fill="#ffffff" />
          </g>
          <rect x="13" y="-1" width="2" height="1" fill="var(--accent)" />
          <rect x="14" y="0" width="1" height="1" fill="var(--accent)" />
          <rect x="13" y="1" width="2" height="1" fill="var(--accent)" />
        </g>

        <g class="pet-prop pet-prop-heart">
          <rect x="5" y="-2" width="2" height="1" fill="#ef4444" />
          <rect x="9" y="-2" width="2" height="1" fill="#ef4444" />
          <rect x="4" y="-1" width="8" height="1" fill="#ef4444" />
          <rect x="5" y="0" width="6" height="1" fill="#ef4444" />
          <rect x="6" y="1" width="4" height="1" fill="#ef4444" />
          <rect x="7" y="2" width="2" height="1" fill="#ef4444" />
        </g>

        <g class="pet-prop pet-prop-sing">
          <rect x="12" y="-2" width="3" height="1" fill="var(--accent)" />
          <rect x="12" y="-1" width="1" height="3" fill="var(--accent)" />
          <rect x="14" y="-1" width="1" height="2" fill="var(--accent)" />
          <rect x="11" y="1" width="2" height="1" fill="var(--accent)" />
          <rect x="13" y="0" width="2" height="1" fill="var(--accent)" />
        </g>

        <g class="pet-prop pet-prop-speechless">
          <rect x="10" y="-3" width="7" height="3" fill="var(--surface)" stroke="var(--text)" stroke-width="0.35" />
          <rect x="11" y="-2" width="1" height="1" fill="var(--text)" />
          <rect x="13" y="-2" width="1" height="1" fill="var(--text)" />
          <rect x="15" y="-2" width="1" height="1" fill="var(--text)" />
        </g>

        <g class="pet-prop pet-prop-yap">
          <rect x="13" y="2" width="2" height="1" fill="var(--accent)" />
          <rect x="14" y="4" width="2" height="1" fill="var(--accent)" />
          <rect x="13" y="6" width="2" height="1" fill="var(--accent)" />
        </g>
      </svg>
    `;
  }

  // Export shared renderer for the preview gallery
  window.PortfolioPet = window.PortfolioPet || {
    AVATARS,
    AVATAR_ORDER,
    renderAvatarSvg,
    STORAGE_KEY,
  };

  if (window.__portfolioPetInitialized || window.__portfolioPetPreviewOnly) return;
  window.__portfolioPetInitialized = true;

  const ACHIEVEMENTS = [
    { id: 'first_boop', icon: '✨', name: 'Hello, World!', desc: 'Interact with your pet for the first time.' },
    { id: 'dizzy', icon: '💫', name: 'Spin Cycle', desc: 'Make your pet dizzy by shaking the cursor or arrow keys.' },
    { id: 'flyer', icon: '🚀', name: 'Frequent Flyer', desc: 'Flick or Shift-throw your pet across the screen.' },
    { id: 'portal', icon: '🌀', name: 'Portal Hopper', desc: 'Drop or fling your pet past an edge to trigger a portal.' },
    { id: 'on_the_run', icon: '🕵️', name: 'Hide & Seek', desc: 'Send your pet on the run from the context menu.' },
    { id: 'customizer', icon: '🎨', name: 'Personal Stylist', desc: 'Switch avatar, resize, or apply a custom color.' },
  ];

  const defaultState = {
    avatar: 'bit',
    scale: 1,
    colorMode: 'theme',
    customColor: '#3F72AF',
    onTheRun: false,
    hidden: false,
    achievements: [],
  };

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...defaultState };
      const parsed = JSON.parse(raw);
      return {
        avatar: AVATARS[parsed.avatar] ? parsed.avatar : 'bit',
        scale: clamp(Number(parsed.scale) || 1, 0.4, 2.4),
        colorMode: ['theme', 'blue', 'green', 'custom'].includes(parsed.colorMode) ? parsed.colorMode : 'theme',
        customColor: /^#[0-9a-fA-F]{6}$/.test(parsed.customColor || '') ? parsed.customColor : '#3F72AF',
        onTheRun: Boolean(parsed.onTheRun),
        hidden: Boolean(parsed.hidden),
        achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
      };
    } catch (_) {
      return { ...defaultState };
    }
  }

  let prefs = loadState();
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch (_) {}
  }

  const reducedMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- Build DOM ----
  const stage = document.createElement('div');
  stage.className = 'pet-stage';

  const petEl = document.createElement('div');
  petEl.className = 'pet-entity';
  petEl.setAttribute('role', 'button');
  petEl.setAttribute('tabindex', '0');
  petEl.setAttribute('aria-label', 'Interactive pixel pet. Press Enter to interact, arrow keys to move, or right-click for options.');
  petEl.dataset.state = prefs.onTheRun ? 'on-the-run' : 'idle';

  const hopWrap = document.createElement('div');
  hopWrap.className = 'pet-hop-wrap';

  const starBadge = document.createElement('button');
  starBadge.type = 'button';
  starBadge.className = 'pet-star-badge';
  starBadge.setAttribute('aria-label', 'New achievement unlocked! Open achievements');
  starBadge.title = 'Achievement unlocked! Click to view';
  starBadge.hidden = true;
  starBadge.textContent = '★';

  const spriteMount = document.createElement('div');
  spriteMount.style.width = '100%';
  spriteMount.style.height = '100%';

  hopWrap.appendChild(starBadge);
  hopWrap.appendChild(spriteMount);
  petEl.appendChild(hopWrap);
  stage.appendChild(petEl);

  const summonPill = document.createElement('button');
  summonPill.type = 'button';
  summonPill.className = 'pet-summon-pill';
  summonPill.hidden = true;

  const menuEl = document.createElement('div');
  menuEl.className = 'pet-menu';
  menuEl.setAttribute('role', 'menu');
  menuEl.hidden = true;

  const modalBackdrop = document.createElement('div');
  modalBackdrop.className = 'pet-modal-backdrop';
  modalBackdrop.hidden = true;

  document.body.appendChild(stage);
  document.body.appendChild(summonPill);
  document.body.appendChild(menuEl);
  document.body.appendChild(modalBackdrop);

  let pupilL = null;
  let pupilR = null;

  function renderPetSprite() {
    spriteMount.innerHTML = renderAvatarSvg(prefs.avatar);
    pupilL = spriteMount.querySelector('.pet-pupil-left');
    pupilR = spriteMount.querySelector('.pet-pupil-right');
  }

  renderPetSprite();

  // ---- Position & Physics State ----
  let x = clamp(window.innerWidth - 110, 16, Math.max(16, window.innerWidth - PET_SIZE - 16));
  let y = 0;
  let vx = 0;
  let vy = 0;
  let isDragging = false;
  let dragOffsetX = 0;
  let dragOffsetY = 0;
  let dragStartClientX = 0;
  let dragStartClientY = 0;
  let dragMoved = false;
  let lastPointerSamples = [];
  let physicsRaf = null;
  let reactionTimer = null;
  let idleTimer = null;
  let starTimer = null;
  let peekTimer = null;
  let lastReaction = '';

  let lastSide = 0;
  let flipTimestamps = [];
  let lastKeyDir = '';
  let keyFlipTimestamps = [];

  function applyColor() {
    if (prefs.colorMode === 'blue') {
      petEl.style.setProperty('--pet-color', COLORS.blue);
    } else if (prefs.colorMode === 'green') {
      petEl.style.setProperty('--pet-color', COLORS.green);
    } else if (prefs.colorMode === 'custom') {
      petEl.style.setProperty('--pet-color', prefs.customColor);
    } else {
      petEl.style.setProperty('--pet-color', 'var(--accent)');
    }
  }

  const minXPos = () => 8 + (PET_SIZE * (prefs.scale - 1)) / 2;
  const maxXPos = () => Math.max(minXPos(), window.innerWidth - (PET_SIZE * (prefs.scale + 1)) / 2 - 8);

  function applyTransform() {
    if (!isDragging && !physicsRaf) {
      x = clamp(x, minXPos(), maxXPos());
    }
    petEl.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(-y)}px, 0) scale(${prefs.scale})`;
  }

  function syncVisibility() {
    const avName = (AVATARS[prefs.avatar] || AVATARS.bit).name;
    petEl.classList.toggle('is-hidden', prefs.hidden);
    if (prefs.hidden) {
      summonPill.hidden = false;
      summonPill.innerHTML = `<span>🐾</span><span>Show ${avName}</span>`;
    } else if (prefs.onTheRun) {
      summonPill.hidden = false;
      summonPill.innerHTML = `<span>🕵️</span><span>Call ${avName} Back</span>`;
    } else {
      summonPill.hidden = true;
    }
  }

  function setAvatar(id) {
    if (!AVATARS[id]) return;
    prefs.avatar = id;
    saveState();
    renderPetSprite();
    syncVisibility();
  }

  window.PortfolioPet.setAvatar = setAvatar;

  applyColor();
  applyTransform();
  syncVisibility();

  // ---- Achievements ----
  function unlockAchievement(id) {
    if (prefs.achievements.includes(id)) return;
    prefs.achievements.push(id);
    saveState();
    starBadge.hidden = false;
    clearTimeout(starTimer);
    starTimer = setTimeout(() => {
      starBadge.hidden = true;
    }, 10000);
  }

  function openAchievementsModal() {
    closeMenu();
    starBadge.hidden = true;
    const count = prefs.achievements.length;
    const avName = (AVATARS[prefs.avatar] || AVATARS.bit).name;
    modalBackdrop.innerHTML = `
      <div class="pet-modal" role="dialog" aria-modal="true" aria-labelledby="pet-ach-title">
        <div class="pet-modal-head">
          <div>
            <p class="pet-modal-kicker">Portfolio Pet · ${count}/${ACHIEVEMENTS.length} Unlocked</p>
            <h2 class="pet-modal-title" id="pet-ach-title">${avName} Achievements</h2>
          </div>
          <button type="button" class="pet-modal-close" aria-label="Close achievements">×</button>
        </div>
        <div class="pet-ach-list">
          ${ACHIEVEMENTS.map((a) => {
            const unlocked = prefs.achievements.includes(a.id);
            return `
              <div class="pet-ach-item ${unlocked ? '' : 'is-locked'}">
                <div class="pet-ach-icon">${a.icon}</div>
                <div>
                  <div class="pet-ach-name">${a.name}</div>
                  <div class="pet-ach-desc">${a.desc}</div>
                </div>
                <span class="pet-ach-status">${unlocked ? 'Unlocked' : 'Locked'}</span>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
    modalBackdrop.hidden = false;
    const closeBtn = modalBackdrop.querySelector('.pet-modal-close');
    closeBtn.addEventListener('click', closeAchievementsModal);
    closeBtn.focus();
  }

  function closeAchievementsModal() {
    modalBackdrop.hidden = true;
  }

  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeAchievementsModal();
  });

  starBadge.addEventListener('click', (e) => {
    e.stopPropagation();
    openAchievementsModal();
  });

  // ---- Reactions & States ----
  function clearReaction() {
    clearTimeout(reactionTimer);
    delete petEl.dataset.reaction;
    if (petEl.dataset.state === 'reacting' || petEl.dataset.state === 'dizzy') {
      petEl.dataset.state = prefs.onTheRun ? 'on-the-run' : 'idle';
    }
  }

  function triggerReaction(name, duration = 2200) {
    if (prefs.hidden || prefs.onTheRun) return;
    clearTimeout(reactionTimer);
    petEl.dataset.state = 'reacting';
    petEl.dataset.reaction = name;
    reactionTimer = setTimeout(clearReaction, duration);
  }

  function triggerRandomReaction() {
    if (!starBadge.hidden) {
      openAchievementsModal();
      return;
    }
    const choices = REACTIONS.filter((r) => r !== lastReaction);
    const pick = choices[Math.floor(Math.random() * choices.length)];
    lastReaction = pick;
    unlockAchievement('first_boop');
    triggerReaction(pick, 2400);
  }

  function triggerDizzy() {
    if (prefs.hidden || prefs.onTheRun || petEl.dataset.state === 'dizzy') return;
    clearTimeout(reactionTimer);
    delete petEl.dataset.reaction;
    petEl.dataset.state = 'dizzy';
    unlockAchievement('dizzy');
    reactionTimer = setTimeout(() => {
      if (petEl.dataset.state === 'dizzy') {
        petEl.dataset.state = prefs.onTheRun ? 'on-the-run' : 'idle';
      }
    }, 2600);
  }

  // ---- Idle Sleep (20s) ----
  function resetIdleTimer() {
    clearTimeout(idleTimer);
    if (petEl.dataset.state === 'sleep') {
      petEl.dataset.state = prefs.onTheRun ? 'on-the-run' : 'idle';
      if (!reducedMotion()) replay(petEl, 'hopping');
    }
    if (prefs.hidden || prefs.onTheRun) return;
    idleTimer = setTimeout(() => {
      stopWalk();
      if (!isDragging && !physicsRaf && !petEl.dataset.reaction && petEl.dataset.state === 'idle') {
        petEl.dataset.state = 'sleep';
      }
    }, IDLE_SLEEP_MS);
  }

  ['pointerdown', 'keydown', 'scroll'].forEach((evt) => {
    window.addEventListener(evt, resetIdleTimer, { passive: true });
  });

  // ---- On the Run (Duck & Peek) ----
  function schedulePeek() {
    clearTimeout(peekTimer);
    if (!prefs.onTheRun || prefs.hidden) return;
    const delay = 8000 + Math.random() * 8000;
    peekTimer = setTimeout(() => {
      if (!prefs.onTheRun || prefs.hidden) return;
      const maxX = Math.max(20, window.innerWidth - PET_SIZE * prefs.scale - 20);
      x = 20 + Math.random() * (maxX - 20);
      applyTransform();
      petEl.classList.add('is-peeking');
      setTimeout(() => {
        petEl.classList.remove('is-peeking');
        schedulePeek();
      }, 2400);
    }, delay);
  }

  function setOnTheRun(active) {
    prefs.onTheRun = active;
    saveState();
    clearReaction();
    petEl.classList.remove('is-peeking');
    if (active) {
      petEl.dataset.state = 'on-the-run';
      unlockAchievement('on_the_run');
      schedulePeek();
    } else {
      clearTimeout(peekTimer);
      petEl.dataset.state = 'idle';
      y = 0;
      applyTransform();
      resetIdleTimer();
    }
    syncVisibility();
  }

  summonPill.addEventListener('click', () => {
    if (prefs.hidden) {
      prefs.hidden = false;
      saveState();
      syncVisibility();
    }
    if (prefs.onTheRun) {
      setOnTheRun(false);
    }
    triggerReaction('heart', 1800);
    resetIdleTimer();
  });

  // ---- Portal Despawn & Respawn ----
  function spawnPortal(px, pyTop) {
    const portal = document.createElement('div');
    portal.className = 'pet-portal';
    portal.style.left = `${Math.round(px)}px`;
    portal.style.top = `${Math.round(pyTop)}px`;
    stage.appendChild(portal);
    setTimeout(() => portal.remove(), 600);
  }

  function runPortalRespawn() {
    if (physicsRaf) {
      cancelAnimationFrame(physicsRaf);
      physicsRaf = null;
    }
    unlockAchievement('portal');
    const clampedX = clamp(x, 24, Math.max(24, window.innerWidth - PET_SIZE * prefs.scale - 24));
    spawnPortal(clampedX, window.innerHeight - 28);
    petEl.style.opacity = '0';

    setTimeout(() => {
      x = clampedX;
      y = Math.max(220, window.innerHeight - 110);
      vx = 0;
      vy = -2;
      spawnPortal(clampedX, 18);
      petEl.style.opacity = '1';
      applyTransform();
      startPhysics();
    }, 320);
  }

  function replay(el, cls) {
    el.classList.remove('hopping', 'landing');
    void el.offsetWidth;
    el.classList.add(cls);
  }
  function squash() {
    if (!reducedMotion()) replay(petEl, 'landing');
  }

  // ---- Autonomous Floor Strolling ----
  let walkRaf = null;
  let walkTimer = null;
  function stopWalk() {
    cancelAnimationFrame(walkRaf);
    walkRaf = null;
    if (petEl.dataset.state === 'walk') petEl.dataset.state = 'idle';
  }

  function startWalk() {
    const busy = prefs.hidden || prefs.onTheRun || isDragging || physicsRaf || y > 0 || reducedMotion() ||
      petEl.dataset.state !== 'idle' || !menuEl.hidden || !modalBackdrop.hidden || petEl.matches(':hover, :focus-visible');
    if (busy) return;
    const target = clamp(x + (Math.random() < 0.5 ? -1 : 1) * (60 + Math.random() * 160), minXPos(), maxXPos());
    petEl.dataset.state = 'walk';
    let last = performance.now();
    function step(now) {
      if (petEl.dataset.state !== 'walk') {
        walkRaf = null;
        return;
      }
      const move = Math.min(50, now - last) * 0.045;
      last = now;
      if (Math.abs(target - x) <= move) {
        x = target;
        applyTransform();
        stopWalk();
        return;
      }
      x += Math.sign(target - x) * move;
      applyTransform();
      walkRaf = requestAnimationFrame(step);
    }
    walkRaf = requestAnimationFrame(step);
  }

  function scheduleWalk() {
    clearTimeout(walkTimer);
    walkTimer = setTimeout(() => {
      startWalk();
      scheduleWalk();
    }, 4000 + Math.random() * 5000);
  }

  petEl.addEventListener('pointerenter', stopWalk);

  // ---- Physics Loop ----
  function startPhysics() {
    stopWalk();
    if (physicsRaf) cancelAnimationFrame(physicsRaf);
    if (reducedMotion()) {
      y = 0;
      vx = 0;
      vy = 0;
      applyTransform();
      return;
    }

    const gravity = 0.65;
    function step() {
      vy -= gravity;
      x += vx;
      y += vy;

      const minX = minXPos();
      const maxX = maxXPos();
      if (x < minX - 36 || x > maxX + 36 || y < -24) {
        runPortalRespawn();
        return;
      }

      if (x <= minX) {
        x = minX;
        vx = Math.abs(vx) * 0.65;
      } else if (x >= maxX) {
        x = maxX;
        vx = -Math.abs(vx) * 0.65;
      }

      const maxY = Math.max(60, window.innerHeight - PET_SIZE * prefs.scale - FLOOR_OFFSET - 8);
      if (y > maxY) {
        y = maxY;
        vy = -Math.abs(vy) * 0.4;
      }

      if (y <= 0 && vy < 0) {
        y = 0;
        if (Math.abs(vy) > 4.5) {
          squash();
          vy = Math.abs(vy) * 0.35;
          vx *= 0.8;
        } else {
          vy = 0;
          vx *= 0.82;
          if (Math.abs(vx) < 0.35) {
            vx = 0;
            applyTransform();
            physicsRaf = null;
            resetIdleTimer();
            return;
          }
        }
      } else {
        vx *= 0.992;
      }

      applyTransform();
      physicsRaf = requestAnimationFrame(step);
    }

    physicsRaf = requestAnimationFrame(step);
  }

  // ---- Cursor Gaze + Dizzy Detection ----
  window.addEventListener('pointermove', (e) => {
    resetIdleTimer();
    if (prefs.hidden || prefs.onTheRun) return;

    const rect = petEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height * 0.5;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;

    if (pupilL && pupilR) {
      const angle = Math.atan2(dy, dx);
      const dist = Math.min(0.5, Math.hypot(dx, dy) / 90);
      const ox = Math.cos(angle) * dist;
      const oy = Math.sin(angle) * dist;
      pupilL.setAttribute('x', (4.5 + ox).toFixed(2));
      pupilL.setAttribute('y', (7.5 + oy).toFixed(2));
      pupilR.setAttribute('x', (10.5 + ox).toFixed(2));
      pupilR.setAttribute('y', (7.5 + oy).toFixed(2));
    }

    if (!isDragging && Math.abs(dy) < 120 && Math.abs(dx) > 12) {
      const side = dx > 0 ? 1 : -1;
      if (lastSide !== 0 && side !== lastSide) {
        const now = Date.now();
        flipTimestamps = flipTimestamps.filter((t) => now - t < 1300);
        flipTimestamps.push(now);
        if (flipTimestamps.length >= 6) {
          flipTimestamps = [];
          triggerDizzy();
        }
      }
      lastSide = side;
    }
  }, { passive: true });

  // ---- Drag, Flick & Click ----
  petEl.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || e.target === starBadge) return;
    closeMenu();
    if (prefs.onTheRun) {
      setOnTheRun(false);
      return;
    }
    if (physicsRaf) {
      cancelAnimationFrame(physicsRaf);
      physicsRaf = null;
    }

    isDragging = true;
    dragMoved = false;
    dragStartClientX = e.clientX;
    dragStartClientY = e.clientY;
    dragOffsetX = e.clientX - x;
    dragOffsetY = e.clientY + y;
    lastPointerSamples = [{ t: performance.now(), x: e.clientX, y: e.clientY }];
    petEl.style.setProperty('--tilt', '0deg');
    petEl.setPointerCapture(e.pointerId);
    petEl.dataset.state = 'drag';
    clearTimeout(reactionTimer);
    delete petEl.dataset.reaction;
  });

  petEl.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    if (Math.hypot(e.clientX - dragStartClientX, e.clientY - dragStartClientY) > 5) {
      dragMoved = true;
    }
    const nextX = e.clientX - dragOffsetX;
    if (!reducedMotion()) {
      petEl.style.setProperty('--tilt', `${clamp((x - nextX) * 1.5, -22, 22)}deg`);
    }
    x = nextX;
    y = dragOffsetY - e.clientY;
    applyTransform();

    const now = performance.now();
    lastPointerSamples.push({ t: now, x: e.clientX, y: e.clientY });
    lastPointerSamples = lastPointerSamples.filter((s) => now - s.t < 90);
  });

  function finishDrag(e) {
    if (!isDragging) return;
    isDragging = false;
    try {
      petEl.releasePointerCapture(e.pointerId);
    } catch (_) {}

    if (!dragMoved) {
      petEl.dataset.state = 'idle';
      triggerRandomReaction();
      return;
    }

    petEl.dataset.state = 'idle';
    const releasedAt = performance.now();
    lastPointerSamples = lastPointerSamples.filter((s) => releasedAt - s.t < 120);
    const first = lastPointerSamples[0];
    const last = lastPointerSamples[lastPointerSamples.length - 1];
    if (first && last && last.t > first.t) {
      const dt = Math.max(16, last.t - first.t);
      vx = clamp(((last.x - first.x) / dt) * 16, -28, 28);
      vy = clamp((-(last.y - first.y) / dt) * 16, -24, 24);
    } else {
      vx = 0;
      vy = 0;
    }

    if (Math.hypot(vx, vy) > 10) {
      unlockAchievement('flyer');
    }
    if (y > 0 || Math.hypot(vx, vy) > 1.5 || y < -12) {
      startPhysics();
    } else {
      y = 0;
      applyTransform();
      squash();
    }
  }

  petEl.addEventListener('pointerup', finishDrag);
  petEl.addEventListener('pointercancel', finishDrag);

  // ---- Keyboard Controls ----
  petEl.addEventListener('keydown', (e) => {
    resetIdleTimer();
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (prefs.onTheRun) {
        setOnTheRun(false);
      } else {
        triggerRandomReaction();
      }
      return;
    }

    if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
      e.preventDefault();
      const rect = petEl.getBoundingClientRect();
      openMenu(rect.left, rect.top);
      return;
    }

    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      if (prefs.onTheRun) return;
      const dir = e.key === 'ArrowRight' ? 1 : -1;

      if (e.shiftKey) {
        vx = dir * 22;
        vy = 11;
        unlockAchievement('flyer');
        startPhysics();
        return;
      }

      x = clamp(x + dir * 48, minXPos(), maxXPos());
      applyTransform();
      if (!reducedMotion()) {
        replay(petEl, 'hopping');
      }

      if (lastKeyDir && lastKeyDir !== e.key) {
        const now = Date.now();
        keyFlipTimestamps = keyFlipTimestamps.filter((t) => now - t < 1400);
        keyFlipTimestamps.push(now);
        if (keyFlipTimestamps.length >= 5) {
          keyFlipTimestamps = [];
          triggerDizzy();
        }
      }
      lastKeyDir = e.key;
    }
  });

  // ---- Context Menu ----
  function renderMenu() {
    const pct = Math.round(prefs.scale * 100);
    const av = AVATARS[prefs.avatar] || AVATARS.bit;
    menuEl.innerHTML = `
      <div class="pet-menu-header">
        <span>${av.name}</span>
        <span>${pct}%</span>
      </div>
      <div class="pet-menu-section-label">Avatar</div>
      <div class="pet-avatar-grid">
        ${AVATAR_ORDER.map((id) => {
          const item = AVATARS[id];
          return `<button type="button" class="pet-avatar-chip ${prefs.avatar === id ? 'is-active' : ''}" data-avatar="${id}">${item.name}</button>`;
        }).join('')}
      </div>
      <div class="pet-menu-sep"></div>
      <button type="button" class="pet-menu-item" data-act="achievements">
        <span>🏆 Achievements</span>
        <span>${prefs.achievements.length}/${ACHIEVEMENTS.length}</span>
      </button>
      <button type="button" class="pet-menu-item" data-act="run">
        <span>${prefs.onTheRun ? '👋 Come Back' : '🏃 Go on the Run'}</span>
      </button>
      <div class="pet-menu-sep"></div>
      <div class="pet-menu-row">
        <button type="button" class="pet-menu-chip" data-act="shrink" ${prefs.scale <= 0.45 ? 'disabled' : ''}>−20%</button>
        <button type="button" class="pet-menu-chip" data-act="reset">Reset</button>
        <button type="button" class="pet-menu-chip" data-act="grow" ${prefs.scale >= 2.35 ? 'disabled' : ''}>+20%</button>
      </div>
      <div class="pet-menu-sep"></div>
      <div class="pet-color-section">
        <div class="pet-color-swatches">
          <button type="button" class="pet-swatch ${prefs.colorMode === 'theme' ? 'is-active' : ''}" data-color="theme">Theme</button>
          <button type="button" class="pet-swatch ${prefs.colorMode === 'blue' ? 'is-active' : ''}" data-color="blue">
            <span class="pet-swatch-dot" style="background:${COLORS.blue}"></span>Blue
          </button>
          <button type="button" class="pet-swatch ${prefs.colorMode === 'green' ? 'is-active' : ''}" data-color="green">
            <span class="pet-swatch-dot" style="background:${COLORS.green}"></span>Green
          </button>
        </div>
        <div class="pet-custom-color">
          <input type="color" class="pet-color-native" value="${prefs.customColor}" aria-label="Pick custom pet color" />
          <input type="text" class="pet-color-hex" value="${prefs.customColor}" maxlength="7" aria-label="Hex color code" />
          <button type="button" class="pet-color-apply">Apply</button>
        </div>
      </div>
      <div class="pet-menu-sep"></div>
      <button type="button" class="pet-menu-item" data-act="hide">
        <span>👁️ Hide Pet</span>
      </button>
    `;

    const nativePicker = menuEl.querySelector('.pet-color-native');
    const hexInput = menuEl.querySelector('.pet-color-hex');
    nativePicker.addEventListener('input', () => {
      hexInput.value = nativePicker.value.toUpperCase();
    });
    hexInput.addEventListener('input', () => {
      if (/^#[0-9a-fA-F]{6}$/.test(hexInput.value.trim())) {
        nativePicker.value = hexInput.value.trim();
      }
    });

    menuEl.querySelectorAll('[data-avatar]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setAvatar(btn.dataset.avatar);
        unlockAchievement('customizer');
        renderMenu();
      });
    });

    menuEl.querySelectorAll('[data-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.act;
        if (act === 'achievements') {
          openAchievementsModal();
        } else if (act === 'run') {
          setOnTheRun(!prefs.onTheRun);
          closeMenu();
        } else if (act === 'grow') {
          prefs.scale = clamp(Math.round((prefs.scale + 0.2) * 10) / 10, 0.4, 2.4);
          unlockAchievement('customizer');
          saveState();
          applyTransform();
          renderMenu();
        } else if (act === 'shrink') {
          prefs.scale = clamp(Math.round((prefs.scale - 0.2) * 10) / 10, 0.4, 2.4);
          unlockAchievement('customizer');
          saveState();
          applyTransform();
          renderMenu();
        } else if (act === 'reset') {
          prefs.scale = 1;
          saveState();
          applyTransform();
          renderMenu();
        } else if (act === 'hide') {
          prefs.hidden = true;
          saveState();
          syncVisibility();
          closeMenu();
        }
      });
    });

    menuEl.querySelectorAll('[data-color]').forEach((btn) => {
      btn.addEventListener('click', () => {
        prefs.colorMode = btn.dataset.color;
        if (prefs.colorMode !== 'theme') unlockAchievement('customizer');
        saveState();
        applyColor();
        renderMenu();
      });
    });

    menuEl.querySelector('.pet-color-apply').addEventListener('click', () => {
      const hex = hexInput.value.trim();
      if (/^#[0-9a-fA-F]{6}$/.test(hex)) {
        prefs.customColor = hex.toUpperCase();
        prefs.colorMode = 'custom';
        unlockAchievement('customizer');
        saveState();
        applyColor();
        renderMenu();
      }
    });
  }

  function openMenu(clientX, clientY) {
    renderMenu();
    menuEl.hidden = false;
    const rect = menuEl.getBoundingClientRect();
    const left = clamp(clientX, 12, Math.max(12, window.innerWidth - rect.width - 12));
    const top = clamp(clientY - rect.height - 8, 12, Math.max(12, window.innerHeight - rect.height - 12));
    menuEl.style.left = `${Math.round(left)}px`;
    menuEl.style.top = `${Math.round(top)}px`;
  }

  function closeMenu() {
    menuEl.hidden = true;
  }

  petEl.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    e.stopPropagation();
    openMenu(e.clientX, e.clientY);
  });

  document.addEventListener('click', (e) => {
    const path = e.composedPath();
    if (!menuEl.hidden && !path.includes(menuEl) && !path.includes(petEl)) {
      closeMenu();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMenu();
      closeAchievementsModal();
    }
  });

  // ---- Portfolio Activity Hooks ----
  const themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      triggerReaction('cool', 1800);
    });
  }

  document.addEventListener('input', (e) => {
    if (menuEl.contains(e.target)) return;
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) {
      triggerReaction('typing', 1500);
    }
  });

  document.addEventListener('click', (e) => {
    const link = e.target && e.target.closest ? e.target.closest('a[target="_blank"]') : null;
    if (link && /credly\.com|github\.com/i.test(link.href || '')) {
      triggerReaction('button', 1800);
    }
  });

  window.addEventListener('resize', applyTransform, { passive: true });
  scheduleWalk();
  if (prefs.onTheRun && !prefs.hidden) {
    schedulePeek();
  } else {
    resetIdleTimer();
  }
})();
