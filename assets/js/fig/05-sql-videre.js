/* ============================================================
   IN2090 guide · fig/05-sql-videre.js
   Illustrasjoner til 05-sql-videre.html. Tegnes der teksten har <div data-fig="id"></div> (core.js IN.tegnFigurer).
   Alle tabellene bruker biblioteksdatabasen fra data-sql.js. NULL skrives null.
   Klassisk script, lastes etter core.js og viz-relation.js.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  IN.fig = IN.fig || {};
  function m(s) { return '<span class="mono">' + s + "</span>"; }

  /* ---- Aggregering: WHERE ser rader, HAVING ser grupper ---- */
  IN.fig["sqlv-rader-mot-grupper"] = {
    tittel: "Samme data to ganger: fem rader slik WHERE ser dem, og fire grupper slik HAVING ser dem",
    tabeller: [
      { navn: "WHERE: én rad om gangen", kolonner: ["f.navn", "b.tittel"],
        rader: [["Ibsen", "Et dukkehjem"], ["Ibsen", "Peer Gynt"], ["Undset", "Kristin Lavransdatter"], ["Woolf", "Mrs Dalloway"], ["Lindgren", "Brødrene Løvehjerte"]],
        marks: { rader: { 0: "grp1", 1: "grp1", 2: "grp2", 3: "grp3", 4: "grp4" } } },
      { navn: "HAVING: én gruppe om gangen", kolonner: ["f.navn", "count(*)"],
        rader: [["Ibsen", 2], ["Undset", 1], ["Woolf", 1], ["Lindgren", 1]],
        marks: { rader: { 0: "grp1", 1: "grp2", 2: "grp3", 3: "grp4" } } }
    ],
    merknad: "WHERE får én rad om gangen, og en rad har ingen " + m("count(*)") + ". HAVING får en hel gruppe, og da er tellingen ferdig."
  };

  /* ---- Aggregering: avg hopper over NULL ---- */
  IN.fig["sqlv-avg-null"] = {
    tittel: "Kolonnen sider i bok, der Folkeeventyr har NULL",
    tabeller: [
      { navn: "bok", kolonner: ["tittel", "sider"],
        rader: [["Et dukkehjem", 120], ["Peer Gynt", 250], ["Kristin Lavransdatter", 1000], ["Mrs Dalloway", 200], ["Brødrene Løvehjerte", 230], ["Folkeeventyr", null]],
        marks: { rader: { 5: "hit" } } }
    ],
    merknad: "Summen er 1800. " + m("avg(sider)") + " deler på de 5 verdiene og gir 360. " + m("sum(sider) / count(*)") + " deler på alle 6 radene og gir 300."
  };

  /* ---- Delspørringer: IN gir ikke ekstra kopier ---- */
  IN.fig["sqlv-in-mot-join"] = {
    tittel: "Lånere med et Ibsen-lån: svaret fra en join og svaret fra IN side om side",
    tabeller: [
      { navn: "med join", kolonner: ["l.navn", "b.tittel"],
        rader: [["Ada", "Et dukkehjem"], ["Ada", "Peer Gynt"], ["Cato", "Et dukkehjem"]],
        marks: { rader: { 0: "grp1", 1: "grp1", 2: "grp2" } } },
      { navn: "med IN", kolonner: ["navn"], rader: [["Ada"], ["Cato"]] }
    ],
    merknad: "Joinen gir én rad per Ibsen-lån, så Ada kommer to ganger. IN sjekker hver låner én gang, og svaret får ingen kopier."
  };

  /* ---- Delspørringer: uten korrelasjon ---- */
  IN.fig["sqlv-ukorrelert"] = {
    tittel: "Forfatterne med NOT EXISTS (SELECT * FROM bok) uten koblingen b.fid = f.fid",
    tabeller: [
      { navn: "WHERE NOT EXISTS (SELECT * FROM bok)", kolonner: ["fid", "navn", "bøker funnet", "NOT EXISTS"],
        rader: [[1, "Ibsen", 6, "FALSE"], [2, "Undset", 6, "FALSE"], [3, "Woolf", 6, "FALSE"], [4, "Lindgren", 6, "FALSE"], [5, "Ferrante", 6, "FALSE"]],
        marks: { rader: { 0: "drop", 1: "drop", 2: "drop", 3: "drop", 4: "drop" } } }
    ],
    merknad: "Uten koblingen finner delspørringen alle 6 bøkene for hver forfatter, også for Ferrante. NOT EXISTS blir FALSE overalt, og svaret blir tomt."
  };

  /* ---- WITH: LIMIT 1 mot max ---- */
  IN.fig["sqlv-limit-mot-max"] = {
    tittel: "Antall lån per låner, filtrert med LIMIT 1 og med max",
    tabeller: [
      { navn: "ORDER BY antall DESC LIMIT 1", kolonner: ["navn", "antall"],
        rader: [["Ada", 2], ["Cato", 2], ["Bo", 1], ["Ibsen", 1]],
        marks: { rader: { 0: "hit", 1: "hit", 2: "drop", 3: "drop" } }, caption: "bare én av de to markerte radene kommer med" },
      { navn: "WHERE antall = max (2)", kolonner: ["navn", "antall"],
        rader: [["Ada", 2], ["Bo", 1], ["Cato", 2], ["Ibsen", 1]],
        marks: { rader: { 0: "keep", 1: "drop", 2: "keep", 3: "drop" } } }
    ],
    merknad: "Ada og Cato har begge 2. LIMIT 1 klipper etter første rad, og det er ikke bestemt om Ada eller Cato står først. Med max kommer begge med."
  };

  /* ---- Ytre join: count(*) mot count(b.bid) ---- */
  IN.fig["sqlv-count-stjerne"] = {
    tittel: "Resultatet av forfatter LEFT JOIN bok, og tellingen per forfatter med count(*) og count(b.bid)",
    tabeller: [
      { navn: "forfatter LEFT JOIN bok", kolonner: ["f.navn", "b.bid"],
        rader: [["Ibsen", 10], ["Ibsen", 11], ["Undset", 12], ["Woolf", 13], ["Lindgren", 14], ["Ferrante", null]],
        marks: { rader: { 5: "new" } } },
      { navn: "GROUP BY f.fid, f.navn", kolonner: ["navn", "count(*)", "count(b.bid)"],
        rader: [["Ibsen", 2, 2], ["Undset", 1, 1], ["Woolf", 1, 1], ["Lindgren", 1, 1], ["Ferrante", 1, 0]],
        marks: { celler: { "4,1": "hit", "4,2": "hit" } } }
    ],
    merknad: "Ferrante har én rad, med NULL i " + m("b.bid") + ". " + m("count(*)") + " teller raden og gir 1. " + m("count(b.bid)") + " hopper over NULL og gir 0."
  };

  /* ---- Ytre join: to LEFT JOIN-er ---- */
  IN.fig["sqlv-to-left-join"] = {
    tittel: "Mellomtabellen etter låner LEFT JOIN utlån LEFT JOIN ibsen_bok",
    tabeller: [
      { navn: "etter to LEFT JOIN-er", kolonner: ["l.navn", "u.bid", "i.bid"],
        rader: [["Ada", 10, 10], ["Ada", 11, 11], ["Bo", 13, null], ["Cato", 10, 10], ["Cato", 14, null], ["Dina", null, null], ["Ibsen", 12, null]],
        marks: { rader: { 2: "new", 4: "new", 5: "new", 6: "new" } } }
    ],
    merknad: "De markerte radene har ingen Ibsen-bok og er med bare fordi den andre joinen også er LEFT. En INNER JOIN fjerner dem, og da har Bo, Dina og Ibsen ingen rader igjen å telle."
  };

  /* ---- Ytre join: hvilken side som bevares ---- */
  IN.fig["sqlv-venstre-side"] = {
    tittel: "forfatter LEFT JOIN bok og bok LEFT JOIN forfatter side om side",
    tabeller: [
      { navn: "forfatter LEFT JOIN bok", kolonner: ["f.navn", "b.tittel"],
        rader: [["Ibsen", "Et dukkehjem"], ["Ibsen", "Peer Gynt"], ["Undset", "Kristin Lavransdatter"], ["Woolf", "Mrs Dalloway"], ["Lindgren", "Brødrene Løvehjerte"], ["Ferrante", null]],
        marks: { rader: { 5: "new" } } },
      { navn: "bok LEFT JOIN forfatter", kolonner: ["b.tittel", "f.navn"],
        rader: [["Et dukkehjem", "Ibsen"], ["Peer Gynt", "Ibsen"], ["Kristin Lavransdatter", "Undset"], ["Mrs Dalloway", "Woolf"], ["Brødrene Løvehjerte", "Lindgren"], ["Folkeeventyr", null]],
        marks: { rader: { 5: "new" } } }
    ],
    merknad: "De fem parene er like. Den siste raden kommer fra tabellen til venstre: Ferrante i den første, Folkeeventyr i den andre. Den andre siden fylles ut med NULL."
  };

  /* ---- NULL: sted != 'Oslo' OR sted IS NULL ---- */
  IN.fig["sqlv-ikke-oslo-null"] = {
    tittel: "Tabellen låner med sted != 'Oslo' og sted != 'Oslo' OR sted IS NULL regnet ut for hver rad",
    tabeller: [
      { navn: "låner", kolonner: ["navn", "sted", "sted != 'Oslo'", "… OR sted IS NULL"],
        rader: [["Ada", "Oslo", "FALSE", "FALSE"], ["Bo", "Bergen", "TRUE", "TRUE"], ["Cato", "Oslo", "FALSE", "FALSE"], ["Dina", null, null, "TRUE"], ["Ibsen", "Skien", "TRUE", "TRUE"]],
        marks: { rader: { 3: "hit" } } }
    ],
    merknad: "For Dina gir den første betingelsen NULL, og raden faller ut. Med " + m("OR sted IS NULL") + " blir det " + m("NULL OR TRUE") + ", altså TRUE, og Dina er med."
  };

  /* ---- Mengdeoperatorer: UNION ALL mot UNION ---- */
  IN.fig["sqlv-union-all-poeng"] = {
    tittel: "Adas rader i poeng-tabellen med UNION ALL og med UNION",
    tabeller: [
      { navn: "UNION ALL", kolonner: ["lid", "p"], rader: [[1, 2], [1, 2], [1, 5], [1, 5]],
        caption: "sum: 14" },
      { navn: "UNION", kolonner: ["lid", "p"], rader: [[1, 2], [1, 5]],
        caption: "sum: 7" }
    ],
    merknad: "Ada har to lån, begge av Ibsen, så Ada får to like rader med 2 og to like med 5. UNION fjerner like rader, og summen blir halvparten."
  };

  /* ---- «For alle»: minst ett mot alle ---- */
  IN.fig["sqlv-finnes-mot-alle"] = {
    tittel: "Hver låner med antall lån og leverte lån, og om «minst ett levert» og «alle levert» er sant",
    tabeller: [
      { navn: "lånerne", kolonner: ["navn", "lån", "levert", "minst ett levert", "alle levert"],
        rader: [["Ada", 2, 1, "TRUE", "FALSE"], ["Bo", 1, 1, "TRUE", "TRUE"], ["Cato", 2, 1, "TRUE", "FALSE"], ["Dina", 0, 0, "FALSE", "TRUE"], ["Ibsen", 1, 0, "FALSE", "FALSE"]] }
    ],
    merknad: "«Minst ett levert» gir Ada, Bo og Cato. «Alle levert» gir Bo, og Dina, som ikke har lån. For Dina finnes det ikke noe ulevert lån å vise til, så påstanden er tomt sann."
  };

  /* ---- «For alle»: har lånt alle Ibsen-bøkene ---- */
  IN.fig["sqlv-alle-ibsen"] = {
    tittel: "Hvilke av de to Ibsen-bøkene hver låner har lånt",
    tabeller: [
      { navn: "Ibsen-bøker lånt", kolonner: ["låner", "10 Et dukkehjem", "11 Peer Gynt", "alle?"],
        rader: [["Ada", "TRUE", "TRUE", "TRUE"], ["Bo", "FALSE", "FALSE", "FALSE"], ["Cato", "TRUE", "FALSE", "FALSE"], ["Dina", "FALSE", "FALSE", "FALSE"], ["Ibsen", "FALSE", "FALSE", "FALSE"]],
        marks: { rader: { 0: "keep" }, celler: { "2,2": "hit" } } }
    ],
    merknad: "Den ytre delspørringen leter etter en Ibsen-bok som låneren ikke har lånt, altså en bok der den indre delspørringen ikke finner noe lån, så den indre NOT EXISTS blir TRUE. For Cato finnes Peer Gynt, så Cato faller ut. Bare for Ada finnes ingen slik bok."
  };
})();
