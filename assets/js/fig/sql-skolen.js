/* ============================================================
   IN2090 guide · fig/sql-skolen.js
   Illustrasjoner til sql-skolen.html. Tegnes der teksten har <div data-fig="id"></div> (core.js IN.tegnFigurer).
   Alle tabellene bruker biblioteksdatabasen fra data-sql.js. NULL skrives null.
   Klassisk script, lastes etter core.js og viz-relation.js.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  IN.fig = IN.fig || {};
  function m(s) { return '<span class="mono">' + s + "</span>"; }

  /* ---- Begrepslista: skrevet og logisk rekkefølge ---- */
  IN.fig["sqlskolen-rekkefolge"] = {
    tittel: "To lister side om side: rekkefølgen klausulene skrives i, og rekkefølgen de utføres i",
    tabeller: [
      { navn: "skrives slik", kolonner: ["nr", "klausul"],
        rader: [[1, "SELECT"], [2, "FROM"], [3, "WHERE"], [4, "GROUP BY"], [5, "HAVING"], [6, "ORDER BY"]],
        marks: { rader: { 0: "hit" } } },
      { navn: "utføres slik", kolonner: ["nr", "klausul"],
        rader: [[1, "FROM"], [2, "WHERE"], [3, "GROUP BY"], [4, "HAVING"], [5, "SELECT"], [6, "ORDER BY"]],
        marks: { rader: { 4: "hit" } } }
    ],
    merknad: "SELECT skrives først, men utføres etter FROM, WHERE, GROUP BY og HAVING. Et AS-navn fra SELECT finnes derfor i ORDER BY, men ikke i WHERE eller HAVING. (Forenklet, uten DISTINCT og LIMIT. Lysarkene viser skriverekkefølgen; evalueringsrekkefølgen er vår oppsummering.)"
  };

  /* ---- Begrepslista: indre og ytre join ---- */
  IN.fig["sqlskolen-indre-ytre"] = {
    tittel: "forfatter INNER JOIN bok og forfatter LEFT JOIN bok side om side",
    tabeller: [
      { navn: "INNER JOIN", kolonner: ["f.navn", "b.tittel"],
        rader: [["Ibsen", "Et dukkehjem"], ["Ibsen", "Peer Gynt"], ["Undset", "Kristin Lavransdatter"], ["Woolf", "Mrs Dalloway"], ["Lindgren", "Brødrene Løvehjerte"]] },
      { navn: "LEFT JOIN", kolonner: ["f.navn", "b.tittel"],
        rader: [["Ibsen", "Et dukkehjem"], ["Ibsen", "Peer Gynt"], ["Undset", "Kristin Lavransdatter"], ["Woolf", "Mrs Dalloway"], ["Lindgren", "Brødrene Løvehjerte"], ["Ferrante", null]],
        marks: { rader: { 5: "new" } } }
    ],
    merknad: "Ferrante har ingen bøker. Den indre joinen mister Ferrante, mens LEFT JOIN beholder raden med NULL der boka skulle stått."
  };

  /* ---- Les spørringen: «minst ett» mot «alle» ---- */
  IN.fig["sqlskolen-minst-en-alle"] = {
    tittel: "Hver låner med antall lån og leverte lån, og om «minst ett levert» og «alle levert» er sant",
    tabeller: [
      { navn: "lånerne", kolonner: ["navn", "lån", "levert", "minst ett levert", "alle levert"],
        rader: [["Ada", 2, 1, "TRUE", "FALSE"], ["Bo", 1, 1, "TRUE", "TRUE"], ["Cato", 2, 1, "TRUE", "FALSE"], ["Dina", 0, 0, "FALSE", "TRUE"], ["Ibsen", 1, 0, "FALSE", "FALSE"]],
        marks: { rader: { 0: "hit" } } }
    ],
    merknad: "Spørringen svarer på «minst ett levert»: Ada, Bo og Cato. Ada har ett lån ute, så «alle levert» er usant for Ada. Dina har ingen lån, så «alle levert» er tomt sant for Dina."
  };

  /* ---- Les spørringen: NOT EXISTS og forfattere uten bøker ---- */
  IN.fig["sqlskolen-not-exists-tom"] = {
    tittel: "Hver forfatter med bøkene sine fra 1900 eller senere, og verdien av NOT EXISTS",
    tabeller: [
      { navn: "forfatter", kolonner: ["navn", "bøker fra 1900 eller senere", "NOT EXISTS"],
        rader: [["Ibsen", "ingen (1867, 1879)", "TRUE"], ["Undset", "Kristin Lavransdatter", "FALSE"], ["Woolf", "Mrs Dalloway", "FALSE"],
          ["Lindgren", "Brødrene Løvehjerte", "FALSE"], ["Ferrante", "ingen (har ingen bøker)", "TRUE"]],
        marks: { rader: { 0: "keep", 1: "drop", 2: "drop", 3: "drop", 4: "keep" } } }
    ],
    merknad: "Delspørringen leter etter en bok fra 1900 eller senere. For Ibsen og Ferrante finner den ingenting, så begge kommer med. Ferrante har ingen bøker i det hele tatt, så «alle bøkene er fra før 1900» er tomt sant."
  };

  /* ---- Les spørringen: LEFT JOIN og WHERE u.levert IS NULL ---- */
  IN.fig["sqlskolen-left-levert-null"] = {
    tittel: "Resultatet av bok LEFT JOIN utlån, med radene der u.levert er NULL markert",
    tabeller: [
      { navn: "bok LEFT JOIN utlån", kolonner: ["b.tittel", "u.dato", "u.levert"],
        rader: [["Et dukkehjem", "2026-09-01", "2026-09-10"], ["Et dukkehjem", "2026-10-01", null], ["Peer Gynt", "2026-09-05", null],
          ["Kristin Lavransdatter", "2026-10-03", null], ["Mrs Dalloway", "2026-09-07", "2026-09-20"], ["Brødrene Løvehjerte", "2026-10-02", "2026-10-15"],
          ["Folkeeventyr", null, null]],
        marks: { rader: { 0: "drop", 1: "keep", 2: "keep", 3: "keep", 4: "drop", 5: "drop", 6: "keep" }, celler: { "6,2": "hit" } } }
    ],
    merknad: "Tre lån er ute og har " + m("levert") + " lik NULL. Folkeeventyr er aldri lånt, og LEFT JOIN fyller lånekolonnene med NULL. Da slipper den også gjennom WHERE."
  };

  /* ---- Finn feilen: kolonne som verken er gruppert eller aggregert ---- */
  IN.fig["sqlskolen-ugruppert"] = {
    tittel: "Lånene gruppert per låner, med titlene i hver gruppe",
    tabeller: [
      { navn: "GROUP BY l.lid, l.navn", kolonner: ["l.navn", "b.tittel"],
        rader: [["Ada", "Et dukkehjem"], ["Ada", "Peer Gynt"], ["Bo", "Mrs Dalloway"], ["Cato", "Et dukkehjem"], ["Cato", "Brødrene Løvehjerte"], ["Ibsen", "Kristin Lavransdatter"]],
        marks: { rader: { 0: "grp1", 1: "grp1", 2: "grp2", 3: "grp3", 4: "grp3", 5: "grp4" } } }
    ],
    merknad: "Hver farge blir én rad i svaret. Adas gruppe har to titler, og det er bare plass til én. PostgreSQL avviser derfor spørringen uansett data, fordi en gruppe kan ha flere titler."
  };

  /* ---- Linjeleser «WHERE og HAVING»: rader mot grupper ---- */
  IN.fig["sqlskolen-where-having"] = {
    tittel: "WHERE kaster rader før grupperingen, HAVING kaster grupper etter tellingen",
    tabeller: [
      { navn: "WHERE b.år < 1950", kolonner: ["f.navn", "b.tittel", "b.år"],
        rader: [["Ibsen", "Et dukkehjem", 1879], ["Ibsen", "Peer Gynt", 1867], ["Undset", "Kristin Lavransdatter", 1920], ["Woolf", "Mrs Dalloway", 1925], ["Lindgren", "Brødrene Løvehjerte", 1973]],
        marks: { rader: { 0: "keep", 1: "keep", 2: "keep", 3: "keep", 4: "drop" } } },
      { navn: "HAVING count(*) >= 2", kolonner: ["f.navn", "count(*)"],
        rader: [["Ibsen", 2], ["Undset", 1], ["Woolf", 1]],
        marks: { rader: { 0: "keep", 1: "drop", 2: "drop" } } }
    ],
    merknad: "WHERE ser på én bok om gangen og kaster Brødrene Løvehjerte. HAVING ser på én forfatter om gangen og beholder bare Ibsen."
  };
})();
