(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const CURRENCIES = {
    USD: { rate: 1.08, locale: 'en-US' },
    EUR: { rate: 1.00, locale: 'en-IE' },
    GBP: { rate: 0.85, locale: 'en-GB' },
    INR: { rate: 90.0, locale: 'en-IN' },
    SGD: { rate: 1.45, locale: 'en-SG' },
    AUD: { rate: 1.65, locale: 'en-AU' },
    JPY: { rate: 165,  locale: 'ja-JP' },
    THB: { rate: 37.0, locale: 'th-TH' },
  };
  const detectCurrency = () => {
    const saved = localStorage.getItem('localrig_currency');
    if (saved && CURRENCIES[saved]) return saved;
    const lang = (navigator.language || 'en-US').toLowerCase();
    if (lang.endsWith('-gb') || lang.endsWith('-uk')) return 'GBP';
    if (lang.endsWith('-in')) return 'INR';
    if (lang.endsWith('-sg')) return 'SGD';
    if (lang.endsWith('-au')) return 'AUD';
    if (lang.startsWith('ja')) return 'JPY';
    if (lang.startsWith('th') || lang.endsWith('-th')) return 'THB';
    if (lang.startsWith('de') || lang.startsWith('fr') || lang.startsWith('es') || lang.startsWith('it') || lang.startsWith('nl') || lang.endsWith('-eu')) return 'EUR';
    return 'USD';
  };
  let activeCurrency = detectCurrency();
  const eur = v => {
    const cfg = CURRENCIES[activeCurrency] || CURRENCIES.USD;
    return new Intl.NumberFormat(cfg.locale, { style: 'currency', currency: activeCurrency, maximumFractionDigits: 0 }).format(v * cfg.rate);
  };
  const round10 = v => Math.round(v / 10) * 10;
  const gb = v => (Number.isInteger(v) || v >= 10 ? Math.round(v) : v.toFixed(1)) + ' GB';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const REGION_LINKS = (() => {
    const lang = (navigator.language || 'en-US').toLowerCase();
    if (lang.startsWith('de') || lang.endsWith('-de') || lang.endsWith('-at')) {
      return { amazon: 'https://www.amazon.de/s?k=', parts: 'https://geizhals.de/?fs=' };
    }
    if (lang.endsWith('-gb') || lang.endsWith('-uk')) {
      return { amazon: 'https://www.amazon.co.uk/s?k=', parts: 'https://uk.pcpartpicker.com/search/?q=' };
    }
    if (lang.endsWith('-in')) {
      return { amazon: 'https://www.amazon.in/s?k=', parts: 'https://pcpricetracker.in/search?q=' };
    }
    if (lang.endsWith('-sg')) {
      return { amazon: 'https://www.amazon.sg/s?k=', parts: 'https://pcpartpicker.com/search/?q=' };
    }
    if (lang.endsWith('-au')) {
      return { amazon: 'https://www.amazon.com.au/s?k=', parts: 'https://au.pcpartpicker.com/search/?q=' };
    }
    if (lang.startsWith('ja')) {
      return { amazon: 'https://www.amazon.co.jp/s?k=', parts: 'https://kakaku.com/search_results/' };
    }
    return { amazon: 'https://www.amazon.com/s?k=', parts: 'https://pcpartpicker.com/search/?q=' };
  })();
  const geizhals = q => REGION_LINKS.parts + encodeURIComponent(q);
  const amazon = q => REGION_LINKS.amazon + encodeURIComponent(q);
  const RAM_STEPS = [32, 64, 96, 128, 192, 256];

  const ICONS = {
    chat: '<path d="M4 5h16v10H9l-5 4z"/>',
    code: '<path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-5-5-9 8"/>',
    video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3z"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    speaker: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  };
  const icon = (n, cls = '') =>
    `<svg class="${cls}" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;
  const LOCAL = MODELS.filter(m => !m.cloud);
  const info = key => `<button type="button" class="info" data-info="${key}" aria-label="Explain: ${esc(INFO[key].title)}" aria-expanded="false" aria-controls="infoPop">i</button>`;
  const SHORT = { chat: 'chat', code: 'code', reason: 'reasoning', vision: 'reads images', image: 'images', video: 'video', stt: 'speech to text', tts: 'voice' };

  const state = { tasks: new Set(), models: new Set(), seeded: new Set(), together: false };

  /* ---------- modes ---------- */
  function setMode(mode) {
    $$('.mode').forEach(b => b.setAttribute('aria-selected', String(b.dataset.mode === mode)));
    ['plan', 'check', 'why'].forEach(id => {
      const panel = $('#' + id);
      panel.hidden = id !== mode;
      if (id === mode) { panel.style.animation = 'none'; void panel.offsetHeight; panel.style.animation = ''; }
    });
    if (mode === 'check') renderCheck();
  }

  /* ---------- steps ---------- */
  function goStep(n) {
    $$('.step-panel').forEach(p => { p.hidden = Number(p.dataset.panel) !== n; });
    $$('.stepper li').forEach(li => {
      const s = Number(li.dataset.step);
      li.classList.toggle('active', s === n);
      li.classList.toggle('done', s < n);
    });
    if (n === 2) renderModels();
    if (n === 3) renderResult();
    const top = $('#plan').getBoundingClientRect().top;
    if (top < 0) $('#plan').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- step 1: tasks ---------- */
  function renderTasks() {
    $('#taskGrid').innerHTML = TASKS.map(t => `
      <button class="task glass" data-tilt data-task="${t.id}" aria-pressed="${state.tasks.has(t.id)}">
        <span class="tick">${icon('check')}</span>
        <span class="icon-chip">${icon(t.icon)}</span>
        <span class="t-name">${esc(t.name)}</span>
        <span class="t-desc">${esc(t.desc)}</span>
      </button>`).join('');
    $('#toStep2').disabled = state.tasks.size === 0;
  }

  /* ---------- step 2: models ---------- */
  const selectedModels = () => MODELS.filter(m => state.models.has(m.id) && m.tasks.some(t => state.tasks.has(t)));

  function renderModels() {
    state.tasks.forEach(t => {
      if (state.seeded.has(t)) return;
      const pick = MODELS.find(m => (m.pick || []).includes(t));
      if (pick) state.models.add(pick.id);
      state.seeded.add(t);
    });
    $('#modelGroups').innerHTML = TASKS.filter(t => state.tasks.has(t.id)).map(t => {
      const rank = m => (m.cloud ? 1e6 : m.vram);
      const list = MODELS.filter(m => m.tasks.includes(t.id)).sort((a, b) => rank(a) - rank(b));
      return `<div class="model-group">
        <div class="group-head"><span class="icon-chip">${icon(t.icon)}</span><h3>${esc(t.name)}</h3></div>
        <div class="model-grid">${list.map(m => modelCard(m, t.id)).join('')}</div>
      </div>`;
    }).join('');
    $('#toStep3').disabled = selectedModels().length === 0;
  }

  function offCard(m) {
    const status = m.cloud
      ? `<span class="chip status">Cloud only ${info('cloud')}</span><span class="chip">No download</span>`
      : `<span class="chip status">8 × H100 server ${info('server')}</span><span class="chip">${gb(m.size)} download</span>${m.moe ? '<span class="chip">MoE</span>' : ''}`;
    return `<div class="model glass off" data-tilt>
      <span class="m-name">${esc(m.name)}</span>
      <span class="maker">${esc(m.maker)}</span>
      <span class="note">${esc(m.note)}</span>
      <span class="meta">${status}</span>
      <span class="off-hint">For comparison: can't run on a PC</span>
      <a class="more" href="${m.url}" target="_blank" rel="noopener">Details ${icon('ext')}</a>
    </div>`;
  }

  function modelCard(m, taskId) {
    if (m.cloud || m.server) return offCard(m);
    const pct = Math.max(4, Math.min(100, Math.round(m.vram / 32 * 100)));
    const rec = (m.pick || []).includes(taskId);
    return `<div class="model glass" data-tilt role="button" tabindex="0" data-model="${m.id}" aria-pressed="${state.models.has(m.id)}">
      <span class="tick">${icon('check')}</span>
      <span class="m-name">${esc(m.name)}</span>
      <span class="maker">${esc(m.maker)}</span>
      <span class="note">${esc(m.note)}</span>
      <span class="meta">
        <span class="chip hot">${gb(m.vram)} VRAM</span>
        <span class="chip">${gb(m.size)} download</span>
        ${rec ? '<span class="chip">Recommended</span>' : ''}
        ${m.moe ? '<span class="chip" title="Mixture of experts: still usable when part of it sits in system memory">MoE</span>' : ''}
      </span>
      <span class="gauge" title="Graphics memory needed, compared with a 32 GB card"><span style="width:${pct}%"></span></span>
      <a class="more" href="${m.url}" target="_blank" rel="noopener">Details ${icon('ext')}</a>
    </div>`;
  }

  function toggleModel(id) {
    state.models.has(id) ? state.models.delete(id) : state.models.add(id);
    $$(`[data-model="${id}"]`).forEach(c => c.setAttribute('aria-pressed', String(state.models.has(id))));
    $('#toStep3').disabled = selectedModels().length === 0;
  }

  /* ---------- step 3: requirements and PC ---------- */
  function needs(models, together) {
    const vrams = models.map(m => m.vram);
    const vram = together ? vrams.reduce((a, b) => a + b, 0) : Math.max(...vrams);
    const disk = models.reduce((a, m) => a + m.size, 0);
    return {
      vram,
      ram: RAM_STEPS.find(r => r >= Math.max(32, vram * 1.5)) || 256,
      ssd: SSDS.find(s => s.tb * 1000 >= (disk + 200) * 1.25) || SSDS[SSDS.length - 1],
      biggest: models.reduce((a, b) => (b.vram > a.vram ? b : a)),
      textOnly: models.every(m => m.kind === 'llm'),
      maxNonText: Math.max(0, ...models.filter(m => m.kind !== 'llm').map(m => m.vram)),
    };
  }

  function priceBuild(build, n) {
    const ramGb = RAM_STEPS.find(r => r >= Math.max(n.ram, build.minRam)) || 256;
    const parts = [
      ['Graphics card', build.gpu.name, build.gpu.price],
      ['Processor', build.cpu.name, build.cpu.price],
      ['Memory', `${ramGb} GB DDR5`, RAM_PRICES[ramGb]],
      ['Storage', `${n.ssd.tb} TB NVMe SSD`, n.ssd.price],
      ['Everything else', build.base.name, build.base.price],
    ];
    return { ramGb, parts, total: parts.reduce((a, p) => a + p[2], 0) };
  }

  function choose(n) {
    // A dual-GPU PC only helps when no single image, video or audio model needs more than one card holds.
    const fits = b => b.vram >= n.vram && (!b.splitOnly || n.maxNonText <= 24);
    const build = BUILDS.find(fits);
    if (build) return { type: 'gpu', build, ...priceBuild(build, n) };
    const uni = UNIFIED.find(u => u.id !== 'aimini' && u.usable >= n.vram);
    if (uni) return { type: 'unified', uni, total: uni.price };
    return { type: 'none' };
  }

  function alternatives(n, pick) {
    const alts = [];
    const mini = UNIFIED.find(u => u.id === 'aimini');
    if (n.textOnly && n.vram > 16 && n.vram <= mini.usable && (pick.type !== 'gpu' || pick.total > mini.price)) {
      alts.push({ kicker: 'Cheaper option', name: mini.name, text: `${mini.spec}. ${mini.note}`, price: mini.price, link: mini.link, label: mini.linkLabel });
    }
    if (pick.type === 'gpu') {
      const next = BUILDS.slice(BUILDS.indexOf(pick.build) + 1).find(b => !b.splitOnly);
      if (next) {
        const extra = LOCAL.filter(m => !m.server && m.vram > pick.build.vram && m.vram <= next.vram && m.tasks.some(t => state.tasks.has(t)))
          .slice(0, 2).map(m => m.name);
        const text = `${next.gpu.name}. ` + (extra.length ? `Also runs ${extra.join(' and ')}.` : 'More room for longer context and newer models.');
        alts.push({ kicker: 'Room to grow', name: next.name.includes('GB') ? next.name : `${next.name}, ${next.vram} GB`, text, price: priceBuild(next, n).total, link: geizhals(next.ready), label: 'Find ready-built PCs' });
      }
    }
    return alts;
  }

  function renderResult() {
    const models = selectedModels();
    const n = needs(models, state.together);
    const pick = choose(n);
    const alts = alternatives(n, pick);
    const many = state.together && models.length > 1;

    let main = '';
    let ramLabel = 'Shared';
    if (pick.type === 'gpu') {
      const b = pick.build;
      ramLabel = pick.ramGb + ' GB';
      main = `<article class="build glass" data-tilt>
        <span class="kicker">Recommended</span>
        <h3>${esc(b.name)}</h3>
        <p class="bnote">${esc(b.note)}</p>
        <table class="specs"><tbody>
          ${pick.parts.map(p => `<tr><td>${p[0]}</td><td>${esc(p[1])}</td><td>${eur(p[2])}</td></tr>`).join('')}
        </tbody></table>
        <div class="total"><span>Estimated total ${info('total')}</span><span class="price">≈ ${eur(pick.total)}</span></div>
        <div class="range">Usually ${eur(round10(pick.total * 0.9))} to ${eur(round10(pick.total * 1.12))}, depending on shop and memory prices.</div>
        <div class="link-row">
          <a class="btn" href="${geizhals(b.ready)}" target="_blank" rel="noopener">Find ready-built PCs ${icon('ext')}</a>
          <a class="btn ghost" href="${amazon(b.ready)}" target="_blank" rel="noopener">Ready-built on Amazon ${icon('ext')}</a>
          <a class="btn ghost" href="${geizhals(b.part)}" target="_blank" rel="noopener">Compare card prices ${icon('ext')}</a>
        </div>
      </article>`;
    } else if (pick.type === 'unified') {
      const u = pick.uni;
      main = `<article class="build glass" data-tilt>
        <span class="kicker">Recommended</span>
        <h3>${esc(u.name)}</h3>
        <p class="bnote">Your models need more memory than any normal PC graphics card has. A unified-memory computer shares its memory with the graphics chip.</p>
        <table class="specs"><tbody>
          <tr><td>System</td><td>${esc(u.spec)}</td><td>${eur(u.price)}</td></tr>
          <tr><td>Usable for AI</td><td>about ${u.usable} GB</td><td></td></tr>
        </tbody></table>
        <div class="total"><span>Estimated total ${info('total')}</span><span class="price">≈ ${eur(u.price)}</span></div>
        <div class="range">${esc(u.note)}</div>
        <div class="link-row">
          <a class="btn" href="${u.link}" target="_blank" rel="noopener">${esc(u.linkLabel)} ${icon('ext')}</a>
          <a class="btn ghost" href="${geizhals(u.name.replace(',', ''))}" target="_blank" rel="noopener">Compare prices ${icon('ext')}</a>
        </div>
      </article>`;
    } else {
      main = `<article class="build warn glass">
        <h3>Too big for one computer</h3>
        <p class="bnote">These models need about ${gb(n.vram)} together. No single desktop computer has that much memory.</p>
        <p class="bnote">${many ? 'Run the models one after another instead, or pick smaller ones.' : 'Pick a smaller model.'}</p>
      </article>`;
    }

    const picked = `<article class="picked glass">
      <h4>Your models</h4>
      <ul>${models.map(m => `<li><span>${esc(m.name)}</span><span>${gb(m.vram)}</span></li>`).join('')}</ul>
    </article>`;

    $('#result').innerHTML = `
      <h2 class="res-title">Your PC and price</h2>
      <p class="sub">${many ? 'All models running at the same time.' : 'Models running one after another.'}</p>
      <div class="need-row">
        <div class="need glass" data-tilt><span class="val">${gb(n.vram)}</span><span class="lbl">${n.vram > 96 ? 'unified memory for AI' : 'graphics memory (VRAM)'} ${info(n.vram > 96 ? 'unified' : 'vram')}</span></div>
        <div class="need glass" data-tilt><span class="val">${ramLabel}</span><span class="lbl">system memory ${info('ram')}</span></div>
        <div class="need glass" data-tilt><span class="val">${n.ssd.tb} TB</span><span class="lbl">SSD storage ${info('ssd')}</span></div>
      </div>
      <p class="why">${many
        ? `Your ${models.length} models need <strong>${gb(n.vram)}</strong> together.`
        : `Your largest model, <strong>${esc(n.biggest.name)}</strong>, needs ${gb(n.biggest.vram)}.`}</p>
      <div class="result-grid">
        ${main}
        <div class="side">
          ${alts.map(a => `<article class="alt glass" data-tilt>
            <span class="kicker">${esc(a.kicker)}</span>
            <h4>${esc(a.name)}</h4>
            <p>${esc(a.text)}</p>
            <div class="alt-foot"><span class="alt-price">≈ ${eur(a.price)}</span>
              <a class="btn small ghost" href="${a.link}" target="_blank" rel="noopener">${esc(a.label)} ${icon('ext')}</a></div>
          </article>`).join('')}
          ${picked}
        </div>
      </div>`;
  }

  /* ---------- option 2: check my PC ---------- */
  const check = { type: 'gpu', showAll: false };

  function initCheck() {
    $('#gpuSel').innerHTML = GPUS.map(g => `<optgroup label="${esc(g.group)}">${g.items.map(i =>
      `<option value="${i.v === null ? '' : i.v}"${i.n === 'RTX 3060 12 GB' ? ' selected' : ''}>${esc(i.n)}</option>`).join('')}</optgroup>`).join('');
    $('#gpuSel').addEventListener('change', e => {
      const v = e.target.value;
      if (v === '') { $('#vramIn').focus(); $('#vramIn').select(); } else $('#vramIn').value = v;
      renderCheck();
    });
    $('#vramIn').addEventListener('input', () => {
      const sel = $('#gpuSel');
      if (sel.value !== '' && sel.value !== $('#vramIn').value) sel.selectedIndex = sel.options.length - 1;
      renderCheck();
    });
    $('#ramSel').addEventListener('change', renderCheck);
    $('#uniSel').addEventListener('change', renderCheck);
    $$('.seg button').forEach(b => b.addEventListener('click', () => {
      check.type = b.dataset.type;
      $$('.seg button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      $('#gpuFields').hidden = check.type !== 'gpu';
      $('#uniFields').hidden = check.type !== 'unified';
      renderCheck();
    }));
  }

  function system() {
    if (check.type === 'unified') return { type: 'unified', mem: Number($('#uniSel').value) };
    return { type: 'gpu', vram: Math.max(0, Number($('#vramIn').value) || 0), ram: Number($('#ramSel').value) };
  }

  function classify(m, sys) {
    if (m.server) return 'no';
    if (sys.type === 'unified') return m.vram <= sys.mem * (sys.mem <= 32 ? 0.65 : 0.75) ? 'ok' : 'no';
    if (sys.vram > 0 && m.vram <= sys.vram) return 'ok';
    if (m.cpuOk) return 'slow';
    const spare = Math.max(0, sys.ram - 8) * 0.8;
    if ((m.kind === 'llm' || m.kind === 'audio') && m.vram <= sys.vram + spare) return 'slow';
    if (m.kind === 'diffusion' && sys.vram > 0 && (m.vram <= sys.vram * 1.5 || (m.lowVram && sys.vram >= m.lowVram))) return 'slow';
    return 'no';
  }

  function slowReason(m, sys) {
    if (m.cpuOk && !(sys.vram > 0 && m.vram <= sys.vram)) return 'on the processor';
    if (m.kind === 'diffusion') return 'low-memory mode';
    return m.moe ? 'usable speed' : 'very slow';
  }

  function renderCheck() {
    const sys = system();
    const g = { ok: [], slow: [], no: [] };
    LOCAL.forEach(m => g[classify(m, sys)].push(m));
    g.ok.sort((a, b) => b.vram - a.vram);
    g.slow.sort((a, b) => a.vram - b.vram);
    g.no.sort((a, b) => a.vram - b.vram);

    const item = (m, extra) => `<li><span>${esc(m.name)}<br><small class="mt">${m.tasks.slice(0, 2).map(t => SHORT[t]).join(', ')}</small></span><span class="mt">${m.server ? 'server only' : extra}</span></li>`;
    const noList = check.showAll ? g.no : g.no.slice(0, 5);
    const memWord = sys.type === 'unified' ? 'unified memory' : 'graphics memory';

    let tip = '';
    if (sys.type === 'gpu') {
      const up = BUILDS.find(b => !b.splitOnly && b.vram > sys.vram);
      if (up) {
        const gain = LOCAL.filter(m => m.vram <= up.vram && classify(m, sys) !== 'ok').length;
        if (gain > 0) tip = `With a ${up.vram} GB card, such as the ${esc(up.gpu.name)} (≈ ${eur(up.gpu.price)}), <strong>${gain} more models</strong> run smoothly.`;
      }
    } else if (sys.mem < 128) {
      const gain = LOCAL.filter(m => m.vram <= 96 && classify(m, sys) !== 'ok').length;
      if (gain > 0) tip = `A computer with 128 GB of unified memory, such as an AI mini PC (≈ ${eur(2500)}), runs <strong>${gain} more models</strong>.`;
    }

    const cloud = MODELS.filter(m => m.cloud);
    const cloudNote = cloud.length ? `<p class="why cloud-note">Not on any PC: ${cloud.map(m => `<strong>${esc(m.name)}</strong>`).join(', ')} ${cloud.length > 1 ? 'are' : 'is'} cloud only ${info('cloud')}</p>` : '';

    $('#checkResult').innerHTML = `
      <div class="check-cols${sys.type === 'unified' ? ' two' : ''}">
        <section class="col ok glass" data-tilt>
          <h3><span>Runs smoothly ${info('ok')}</span> <span class="count">${g.ok.length}</span></h3>
          <p class="cdesc">Fits completely in ${memWord}.</p>
          <ul>${g.ok.map(m => item(m, gb(m.vram))).join('') || '<li><span>Nothing yet. Even small models need a few GB.</span></li>'}</ul>
        </section>
        ${sys.type === 'unified' ? '' : `<section class="col slow glass" data-tilt>
          <h3><span>Runs, but slowly ${info('slow')}</span> <span class="count">${g.slow.length}</span></h3>
          <p class="cdesc">Part of the model sits in system memory or runs on the processor.</p>
          <ul>${g.slow.map(m => item(m, slowReason(m, sys))).join('')}</ul>
        </section>`}
        <section class="col no glass" data-tilt>
          <h3><span>Too big ${info('no')}</span> <span class="count">${g.no.length}</span></h3>
          <p class="cdesc">Needs more memory than this computer has.</p>
          <ul>${noList.map(m => item(m, gb(m.vram))).join('')}</ul>
          ${g.no.length > 5 ? `<button class="btn small ghost show-all" data-showall>${check.showAll ? 'Show fewer' : `Show all ${g.no.length}`}</button>` : ''}
        </section>
      </div>
      ${cloudNote}
      ${sys.type === 'unified' ? '<p class="why" style="margin-top:18px">Image and video models run slower on unified memory than on NVIDIA graphics cards.</p>' : ''}
      ${tip ? `<div class="tip glass"><p>${tip}</p><button class="btn small" data-goto="plan">Plan a new PC ${icon('arrow', 'arrow')}</button></div>` : ''}`;
  }

  /* ---------- 3D PC in "Why a local PC?" ---------- */
  // Case centre is the origin; x to the right, y down, z towards the viewer. Sizes in px.
  const GEOMETRY = [
    { cls: 'case', x: 0, y: 0, z: 0, w: 440, h: 420, d: 200 },
    { cls: 'mobo', x: -60, y: -50, z: -96, w: 270, h: 290, d: 6 },
    { cls: 'cooler', part: 'cpu', pin: true, x: -95, y: -120, z: -62, w: 72, h: 72, d: 62 },
    { cls: 'ram', part: 'ram', x: -12, y: -118, z: -80, w: 7, h: 104, d: 26 },
    { cls: 'ram', part: 'ram', pin: true, x: 1, y: -118, z: -80, w: 7, h: 104, d: 26 },
    { cls: 'ram', part: 'ram', x: 14, y: -118, z: -80, w: 7, h: 104, d: 26 },
    { cls: 'ram', part: 'ram', x: 27, y: -118, z: -80, w: 7, h: 104, d: 26 },
    { cls: 'ssd', part: 'ssd', pin: true, x: -75, y: -28, z: -91, w: 76, h: 20, d: 4 },
    { cls: 'gpu', part: 'gpu', pin: true, x: -40, y: 30, z: -33, w: 300, h: 42, d: 120 },
    { cls: 'psu', part: 'psu', pin: true, x: -120, y: 160, z: -20, w: 170, h: 86, d: 150 },
    { cls: 'fan', part: 'cool', pin: true, x: 202, y: -95, z: 0, w: 14, h: 118, d: 118 },
    { cls: 'fan', part: 'cool', x: 202, y: 45, z: 0, w: 14, h: 118, d: 118 },
    { cls: 'fan', part: 'cool', x: -207, y: -140, z: -20, w: 12, h: 82, d: 82 },
  ];
  const LEVEL = { 5: 'Most important', 4: 'Very important', 3: 'Important', 2: 'Less important', 1: 'Minor' };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const bars = n => `<span class="lvl" role="img" aria-label="Importance ${n} of 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;

  function box(o) {
    const el = document.createElement('div');
    el.className = 'bx ' + o.cls;
    if (o.part) el.dataset.part = o.part;
    el.style.cssText = `--w:${o.w}px;--h:${o.h}px;--d:${o.d}px;transform:translate3d(${o.x}px,${o.y}px,${o.z}px)`;
    el.innerHTML = ['f', 'b', 'r', 'l', 't', 'u'].map(f => `<i class="fc ${f}"></i>`).join('');
    if (o.pin) {
      const n = PC_PARTS.findIndex(p => p.id === o.part) + 1;
      el.querySelector('.f').innerHTML = `<b class="pin">${n}</b>`;
    }
    return el;
  }

  function selectPart(id) {
    const i = PC_PARTS.findIndex(p => p.id === id);
    const p = PC_PARTS[i];
    $$('#pc .bx[data-part]').forEach(b => b.classList.toggle('on', b.dataset.part === id));
    $('#pc').classList.add('focus');
    $$('#partList button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.part === id)));
    $('#partCard').innerHTML = `
      <div class="pc-card-head"><span class="pnum">${i + 1}</span><div><h3>${esc(p.name)}</h3><span class="lvl-row">${bars(p.level)} ${LEVEL[p.level]}</span></div></div>
      <h4>Why it matters for local AI</h4><p>${esc(p.why)}</p>
      <h4>What to look for</h4><p>${esc(p.look)}</p>`;
  }

  function initPC() {
    const pc = $('#pc'), stage = $('#pcStage');
    const shadow = document.createElement('div');
    shadow.className = 'pc-shadow';
    pc.appendChild(shadow);
    GEOMETRY.forEach(o => pc.appendChild(box(o)));
    $('#partList').innerHTML = PC_PARTS.map((p, i) => `<li><button type="button" data-part="${p.id}" aria-pressed="false">
      <span class="pnum">${i + 1}</span><span class="pname"><strong>${esc(p.name)}</strong><small>${esc(p.short)}</small></span>${bars(p.level)}</button></li>`).join('');
    $('#partList').addEventListener('click', e => { const b = e.target.closest('[data-part]'); if (b) selectPart(b.dataset.part); });

    const view = { rx: -14, ry: -28 };
    const apply = () => { pc.style.setProperty('--rx', view.rx + 'deg'); pc.style.setProperty('--ry', view.ry + 'deg'); };
    apply();
    let drag = null;
    stage.addEventListener('pointerdown', e => {
      drag = { x: e.clientX, y: e.clientY, rx: view.rx, ry: view.ry, moved: false };
      pc.classList.add('dragging');
      stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener('pointermove', e => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
      view.ry = clamp(drag.ry + dx * 0.4, -80, 35);
      view.rx = clamp(drag.rx - dy * 0.3, -40, 12);
      apply();
    });
    stage.addEventListener('pointerup', e => {
      if (!drag) return;
      const click = !drag.moved;
      drag = null;
      pc.classList.remove('dragging');
      if (click) {
        const hit = document.elementFromPoint(e.clientX, e.clientY);
        const part = hit && hit.closest('#pc [data-part]');
        if (part) selectPart(part.dataset.part);
      }
    });
    stage.addEventListener('pointercancel', () => { drag = null; pc.classList.remove('dragging'); });
    stage.addEventListener('keydown', e => {
      const step = { ArrowLeft: [0, -8], ArrowRight: [0, 8], ArrowUp: [6, 0], ArrowDown: [-6, 0] }[e.key];
      if (!step) return;
      e.preventDefault();
      view.rx = clamp(view.rx + step[0], -40, 12);
      view.ry = clamp(view.ry + step[1], -80, 35);
      apply();
    });
    selectPart('gpu');
  }

  /* ---------- 3D tilt ---------- */
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let tiltEl = null;
  const resetTilt = el => { el.classList.remove('tilting'); el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); };
  document.addEventListener('pointermove', e => {
    if (reduceMotion || e.pointerType === 'touch') return;
    const el = e.target.closest('[data-tilt]');
    if (tiltEl && tiltEl !== el) resetTilt(tiltEl);
    tiltEl = el;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    const max = r.width > 420 ? 1 : 4;
    el.classList.add('tilting');
    el.style.setProperty('--ry', ((px - 0.5) * max * 2).toFixed(2) + 'deg');
    el.style.setProperty('--rx', ((0.5 - py) * max * 2).toFixed(2) + 'deg');
    el.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
    el.style.setProperty('--my', (py * 100).toFixed(1) + '%');
  }, { passive: true });
  document.addEventListener('mouseout', e => { if (!e.relatedTarget && tiltEl) { resetTilt(tiltEl); tiltEl = null; } });

  /* ---------- info buttons ---------- */
  const pop = document.createElement('div');
  pop.id = 'infoPop';
  pop.className = 'info-pop glass';
  pop.hidden = true;
  pop.setAttribute('role', 'dialog');
  pop.setAttribute('aria-labelledby', 'infoTitle');
  pop.setAttribute('aria-live', 'polite');
  pop.innerHTML = '<strong id="infoTitle"></strong><p></p>';
  document.body.appendChild(pop);
  let popBtn = null;

  function closeInfo(refocus) {
    if (!popBtn) return;
    pop.hidden = true;
    popBtn.setAttribute('aria-expanded', 'false');
    if (refocus) popBtn.focus();
    popBtn = null;
  }
  function placeInfo() {
    const r = popBtn.getBoundingClientRect();
    const w = pop.offsetWidth, h = pop.offsetHeight, gap = 10, edge = 12;
    const vw = document.documentElement.clientWidth;
    const left = Math.max(edge, Math.min(r.left + r.width / 2 - w / 2, vw - w - edge));
    const above = r.bottom + gap + h > innerHeight - edge && r.top - gap - h > edge;
    const top = above ? r.top - gap - h : r.bottom + gap;
    pop.style.left = (left + scrollX) + 'px';
    pop.style.top = (top + scrollY) + 'px';
    pop.style.setProperty('--ax', (r.left + r.width / 2 - left) + 'px');
    pop.dataset.side = above ? 'top' : 'bottom';
  }
  function openInfo(btn) {
    const d = INFO[btn.dataset.info];
    if (!d) return;
    if (popBtn) popBtn.setAttribute('aria-expanded', 'false');
    popBtn = btn;
    btn.setAttribute('aria-expanded', 'true');
    pop.querySelector('strong').textContent = d.title;
    pop.querySelector('p').textContent = d.text;
    pop.hidden = false;
    pop.classList.remove('show'); void pop.offsetWidth; pop.classList.add('show');
    placeInfo();
  }
  // Buttons written in the HTML only carry data-info; complete them here.
  $$('.info:not([aria-label])').forEach(b => {
    const d = INFO[b.dataset.info];
    b.type = 'button';
    b.textContent = 'i';
    b.setAttribute('aria-label', 'Explain: ' + d.title);
    b.setAttribute('aria-expanded', 'false');
    b.setAttribute('aria-controls', 'infoPop');
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('.info');
    if (b) { e.preventDefault(); b === popBtn ? closeInfo() : openInfo(b); return; }
    if (popBtn && !pop.contains(e.target)) closeInfo();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && popBtn) closeInfo(true); });
  addEventListener('resize', () => closeInfo());

  /* ---------- wiring ---------- */
  $$('.mode').forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
  $('#why').addEventListener('click', e => {
    const b = e.target.closest('[data-goto]');
    if (!b) return;
    setMode(b.dataset.goto);
    $('#' + b.dataset.goto).scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  $('#taskGrid').addEventListener('click', e => {
    const b = e.target.closest('[data-task]');
    if (!b) return;
    const id = b.dataset.task;
    state.tasks.has(id) ? state.tasks.delete(id) : state.tasks.add(id);
    b.setAttribute('aria-pressed', String(state.tasks.has(id)));
    $('#toStep2').disabled = state.tasks.size === 0;
  });

  $('#modelGroups').addEventListener('click', e => {
    if (e.target.closest('a, .info')) return;
    const c = e.target.closest('[data-model]');
    if (c) toggleModel(c.dataset.model);
  });
  $('#modelGroups').addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const c = e.target.closest('[data-model]');
    if (!c || e.target !== c) return;
    e.preventDefault();
    toggleModel(c.dataset.model);
  });

  $('#toStep2').addEventListener('click', () => goStep(2));
  $('#toStep3').addEventListener('click', () => goStep(3));
  $$('[data-back]').forEach(b => b.addEventListener('click', () => goStep(Number(b.dataset.back))));
  $('.stepper').addEventListener('click', e => {
    const li = e.target.closest('li.done');
    if (li) goStep(Number(li.dataset.step));
  });
  $('#together').addEventListener('change', e => { state.together = e.target.checked; });
  $('#restart').addEventListener('click', () => {
    state.tasks.clear(); state.models.clear(); state.seeded.clear(); state.together = false;
    $('#together').checked = false;
    renderTasks();
    goStep(1);
  });

  $('#checkResult').addEventListener('click', e => {
    if (e.target.closest('[data-showall]')) { check.showAll = !check.showAll; renderCheck(); }
    if (e.target.closest('[data-goto="plan"]')) { setMode('plan'); $('#plan').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });

  renderTasks();
  initCheck();
  initPC();
})();

/* ---------- Amazon Cognito Auth (ap-south-1) ---------- */
(() => {
  const COGNITO_URL = 'https://cognito-idp.ap-south-1.amazonaws.com/';
  const CLIENT_ID = '709a68vc1eva6fi8i7j9g62o17';
  const STORAGE_KEY = 'localrig_cognito_user';

  let mode = 'signin'; // 'signin' | 'signup' | 'confirm'
  const modal = document.getElementById('authModal');
  const openBtn = document.getElementById('openAuthBtn');
  const badge = document.getElementById('userBadge');
  const nameEl = document.getElementById('userName');
  const msgEl = document.getElementById('authMsg');
  const codeEl = document.getElementById('authCode');
  const submitBtn = document.getElementById('authSubmit');
  const toggleBtn = document.getElementById('authToggle');
  const titleEl = document.getElementById('authTitle');

  async function cognito(action, payload) {
    const res = await fetch(COGNITO_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-amz-json-1.1',
        'X-Amz-Target': `AWSCognitoIdentityProviderService.${action}`,
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || data.__type || 'Auth failed');
    return data;
  }

  function renderUser(email) {
    if (!badge || !openBtn) return;
    if (email) {
      openBtn.hidden = true;
      badge.hidden = false;
      nameEl.textContent = email;
    } else {
      openBtn.hidden = false;
      badge.hidden = true;
    }
  }

  function setMode(next) {
    mode = next;
    msgEl.textContent = '';
    codeEl.hidden = mode !== 'confirm';
    codeEl.required = mode === 'confirm';
    titleEl.textContent = mode === 'signup' ? 'Create account (AWS Cognito)' : mode === 'confirm' ? 'Confirm email' : 'Sign in (AWS Cognito)';
    submitBtn.textContent = mode === 'signup' ? 'Sign up' : mode === 'confirm' ? 'Verify' : 'Sign in';
    toggleBtn.textContent = mode === 'signin' ? 'Create account' : 'Back to sign in';
  }

  openBtn?.addEventListener('click', () => { setMode('signin'); modal?.showModal(); });
  document.getElementById('authClose')?.addEventListener('click', () => modal?.close());
  toggleBtn?.addEventListener('click', () => setMode(mode === 'signin' ? 'signup' : 'signin'));

  document.getElementById('authForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('authEmail').value.trim();
    const password = document.getElementById('authPass').value;
    msgEl.textContent = 'Working...';
    try {
      if (mode === 'signup') {
        await cognito('SignUp', { ClientId: CLIENT_ID, Username: email, Password: password, UserAttributes: [{ Name: 'email', Value: email }] });
        setMode('confirm');
        msgEl.textContent = 'Check your email for the verification code.';
      } else if (mode === 'confirm') {
        await cognito('ConfirmSignUp', { ClientId: CLIENT_ID, Username: email, ConfirmationCode: codeEl.value.trim() });
        setMode('signin');
        msgEl.textContent = 'Verified! You can sign in now.';
      } else {
        await cognito('InitiateAuth', { AuthFlow: 'USER_PASSWORD_AUTH', ClientId: CLIENT_ID, AuthParameters: { USERNAME: email, PASSWORD: password } });
        localStorage.setItem(STORAGE_KEY, email);
        renderUser(email);
        modal?.close();
      }
    } catch (err) {
      msgEl.textContent = err.message;
    }
  });

  document.getElementById('signOutBtn')?.addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEY);
    renderUser(null);
  });

  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) renderUser(saved);
})();

