/* ============================================================
   IN2090 guide · fig/06-fd.js
   Illustrasjoner til 06-fd.html. Tegnes der teksten har <div data-fig="id"></div> (core.js IN.tegnFigurer).
   Klassisk script, lastes etter core.js og viz-relation.js.
   Radmerker: keep = lik venstreside og lik høyreside, brudd = rad som er med i et brudd (blokk-fd.css),
   new = ny rad, drop = overstreket. Cellemerket hit = cellene du skal sammenligne.
   Data: radene fra «Prøv selv» (IN.fd.BILLETT_RADER), kuttet til kolonnene som trengs.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  IN.fig = IN.fig || {};

  /* Fane «Hva er en FD?», callout «Les FD-ene»: en FD gjelder bare én vei. */
  IN.fig["06-fd-en-vei"] = {
    tittel: "To kopier av de samme tre Billett-radene: konsert → artist holder, artist → konsert brytes",
    tabeller: [
      { navn: "konsert → artist: holder",
        kolonner: ["billettnr", "konsert", "artist"],
        rader: [[1, "K1", "Aurora"], [2, "K1", "Aurora"], [4, "K3", "Aurora"]],
        marks: { rader: { 0: "keep", 1: "keep" }, celler: { "0,1": "hit", "0,2": "hit", "1,1": "hit", "1,2": "hit" } } },
      { navn: "artist → konsert: brytes",
        kolonner: ["billettnr", "konsert", "artist"],
        rader: [[1, "K1", "Aurora"], [2, "K1", "Aurora"], [4, "K3", "Aurora"]],
        marks: { rader: { 0: "brudd", 2: "brudd" }, celler: { "0,1": "hit", "0,2": "hit", "2,1": "hit", "2,2": "hit" } } }
    ],
    merknad: "Samme rader, to retninger. Begge K1-radene har Aurora, så konsert → artist holder. Aurora står med både K1 og K3, så artist → konsert er ingen FD."
  };

  /* Fane «Hva er en FD?», felle «Hvorfor kan vi ikke finne FD-ene ved å se på dataene?» */
  IN.fig["06-fd-ikke-fra-data"] = {
    tittel: "Konserter på Sentrum: i dag har alle Aurora, men en ny lovlig rad har en annen artist",
    tabeller: [
      { navn: "Billett (utdrag)",
        kolonner: ["konsert", "artist", "scene", "dato"],
        rader: [["K1", "Aurora", "Sentrum", "2026-03-01"], ["K3", "Aurora", "Sentrum", "2026-03-09"], ["K5", "Sigrid", "Sentrum", "2026-03-15"]],
        marks: { rader: { 2: "new" }, celler: { "0,1": "hit", "0,2": "hit", "1,1": "hit", "1,2": "hit" } } }
    ],
    merknad: "Uten den nye, markerte raden ser det ut som scene → artist. Den nye konserten bryter ingen av FD1–FD5, så raden er lovlig, og scene → artist var aldri en regel."
  };

  /* Fane «FD-er og instanser», Begrep: en instans kan motbevise en FD. */
  IN.fig["06-fd-motbevis"] = {
    tittel: "Billett-rader som motbeviser den påståtte FD-en sete → konsert",
    tabeller: [
      { navn: "Påstand: sete → konsert",
        kolonner: ["billettnr", "sete", "konsert"],
        rader: [[1, 12, "K1"], [2, 13, "K1"], [3, 12, "K2"], [4, 1, "K3"]],
        marks: { rader: { 0: "brudd", 2: "brudd" }, celler: { "0,1": "hit", "0,2": "hit", "2,1": "hit", "2,2": "hit" } } }
    ],
    merknad: "To rader med lik venstreside (sete 12) og ulik høyreside (K1 og K2) er nok til å motbevise FD-en. Ingen mengde rader uten et slikt par kan bevise den."
  };

  /* Fane «FD-er og instanser», forklaringen (normal/teknisk) om å fylle inn «?». */
  IN.fig["06-fd-fyll"] = {
    tittel: "Fyll inn ? med FD2 konsert → artist",
    tabeller: [
      { navn: "Billett (utdrag)",
        kolonner: ["billettnr", "konsert", "artist"],
        rader: [[1, "K1", "Aurora"], [3, "K2", "Sigrid"], [5, "K1", "?"]],
        marks: { rader: { 0: "keep", 2: "new" }, celler: { "0,1": "hit", "0,2": "hit", "2,1": "hit", "2,2": "hit" } } }
    ],
    merknad: "Rad 5 har K1 på venstresiden, akkurat som rad 1. konsert → artist krever da samme artist: ? = Aurora."
  };

  /* Quiz i fanen «FD-er og instanser»: hvilken instans bryter A → B? */
  IN.fig["06-fd-quiz-brudd"] = {
    tittel: "To instanser av R(A, B, C) sjekket mot A → B",
    tabeller: [
      { navn: "Bryter A → B",
        kolonner: ["A", "B", "C"], rader: [[1, "x", "p"], [1, "y", "p"]],
        marks: { rader: { 0: "brudd", 1: "brudd" }, celler: { "0,0": "hit", "0,1": "hit", "1,0": "hit", "1,1": "hit" } } },
      { navn: "Bryter ikke",
        kolonner: ["A", "B", "C"], rader: [[1, "x", "p"], [2, "x", "q"]] }
    ],
    merknad: "Til venstre: lik A, ulik B. Til høyre: lik B, men ulik A, og det sier A → B ingenting om."
  };

  /* Fane «Tillukning X⁺», Begrep: algoritmen trinn for trinn. */
  IN.fig["06-fd-tillukning-trinn"] = {
    tittel: "Tillukningen {scene, dato, sete}⁺ i Billett, én FD per trinn",
    tabeller: [
      { navn: "{scene, dato, sete}⁺",
        kolonner: ["trinn", "FD der hele venstresiden er med", "legger til"],
        rader: [
          ["start", "–", "scene, dato, sete"],
          ["1", "FD3 scene, dato → konsert", "konsert"],
          ["2", "FD2 konsert → artist, scene, dato", "artist"],
          ["3", "FD4 konsert, sete → billettnr", "billettnr"],
          ["4", "FD1 billettnr → konsert, sete, kjøper", "kjøper"],
          ["5", "FD5 kjøper → epost", "epost"]
        ],
        marks: { rader: { 5: "keep" } } }
    ],
    merknad: "Hvert nytt attributt åpner neste FD. Etter trinn 5 er alle åtte med, så {scene, dato, sete} er en supernøkkel."
  };

  /* Fane «Nøkler», felle «Hvorfor er sete et nøkkelattributt …?» */
  IN.fig["06-fd-nokkelattr"] = {
    tittel: "De tre kandidatnøklene i Billett og hvilke attributter som er med i minst én av dem",
    tabeller: [
      { navn: "Kandidatnøkler i Billett",
        kolonner: ["KN", "billettnr", "konsert", "sete", "scene", "dato", "kjøper", "epost", "artist"],
        rader: [
          ["KN1", "✓", "", "", "", "", "", "", ""],
          ["KN2", "", "✓", "✓", "", "", "", "", ""],
          ["KN3", "", "", "✓", "✓", "✓", "", "", ""],
          ["nøkkelattr.?", "ja", "ja", "ja", "ja", "ja", "nei", "nei", "nei"]
        ],
        marks: { kolonner: { billettnr: "sel", konsert: "sel", sete: "sel", scene: "sel", dato: "sel", "kjøper": "drop", epost: "drop", artist: "drop" } } }
    ],
    merknad: "En kolonne med minst ett ✓ er et nøkkelattributt. sete er med i KN2 og KN3, selv om PN er {billettnr}."
  };

  /* Fane «Finn alle KN», callout «Snarvei for Billett»: sorter attributtene i tre grupper. */
  IN.fig["06-fd-kn-grupper"] = {
    tittel: "Billett-attributtene sortert i alltid med, aldri med og kanskje med",
    tabeller: [
      { navn: "Første steg i metoden",
        kolonner: ["attributt", "til venstre i", "til høyre i", "gruppe"],
        rader: [
          ["billettnr", "FD1", "FD4", "kanskje med"],
          ["konsert", "FD2, FD4", "FD1, FD3", "kanskje med"],
          ["sete", "FD4", "FD1", "kanskje med"],
          ["kjøper", "FD5", "FD1", "kanskje med"],
          ["scene", "FD3", "FD2", "kanskje med"],
          ["dato", "FD3", "FD2", "kanskje med"],
          ["artist", "–", "FD2", "aldri med"],
          ["epost", "–", "FD5", "aldri med"]
        ],
        marks: { rader: { 6: "drop", 7: "drop" } } }
    ],
    merknad: "Alle åtte står til høyre et sted, så «alltid med» er tom. artist og epost står bare til høyre og strykes fra søket."
  };
})();
