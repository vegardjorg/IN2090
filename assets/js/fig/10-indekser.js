/* ============================================================
   IN2090 guide · fig/10-indekser.js
   Illustrasjoner til 10-indekser.html. Tegnes der teksten har <div data-fig="id"></div> (core.js IN.tegnFigurer).
   Data er de samme radene som i demoen (side-indekser.js: vare(vnr, navn, pris), tre rader per blokk).
   Indeksen vises som en sortert liste med pekere, ikke som et tre.
   Klassisk script, lastes etter core.js og viz-relation.js.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  IN.fig = IN.fig || {};

  /* Likhetssøk: slå opp i den sorterte indeksen og følg pekerne */
  IN.fig["ix-peker"] = {
    tittel: "Utdrag av en indeks på pris: sorterte verdier med pekere til radene i tabellen vare",
    tabeller: [
      { navn: "indeks på pris (utdrag)", kolonner: ["pris", "peker"],
        rader: [[40, "vnr 8, blokk 3"], [45, "vnr 1, blokk 1"], [45, "vnr 12, blokk 4"], [50, "vnr 13, blokk 5"], [55, "vnr 3, blokk 1"]],
        marks: { rader: { 1: "hit", 2: "hit" } } },
      { navn: "vare (blokk 1 og 4)", kolonner: [{ navn: "vnr", pk: true }, "navn", "pris", "blokk"],
        rader: [[1, "Kaffe", 45, 1], [2, "Te", 30, 1], [3, "Kakao", 55, 1], [10, "Eple", 10, 4], [11, "Pære", 15, 4], [12, "Banan", 45, 4]],
        marks: { rader: { 0: "hit", 5: "hit" } } }
    ],
    merknad: "<span class=\"mono\">WHERE pris = 45</span>: verdiene i indeksen ligger sortert, så begge 45-ene står ved siden av hverandre. Pekerne sender databasen rett til blokk 1 og blokk 4. De andre blokkene leses ikke."
  };

  /* Intervall: sortert rekkefølge mot hash-adresser */
  IN.fig["ix-intervall-hash"] = {
    tittel: "pris BETWEEN 10 AND 15 i et B-tre-løv og i en hash-indeks med h(pris) = pris mod 7",
    tabeller: [
      { navn: "B-tre, løv 1 (sortert)", kolonner: ["pris", "peker"],
        rader: [[10, "vnr 10"], [12, "vnr 17"], [15, "vnr 11"], [18, "vnr 15"], [20, "vnr 4"], [22, "vnr 16"]],
        marks: { rader: { 0: "hit", 1: "hit", 2: "hit" } } },
      { navn: "hash: adresse = pris mod 7", kolonner: ["adresse", "priser der"],
        rader: [[0, "28, 35"], [1, "15, 22, 50"], [2, "30"], [3, "10, 45, 45"], [4, "18, 25, 60"], [5, "12, 40, 75"], [6, "20, 55, 90"]],
        marks: { rader: { 1: "hit", 3: "hit", 5: "hit" } } }
    ],
    merknad: "I B-treet ligger 10, 12 og 15 rett etter hverandre. I hashen havner de på adresse 3, 5 og 1, og 11, 13 og 14 må også slås opp (adresse 4, 6 og 0) for å se om de finnes."
  };

  /* Skriving: én INSERT gir to skrivinger */
  IN.fig["ix-insert-kostnad"] = {
    tittel: "INSERT av en ny vare skriver både i tabellen og i indeksen på pris",
    sql: "INSERT INTO vare VALUES (19, 'Kanel', 33);",
    tabeller: [
      { navn: "vare (slutten av tabellen)", kolonner: [{ navn: "vnr", pk: true }, "navn", "pris"],
        rader: [[16, "Sukker", 22], [17, "Salt", 12], [18, "Honning", 75], [19, "Kanel", 33]], marks: { rader: { 3: "new" } } },
      { navn: "indeks på pris (utdrag)", kolonner: ["pris", "peker"],
        rader: [[28, "vnr 14"], [30, "vnr 2"], [33, "vnr 19"], [35, "vnr 5"], [40, "vnr 8"]], marks: { rader: { 2: "new" } } }
    ],
    merknad: "Tabellen får raden der det er plass, men i indeksen må 33 inn på riktig sortert plass. Hver indeks på tabellen må oppdateres slik ved hver endring."
  };

  /* Indeks over to kolonner */
  IN.fig["ix-flerkolonne"] = {
    tittel: "Én indeks over (kategori, pris): sortert på kategori, og på pris innenfor hver kategori",
    tabeller: [
      { navn: "indeks på vare(kategori, pris)", kolonner: ["kategori", "pris", "peker"],
        rader: [["drikke", 25, "vnr 9"], ["drikke", 30, "vnr 2"], ["drikke", 45, "vnr 1"], ["meieri", 20, "vnr 4"], ["meieri", 60, "vnr 7"], ["meieri", 90, "vnr 6"]],
        marks: { rader: { 0: "grp1", 1: "grp1", 2: "grp1", 3: "grp2", 4: "grp2", 5: "grp2" } } }
    ],
    merknad: "Én indeks der hver oppføring er et par av verdier. I et B-tre ligger parene sortert: først på kategori, så på pris innenfor hver kategori. (Kategoriene er laget for eksempelet. Forelesningen sier bare at indeksen er over begge kolonnene samtidig.)"
  };
})();
