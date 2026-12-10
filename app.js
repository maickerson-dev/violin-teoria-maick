// Estado global gamificado
const state = {
  score: 0,
  streak: 0,
  level: 1,
  currentModule: 1,
  clef: 'sol' // 'sol' | 'do' | 'fa'
};

const stage = document.getElementById('stage');
const scoreEl = document.getElementById('score-value');
const streakEl = document.getElementById('streak-value');
const levelEl = document.getElementById('level-value');
const toastEl = document.getElementById('toast');
const soundBtn = document.getElementById('sound-toggle');

soundBtn.addEventListener('click', () => {
  const next = !SoundEngine.isMuted();
  SoundEngine.setMuted(next);
  soundBtn.textContent = next ? '🔇' : '🔊';
  showToast(next ? 'Sonido silenciado' : 'Sonido activado 🎵');
});

function addPoints(pts = 10) {
  state.score += pts;
  state.streak += 1;
  state.level = Math.floor(state.score / 50) + 1;
  updateStatsUI();
  SoundEngine.playSuccess();
  Confetti.burst(state.streak >= 3 ? 65 : 35);
}

function resetStreak() {
  state.streak = 0;
  updateStatsUI();
  SoundEngine.playError();
}

function updateStatsUI() {
  scoreEl.textContent = state.score;
  streakEl.textContent = state.streak;
  levelEl.textContent = state.level;
}

let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2400);
}

// Navegación entre módulos
document.querySelectorAll('.mod-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.mod-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.currentModule = Number(btn.dataset.module);
    renderModule();
  });
});

function renderModule() {
  switch (state.currentModule) {
    case 1: renderModule1(); break;
    case 2: renderModule2(); break;
    case 3: renderModule3(); break;
    case 4: renderModule4(); break;
    case 5: renderModule5(); break;
  }
}

/* =========================================================
   MÓDULO 1: EL PENTAGRAMA (SOL, DO, FA)
   ========================================================= */
