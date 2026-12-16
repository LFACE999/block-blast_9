<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="apple-mobile-web-app-title" content="Block Blast" />
  <meta name="theme-color" content="#0f172a" />
  <title>Block Blast</title>
  <link id="apple-touch-icon" rel="apple-touch-icon" />
  <link id="app-manifest" rel="manifest" />
  <style>
    :root {
      --bg-top: #0f172a;
      --bg-bottom: #1e1b4b;
      --board-bg: #172033;
      --cell-empty: #222d44;
      --cell-border: rgba(255, 255, 255, 0.06);
      --text-main: #f8fafc;
      --text-muted: #94a3b8;
      --accent: #38bdf8;
      --gold: #fbbf24;
    }

    * {
      box-sizing: border-box;
      -webkit-tap-highlight-color: transparent;
      user-select: none;
      -webkit-user-select: none;
    }

    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: linear-gradient(165deg, var(--bg-top) 0%, var(--bg-bottom) 100%);
      color: var(--text-main);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      touch-action: none;
    }

    #app {
      position: relative;
      width: 100%;
      height: 100dvh;
      max-width: 480px;
      margin: 0 auto;
      padding: max(12px, env(safe-area-inset-top)) 16px max(16px, env(safe-area-inset-bottom));
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      align-items: center;
    }

    /* Header */
    .header {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      z-index: 2;
    }

    .stat-group {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .stat-box {
      background: rgba(30, 41, 59, 0.78);
      border: 1px solid rgba(255, 255, 255, 0.09);
      border-radius: 14px;
      padding: 6px 12px;
      min-width: 78px;
      text-align: center;
      backdrop-filter: blur(8px);
    }

    .stat-label {
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--text-muted);
    }

    .stat-value {
      font-size: 20px;
      font-weight: 800;
      line-height: 1.15;
      font-variant-numeric: tabular-nums;
    }

    .stat-value.best {
      color: var(--gold);
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .icon-btn {
      background: rgba(30, 41, 59, 0.85);
      border: 1px solid rgba(255, 255, 255, 0.12);
      color: var(--text-main);
      border-radius: 12px;
      height: 40px;
      padding: 0 12px;
      font-size: 13px;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      cursor: pointer;
    }

    .icon-btn:active {
      transform: scale(0.95);
    }

    .icon-btn.install-btn {
      background: linear-gradient(135deg, #0ea5e9, #6366f1);
      border-color: rgba(255, 255, 255, 0.25);
    }

    /* Board Area */
    .board-wrapper {
      position: relative;
      width: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      flex: 1;
      min-height: 0;
    }

    #board {
      position: relative;
      width: min(90vw, 370px, 47dvh);
      height: min(90vw, 370px, 47dvh);
      background: var(--board-bg);
      border-radius: 18px;
      padding: 8px;
      display: grid;
      grid-template-columns: repeat(8, 1fr);
      grid-template-rows: repeat(8, 1fr);
      gap: 5px;
      box-shadow: 0 18px 40px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.08);
    }

    #board.shake {
      animation: boardShake 0.26s ease-out;
    }

    @keyframes boardShake {
      0%, 100% { transform: translate(0, 0); }
      25% { transform: translate(-4px, 2px); }
      50% { transform: translate(4px, -2px); }
      75% { transform: translate(-2px, -1px); }
    }

    .cell {
      position: relative;
      background: var(--cell-empty);
      border-radius: 7px;
      border: 1px solid var(--cell-border);
      transition: transform 0.12s ease, background-color 0.12s ease, box-shadow 0.12s ease;
    }

    .cell.filled,
    .block-tile {
      border: none;
      box-shadow:
        inset 0 2px 3px rgba(255, 255, 255, 0.42),
        inset 0 -3px 4px rgba(0, 0, 0, 0.32),
        0 2px 5px rgba(0, 0, 0, 0.28);
    }

    .cell.ghost {
      opacity: 0.45;
      transform: scale(0.95);
    }

    .cell.clear-preview {
      box-shadow: 0 0 14px rgba(255, 255, 255, 0.85), inset 0 0 8px rgba(255, 255, 255, 0.65);
      filter: brightness(1.28);
    }

    .cell.pop-clear {
      animation: popClear 0.32s ease-out forwards;
    }

    @keyframes popClear {
      0% { transform: scale(1); filter: brightness(1.5); }
      45% { transform: scale(1.16); filter: brightness(1.8); }
      100% { transform: scale(0.2); opacity: 0; }
    }

    /* Tray */
    .tray {
      width: 100%;
      height: 126px;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
      align-items: center;
      justify-items: center;
      background: rgba(15, 23, 42, 0.55);
      border: 1px solid rgba(255, 255, 255, 0.07);
      border-radius: 18px;
      padding: 8px;
    }

    .tray-slot {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: grab;
      touch-action: none;
    }

    .tray-slot.disabled {
      opacity: 0.32;
      pointer-events: none;
    }

    .tray-slot.dragging-source {
      opacity: 0;
    }

    .piece-mini {
      display: grid;
      gap: 3px;
      pointer-events: none;
    }

    .mini-tile {
      width: 18px;
      height: 18px;
      border-radius: 4px;
    }

    .mini-empty {
      width: 18px;
      height: 18px;
    }

    /* Floating Drag Proxy */
    #drag-proxy {
      position: fixed;
      top: 0;
      left: 0;
      pointer-events: none;
      z-index: 100;
      display: none;
      will-change: transform;
      filter: drop-shadow(0 12px 18px rgba(0, 0, 0, 0.48));
    }

    .proxy-tile {
      border-radius: 7px;
    }

    /* Floating Score / Combo Banner */
    #toast-layer {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 90;
    }

    .floating-text {
      position: fixed;
      font-weight: 900;
      font-size: 22px;
      color: #fff;
      text-shadow: 0 3px 10px rgba(0, 0, 0, 0.7);
      transform: translate(-50%, -50%);
      animation: floatUp 0.85s ease-out forwards;
      white-space: nowrap;
    }

    @keyframes floatUp {
      0% { opacity: 0; transform: translate(-50%, -20%) scale(0.75); }
      20% { opacity: 1; transform: translate(-50%, -50%) scale(1.08); }
      100% { opacity: 0; transform: translate(-50%, -135%) scale(1); }
    }

    /* Particles */
    #fx-canvas {
      position: fixed;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 80;
    }

    /* Modal Overlays */
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(9, 13, 24, 0.82);
      backdrop-filter: blur(8px);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 20px;
      z-index: 200;
    }

    .modal-backdrop.open {
      display: flex;
    }

    .modal-card {
      width: 100%;
      max-width: 340px;
      background: #1e293b;
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 22px;
      padding: 24px 20px;
      text-align: center;
      box-shadow: 0 24px 48px rgba(0, 0, 0, 0.55);
    }

    .modal-card h2 {
      margin: 0 0 8px;
      font-size: 26px;
      font-weight: 900;
    }

    .modal-card p {
      margin: 0 0 18px;
      color: var(--text-muted);
      font-size: 14px;
      line-height: 1.5;
    }

    .final-score {
      font-size: 42px;
      font-weight: 900;
      color: var(--accent);
      margin: 6px 0 16px;
    }

    .primary-btn {
      width: 100%;
      padding: 14px;
      border: none;
      border-radius: 14px;
      background: linear-gradient(135deg, #38bdf8, #6366f1);
      color: #fff;
      font-size: 16px;
      font-weight: 800;
      cursor: pointer;
    }

    .primary-btn:active {
      transform: scale(0.97);
    }
  </style>
</head>
<body>
  <canvas id="fx-canvas"></canvas>
  <div id="toast-layer"></div>
  <div id="drag-proxy"></div>

  <div id="app">
    <div class="header">
      <div class="stat-group">
        <div class="stat-box">
          <div class="stat-label">Score</div>
          <div class="stat-value" id="score-val">0</div>
        </div>
        <div class="stat-box">
          <div class="stat-label">Best</div>
          <div class="stat-value best" id="best-val">0</div>
        </div>
      </div>

      <div class="header-actions">
        <button class="icon-btn install-btn" id="install-btn" style="display:none;">Install</button>
        <button class="icon-btn" id="sound-btn" aria-label="Toggle Sound">🔊</button>
        <button class="icon-btn" id="restart-btn" aria-label="Restart">↻</button>
      </div>
    </div>

    <div class="board-wrapper">
      <div id="board"></div>
    </div>

    <div class="tray" id="tray">
      <div class="tray-slot" data-slot="0"></div>
      <div class="tray-slot" data-slot="1"></div>
      <div class="tray-slot" data-slot="2"></div>
    </div>
  </div>

  <!-- Game Over Modal -->
  <div class="modal-backdrop" id="gameover-modal">
    <div class="modal-card">
      <h2>No Moves Left</h2>
      <p>Final Score</p>
      <div class="final-score" id="final-score-val">0</div>
      <button class="primary-btn" id="play-again-btn">Play Again</button>
    </div>
  </div>

  <!-- iOS Install Help Modal -->
  <div class="modal-backdrop" id="ios-install-modal">
    <div class="modal-card">
      <h2>Install on iPhone</h2>
      <p>Tap Safari's <strong>Share</strong> button at the bottom of your screen, then choose <strong>Add to Home Screen</strong> for fullscreen offline play.</p>
      <button class="primary-btn" id="close-ios-modal-btn">Got It</button>
    </div>
  </div>

  <script>
    /* =========================================
       1. PWA ICON, MANIFEST & SERVICE WORKER
       ========================================= */
    (function setupPWA() {
      const iconCanvas = document.createElement('canvas');
      iconCanvas.width = 512;
      iconCanvas.height = 512;
      const ctx = iconCanvas.getContext('2d');

      const bg = ctx.createLinearGradient(0, 0, 512, 512);
      bg.addColorStop(0, '#0f172a');
      bg.addColorStop(1, '#312e81');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 512, 512);

      const tileColors = ['#38bdf8', '#fbbf24', '#f43f5e', '#34d399'];
      const coords = [
        [110, 110], [264, 110],
        [110, 264], [264, 264]
      ];
      coords.forEach(([x, y], i) => {
        ctx.fillStyle = tileColors[i];
        ctx.beginPath();
        ctx.roundRect(x, y, 138, 138, 28);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.beginPath();
        ctx.roundRect(x + 12, y + 10, 114, 42, 16);
        ctx.fill();
      });

      const iconUrl = iconCanvas.toDataURL('image/png');
      document.getElementById('apple-touch-icon').href = iconUrl;

      const manifest = {
        name: 'Block Blast',
        short_name: 'Block Blast',
        start_url: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#0f172a',
        theme_color: '#0f172a',
        icons: [
          { src: iconUrl, sizes: '512x512', type: 'image/png', purpose: 'any maskable' }
        ]
      };
      const manifestBlob = new Blob([JSON.stringify(manifest)], { type: 'application/manifest+json' });
      document.getElementById('app-manifest').href = URL.createObjectURL(manifestBlob);

      if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      }

      const installBtn = document.getElementById('install-btn');
      const iosModal = document.getElementById('ios-install-modal');
      let deferredPrompt = null;

      window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        installBtn.style.display = 'inline-flex';
      });

      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
      if (isIOS && !isStandalone) {
        installBtn.style.display = 'inline-flex';
      }

      installBtn.addEventListener('click', async () => {
        if (deferredPrompt) {
          deferredPrompt.prompt();
          await deferredPrompt.userChoice;
          deferredPrompt = null;
          installBtn.style.display = 'none';
        } else if (isIOS) {
          iosModal.classList.add('open');
        }
      });

      document.getElementById('close-ios-modal-btn').addEventListener('click', () => {
        iosModal.classList.remove('open');
      });
    })();

    /* =========================================
       2. WEB AUDIO SYNTHESIZED SFX
       ========================================= */
    class SoundEngine {
      constructor() {
        this.muted = false;
        this.ctx = null;
      }
      unlock() {
        if (!this.ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) this.ctx = new AudioCtx();
        }
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume();
        }
      }
      playTone(freq, type = 'sine', duration = 0.12, gainVal = 0.14, delay = 0) {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(gainVal, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + duration);
      }
      pickup() { this.playTone(340, 'triangle', 0.08, 0.12); }
      place() { this.playTone(220, 'sine', 0.11, 0.18); }
      invalid() { this.playTone(130, 'sawtooth', 0.12, 0.08); }
      clear(combo) {
        const base = 440 + Math.min(combo, 6) * 55;
        [0, 1, 2, 3].forEach((step) => {
          this.playTone(base * Math.pow(1.18, step), 'triangle', 0.18, 0.16, step * 0.045);
        });
      }
      gameOver() {
        [330, 293, 261, 220].forEach((f, idx) => {
          this.playTone(f, 'sawtooth', 0.22, 0.1, idx * 0.11);
        });
      }
    }
    const sfx = new SoundEngine();

    /* =========================================
       3. PARTICLE SYSTEM
       ========================================= */
    const fxCanvas = document.getElementById('fx-canvas');
    const fxCtx = fxCanvas.getContext('2d');
    let particles = [];

    function resizeFxCanvas() {
      fxCanvas.width = window.innerWidth * devicePixelRatio;
      fxCanvas.height = window.innerHeight * devicePixelRatio;
      fxCtx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    }
    window.addEventListener('resize', resizeFxCanvas);
    resizeFxCanvas();

    function spawnParticles(x, y, color, count = 10) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.8 + Math.random() * 4.5;
        particles.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          size: 4 + Math.random() * 5,
          color,
          life: 1
        });
      }
    }

    function tickParticles() {
      fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      particles = particles.filter((p) => p.life > 0.02);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.18;
        p.life *= 0.92;
        fxCtx.globalAlpha = p.life;
        fxCtx.fillStyle = p.color;
        fxCtx.beginPath();
        fxCtx.roundRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size, 2);
        fxCtx.fill();
      }
      fxCtx.globalAlpha = 1;
      requestAnimationFrame(tickParticles);
    }
    requestAnimationFrame(tickParticles);

    /* =========================================
       4. GAME CONSTANTS & POLYOMINO SHAPES
       ========================================= */
    const GRID_SIZE = 8;
    const COLORS = [
      'linear-gradient(145deg, #38bdf8, #0284c7)',
      'linear-gradient(145deg, #fbbf24, #d97706)',
      'linear-gradient(145deg, #f43f5e, #be123c)',
      'linear-gradient(145deg, #34d399, #059669)',
      'linear-gradient(145deg, #a78bfa, #6d28d9)',
      'linear-gradient(145deg, #fb923c, #c2410c)'
    ];
    const FLAT_COLORS = ['#38bdf8', '#fbbf24', '#f43f5e', '#34d399', '#a78bfa', '#fb923c'];

    const SHAPES = [
      [[1]],
      [[1, 1]], [[1], [1]],
      [[1, 1, 1]], [[1], [1], [1]],
      [[1, 1, 1, 1]], [[1], [1], [1], [1]],
      [[1, 1, 1, 1, 1]], [[1], [1], [1], [1], [1]],
      [[1, 1], [1, 1]],
      [[1, 1, 1], [1, 1, 1], [1, 1, 1]],
      [[1, 1, 1], [1, 1, 1]], [[1, 1], [1, 1], [1, 1]],
      [[1, 0], [1, 1]], [[0, 1], [1, 1]], [[1, 1], [1, 0]], [[1, 1], [0, 1]],
      [[1, 0, 0], [1, 0, 0], [1, 1, 1]],
      [[0, 0, 1], [0, 0, 1], [1, 1, 1]],
      [[1, 1, 1], [1, 0, 0], [1, 0, 0]],
      [[1, 1, 1], [0, 0, 1], [0, 0, 1]],
      [[1, 1, 1], [0, 1, 0]], [[0, 1, 0], [1, 1, 1]],
      [[1, 0], [1, 1], [1, 0]], [[0, 1], [1, 1], [0, 1]],
      [[1, 1, 0], [0, 1, 1]], [[0, 1, 1], [1, 1, 0]]
    ];

    /* =========================================
       5. GAME STATE & CORE LOGIC
       ========================================= */
    let grid = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(null));
    let trayPieces = [null, null, null];
    let score = 0;
    let bestScore = Number(localStorage.getItem('block_blast_best') || 0);
    let comboStreak = 0;

    const boardEl = document.getElementById('board');
    const scoreEl = document.getElementById('score-val');
    const bestEl = document.getElementById('best-val');
    const traySlots = Array.from(document.querySelectorAll('.tray-slot'));
    const dragProxy = document.getElementById('drag-proxy');
    const cellElements = [];

    function buildBoardDOM() {
      boardEl.innerHTML = '';
      for (let r = 0; r < GRID_SIZE; r++) {
        cellElements[r] = [];
        for (let c = 0; c < GRID_SIZE; c++) {
          const cell = document.createElement('div');
          cell.className = 'cell';
          boardEl.appendChild(cell);
          cellElements[r][c] = cell;
        }
      }
    }

    function updateScore(add) {
      score += add;
      scoreEl.textContent = score;
      if (score > bestScore) {
        bestScore = score;
        localStorage.setItem('block_blast_best', String(bestScore));
      }
      bestEl.textContent = bestScore;
    }

    function randomPiece() {
      const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
      const colorIdx = Math.floor(Math.random() * COLORS.length);
      return { shape, color: COLORS[colorIdx], flatColor: FLAT_COLORS[colorIdx] };
    }

    function refillTray() {
      for (let i = 0; i < 3; i++) {
        trayPieces[i] = randomPiece();
      }
      renderTray();
    }

    function canPlace(shape, startR, startC) {
      for (let r = 0; r < shape.length; r++) {
        for (let c = 0; c < shape[r].length; c++) {
          if (!shape[r][c]) continue;
          const gr = startR + r;
          const gc = startC + c;
          if (gr < 0 || gr >= GRID_SIZE || gc < 0 || gc >= GRID_SIZE) return false;
          if (grid[gr][gc] !== null) return false;
        }
      }
      return true;
    }

    function canPlaceAnywhere(shape) {
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          if (canPlace(shape, r, c)) return true;
        }
      }
      return false;
    }

    function renderBoard() {
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          const el = cellElements[r][c];
          el.className = 'cell';
          el.style.background = '';
          if (grid[r][c]) {
            el.classList.add('filled');
            el.style.background = grid[r][c].color;
          }
        }
      }
    }

    function renderTray() {
      traySlots.forEach((slotEl, idx) => {
        slotEl.innerHTML = '';
        slotEl.classList.remove('disabled', 'dragging-source');
        const piece = trayPieces[idx];
        if (!piece) return;

        const rows = piece.shape.length;
        const cols = piece.shape[0].length;
        const mini = document.createElement('div');
        mini.className = 'piece-mini';
        mini.style.gridTemplateColumns = `repeat(${cols}, 18px)`;

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const tile = document.createElement('div');
            if (piece.shape[r][c]) {
              tile.className = 'mini-tile block-tile';
              tile.style.background = piece.color;
            } else {
              tile.className = 'mini-empty';
            }
            mini.appendChild(tile);
          }
        }
        slotEl.appendChild(mini);

        if (!canPlaceAnywhere(piece.shape)) {
          slotEl.classList.add('disabled');
        }
      });
    }

    function showToast(text, x, y, color = '#fbbf24') {
      const el = document.createElement('div');
      el.className = 'floating-text';
      el.textContent = text;
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.color = color;
      document.getElementById('toast-layer').appendChild(el);
      setTimeout(() => el.remove(), 900);
    }

    function findLinesAfterHypothetical(shape, startR, startC) {
      const temp = grid.map((row) => row.slice());
      for (let r = 0; r < shape.length; r++) {
        for (let c = 0; c < shape[r].length; c++) {
          if (shape[r][c]) temp[startR + r][startC + c] = true;
        }
      }
      const fullRows = [];
      const fullCols = [];
      for (let r = 0; r < GRID_SIZE; r++) {
        if (temp[r].every(Boolean)) fullRows.push(r);
      }
      for (let c = 0; c < GRID_SIZE; c++) {
        let all = true;
        for (let r = 0; r < GRID_SIZE; r++) {
          if (!temp[r][c]) { all = false; break; }
        }
        if (all) fullCols.push(c);
      }
      return { fullRows, fullCols };
    }

    function clearPreviews() {
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          const el = cellElements[r][c];
          el.classList.remove('ghost', 'clear-preview');
          if (!grid[r][c]) {
            el.style.background = '';
          }
        }
      }
    }

    function showPlacementPreview(piece, startR, startC) {
      clearPreviews();
      for (let r = 0; r < piece.shape.length; r++) {
        for (let c = 0; c < piece.shape[r].length; c++) {
          if (!piece.shape[r][c]) continue;
          const el = cellElements[startR + r][startC + c];
          el.classList.add('ghost');
          el.style.background = piece.color;
        }
      }

      const { fullRows, fullCols } = findLinesAfterHypothetical(piece.shape, startR, startC);
      fullRows.forEach((r) => {
        for (let c = 0; c < GRID_SIZE; c++) cellElements[r][c].classList.add('clear-preview');
      });
      fullCols.forEach((c) => {
        for (let r = 0; r < GRID_SIZE; r++) cellElements[r][c].classList.add('clear-preview');
      });
    }

    function commitPlacement(slotIndex, piece, startR, startC) {
      let placedTiles = 0;
      for (let r = 0; r < piece.shape.length; r++) {
        for (let c = 0; c < piece.shape[r].length; c++) {
          if (!piece.shape[r][c]) continue;
          grid[startR + r][startC + c] = { color: piece.color, flatColor: piece.flatColor };
          placedTiles++;
        }
      }

      trayPieces[slotIndex] = null;
      renderBoard();
      sfx.place();
      updateScore(placedTiles * 10);

      // Check full rows and columns
      const fullRows = [];
      const fullCols = [];
      for (let r = 0; r < GRID_SIZE; r++) {
        if (grid[r].every((cell) => cell !== null)) fullRows.push(r);
      }
      for (let c = 0; c < GRID_SIZE; c++) {
        let full = true;
        for (let r = 0; r < GRID_SIZE; r++) {
          if (grid[r][c] === null) { full = false; break; }
        }
        if (full) fullCols.push(c);
      }

      const linesCleared = fullRows.length + fullCols.length;
      if (linesCleared > 0) {
        comboStreak++;
        const toClear = new Set();
        fullRows.forEach((r) => { for (let c = 0; c < GRID_SIZE; c++) toClear.add(`${r},${c}`); });
        fullCols.forEach((c) => { for (let r = 0; r < GRID_SIZE; r++) toClear.add(`${r},${c}`); });

        toClear.forEach((key) => {
          const [r, c] = key.split(',').map(Number);
          const cellEl = cellElements[r][c];
          const rect = cellEl.getBoundingClientRect();
          const flatColor = grid[r][c] ? grid[r][c].flatColor : '#38bdf8';
          spawnParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, flatColor, 7);
          cellEl.classList.add('pop-clear');
          grid[r][c] = null;
        });

        const bonus = linesCleared * 100 * comboStreak;
        updateScore(bonus);
        sfx.clear(comboStreak);

        boardEl.classList.remove('shake');
        void boardEl.offsetWidth;
        boardEl.classList.add('shake');

        const boardRect = boardEl.getBoundingClientRect();
        const label = comboStreak > 1 ? `COMBO x${comboStreak}! +${bonus}` : `+${bonus}`;
        showToast(label, boardRect.left + boardRect.width / 2, boardRect.top + boardRect.height / 2);

        setTimeout(() => {
          renderBoard();
          postTurnCheck();
        }, 280);
      } else {
        comboStreak = 0;
        postTurnCheck();
      }
    }

    function postTurnCheck() {
      if (trayPieces.every((p) => p === null)) {
        refillTray();
      } else {
        renderTray();
      }

      const remaining = trayPieces.filter(Boolean);
      const anyMovePossible = remaining.some((p) => canPlaceAnywhere(p.shape));
      if (!anyMovePossible) {
        sfx.gameOver();
        document.getElementById('final-score-val').textContent = score;
        document.getElementById('gameover-modal').classList.add('open');
      }
    }

    /* =========================================
       6. PRECISION POINTER DRAG & SNAP ENGINE
       ========================================= */
    let activeDrag = null;

    function getBoardMetrics() {
      const r00 = cellElements[0][0].getBoundingClientRect();
      const r01 = cellElements[0][1].getBoundingClientRect();
      const r10 = cellElements[1][0].getBoundingClientRect();
      return {
        originCenterX: r00.left + r00.width / 2,
        originCenterY: r00.top + r00.height / 2,
        cellWidth: r00.width,
        cellHeight: r00.height,
        pitchX: r01.left - r00.left,
        pitchY: r10.top - r00.top,
        gapX: r01.left - r00.right,
        gapY: r10.top - r00.bottom
      };
    }

    function buildDragProxy(piece, metrics) {
      const rows = piece.shape.length;
      const cols = piece.shape[0].length;
      dragProxy.innerHTML = '';
      dragProxy.style.display = 'grid';
      dragProxy.style.gridTemplateColumns = `repeat(${cols}, ${metrics.cellWidth}px)`;
      dragProxy.style.gridTemplateRows = `repeat(${rows}, ${metrics.cellHeight}px)`;
      dragProxy.style.columnGap = `${metrics.gapX}px`;
      dragProxy.style.rowGap = `${metrics.gapY}px`;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const tile = document.createElement('div');
          if (piece.shape[r][c]) {
            tile.className = 'proxy-tile block-tile';
            tile.style.background = piece.color;
          }
          dragProxy.appendChild(tile);
        }
      }
    }

    function updateDragPosition(clientX, clientY, isTouch) {
      if (!activeDrag) return;
      const { piece, metrics } = activeDrag;
      const rows = piece.shape.length;
      const cols = piece.shape[0].length;

      const proxyWidth = cols * metrics.cellWidth + (cols - 1) * metrics.gapX;
      const proxyHeight = rows * metrics.cellHeight + (rows - 1) * metrics.gapY;
      const touchLiftY = isTouch ? 86 : 24;

      let proxyLeft = clientX - proxyWidth / 2;
      let proxyTop = clientY - proxyHeight - touchLiftY + metrics.cellHeight / 2;

      const topLeftCenterX = proxyLeft + metrics.cellWidth / 2;
      const topLeftCenterY = proxyTop + metrics.cellHeight / 2;

      const targetCol = Math.round((topLeftCenterX - metrics.originCenterX) / metrics.pitchX);
      const targetRow = Math.round((topLeftCenterY - metrics.originCenterY) / metrics.pitchY);

      if (canPlace(piece.shape, targetRow, targetCol)) {
        activeDrag.validTarget = { row: targetRow, col: targetCol };
        showPlacementPreview(piece, targetRow, targetCol);

        const snapLeft = metrics.originCenterX + targetCol * metrics.pitchX - metrics.cellWidth / 2;
        const snapTop = metrics.originCenterY + targetRow * metrics.pitchY - metrics.cellHeight / 2;
        proxyLeft = proxyLeft * 0.35 + snapLeft * 0.65;
        proxyTop = proxyTop * 0.35 + snapTop * 0.65;
      } else {
        activeDrag.validTarget = null;
        clearPreviews();
      }

      dragProxy.style.transform = `translate3d(${proxyLeft}px, ${proxyTop}px, 0)`;
    }

    traySlots.forEach((slotEl) => {
      slotEl.addEventListener('pointerdown', (e) => {
        const slotIndex = Number(slotEl.dataset.slot);
        const piece = trayPieces[slotIndex];
        if (!piece || slotEl.classList.contains('disabled')) return;

        sfx.unlock();
        sfx.pickup();

        const metrics = getBoardMetrics();
        buildDragProxy(piece, metrics);
        slotEl.classList.add('dragging-source');
        slotEl.setPointerCapture(e.pointerId);

        activeDrag = {
          pointerId: e.pointerId,
          slotIndex,
          slotEl,
          piece,
          metrics,
          isTouch: e.pointerType === 'touch',
          validTarget: null
        };

        updateDragPosition(e.clientX, e.clientY, activeDrag.isTouch);
      });

      slotEl.addEventListener('pointermove', (e) => {
        if (!activeDrag || e.pointerId !== activeDrag.pointerId) return;
        updateDragPosition(e.clientX, e.clientY, activeDrag.isTouch);
      });

      const endDrag = (e) => {
        if (!activeDrag || e.pointerId !== activeDrag.pointerId) return;
        const { slotIndex, slotEl: srcSlot, piece, validTarget } = activeDrag;

        dragProxy.style.display = 'none';
        clearPreviews();
        activeDrag = null;

        if (validTarget) {
          commitPlacement(slotIndex, piece, validTarget.row, validTarget.col);
        } else {
          srcSlot.classList.remove('dragging-source');
          sfx.invalid();
        }
      };

      slotEl.addEventListener('pointerup', endDrag);
      slotEl.addEventListener('pointercancel', endDrag);
    });

    /* =========================================
       7. CONTROLS & INITIALIZATION
       ========================================= */
    function startNewGame() {
      grid = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(null));
      score = 0;
      comboStreak = 0;
      updateScore(0);
      renderBoard();
      refillTray();
      document.getElementById('gameover-modal').classList.remove('open');
    }

    document.getElementById('restart-btn').addEventListener('click', startNewGame);
    document.getElementById('play-again-btn').addEventListener('click', startNewGame);

    const soundBtn = document.getElementById('sound-btn');
    soundBtn.addEventListener('click', () => {
      sfx.muted = !sfx.muted;
      soundBtn.textContent = sfx.muted ? '🔇' : '🔊';
    });

    buildBoardDOM();
    startNewGame();
  </script>
</body>
</html>