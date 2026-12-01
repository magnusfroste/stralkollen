/* data.js – Strålkollen. Partikelstrålning och elektromagnetisk strålning, fysik åk 7–9 (FY.7-9.1.5).
   Verifieras av verify.cjs mot en handskriven fysiktabell (oberoende av appens logik). */
(function () {
  'use strict';

  /* ---------- de tre strålslagen ---------- */
  const STRALNING = {
    alfa:  'Alfastrålning',
    beta:  'Betastrålning',
    gamma: 'Gammastrålning'
  };

  /* ---------- skärmarna (materialen) ---------- */
  const MATERIAL = {
    papper:    'Papper',
    aluminium: 'Aluminium',
    bly:       'Bly'
  };

  /* ---------- vad som stoppar vad (rätt skärm per strålslag) ---------- */
  const STOPPAR = { alfa: 'papper', beta: 'aluminium', gamma: 'bly' };

  /* ---------- källorna i nivå 3 ---------- */
  const KALLOR = {
    rontgen: { namn: 'Röntgen',        mening: 'En röntgenbild tas på sjukhuset.',       jon: true },
    radon:   { namn: 'Radon',          mening: 'Radongas samlas i en källare.',           jon: true },
    gamma:   { namn: 'Gammastrålning', mening: 'Gammastrålning kommer från berggrunden.', jon: true },
    mobil:   { namn: 'Mobiltelefon',   mening: 'En mobiltelefon skickar radiovågor.',     jon: false },
    mikro:   { namn: 'Mikrovågsugn',   mening: 'En mikrovågsugn värmer mat.',             jon: false },
    radio:   { namn: 'Radio',          mening: 'En radio tar emot radiosignaler.',        jon: false }
  };

  const JONI = { j: 'Joniserande strålning', i: 'Icke-joniserande strålning' };

  /* ---------- uppgifterna ---------- */
  const UPPGIFTER = [
    /* Nivå 1 – vad stoppar strålningen? */
    { niva:1, typ:'stoppa', stralning:'alfa',  ruta:['papper','aluminium','bly'] },
    { niva:1, typ:'stoppa', stralning:'beta',  ruta:['papper','aluminium','bly'] },
    { niva:1, typ:'stoppa', stralning:'gamma', ruta:['papper','aluminium','bly'] },
    { niva:1, typ:'stoppa', stralning:'beta',  ruta:['papper','aluminium','bly'] },
    { niva:1, typ:'stoppa', stralning:'gamma', ruta:['papper','aluminium','bly'] },

    /* Nivå 2 – vilken strålning stoppas av materialet? */
    { niva:2, typ:'vilken', material:'papper',    ruta:['alfa','beta','gamma'] },
    { niva:2, typ:'vilken', material:'aluminium', ruta:['alfa','beta','gamma'] },
    { niva:2, typ:'vilken', material:'bly',       ruta:['alfa','beta','gamma'] },
    { niva:2, typ:'vilken', material:'aluminium', ruta:['alfa','beta','gamma'] },
    { niva:2, typ:'vilken', material:'bly',       ruta:['alfa','beta','gamma'] },

    /* Nivå 3 – joniserande eller inte? */
    { niva:3, typ:'joni', kalla:'rontgen', ruta:['j','i'] },
    { niva:3, typ:'joni', kalla:'mobil',   ruta:['j','i'] },
    { niva:3, typ:'joni', kalla:'radon',   ruta:['j','i'] },
    { niva:3, typ:'joni', kalla:'mikro',   ruta:['j','i'] },
    { niva:3, typ:'joni', kalla:'gamma',   ruta:['j','i'] }
  ];

  /* ---------- rätt svar per uppgift ---------- */
  function svarFor(u) {
    if (u.typ === 'stoppa') return STOPPAR[u.stralning];
    if (u.typ === 'vilken') {
      return Object.keys(STOPPAR).find((k) => STOPPAR[k] === u.material);
    }
    return KALLOR[u.kalla].jon ? 'j' : 'i';
  }

  /* ---------- frågan som skrivs och läses upp ---------- */
  function fragaText(u) {
    if (u.typ === 'stoppa') return 'Vad stoppar ' + STRALNING[u.stralning].toLowerCase() + '?';
    if (u.typ === 'vilken') return 'Vilken strålning stoppas av ' + MATERIAL[u.material].toLowerCase() + '?';
    return KALLOR[u.kalla].mening + ' Är det joniserande strålning?';
  }

  /* ---------- förklaringen efter ett rätt svar ---------- */
  function forklaringText(u) {
    if (u.typ === 'stoppa') {
      if (u.stralning === 'alfa') return 'Rätt! Alfastrålning stoppas av ett papper. Den består av tunga partiklar och tar stopp redan efter några centimeter luft.';
      if (u.stralning === 'beta') return 'Rätt! Betastrålning stoppas av en aluminiumplåt. Den består av lätta elektroner och går genom papper men inte genom metall.';
      return 'Rätt! Gammastrålning stoppas av bly. Den är elektromagnetisk strålning med hög energi och behöver en tjock skärm av bly eller betong.';
    }
    if (u.typ === 'vilken') {
      if (u.material === 'papper') return 'Rätt! Papper stoppar alfastrålning. Betastrålning och gammastrålning går rakt igenom ett papper.';
      if (u.material === 'aluminium') return 'Rätt! En aluminiumplåt stoppar betastrålning. Gammastrålning går igenom även aluminium.';
      return 'Rätt! Bly stoppar gammastrålning. Det är därför bly används som skydd vid röntgen.';
    }
    const k = KALLOR[u.kalla];
    if (k.jon) return 'Rätt! ' + k.namn + ' är joniserande strålning. Den har så hög energi att den kan slå loss elektroner från atomer och skada celler. Man skyddar sig med skärm, avstånd och kort tid.';
    return 'Rätt! ' + k.namn + ' är inte joniserande. Energin är för låg för att slå loss elektroner – den kan värma men inte skada arvsmassan.';
  }

  /* ---------- ledtrådarna vid fel svar ---------- */
  function fel1Text(u) {
    if (u.typ === 'joni') return 'Nästan. Joniserande strålning har så hög energi att den kan slå loss elektroner från atomer. Fråga dig om strålningen kan skada celler.';
    return 'Nästan. Tänk på hur långt strålningen når: alfastrålning stoppas tidigt, betastrålning av metall och gammastrålning behöver bly.';
  }
  function fel2Text() {
    return 'Titta på det kort som pulserar – det är rätt svar.';
  }

  /* ---------- etiketten på ett svarskort ---------- */
  function kortNamn(key) {
    if (STRALNING[key]) return STRALNING[key];
    if (MATERIAL[key]) return MATERIAL[key];
    return JONI[key];
  }

  const FRASER = {
    start: 'Strålkollen. Tre slags strålning ska stoppas: alfastrålning, betastrålning och gammastrålning. Tryck på rätt skärm, och lär dig sedan skilja på joniserande och icke-joniserande strålning. Rätt svar ger en stjärna, och fel kostar inget – prova igen.',
    niva: ['Nivå 1. Vilken skärm stoppar strålningen?',
           'Nivå 2. Vilken strålning stoppas av materialet?',
           'Nivå 3. Är strålningen joniserande eller inte?'],
    fraga: ['Tryck på den skärm som stoppar strålningen.',
            'Tryck på den strålning som stoppas av materialet.',
            'Tryck på om strålningen är joniserande eller inte.'],
    klarniva: 'Nivån är klar!',
    klar: 'Alla nivåer klara!'
  };

  /* ---------- varje mening appen kan säga, i den ordning generate.py läser dem ---------- */
  function allaMeningar() {
    const ut = [FRASER.start];
    FRASER.niva.forEach((s) => ut.push(s));
    FRASER.fraga.forEach((s) => ut.push(s));
    ut.push(FRASER.klarniva, FRASER.klar);
    UPPGIFTER.forEach((u) => {
      ut.push(fragaText(u));
      ut.push(forklaringText(u));
      ut.push(fel1Text(u));
    });
    ut.push(fel2Text());
    return ut;
  }

  window.SK = {
    STRALNING, MATERIAL, STOPPAR, KALLOR, JONI, UPPGIFTER, FRASER,
    svarFor, fragaText, forklaringText, fel1Text, fel2Text, kortNamn, allaMeningar
  };
})();