const CLEF_DATA = {
  sol: {
    name: 'Clave de Sol (2ª línea)',
    symbol: '𝄞',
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
    name: 'Clave de Do (3ª línea)',
    symbol: '𝄡',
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
    name: 'Clave de Fa (4ª línea)',
    symbol: '𝄢',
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
  // y: pos 0 (1ra línea) = 130, cada paso = 12px hacia arriba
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
      const isLine = n.pos % 2 === 0;
      const color = isLine ? '#6c4ab6' : '#ff7b54';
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

let m1QuizTarget = null;

function renderModule1() {
  const clef = CLEF_DATA[state.clef];
  const allNotes = [...clef.lines, ...clef.spaces];
  m1QuizTarget = allNotes[Math.floor(Math.random() * allNotes.length)];

  const options = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'];

  stage.innerHTML = `
    <div class="stage-header">
      <div>
        <h2>Módulo 1: El Pentagrama</h2>
        <p>Explora las líneas y espacios en Clave de Sol, Do y Fa. ¡Haz clic en las notas para escucharlas!</p>
      </div>
    </div>

    <div class="tabs">
      <button class="tab-btn ${state.clef === 'sol' ? 'active' : ''}" onclick="state.clef='sol'; renderModule1()">𝄞 Clave de Sol</button>
      <button class="tab-btn ${state.clef === 'do' ? 'active' : ''}" onclick="state.clef='do'; renderModule1()">𝄡 Clave de Do</button>
      <button class="tab-btn ${state.clef === 'fa' ? 'active' : ''}" onclick="state.clef='fa'; renderModule1()">𝄢 Clave de Fa</button>
    </div>

    <div class="card">
      <h3>${clef.name}</h3>
      <p style="margin-bottom:12px;">${clef.desc}</p>
      <div class="staff-box">
        ${buildStaffSVG(state.clef, null, true)}
      </div>
      <p style="margin-top:10px; font-size:0.88rem; color:var(--muted);">
        🟣 Morado = <strong>Líneas</strong> (de abajo hacia arriba) &nbsp;|&nbsp; 🟠 Naranja = <strong>Espacios</strong>
      </p>
    </div>

    <div class="card">
      <h3>🎯 Reto rápido: ¿Qué nota es esta?</h3>
      <div class="staff-box" style="margin-bottom:12px;">
        ${buildStaffSVG(state.clef, m1QuizTarget.pos, false)}
      </div>
      <div class="options-grid">
        ${options.map(opt => `<button class="opt-btn" onclick="checkM1Answer('${opt}', this)">${opt}</button>`).join('')}
      </div>
    </div>
  `;
}

window.checkM1Answer = function(choice, btn) {
  if (choice === m1QuizTarget.note) {
    btn.classList.add('correct');
    addPoints(10);
    showToast(`¡Correcto! Era ${m1QuizTarget.label} 🎉`);
    setTimeout(renderModule1, 1100);
  } else {
    btn.classList.add('wrong');
    resetStreak();
    showToast('Casi... ¡intenta de nuevo!');
  }
};

/* =========================================================
   MÓDULO 2: FIGURAS MUSICALES Y EL PUNTILLO
   ========================================================= */
const FIGURES = [
  { name: 'Redonda', symbol: '𝅝', beats: '4 tiempos', freq: 'C5', dur: 1.2 },
  { name: 'Blanca', symbol: '𝅗𝅥', beats: '2 tiempos', freq: 'E5', dur: 0.7 },
  { name: 'Negra', symbol: '𝅘𝅥', beats: '1 tiempo', freq: 'G5', dur: 0.38 },
  { name: 'Corchea', symbol: '𝅘𝅥𝅮', beats: '½ tiempo', freq: 'A5', dur: 0.2 },
  { name: 'Semicorchea', symbol: '𝅘𝅥𝅯', beats: '¼ tiempo', freq: 'C5', dur: 0.12 }
];

const M2_QUESTIONS = [
  {
    q: '¿Qué hace un puntillo colocado a la derecha de una figura?',
    opts: ['Suma la mitad de su valor', 'Duplica su duración', 'La hace sonar más fuerte', 'Le quita medio tiempo'],
    ans: 'Suma la mitad de su valor'
  },
  {
    q: 'Si una Blanca vale 2 tiempos, ¿cuánto vale una Blanca con puntillo (𝅗𝅥.)?',
    opts: ['3 tiempos', '4 tiempos', '2.5 tiempos', '1.5 tiempos'],
    ans: '3 tiempos'
  },
  {
    q: 'Si una Negra vale 1 tiempo, ¿cuánto vale una Negra con puntillo (𝅘𝅥.)?',
    opts: ['1.5 tiempos', '2 tiempos', '3 tiempos', '0.5 tiempos'],
    ans: '1.5 tiempos'
  },
  {
    q: '¿Cuántas corcheas caben en una negra?',
    opts: ['2 corcheas', '4 corcheas', '3 corcheas', '1 corchea'],
    ans: '2 corcheas'
  }
];

let m2Idx = 0;

function renderModule2() {
  const q = M2_QUESTIONS[m2Idx % M2_QUESTIONS.length];
  stage.innerHTML = `
    <div class="stage-header">
      <div>
        <h2>Módulo 2: Figuras y el Puntillo</h2>
        <p>Toca cada figura para escuchar su duración relativa en compás de 4/4.</p>
      </div>
    </div>

    <div class="figures-grid" style="margin-bottom:20px;">
      ${FIGURES.map(f => `
        <div class="figure-card" onclick="SoundEngine.playNote('${f.freq}', ${f.dur}); showToast('${f.name}: ${f.beats}')">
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

    <div class="card">
      <h3>🎯 Pregunta rítmica</h3>
      <p style="font-weight:700; font-size:1.05rem;">${q.q}</p>
      <div class="options-grid">
        ${q.opts.map(o => `<button class="opt-btn" onclick="checkM2Answer('${o}', '${q.ans}', this)">${o}</button>`).join('')}
      </div>
    </div>
  `;
}

window.checkM2Answer = function(choice, ans, btn) {
  if (choice === ans) {
    btn.classList.add('correct');
    addPoints(10);
    showToast('¡Excelente ritmo! 🥁');
    m2Idx++;
    setTimeout(renderModule2, 1100);
  } else {
    btn.classList.add('wrong');
    resetStreak();
    showToast('¡Ups! Recuerda: el puntillo suma la mitad.');
  }
};

/* =========================================================
   MÓDULO 3: ORDEN DE SOSTENIDOS Y BEMOLES
   ========================================================= */
const SHARPS = ['Fa', 'Do', 'Sol', 'Re', 'La', 'Mi', 'Si'];
const FLATS = ['Si', 'Mi', 'La', 'Re', 'Sol', 'Do', 'Fa'];

const M3_QUESTIONS = [
  { q: '¿Cuál es el orden correcto de los sostenidos (#)?', opts: ['Fa - Do - Sol - Re - La - Mi - Si', 'Si - Mi - La - Re - Sol - Do - Fa', 'Do - Re - Mi - Fa - Sol - La - Si'], ans: 'Fa - Do - Sol - Re - La - Mi - Si' },
  { q: '¿Cuál es el primer bemol (♭) que aparece en una armadura?', opts: ['Si', 'Fa', 'Mi', 'Do'], ans: 'Si' },
  { q: 'Si una armadura tiene 2 sostenidos (#), ¿cuáles son?', opts: ['Fa# y Do#', 'Si♭ y Mi♭', 'Sol# y Re#', 'Fa# y Sol#'], ans: 'Fa# y Do#' },
  { q: '¿Qué escala mayor tiene 1 sostenido (Fa#)?', opts: ['Sol Mayor', 'Re Mayor', 'Do Mayor', 'La Mayor'], ans: 'Sol Mayor' }
];
let m3Idx = 0;

function renderModule3() {
  const q = M3_QUESTIONS[m3Idx % M3_QUESTIONS.length];
  stage.innerHTML = `
    <div class="stage-header">
      <div>
        <h2>Módulo 3: Sostenidos y Bemoles</h2>
        <p>Aprende el orden exacto de las alteraciones en las armaduras.</p>
      </div>
    </div>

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

    <div class="card">
      <h3>🎯 Reto de armaduras</h3>
      <p style="font-weight:700; font-size:1.05rem;">${q.q}</p>
      <div class="options-grid">
        ${q.opts.map(o => `<button class="opt-btn" onclick="checkM3Answer('${o}', '${q.ans}', this)">${o}</button>`).join('')}
      </div>
    </div>
  `;
}

window.checkM3Answer = function(choice, ans, btn) {
  if (choice === ans) {
    btn.classList.add('correct');
    addPoints(15);
    showToast('¡Brillante! 🌟');
    m3Idx++;
    setTimeout(renderModule3, 1100);
  } else {
    btn.classList.add('wrong');
    resetStreak();
    showToast('Revisa el orden arriba e intenta de nuevo.');
  }
};

/* =========================================================
   MÓDULO 4: ESCALAS, VIOLÍN Y CONCEPTOS EXTRA
   ========================================================= */
const VIOLIN_STRINGS = [
  { name: '4ª Cuerda: Sol (G3)', freq: 'G3', color: '#6c4ab6' },
  { name: '3ª Cuerda: Re (D4)', freq: 'D4', color: '#1982c4' },
  { name: '2ª Cuerda: La (A4)', freq: 'A4', color: '#2eb872' },
  { name: '1ª Cuerda: Mi (E5)', freq: 'E5', color: '#ff7b54' }
];

const SCALES = {
  'Do Mayor': ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'],
  'Sol Mayor (1♯: Fa♯)': ['G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F#5', 'G5'],
  'Re Mayor (2♯: Fa♯, Do♯)': ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C#5', 'D5']
};

// Mapa de primera posición en la tastiera del violín (dedo 0 al 4)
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

let fbMode = 'explore'; // 'explore' | 'quiz'
let fbTarget = null;

function pickFbTarget() {
  const row = FINGERBOARD_POSITIONS[Math.floor(Math.random() * FINGERBOARD_POSITIONS.length)];
  const cell = row.notes[Math.floor(Math.random() * row.notes.length)];
  fbTarget = { ...cell, finger: row.finger };
}

function renderModule4() {
  if (fbMode === 'quiz' && !fbTarget) pickFbTarget();
  const quizOpts = ['Sol', 'La', 'Si', 'Do', 'Do♯', 'Re', 'Mi', 'Fa♯', 'Sol♯'];

  stage.innerHTML = `
    <div class="stage-header">
      <div>
        <h2>Módulo 4: Escalas y tu Violín</h2>
        <p>Explora las cuerdas al aire, el mapa de la tastiera en 1ª posición y las escalas mayores.</p>
      </div>
    </div>

    <div class="card">
      <h3>🎻 Mapa de la Tastiera (1ª Posición)</h3>
      <div class="tabs" style="margin-bottom:12px;">
        <button class="tab-btn ${fbMode === 'explore' ? 'active' : ''}" onclick="fbMode='explore'; renderModule4()">🔍 Explorar y Escuchar</button>
        <button class="tab-btn ${fbMode === 'quiz' ? 'active' : ''}" onclick="fbMode='quiz'; pickFbTarget(); renderModule4()">🎯 Adivinar Nota</button>
      </div>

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
              const isTarget = fbMode === 'quiz' && fbTarget && fbTarget.str === n.str && fbTarget.finger === row.finger;
              const label = fbMode === 'explore' ? n.note : (isTarget ? '❓' : '•');
              return `<button class="fb-note-btn ${isTarget ? 'target' : ''}" onclick="onFingerboardClick('${n.note}', '${n.freq}', '${row.finger}', '${n.str}')">${label}</button>`;
            }).join('')}
          `).join('')}
        </div>
      </div>

      ${fbMode === 'quiz' && fbTarget ? `
        <div style="margin-top:14px;">
          <p style="font-weight:700;">¿Qué nota está marcada con ❓ en la cuerda <strong>${fbTarget.str}</strong> (${fbTarget.finger})?</p>
          <div class="options-grid">
            ${quizOpts.map(o => `<button class="opt-btn" onclick="checkFbAnswer('${o}', this)">${o}</button>`).join('')}
          </div>
        </div>
      ` : `<p style="margin-top:10px; font-size:0.88rem; color:var(--muted);">Toca cualquier posición en la tastiera para escuchar la nota.</p>`}
    </div>

    <div class="card">
      <h3>🎼 Escalas Mayores (T - T - S - T - T - T - S)</h3>
      <p style="margin-bottom:12px;">Haz clic en una escala para escuchar cómo suena:</p>
      <div style="display:flex; gap:10px; flex-wrap:wrap;">
        ${Object.keys(SCALES).map(name => `
          <button class="primary-btn" onclick="playScaleByName('${name}')">▶ ${name}</button>
        `).join('')}
      </div>
    </div>

    <div class="card">
      <h3>💡 Conceptos extra para tu clase: Matices (Dinámicas)</h3>
      <p>Indican con qué intensidad o volumen tocamos el violín:</p>
      <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:10px;">
        <span class="badge"><strong>pp</strong> (Pianissimo - muy suave)</span>
        <span class="badge"><strong>p</strong> (Piano - suave)</span>
        <span class="badge"><strong>mf</strong> (Mezzoforte - medio fuerte)</span>
        <span class="badge"><strong>f</strong> (Forte - fuerte)</span>
        <span class="badge"><strong>ff</strong> (Fortissimo - muy fuerte)</span>
      </div>
    </div>
  `;
}

