# Strålkollen — koncept

**Mål (en sak):** förstå de tre strålslagen och vad som skyddar mot dem – och skilja på
joniserande och icke-joniserande strålning.

**Målgrupp:** fysik åk 7–9 (katalogens ålder 7–9). Vuxnare ton, ingen Kotten i spelbilden.

**Kärnmekanik (touch först):** ett tryck per svar. Scenen visar ämnet (strålslaget, materialet
eller källan) och under den ligger två–tre svarskort. Tryck på rätt kort → grönt, förklaring och
stjärna (om det var första försöket). Fel kostar ingen stjärna: efter ett fel förklarar appen, och
efter två fel pulserar rätt kort. Ingen dragning, ingen "Kolla"-knapp.

**En 5-minuterssession:** 15 uppgifter i tre nivåer, 5 per nivå, en stjärna per uppgift på första
försöket.

- Nivå 1: vilken skärm stoppar strålningen? (alfa → papper, beta → aluminium, gamma → bly)
- Nivå 2: vilken strålning stoppas av materialet? (omvänd fråga)
- Nivå 3: är strålningen joniserande eller inte? (röntgen, radon, gammastrålning = ja;
  mobil, mikrovågsugn, radio = nej)

**Belöning barnet kan berätta om:** stjärnor per nivå och "Alla nivåer klara! 14 stjärnor av 15",
plus förklaringarna som säger varför (tunga partiklar stoppas tidigt, gammastrålning behöver bly).

**Vad barnet lär:** strålslagens räckvidd och skärmar (alfa = papper, beta = aluminium,
gamma = bly/betong), och skillnaden mellan joniserande strålning (kan slå loss elektroner och skada
celler) och icke-joniserande (för låg energi). Det är "partikelstrålning och elektromagnetisk
strålning, deras användningsområden och risker".

**Lgr22:** FY.7-9.1.5 ("Partikelstrålning och elektromagnetisk strålning, deras användningsområden
och risker."), citerat ordagrant ur `get_curriculum`.

**Varför på iPad:** allt ritas i kod (SVG), allt ryms utan att rulla, tryckytorna är stora
(kort ≥ 104×110 px), och frågan skrivs OCH läses upp med färdiga mp3-filer (sv-SE-Sofie) så att
appen fungerar med ljudet avstängt.

## Testplan (mätbara krav)

1. Spelbart med bara fingrar, riktiga touch-händelser (`Input.dispatchTouchEvent`).
2. Allt ryms på skärmen: `scrollHeight-innerHeight = 0` och `scrollWidth-innerWidth = 0` i
   1024×768, 768×1024, 390×844 och 1440×900 – mätt efter att startskärmen stängts.
3. Ingen talsyntes någonstans (`grep -c speechSynthesis` = 0), varje mening har en mp3-fil.
4. Direkt återkoppling och nytt försök utan straff; felval kostar ingen stjärna, efter två fel
   pulserar rätt kort.
5. Ingen inloggning, ingen reklam, inga länkar ut, ingen spårning; kodsnutten
   `skolappar.org/kotten.js` med och rapporterar `round_start`, `round_done`, `level`, `hint`,
   `sound_off`.
6. Korrekt faktа: varje uppgift kontrolleras mot en handskriven fysiktabell i `verify.cjs`
   (oberoende av appens logik), lösningen bland korten är entydig, och frågan avslöjar inte svaret.
7. Kortbild 1200×900 (4:3) från ett spelmoment, inget pålagt.

## Validering (go/no-go)

- (a) Skulle ett barn frivilligt spela 5 minuter? Ja – ett tryck per svar, omedelbar återkoppling,
  korta nivåer, tydlig belöning. Syskonappar (Grundämnesjakten, Cellkollen) har samma loop.
- (b) Träffar det ett verkligt kunskapskrav? Ja – FY.7-9.1.5, ett av de mest förhörda momenten i
  fysik åk 7–9 och inte täckt av någon tidigare app (Ljuslabbet = 1.6, Ljudlabbet = 1.7,
  Ohm-labbet = 1.8, Energikedjan = 1.4, Bromsbanan = 1.9).
- (c) Teknisk risk: låg. Ren HTML/CSS/JS utan fysikmotor; svarslogiken är en tabelluppslagning, och
  alla uppgifter verifieras headless i `verify.cjs`.

**Beslut: GO.**

## Testresultat (denna körning)

- `node verify.cjs`: 15 uppgifter, 3 strålslag, 6 källor, 34 meningar, 14 frågor, **0 fel**.
- 0 px scroll (båda axlarna) i 1024×768 / 768×1024 / 390×844 / 1440×900.
- Alla tre nivåer spelade med **äkta touch** (`Input.dispatchTouchEvent`): nivå 1 5/5,
  nivå 2 5/5, nivå 3 med avsiktliga fel (fel 1 → förklaring, fel 2 → pulserande rätt kort) → rätt
  svar gav ingen stjärna → "Alla nivåer klara! 14 stjärnor av 15". 15 mp3-anrop live.
- Minsta tryckyta ≥ 44 px, inga element under 44 px.
