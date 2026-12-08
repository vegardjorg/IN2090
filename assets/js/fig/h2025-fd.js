/* ============================================================
   IN2090 · fig/h2025-fd.js
   Figurer til eksamen-h2025-del3.html, del 3 (FD, nøkler, normalformer, dekomposisjon).
   R(A, B, C, D) med A → B og B → C. Tegnes der teksten har <div data-fig="id"></div>.
   Radmerker: keep = ekte rad, drop = falsk rad, grp1 = rader som sammenlignes. Cellemerket hit = cellene som avgjør.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  IN.fig = IN.fig || {};
  var ABCD = ["A", "B", "C", "D"];
  function PK(n) { return { navn: n, pk: true }; }

  /* 3.1: de fire instansene med radparet som avgjør. */
  IN.fig["h25-fd-31-radpar"] = {
    tittel: "De fire instansene i H2025 3.1 med radparet som avgjør markert",
    tabeller: [
      { navn: "I: holder", kolonner: ABCD,
        rader: [["1", "x", "y", "9"], ["1", "x", "y", "8"], ["2", "w", "z", "7"]],
        marks: { rader: { 0: "keep", 1: "keep", 2: "keep" } } },
      { navn: "II: B → C brytes", kolonner: ABCD,
        rader: [["1", "x", "y", "9"], ["1", "x", "z", "8"], ["2", "w", "z", "7"]],
        marks: { rader: { 0: "grp1", 1: "grp1" }, celler: { "0,1": "hit", "0,2": "hit", "1,1": "hit", "1,2": "hit" } } },
      { navn: "III: A → B brytes", kolonner: ABCD,
        rader: [["1", "x", "y", "9"], ["1", "w", "y", "9"], ["2", "w", "y", "7"]],
        marks: { rader: { 0: "grp1", 1: "grp1" }, celler: { "0,0": "hit", "0,1": "hit", "1,0": "hit", "1,1": "hit" } } },
      { navn: "IV: A → B brytes (NULL)", kolonner: ABCD,
        rader: [["1", "x", "y", "9"], ["1", "NULL", "y", "9"]],
        marks: { rader: { 0: "grp1", 1: "grp1" }, celler: { "0,0": "hit", "0,1": "hit", "1,0": "hit", "1,1": "hit" } } }
    ],
    merknad: "Et brudd er alltid to rader som er like på venstresiden og ulike på høyresiden. I II er det B = x med C = y og z. I III er det A = 1 med B = x og w. I IV er det A = 1 med x og NULL, som sensor regnet som brudd (en eksamenskonvensjon). I I finnes ikke noe slikt par, og D teller ikke, fordi D ikke står i noen FD."
  };

  /* 3.2: tillukningene som avgjør KN-en. */
  IN.fig["h25-fd-32-tillukning"] = {
    tittel: "Tillukningene som viser at {A, D} er eneste KN",
    tabeller: [
      { navn: "Tillukninger", kolonner: ["X", "X⁺", "SN?"],
        rader: [["A", "{A, B, C}", "nei"], ["D", "{D}", "nei"], ["A, D", "{A, B, C, D}", "ja"]],
        marks: { rader: { 2: "keep" } } }
    ],
    merknad: "A og D står aldri til høyre, så de er med i alle KN-er. {A, D}⁺ er hele R, og ingen av delene alene er SN, så {A, D} er minimal. Alle andre SN-er inneholder {A, D} og er derfor ikke minimale."
  };

  /* 3.2: partiell avhengighet A → B gir gjentakelser. */
  IN.fig["h25-fd-32-partiell"] = {
    tittel: "A → B med KN {A, D}: B og C gjentas for hver D med samme A",
    tabeller: [
      { navn: "R (KN {A, D})", kolonner: [PK("A"), "B", "C", PK("D")],
        rader: [["1", "x", "y", "9"], ["1", "x", "y", "8"], ["1", "x", "y", "7"], ["2", "w", "y", "7"]],
        marks: { rader: { 0: "grp1", 1: "grp1", 2: "grp1" }, celler: { "0,1": "hit", "1,1": "hit", "2,1": "hit", "0,2": "hit", "1,2": "hit", "2,2": "hit" } } }
    ],
    merknad: "B avhenger bare av A, som er en ekte del av KN-en {A, D}. Derfor står x (og y) én gang per D-verdi. Det er en partiell avhengighet, og den bryter 2NF. B → C gjør i tillegg at C følger B, og det bryter 3NF."
  };

  /* 3.3: to varianter av første steg. */
  IN.fig["h25-fd-33-to-spor"] = {
    tittel: "Første BCNF-steg på A → B: algoritmen med A⁺ mot sensors variant",
    tabeller: [
      { navn: "Første steg, to varianter", kolonner: ["Hva", "Algoritmen (S₁ = A⁺)", "Sensors variant"],
        rader: [
          ["R1", "R1(A, B, C)", "R1(A, B)"],
          ["R2", "R2(A, D)", "R2(A, C, D)"],
          ["FD-er i R1", "A → B, B → C", "A → B"],
          ["FD-er i R2", "ingen ikke-trivielle", "A → C (utledet)"],
          ["KN", "R1: {A}, R2: {A, D}", "R1: {A}, R2: {A, D}"],
          ["På BCNF nå?", "R2 ja, R1 nei (B → C)", "R1 ja, R2 nei (A → C)"],
          ["Tapsfri?", "ja, A → BC", "ja, A → B"]
        ] }
    ],
    merknad: "Begge variantene er tapsfrie. LF bruker algoritmen, sensorveiledningen oppgir den andre. Ingen av dem er ferdig etter første steg. Algoritmen deler R1 videre på B → C, sensorvarianten må dele R2 på A → C."
  };

  /* 3.3: tapsfri join med en instans. */
  IN.fig["h25-fd-33-tapsfri"] = {
    tittel: "Delt på A: R1(A, B, C) ⋈ R2(A, D) gir nøyaktig de tre opprinnelige radene",
    tabeller: [
      { navn: "R", kolonner: ABCD, rader: [["1", "x", "y", "9"], ["1", "x", "y", "8"], ["2", "w", "y", "7"]] },
      { navn: "R1 = π<sub>A, B, C</sub>(R)", kolonner: [PK("A"), "B", "C"], rader: [["1", "x", "y"], ["2", "w", "y"]] },
      { navn: "R2 = π<sub>A, D</sub>(R)", kolonner: [PK("A"), PK("D")], rader: [["1", "9"], ["1", "8"], ["2", "7"]] },
      { navn: "R1 ⋈ R2", kolonner: ABCD,
        rader: [["1", "x", "y", "9"], ["1", "x", "y", "8"], ["2", "w", "y", "7"]],
        marks: { rader: { 0: "keep", 1: "keep", 2: "keep" } } }
    ],
    merknad: "Fellesattributtet A er nøkkel i R1, så hver rad i R2 finner nøyaktig én partner i R1. Ingen falske rader."
  };

  /* 3.3: kontrast, delt på C. */
  IN.fig["h25-fd-33-tap"] = {
    tittel: "Kontrast: delt i (B, C) og (A, C, D) gir tre falske rader",
    tabeller: [
      { navn: "π<sub>B, C</sub>(R)", kolonner: ["B", "C"], rader: [["x", "y"], ["w", "y"]] },
      { navn: "π<sub>A, C, D</sub>(R)", kolonner: ["A", "C", "D"], rader: [["1", "y", "9"], ["1", "y", "8"], ["2", "y", "7"]] },
      { navn: "Join på C", kolonner: ABCD,
        rader: [["1", "x", "y", "9"], ["1", "x", "y", "8"], ["2", "x", "y", "7"], ["1", "w", "y", "9"], ["1", "w", "y", "8"], ["2", "w", "y", "7"]],
        marks: { rader: { 0: "keep", 1: "keep", 2: "drop", 3: "drop", 4: "drop", 5: "keep" } } }
    ],
    merknad: "Fellesattributtet er C, og C bestemmer verken B eller A og D. Alle radene har C = y, så alt matcher alt. Tre av seks rader er falske (overstreket). Dette er ikke et steg i oppgaven, bare et bilde på hva «ikke tapsfri» betyr."
  };

  /* 3.4: tillukningene etter at B → AD er lagt til. */
  IN.fig["h25-fd-34-tillukning"] = {
    tittel: "Med A → B, B → C og B → AD: tillukningen av hver mulig venstreside",
    tabeller: [
      { navn: "Tillukninger", kolonner: ["X", "X⁺", "SN?"],
        rader: [
          ["A", "{A, B, C, D}", "ja"], ["B", "{A, B, C, D}", "ja"],
          ["C", "{C}", "nei, gir bare trivielle FD-er"], ["D", "{D}", "nei, gir bare trivielle FD-er"],
          ["C, D", "{C, D}", "nei, gir bare trivielle FD-er"]
        ],
        marks: { rader: { 0: "keep", 1: "keep" } } }
    ],
    merknad: "Alle mengder med A eller B er SN. Mengdene uten A og B bestemmer bare seg selv. Alle ikke-trivielle FD-er har altså SN på venstresiden, og R er på BCNF. KN-ene er nå {A} og {B}."
  };

  /* Normalformringer (nf-ringer.js). Plassholder: <div data-nf-ringer="id"></div>.
     Ringen hver FD og R havner i, regnes ut med IN.fd.nf når figuren tegnes. */
  IN.NF_RINGER = IN.NF_RINGER || {};
  IN.NF_RINGER["h25-32"] = {
    tittel: "Normalformringene for R(A, B, C, D) med A → B og B → C",
    varianter: [{ navn: "H2025: A → B, B → C", spec: "ABCD; A->B, B->C" }]
  };
  IN.NF_RINGER["h25-34"] = {
    tittel: "Normalformringene for R(A, B, C, D) når du legger til FD-er",
    varianter: [
      { navn: "Ingen tillegg", spec: "ABCD; A->B, B->C" },
      { navn: "+ B → AD", spec: "ABCD; A->B, B->C, B->AD" },
      { navn: "+ B → D", spec: "ABCD; A->B, B->C, B->D" },
      { navn: "+ AB → D", spec: "ABCD; A->B, B->C, AB->D" },
      { navn: "+ B → A", spec: "ABCD; A->B, B->C, B->A" }
    ]
  };
})();