window.onFingerboardClick = function(note, freq, finger, str) {
  SoundEngine.playNote(freq, 0.75);
  if (fbMode === 'explore') {
    showToast(`Cuerda ${str} • ${finger}: ${note}`);
  }
};

window.checkFbAnswer = function(choice, btn) {
  if (choice === fbTarget.note) {
    btn.classList.add('correct');
    SoundEngine.playNote(fbTarget.freq, 0.7);
    addPoints(15);
    showToast(`¡Correcto! Es ${fbTarget.note} 🎉`);
    pickFbTarget();
    setTimeout(renderModule4, 1100);
  } else {
    btn.classList.add('wrong');
    resetStreak();
    showToast('¡Casi! Intenta otra nota.');
  }
};

window.playScaleByName = function(name) {
  SoundEngine.playScale(SCALES[name]);
  showToast(`Escuchando ${name} 🎶`);
};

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

let m5Idx = 0;

function renderModule5() {
  if (m5Idx >= FINAL_QUIZ.length) {
    Confetti.burst(90);
    stage.innerHTML = `
      <div class="card" style="text-align:center; padding:40px 20px;">
        <div style="font-size:4rem;">🏆</div>
        <h2 style="font-family:'Fredoka', sans-serif; color:var(--primary); margin:10px 0;">¡Reto Completado!</h2>
        <p style="font-size:1.1rem; margin-bottom:20px;">Tu puntuación total es de <strong>${state.score} puntos</strong> (Nivel ${state.level}).</p>
        <button class="primary-btn" onclick="m5Idx=0; renderModule5()">Jugar otra vez</button>
      </div>
    `;
    return;
  }

  const q = FINAL_QUIZ[m5Idx];
  stage.innerHTML = `
    <div class="stage-header">
      <div>
        <h2>Módulo 5: Gran Reto Final</h2>
        <p>Pregunta ${m5Idx + 1} de ${FINAL_QUIZ.length}</p>
      </div>
    </div>

    <div class="card">
      <h3 style="font-size:1.25rem;">${q.q}</h3>
      <div class="options-grid">
        ${q.opts.map(o => `<button class="opt-btn" onclick="checkM5Answer('${o}', '${q.ans}', this)">${o}</button>`).join('')}
      </div>
    </div>
  `;
}

window.checkM5Answer = function(choice, ans, btn) {
  if (choice === ans) {
    btn.classList.add('correct');
    addPoints(20);
    m5Idx++;
    setTimeout(renderModule5, 1000);
  } else {
    btn.classList.add('wrong');
    resetStreak();
    showToast('¡Casi! Intenta otra opción.');
  }
};

// Inicializar
renderModule();
