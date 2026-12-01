#!/usr/bin/env node
/* verify.cjs – kontrollerar Strålkollens data, strålslagens skärmar och röstdäckning.
   Kör: node verify.cjs  */
const fs = require('fs');
const path = require('path');

global.window = {};
require('./public/data.js');
const SK = global.window.SK;
const app = fs.readFileSync(path.join(__dirname, 'public', 'app.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, 'public', 'index.html'), 'utf8');
const stemmer = JSON.parse(fs.readFileSync(path.join(__dirname, 'stemmer.json'), 'utf8'));

const fel = [];
const ok = (v, m) => { if (!v) fel.push(m); };

/* ---------- 1. OBEROENDE fysiktabell (handskriven, inte ur appen) ----------
   Alfa = tunga partiklar (stoppas av papper), beta = lätta elektroner (stoppas av
   aluminium), gamma = elektromagnetisk strålning med hög energi (stoppas av bly).
   Joniserande: röntgen, radon, gammastrålning. Inte joniserande: mobil, mikro, radio. */
const FACIT = {
  stoppar: { alfa: 'papper', beta: 'aluminium', gamma: 'bly' },
  material: { papper: 'alfa', aluminium: 'beta', bly: 'gamma' },
  jon: { rontgen: true, radon: true, gamma: true, mobil: false, mikro: false, radio: false }
};

ok(JSON.stringify(SK.STOPPAR) === JSON.stringify(FACIT.stoppar),
  `STOPPAR stämmer inte med facit: ${JSON.stringify(SK.STOPPAR)}`);
/* bijektion: varje strålslag har exakt en skärm och tvärtom */
const vagor = Object.values(SK.STOPPAR);
ok(new Set(vagor).size === vagor.length, 'två strålslag pekar på samma skärm');
ok(new Set(Object.keys(SK.STOPPAR)).size === 3, 'det ska vara tre strålslag');

/* ---------- 2. varje uppgift: rätt svar enligt facit, entydigt bland korten ---------- */
[1, 2, 3].forEach((n) => {
  const antal = SK.UPPGIFTER.filter((u) => u.niva === n).length;
  ok(antal >= 4, `nivå ${n} har bara ${antal} uppgifter`);
});

SK.UPPGIFTER.forEach((u, idx) => {
  ok(u.niva >= 1 && u.niva <= 3, `uppgift ${idx}: nivå utanför 1–3`);
  const svar = SK.svarFor(u);
  ok(svar, `uppgift ${idx}: svarFor gav inget svar`);
  ok(u.ruta.includes(svar), `uppgift ${idx}: rätt svar ${svar} finns inte bland korten`);
  ok(new Set(u.ruta).size === u.ruta.length, `uppgift ${idx}: dubbelt kort i rutan`);
  ok(u.ruta.filter((k) => k === svar).length === 1, `uppgift ${idx}: rätt svar är inte entydigt`);

  if (u.typ === 'stoppa') {
    ok(FACIT.stoppar[u.stralning] === svar, `uppgift ${idx}: ${u.stralning} stoppas fel`);
    ok(u.ruta.length === 3, `uppgift ${idx}: nivå 1 ska ha tre skärmkort`);
  } else if (u.typ === 'vilken') {
    ok(FACIT.material[u.material] === svar, `uppgift ${idx}: ${u.material} ger fel strålslag`);
    ok(u.ruta.length === 3, `uppgift ${idx}: nivå 2 ska ha tre strålkort`);
  } else {
    ok(u.typ === 'joni', `uppgift ${idx}: okänd typ ${u.typ}`);
    ok((FACIT.jon[u.kalla] ? 'j' : 'i') === svar, `uppgift ${idx}: ${u.kalla} har fel jonisvar`);
    ok(u.ruta.length === 2, `uppgift ${idx}: nivå 3 ska ha två kort`);
  }

  /* frågan får inte skriva ut rätt svar som etikett */
  const fraga = SK.fragaText(u);
  ok(!fraga.includes(SK.kortNamn(svar)) || u.typ === 'joni',
    `uppgift ${idx}: frågan avslöjar rätt svar`);
});

/* varje källa och skärm som används finns i tabellen */
SK.UPPGIFTER.forEach((u) => {
  if (u.typ === 'stoppa') ok(SK.STRALNING[u.stralning], `okänt strålslag ${u.stralning}`);
  if (u.typ === 'vilken') ok(SK.MATERIAL[u.material], `okänt material ${u.material}`);
  if (u.typ === 'joni') ok(SK.KALLOR[u.kalla], `okänd källa ${u.kalla}`);
});
/* nivå 3 ska blanda båda svaren */
const jonisvar = new Set(SK.UPPGIFTER.filter((u) => u.typ === 'joni').map((u) => SK.svarFor(u)));
ok(jonisvar.has('j') && jonisvar.has('i'), 'nivå 3 saknar något av svaren joniserande / inte');

/* ---------- 3. rösttäckning ---------- */
const behov = [...new Set(SK.allaMeningar())];
behov.forEach((s) => ok(typeof s === 'string' && s.length > 0, 'tom mening i meningslistan'));
stemmer.forEach((s) => ok(behov.includes(s), `stemmer.json har en mening appen inte säger: ${s.slice(0, 40)}`));
behov.forEach((s) => ok(stemmer.includes(s), `meningen saknas i stemmer.json: ${s.slice(0, 40)}`));
ok(stemmer.length === behov.length, `stemmer.json har ${stemmer.length} rader, väntat ${behov.length}`);
const fragor = stemmer.filter((s) => s.endsWith('?')).length;
ok(fragor >= 5, `för få frågor i röstlistan: ${fragor}`);

const lines = fs.readFileSync(path.join(__dirname, 'public', 'ljud', 'lines.js'), 'utf8');
const map = JSON.parse(lines.replace(/^window\.__ROST\s*=\s*/, '').replace(/;\s*$/, ''));
stemmer.forEach((s) => ok(!!map[s], `mening saknar mp3-fil: ${s.slice(0, 40)}`));
ok(Object.keys(map).length === stemmer.length, `lines.js har ${Object.keys(map).length} nycklar, stemmer.json ${stemmer.length}`);

/* ---------- 4. ingen talsyntes, kodsnutten med, svenska ---------- */
['app.js', 'data.js', 'index.html', path.join('ljud', 'rosten.js')].forEach((f) => {
  const p = path.join(__dirname, 'public', f);
  ok(!/speechSynthesis/.test(fs.readFileSync(p, 'utf8')), `${f} innehåller speechSynthesis`);
});
ok(html.includes('skolappar.org/kotten.js'), 'kodsnutten kotten.js saknas');
ok(/lang="sv"/.test(html), 'html lang="sv" saknas');
ok(fs.existsSync(path.join(__dirname, 'public', 'favicon.svg')), 'favicon.svg saknas');
ok(fs.existsSync(path.join(__dirname, 'public', 'site.webmanifest')), 'site.webmanifest saknas');
ok(fs.existsSync(path.join(__dirname, 'public', 'kort.png')), 'kort.png (kortbilden) saknas');

/* ---------- 5. app.js ritar varje ämne och gör korten tryckbara ---------- */
['alfa', 'beta', 'gamma', 'papper', 'aluminium', 'bly',
 'k_rontgen', 'k_radon', 'k_gamma', 'k_mobil', 'k_mikro', 'k_radio'].forEach((k) => {
  ok(new RegExp(k + '\\s*:').test(app), `app.js saknar en ritning för ${k}`);
});
ok(/function ritaScen/.test(app) && /function ritaBricka/.test(app), 'app.js saknar scenen eller korten');
ok(/data-kort/.test(app), 'app.js gör inte korten tryckbara');
ok(/__rost/.test(app) && !/speechSynthesis/.test(app), 'app.js ska tala med __rost och aldrig talsyntes');

console.log(`${SK.UPPGIFTER.length} uppgifter, ${Object.keys(SK.STRALNING).length} strålslag, ${Object.keys(SK.KALLOR).length} källor, ${stemmer.length} meningar, ${fragor} frågor`);
if (fel.length) {
  console.log(fel.map((f) => '  FEL ' + f).join('\n'));
  console.log(`\n${fel.length} fel`);
  process.exit(1);
}
console.log('0 fel');
