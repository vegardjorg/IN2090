/* ============================================================
   IN2090 · figurer til eksamen-h2025-del2.html, del SQL (oppgave 2.1–2.7).
   Tegnes der teksten har <div data-fig="id"></div> (core.js IN.tegnFigurer).
   Tabellene bruker eksempeldataene fra H2025-vedlegget. NULL skrives null.
   IN.H25.sqlTekst samler de ferdige SQL-svarene, slik at figurene og
   data-h2025-sql.js (demoer og Prøv selv) bruker nøyaktig samme tekst.
   Alle spørringene er kjørt i assets/js/sql-motor.js.
   Klassisk script, lastes etter core.js og viz-relation.js.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  IN.fig = IN.fig || {};
  var H = (IN.H25 = IN.H25 || {});
  function m(s) { return '<span class="mono">' + s + "</span>"; }

  /* ---------- De ferdige svarene (én kilde) ---------- */
  var S = H.sqlTekst = {
    "2-2":
      "-- Alle oppgaver med frist i dag, også de uten ansvarlig (navn blir NULL)\n" +
      "SELECT o.beskrivelse, a.navn\n" +
      "FROM oppgave AS o\n" +
      "  LEFT JOIN ansatt AS a ON (o.ansvarlig = a.aid)\n" +
      "WHERE o.frist = current_date;",
    "2-2-indre":
      "SELECT o.beskrivelse, a.navn\n" +
      "FROM oppgave AS o\n" +
      "  INNER JOIN ansatt AS a ON (o.ansvarlig = a.aid)\n" +
      "WHERE o.frist = current_date;",
    "2-3":
      "BEGIN;\n" +
      "\n" +
      "CREATE TABLE emneord (\n" +
      "  oppgave int NOT NULL REFERENCES oppgave(oid),\n" +
      "  ord text NOT NULL CHECK (length(ord) >= 3),\n" +
      "  PRIMARY KEY (oppgave, ord)\n" +
      ");\n" +
      "\n" +
      "INSERT INTO emneord (oppgave, ord) VALUES\n" +
      "  (1, 'Struktur'),\n" +
      "  (2, 'Design'),\n" +
      "  (2, 'CSS');\n" +
      "\n" +
      "COMMIT;",
    "2-4":
      "-- oppgave.prosjekt peker på prosjekt(pid), slik eksempeldataene viser\n" +
      "UPDATE oppgave AS o\n" +
      "SET ansvarlig = (\n" +
      "  SELECT p.leder\n" +
      "  FROM prosjekt AS p\n" +
      "  WHERE p.pid = o.prosjekt\n" +
      ")\n" +
      "WHERE o.ansvarlig IS NULL;",
    "2-4-forhand":
      "-- Forhåndsvisning: hvilke rader endres, og til hva?\n" +
      "SELECT o.oid, o.ansvarlig,\n" +
      "       (SELECT p.leder\n" +
      "        FROM prosjekt AS p\n" +
      "        WHERE p.pid = o.prosjekt) AS ny_ansvarlig\n" +
      "FROM oppgave AS o\n" +
      "WHERE o.ansvarlig IS NULL;",
    "2-5":
      "-- Store prosjekter telles for seg i medlem, lengden for seg i oppgave\n" +
      "SELECT p.navn, max(o.frist) - min(o.frist) AS lengde\n" +
      "FROM prosjekt AS p\n" +
      "  INNER JOIN oppgave AS o ON (o.prosjekt = p.pid)\n" +
      "WHERE p.pid IN (\n" +
      "  SELECT m.prosjekt\n" +
      "  FROM medlem AS m\n" +
      "  GROUP BY m.prosjekt\n" +
      "  HAVING count(*) > 3      -- flere enn 3 medlemmer\n" +
      ")\n" +
      "GROUP BY p.pid, p.navn;",
    "2-5-with":
      "WITH store AS (\n" +
      "  SELECT m.prosjekt AS pid\n" +
      "  FROM medlem AS m\n" +
      "  GROUP BY m.prosjekt\n" +
      "  HAVING count(*) > 3\n" +
      ")\n" +
      "SELECT p.navn, max(o.frist) - min(o.frist) AS lengde\n" +
      "FROM store AS s\n" +
      "  INNER JOIN prosjekt AS p ON (p.pid = s.pid)\n" +
      "  INNER JOIN oppgave AS o ON (o.prosjekt = p.pid)\n" +
      "GROUP BY p.pid, p.navn;",
    "2-5-naiv":
      "-- FEIL: medlem og oppgave joines før vi teller\n" +
      "SELECT p.navn, count(*) AS rader,\n" +
      "       max(o.frist) - min(o.frist) AS lengde\n" +
      "FROM prosjekt AS p\n" +
      "  INNER JOIN medlem AS m ON (m.prosjekt = p.pid)\n" +
      "  INNER JOIN oppgave AS o ON (o.prosjekt = p.pid)\n" +
      "GROUP BY p.pid, p.navn\n" +
      "HAVING count(*) > 3;",
    "2-6-select":
      "SELECT p.navn,\n" +
      "       100 * count(o.ferdig)::float / count(*) AS prosent_ferdig\n" +
      "FROM prosjekt AS p\n" +
      "  INNER JOIN oppgave AS o ON (o.prosjekt = p.pid)\n" +
      "GROUP BY p.pid, p.navn\n" +
      "ORDER BY prosent_ferdig DESC;",
    "2-6-heltall":
      "-- FEIL: F/T regnes ut i heltall før vi ganger med 100\n" +
      "SELECT p.navn,\n" +
      "       100 * (count(o.ferdig) / count(*)) AS prosent_ferdig\n" +
      "FROM prosjekt AS p\n" +
      "  INNER JOIN oppgave AS o ON (o.prosjekt = p.pid)\n" +
      "GROUP BY p.pid, p.navn\n" +
      "ORDER BY prosent_ferdig DESC;",
    "2-7":
      "WITH arbeid AS (\n" +
      "  -- 7 timer per oppgave man er ansvarlig for\n" +
      "  SELECT o.ansvarlig AS aid, 7 AS timer\n" +
      "  FROM oppgave AS o\n" +
      "  UNION ALL\n" +
      "  -- 2 timer per oppgave i prosjekter man leder\n" +
      "  SELECT p.leder AS aid, 2 AS timer\n" +
      "  FROM prosjekt AS p\n" +
      "    INNER JOIN oppgave AS o ON (o.prosjekt = p.pid)\n" +
      ")\n" +
      "SELECT a.navn, sum(ar.timer) AS timer  -- NULL for ansatte uten timer\n" +
      "FROM ansatt AS a\n" +
      "  LEFT JOIN arbeid AS ar ON (ar.aid = a.aid)\n" +
      "GROUP BY a.aid, a.navn;",
    "2-7-del":
      "SELECT a.navn,\n" +
      "       7 * (SELECT count(*)\n" +
      "            FROM oppgave AS o\n" +
      "            WHERE o.ansvarlig = a.aid)\n" +
      "     + 2 * (SELECT count(*)\n" +
      "            FROM prosjekt AS p\n" +
      "              INNER JOIN oppgave AS o ON (o.prosjekt = p.pid)\n" +
      "            WHERE p.leder = a.aid) AS timer\n" +
      "FROM ansatt AS a;"
  };
  S["2-6"] = "CREATE VIEW prosjektstatus AS\n" + S["2-6-select"];

  /* ---------- 2.1 Radantall ---------- */
  IN.fig["h25-sql-like"] = {
    tittel: "Tabellen ansatt med betingelsen navn LIKE '%i%' regnet ut for hver rad",
    tabeller: [
      { navn: "WHERE navn LIKE '%i%'", kolonner: ["aid", "navn", "navn LIKE '%i%'"],
        rader: [[1, "Kari", "TRUE"], [2, "Ole", "FALSE"], [3, "Nasir", "TRUE"], [4, "Bo", "FALSE"], [5, "Berit", "TRUE"]],
        marks: { rader: { 0: "keep", 1: "drop", 2: "keep", 3: "drop", 4: "keep" } } }
    ],
    merknad: "Mønsteret krever en liten i et eller annet sted i navnet. Kari, Nasir og Berit har det. 3 rader. Med " + m("'%I%'") + " (stor I) ville svaret vært 0."
  };
  IN.fig["h25-sql-natural"] = {
    tittel: "Naturlig join av en tabell med seg selv: alle kolonnene er felles, så hver rad passer bare med seg selv",
    tabeller: [
      { navn: "prosjekt AS p1 NATURAL JOIN prosjekt AS p2", kolonner: ["pid", "navn", "leder", "hele raden lik?"],
        rader: [[1, "Ny nettside", 2, "TRUE"], [2, "Jobbportal", 3, "TRUE"], [3, "Billettsystem", 5, "TRUE"], [4, "Sikre internett", 2, "TRUE"], [5, "Fiks klimaendringene", 3, "TRUE"]],
        marks: { rader: { 0: "keep", 1: "keep", 2: "keep", 3: "keep", 4: "keep" } } },
      { navn: "Hva om: oppgave AS o1 NATURAL JOIN oppgave AS o2", kolonner: ["oid", "ansvarlig", "ferdig", "hele raden lik?"],
        rader: [[1, 1, "2025-12-12", "TRUE"], [2, null, "2025-12-13", null], [3, 5, null, null], [4, 2, null, null], [5, 4, null, null], [6, null, null, null], [7, 1, null, null], [8, 3, "2025-12-11", "TRUE"]],
        marks: { rader: { 0: "keep", 1: "drop", 2: "drop", 3: "drop", 4: "drop", 5: "drop", 6: "drop", 7: "keep" } } }
    ],
    merknad: "prosjekt har ingen NULL, så alle 5 radene er lik seg selv: 5 rader, ikke 25. I oppgave har seks rader NULL i ansvarlig eller ferdig. " + m("NULL = NULL") + " er NULL, ikke TRUE, så bare oppgave 1 og 8 overlever (2 rader)."
  };
  IN.fig["h25-sql-ulik"] = {
    tittel: "Tabellen ansatt med navn != navn regnet ut for hver rad",
    tabeller: [
      { navn: "WHERE navn != navn", kolonner: ["aid", "navn", "navn != navn"],
        rader: [[1, "Kari", "FALSE"], [2, "Ole", "FALSE"], [3, "Nasir", "FALSE"], [4, "Bo", "FALSE"], [5, "Berit", "FALSE"]],
        marks: { rader: { 0: "drop", 1: "drop", 2: "drop", 3: "drop", 4: "drop" } } }
    ],
    merknad: "En verdi er aldri ulik seg selv. Hadde et navn vært NULL, ville sammenligningen gitt NULL, og raden ville falt bort den også. 0 rader."
  };
  IN.fig["h25-sql-offset"] = {
    tittel: "LIMIT 1 OFFSET 5 på de fem prosjektene: OFFSET hopper over fem rader, og da er det ingen igjen",
    tabeller: [
      { navn: "prosjekt (rekkefølgen er tilfeldig uten ORDER BY)", kolonner: ["plass", "pid", "navn"],
        rader: [[1, 1, "Ny nettside"], [2, 2, "Jobbportal"], [3, 3, "Billettsystem"], [4, 4, "Sikre internett"], [5, 5, "Fiks klimaendringene"]],
        marks: { rader: { 0: "drop", 1: "drop", 2: "drop", 3: "drop", 4: "drop" } } }
    ],
    merknad: "OFFSET 5 hopper over plass 1–5. LIMIT 1 skulle tatt den neste, men det finnes ingen plass 6. 0 rader. Med OFFSET 4 ville du fått 1 rad, og <i>hvilken</i> rad er tilfeldig uten ORDER BY. Antallet er likevel sikkert."
  };
  IN.fig["h25-sql-notexists"] = {
    tittel: "NOT EXISTS for hver ansatt: finnes det et prosjekt der den ansatte er leder?",
    tabeller: [
      { navn: "ansatt AS a WHERE NOT EXISTS (… p.leder = a.aid)", kolonner: ["aid", "navn", "leder for", "NOT EXISTS"],
        rader: [[1, "Kari", "(ingen)", "TRUE"], [2, "Ole", "Ny nettside, Sikre internett", "FALSE"], [3, "Nasir", "Jobbportal, Fiks klimaendringene", "FALSE"], [4, "Bo", "(ingen)", "TRUE"], [5, "Berit", "Billettsystem", "FALSE"]],
        marks: { rader: { 0: "keep", 1: "drop", 2: "drop", 3: "keep", 4: "drop" } } }
    ],
    merknad: "Delspørringen kjøres én gang per ansatt. Den er tom for Kari og Bo, og NOT EXISTS blir da TRUE. 2 rader. Uten NOT (bare EXISTS) får du de tre lederne."
  };
  IN.fig["h25-sql-gjett"] = {
    tittel: "Forventet poeng for et blindt svar med +2 for riktig og −0,5 for galt",
    tabeller: [
      { navn: "Alternativer igjen etter at du har strøket", kolonner: ["alternativer igjen", "sjanse for riktig", "forventet poeng", "svar?"],
        rader: [[6, "1/6", "−0,08", "nei, la stå blankt"], [5, "1/5", "0", "likegyldig"], [4, "1/4", "+0,13", "ja"], [3, "1/3", "+0,33", "ja"], [2, "1/2", "+0,75", "ja"], [1, "sikker", "+2", "ja"]],
        marks: { rader: { 0: "drop", 2: "keep", 3: "keep", 4: "keep", 5: "keep" } } }
    ],
    merknad: "Regnestykket er " + m("2·p − 0,5·(1 − p)") + ", der p er sjansen for riktig. Det blir positivt når p er over 1/5. Er du minst 20 % sikker, lønner det seg å svare."
  };
  IN.fig["h25-sql-radantall-svar"] = {
    tittel: "Fasiten for 2.1 med det som avgjør hvert svar",
    tabeller: [
      { navn: "Oppgave 2.1", kolonner: ["nr", "det som avgjør", "rader"],
        rader: [[1, "LIKE skiller store og små bokstaver", 3], [2, "NATURAL JOIN med seg selv, ingen NULL", 5], [3, "en verdi er aldri ulik seg selv", 0], [4, "OFFSET 5 av 5 rader", 0], [5, "ansatte som ikke leder noe", 2]] }
    ],
    merknad: "Fem riktige gir 10 poeng. Samme tall som sensorveiledningen."
  };

  /* ---------- 2.2 ---------- */
  IN.fig["h25-sql-2-2-los"] = { tittel: "Svaret på 2.2", sql: S["2-2"] };
  IN.fig["h25-sql-indre-mister"] = {
    tittel: "Oppgavene med frist 2025-12-13 i testdatabasen, med og uten partner i ansatt",
    tabeller: [
      { navn: "oppgave WHERE frist = current_date", kolonner: ["oid", "beskrivelse", "ansvarlig", "INNER JOIN", "LEFT JOIN"],
        rader: [[1, "Lag overordnet struktur", 1, "Kari", "Kari"], [9, "Velg farger", null, "(borte)", null]],
        marks: { rader: { 1: "hit" } } }
    ],
    merknad: "Oppgave 9 har ingen ansvarlig. " + m("ansvarlig = aid") + " blir NULL for alle ansatte, så indre join finner ingen partner, og raden forsvinner. LEFT JOIN beholder den og fyller navn med NULL."
  };

  /* ---------- 2.3 ---------- */
  IN.fig["h25-sql-2-3-los"] = { tittel: "Svaret på 2.3", sql: S["2-3"] };
  IN.fig["h25-sql-check-null"] = {
    tittel: "CHECK (length(ord) >= 3) regnet ut for noen tenkte rader",
    tabeller: [
      { navn: "INSERT INTO emneord …", kolonner: ["oppgave", "ord", "length(ord)", "length(ord) >= 3", "resultat"],
        rader: [[1, "Struktur", 8, "TRUE", "godtas"], [2, "Design", 6, "TRUE", "godtas"], [2, "CSS", 3, "TRUE", "godtas"], [2, "JS", 2, "FALSE", "avvises"], [3, null, null, null, "godtas uten NOT NULL"]],
        marks: { rader: { 0: "keep", 1: "keep", 2: "keep", 3: "drop", 4: "hit" } } }
    ],
    merknad: "CHECK avviser bare rader der betingelsen er FALSE. CSS har lengde 3, og 3 &gt;= 3 er TRUE. En NULL gir NULL, ikke FALSE, og slipper inn. Derfor " + m("NOT NULL") + " i tillegg."
  };

  /* ---------- 2.4 ---------- */
  IN.fig["h25-sql-2-4-los"] = { tittel: "Svaret på 2.4", sql: S["2-4"] };
  IN.fig["h25-sql-lik-null"] = {
    tittel: "= NULL mot IS NULL for hver rad i oppgave",
    tabeller: [
      { navn: "oppgave", kolonner: ["oid", "ansvarlig", "ansvarlig = NULL", "ansvarlig IS NULL"],
        rader: [[1, 1, null, "FALSE"], [2, null, null, "TRUE"], [3, 5, null, "FALSE"], [4, 2, null, "FALSE"], [5, 4, null, "FALSE"], [6, null, null, "TRUE"], [7, 1, null, "FALSE"], [8, 3, null, "FALSE"]],
        marks: { rader: { 1: "hit", 5: "hit" } } }
    ],
    merknad: "Alt som sammenlignes med NULL, gir NULL, også NULL selv. " + m("WHERE ansvarlig = NULL") + " treffer derfor ingen rader, og UPDATE endrer ingenting. " + m("IS NULL") + " gir TRUE eller FALSE og treffer oppgave 2 og 6."
  };

  /* ---------- 2.5 ---------- */
  IN.fig["h25-sql-2-5-los"] = { tittel: "Svaret på 2.5", sql: S["2-5"] };
  IN.fig["h25-sql-radmult"] = {
    tittel: "Jobbportal etter prosjekt ⋈ medlem ⋈ oppgave: 2 medlemmer × 2 oppgaver = 4 rader",
    tabeller: [
      { navn: "medlem (Jobbportal)", kolonner: ["prosjekt", "ansatt"], rader: [[2, 1], [2, 3]] },
      { navn: "oppgave (Jobbportal)", kolonner: ["oid", "frist"], rader: [[1, "2025-12-13"], [8, "2025-12-11"]] },
      { navn: "etter join, før GROUP BY", kolonner: ["navn", "ansatt", "oid"],
        rader: [["Jobbportal", 1, 1], ["Jobbportal", 1, 8], ["Jobbportal", 3, 1], ["Jobbportal", 3, 8]],
        marks: { rader: { 0: "grp1", 1: "grp1", 2: "grp2", 3: "grp2" } } }
    ],
    merknad: "Hvert medlem kommer én gang per oppgave. count(*) blir 4, og Jobbportal ser ut som et stort prosjekt selv om det bare har 2 medlemmer. Det samme skjer med Sikre internett og Fiks klimaendringene."
  };

  /* ---------- 2.6 ---------- */
  IN.fig["h25-sql-2-6-los"] = { tittel: "Svaret på 2.6", sql: S["2-6"] };
  IN.fig["h25-sql-heltall"] = {
    tittel: "F og T per prosjekt i testdatabasen (oppgave 7 satt ferdig og en ny oppgave 9), regnet med heltall og med flyttall",
    tabeller: [
      { navn: "per prosjekt", kolonner: ["navn", "F", "T", "F / T", "F::float / T", "100 * (F / T)", "100 * F::float / T"],
        rader: [["Ny nettside", 1, 2, 0, 0.5, 0, 50], ["Jobbportal", 2, 2, 1, 1, 100, 100], ["Billettsystem", 0, 1, 0, 0, 0, 0], ["Sikre internett", 1, 2, 0, 0.5, 0, 50], ["Fiks klimaendringene", 0, 2, 0, 0, 0, 0]],
        marks: { rader: { 0: "hit", 3: "hit" }, celler: { "0,F / T": "hit", "3,F / T": "hit", "0,100 * (F / T)": "hit", "3,100 * (F / T)": "hit" } } }
    ],
    merknad: "count gir heltall, og heltall delt på heltall kutter desimalene: 1/2 blir 0. På eksempeldataene er alle prosjektene enten 0 % eller 100 % ferdige, så feilen synes ikke der."
  };

  /* ---------- 2.7 ---------- */
  IN.fig["h25-sql-2-7-los"] = { tittel: "Svaret på 2.7", sql: S["2-7"] };
  IN.fig["h25-sql-timeliste"] = {
    tittel: "Karis og Oles rader i timelista med UNION ALL og med UNION",
    tabeller: [
      { navn: "UNION ALL", kolonner: ["aid", "timer", "kommer fra"],
        rader: [[1, 7, "oppgave 1"], [1, 7, "oppgave 7"], [2, 7, "oppgave 4"], [2, 2, "leder, oppgave 2"], [2, 2, "leder, oppgave 4"], [2, 2, "leder, oppgave 7"]],
        marks: { rader: { 0: "grp1", 1: "grp1", 2: "grp2", 3: "grp2", 4: "grp2", 5: "grp2" } } },
      { navn: "UNION", kolonner: ["aid", "timer"],
        rader: [[1, 7], [2, 7], [2, 2]] }
    ],
    merknad: "Med UNION ALL får Kari 7 + 7 = 14 og Ole 7 + 2 + 2 + 2 = 13. UNION fjerner like rader, og da blir Kari 7 og Ole 9. Like rader er her ekte arbeid, ikke dobbeltlagring."
  };
})();