/* ---------- Currency Selector ---------- */
(() => {
  const sel = document.getElementById('currencySel');
  if (!sel) return;
  const saved = localStorage.getItem('localrig_currency');
  const lang = (navigator.language || 'en-US').toLowerCase();
  const auto = lang.endsWith('-gb') || lang.endsWith('-uk') ? 'GBP'
    : lang.endsWith('-in') ? 'INR'
    : lang.endsWith('-sg') ? 'SGD'
    : lang.endsWith('-au') ? 'AUD'
    : lang.startsWith('ja') ? 'JPY'
    : (lang.startsWith('th') || lang.endsWith('-th')) ? 'THB'
    : (lang.startsWith('de') || lang.startsWith('fr') || lang.startsWith('es') || lang.startsWith('it') || lang.startsWith('nl') || lang.endsWith('-eu')) ? 'EUR'
    : 'USD';
  sel.value = saved || auto;
  sel.addEventListener('change', () => {
    localStorage.setItem('localrig_currency', sel.value);
    location.reload();
  });
})();

/* ---------- Online Persistence (/api/prefs) ---------- */
(() => {
  const getUser = () => localStorage.getItem('localrig_cognito_user');

  function collectState() {
    return {
      currency: localStorage.getItem('localrig_currency') || 'USD',
      tasks: [...document.querySelectorAll('.task[aria-pressed="true"]')].map(el => el.dataset.task),
      models: [...document.querySelectorAll('.model[aria-pressed="true"]')].map(el => el.dataset.model),
      together: Boolean(document.getElementById('together')?.checked),
    };
  }

  async function syncDown() {
    const user = getUser();
    if (!user) return;
    try {
      const res = await fetch('/api/prefs?user=' + encodeURIComponent(user));
      if (!res.ok) return;
      const data = await res.json();
      if (data.currency && data.currency !== localStorage.getItem('localrig_currency')) {
        localStorage.setItem('localrig_currency', data.currency);
        const sel = document.getElementById('currencySel');
        if (sel) sel.value = data.currency;
      }
      if (Array.isArray(data.tasks)) {
        data.tasks.forEach(id => {
          const btn = document.querySelector(`.task[data-task="${id}"]`);
          if (btn && btn.getAttribute('aria-pressed') !== 'true') btn.click();
        });
      }
      const tog = document.getElementById('together');
      if (tog && typeof data.together === 'boolean') tog.checked = data.together;
    } catch (_) {}
  }

  async function syncUp() {
    const user = getUser();
    if (!user) return;
    try {
      await fetch('/api/prefs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user, data: collectState() }),
      });
    } catch (_) {}
  }

  document.addEventListener('click', e => {
    if (e.target.closest('.task, .model, #toStep2, #toStep3')) setTimeout(syncUp, 50);
  });
  document.getElementById('currencySel')?.addEventListener('change', syncUp);
  document.getElementById('together')?.addEventListener('change', syncUp);
  syncDown();
})();

/* ---------- Live FX Rates & Parts Sync ---------- */
(() => {
  fetch('/api/rates')
    .then(r => (r.ok ? r.json() : null))
    .then(data => {
      if (!data?.rates) return;
      window.LocalRigLiveRates = data;
    })
    .catch(() => {});

  fetch('/api/parts')
    .then(r => (r.ok ? r.json() : null))
    .then(data => {
      if (data) window.LocalRigLiveParts = data;
    })
    .catch(() => {});
})();
