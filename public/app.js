/* app.js – Strålkollen. Fysik åk 7–9: partikelstrålning och elektromagnetisk strålning (FY.7-9.1.5). */
(function () {
'use strict';
const SK = window.SK;
const UPPGIFTER = SK.UPPGIFTER;
const $ = (s) => document.querySelector(s);

const S = {
  niva: 1,
  upp: [], i: 0,
  vald: null,          // kortet eleven tryckte på
  stjarnor: [0, 0, 0],
  fel: 0,
  lage: 'spel',        // 'spel' | 'ruta'
  ljud: true,
  klar: false,
  puls: [],            // nycklar som pulserar
  last: 0
};

/* ---------- röst: bara färdiga mp3-filer, ingen talsyntes ---------- */
function tala(text) {
  if (!S.ljud || !text) return;
  if (window.__rost && window.__rost(text)) return;
  console.warn('saknar mp3:', text);
}

/* ---------- Kotten (egen SVG, fem uttryck) ---------- */
function kotten(uttryck) {
  const mun = { glad: 'M40 62 q20 16 40 0', tanker: 'M44 64 q16 8 32 -2', hejar: 'M38 60 q22 22 44 0', firar: 'M36 58 q24 26 48 0', nyfiken: 'M46 64 a10 10 0 0 0 20 0' }[uttryck] || 'M40 62 q20 16 40 0';
  const blick = uttryck === 'tanker' ? 'translate(-4,-3)' : uttryck === 'nyfiken' ? 'translate(4,2)' : '';
  return `<svg viewBox="0 0 120 120" role="img" aria-label="Kotten">
    <ellipse cx="60" cy="46" rx="30" ry="34" fill="#8A5A33"/>
    <ellipse cx="60" cy="40" rx="24" ry="26" fill="#A97245"/>
    <path d="M30 30 q6 -18 20 -14 q-2 12 -8 18z" fill="#8A5A33"/>
    <path d="M90 30 q-6 -18 -20 -14 q2 12 8 18z" fill="#8A5A33"/>
    <circle cx="60" cy="86" r="20" fill="#8A5A33"/>
    <circle cx="60" cy="84" r="16" fill="#A97245"/>
    <g transform="${blick}">
      <circle cx="48" cy="44" r="9" fill="#fff"/><circle cx="72" cy="44" r="9" fill="#fff"/>
      <circle cx="48" cy="45" r="4.6" fill="#2C2A26"/><circle cx="72" cy="45" r="4.6" fill="#2C2A26"/>
    </g>
    <circle cx="36" cy="58" r="4" fill="#E7A98F" opacity=".7"/>
    <circle cx="84" cy="58" r="4" fill="#E7A98F" opacity=".7"/>
    <path d="${mun}" stroke="#5C3A20" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`;
}

/* ---------- allt ritas i kod, särskilda silhuetter ---------- */
const ART = {
  alfa: () => `<svg viewBox="0 0 100 100" role="img" aria-label="Alfastrålning – en tung heliumkärna">
      <circle cx="42" cy="44" r="16" fill="#D65A4A"/><circle cx="60" cy="44" r="16" fill="#9AA0A6"/>
      <circle cx="42" cy="62" r="16" fill="#9AA0A6"/><circle cx="60" cy="62" r="16" fill="#D65A4A"/>
      <g stroke="#D65A4A" stroke-width="3" stroke-linecap="round"><line x1="12" y1="26" x2="20" y2="32"/><line x1="88" y1="26" x2="80" y2="32"/><line x1="50" y1="8" x2="50" y2="16"/></g></svg>`,
  beta: () => `<svg viewBox="0 0 100 100" role="img" aria-label="Betastrålning – en lätt elektron">
      <path d="M10 50 h16" stroke="#3E7BD6" stroke-width="4" stroke-linecap="round"/>
      <circle cx="52" cy="50" r="22" fill="#3E7BD6"/><rect x="41" y="46" width="22" height="8" rx="4" fill="#fff"/>
      <g stroke="#3E7BD6" stroke-width="3" stroke-linecap="round"><line x1="86" y1="34" x2="92" y2="28"/><line x1="90" y1="50" x2="96" y2="50"/><line x1="86" y1="66" x2="92" y2="72"/></g></svg>`,
  gamma: () => `<svg viewBox="0 0 100 100" role="img" aria-label="Gammastrålning – en våg av ljus">
      <path d="M8 50 q10 -24 20 0 t20 0 t20 0 t20 0" fill="none" stroke="#B45309" stroke-width="6" stroke-linecap="round"/>
      <path d="M84 42 l12 8 l-12 8z" fill="#B45309"/></svg>`,
  papper: () => `<svg viewBox="0 0 100 100" role="img" aria-label="Papper">
      <rect x="18" y="22" width="60" height="52" rx="4" fill="#fff" stroke="#C9BFAE" stroke-width="3"/>
      <rect x="26" y="32" width="60" height="52" rx="4" fill="#fff" stroke="#C9BFAE" stroke-width="3"/>
      <g stroke="#C9BFAE" stroke-width="3"><line x1="38" y1="48" x2="76" y2="48"/><line x1="38" y1="60" x2="76" y2="60"/><line x1="38" y1="72" x2="62" y2="72"/></g></svg>`,
  aluminium: () => `<svg viewBox="0 0 100 100" role="img" aria-label="Aluminiumplåt">
      <rect x="14" y="18" width="72" height="64" rx="6" fill="#C3C9D2" stroke="#8B93A0" stroke-width="3"/>
      <g stroke="#8B93A0" stroke-width="3"><line x1="26" y1="72" x2="46" y2="28"/><line x1="42" y1="76" x2="62" y2="32"/><line x1="58" y1="80" x2="78" y2="36"/></g></svg>`,
  bly: () => `<svg viewBox="0 0 100 100" role="img" aria-label="Blyskärm">
      <rect x="12" y="18" width="76" height="64" rx="4" fill="#7E8794"/>
      <g stroke="#5E6773" stroke-width="3"><line x1="12" y1="40" x2="88" y2="40"/><line x1="12" y1="60" x2="88" y2="60"/>
      <line x1="38" y1="18" x2="38" y2="40"/><line x1="64" y1="18" x2="64" y2="40"/>
      <line x1="25" y1="40" x2="25" y2="60"/><line x1="50" y1="40" x2="50" y2="60"/><line x1="75" y1="40" x2="75" y2="60"/>
      <line x1="38" y1="60" x2="38" y2="82"/><line x1="64" y1="60" x2="64" y2="82"/></g></svg>`,
  k_rontgen: () => `<svg viewBox="0 0 100 100" role="img" aria-label="Röntgenbild">
      <rect x="12" y="16" width="76" height="68" rx="8" fill="#20304A"/>
      <path d="M40 28 v14 a8 8 0 0 0 0 16 v14" fill="none" stroke="#EAF2FF" stroke-width="7" stroke-linecap="round"/>
      <path d="M60 28 v14 a8 8 0 0 1 0 16 v14" fill="none" stroke="#EAF2FF" stroke-width="7" stroke-linecap="round"/></svg>`,
  k_radon: () => `<svg viewBox="0 0 100 100" role="img" aria-label="Hus med radon i källaren">
      <path d="M18 52 L50 24 L82 52 Z" fill="#B5651D"/>
      <rect x="28" y="52" width="44" height="30" fill="#E0C9A6"/>
      <circle cx="50" cy="70" r="7" fill="#8B5E34"/><circle cx="50" cy="70" r="3" fill="#5C3A20"/></svg>`,
  k_gamma: () => `<svg viewBox="0 0 100 100" role="img" aria-label="Varningsskylt för strålning">
      <circle cx="50" cy="50" r="9" fill="#2C2A26"/>
      <g fill="#F2B705"><path d="M50 50 L50 14 A36 36 0 0 1 81 32 Z"/><path d="M50 50 L81 68 A36 36 0 0 1 50 86 Z"/><path d="M50 50 L19 68 A36 36 0 0 1 19 32 Z"/></g></svg>`,
  k_mobil: () => `<svg viewBox="0 0 100 100" role="img" aria-label="Mobiltelefon">
      <rect x="32" y="12" width="36" height="76" rx="8" fill="#2C3E50"/>
      <rect x="37" y="22" width="26" height="50" rx="3" fill="#7FB2E5"/><circle cx="50" cy="80" r="4" fill="#9FB6C9"/></svg>`,
  k_mikro: () => `<svg viewBox="0 0 100 100" role="img" aria-label="Mikrovågsugn">
      <rect x="10" y="26" width="80" height="48" rx="8" fill="#9AA0A6"/>
      <rect x="18" y="34" width="48" height="32" rx="4" fill="#4A5560"/>
      <circle cx="78" cy="50" r="6" fill="#2C2A26"/>
      <g stroke="#F2B705" stroke-width="3" fill="none"><path d="M28 42 q6 8 0 16"/><path d="M40 42 q6 8 0 16"/></g></svg>`,
  k_radio: () => `<svg viewBox="0 0 100 100" role="img" aria-label="Radio">
      <rect x="16" y="48" width="68" height="34" rx="8" fill="#8A5A33"/>
      <circle cx="36" cy="65" r="10" fill="#2C2A26"/><circle cx="36" cy="65" r="3" fill="#E0C9A6"/>
      <rect x="54" y="56" width="22" height="18" rx="3" fill="#C9BFAE"/>
      <line x1="60" y1="48" x2="46" y2="22" stroke="#5C3A20" stroke-width="4"/>
      <g stroke="#F2B705" stroke-width="3" fill="none"><path d="M66 28 q10 8 0 16"/><path d="M74 22 q16 12 0 26"/></g></svg>`
};

function art(k) { return ART[k] ? ART[k]() : ''; }

/* vilken ritning hör till uppgiftens ämne */
function amnesNyckel(u) {
  if (u.typ === 'stoppa') return u.stralning;
  if (u.typ === 'vilken') return u.material;
  return 'k_' + u.kalla;
}
function amnesNamn(u) {
  if (u.typ === 'stoppa') return SK.STRALNING[u.stralning];
  if (u.typ === 'vilken') return SK.MATERIAL[u.material];
  return SK.KALLOR[u.kalla].namn;
}

/* ---------- HUD ---------- */
function ritaHud() {
  $('#nivaKnapp').textContent = 'Nivå ' + S.niva;
  $('#stjarnText').textContent = S.stjarnor[S.niva - 1];
  const n = S.upp.length;
  let html = '';
  for (let k = 0; k < n; k++) {
    const cls = k < S.i ? 'gjord' : (k === S.i ? 'nu' : '');
    html += `<i class="${cls}"></i>`;
  }
  $('#prickar').innerHTML = html;
}

/* ---------- scenen: ämnet som uppgiften handlar om ---------- */
function ritaScen() {
  const u = S.upp[S.i];
  const ratt = SK.svarFor(u);
  const visaSvar = S.klar && S.vald === ratt;
  $('#scen').innerHTML =
    `<div class="subjekt">
       <div class="kort amne">${art(amnesNyckel(u))}</div>
       <span class="namn">${amnesNamn(u)}</span>
     </div>`;
  if (visaSvar && u.typ !== 'joni') {
    $('#scen').innerHTML +=
      `<span class="pil" aria-hidden="true">→</span>
       <div class="subjekt">
         <div class="kort svar">${art(ratt)}</div>
         <span class="namn">${SK.kortNamn(ratt)}</span>
       </div>`;
  }
}

/* ---------- svarskorten ---------- */
function ritaBricka() {
  const u = S.upp[S.i];
  const ratt = SK.svarFor(u);
  const puls = new Set(S.puls);
  const rot = S.i % u.ruta.length;
  const ord = u.ruta.slice(rot).concat(u.ruta.slice(0, rot));
  $('#bricka').innerHTML = ord.map((key) => {
    const cls = ['bricka'];
    if (puls.has(key)) cls.push('puls');
    if (S.klar && key === ratt) cls.push('ratt');
    if (S.klar && key === S.vald && key !== ratt) cls.push('felkort');
    return `<button class="${cls.join(' ')}" data-kort="${key}" type="button" aria-label="${SK.kortNamn(key)}">${art(key)}<span class="namn">${SK.kortNamn(key)}</span></button>`;
  }).join('');
}

function ritaAllt() { ritaHud(); ritaScen(); ritaBricka(); }

/* ---------- spel ---------- */
function startaNivå(n) {
  S.niva = n;
  S.upp = UPPGIFTER.filter((u) => u.niva === n);
  S.i = 0;
  S.stjarnor[n - 1] = 0;
  $('#startskarm').hidden = true;
  $('#hud').hidden = false;
  $('#spel').hidden = false;
  $('#ruta').hidden = true;
  window.skolappar?.event('level', n);
  window.skolappar?.event('round_start');
  tala(SK.FRASER.niva[n - 1]);
  visaUppgift();
}

function visaUppgift() {
  const u = S.upp[S.i];
  S.lage = 'spel';
  S.fel = 0;
  S.klar = false;
  S.vald = null;
  S.puls = [];
  $('#fragText').textContent = SK.fragaText(u);
  $('#svarText').textContent = '';
  $('#svarText').className = '';
  $('#nasta').hidden = true;
  tala(SK.fragaText(u));
  ritaAllt();
  S.last = performance.now();
}

function svara(key) {
  if (S.lage !== 'spel' || S.klar) return;
  const u = S.upp[S.i];
  const ratt = SK.svarFor(u);
  if (key === ratt) {
    S.klar = true;
    S.vald = key;
    if (S.fel === 0) S.stjarnor[S.niva - 1]++;
    $('#svarText').textContent = SK.forklaringText(u);
    $('#svarText').className = 'ratt';
    tala(SK.forklaringText(u));
    $('#nasta').hidden = false;
    ritaAllt();
  } else {
    S.fel++;
    let text;
    if (S.fel === 1) {
      text = SK.fel1Text(u);
    } else {
      text = SK.fel2Text();
      S.puls = [ratt];
      window.skolappar?.event('hint');
    }
    $('#svarText').textContent = text;
    $('#svarText').className = 'fel';
    tala(text);
    ritaAllt();
  }
  S.last = performance.now();
}

function nästa() {
  $('#nasta').hidden = true;
  if (S.i + 1 < S.upp.length) { S.i++; visaUppgift(); return; }
  klarniva();
}

function klarniva() {
  const st = S.stjarnor[S.niva - 1];
  const sista = S.niva >= 3;
  const tot = S.stjarnor.reduce((a, b) => a + b, 0);
  window.skolappar?.event('round_done', Math.round(100 * st / S.upp.length));
  S.lage = 'ruta';
  $('#ruta').hidden = false;
  $('#rutaKotte').innerHTML = kotten(sista ? 'firar' : 'hejar');
  $('#rutaText').textContent = sista ? SK.FRASER.klar : SK.FRASER.klarniva;
  $('#rutaSiffra').textContent = sista
    ? 'Du klarade alla nivåer med ' + tot + ' stjärnor av ' + UPPGIFTER.length + '.'
    : 'Nivå ' + S.niva + ': ' + st + ' av ' + S.upp.length + ' stjärnor.';
  $('#rutaKnapp').textContent = sista ? '↻' : 'Nivå ' + (S.niva + 1);
  $('#rutaKnapp').onclick = () => {
    $('#ruta').hidden = true;
    if (sista) { S.stjarnor = [0, 0, 0]; startaNivå(1); }
    else startaNivå(S.niva + 1);
  };
  tala(sista ? SK.FRASER.klar : SK.FRASER.klarniva);
}

/* ---------- start ---------- */
function init() {
  $('#startkotte').innerHTML = kotten('glad');
  $('#spela').addEventListener('click', () => startaNivå(1));
  $('#nasta').addEventListener('click', nästa);
  $('#nivaKnapp').addEventListener('click', () => startaNivå(S.niva % 3 + 1));
  $('#bricka').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-kort]');
    if (b) svara(b.dataset.kort);
  });
  $('#ljud').addEventListener('click', () => {
    S.ljud = !S.ljud;
    $('#ljud').textContent = S.ljud ? '🔊' : '🔇';
    $('#ljud').setAttribute('aria-pressed', String(S.ljud));
    if (!S.ljud) { window.__rostStopp && window.__rostStopp(); window.skolappar?.event('sound_off'); }
  });
  /* tangentbord: siffror 1–9 väljer kort, Enter går vidare */
  document.addEventListener('keydown', (e) => {
    if ($('#spel').hidden) return;
    if (e.key === 'Enter') { if (S.klar) nästa(); e.preventDefault(); return; }
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= 9) {
      const u = S.upp[S.i];
      const rot = S.i % u.ruta.length;
      const ord = u.ruta.slice(rot).concat(u.ruta.slice(0, rot));
      if (ord[n - 1]) svara(ord[n - 1]);
      e.preventDefault();
    }
  });
  /* vägledning: pulsa rätt kort efter 9 s stillhet */
  setInterval(() => {
    if (document.hidden || S.klar) return;
    if (S.puls.length) return;
    if (performance.now() - S.last < 9000) return;
    S.puls = [SK.svarFor(S.upp[S.i])];
    ritaBricka();
    window.skolappar?.event('hint');
    S.last = performance.now();
  }, 1000);
}

/* tyst startpunkt för spelkontroll */
window.__sk = { S, startaNivå, visaUppgift, svara, nästa, ritaAllt, UPPGIFTER, svarFor: SK.svarFor, fragaText: SK.fragaText };
document.addEventListener('DOMContentLoaded', init);
})();
