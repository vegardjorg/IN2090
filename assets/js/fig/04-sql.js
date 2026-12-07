/* ============================================================
   IN2090 guide · fig/04-sql.js
   Illustrasjoner til 04-sql.html. Tegnes der teksten har <div data-fig="id"></div> (core.js IN.tegnFigurer).
   Alle tabellene bruker biblioteksdatabasen fra data-sql.js. NULL skrives null.
   Klassisk script, lastes etter core.js og viz-relation.js.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  IN.fig = IN.fig || {};
  function m(s) { return '<span class="mono">' + s + "</span>"; }

  /* ---- Anatomi: skrevet mot logisk rekkefølge ---- */
  IN.fig["sql-rekkefolge"] = {
    tittel: "To lister side om side: rekkefølgen klausulene skrives i, og rekkefølgen de utføres i",
    tabeller: [
      { navn: "skrives slik", kolonner: ["nr", "klausul"],
        rader: [[1, "SELECT"], [2, "FROM"], [3, "WHERE"], [4, "GROUP BY"], [5, "HAVING"], [6, "ORDER BY"], [7, "LIMIT, OFFSET"]],
        marks: { rader: { 0: "hit" } } },
      { navn: "utføres slik", kolonner: ["nr", "klausul"],
        rader: [[1, "FROM"], [2, "WHERE"], [3, "GROUP BY, HAVING"], [4, "SELECT"], [5, "DISTINCT"], [6, "ORDER BY"], [7, "LIMIT, OFFSET"]],
        marks: { rader: { 3: "hit" } } }
    ],
    merknad: "SELECT står øverst når du skriver, men utføres først etter FROM, WHERE, GROUP BY og HAVING. Derfor finnes et AS-navn i ORDER BY, men ikke i WHERE."
  };

  /* ---- Anatomi: sted != 'Oslo' og Dina ---- */
  IN.fig["sql-ulik-oslo-null"] = {
    tittel: "Tabellen låner med betingelsen sted != 'Oslo' regnet ut for hver rad",
    tabeller: [
      { navn: "WHERE sted != 'Oslo'", kolonner: ["navn", "sted", "sted != 'Oslo'"],
        rader: [["Ada", "Oslo", "FALSE"], ["Bo", "Bergen", "TRUE"], ["Cato", "Oslo", "FALSE"], ["Dina", null, null], ["Ibsen", "Skien", "TRUE"]],
        marks: { rader: { 0: "drop", 1: "keep", 2: "drop", 3: "drop", 4: "keep" } } }
    ],
    merknad: "Dina får NULL, ikke TRUE, og faller ut sammen med dem som bor i Oslo. Svaret er Bo og Ibsen."
  };

  /* ---- Anatomi (sant/usant): OR med NULL ---- */
  IN.fig["sql-or-null"] = {
    tittel: "Tabellen bok med sider > 200, fid = 1 og OR regnet ut for hver rad",
    tabeller: [
      { navn: "WHERE sider > 200 OR fid = 1", kolonner: ["tittel", "sider", "fid", "sider > 200", "fid = 1", "OR"],
        rader: [["Et dukkehjem", 120, 1, "FALSE", "TRUE", "TRUE"], ["Peer Gynt", 250, 1, "TRUE", "TRUE", "TRUE"],
          ["Kristin Lavransdatter", 1000, 2, "TRUE", "FALSE", "TRUE"], ["Mrs Dalloway", 200, 3, "FALSE", "FALSE", "FALSE"],
          ["Brødrene Løvehjerte", 230, 4, "TRUE", "FALSE", "TRUE"], ["Folkeeventyr", null, null, null, null, null]],
        marks: { rader: { 0: "keep", 1: "keep", 2: "keep", 3: "drop", 4: "keep", 5: "drop" } } }
    ],
    merknad: "Én TRUE er nok for OR. Folkeeventyr har NULL i begge leddene, og " + m("NULL OR NULL") + " er NULL. Fire rader er igjen."
  };

  /* ---- Join: naturlig selvjoin og Dina ---- */
  IN.fig["sql-natural-selv-null"] = {
    tittel: "Tabellen låner joinet naturlig med seg selv: hver rad sammenlignes med seg selv på alle kolonnene",
    tabeller: [
      { navn: "låner NATURAL JOIN låner AS l2", kolonner: ["lid", "navn", "sted", "sted = sted"],
        rader: [[1, "Ada", "Oslo", "TRUE"], [2, "Bo", "Bergen", "TRUE"], [3, "Cato", "Oslo", "TRUE"], [4, "Dina", null, null], [5, "Ibsen", "Skien", "TRUE"]],
        marks: { rader: { 0: "keep", 1: "keep", 2: "keep", 3: "drop", 4: "keep" } } }
    ],
    merknad: "Hver rad møter bare seg selv. For Dina blir " + m("NULL = NULL") + " NULL, så Dina er ikke lik seg selv. 4 rader."
  };

  /* ---- Join: hvem som mangler partner i en indre join ---- */
  IN.fig["sql-indre-uten-partner"] = {
    tittel: "Tabellene forfatter og bok side om side, med radene uten partner markert",
    tabeller: [
      { navn: "forfatter", kolonner: [{ navn: "fid", pk: true }, "navn"],
        rader: [[1, "Ibsen"], [2, "Undset"], [3, "Woolf"], [4, "Lindgren"], [5, "Ferrante"]],
        marks: { rader: { 4: "drop" } } },
      { navn: "bok", kolonner: [{ navn: "bid", pk: true }, "tittel", { navn: "fid", fk: "forfatter" }],
        rader: [[10, "Et dukkehjem", 1], [11, "Peer Gynt", 1], [12, "Kristin Lavransdatter", 2], [13, "Mrs Dalloway", 3], [14, "Brødrene Løvehjerte", 4], [15, "Folkeeventyr", null]],
        marks: { rader: { 5: "drop" } } }
    ],
    merknad: "Ingen bok har fid 5, så Ferrante har ingen partner. Folkeeventyr har fid NULL, som ikke er lik noen fid. Begge faller ut av en indre join."
  };

  /* ---- DISTINCT: en join gir samme låner flere ganger ---- */
  IN.fig["sql-distinct-join"] = {
    tittel: "Lånere som har lånt en Ibsen-bok, før og etter DISTINCT",
    tabeller: [
      { navn: "uten DISTINCT", kolonner: ["l.navn", "b.tittel"],
        rader: [["Ada", "Et dukkehjem"], ["Ada", "Peer Gynt"], ["Cato", "Et dukkehjem"]],
        marks: { rader: { 0: "grp1", 1: "grp1", 2: "grp2" } } },
      { navn: "SELECT DISTINCT l.navn", kolonner: ["navn"], rader: [["Ada"], ["Cato"]] }
    ],
    merknad: "Joinen gir én rad per Ibsen-lån, og Ada har to. Spør oppgaven etter «hvilke lånere», fjerner DISTINCT den ekstra Ada-raden."
  };

  /* ---- DISTINCT (quiz): LIMIT 3 OFFSET 4 ---- */
  IN.fig["sql-limit-offset-quiz"] = {
    tittel: "Bøkene sortert på år, med de fire første hoppet over av OFFSET 4",
    tabeller: [
      { navn: "ORDER BY år LIMIT 3 OFFSET 4", kolonner: ["nr", "tittel", "år"],
        rader: [[1, "Folkeeventyr", 1841], [2, "Peer Gynt", 1867], [3, "Et dukkehjem", 1879], [4, "Kristin Lavransdatter", 1920], [5, "Mrs Dalloway", 1925], [6, "Brødrene Løvehjerte", 1973]],
        marks: { rader: { 0: "drop", 1: "drop", 2: "drop", 3: "drop", 4: "keep", 5: "keep" } } }
    ],
    merknad: "OFFSET 4 hopper over rad 1–4. Bare to rader er igjen, så LIMIT 3 får ikke tatt tre."
  };

  /* ---- Skranker: CHECK slipper gjennom NULL ---- */
  IN.fig["sql-check-null"] = {
    tittel: "CHECK (sider > 0) prøvd på tre verdier: 120, 0 og NULL",
    tabeller: [
      { navn: "CHECK (sider > 0)", kolonner: ["sider", "sider > 0", "databasen"],
        rader: [[120, "TRUE", "godtar"], [0, "FALSE", "avviser"], [null, null, "godtar"]],
        marks: { rader: { 0: "keep", 1: "drop", 2: "keep" } } }
    ],
    merknad: "CHECK avviser bare FALSE. NULL er ikke FALSE, så raden slipper gjennom. Skal NULL stoppes, trengs NOT NULL i tillegg."
  };

  /* ---- Skranker: sammensatt primærnøkkel ---- */
  IN.fig["sql-pk-sammensatt"] = {
    tittel: "Tabellen utlån, der samme bok og samme låner går igjen, men kombinasjonen (bid, lid, dato) er unik",
    tabeller: [
      { navn: "utlån", kolonner: [{ navn: "bid", pk: true, fk: "bok" }, { navn: "lid", pk: true, fk: "låner" }, { navn: "dato", pk: true }],
        rader: [[10, 1, "2026-09-01"], [11, 1, "2026-09-05"], [13, 2, "2026-09-07"], [10, 3, "2026-10-01"], [14, 3, "2026-10-02"], [12, 5, "2026-10-03"]],
        marks: { celler: { "0,0": "hit", "3,0": "hit" } } }
    ],
    merknad: "Bok 10 er lånt to ganger, av Ada og av Cato. Med UNIQUE eller PRIMARY KEY på " + m("bid") + " alene ville det andre lånet blitt avvist. Det er kombinasjonen av alle tre som må være unik."
  };

  /* ---- Skranker: fremmednøkkel hindrer sletting ---- */
  IN.fig["sql-fk-slett"] = {
    tittel: "Tabellene forfatter og bok: hvilke bøker som peker på Ibsen og på Ferrante",
    tabeller: [
      { navn: "forfatter", kolonner: [{ navn: "fid", pk: true }, "navn"],
        rader: [[1, "Ibsen"], [2, "Undset"], [3, "Woolf"], [4, "Lindgren"], [5, "Ferrante"]],
        marks: { rader: { 0: "hit", 4: "drop" } } },
      { navn: "bok", kolonner: [{ navn: "bid", pk: true }, "tittel", { navn: "fid", fk: "forfatter" }],
        rader: [[10, "Et dukkehjem", 1], [11, "Peer Gynt", 1], [12, "Kristin Lavransdatter", 2], [13, "Mrs Dalloway", 3], [14, "Brødrene Løvehjerte", 4], [15, "Folkeeventyr", null]],
        marks: { rader: { 0: "hit", 1: "hit" } } }
    ],
    merknad: "Bok 10 og 11 peker på fid 1, så Ibsen kan ikke slettes. Ingen bok peker på fid 5, så Ferrante kan slettes."
  };

  /* ---- Skranker (Går denne gjennom?): UNIQUE (tittel, år) ---- */
  IN.fig["sql-unique-par"] = {
    tittel: "UNIQUE (tittel, år): en rad som finnes, og fire forsøk på å sette inn nye rader",
    tabeller: [
      { navn: "bok: tittel og år", kolonner: ["tittel", "år", "databasen"],
        rader: [["Peer Gynt", 1867, "finnes fra før"], ["Peer Gynt", 1867, "avviser"], ["Peer Gynt", 1876, "godtar"], ["Notatbok", null, "godtar"], ["Notatbok", null, "godtar"]],
        marks: { rader: { 1: "drop", 2: "new", 3: "new", 4: "new" } } }
    ],
    merknad: "Skranken ser på paret. Bare et par som er helt likt et annet, avvises. To par med NULL regnes ikke som like. (Det er PostgreSQL-regelen; lysarkene sier ikke noe om NULL i UNIQUE.)"
  };

  /* ---- Endring: transaksjon som rulles tilbake ---- */
  IN.fig["sql-transaksjon-check"] = {
    tittel: "De tre radene i transaksjonen, med CHECK (length(ord) >= 3) regnet ut, der den siste er byttet til 'ok'",
    tabeller: [
      { navn: "INSERT INTO emneord", kolonner: ["bid", "ord", "length(ord) >= 3"],
        rader: [[11, "drama", "TRUE"], [14, "eventyr", "TRUE"], [14, "ok", "FALSE"]],
        marks: { rader: { 0: "drop", 1: "drop", 2: "drop" }, celler: { "2,2": "hit" } } }
    ],
    merknad: "Bare den siste raden bryter CHECK, men hele transaksjonen rulles tilbake. Ingen av radene blir lagret, og tabellen finnes ikke etterpå."
  };

  /* ---- Endring: UPDATE uten WHERE og NULL + 10 ---- */
  IN.fig["sql-update-null"] = {
    tittel: "Tabellen bok før og etter UPDATE bok SET sider = sider + 10",
    tabeller: [
      { navn: "bok før og etter", kolonner: ["tittel", "sider før", "sider etter"],
        rader: [["Et dukkehjem", 120, 130], ["Peer Gynt", 250, 260], ["Kristin Lavransdatter", 1000, 1010], ["Mrs Dalloway", 200, 210], ["Brødrene Løvehjerte", 230, 240], ["Folkeeventyr", null, null]],
        marks: { rader: { 5: "hit" } } }
    ],
    merknad: "Uten WHERE berøres alle seks radene. Folkeeventyr har NULL både før og etter, fordi " + m("NULL + 10") + " er NULL."
  };
})();
