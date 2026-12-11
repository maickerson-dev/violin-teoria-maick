// Estado global gamificado con progreso honesto por módulo
const state = {
  streak: 0,
  currentModule: 1,
  subTab: 'theory', // 'theory' | 'practice'
  clef: 'sol',
  modules: {
    1: { idx: 0, total: 5, points: 0, maxPoints: 100, attemptsLeft: 2, done: false },
    2: { idx: 0, total: 4, points: 0, maxPoints: 80,  attemptsLeft: 2, done: false },
    3: { idx: 0, total: 4, points: 0, maxPoints: 80,  attemptsLeft: 2, done: false },
    4: { idx: 0, total: 5, points: 0, maxPoints: 100, attemptsLeft: 2, done: false },
    5: { idx: 0, total: 6, points: 0, maxPoints: 120, attemptsLeft: 2, done: false }
  }
};

const stage = document.getElementById('stage');
const scoreEl = document.getElementById('score-value');
const streakEl = document.getElementById('streak-value');
const levelEl = document.getElementById('level-value');
const toastEl = document.getElementById('toast');
const soundBtn = document.getElementById('sound-toggle');

function getTotalScore() {
  return Object.values(state.modules).reduce((sum, m) => sum + m.points, 0);
}

soundBtn.addEventListener('click', () => {
  const next = !SoundEngine.isMuted();
  SoundEngine.setMuted(next);
  soundBtn.textContent = next ? '🔇' : '🔊';
  showToast(next ? 'Sonido silenciado' : 'Sonido activado 🎵');
});

function updateStatsUI() {
  const total = getTotalScore();
  scoreEl.textContent = total;
  streakEl.textContent = state.streak;
  levelEl.textContent = Math.floor(total / 80) + 1;

  document.querySelectorAll('.mod-btn').forEach(btn => {
    const id = Number(btn.dataset.module);
    if (state.modules[id]?.done) {
      btn.classList.add('done');
      const numEl = btn.querySelector('.mod-num');
      if (numEl) numEl.textContent = '✅';
    }
  });
}

let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2400);
}

document.querySelectorAll('.mod-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.mod-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.currentModule = Number(btn.dataset.module);
    state.subTab = 'theory';
    renderModule();
  });
});

