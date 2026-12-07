/* ============================================================
   IN2090 guide · fig/07-normalisering.js
   Illustrasjoner til 07-normalisering.html. Tegnes der teksten har <div data-fig="id"></div> (core.js IN.tegnFigurer).
   Klassisk script, lastes etter core.js og viz-relation.js.
   Radmerker: keep = ekte rad, drop = falsk eller slettet rad (overstreket), brudd = rad som ikke kan settes inn
   (blokk-fd.css), new = ny rad, grp1 = rader med samme verdi. Cellemerket hit = kopiene du skal se på.
   Data: Billett-radene fra blokk 6 (IN.fd.BILLETT_RADER), kuttet til kolonnene som trengs.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  IN.fig = IN.fig || {};
  var PK = function (n) { return { navn: n, pk: true }; };

  /* Fane «Normalformer», callout «Anomalier i Billett». */
  IN.fig["07-norm-anomalier"] = {
    tittel: "Utdrag av Billett med de tre anomaliene markert",
    tabeller: [
      { navn: "Billett (utdrag)",
        kolonner: [PK("billettnr"), "konsert", "artist", "kjøper", "epost"],
        rader: [
          [1, "K1", "Aurora", "Ola", "ola@x.no"],
          [2, "K1", "Aurora", "Kari", "kari@x.no"],
          [4, "K3", "Aurora", "Per", "per@x.no"],
          [null, "K4", "Astrid", null, null]
        ],
        marks: { rader: { 2: "drop", 3: "brudd" }, celler: { "0,2": "hit", "1,2": "hit" } } }
    ],
    merknad: "Aurora står én gang per billett til K1, så en endring må gjøres i alle kopiene (oppdatering). K4 uten solgte billetter mangler billettnr og kan ikke settes inn (innsetting), og sletter du billett 4 (overstreket), forsvinner Pers e-post (sletting)."
  };

  /* Fane «Normalformer», samme callout: 1NF-bruddet og løsningen. */
  IN.fig["07-norm-1nf"] = {
    tittel: "Før: to telefonnumre i én celle. Etter: én rad per telefonnummer",
    tabeller: [
      { navn: "Før: Kjøper",
        kolonner: [PK("kjøper"), "telefoner"],
        rader: [["Ola", "91234567, 98765432"], ["Kari", "45678901"]],
        marks: { celler: { "0,1": "hit" } } },
      { navn: "Etter: Telefon",
        kolonner: [PK("kjøper"), PK("telefon")],
        rader: [["Ola", "91234567"], ["Ola", "98765432"], ["Kari", "45678901"]],
        marks: { rader: { 0: "new", 1: "new" } } }
    ],
    merknad: "Den markerte cellen har to verdier og bryter 1NF. I Telefon har hver celle én verdi, så Olas to numre blir to rader (markert)."
  };

  /* Fane «Normalformer», forklaringen (normal): partiell avhengighet bryter 2NF. */
  IN.fig["07-norm-partiell"] = {
    tittel: "konsert → artist med KN {konsert, sete}: artist gjentas for hvert sete",
    tabeller: [
      { navn: "Billett (utdrag, KN {konsert, sete})",
        kolonner: ["konsert", "sete", "artist"],
        rader: [["K1", 12, "Aurora"], ["K1", 13, "Aurora"], ["K1", 14, "Aurora"], ["K2", 12, "Sigrid"]],
        marks: { rader: { 0: "grp1", 1: "grp1", 2: "grp1" }, celler: { "0,0": "hit", "0,2": "hit", "1,0": "hit", "1,2": "hit", "2,0": "hit", "2,2": "hit" } } }
    ],
    merknad: "En KN er {konsert, sete}, men artist avhenger bare av konsert, en ekte del av den. Derfor står Aurora én gang per sete: konsert → artist bryter 2NF."
  };

  /* Fane «Normalformer», felle «Hvorfor bryter kjøper → epost 3NF, men ikke 2NF?» */
  IN.fig["07-norm-transitiv"] = {
    tittel: "billettnr → kjøper → epost: e-posten gjentas for hver billett samme kjøper har",
    tabeller: [
      { navn: "Billett (utdrag)",
        kolonner: [PK("billettnr"), "kjøper", "epost"],
        rader: [[1, "Ola", "ola@x.no"], [2, "Kari", "kari@x.no"], [3, "Ola", "ola@x.no"]],
        marks: { rader: { 0: "grp1", 2: "grp1" }, celler: { "0,1": "hit", "0,2": "hit", "2,1": "hit", "2,2": "hit" } } }
    ],
    merknad: "epost følger kjøper, ikke billetten, så ola@x.no står to ganger. kjøper er ikke del av noen KN, så det er 3NF og ikke 2NF som brytes."
  };

  /* Fane «Hele relasjonen», callout «En partiell avhengighet kan være utledet». */
  IN.fig["07-norm-utledet"] = {
    tittel: "Tillukningen A⁺ i R(A, B, C, D) med A → B, B → A og AB → D",
    tabeller: [
      { navn: "A⁺",
        kolonner: ["trinn", "FD der hele venstresiden er med", "legger til"],
        rader: [["start", "–", "A"], ["1", "A → B", "B"], ["2", "AB → D", "D"]],
        marks: { rader: { 2: "new" } } }
    ],
    merknad: "A⁺ = {A, B, D}, så A → D følger av FD-ene. A er en ekte del av KN-en AC, og D er ikke-nøkkelattributt: et utledet brudd på 2NF. Kursets forberedelse (fjern overflødige attributter fra venstresidene) gjør AB → D om til A → D, så bruddet blir synlig."
  };

  /* Fane «BCNF-dekomposisjon», forklaringen (eli5/normal): Billett før og etter. */
  IN.fig["07-norm-bcnf-billett"] = {
    tittel: "Billett før og etter BCNF-dekomposisjonen: Konsert, Kjøper og Salg",
    tabeller: [
      { navn: "Før: Billett",
        kolonner: [PK("billettnr"), "konsert", "sete", "kjøper", "epost", "artist", "scene", "dato"],
        rader: [
          [1, "K1", 12, "Ola", "ola@x.no", "Aurora", "Sentrum", "2026-03-01"],
          [2, "K1", 13, "Kari", "kari@x.no", "Aurora", "Sentrum", "2026-03-01"],
          [3, "K2", 12, "Ola", "ola@x.no", "Sigrid", "Rockefeller", "2026-03-02"]
        ],
        marks: { celler: { "0,5": "hit", "1,5": "hit", "0,4": "hit", "2,4": "hit" } } },
      { navn: "Etter: Konsert",
        kolonner: [PK("konsert"), "artist", "scene", "dato"],
        rader: [["K1", "Aurora", "Sentrum", "2026-03-01"], ["K2", "Sigrid", "Rockefeller", "2026-03-02"]] },
      { navn: "Etter: Kjøper",
        kolonner: [PK("kjøper"), "epost"],
        rader: [["Ola", "ola@x.no"], ["Kari", "kari@x.no"]] },
      { navn: "Etter: Salg",
        kolonner: [PK("billettnr"), { navn: "konsert", fk: "Konsert" }, "sete", { navn: "kjøper", fk: "Kjøper" }],
        rader: [[1, "K1", 12, "Ola"], [2, "K1", 13, "Kari"], [3, "K2", 12, "Ola"]] }
    ],
    merknad: "Steg 1 skiller ut konsert⁺ = {konsert, artist, scene, dato}, steg 2 kjøper⁺ = {kjøper, epost}. Kopiene som er markert i Billett, lagres nå én gang, og konsert og kjøper står igjen i Salg så tabellene kan joines tilbake."
  };

  /* Fane «BCNF-dekomposisjon», callout «Trening: 3NF, men ikke BCNF». */
  IN.fig["07-norm-trening"] = {
    tittel: "Trening før og etter dekomposisjon, med to nye rader som sammen bryter utøver, øvelse → trener",
    tabeller: [
      { navn: "Før: Trening",
        kolonner: [PK("utøver"), PK("øvelse"), "trener"],
        rader: [["Ida", "sprint", "Mo"], ["Ida", "lengde", "Li"], ["Even", "sprint", "Mo"]] },
      { navn: "Etter: S1",
        kolonner: ["øvelse", PK("trener")],
        rader: [["sprint", "Mo"], ["lengde", "Li"], ["sprint", "Kim"]],
        marks: { rader: { 2: "new" } } },
      { navn: "Etter: S2",
        kolonner: [PK("utøver"), PK("trener")],
        rader: [["Ida", "Mo"], ["Ida", "Li"], ["Even", "Mo"], ["Ida", "Kim"]],
        marks: { rader: { 3: "new" } } }
    ],
    merknad: "Hver ny rad er lovlig i sin tabell. Sammen gir de Ida to trenere i sprint (Mo og Kim), og ingen av tabellene alene kan stoppe det. (At en FD kan gå tapt, står ikke i forelesningene, men er nyttig å forstå.)"
  };

  /* Fane «Tapsfri», Begrep: Fagins teorem på Billett-utdraget. */
  IN.fig["07-norm-taps-fagin"] = {
    tittel: "Tapsfri deling av (billettnr, konsert, artist) på konsert: joinen gir bare de ekte radene",
    tabeller: [
      { navn: "S₁ = π<sub>konsert, artist</sub>",
        kolonner: [PK("konsert"), "artist"], rader: [["K1", "Aurora"], ["K3", "Aurora"]] },
      { navn: "S₂ = π<sub>billettnr, konsert</sub>",
        kolonner: [PK("billettnr"), "konsert"], rader: [[1, "K1"], [4, "K3"]] },
      { navn: "S₂ ⋈ S₁",
        kolonner: ["billettnr", "konsert", "artist"], rader: [[1, "K1", "Aurora"], [4, "K3", "Aurora"]],
        marks: { rader: { 0: "keep", 1: "keep" } } }
    ],
    merknad: "Fellesattributtet konsert bestemmer artist (FD2), altså hele resten av S₁. Hver rad i S₂ finner nøyaktig én partner, og joinen gir originalen."
  };

  /* Fane «Tapsfri», forklaringen (eli5/normal): tapsgivende deling gir falske rader. */
  IN.fig["07-norm-taps-falske"] = {
    tittel: "Tapsgivende deling av (billettnr, konsert, artist) på artist: joinen gir to falske rader",
    tabeller: [
      { navn: "Original",
        kolonner: [PK("billettnr"), "konsert", "artist"], rader: [[1, "K1", "Aurora"], [4, "K3", "Aurora"]] },
      { navn: "S₁ = π<sub>billettnr, artist</sub>",
        kolonner: ["billettnr", "artist"], rader: [[1, "Aurora"], [4, "Aurora"]] },
      { navn: "S₂ = π<sub>konsert, artist</sub>",
        kolonner: ["konsert", "artist"], rader: [["K1", "Aurora"], ["K3", "Aurora"]] },
      { navn: "S₁ ⋈ S₂",
        kolonner: ["billettnr", "konsert", "artist"],
        rader: [[1, "K1", "Aurora"], [1, "K3", "Aurora"], [4, "K1", "Aurora"], [4, "K3", "Aurora"]],
        marks: { rader: { 0: "keep", 1: "drop", 2: "drop", 3: "keep" } } }
    ],
    merknad: "artist bestemmer verken billettnr eller konsert, så hver billett matcher begge Aurora-konsertene. To av fire rader er falske (overstreket), og vi vet ikke lenger hvilken konsert billett 1 gjelder."
  };

  /* Quiz i fanen «Tapsfri»: med B felles blir det fire rader. */
  IN.fig["07-norm-quiz-b-felles"] = {
    tittel: "R(A, B, C) med A → B delt på B: joinen gir fire rader, to falske",
    tabeller: [
      { navn: "S₁(A, B)", kolonner: ["A", "B"], rader: [[1, "x"], [2, "x"]] },
      { navn: "S₂(B, C)", kolonner: ["B", "C"], rader: [["x", "p"], ["x", "q"]] },
      { navn: "S₁ ⋈ S₂",
        kolonner: ["A", "B", "C"], rader: [[1, "x", "p"], [1, "x", "q"], [2, "x", "p"], [2, "x", "q"]],
        marks: { rader: { 0: "keep", 1: "drop", 2: "drop", 3: "keep" } } }
    ],
    merknad: "B = x matcher begge radene i S₂, så (1, x, q) og (2, x, p) dukker opp uten å ha vært i R. Med A felles og A → B skjer ikke dette."
  };

  /* Fane «Normalformer»: ringene (nf-ringer.js). Plassholder: <div data-nf-ringer="07-normalformer"></div>.
     Billett viser de fire FD-ene fra tabellen i fanen, R regnes ut fra alle FD-ene.
     Ringen hver FD og R havner i, regnes ut med IN.fd.nf når figuren tegnes. */
  IN.NF_RINGER = IN.NF_RINGER || {};
  IN.NF_RINGER["07-normalformer"] = {
    tittel: "Normalformene som ringer inni hverandre, med FD-er plassert i ringen de gir",
    varianter: [
      { navn: "Billett", ex: "billett",
        vis: ["billettnr → kjøper", "konsert → artist", "konsert → scene", "kjøper → epost"] },
      { navn: "Bokstaver (A–F)", ex: "tillEks2" },
      { navn: "H2025: A → B, B → C", spec: "ABCD; A->B, B->C" }
    ]
  };
})();
