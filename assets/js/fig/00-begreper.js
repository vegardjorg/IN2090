/* ============================================================
   IN2090 guide · fig/00-begreper.js
   Illustrasjoner til 00-begreper.html. Tegnes der teksten har <div data-fig="id"></div> (core.js IN.tegnFigurer).
   Bygger på eksempelrelasjonene Rom og Booking fra data-begreper.js.
   Klassisk script, lastes etter core.js og viz-relation.js.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  IN.fig = IN.fig || {};

  IN.fig["bg-relasjon-tabell"] = {
    tittel: "Relasjonen Rom som tabell, med signaturen under",
    skjema: "Rom(romkode, bygning, romnr, etasje, plasser)   ← signaturen",
    tabeller: [
      { navn: "Rom", kolonner: ["romkode", "bygning", "romnr", "etasje", "plasser"],
        rader: [ ["R01", "Ifi", "1101", 1, 40], ["R03", "Fysikk", "1101", 1, 120], ["R04", "Fysikk", "3110", 3, 20] ],
        marks: { rader: { 1: "hit" }, kolonner: { etasje: "sel" } } }
    ],
    merknad: "Hver kolonne er et attributt (markert: etasje, med domenet int), og hver rad er en tuppel (markert: R03). Signaturen og mengden av rader er til sammen relasjonen."
  };

  IN.fig["bg-rekkefolge"] = {
    tittel: "To tabeller med de samme radene og kolonnene i ulik rekkefølge",
    tabeller: [
      { navn: "Rom", kolonner: ["romkode", "bygning", "etasje"],
        rader: [ ["R01", "Ifi", 1], ["R03", "Fysikk", 1], ["R05", "Kjemi", 2] ] },
      { navn: "Rom", kolonner: ["etasje", "romkode", "bygning"],
        rader: [ [2, "R05", "Kjemi"], [1, "R01", "Ifi"], [1, "R03", "Fysikk"] ] }
    ],
    merknad: "Radene og kolonnene står i en annen rekkefølge, men hver rad har de samme parene (attributt, verdi). Det er samme relasjon."
  };

  IN.fig["bg-mengde-multimengde"] = {
    tittel: "Bygningene i Rom som multimengde i SQL og som mengde med DISTINCT",
    tabeller: [
      { navn: "SELECT bygning FROM Rom", kolonner: ["bygning"],
        rader: [ ["Ifi"], ["Ifi"], ["Fysikk"], ["Fysikk"], ["Kjemi"] ],
        marks: { rader: { 0: "grp1", 1: "grp1", 2: "grp2", 3: "grp2" } } },
      { navn: "SELECT DISTINCT bygning FROM Rom", kolonner: ["bygning"],
        rader: [ ["Ifi"], ["Fysikk"], ["Kjemi"] ] }
    ],
    merknad: "Til venstre en multimengde: Ifi og Fysikk står to ganger hver. Til høyre en mengde, slik relasjonsmodellen krever: hver rad én gang."
  };

  IN.fig["bg-nokler"] = {
    tittel: "Rom og Booking med supernøkkel, kandidatnøkler, primærnøkkel og fremmednøkkel",
    tabeller: [
      { navn: "Rom", kolonner: [ { navn: "romkode", pk: true }, "bygning", "romnr", "etasje" ],
        rader: [ ["R01", "Ifi", "1101", 1], ["R03", "Fysikk", "1101", 1], ["R04", "Fysikk", "3110", 3] ] },
      { navn: "Booking", kolonner: [ { navn: "romkode", pk: true, fk: "Rom" }, { navn: "dato", pk: true }, "emne" ],
        rader: [ ["R01", "2026-12-01", "IN2090"], ["R03", "2026-12-01", "IN2010"] ] }
    ],
    skjema: "SN: {romkode, etasje}, {bygning, romnr, etasje}, … (alt som inneholder en KN)\n" +
            "KN: {romkode} og {bygning, romnr}\n" +
            "PN: {romkode}   (den KN-en vi velger, markert i tabellen)\n" +
            "FN: Booking.romkode → Rom(romkode)",
    merknad: "romnr 1101 finnes i to bygninger, så romnr alene er ingen nøkkel, men {bygning, romnr} er det. Pilen i Booking viser fremmednøkkelen."
  };

  IN.fig["bg-lovlig-tilstand"] = {
    tittel: "Rom med et nytt, lovlig rom R06 som har samme bygning og etasje som R01",
    tabeller: [
      { navn: "Rom", kolonner: ["romkode", "bygning", "romnr", "etasje", "plasser"],
        rader: [ ["R01", "Ifi", "1101", 1, 40], ["R02", "Ifi", "2269", 2, 40], ["R06", "Ifi", "1205", 1, 30] ],
        marks: { rader: { 2: "new" }, celler: { "0,1": "hit", "0,3": "hit", "2,1": "hit", "2,3": "hit" } } }
    ],
    merknad: "R06 er et tenkt rom i første etasje på Ifi, og det er helt lovlig. Da har to rader like verdier i {bygning, etasje}, så den mengden er ingen nøkkel."
  };

  IN.fig["bg-fn-booking"] = {
    tittel: "Rom og Booking: R01 står to ganger i Booking, og R07 finnes ikke i Rom",
    tabeller: [
      { navn: "Rom", kolonner: [ { navn: "romkode", pk: true }, "bygning" ],
        rader: [ ["R01", "Ifi"], ["R02", "Ifi"], ["R03", "Fysikk"] ],
        marks: { celler: { "0,0": "hit" } } },
      { navn: "Booking", kolonner: [ { navn: "romkode", pk: true, fk: "Rom" }, { navn: "dato", pk: true }, "emne" ],
        rader: [ ["R01", "2026-12-01", "IN2090"], ["R03", "2026-12-01", "IN2010"], ["R07", "2026-12-02", "IN2090"], ["R01", "2026-12-02", "IN1000"] ],
        marks: { rader: { 2: "drop" }, celler: { "0,0": "hit", "3,0": "hit" } } }
    ],
    merknad: "R01 to ganger i Booking er lov, fordi R01 finnes (én gang) i Rom. R07 finnes ikke i Rom, så den raden bryter fremmednøkkelen."
  };
})();