function switchSubTab(tab) {
  state.subTab = tab;
  renderModule();
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function renderProgressHeader(modId) {
  const m = state.modules[modId];
  const pct = Math.round((m.idx / m.total) * 100);
  return `
    <div class="progress-wrap">
      <div class="progress-meta">
        <span>Progreso: ${m.idx} de ${m.total} (${pct}%)</span>
        <span>Puntos del módulo: ${m.points} / ${m.maxPoints}</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill" style="width:${pct}%"></div>
      </div>
    </div>
  `;
}

function renderModuleCompleted(modId, title) {
  const m = state.modules[modId];
  return `
    <div class="card" style="text-align:center; padding:34px 20px;">
      <div style="font-size:3.5rem;">🎉</div>
      <h3 style="font-size:1.5rem; margin:10px 0;">¡${title} completado!</h3>
      <p style="font-size:1.1rem; margin-bottom:16px;">
        Obtuviste <strong>${m.points} de ${m.maxPoints} puntos</strong> posibles.
      </p>
      <p style="color:var(--muted); font-size:0.9rem;">Puedes repasar la pestaña de Teoría o avanzar al siguiente módulo.</p>
    </div>
  `;
}

function handleAnswer(modId, isCorrect, btn, onAdvance) {
  const m = state.modules[modId];
  if (isCorrect) {
    btn.classList.add('correct');
    const earned = m.attemptsLeft === 2 ? 20 : 10;
    m.points += earned;
    state.streak += 1;
    SoundEngine.playSuccess();
    Confetti.burst(state.streak >= 3 ? 65 : 35);
    showToast(`¡Correcto! +${earned} pts 🌟`);
    m.idx += 1;
    m.attemptsLeft = 2;
    if (m.idx >= m.total) m.done = true;
    updateStatsUI();
    setTimeout(onAdvance, 1000);
  } else {
    btn.classList.add('wrong');
    btn.disabled = true;
    state.streak = 0;
    m.attemptsLeft -= 1;
    SoundEngine.playError();
    updateStatsUI();
    if (m.attemptsLeft <= 0) {
      showToast('Sin más intentos en esta pregunta. Pasamos a la siguiente.');
      m.idx += 1;
      m.attemptsLeft = 2;
      if (m.idx >= m.total) m.done = true;
      updateStatsUI();
      setTimeout(onAdvance, 1200);
    } else {
      showToast('¡Casi! Te queda 1 intento (vale 10 pts).');
      const attEl = document.getElementById('attempts-pill');
      if (attEl) attEl.textContent = `Intentos restantes: ${m.attemptsLeft}`;
    }
  }
}

function renderModule() {
  switch (state.currentModule) {
    case 1: renderModule1(); break;
    case 2: renderModule2(); break;
    case 3: renderModule3(); break;
    case 4: renderModule4(); break;
    case 5: renderModule5(); break;
    case 6: renderRanking(); break;
  }
}

/* =========================================================
   MÓDULO 1: EL PENTAGRAMA
   ========================================================= */
const CLEF_DATA = {
  sol: {
    name: 'Clave de Sol (2ª línea)', symbol: '𝄞',
    desc: 'Se usa para el violín, la flauta y la mano derecha del piano. La 2ª línea siempre es Sol.',
    lines: [
      { pos: 0, note: 'Mi', freq: 'E4', label: '1ª línea: Mi' },
      { pos: 2, note: 'Sol', freq: 'G4', label: '2ª línea: Sol' },
      { pos: 4, note: 'Si', freq: 'B4', label: '3ª línea: Si' },
      { pos: 6, note: 'Re', freq: 'D5', label: '4ª línea: Re' },
      { pos: 8, note: 'Fa', freq: 'F5', label: '5ª línea: Fa' }
    ],
    spaces: [
      { pos: 1, note: 'Fa', freq: 'F4', label: '1º espacio: Fa' },
      { pos: 3, note: 'La', freq: 'A4', label: '2º espacio: La' },
      { pos: 5, note: 'Do', freq: 'C5', label: '3º espacio: Do' },
      { pos: 7, note: 'Mi', freq: 'E5', label: '4º espacio: Mi' }
    ]
  },
  do: {
    name: 'Clave de Do (3ª línea)', symbol: '𝄡',
    desc: 'Se usa principalmente para la viola. La 3ª línea central siempre es Do.',
    lines: [
      { pos: 0, note: 'Fa', freq: 'F3', label: '1ª línea: Fa' },
      { pos: 2, note: 'La', freq: 'A3', label: '2ª línea: La' },
      { pos: 4, note: 'Do', freq: 'C4', label: '3ª línea: Do' },
      { pos: 6, note: 'Mi', freq: 'E4', label: '4ª línea: Mi' },
      { pos: 8, note: 'Sol', freq: 'G4', label: '5ª línea: Sol' }
    ],
    spaces: [
      { pos: 1, note: 'Sol', freq: 'G3', label: '1º espacio: Sol' },
      { pos: 3, note: 'Si', freq: 'B3', label: '2º espacio: Si' },
      { pos: 5, note: 'Re', freq: 'D4', label: '3º espacio: Re' },
      { pos: 7, note: 'Fa', freq: 'F4', label: '4º espacio: Fa' }
    ]
  },
  fa: {
    name: 'Clave de Fa (4ª línea)', symbol: '𝄢',
    desc: 'Se usa para el violonchelo, contrabajo y mano izquierda del piano. La 4ª línea siempre es Fa.',
    lines: [
      { pos: 0, note: 'Sol', freq: 'G2', label: '1ª línea: Sol' },
      { pos: 2, note: 'Si', freq: 'B2', label: '2ª línea: Si' },
      { pos: 4, note: 'Re', freq: 'D3', label: '3ª línea: Re' },
      { pos: 6, note: 'Fa', freq: 'F3', label: '4ª línea: Fa' },
      { pos: 8, note: 'La', freq: 'A3', label: '5ª línea: La' }
    ],
    spaces: [
      { pos: 1, note: 'La', freq: 'A2', label: '1º espacio: La' },
      { pos: 3, note: 'Do', freq: 'C3', label: '2º espacio: Do' },
      { pos: 5, note: 'Mi', freq: 'E3', label: '3º espacio: Mi' },
      { pos: 7, note: 'Sol', freq: 'G3', label: '4º espacio: Sol' }
    ]
  }
};

function buildStaffSVG(clefKey, highlightPos = null, interactive = true) {
  const data = CLEF_DATA[clefKey];
  const allNotes = [...data.lines, ...data.spaces].sort((a, b) => a.pos - b.pos);
  const yForPos = pos => 130 - pos * 12;

  let linesSvg = '';
  for (let i = 0; i < 5; i++) {
    const y = yForPos(i * 2);
    linesSvg += `<line x1="20" y1="${y}" x2="540" y2="${y}" stroke="#2b2d42" stroke-width="2" />`;
  }

  let notesSvg = '';
  if (highlightPos !== null) {
    const target = allNotes.find(n => n.pos === highlightPos);
    if (target) {
      const y = yForPos(target.pos);
      notesSvg += `
        <ellipse cx="290" cy="${y}" rx="13" ry="9" fill="#ff7b54" stroke="#2b2d42" stroke-width="2" />
        <line x1="302" y1="${y}" x2="302" y2="${y - 42}" stroke="#2b2d42" stroke-width="2.5" />
      `;
    }
  } else if (interactive) {
    allNotes.forEach((n, idx) => {
      const x = 135 + idx * 45;
      const y = yForPos(n.pos);
      const color = n.pos % 2 === 0 ? '#6c4ab6' : '#ff7b54';
      notesSvg += `
        <g class="note-dot" onclick="SoundEngine.playNote('${n.freq}', 0.6); showToast('${n.label}')">
          <ellipse cx="${x}" cy="${y}" rx="11" ry="8" fill="${color}" />
          <text x="${x}" y="${y + 24}" text-anchor="middle" font-size="12" font-weight="800" fill="#2b2d42">${n.note}</text>
        </g>
      `;
    });
  }

  return `
    <svg viewBox="0 0 560 175" width="100%" style="max-width:560px">
      ${linesSvg}
      <text x="36" y="${clefKey === 'sol' ? 118 : clefKey === 'do' ? 105 : 98}" font-size="68" fill="#2b2d42">${data.symbol}</text>
      ${notesSvg}
    </svg>
  `;
}

let m1Target = null;
let lastM1Pos = null;

function renderModule1() {
  const clef = CLEF_DATA[state.clef];
  const m = state.modules[1];

  let bodyHtml = '';
  if (state.subTab === 'theory') {
    bodyHtml = `
      <div class="tabs">
        <button class="tab-btn ${state.clef === 'sol' ? 'active' : ''}" onclick="state.clef='sol'; renderModule1()">𝄞 Clave de Sol</button>
        <button class="tab-btn ${state.clef === 'do' ? 'active' : ''}" onclick="state.clef='do'; renderModule1()">𝄡 Clave de Do</button>
        <button class="tab-btn ${state.clef === 'fa' ? 'active' : ''}" onclick="state.clef='fa'; renderModule1()">𝄢 Clave de Fa</button>
      </div>
      <div class="card">
        <h3>${clef.name}</h3>
        <p style="margin-bottom:12px;">${clef.desc}</p>
        <div class="staff-box">${buildStaffSVG(state.clef, null, true)}</div>
        <p style="margin-top:10px; font-size:0.88rem; color:var(--muted);">
          🟣 Morado = <strong>Líneas</strong> (de abajo hacia arriba) &nbsp;|&nbsp; 🟠 Naranja = <strong>Espacios</strong>
        </p>
      </div>
    `;
  } else if (m.done) {
    bodyHtml = renderModuleCompleted(1, 'Módulo 1: El Pentagrama');
  } else {
    const allNotes = [...clef.lines, ...clef.spaces].filter(n => n.pos !== lastM1Pos);
    m1Target = allNotes[Math.floor(Math.random() * allNotes.length)];
    lastM1Pos = m1Target.pos;
    const options = shuffleArray(['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si']);
    bodyHtml = `
      ${renderProgressHeader(1)}
      <div class="card">
        <span id="attempts-pill" class="attempts-pill">Intentos restantes: ${m.attemptsLeft}</span>
        <h3>¿Qué nota es esta en ${clef.name}?</h3>
        <div class="staff-box" style="margin-bottom:12px;">${buildStaffSVG(state.clef, m1Target.pos, false)}</div>
        <div class="options-grid">
          ${options.map(opt => `<button class="opt-btn" onclick="handleAnswer(1, '${opt}' === '${m1Target.note}', this, renderModule1)">${opt}</button>`).join('')}
        </div>
      </div>
    `;
  }

  stage.innerHTML = `
    <div class="stage-header">
      <div>
        <h2>Módulo 1: El Pentagrama</h2>
        <p>Primero revisa la teoría y luego pon a prueba tu lectura.</p>
      </div>
      <div class="tabs" style="margin:0;">
        <button class="tab-btn ${state.subTab === 'theory' ? 'active' : ''}" onclick="switchSubTab('theory')">📖 Teoría</button>
        <button class="tab-btn ${state.subTab === 'practice' ? 'active' : ''}" onclick="switchSubTab('practice')">🎯 Práctica</button>
      </div>
    </div>
    ${bodyHtml}
  `;
}

/* =========================================================
   MÓDULO 2: FIGURAS Y PUNTILLO (CON PULSO RÍTMICO)
   ========================================================= */
const FIGURES = [
  { name: 'Redonda', symbol: '𝅝', beats: '4 tiempos (x4)', beatsNum: 4, sub: 1, freq: 'C5' },
  { name: 'Blanca', symbol: '𝅗𝅥', beats: '2 tiempos (x4)', beatsNum: 2, sub: 1, freq: 'E5' },
  { name: 'Negra', symbol: '𝅘𝅥', beats: '1 tiempo (x4)', beatsNum: 1, sub: 1, freq: 'G5' },
  { name: 'Corchea', symbol: '𝅘𝅥𝅮', beats: '2 por pulso (x4)', beatsNum: 1, sub: 2, freq: 'A5' },
  { name: 'Semicorchea', symbol: '𝅘𝅥𝅯', beats: '4 por pulso (x4)', beatsNum: 1, sub: 4, freq: 'C5' }
];

const M2_QUESTIONS = [
  { q: '¿Qué hace un puntillo colocado a la derecha de una figura?', opts: ['Suma la mitad de su valor', 'Duplica su duración', 'La hace sonar más fuerte', 'Le quita medio tiempo'], ans: 'Suma la mitad de su valor' },
  { q: 'Si una Blanca vale 2 tiempos, ¿cuánto vale una Blanca con puntillo (𝅗𝅥.)?', opts: ['3 tiempos', '4 tiempos', '2.5 tiempos', '1.5 tiempos'], ans: '3 tiempos' },
  { q: 'Si una Negra vale 1 tiempo, ¿cuánto vale una Negra con puntillo (𝅘𝅥.)?', opts: ['1.5 tiempos', '2 tiempos', '3 tiempos', '0.5 tiempos'], ans: '1.5 tiempos' },
  { q: '¿Cuántas corcheas caben en una negra?', opts: ['2 corcheas', '4 corcheas', '3 corcheas', '1 corchea'], ans: '2 corcheas' }
];

function renderModule2() {
  const m = state.modules[2];
  let bodyHtml = '';

  if (state.subTab === 'theory') {
    bodyHtml = `
      <div class="card" style="display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; margin-bottom:16px;">
        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
          <strong>⏱️ Velocidad:</strong>
          <input type="range" min="40" max="130" value="${SoundEngine.getBpm()}" oninput="SoundEngine.setBpm(this.value); document.getElementById('bpm-val').textContent = this.value + ' BPM'" />
          <span id="bpm-val" class="badge" style="margin:0;">${SoundEngine.getBpm()} BPM</span>
        </div>
        <button class="secondary-btn" onclick="SoundEngine.stopPulse(); showToast('Bucle detenido ⏹')">⏹ Detener / Pausa</button>
      </div>

      <div class="figures-grid" style="margin-bottom:20px;">
        ${FIGURES.map(f => `
          <div class="figure-card" onclick="SoundEngine.playFigureWithPulse('${f.freq}', ${f.beatsNum}, ${f.sub}); showToast('${f.name}: ${f.beats}')">
            <div class="figure-symbol">${f.symbol}</div>
            <strong>${f.name}</strong>
            <div><span class="badge">${f.beats}</span></div>
          </div>
        `).join('')}
      </div>
      <div class="card">
        <h3>✨ ¿Qué hace el Puntillo?</h3>
        <p>El <strong>puntillo (.)</strong> a la derecha de una figura <strong>aumenta la mitad de su duración original</strong>.</p>
        <ul style="margin:10px 0 0 20px; line-height:1.7;">
          <li><strong>Blanca (2) + puntillo (1)</strong> = <strong>3 tiempos</strong></li>
          <li><strong>Negra (1) + puntillo (½)</strong> = <strong>1.5 tiempos</strong></li>
        </ul>
      </div>
    `;
  } else if (m.done) {
    bodyHtml = renderModuleCompleted(2, 'Módulo 2: Figuras y Puntillo');
  } else {
    const q = M2_QUESTIONS[m.idx];
    bodyHtml = `
      ${renderProgressHeader(2)}
      <div class="card">
        <span id="attempts-pill" class="attempts-pill">Intentos restantes: ${m.attemptsLeft}</span>
        <h3>${q.q}</h3>
        <div class="options-grid">
          ${shuffleArray(q.opts).map(o => `<button class="opt-btn" onclick="handleAnswer(2, '${o}' === '${q.ans}', this, renderModule2)">${o}</button>`).join('')}
        </div>
      </div>
    `;
  }

  stage.innerHTML = `
    <div class="stage-header">
      <div>
        <h2>Módulo 2: Figuras y el Puntillo</h2>
        <p>Haz clic en cada figura para escuchar su duración con el pulso (click).</p>
      </div>
      <div class="tabs" style="margin:0;">
        <button class="tab-btn ${state.subTab === 'theory' ? 'active' : ''}" onclick="switchSubTab('theory')">📖 Teoría</button>
        <button class="tab-btn ${state.subTab === 'practice' ? 'active' : ''}" onclick="switchSubTab('practice')">🎯 Práctica</button>
      </div>
    </div>
    ${bodyHtml}
  `;
}

/* =========================================================
   MÓDULO 3: SOSTENIDOS Y BEMOLES
   ========================================================= */
const SHARPS = ['Fa', 'Do', 'Sol', 'Re', 'La', 'Mi', 'Si'];
const FLATS = ['Si', 'Mi', 'La', 'Re', 'Sol', 'Do', 'Fa'];

const M3_QUESTIONS = [
  { q: '¿Cuál es el orden correcto de los sostenidos (#)?', opts: ['Fa - Do - Sol - Re - La - Mi - Si', 'Si - Mi - La - Re - Sol - Do - Fa', 'Do - Re - Mi - Fa - Sol - La - Si'], ans: 'Fa - Do - Sol - Re - La - Mi - Si' },
  { q: '¿Cuál es el primer bemol (♭) que aparece en una armadura?', opts: ['Si', 'Fa', 'Mi', 'Do'], ans: 'Si' },
  { q: 'Si una armadura tiene 2 sostenidos (#), ¿cuáles son?', opts: ['Fa# y Do#', 'Si♭ y Mi♭', 'Sol# y Re#', 'Fa# y Sol#'], ans: 'Fa# y Do#' },
  { q: '¿Qué escala mayor tiene 1 sostenido (Fa#)?', opts: ['Sol Mayor', 'Re Mayor', 'Do Mayor', 'La Mayor'], ans: 'Sol Mayor' }
];

function renderModule3() {
  const m = state.modules[3];
  let bodyHtml = '';

  if (state.subTab === 'theory') {
    bodyHtml = `
      <div class="card">
        <h3>♯ Orden de los Sostenidos</h3>
        <p style="margin-bottom:10px;">Sube por quintas: <strong>Fa - Do - Sol - Re - La - Mi - Si</strong></p>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          ${SHARPS.map((n, i) => `<span class="badge" style="font-size:1rem; padding:6px 12px;">${i + 1}. ${n}♯</span>`).join('')}
        </div>
      </div>
      <div class="card">
        <h3>♭ Orden de los Bemoles</h3>
        <p style="margin-bottom:10px;">Es exactamente al revés: <strong>Si - Mi - La - Re - Sol - Do - Fa</strong></p>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          ${FLATS.map((n, i) => `<span class="badge" style="font-size:1rem; padding:6px 12px;">${i + 1}. ${n}♭</span>`).join('')}
        </div>
      </div>
    `;
  } else if (m.done) {
    bodyHtml = renderModuleCompleted(3, 'Módulo 3: Sostenidos y Bemoles');
  } else {
    const q = M3_QUESTIONS[m.idx];
    bodyHtml = `
      ${renderProgressHeader(3)}
      <div class="card">
        <span id="attempts-pill" class="attempts-pill">Intentos restantes: ${m.attemptsLeft}</span>
        <h3>${q.q}</h3>
        <div class="options-grid">
          ${shuffleArray(q.opts).map(o => `<button class="opt-btn" onclick="handleAnswer(3, '${o}' === '${q.ans}', this, renderModule3)">${o}</button>`).join('')}
        </div>
      </div>
    `;
  }

  stage.innerHTML = `
    <div class="stage-header">
      <div>
        <h2>Módulo 3: Sostenidos y Bemoles</h2>
        <p>Aprende el orden exacto de las alteraciones y luego resuelve el reto.</p>
      </div>
      <div class="tabs" style="margin:0;">
        <button class="tab-btn ${state.subTab === 'theory' ? 'active' : ''}" onclick="switchSubTab('theory')">📖 Teoría</button>
        <button class="tab-btn ${state.subTab === 'practice' ? 'active' : ''}" onclick="switchSubTab('practice')">🎯 Práctica</button>
      </div>
    </div>
    ${bodyHtml}
  `;
}

/* =========================================================
   MÓDULO 4: ESCALAS Y TASTIERA DEL VIOLÍN (1ª POSICIÓN)
   ========================================================= */
const SCALES = {
  'Do Mayor': ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'],
  'Sol Mayor (1♯: Fa♯)': ['G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F#5', 'G5'],
  'Re Mayor (2♯: Fa♯, Do♯)': ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C#5', 'D5']
};

const FINGERBOARD_POSITIONS = [
  { finger: '0 (Al aire)', notes: [
    { str: 'Sol', note: 'Sol', freq: 'G3' },
    { str: 'Re',  note: 'Re',  freq: 'D4' },
    { str: 'La',  note: 'La',  freq: 'A4' },
    { str: 'Mi',  note: 'Mi',  freq: 'E5' }
  ]},
  { finger: '1er dedo', notes: [
    { str: 'Sol', note: 'La',  freq: 'A3' },
    { str: 'Re',  note: 'Mi',  freq: 'E4' },
    { str: 'La',  note: 'Si',  freq: 'B4' },
    { str: 'Mi',  note: 'Fa♯', freq: 'F#5' }
  ]},
  { finger: '2do dedo', notes: [
    { str: 'Sol', note: 'Si',  freq: 'B3' },
    { str: 'Re',  note: 'Fa♯', freq: 'F#4' },
    { str: 'La',  note: 'Do♯', freq: 'C#5' },
    { str: 'Mi',  note: 'Sol♯', freq: 'G#5' }
  ]},
  { finger: '3er dedo', notes: [
    { str: 'Sol', note: 'Do',  freq: 'C4' },
    { str: 'Re',  note: 'Sol', freq: 'G4' },
    { str: 'La',  note: 'Re',  freq: 'D5' },
    { str: 'Mi',  note: 'La',  freq: 'A5' }
  ]},
  { finger: '4to dedo', notes: [
    { str: 'Sol', note: 'Re',  freq: 'D4' },
    { str: 'Re',  note: 'La',  freq: 'A4' },
    { str: 'La',  note: 'Mi',  freq: 'E5' },
    { str: 'Mi',  note: 'Si',  freq: 'B5' }
  ]}
];

let fbTarget = null;

function pickFbTarget() {
  const row = FINGERBOARD_POSITIONS[Math.floor(Math.random() * FINGERBOARD_POSITIONS.length)];
  const cell = row.notes[Math.floor(Math.random() * row.notes.length)];
  fbTarget = { ...cell, finger: row.finger };
}

function renderFingerboardHTML(quizMode) {
  return `
    <div class="fingerboard-wrap">
      <div class="fingerboard-grid">
        <div></div>
        <div class="fb-header">4ª Sol</div>
        <div class="fb-header">3ª Re</div>
        <div class="fb-header">2ª La</div>
        <div class="fb-header">1ª Mi</div>
        ${FINGERBOARD_POSITIONS.map(row => `
          <div class="fb-finger-label">${row.finger}</div>
          ${row.notes.map(n => {
            const isTarget = quizMode && fbTarget && fbTarget.str === n.str && fbTarget.finger === row.finger;
            const label = !quizMode ? n.note : (isTarget ? '❓' : '•');
            return `<button class="fb-note-btn ${isTarget ? 'target' : ''}" onclick="SoundEngine.playNote('${n.freq}', 0.7); ${!quizMode ? `showToast('Cuerda ${n.str} • ${row.finger}: ${n.note}')` : ''}">${label}</button>`;
          }).join('')}
        `).join('')}
      </div>
    </div>
  `;
}

function renderModule4() {
  const m = state.modules[4];
  let bodyHtml = '';

  if (state.subTab === 'theory') {
    bodyHtml = `
      <div class="card">
        <h3>🎻 Mapa de la Tastiera (1ª Posición)</h3>
        <p style="margin-bottom:10px;">Toca cualquier posición para escuchar la nota:</p>
        ${renderFingerboardHTML(false)}
      </div>
      <div class="card">
        <h3>🎼 Escalas Mayores (T - T - S - T - T - T - S)</h3>
        <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:8px;">
          ${Object.keys(SCALES).map(name => `<button class="primary-btn" onclick="SoundEngine.playScale(SCALES['${name}']); showToast('Escuchando ${name}')">▶ ${name}</button>`).join('')}
        </div>
      </div>
      <div class="card">
        <h3>💡 Matices (Dinámicas)</h3>
        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:8px;">
          <span class="badge"><strong>pp</strong> (muy suave)</span>
          <span class="badge"><strong>p</strong> (suave)</span>
          <span class="badge"><strong>mf</strong> (medio fuerte)</span>
          <span class="badge"><strong>f</strong> (fuerte)</span>
          <span class="badge"><strong>ff</strong> (muy fuerte)</span>
        </div>
      </div>
    `;
  } else if (m.done) {
    bodyHtml = renderModuleCompleted(4, 'Módulo 4: Tastiera y Escalas');
  } else {
    pickFbTarget();
    const quizOpts = ['Sol', 'La', 'Si', 'Do', 'Do♯', 'Re', 'Mi', 'Fa♯', 'Sol♯'];
    bodyHtml = `
      ${renderProgressHeader(4)}
      <div class="card">
        <span id="attempts-pill" class="attempts-pill">Intentos restantes: ${m.attemptsLeft}</span>
        <h3>¿Qué nota está marcada con ❓ en la cuerda ${fbTarget.str} (${fbTarget.finger})?</h3>
        ${renderFingerboardHTML(true)}
        <div class="options-grid">
          ${quizOpts.map(o => `<button class="opt-btn" onclick="handleAnswer(4, '${o}' === '${fbTarget.note}', this, renderModule4)">${o}</button>`).join('')}
        </div>
      </div>
    `;
  }

  stage.innerHTML = `
    <div class="stage-header">
      <div>
        <h2>Módulo 4: Escalas y Violín</h2>
        <p>Explora la tastiera en 1ª posición y luego adivina las notas.</p>
      </div>
      <div class="tabs" style="margin:0;">
        <button class="tab-btn ${state.subTab === 'theory' ? 'active' : ''}" onclick="switchSubTab('theory')">📖 Teoría</button>
        <button class="tab-btn ${state.subTab === 'practice' ? 'active' : ''}" onclick="switchSubTab('practice')">🎯 Práctica</button>
      </div>
    </div>
    ${bodyHtml}
  `;
}

/* =========================================================
   MÓDULO 5: GRAN RETO FINAL
   ========================================================= */
const FINAL_QUIZ = [
  { q: 'En Clave de Sol, ¿qué nota está en la 2ª línea?', opts: ['Sol', 'Mi', 'Si', 'Fa'], ans: 'Sol' },
  { q: 'En Clave de Do en 3ª línea, ¿qué nota está en la línea central?', opts: ['Do', 'Sol', 'Fa', 'La'], ans: 'Do' },
  { q: '¿Cuánto vale una Negra con puntillo?', opts: ['1.5 tiempos', '2 tiempos', '3 tiempos', '0.5 tiempos'], ans: '1.5 tiempos' },
  { q: '¿Cuál es la cuerda más grave del violín?', opts: ['Sol (4ª)', 'Re (3ª)', 'La (2ª)', 'Mi (1ª)'], ans: 'Sol (4ª)' },
  { q: '¿Cuál es el orden de los bemoles?', opts: ['Si-Mi-La-Re-Sol-Do-Fa', 'Fa-Do-Sol-Re-La-Mi-Si', 'Do-Re-Mi-Fa-Sol-La-Si'], ans: 'Si-Mi-La-Re-Sol-Do-Fa' },
  { q: '¿Qué significa el matiz "p" (piano) en una partitura?', opts: ['Tocar suave', 'Tocar muy fuerte', 'Tocar rápido', 'Tocar lento'], ans: 'Tocar suave' }
];

function renderModule5() {
  const m = state.modules[5];
  if (m.done) {
    Confetti.burst(80);
    stage.innerHTML = `
      <div class="stage-header"><div><h2>Módulo 5: Gran Reto Final</h2></div></div>
      ${renderModuleCompleted(5, 'Gran Reto Final')}
    `;
    return;
  }

  const q = FINAL_QUIZ[m.idx];
  stage.innerHTML = `
    <div class="stage-header">
      <div>
        <h2>Módulo 5: Gran Reto Final</h2>
        <p>Demuestra todo lo aprendido. ¡Máximo 2 intentos por pregunta!</p>
      </div>
    </div>
    ${renderProgressHeader(5)}
    <div class="card">
      <span id="attempts-pill" class="attempts-pill">Intentos restantes: ${m.attemptsLeft}</span>
      <h3>${q.q}</h3>
      <div class="options-grid">
        ${shuffleArray(q.opts).map(o => `<button class="opt-btn" onclick="handleAnswer(5, '${o}' === '${q.ans}', this, renderModule5)">${o}</button>`).join('')}
      </div>
    </div>
  `;
}

/* =========================================================
   MÓDULO 6: RANKING
   ========================================================= */
function getRanking() {
  try {
    return JSON.parse(localStorage.getItem('violin_ranking') || '[]');
  } catch {
    return [];
  }
}

function saveRankingScore() {
  const input = document.getElementById('student-name');
  const name = (input?.value || '').trim();
  if (!name) {
    showToast('Escribe tu nombre primero');
    return;
  }
  const list = getRanking();
  list.push({ name, score: getTotalScore(), date: new Date().toLocaleDateString() });
  list.sort((a, b) => b.score - a.score);
  localStorage.setItem('violin_ranking', JSON.stringify(list.slice(0, 20)));
  Confetti.burst(50);
  showToast('¡Puntuación guardada en el Ranking! 🏆');
  renderRanking();
}

let teacherMode = false;

function toggleTeacherMode() {
  teacherMode = !teacherMode;
  renderRanking();
}

function deleteRankingEntry(index) {
  const list = getRanking();
  list.splice(index, 1);
  localStorage.setItem('violin_ranking', JSON.stringify(list));
  showToast('Registro eliminado');
  renderRanking();
}

function renderRanking() {
  const list = getRanking();
  const total = getTotalScore();
  stage.innerHTML = `
    <div class="stage-header">
      <div>
        <h2>🏆 Ranking de la Clase</h2>
        <p>Tu puntuación total actual es de <strong>${total} puntos</strong>. ¡Guarda tu nombre!</p>
      </div>
      <button class="teacher-toggle" onclick="toggleTeacherMode()" title="Opciones de profesor">⚙️</button>
    </div>

    <div class="card">
      <div class="ranking-form">
        <input id="student-name" class="ranking-input" type="text" placeholder="Escribe tu nombre..." maxlength="24" />
        <button class="primary-btn" onclick="saveRankingScore()">Guardar mi puntaje</button>
      </div>
      ${list.length === 0 ? `<p style="color:var(--muted);">Aún no hay puntajes guardados. ¡Sé la primera!</p>` : `
        <ul class="ranking-list">
          ${list.map((item, i) => `
            <li class="ranking-item">
              <span>${i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`} ${item.name}</span>
              <span>
                <span class="badge" style="font-size:0.95rem;">${item.score} pts</span>
                ${teacherMode ? `<button class="del-rank-btn" onclick="deleteRankingEntry(${i})" title="Eliminar">🗑️</button>` : ''}
              </span>
            </li>
          `).join('')}
        </ul>
      `}
    </div>
  `;
}

// Inicializar
updateStatsUI();
renderModule();
