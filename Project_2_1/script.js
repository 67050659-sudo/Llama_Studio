/* ==========================================================================
   MEME-ULATOR 9000 — 2010-2015 Meme Engine, SFX Synth & Math Parser
   ========================================================================== */

(() => {
  'use strict';

  // ------------------------------------------------------------------------
  // State
  // ------------------------------------------------------------------------
  const state = {
    expression: '',
    lastExpression: '',
    lastResult: '0',
    justEvaluated: false,
    hasError: false,
    memory: 0,
    angleMode: localStorage.getItem('meme_angle') || 'DEG',
    isSecond: false,
    sciMode: localStorage.getItem('meme_sci') === 'true',
    trollMode: localStorage.getItem('meme_troll') === 'true',
    theme: localStorage.getItem('meme_theme') || 'doge',
    soundEnabled: localStorage.getItem('meme_sound') !== 'false',
    bgmEnabled: localStorage.getItem('meme_bgm') !== 'false',
    history: JSON.parse(localStorage.getItem('meme_history') || '[]'),
  };

  // ------------------------------------------------------------------------
  // DOM References
  // ------------------------------------------------------------------------
  const dom = {
    chassis: document.getElementById('calcChassis'),
    exprDisplay: document.getElementById('expressionDisplay'),
    mainDisplay: document.getElementById('mainDisplay'),
    livePreview: document.getElementById('livePreview'),
    memeTop: document.getElementById('memeTopText'),
    memeBottom: document.getElementById('memeBottomText'),
    dwiGlasses: document.getElementById('dwiGlasses'),
    fxLayer: document.getElementById('fxLayer'),
    themeTabs: document.querySelectorAll('.theme-tab'),
    sciToggle: document.getElementById('sciToggle'),
    trollToggle: document.getElementById('trollToggle'),
    angleToggle: document.getElementById('angleToggle'),
    soundToggle: document.getElementById('soundToggle'),
    bgmToggle: document.getElementById('bgmToggle'),
    airhornBtn: document.getElementById('airhornBtn'),
    historyToggle: document.getElementById('historyToggle'),
    historyPanel: document.getElementById('historyPanel'),
    historyList: document.getElementById('historyList'),
    clearHistoryBtn: document.getElementById('clearHistoryBtn'),
    swagBtn: document.getElementById('swagBtn'),
    copyBtn: document.getElementById('copyBtn'),
    secondBtn: document.getElementById('secondBtn'),
    sciGrid: document.getElementById('sciGrid'),
    toast: document.getElementById('toast'),
  };

  // ------------------------------------------------------------------------
  // 2010-2015 Classic Meme Reaction Pool
  // ------------------------------------------------------------------------
  const NORMAL_MEMES = [
    ['SUCH MATH', 'VERY ANSWER. MUCH WOW.'],
    ['ERMAHGERD', 'MERTH PRERBLEM SERLVED!'],
    ["AIN'T NOBODY GOT TIME", 'FOR LONG DIVISION'],
    ['SUCCESS KID', 'GOT THE RIGHT ANSWER'],
    ['KEEP CALM', 'AND CALCULATE ON'],
    ['NOT SURE IF GENIUS', 'OR JUST USED A CALCULATOR'],
    ['CHALLENGE ACCEPTED', 'MATH DESTROYED'],
    ['CLOSE ENOUGH', 'LIKE A BOSS'],
    ['YO DAWG, I HEARD U LIKE MATH', 'SO WE PUT MATH IN UR MATH'],
    ['MOM GET THE CAMERA!', 'I DID ARITHMETIC!'],
    ['ALL YOUR NUMBERS', 'ARE BELONG TO US'],
    ['ME GUSTA', 'DAT PRECISION'],
  ];

  const PARTICLE_WORDS = [
    'WOW', 'MUCH MATH', 'MLG', '360°', 'YOLO', 'SWAG',
    'EPIC', 'GG', 'SUCH WOW', '420', 'NO SCOPE', 'OMG',
  ];

  // ------------------------------------------------------------------------
  // Web Audio API — 2010-2015 Meme Sound Synthesizer
  // ------------------------------------------------------------------------
  let audioCtx = null;

  function getAudioCtx(force = false) {
    if (!force && !state.soundEnabled) return null;
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        audioCtx = new Ctx();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    } catch {
      return null;
    }
  }

  // ------------------------------------------------------------------------
  // Theme Background Music: Nyan Cat Chiptune & Doge Shiba Soundscape
  // ------------------------------------------------------------------------
  let bgmTimer = null;
  let bgmStep = 0;

  // Classic Nyan Cat 8-bit melody (Hz, 16th-note steps at ~142 BPM)
  const NYAN_MELODY = [
    622.25, 659.25, 739.99, 0,      987.77, 0,      622.25, 659.25,
    739.99, 987.77, 1108.73, 1244.51, 1108.73, 932.33, 987.77, 0,
    739.99, 0,      622.25, 659.25, 739.99, 0,      987.77, 0,
    1108.73, 932.33, 987.77, 1108.73, 1318.51, 1244.51, 1318.51, 987.77,
    739.99, 830.61, 622.25, 622.25, 0,      493.88, 587.33, 554.37,
    493.88, 0,      493.88, 0,      554.37, 0,      587.33, 0,
    587.33, 554.37, 493.88, 554.37, 622.25, 739.99, 830.61, 622.25,
    739.99, 554.37, 622.25, 493.88, 554.37, 493.88, 0,      0,
  ];
  const NYAN_BASS = [
    246.94, 0, 369.99, 0, 277.18, 0, 415.30, 0,
    220.00, 0, 329.63, 0, 246.94, 0, 369.99, 0,
  ];

  // Playful Doge marimba/toy-piano notes + cute Shiba "bork!" synth
  const DOGE_MELODY = [
    523.25, 0, 659.25, 587.33, 523.25, 0, 783.99, 0,
    659.25, 0, 587.33, 523.25, 440.00, 0, 523.25, 0,
  ];

  function playDogeBork(ctx, time, pitchScale = 1) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(340 * pitchScale, time);
    osc.frequency.exponentialRampToValueAtTime(540 * pitchScale, time + 0.045);
    osc.frequency.exponentialRampToValueAtTime(210 * pitchScale, time + 0.13);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900 * pitchScale, time);
    filter.Q.setValueAtTime(2.5, time);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.09, time + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.15);
  }

  function stopThemeBgm() {
    if (bgmTimer !== null) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
  }

  function startThemeBgm() {
    stopThemeBgm();
    if (!state.bgmEnabled) return;
    if (state.theme !== 'nyan' && state.theme !== 'doge') return;

    const ctx = getAudioCtx(true);
    if (!ctx) return;

    bgmStep = 0;

    if (state.theme === 'nyan') {
      const stepMs = 105; // ~142 BPM 16th notes
      bgmTimer = setInterval(() => {
        if (!state.bgmEnabled || state.theme !== 'nyan') {
          stopThemeBgm();
          return;
        }
        const c = getAudioCtx(true);
        if (!c || c.state !== 'running') return;
        const now = c.currentTime;

        const leadFreq = NYAN_MELODY[bgmStep % NYAN_MELODY.length];
        if (leadFreq > 0) {
          const osc = c.createOscillator();
          const gain = c.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(leadFreq, now);
          gain.gain.setValueAtTime(0.024, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
          osc.connect(gain);
          gain.connect(c.destination);
          osc.start(now);
          osc.stop(now + 0.1);
        }

        const bassFreq = NYAN_BASS[bgmStep % NYAN_BASS.length];
        if (bassFreq > 0) {
          const bOsc = c.createOscillator();
          const bGain = c.createGain();
          bOsc.type = 'triangle';
          bOsc.frequency.setValueAtTime(bassFreq, now);
          bGain.gain.setValueAtTime(0.04, now);
          bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
          bOsc.connect(bGain);
          bGain.connect(c.destination);
          bOsc.start(now);
          bOsc.stop(now + 0.13);
        }

        bgmStep++;
      }, stepMs);
    } else if (state.theme === 'doge') {
      const stepMs = 240; // Playful bouncy Doge groove
      bgmTimer = setInterval(() => {
        if (!state.bgmEnabled || state.theme !== 'doge') {
          stopThemeBgm();
          return;
        }
        const c = getAudioCtx(true);
        if (!c || c.state !== 'running') return;
        const now = c.currentTime;

        const note = DOGE_MELODY[bgmStep % DOGE_MELODY.length];
        if (note > 0) {
          const osc = c.createOscillator();
          const gain = c.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(note, now);
          gain.gain.setValueAtTime(0.035, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
          osc.connect(gain);
          gain.connect(c.destination);
          osc.start(now);
          osc.stop(now + 0.19);
        }

        // Cute double Shiba "bork! bork!" every 16 steps
        const phase = bgmStep % 16;
        if (phase === 7) {
          playDogeBork(c, now, 1.0);
        } else if (phase === 15) {
          playDogeBork(c, now, 1.15);
          playDogeBork(c, now + 0.14, 1.25);
        }

        bgmStep++;
      }, stepMs);
    }
  }

  // Crisp MLG Hitmarker "tk!" sound
  function playHitmarkerSound() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1600, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.032);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.036);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  // Classic MLG Airhorn: BWAH-BWAH-BWAH-BWAAAAAH!
  function playAirhorn() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const pattern = [
      { start: 0.0, dur: 0.11 },
      { start: 0.13, dur: 0.11 },
      { start: 0.26, dur: 0.11 },
      { start: 0.39, dur: 0.42 },
    ];
    const freqs = [392, 493.88, 587.33]; // Brassy detuned triad

    pattern.forEach(({ start, dur }) => {
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f * (1 + (idx - 1) * 0.008), now + start);
        gain.gain.setValueAtTime(0.001, now + start);
        gain.gain.linearRampToValueAtTime(0.055, now + start + 0.015);
        gain.gain.setValueAtTime(0.05, now + start + dur - 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + start);
        osc.stop(now + start + dur + 0.02);
      });
    });
  }

  // Sad Trombone (Womp Womp Womppp)
  function playSadTrombone() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [
      { f: 311.13, t: 0.0, d: 0.22 },
      { f: 293.66, t: 0.24, d: 0.22 },
      { f: 277.18, t: 0.48, d: 0.22 },
      { f: 261.63, t: 0.72, d: 0.45 },
    ];
    notes.forEach(({ f, t, d }, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now + t);
      if (idx === 3) {
        osc.frequency.linearRampToValueAtTime(f - 18, now + t + d);
      }
      gain.gain.setValueAtTime(0.055, now + t);
      gain.gain.exponentialRampToValueAtTime(0.001, now + t + d);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + t);
      osc.stop(now + t + d + 0.02);
    });
  }

  // Illuminati / X-Files spooky whistle
  function playIlluminatiSound() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [440, 659.25, 587.33, 659.25, 783.99, 659.25];
    notes.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.16);
      gain.gain.setValueAtTime(0.07, now + i * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.16 + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.16);
      osc.stop(now + i * 0.16 + 0.16);
    });
  }

  // ------------------------------------------------------------------------
  // Visual Meme FX (Hitmarker, Particles, Sunglasses, Shake)
  // ------------------------------------------------------------------------
  function spawnHitmarker(x, y) {
    if (!x && !y) return;
    const hm = document.createElement('div');
    hm.className = 'hitmarker';
    hm.style.left = `${x}px`;
    hm.style.top = `${y}px`;
    dom.fxLayer.appendChild(hm);
    setTimeout(() => hm.remove(), 300);
  }

  function spawnMemeBurst(words = PARTICLE_WORDS, count = 6) {
    const rect = dom.chassis.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height * 0.35;

    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.className = 'meme-particle';
      p.textContent = words[Math.floor(Math.random() * words.length)];
      p.style.left = `${cx + (Math.random() - 0.5) * 200}px`;
      p.style.top = `${cy + (Math.random() - 0.5) * 60}px`;
      p.style.setProperty('--dx', `${(Math.random() - 0.5) * 180}px`);
      p.style.setProperty('--rot', `${(Math.random() - 0.5) * 32}deg`);
      dom.fxLayer.appendChild(p);
      setTimeout(() => p.remove(), 1200);
    }
  }

  let glassesTimer = null;
  function dropSunglasses() {
    dom.dwiGlasses.classList.add('drop');
    clearTimeout(glassesTimer);
    glassesTimer = setTimeout(() => {
      dom.dwiGlasses.classList.remove('drop');
    }, 2400);
  }

  function shakeChassis() {
    dom.chassis.classList.remove('shake');
    void dom.chassis.offsetWidth;
    dom.chassis.classList.add('shake');
  }

  function setMemeBanner(top, bottom) {
    dom.memeTop.textContent = top;
    dom.memeBottom.textContent = bottom;
  }

  // ------------------------------------------------------------------------
  // Safe Recursive-Descent Math Parser (No eval)
  // ------------------------------------------------------------------------
  const FUNCTIONS = new Set([
    'sin', 'cos', 'tan', 'asin', 'acos', 'atan',
    'ln', 'log', 'sqrt', 'cbrt', 'abs', 'exp', 'pow10',
  ]);

  function tokenize(expr) {
    const tokens = [];
    const s = expr
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/−/g, '-')
      .replace(/\s+/g, '');

    let i = 0;
    while (i < s.length) {
      const ch = s[i];

      if (/[0-9.]/.test(ch)) {
        let numStr = '';
        let dotCount = 0;
        while (i < s.length && /[0-9.]/.test(s[i])) {
          if (s[i] === '.') dotCount++;
          if (dotCount > 1) throw new Error('BAD NUMBER');
          numStr += s[i++];
        }
        if (i < s.length && (s[i] === 'e' || s[i] === 'E') && /[0-9+\-]/.test(s[i + 1] || '')) {
          const sciMatch = s.slice(i).match(/^[eE][+\-]?\d+/);
          if (sciMatch) {
            numStr += sciMatch[0];
            i += sciMatch[0].length;
          }
        }
        const val = parseFloat(numStr);
        if (Number.isNaN(val)) throw new Error('BAD NUMBER');
        tokens.push({ type: 'NUMBER', value: val });
        continue;
      }

      if (ch === 'π') {
        tokens.push({ type: 'CONST', value: Math.PI });
        i++;
        continue;
      }

      if (/[a-zA-Z]/.test(ch)) {
        let ident = '';
        while (i < s.length && /[a-zA-Z0-9]/.test(s[i])) ident += s[i++];
        const lower = ident.toLowerCase();
        if (lower === 'e') tokens.push({ type: 'CONST', value: Math.E });
        else if (lower === 'pi') tokens.push({ type: 'CONST', value: Math.PI });
        else if (FUNCTIONS.has(lower)) tokens.push({ type: 'FUNC', value: lower });
        else throw new Error('WUT IS THAT?');
        continue;
      }

      if ('+-*/^%!()'.includes(ch)) {
        tokens.push({ type: ch === '(' ? 'LPAREN' : ch === ')' ? 'RPAREN' : 'OP', value: ch });
        i++;
        continue;
      }

      throw new Error('SYNTAX FAIL');
    }

    const expanded = [];
    for (let j = 0; j < tokens.length; j++) {
      const curr = tokens[j];
      const prev = expanded[expanded.length - 1];
      if (prev) {
        const prevEnds =
          prev.type === 'NUMBER' || prev.type === 'CONST' || prev.type === 'RPAREN' ||
          (prev.type === 'OP' && (prev.value === '!' || prev.value === '%'));
        const currStarts =
          curr.type === 'NUMBER' || curr.type === 'CONST' || curr.type === 'FUNC' || curr.type === 'LPAREN';
        if (prevEnds && currStarts) expanded.push({ type: 'OP', value: '*' });
      }
      expanded.push(curr);
    }
    return expanded;
  }

  function factorial(n) {
    if (!Number.isInteger(n) || n < 0) throw new Error('DOMAIN FAIL');
    if (n > 170) throw new Error('2 BIG 4 ME');
    let r = 1;
    for (let k = 2; k <= n; k++) r *= k;
    return r;
  }

  function applyFunction(fn, arg, angleMode) {
    const toRad = (d) => (d * Math.PI) / 180;
    const fromRad = (r) => (r * 180) / Math.PI;
    const a = angleMode === 'DEG' ? toRad(arg) : arg;

    switch (fn) {
      case 'sin': return Math.sin(a);
      case 'cos': return Math.cos(a);
      case 'tan':
        if (Math.abs(Math.cos(a)) < 1e-15) throw new Error('UNDEFINED BRO');
        return Math.tan(a);
      case 'asin':
        if (arg < -1 || arg > 1) throw new Error('DOMAIN FAIL');
        return angleMode === 'DEG' ? fromRad(Math.asin(arg)) : Math.asin(arg);
      case 'acos':
        if (arg < -1 || arg > 1) throw new Error('DOMAIN FAIL');
        return angleMode === 'DEG' ? fromRad(Math.acos(arg)) : Math.acos(arg);
      case 'atan':
        return angleMode === 'DEG' ? fromRad(Math.atan(arg)) : Math.atan(arg);
      case 'ln':
        if (arg <= 0) throw new Error('DOMAIN FAIL');
        return Math.log(arg);
      case 'log':
        if (arg <= 0) throw new Error('DOMAIN FAIL');
        return Math.log10(arg);
      case 'sqrt':
        if (arg < 0) throw new Error('NO IMAGINARY');
        return Math.sqrt(arg);
      case 'cbrt': return Math.cbrt(arg);
      case 'abs': return Math.abs(arg);
      case 'exp': return Math.exp(arg);
      case 'pow10': return Math.pow(10, arg);
      default: throw new Error('WUT?');
    }
  }

  function evaluateExpression(rawExpr, angleMode = 'DEG') {
    if (!rawExpr || !rawExpr.trim()) return 0;

    let balanced = rawExpr;
    const opens = (balanced.match(/\(/g) || []).length;
    const closes = (balanced.match(/\)/g) || []).length;
    if (opens > closes) balanced += ')'.repeat(opens - closes);

    const tokens = tokenize(balanced);
    if (tokens.length === 0) return 0;

    let pos = 0;
    const peek = () => tokens[pos];
    const consume = () => tokens[pos++];

    function parseAddSub() {
      let left = parseMulDiv();
      while (peek() && peek().type === 'OP' && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value;
        const right = parseMulDiv();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }

    function parseMulDiv() {
      let left = parseUnary();
      while (peek() && peek().type === 'OP' && (peek().value === '*' || peek().value === '/')) {
        const op = consume().value;
        const right = parseUnary();
        if (op === '/') {
          if (right === 0) throw new Error('DIV BY 0?!');
          left = left / right;
        } else {
          left = left * right;
        }
      }
      return left;
    }

    function parseUnary() {
      if (peek() && peek().type === 'OP' && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value;
        const val = parseUnary();
        return op === '-' ? -val : val;
      }
      return parsePower();
    }

    function parsePower() {
      let base = parsePostfix();
      if (peek() && peek().type === 'OP' && peek().value === '^') {
        consume();
        base = Math.pow(base, parseUnary());
      }
      return base;
    }

    function parsePostfix() {
      let val = parsePrimary();
      while (peek() && peek().type === 'OP' && (peek().value === '!' || peek().value === '%')) {
        const op = consume().value;
        val = op === '!' ? factorial(val) : val / 100;
      }
      return val;
    }

    function parsePrimary() {
      const tok = peek();
      if (!tok) throw new Error('Y U NO FINISH?');
      if (tok.type === 'NUMBER' || tok.type === 'CONST') {
        consume();
        return tok.value;
      }
      if (tok.type === 'FUNC') {
        const fn = consume().value;
        let arg;
        if (peek() && peek().type === 'LPAREN') {
          consume();
          arg = parseAddSub();
          if (!peek() || peek().type !== 'RPAREN') throw new Error('MISSING )');
          consume();
        } else {
          arg = parseUnary();
        }
        return applyFunction(fn, arg, angleMode);
      }
      if (tok.type === 'LPAREN') {
        consume();
        const val = parseAddSub();
        if (!peek() || peek().type !== 'RPAREN') throw new Error('MISSING )');
        consume();
        return val;
      }
      throw new Error('SYNTAX FAIL');
    }

    const res = parseAddSub();
    if (pos < tokens.length) throw new Error('SYNTAX FAIL');
    if (!Number.isFinite(res)) throw new Error('OVERFLOW BRO');
    return res;
  }

  function formatNumber(num) {
    if (!Number.isFinite(num)) return 'FAIL';
    if (Math.abs(num) < 1e-13) num = 0;
    const abs = Math.abs(num);
    if (abs !== 0 && (abs >= 1e12 || abs < 1e-7)) {
      return num.toExponential(6).replace(/\.?0+e/, 'e');
    }
    const rounded = parseFloat(num.toPrecision(12));
    const parts = String(rounded).split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  }

  function formatRawResult(num) {
    if (Math.abs(num) < 1e-13) num = 0;
    const abs = Math.abs(num);
    if (abs !== 0 && (abs >= 1e12 || abs < 1e-7)) {
      return num.toExponential(6).replace(/\.?0+e/, 'e');
    }
    return String(parseFloat(num.toPrecision(12)));
  }

  // ------------------------------------------------------------------------
  // Meme Reaction Matcher
  // ------------------------------------------------------------------------
  function triggerMemeReaction(exprText, numericValue) {
    const cleanExpr = exprText.replace(/\s+/g, '');

    // 9 + 10 = 21 legendary 2013 Vine meme!
    if (/^(9\+10|10\+9)$/.test(cleanExpr)) {
      playAirhorn();
      spawnMemeBurst(['21!!', 'U STUPID', 'NO I NOT', 'VINE 2013'], 7);
      if (state.trollMode) {
        setMemeBanner("WHAT'S 9 + 10?", 'TWENTY ONE!! (TROLL MODE)');
        return 'TWENTY ONE!!';
      } else {
        setMemeBanner("WHAT'S 9 + 10?", "21!! (JK IT'S 19 — ENABLE 😈 9+10)");
        return '21 (jk 19)';
      }
    }

    if (numericValue > 9000) {
      playAirhorn();
      shakeChassis();
      spawnMemeBurst(['OVER 9000!!', 'WHAT?! 9000?!', 'EPIC'], 8);
      setMemeBanner('VEGETA! WHAT DOES THE SCOUTER SAY?', "IT'S OVER 9000!!!");
      return 'OVER 9000!!';
    }

    if (numericValue === 420) {
      playAirhorn();
      dropSunglasses();
      spawnMemeBurst(['420', 'MLG PRO', 'DORITOS', 'MTN DEW', '360°'], 8);
      setMemeBanner('360 NO SCOPE CONFIRMED', '420 MLG PRO — DEAL WITH IT');
      return 'MLG 420';
    }

    if (numericValue === 1337) {
      playAirhorn();
      dropSunglasses();
      spawnMemeBurst(['1337', 'H4X0R', 'DEAL WITH IT', 'SWAG'], 7);
      setMemeBanner('1337 H4X0R DETECTED', 'DEAL WITH IT 🕶️');
      return '1337 H4X0R';
    }

    if (numericValue === 3 || numericValue === 333 || numericValue === 666) {
      playIlluminatiSound();
      spawnMemeBurst(['🔺 ILLUMINATI', 'CONFIRMED', '3 SIDES', 'SPOOKY'], 6);
      setMemeBanner('A TRIANGLE HAS 3 SIDES', 'ILLUMINATI CONFIRMED 🔺');
      return 'ILLUMINATI';
    }

    if (numericValue === 69) {
      dropSunglasses();
      spawnMemeBurst(['ME GUSTA', 'NOICE', 'LOL'], 5);
      setMemeBanner('ME GUSTA', 'NOICE.');
      return 'ME GUSTA';
    }

    if (numericValue === 80085 || numericValue === 58008) {
      spawnMemeBurst(['CLASSIC', 'U MAD BRO?', 'TROLLFACE'], 6);
      setMemeBanner('CLASSIC CALCULATOR MOMENT', 'U MAD BRO?');
      return 'CLASSIC';
    }

    if (numericValue === 42) {
      spawnMemeBurst(['WOW', 'SUCH UNIVERSE', 'VERY 42'], 6);
      setMemeBanner('MEANING OF LIFE, UNIVERSE & EVERYTHING', 'SUCH 42. VERY DEEP. WOW.');
      return 'SUCH 42';
    }

    if (numericValue === 0) {
      setMemeBanner('Y U NO', 'HAVE ANY VALUE?!');
      return 'Y U NO VALUE';
    }

    // Default random 2010-2015 Advice Animal reaction
    const pick = NORMAL_MEMES[Math.floor(Math.random() * NORMAL_MEMES.length)];
    setMemeBanner(pick[0], pick[1]);
    spawnMemeBurst(PARTICLE_WORDS, 3);
    return pick[0];
  }

  // ------------------------------------------------------------------------
  // Display & History Rendering
  // ------------------------------------------------------------------------
  function updateDisplay() {
    const expr = state.expression;
    dom.mainDisplay.classList.remove('is-error', 'size-md', 'size-sm', 'size-xs');

    if (state.hasError) {
      dom.mainDisplay.classList.add('is-error', 'size-sm');
      dom.livePreview.textContent = 'FFFUUUUUUUU—';
      return;
    }

    const shown = expr
      ? (state.justEvaluated && !Number.isNaN(Number(expr)) ? formatNumber(Number(expr)) : expr)
      : '0';

    dom.mainDisplay.textContent = shown;
    dom.exprDisplay.textContent = state.lastExpression;

    if (shown.length > 20) dom.mainDisplay.classList.add('size-xs');
    else if (shown.length > 14) dom.mainDisplay.classList.add('size-sm');
    else if (shown.length > 10) dom.mainDisplay.classList.add('size-md');

    dom.mainDisplay.scrollLeft = dom.mainDisplay.scrollWidth;

    if (expr && !state.justEvaluated && /[+\-×÷^%!(a-zπ]/i.test(expr)) {
      try {
        const val = evaluateExpression(expr, state.angleMode);
        const formatted = formatNumber(val);
        dom.livePreview.textContent = formatted !== expr ? `much preview: = ${formatted}` : 'wow';
      } catch {
        dom.livePreview.textContent = 'waiting 4 finish...';
      }
    } else if (!expr) {
      dom.livePreview.textContent = 'such empty. very 0.';
    } else {
      dom.livePreview.textContent = 'wow. very result.';
    }
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderHistory() {
    if (state.history.length === 0) {
      dom.historyList.innerHTML = `<div class="history-empty">NO MEMES YET.<br/>DO SOME MATH, BRO!</div>`;
      return;
    }
    dom.historyList.innerHTML = '';
    state.history.forEach((item) => {
      const btn = document.createElement('button');
      btn.className = 'history-item';
      btn.type = 'button';
      btn.innerHTML = `
        <div class="history-expr">${escapeHTML(item.expression)} =</div>
        <div class="history-res">${escapeHTML(item.formatted)}</div>
        <div class="history-tag">${escapeHTML(item.tag || 'WOW')}</div>
      `;
      btn.addEventListener('click', (e) => {
        playHitmarkerSound();
        spawnHitmarker(e.clientX, e.clientY);
        state.expression = item.rawResult;
        state.lastExpression = `${item.expression} =`;
        state.justEvaluated = true;
        state.hasError = false;
        updateDisplay();
      });
      dom.historyList.appendChild(btn);
    });
  }

  let toastTimer = null;
  function showToast(msg) {
    dom.toast.textContent = msg;
    dom.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => dom.toast.classList.remove('show'), 1800);
  }

  // ------------------------------------------------------------------------
  // Calculator Actions
  // ------------------------------------------------------------------------
  const OPERATORS = new Set(['+', '−', '×', '÷', '^']);

  function insertValue(val) {
    if (state.hasError) {
      state.expression = '';
      state.hasError = false;
    }
    if (state.justEvaluated) {
      if (OPERATORS.has(val) || val === '%') {
        state.justEvaluated = false;
      } else {
        state.expression = '';
        state.lastExpression = '';
        state.justEvaluated = false;
      }
    }

    const lastChar = state.expression.slice(-1);
    if (OPERATORS.has(val)) {
      if (state.expression === '' && val !== '−') {
        state.expression = '0' + val;
        updateDisplay();
        return;
      }
      if (OPERATORS.has(lastChar)) {
        state.expression = state.expression.slice(0, -1) + val;
        updateDisplay();
        return;
      }
    }

    if (val === '.') {
      const match = state.expression.match(/([0-9.]+)$/);
      if (match && match[1].includes('.')) return;
      if (!match) {
        state.expression += '0.';
        updateDisplay();
        return;
      }
    }

    if (state.expression === '0' && /^[0-9]$/.test(val)) {
      state.expression = val;
      updateDisplay();
      return;
    }

    state.expression += val;
    updateDisplay();
  }

  function insertFunction(fnName) {
    if (state.hasError) {
      state.expression = '';
      state.hasError = false;
    }
    if (state.justEvaluated) {
      state.expression = '';
      state.lastExpression = '';
      state.justEvaluated = false;
    }
    state.expression += `${fnName}(`;
    updateDisplay();
  }

  function evaluateNow() {
    if (!state.expression || state.hasError) return;
    const exprText = state.expression;
    const cleanExpr = exprText.replace(/\s+/g, '');

    try {
      let value = evaluateExpression(exprText, state.angleMode);

      // Troll mode: 9 + 10 literally equals 21!
      if (state.trollMode && /^(9\+10|10\+9)$/.test(cleanExpr)) {
        value = 21;
      }

      const formatted = formatNumber(value);
      const rawResult = formatRawResult(value);
      const tag = triggerMemeReaction(exprText, value);

      state.lastExpression = `${exprText} =`;
      state.expression = rawResult;
      state.lastResult = rawResult;
      state.justEvaluated = true;
      state.hasError = false;

      state.history.unshift({ expression: exprText, formatted, rawResult, tag });
      if (state.history.length > 40) state.history.pop();
      localStorage.setItem('meme_history', JSON.stringify(state.history));
      renderHistory();
      updateDisplay();
    } catch (err) {
      state.hasError = true;
      playSadTrombone();
      shakeChassis();
      if (err.message === 'DIV BY 0?!') {
        setMemeBanner('ONE DOES NOT SIMPLY', 'DIVIDE BY ZERO!!');
      } else {
        setMemeBanner('Y U NO', 'TYPE VALID MATH?!');
      }
      dom.mainDisplay.textContent = err.message || 'EPIC FAIL';
      updateDisplay();
    }
  }

  function clearAll() {
    state.expression = '';
    state.lastExpression = '';
    state.justEvaluated = false;
    state.hasError = false;
    setMemeBanner('NOPE! CHUCK TESTA!', 'DISPLAY CLEARED');
    updateDisplay();
  }

  function backspace() {
    if (state.hasError || state.justEvaluated) {
      clearAll();
      return;
    }
    const fnMatch = state.expression.match(/([a-z0-9]+)\($/i);
    if (fnMatch && FUNCTIONS.has(fnMatch[1].toLowerCase())) {
      state.expression = state.expression.slice(0, -fnMatch[0].length);
    } else {
      state.expression = state.expression.slice(0, -1);
    }
    updateDisplay();
  }

  function getCurrentNumericValue() {
    if (!state.expression) return 0;
    try { return evaluateExpression(state.expression, state.angleMode); }
    catch { return 0; }
  }

  function handleAction(action) {
    switch (action) {
      case 'ac': clearAll(); break;
      case 'ce':
        state.expression = '';
        state.hasError = false;
        state.justEvaluated = false;
        updateDisplay();
        break;
      case 'backspace': backspace(); break;
      case 'equals': evaluateNow(); break;
      case 'over9000':
        insertValue('9001');
        setMemeBanner("IT'S OVER 9000!!", 'PRESS = TO UNLEASH');
        break;
      case 'square':
        if (state.expression) { state.justEvaluated = false; state.expression += '^2'; updateDisplay(); }
        break;
      case 'reciprocal':
        if (state.expression) { state.expression = `1÷(${state.expression})`; state.justEvaluated = false; updateDisplay(); }
        break;
      case 'factorial':
        if (state.expression) { state.justEvaluated = false; state.expression += '!'; updateDisplay(); }
        break;
      case 'negate':
        if (!state.expression) return;
        state.expression = state.expression.startsWith('−') || state.expression.startsWith('-')
          ? state.expression.slice(1)
          : '−' + state.expression;
        state.justEvaluated = false;
        updateDisplay();
        break;
      case 'ans': insertValue(state.lastResult); break;
      case 'second': toggleSecondFunctions(); break;
      case 'mc':
        state.memory = 0;
        showToast('MEMORY NUKED');
        break;
      case 'mr':
        insertValue(formatRawResult(state.memory));
        break;
      case 'ms':
        state.memory = getCurrentNumericValue();
        showToast(`SAVED ${formatNumber(state.memory)} (LIKE A BOSS)`);
        break;
      case 'm-plus':
        state.memory += getCurrentNumericValue();
        showToast(`MEM = ${formatNumber(state.memory)}`);
        break;
      case 'm-minus':
        state.memory -= getCurrentNumericValue();
        showToast(`MEM = ${formatNumber(state.memory)}`);
        break;
    }
  }

  function toggleSecondFunctions() {
    state.isSecond = !state.isSecond;
    dom.secondBtn.classList.toggle('active-toggle', state.isSecond);
    dom.secondBtn.setAttribute('aria-pressed', String(state.isSecond));
    const altLabels = { asin: 'sin⁻¹', acos: 'cos⁻¹', atan: 'tan⁻¹', exp: 'eˣ', pow10: '10ˣ', cbrt: '∛x' };
    const primLabels = { sin: 'sin', cos: 'cos', tan: 'tan', ln: 'ln', log: 'log', sqrt: '√x' };
    dom.sciGrid.querySelectorAll('[data-alt-fn]').forEach((btn) => {
      btn.textContent = state.isSecond ? altLabels[btn.dataset.altFn] : primLabels[btn.dataset.fn];
    });
  }

  // ------------------------------------------------------------------------
  // Theme & Toggle Controllers
  // ------------------------------------------------------------------------
  const THEME_INTROS = {
    doge: ['SUCH CALCULATOR', 'VERY MATH. MUCH 2013. WOW.'],
    mlg: ['MOM GET THE CAMERA!', 'MLG 360 NO-SCOPE MATH'],
    nyan: ['NYAN NYAN NYAN NYAN', 'RAINBOW ARITHMETIC ENGAGED'],
    rage: ['U MAD BRO?', 'CHALLENGE ACCEPTED'],
  };

  function setTheme(theme, announce = false) {
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('meme_theme', theme);
    dom.themeTabs.forEach((btn) => btn.classList.toggle('active', btn.dataset.themeSet === theme));
    if (announce && THEME_INTROS[theme]) {
      setMemeBanner(THEME_INTROS[theme][0], THEME_INTROS[theme][1]);
      startThemeBgm();
    }
  }

  function syncSciUI() {
    dom.chassis.classList.toggle('scientific-mode', state.sciMode);
    dom.sciGrid.setAttribute('aria-hidden', String(!state.sciMode));
    dom.sciToggle.classList.toggle('active', state.sciMode);
    dom.sciToggle.setAttribute('aria-pressed', String(state.sciMode));
  }

  function syncTrollUI() {
    dom.trollToggle.classList.toggle('active', state.trollMode);
    dom.trollToggle.setAttribute('aria-pressed', String(state.trollMode));
  }

  function syncSoundUI() {
    dom.soundToggle.textContent = state.soundEnabled ? '🔊 SFX' : '🔇 MUTE';
    dom.soundToggle.setAttribute('aria-pressed', String(state.soundEnabled));
  }

  function syncBgmUI() {
    dom.bgmToggle.classList.toggle('active', state.bgmEnabled);
    dom.bgmToggle.textContent = state.bgmEnabled ? '🎵 BGM' : '🔇 BGM';
    dom.bgmToggle.setAttribute('aria-pressed', String(state.bgmEnabled));
  }

  // ------------------------------------------------------------------------
  // Event Listeners
  // ------------------------------------------------------------------------
  document.querySelectorAll('.key').forEach((key) => {
    key.addEventListener('click', (e) => {
      playHitmarkerSound();
      spawnHitmarker(e.clientX, e.clientY);
      if (key.dataset.action) {
        handleAction(key.dataset.action);
      } else if (key.dataset.fn) {
        const chosenFn = state.isSecond && key.dataset.altFn ? key.dataset.altFn : key.dataset.fn;
        insertFunction(chosenFn);
      } else if (key.dataset.insert !== undefined) {
        insertValue(key.dataset.insert);
      }
    });
  });

  document.querySelectorAll('.mem-key').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      playHitmarkerSound();
      spawnHitmarker(e.clientX, e.clientY);
      handleAction(btn.dataset.action);
    });
  });

  dom.themeTabs.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      playHitmarkerSound();
      spawnHitmarker(e.clientX, e.clientY);
      setTheme(btn.dataset.themeSet, true);
    });
  });

  dom.sciToggle.addEventListener('click', () => {
    playHitmarkerSound();
    state.sciMode = !state.sciMode;
    localStorage.setItem('meme_sci', String(state.sciMode));
    syncSciUI();
    showToast(state.sciMode ? 'BIG BRAIN MODE ON' : 'SIMPLE MODE');
  });

  dom.trollToggle.addEventListener('click', () => {
    playHitmarkerSound();
    state.trollMode = !state.trollMode;
    localStorage.setItem('meme_troll', String(state.trollMode));
    syncTrollUI();
    showToast(state.trollMode ? 'TROLL MODE: 9 + 10 = 21 😈' : 'TROLL MODE OFF (BORING)');
  });

  dom.angleToggle.addEventListener('click', () => {
    playHitmarkerSound();
    state.angleMode = state.angleMode === 'DEG' ? 'RAD' : 'DEG';
    localStorage.setItem('meme_angle', state.angleMode);
    dom.angleToggle.textContent = state.angleMode;
    updateDisplay();
    showToast(`ANGLE: ${state.angleMode}`);
  });

  dom.airhornBtn.addEventListener('click', (e) => {
    spawnHitmarker(e.clientX, e.clientY);
    playAirhorn();
    shakeChassis();
    spawnMemeBurst(['BWAH!!', 'MLG!!', 'AIRHORN', 'OH BABY A TRIPLE!'], 7);
    setMemeBanner('BWAH-BWAH-BWAH-BWAAAAAH!', 'OH BABY A TRIPLE!!');
  });

  dom.soundToggle.addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    localStorage.setItem('meme_sound', String(state.soundEnabled));
    syncSoundUI();
    if (state.soundEnabled) playHitmarkerSound();
    showToast(state.soundEnabled ? 'SFX ENABLED' : 'SFX MUTED');
  });

  dom.bgmToggle.addEventListener('click', () => {
    state.bgmEnabled = !state.bgmEnabled;
    localStorage.setItem('meme_bgm', String(state.bgmEnabled));
    syncBgmUI();
    if (state.bgmEnabled) {
      startThemeBgm();
      showToast(state.theme === 'nyan' ? 'NYAN CAT BGM ON 🌈' : state.theme === 'doge' ? 'DOGE BORK BGM ON 🐕' : 'BGM READY (NYAN / DOGE)');
    } else {
      stopThemeBgm();
      showToast('BGM MUTED');
    }
  });

  // Unlock & auto-start Nyan/Doge BGM on first user interaction (browser autoplay policy)
  function unlockBgmOnce() {
    if (state.bgmEnabled && bgmTimer === null && (state.theme === 'nyan' || state.theme === 'doge')) {
      startThemeBgm();
    }
    window.removeEventListener('pointerdown', unlockBgmOnce);
    window.removeEventListener('keydown', unlockBgmOnce);
  }
  window.addEventListener('pointerdown', unlockBgmOnce);
  window.addEventListener('keydown', unlockBgmOnce);

  dom.historyToggle.addEventListener('click', () => {
    playHitmarkerSound();
    const open = dom.historyPanel.classList.toggle('open');
    dom.historyToggle.classList.toggle('active', open);
    dom.historyToggle.setAttribute('aria-expanded', String(open));
  });

  dom.clearHistoryBtn.addEventListener('click', () => {
    playHitmarkerSound();
    state.history = [];
    localStorage.removeItem('meme_history');
    renderHistory();
    showToast('MEME LOG NUKED');
  });

  dom.swagBtn.addEventListener('click', () => {
    playAirhorn();
    dropSunglasses();
    setMemeBanner('DEAL WITH IT', '🕶️ MAXIMUM SWAG 🕶️');
  });

  dom.copyBtn.addEventListener('click', async () => {
    const text = dom.mainDisplay.textContent.replace(/,/g, '');
    try {
      await navigator.clipboard.writeText(text);
      showToast('COPIED LIKE A BOSS');
    } catch {
      showToast('COPY FAILED :(');
    }
  });

  // Keyboard support
  function flashKey(selector) {
    const el = document.querySelector(selector);
    if (!el) return;
    el.classList.add('pressed');
    setTimeout(() => el.classList.remove('pressed'), 110);
  }

  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (/^[0-9.]$/.test(k)) {
      e.preventDefault(); playHitmarkerSound(); insertValue(k); flashKey(`[data-key="${k}"]`);
    } else if (k === '+') {
      e.preventDefault(); playHitmarkerSound(); insertValue('+'); flashKey('[data-key="+"]');
    } else if (k === '-') {
      e.preventDefault(); playHitmarkerSound(); insertValue('−'); flashKey('[data-key="-"]');
    } else if (k === '*') {
      e.preventDefault(); playHitmarkerSound(); insertValue('×'); flashKey('[data-key="*"]');
    } else if (k === '/') {
      e.preventDefault(); playHitmarkerSound(); insertValue('÷'); flashKey('[data-key="/"]');
    } else if (k === '%') {
      e.preventDefault(); playHitmarkerSound(); insertValue('%'); flashKey('[data-key="%"]');
    } else if (k === '^' || k === '(' || k === ')') {
      e.preventDefault(); playHitmarkerSound(); insertValue(k);
    } else if (k === 'Enter' || k === '=') {
      e.preventDefault(); playHitmarkerSound(); handleAction('equals'); flashKey('[data-key="Enter"]');
    } else if (k === 'Backspace') {
      e.preventDefault(); playHitmarkerSound(); handleAction('backspace'); flashKey('[data-key="Backspace"]');
    } else if (k === 'Escape') {
      e.preventDefault(); playHitmarkerSound(); handleAction('ac'); flashKey('[data-key="Escape"]');
    }
  });

  // ------------------------------------------------------------------------
  // Init
  // ------------------------------------------------------------------------
  setTheme(state.theme, false);
  syncSciUI();
  syncTrollUI();
  syncSoundUI();
  syncBgmUI();
  dom.angleToggle.textContent = state.angleMode;
  renderHistory();
  updateDisplay();
})();
