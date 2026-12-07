/* ============================================================
   IN2090 guide · fig/crash.js
   Illustrasjoner til crash.html. Tegnes der teksten har <div data-fig="id"></div> (core.js IN.tegnFigurer).
   Klassisk script, lastes etter core.js og viz-er.js.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  IN.fig = IN.fig || {};

  IN.fig["crash-overforing"] = {
    tittel: "ER-diagram: én entitet KONTO med to relasjoner, FRA og TIL, til OVERFØRING",
    er: {
      entiteter: [
        { id: "KONTO", navn: "KONTO", pos: [0, 0.5], attr: [ { navn: "Kontonr", nokkel: true, ang: -90 } ] },
        { id: "OVERFORING", navn: "OVERFØRING", pos: [2, 0.5], attr: [ { navn: "Ref", nokkel: true, ang: -90 }, { navn: "Beløp", ang: 90 } ] }
      ],
      relasjoner: [
        { id: "FRA", navn: "FRA", pos: [1, 0],
          ledd: [ { entitet: "KONTO", kard: "1", total: false }, { entitet: "OVERFORING", kard: "N", total: true } ], attr: [] },
        { id: "TIL", navn: "TIL", pos: [1, 1],
          ledd: [ { entitet: "KONTO", kard: "1", total: false }, { entitet: "OVERFORING", kard: "N", total: true } ], attr: [] }
      ]
    },
    erOpts: { cell: [165, 110] },
    merknad: "KONTO tegnes én gang. Rollene «fra» og «til» er de to rombene, ikke to entiteter. 1 ved KONTO: hver overføring har nøyaktig én fra-konto og én til-konto (dobbel strek ved OVERFØRING). I løsningsforslaget til H2023 er transaksjonen i tillegg svak, med FRA og TIL som identifiserende relasjoner."
  };

  /* ---------- 1a · Tegne ER-diagram ---------- */
  IN.fig["crash-1a-bok-forlag"] = {
    tittel: "ER-diagram: BOK med N, relasjonen UTGITT_AV, FORLAG med 1",
    er: {
      entiteter: [
        { id: "BOK", navn: "BOK", pos: [0, 0], attr: [ { navn: "Isbn", nokkel: true, ang: 270 } ] },
        { id: "FORLAG", navn: "FORLAG", pos: [2, 0], attr: [ { navn: "Navn", nokkel: true, ang: 270 } ] }
      ],
      relasjoner: [
        { id: "UTGITT", navn: "UTGITT_AV", pos: [1, 0],
          ledd: [ { entitet: "BOK", kard: "N", total: false }, { entitet: "FORLAG", kard: "1", total: false } ], attr: [] }
      ]
    },
    erOpts: { cell: [135, 80] },
    merknad: "1 står ved FORLAG og svarer på «hvor mange forlag kan én bok ha?»: høyst ett. N ved BOK: ett forlag kan ha mange bøker. Strekene er enkle, så ingen må være med."
  };

  IN.fig["crash-1a-ansatt-avdeling"] = {
    tittel: "ER-diagram: ANSATT med dobbel strek til JOBBER_I, 1 ved AVDELING",
    er: {
      entiteter: [
        { id: "ANSATT", navn: "ANSATT", pos: [0, 0], attr: [ { navn: "Anr", nokkel: true, ang: 270 } ] },
        { id: "AVDELING", navn: "AVDELING", pos: [2, 0], attr: [ { navn: "Avdnr", nokkel: true, ang: 270 } ] }
      ],
      relasjoner: [
        { id: "JOBBER", navn: "JOBBER_I", pos: [1, 0],
          ledd: [ { entitet: "ANSATT", kard: "N", total: true }, { entitet: "AVDELING", kard: "1", total: false } ], attr: [] }
      ]
    },
    erOpts: { cell: [135, 80] },
    merknad: "«Høyst én» er 1 ved AVDELING. «Minst én» er den doble streken fra ANSATT. Til sammen blir det «nøyaktig én»."
  };

  /* ---------- 1b · Svake entiteter og ternære ---------- */
  IN.fig["crash-1b-rom-bygg"] = {
    tittel: "ER-diagram: svak entitet ROM med svak nøkkel Romnr, identifiserende relasjon I til BYGG",
    er: {
      entiteter: [
        { id: "BYGG", navn: "BYGG", pos: [0, 0], attr: [ { navn: "Bnr", nokkel: true, ang: 270 } ] },
        { id: "ROM", navn: "ROM", svak: true, pos: [2, 0], attr: [ { navn: "Romnr", delvisNokkel: true, ang: 270 } ] }
      ],
      relasjoner: [
        { id: "I", navn: "I", identifiserende: true, pos: [1, 0],
          ledd: [ { entitet: "BYGG", kard: "1", total: false }, { entitet: "ROM", kard: "N", total: true } ], attr: [] }
      ]
    },
    erOpts: { cell: [130, 80] },
    merknad: "ROM er et dobbelt rektangel og I en dobbel rombe. Romnr har stiplet understrek, fordi 101 bare er unikt innenfor ett bygg. 1 ved BYGG og dobbel strek fra ROM."
  };

  IN.fig["crash-1b-underviser"] = {
    tittel: "ER-diagram: ternær relasjon UNDERVISER mellom LÆRER (1), FAG (N) og KLASSE (M)",
    er: {
      entiteter: [
        { id: "LAERER", navn: "LÆRER", pos: [0, 0], attr: [ { navn: "Lnr", nokkel: true, ang: 270 } ] },
        { id: "FAG", navn: "FAG", pos: [2, 0], attr: [ { navn: "Kode", nokkel: true, ang: 270 } ] },
        { id: "KLASSE", navn: "KLASSE", pos: [1, 1], attr: [ { navn: "Navn", nokkel: true, ang: 0 } ] }
      ],
      relasjoner: [
        { id: "UND", navn: "UNDERVISER", pos: [1, 0],
          ledd: [ { entitet: "LAERER", kard: "1", total: false }, { entitet: "FAG", kard: "N", total: false }, { entitet: "KLASSE", kard: "M", total: false } ], attr: [] }
      ]
    },
    erOpts: { cell: [140, 100] },
    merknad: "Én rombe, tre streker. Les 1 ved LÆRER med FAG og KLASSE holdt faste: ett bestemt fag i én bestemt klasse har høyst én lærer. En lærer kan godt ha mange fag."
  };

  IN.fig["crash-1b-tre-binaere"] = {
    tittel: "Tabeller: tre tripler i en ternær relasjon, og fire tripler gjenskapt fra parene",
    tabeller: [
      { navn: "Det som skjedde (ternær)", kolonner: ["lærer", "fag", "klasse"],
        rader: [["Ida", "Matte", "1A"], ["Ida", "Norsk", "1B"], ["Ola", "Matte", "1B"]] },
      { navn: "Gjenskapt fra de tre par-tabellene", kolonner: ["lærer", "fag", "klasse"],
        rader: [["Ida", "Matte", "1A"], ["Ida", "Matte", "1B"], ["Ida", "Norsk", "1B"], ["Ola", "Matte", "1B"]],
        marks: { rader: { 1: "new" } } }
    ],
    merknad: "Parene (Ida, Matte), (Matte, 1B) og (Ida, 1B) finnes alle, så tripelen (Ida, Matte, 1B) ser ekte ut. Men Ida har aldri hatt matte i 1B. Bare den ternære relasjonen husker det."
  };

  /* ---------- 1c · Lese ER-diagram ---------- */
  IN.fig["crash-1c-a-r-b"] = {
    tittel: "ER-diagram: A med N, relasjonen R, B med 1, enkle streker",
    er: {
      entiteter: [
        { id: "A", navn: "A", pos: [0, 0], attr: [] },
        { id: "B", navn: "B", pos: [2, 0], attr: [] }
      ],
      relasjoner: [
        { id: "R", navn: "R", pos: [1, 0],
          ledd: [ { entitet: "A", kard: "N", total: false }, { entitet: "B", kard: "1", total: false } ], attr: [] }
      ]
    },
    erOpts: { cell: [130, 70] },
    merknad: "Tallet ved B (1) sier hvor mange B én A kan ha: høyst én. Streken fra A er enkel, så en A kan også stå helt utenfor R."
  };

  /* ---------- 2a · Realisering ---------- */
  IN.fig["crash-2a-fn-n-siden"] = {
    tittel: "Tabeller: FN i Avdeling gir to verdier i én celle, FN i Ansatt gir én verdi per rad",
    tabeller: [
      { navn: "Feil: FN i Avdeling", kolonner: [{ navn: "avdnr", pk: true }, "navn", "ansatt"],
        rader: [[1, "Salg", "11, 12"], [2, "IT", "13"]], marks: { celler: { "0,2": "hit" } } },
      { navn: "Avdeling", kolonner: [{ navn: "avdnr", pk: true }, "navn"],
        rader: [[1, "Salg"], [2, "IT"]] },
      { navn: "Ansatt", kolonner: [{ navn: "anr", pk: true }, "navn", { navn: "avdnr", fk: "Avdeling" }],
        rader: [[11, "Ida", 1], [12, "Ola", 1], [13, "Sam", 2]] }
    ],
    merknad: "Salg har to ansatte, men én rad i Avdeling har bare plass til én verdi. På N-siden (Ansatt) peker hver rad på nøyaktig én avdeling."
  };

  IN.fig["crash-2a-telefon"] = {
    tittel: "Tabeller: Person og Telefon, der pnr 1 har to telefonnumre",
    tabeller: [
      { navn: "Person", kolonner: [{ navn: "pnr", pk: true }, "navn"], rader: [[1, "Ida"], [2, "Sam"]] },
      { navn: "Telefon", kolonner: [{ navn: "pnr", pk: true, fk: "Person" }, { navn: "telefon", pk: true }],
        rader: [[1, "111"], [1, "222"], [2, "333"]], marks: { rader: { 0: "hit", 1: "hit" } } }
    ],
    merknad: "Ida (pnr 1) har to numre, så pnr alene er ikke unik i Telefon. Først {pnr, telefon} sammen er det."
  };

  IN.fig["crash-2a-rom-pn"] = {
    tittel: "Tabell: Rom med romnr 101 i to forskjellige bygg",
    tabeller: [
      { navn: "Rom", kolonner: [{ navn: "bnr", pk: true, fk: "Bygg" }, { navn: "romnr", pk: true }, "etasje"],
        rader: [["B1", 101, 1], ["B1", 102, 1], ["B2", 101, 1]], marks: { celler: { "0,1": "hit", "2,1": "hit" } } }
    ],
    merknad: "Romnr 101 finnes både i B1 og B2. Sammen med bnr blir det unikt, og bnr er samtidig FN-en som realiserer den identifiserende relasjonen."
  };

  IN.fig["crash-2a-1-1-null"] = {
    tittel: "Tabeller: 1-1 LEDER. FN i Ansatt gir mange NULL, FN i Avdeling gir ingen",
    tabeller: [
      { navn: "Dårlig: FN i Ansatt", kolonner: [{ navn: "anr", pk: true }, "navn", { navn: "leder_av", fk: "Avdeling" }],
        rader: [[11, "Ida", 1], [12, "Ola", null], [13, "Sam", null], [14, "Kim", 2]] },
      { navn: "Bedre: FN i Avdeling", kolonner: [{ navn: "avdnr", pk: true }, "navn", { navn: "leder", fk: "Ansatt" }],
        rader: [[1, "Salg", 11], [2, "IT", 14]] }
    ],
    merknad: "Hver avdeling har en leder (total deltakelse), men de fleste ansatte leder ingenting (partiell). Legger du FN-en på den totale siden, blir den aldri NULL."
  };

  /* ---------- 2b · Relasjonsalgebra ---------- */
  IN.fig["crash-2b-mengde"] = {
    tittel: "Tabeller: Kunde med to Oslo-rader, og π_by(σ_by='Oslo'(Kunde)) med én rad",
    tabeller: [
      { navn: "Kunde", kolonner: [{ navn: "knr", pk: true }, "navn", "by"],
        rader: [[1, "Ida", "Oslo"], [2, "Sam", "Oslo"], [3, "Kim", "Bergen"]], marks: { rader: { 0: "keep", 1: "keep", 2: "drop" } } },
      { navn: "π<sub>by</sub>(σ<sub>by='Oslo'</sub>(Kunde))", kolonner: ["by"], rader: [["Oslo"]] }
    ],
    merknad: "σ beholder de to Oslo-radene. π tar bare kolonnen by, og to like verdier blir én, fordi en relasjon i RA er en mengde."
  };

  /* ---------- 3a · Radantall ---------- */
  IN.fig["crash-3a-except-all"] = {
    tittel: "Tabeller: R med 1, 1, 2, S med 1, og R EXCEPT ALL S med 1 og 2",
    tabeller: [
      { navn: "R", kolonner: ["x"], rader: [[1], [1], [2]], marks: { rader: { 0: "drop" } } },
      { navn: "S", kolonner: ["x"], rader: [[1]] },
      { navn: "R EXCEPT ALL S", kolonner: ["x"], rader: [[1], [2]] }
    ],
    merknad: "Den ene 1-eren i S stryker én 1-er i R, ikke begge. Med vanlig EXCEPT ville alle 1-erne forsvunnet, og bare 2 vært igjen."
  };

  IN.fig["crash-3a-natural-null"] = {
    tittel: "Tabeller: t med fire rader, én med NULL, og t1 NATURAL JOIN t2 med tre rader",
    tabeller: [
      { navn: "t", kolonner: ["a", "b"], rader: [[1, "x"], [2, "y"], [3, null], [4, "z"]], marks: { rader: { 2: "drop" } } },
      { navn: "t AS t1 NATURAL JOIN t AS t2", kolonner: ["a", "b"], rader: [[1, "x"], [2, "y"], [4, "z"]] }
    ],
    merknad: "Hver rad møter seg selv, men raden med NULL i b matcher ikke, fordi NULL = NULL gir NULL. Svaret får 3 rader."
  };

  /* ---------- 3b · Enkle spørringer ---------- */
  IN.fig["crash-3b-natural-navn"] = {
    tittel: "Tabeller: band og person med kolonnen navn i begge, og en tom NATURAL JOIN",
    tabeller: [
      { navn: "band", kolonner: [{ navn: "bid", pk: true }, "navn"], rader: [[1, "Fjord"], [2, "Tind"]] },
      { navn: "person", kolonner: [{ navn: "pid", pk: true }, "navn", { navn: "bid", fk: "band" }], rader: [[7, "Ida", 1], [8, "Sam", 2]] },
      { navn: "band NATURAL JOIN person", kolonner: ["bid", "navn", "pid"], rader: [], tom: "(ingen rader)" }
    ],
    merknad: "NATURAL JOIN krever lik bid <i>og</i> lik navn. Ingen person heter det samme som bandet sitt, så svaret blir tomt."
  };

  IN.fig["crash-3b-and-or"] = {
    tittel: "Tabeller: samme fire rader filtrert uten og med parentes rundt OR",
    tabeller: [
      { navn: "WHERE a = 1 AND b = 2 OR b = 3", kolonner: ["a", "b"], rader: [[1, 2], [1, 3], [2, 3], [2, 2]],
        marks: { rader: { 0: "keep", 1: "keep", 2: "keep", 3: "drop" } } },
      { navn: "WHERE a = 1 AND (b = 2 OR b = 3)", kolonner: ["a", "b"], rader: [[1, 2], [1, 3], [2, 3], [2, 2]],
        marks: { rader: { 0: "keep", 1: "keep", 2: "drop", 3: "drop" } } }
    ],
    merknad: "Uten parentes slipper raden (2, 3) med, fordi b = 3 alene er nok. Med parentes må a = 1 alltid gjelde."
  };

  /* ---------- 3c · Aggregering ---------- */
  IN.fig["crash-3c-count-null"] = {
    tittel: "Tabeller: band LEFT JOIN sang med en NULL-rad, og count(*) mot count(s.sid) per band",
    tabeller: [
      { navn: "band LEFT JOIN sang", kolonner: ["b.bid", "b.navn", "s.sid"], rader: [[1, "Fjord", 10], [1, "Fjord", 11], [2, "Tind", null]] },
      { navn: "GROUP BY b.bid", kolonner: ["b.bid", "count(*)", "count(s.sid)"], rader: [[1, 2, 2], [2, 1, 0]],
        marks: { celler: { "1,1": "hit", "1,2": "hit" } } }
    ],
    merknad: "Tind har ingen sanger, men får likevel én rad med NULL fra LEFT JOIN. count(*) teller den raden (1), count(s.sid) hopper over NULL (0)."
  };

  IN.fig["crash-3c-where-etter-left"] = {
    tittel: "Tabell: bok LEFT JOIN lån der WHERE l.dager > 10 fjerner tre av fire rader",
    tabeller: [
      { navn: "bok LEFT JOIN lån … WHERE l.dager &gt; 10", kolonner: ["b.tittel", "l.lnr", "l.dager"],
        rader: [["Rød", 1, 14], ["Rød", 2, 5], ["Blå", null, null], ["Grønn", 3, 3]],
        marks: { rader: { 0: "keep", 1: "drop", 2: "drop", 3: "drop" } } }
    ],
    merknad: "Blå (ingen lån) og Grønn (bare korte lån) skulle fått 0, men forsvinner: NULL &gt; 10 og 3 &gt; 10 er ikke sanne. Igjen står bare Rød."
  };

  /* ---------- 3d · Uten og mengdeoperasjoner ---------- */
  IN.fig["crash-3d-not-in-null"] = {
    tittel: "Tabeller: t med 1 og 2, s med 1 og NULL. NOT IN gir ingen rader, NOT EXISTS gir 2",
    tabeller: [
      { navn: "t", kolonner: ["x"], rader: [[1], [2]] },
      { navn: "s", kolonner: ["y"], rader: [[1], [null]] },
      { navn: "x NOT IN (SELECT y FROM s)", kolonner: ["x"], rader: [], tom: "(ingen rader)" },
      { navn: "NOT EXISTS (… WHERE s.y = t.x)", kolonner: ["x"], rader: [[2]] }
    ],
    merknad: "For x = 2 er 2 != 1 sann, men 2 != NULL er NULL, så NOT IN blir aldri sann. NOT EXISTS finner ingen y lik 2 og tar med raden."
  };

  /* ---------- 3e · VIEW og NULL ---------- */
  IN.fig["crash-3e-ulik-null"] = {
    tittel: "Tabeller: samme rader med WHERE vind != NULL (ingen igjen) og WHERE vind IS NOT NULL (to igjen)",
    tabeller: [
      { navn: "WHERE vind != NULL", kolonner: ["sted", "vind"], rader: [["Oslo", 5], ["Bergen", null], ["Tromsø", 3]],
        marks: { rader: { 0: "drop", 1: "drop", 2: "drop" } } },
      { navn: "WHERE vind IS NOT NULL", kolonner: ["sted", "vind"], rader: [["Oslo", 5], ["Bergen", null], ["Tromsø", 3]],
        marks: { rader: { 0: "keep", 1: "drop", 2: "keep" } } }
    ],
    merknad: "Til venstre blir hver sammenligning NULL, også 5 != NULL, så alle radene faller bort. IS NOT NULL gir sann eller usann og beholder Oslo og Tromsø."
  };

  /* ---------- 3f · WITH og flest/høyest ---------- */
  IN.fig["crash-3f-likt"] = {
    tittel: "Tabeller: antall lån der to bøker deler førsteplassen, med LIMIT 1 mot max",
    tabeller: [
      { navn: "antall", kolonner: ["bok", "n"], rader: [["Rød", 3], ["Blå", 3], ["Grønn", 1]] },
      { navn: "ORDER BY n DESC LIMIT 1", kolonner: ["bok", "n"], rader: [["Rød", 3]] },
      { navn: "WHERE n = (SELECT max(n) …)", kolonner: ["bok", "n"], rader: [["Rød", 3], ["Blå", 3]] }
    ],
    merknad: "Rød og Blå har begge 3. LIMIT 1 viser bare én av dem, og du vet ikke hvilken. max-varianten viser begge."
  };

  IN.fig["crash-3f-to-lag"] = {
    tittel: "Tabeller: målinger, sum per område og dag (lag 1), og snitt per område (lag 2)",
    tabeller: [
      { navn: "måling", kolonner: ["område", "dag", "mm"],
        rader: [["Nord", 1, 2], ["Nord", 1, 3], ["Nord", 2, 3], ["Sør", 1, 6], ["Sør", 2, 0]],
        marks: { rader: { 0: "grp1", 1: "grp1", 2: "grp2", 3: "grp3", 4: "grp4" } } },
      { navn: "Lag 1 (WITH): sum per dag", kolonner: ["område", "dag", "sum"],
        rader: [["Nord", 1, 5], ["Nord", 2, 3], ["Sør", 1, 6], ["Sør", 2, 0]],
        marks: { rader: { 0: "grp1", 1: "grp2", 2: "grp3", 3: "grp4" } } },
      { navn: "Lag 2: snitt per område", kolonner: ["område", "snitt"],
        rader: [["Nord", 4], ["Sør", 3]], marks: { rader: { 0: "hit" } } }
    ],
    merknad: "Først summen for hver dag, så snittet av dagsummene. Nord: (5 + 3) / 2 = 4, høyest. Snittet rett av målingene (Nord ≈ 2,7, Sør 3) ville pekt ut feil område."
  };

  /* ---------- 4b · FD-er og instanser ---------- */
  IN.fig["crash-4b-brudd"] = {
    tittel: "Tabell: R(A, B) der to rader er like på A og ulike på B",
    tabeller: [
      { navn: "R", kolonner: ["A", "B"], rader: [["a1", "b1"], ["a1", "b2"], ["a2", "b1"]],
        marks: { rader: { 0: "hit", 1: "hit" } } }
    ],
    merknad: "De to markerte radene har samme A (a1) og ulik B. Ett slikt par er nok til å bryte A → B."
  };

  /* ---------- 4c · Normalform ---------- */
  IN.fig["crash-4c-nf-tabell"] = {
    tittel: "Tabell: de tre spørsmålene for hver FD i R(A, B, C, D) og normalformen de gir",
    tabeller: [
      { navn: "KN: {A, B} og {B, C}", kolonner: ["X → A", "X SN?", "høyresiden nøkkelattr.?", "X ekte del av KN?", "NF"],
        rader: [["AB → C", "ja", "", "", "BCNF"], ["C → A", "nei", "ja", "", "3NF"], ["B → D", "nei", "nei", "ja", "1NF"]],
        marks: { rader: { 2: "hit" } } }
    ],
    merknad: "Nøkkelattributtene er A, B og C. Første «ja» avgjør: i første kolonne gir det BCNF, i andre 3NF, i tredje 1NF (høyresiden er da ikke nøkkelattributt, så 2NF brytes). Nei på alle tre gir 2NF. Relasjonen får den laveste: 1NF, på grunn av B → D."
  };

  /* ---------- 4d · BCNF-dekomposisjon ---------- */
  IN.fig["crash-4d-tre"] = {
    tittel: "Dekomposisjonstre: R(A, B, C, D) delt på A → B og så på B → C",
    skjema:
      "R(A, B, C, D)             KN {A, D}\n" +
      " │  A → B bryter BCNF, A⁺ = {A, B, C}\n" +
      " ├─ S₁(A, B, C)           KN {A}\n" +
      " │   │  B → C bryter BCNF, B⁺ = {B, C}\n" +
      " │   ├─ S₃(B, C)          KN {B}      BCNF\n" +
      " │   └─ S₄(A, B)          KN {A}      BCNF\n" +
      " └─ S₂(A, D)              KN {A, D}   BCNF",
    merknad: "Hver splitt legger Y⁺ i den ene delen og Y pluss resten i den andre. Svaret er bladene: S₂, S₃ og S₄."
  };
})();
