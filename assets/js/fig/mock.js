/* ============================================================
   IN2090 guide · fig/mock.js
   Illustrasjoner til mock.html (løsningsforklaringer i data-mock.js).
   Tegnes der teksten har <div data-fig="id"></div> (core.js IN.tegnFigurer).
   Klassisk script, lastes etter core.js, viz-relation.js og viz-er.js.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  IN.fig = IN.fig || {};

  /* ---------- Del 1: modellering ---------- */

  // 1.1 hvorfor (eli5): rom 1 finnes på flere hytter
  IN.fig["mock-rom-svak"] = {
    tittel: "Tabell Rom: romnummer 1 finnes på to hytter",
    tabeller: [{ navn: "Rom",
      kolonner: [{ navn: "Hyttenavn", pk: true }, { navn: "Romnr", pk: true }, "Senger"],
      rader: [["Fjellbu", 1, 4], ["Fjellbu", 2, 6], ["Myrstua", 1, 2]],
      marks: { celler: { "0,1": "hit", "2,1": "hit" } } }],
    merknad: "«Rom 1» finnes på begge hyttene. Først hyttenavnet sammen med romnummeret peker ut ett bestemt rom."
  };

  // 1.1 hvorfor (teknisk): den ternære LEDER og nøkkelen {Turnr, Hyttenavn}
  IN.fig["mock-leder-ternaer"] = {
    tittel: "ER-bit med den ternære relasjonen LEDER og tabellen Leder den blir til",
    er: {
      entiteter: [
        { id: "TUR", navn: "TUR", pos: [0, 0], attr: [{ navn: "Turnr", nokkel: true, ang: 180 }] },
        { id: "HYTTE", navn: "HYTTE", pos: [2, 0], attr: [{ navn: "Hyttenavn", nokkel: true, ang: 0 }] },
        { id: "MEDLEM", navn: "MEDLEM", pos: [1, 1], attr: [{ navn: "Mnr", nokkel: true, ang: 0 }] }
      ],
      relasjoner: [
        { id: "LEDER", navn: "LEDER", pos: [1, 0],
          ledd: [{ entitet: "TUR", kard: "M", total: false }, { entitet: "HYTTE", kard: "N", total: false },
                 { entitet: "MEDLEM", kard: "1", total: false }], attr: [] }
      ]
    },
    erOpts: { cell: [170, 100] },
    tabeller: [{ navn: "Leder",
      kolonner: [{ navn: "Turnr", pk: true }, { navn: "Hyttenavn", pk: true }, "Mnr"],
      rader: [[1, "Fjellbu", 12], [1, "Myrstua", 15], [2, "Fjellbu", 12]] }],
    merknad: "Tur 1 går fra to hytter med hver sin guide. 1 ved MEDLEM betyr at hvert par (tur, hytte) står én gang, så {Turnr, Hyttenavn} er KN."
  };

  // 1.2 påstand 1: dn alene identifiserer ikke en DUN
  IN.fig["mock-dun-svak"] = {
    tittel: "Eksempel på DUN-er: samme dn under to ulike VOR-er",
    tabeller: [{ navn: "DUN (med vid fra VOR)",
      kolonner: [{ navn: "vid", pk: true }, { navn: "dn", pk: true }, "ra"],
      rader: [[10, 1, "x"], [20, 1, "y"], [10, 2, "z"]],
      marks: { celler: { "0,1": "hit", "1,1": "hit" } } }],
    merknad: "dn = 1 finnes under to VOR-er. Først sammen med vid blir en DUN unik."
  };

  // 1.2 påstand 4: tid hører til paret, ikke til PIX
  IN.fig["mock-tok-tid"] = {
    tittel: "Eksempel på TOK-par: PIX 7 er med i to par og har to tid-verdier",
    tabeller: [{ navn: "TOK-par",
      kolonner: ["vid", "p1", "tid"],
      rader: [[10, 7, 5], [20, 7, 12], [10, 8, 3]],
      marks: { celler: { "0,2": "hit", "1,2": "hit" } } }],
    merknad: "Én tid per par (VOR, PIX). PIX 7 er med i to par og har to tid-verdier. En PIX uten par har ingen."
  };

  // 1.3 etter, STYRER: FN på den totale siden
  IN.fig["mock-styrer-11"] = {
    tittel: "ER-bit STYRER (1:1, ROM total) og to måter å legge fremmednøkkelen på",
    er: {
      entiteter: [
        { id: "KH", navn: "KURSHOLDER", pos: [0, 0], attr: [{ navn: "Ansattnr", nokkel: true, ang: 90 }] },
        { id: "ROM", navn: "ROM", pos: [2, 0], attr: [{ navn: "Romnr", nokkel: true, ang: 90 }] }
      ],
      relasjoner: [
        { id: "STYRER", navn: "STYRER", pos: [1, 0],
          ledd: [{ entitet: "KH", kard: "1", total: false }, { entitet: "ROM", kard: "1", total: true }], attr: [] }
      ]
    },
    erOpts: { cell: [170, 90] },
    tabeller: [
      { navn: "Rom (valgt)",
        kolonner: [{ navn: "Romnr", pk: true }, "Plasser", { navn: "Styrer", fk: "Kursholder" }],
        rader: [[101, 20, 7], [102, 12, 9]] },
      { navn: "Kursholder med FN Rom (ikke valgt)",
        kolonner: [{ navn: "Ansattnr", pk: true }, "Navn", { navn: "Rom", fk: "Rom" }],
        rader: [[7, "Ada", 101], [8, "Bo", null], [9, "Cato", 102]],
        marks: { celler: { "1,2": "hit" } } }
    ],
    merknad: "Hvert rom har en styrer (dobbel strek ved ROM), så Styrer i Rom er aldri NULL. Legger du FN-en i Kursholder, får Bo, som ikke styrer et rom, NULL."
  };

  // 1.3 hvorfor (eli5): M:N trenger egen liste
  IN.fig["mock-pameldt-mn"] = {
    tittel: "Tabellen Påmeldt: én rad per par deltaker og kurs",
    tabeller: [{ navn: "Påmeldt",
      kolonner: [{ navn: "Pnr", pk: true }, { navn: "Kode", pk: true }, "Betalt"],
      rader: [[11, "K1", "ja"], [11, "K2", "nei"], [12, "K1", "ja"]] }],
    merknad: "Deltaker 11 står to ganger, og kurs K1 står to ganger, men hvert par bare én gang. Verken Deltaker eller Kurs har plass til alle disse linjene, så PÅMELDT blir en egen tabell."
  };

  /* ---------- Del 2: SQL ---------- */

  // 2.1 spørring 3: radene etter LEFT JOIN der til er NULL
  IN.fig["mock-21-left"] = {
    tittel: "Utdrag av kunde LEFT JOIN tur: tre rader har NULL i til",
    tabeller: [{ navn: "kunde LEFT JOIN tur (utdrag)",
      kolonner: ["k.navn", "t.tid", "t.til"],
      rader: [["Ada", 1, 2], ["Birk", 3, 3], ["Birk", 9, null], ["Eli", 7, null], ["Frode", null, null]],
      marks: { rader: { 2: "keep", 3: "keep", 4: "keep" } } }],
    merknad: "Fem av de 11 radene. De markerte har NULL i til og blir med: to turer som ikke er levert, og Frode, som ikke har noen tur."
  };

  // 2.1 spørring 4: HAVING, OFFSET og LIMIT på gruppene
  IN.fig["mock-21-offset"] = {
    tittel: "Gruppene etter GROUP BY fra, med det HAVING, OFFSET og LIMIT gjør",
    tabeller: [{ navn: "Etter GROUP BY fra og ORDER BY fra",
      kolonner: ["fra", "count", "hva skjer"],
      rader: [[1, 2, "OFFSET 1 hopper over"], [2, 3, "LIMIT 2 tar"], [3, 2, "LIMIT 2 tar"], [4, 2, "LIMIT 2 er full"], [5, 1, "HAVING fjerner"]],
      marks: { rader: { 0: "drop", 1: "keep", 2: "keep", 3: "drop", 4: "drop" } } }],
    merknad: "HAVING fjerner stasjon 5 først. Så hopper OFFSET over én rad, og LIMIT tar de to neste."
  };

  // 2.3 hvorfor (normal): count(*) mot count(t.tid)
  IN.fig["mock-23-count"] = {
    tittel: "Frode etter LEFT JOIN og etter GROUP BY: count(*) gir 1, count(t.tid) gir 0",
    tabeller: [
      { navn: "Etter LEFT JOIN (utdrag)",
        kolonner: ["k.kid", "k.navn", "t.tid"],
        rader: [[5, "Eli", 7], [6, "Frode", null]],
        marks: { rader: { 1: "hit" } } },
      { navn: "Etter GROUP BY k.kid, k.navn",
        kolonner: ["kid", "navn", "count(*)", "count(t.tid)"],
        rader: [[5, "Eli", 1, 1], [6, "Frode", 1, 0]],
        marks: { celler: { "1,2": "hit" } } }
    ],
    merknad: "Frode har ingen tur, men LEFT JOIN gir likevel én rad med NULL. count(*) teller den raden, count(t.tid) gjør det ikke."
  };

  // 2.6 hvorfor (normal): likhet på toppen i testdatabasen
  IN.fig["mock-26-likhet"] = {
    tittel: "WITH-tabellen per_kunde på testdatabasen: to kunder har 51 minutter",
    tabeller: [{ navn: "per_kunde (testdatabasen)",
      kolonner: ["kid", "totalt"],
      rader: [[1, 51], [2, 37], [3, 9], [4, 18], [7, 51]],
      marks: { rader: { 0: "keep", 4: "keep" } } }],
    merknad: "Kunde 1 og 7 (begge heter Ada) har 51 minutter. <span class=\"mono\">= (SELECT max(totalt) …)</span> gir begge, <span class=\"mono\">LIMIT 1</span> bare én."
  };

  /* ---------- Del 3: FD og normalisering ---------- */

  // 3.2 hvorfor (teknisk): C → D bryter 2NF, sett på en instans
  IN.fig["mock-32-instans"] = {
    tittel: "En instans av R der C = c1 står tre ganger og D må gjentas",
    tabeller: [{ navn: "R (en lovlig instans)",
      kolonner: ["A", "B", "C", "D", "E", "F"],
      rader: [["a1", "b1", "c1", "d1", "e1", "f1"], ["a1", "b1", "c1", "d1", "e1", "f2"],
              ["a1", "b2", "c1", "d1", "e1", "f1"], ["a2", "b1", "c2", "d2", "e2", "f1"]],
      marks: { celler: { "0,3": "hit", "1,3": "hit", "2,3": "hit" } } }],
    merknad: "c1 står i tre rader, og hver gang må d1 skrives på nytt. C er en ekte del av kandidatnøkkelen BCF, og D er ikke nøkkelattributt: det er bruddet på 2NF."
  };

  // 3.3 hvorfor (eli5): S før og etter første deling (A → B)
  IN.fig["mock-33-split"] = {
    tittel: "S før og etter delingen på A → B",
    tabeller: [
      { navn: "S før",
        kolonner: ["A", "B", "C", "D", "E", "F"],
        rader: [["a1", "b1", "c1", "d1", "e1", "f1"], ["a1", "b1", "c1", "d2", "e2", "f2"], ["a2", "b1", "c1", "d1", "e3", "f1"]],
        marks: { celler: { "0,1": "hit", "0,2": "hit", "1,1": "hit", "1,2": "hit" } } },
      { navn: "S₁(A, B, C)",
        kolonner: [{ navn: "A", pk: true }, "B", "C"],
        rader: [["a1", "b1", "c1"], ["a2", "b1", "c1"]],
        marks: { celler: { "0,1": "hit", "0,2": "hit" } } },
      { navn: "S₂(A, D, E, F)",
        kolonner: [{ navn: "A", pk: true }, { navn: "D", pk: true }, "E", "F"],
        rader: [["a1", "d1", "e1", "f1"], ["a1", "d2", "e2", "f2"], ["a2", "d1", "e3", "f1"]] }
    ],
    merknad: "I S står b1 og c1 for a1 to ganger. I S₁ står de bare én gang. A er «lappen» som er med i begge delene, så du kan sette dem sammen igjen."
  };
})();
