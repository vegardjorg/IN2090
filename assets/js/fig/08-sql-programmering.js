/* ============================================================
   IN2090 guide · fig/08-sql-programmering.js
   Illustrasjoner til 08-sql-programmering.html. Tegnes der teksten har <div data-fig="id"></div> (core.js IN.tegnFigurer).
   Klassisk script, lastes etter core.js og viz-relation.js.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  IN.fig = IN.fig || {};

  var K_UTLAAN = [{ navn: "bid", pk: true, fk: "bok" }, { navn: "lid", pk: true, fk: "låner" }, { navn: "dato", pk: true }, "levert"];
  var K_KONTO = [{ navn: "id", pk: true }, "eier", "saldo"];
  function konto(navn, a, b, marks, caption) {
    return { navn: navn, kolonner: K_KONTO, rader: [[1, "Ada", a], [2, "Bo", b]], marks: marks || {}, caption: caption };
  }

  /* Views: hvilke rader i utlån viewet utlånt_nå bygger på */
  IN.fig["prog-view-utlant-na"] = {
    tittel: "Tabellen utlån og viewet utlånt_nå: bare lån der levert IS NULL blir med i viewet",
    tabeller: [
      { navn: "utlån (tabell)", kolonner: K_UTLAAN,
        rader: [[10, 1, "2026-09-01", "2026-09-10"], [11, 1, "2026-09-05", null], [13, 2, "2026-09-07", "2026-09-20"],
          [10, 3, "2026-10-01", null], [14, 3, "2026-10-02", "2026-10-15"], [12, 5, "2026-10-03", null]],
        marks: { rader: { 0: "drop", 1: "keep", 2: "drop", 3: "keep", 4: "drop", 5: "keep" } } },
      { navn: "utlånt_nå (VIEW)", kolonner: ["navn", "tittel", "dato"],
        rader: [["Ada", "Peer Gynt", "2026-09-05"], ["Cato", "Et dukkehjem", "2026-10-01"], ["Ibsen", "Kristin Lavransdatter", "2026-10-03"]],
        marks: { rader: { 0: "hit" } } }
    ],
    merknad: "Bare de tre lånene der <span class=\"mono\">levert IS NULL</span> blir rader i viewet. Ada (lid 1) har to lån, men Et dukkehjem er levert, så <span class=\"mono\">WHERE navn = 'Ada'</span> gir bare Peer Gynt."
  };

  /* Transaksjoner: ROLLBACK angrer alt siden BEGIN */
  IN.fig["prog-tx-rollback"] = {
    tittel: "Kontoene ved BEGIN, etter to UPDATE-er i økta, og etter ROLLBACK",
    tabeller: [
      konto("1 · ved BEGIN", 50, 200),
      konto("2 · etter begge UPDATE-ene (bare i økta)", 20, 230, { celler: { "0,2": "hit", "1,2": "hit" } }),
      konto("3 · etter ROLLBACK", 50, 200)
    ],
    merknad: "ROLLBACK angrer begge UPDATE-ene, ikke bare den siste. Tabellen er som ved BEGIN."
  };

  /* Consistency: skrankene holder, men summen er feil */
  IN.fig["prog-tx-konsistens"] = {
    tittel: "Overføring uten BEGIN der første UPDATE feiler: Bo får 100 kroner, summen går fra 250 til 350",
    tabeller: [
      konto("før (sum 250)", 50, 200),
      konto("etter, uten BEGIN (sum 350)", 50, 300, { celler: { "1,2": "hit" } })
    ],
    merknad: "Ingen saldo er under 0, så <span class=\"mono\">CHECK (saldo &gt;= 0)</span> er oppfylt. Likevel har 100 kroner oppstått fra ingenting. Bare BEGIN … COMMIT hindrer at halve overføringen blir lagret."
  };

  /* H2023 2.7: områdenavn er ikke UNIQUE */
  IN.fig["prog-h23-ikke-unik"] = {
    tittel: "To områder med samme navn: delspørringen gir to oid-er",
    tabeller: [
      { navn: "område (oppdiktet utdrag)", kolonner: [{ navn: "oid", pk: true }, "navn"],
        rader: [[1, "Oslo"], [2, "Bergen"], [3, "Oslo"]], marks: { rader: { 0: "hit", 2: "hit" } } },
      { navn: "SELECT oid FROM område WHERE navn = 'Oslo'", kolonner: ["oid"], rader: [[1], [3]] }
    ],
    merknad: "Delspørringen gir to rader. <span class=\"mono\">oid = (SELECT …)</span> krever én verdi og gir en feil. <span class=\"mono\">oid IN (SELECT …)</span> oppdaterer sensorene i begge områdene."
  };
})();
