/* ============================================================
   IN2090 guide · fig/pugg.js
   Små illustrasjoner til puggekortene (data-pugg.js). Kortene er smale, så figurene
   holdes til én eller to små tabeller. ER-figurer på kortene bruker kortets eget er-felt.
   Tegnes der teksten har <div data-fig="id"></div> (core.js IN.tegnFigurer).
   Klassisk script, lastes etter core.js, viz-relation.js og viz-er.js.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  IN.fig = IN.fig || {};

  // FD og normalformer: «Hva betyr X → Y?»
  IN.fig["pugg-fd-def"] = {
    tittel: "To rader som er like på postnr, er også like på sted",
    tabeller: [{ navn: "Adresse",
      kolonner: ["anr", "postnr", "sted"],
      rader: [[1, "0150", "Oslo"], [2, "0150", "Oslo"], [3, "5003", "Bergen"]],
      marks: { rader: { 0: "hit", 1: "hit" } } }],
    merknad: "Rad 1 og 2 er like på postnr (X), og da er de også like på sted (Y): postnr → sted."
  };

  // Fagins teorem / tapsfri: «Er oppdelingen tapsfri?»
  IN.fig["pugg-fagin"] = {
    tittel: "S₁(A, B) og S₂(A, C) joinet på A gir tilbake R",
    tabeller: [
      { navn: "S₁", kolonner: ["A", "B"], rader: [[1, "x"], [2, "y"]] },
      { navn: "S₂", kolonner: ["A", "C"], rader: [[1, "p"], [1, "q"], [2, "r"]] },
      { navn: "S₁ ⋈ S₂", kolonner: ["A", "B", "C"], rader: [[1, "x", "p"], [1, "x", "q"], [2, "y", "r"]] }
    ],
    merknad: "Hver A i S₂ finner nøyaktig én B i S₁, fordi A → B. Joinen gir ingen ekstra rader."
  };

  // SQL-regler: count(*) mot count(kol)
  IN.fig["pugg-count"] = {
    tittel: "Tre rader der kol er NULL i én: count(*) = 3, count(kol) = 2",
    tabeller: [{ navn: "T", kolonner: ["id", "kol"], rader: [[1, 5], [2, null], [3, 7]],
      marks: { rader: { 1: "hit" } } }],
    merknad: "count(*) = 3, fordi det er tre rader. count(kol) = 2, fordi den markerte raden har NULL."
  };

  // SQL-regler: LEFT JOIN og telling
  IN.fig["pugg-left-count"] = {
    tittel: "kunde LEFT JOIN ordre: kunden uten ordre får én rad med NULL",
    tabeller: [{ navn: "kunde LEFT JOIN ordre",
      kolonner: ["k.navn", "o.ordrenr"],
      rader: [["Ada", 10], ["Ada", 11], ["Bo", null]],
      marks: { rader: { 2: "hit" } } }],
    merknad: "Bo har ingen ordre, men får én rad. count(*) gir 1 for Bo, count(o.ordrenr) gir 0."
  };

  // SQL-regler: NATURAL JOIN
  IN.fig["pugg-natural"] = {
    tittel: "ansatt og avdeling har både avd og navn felles",
    tabeller: [
      { navn: "ansatt", kolonner: ["anr", "navn", "avd"], rader: [[1, "Ada", 10], [2, "Bo", 20]],
        marks: { kolonner: { navn: "sel", avd: "sel" } } },
      { navn: "avdeling", kolonner: ["avd", "navn"], rader: [[10, "Salg"], [20, "IT"]],
        marks: { kolonner: { navn: "sel", avd: "sel" } } }
    ],
    merknad: "NATURAL JOIN kobler på både avd og navn. Ingen ansatt heter det samme som avdelingen sin, så svaret blir tomt."
  };

  // SQL-mønstre: par av kunder (self-join)
  IN.fig["pugg-selvjoin"] = {
    tittel: "Alle kombinasjoner av to kunder i Oslo, og hvilken a.kid < b.kid beholder",
    tabeller: [{ navn: "kunde a JOIN kunde b (sted Oslo)",
      kolonner: ["a.kid", "b.kid"],
      rader: [[1, 1], [1, 2], [2, 1], [2, 2]],
      marks: { rader: { 0: "drop", 1: "keep", 2: "drop", 3: "drop" } } }],
    merknad: "Kunde 1 og 2 bor begge i Oslo. Bare (1, 2) blir med. (1, 1) er samme kunde, og (2, 1) er speilparet."
  };

  // Begreper: relasjon, tuppel og attributt
  IN.fig["pugg-relasjon"] = {
    tittel: "Relasjonen Ansatt som tabell, med én tuppel og ett attributt markert",
    tabeller: [{ navn: "Ansatt", kolonner: ["anr", "navn", "avd"],
      rader: [[1, "Ada", 10], [2, "Bo", 20], [3, "Cato", 10]],
      marks: { rader: { 1: "hit" }, kolonner: { navn: "sel" } } }],
    merknad: "Hele tabellen er relasjonen. En rad (markert) er en tuppel, en kolonne (markert) er et attributt."
  };

  // Begreper: signatur, skjema og instans
  IN.fig["pugg-skjema-instans"] = {
    tittel: "Signaturen Ansatt(Anr, Navn) og en instans med to tupler",
    skjema: "Ansatt(Anr, Navn)",
    tabeller: [{ navn: "Instansen nå", kolonner: ["Anr", "Navn"], rader: [[1, "Ada"], [2, "Bo"]] }],
    merknad: "Tabellen er instansen: tuplene som ligger der akkurat nå. Under står signaturen: navnet og attributtene."
  };
})();
