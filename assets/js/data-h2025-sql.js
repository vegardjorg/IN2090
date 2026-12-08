/* ============================================================
   IN2090 · innhold til eksamen-h2025-del2.html, del SQL (oppgave 2.1–2.7).
   Format: se toppen av assets/js/side-h2025.js.
   H.data: databasene SQL-demoene og Prøv selv kjører på (lages i side-h2025.js med IN.sqlTask.lagDbs).
     eksempel: bare medlem overstyres. Vedlegget viser medlem med kolonnene (ansatt, prosjekt), mens
               skjemaet i banken har (prosjekt, ansatt). Uten overstyringen ville motoren byttet om kolonnene.
     felle:    eksempeldataene pluss rader som avslører de vanlige feilene:
               2.2 oppgave 9 med frist i dag og uten ansvarlig (indre join mister den)
               2.5 Jobbportal får 4 medlemmer, Billettsystem 3 (avslører >= 3), og naiv join teller medlemmer × oppgaver
               2.6 oppgave 7 er ferdig og oppgave 9 ikke, så to prosjekter er 50 % (heltallsdivisjon gir 0)
               2.7 Ida (ingen timer) og en ekstra Kari (samme navn, ingen timer)
   Alle tall i tekstene er kjørt i assets/js/sql-motor.js med idag = 2025-12-13.
   Oppgavetekst, skjema og sensorveiledning hentes fra eksamensbanken (eksamensbank/h2025.js).
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  var H = (IN.H25 = IN.H25 || {});
  H.oppg = H.oppg || {};
  var S = H.sqlTekst || {};

  function e(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function m(s) { return '<span class="mono">' + e(s) + "</span>"; }
  function pre(s) { return '<pre class="et-pf-pre">' + e(s) + "</pre>"; }
  function fig(id) { return '<div data-fig="' + id + '"></div>'; }

  /* ---------- Databasene ---------- */
  var MEDLEM = [[2, 1], [4, 1], [1, 2], [4, 2], [2, 3], [5, 3], [5, 4], [3, 5]];   // (prosjekt, ansatt)
  var OPPG_FELLE = [
    [1, "Lag overordnet struktur", 1, 2, "2025-12-13", "2025-12-12"],
    [2, "Bestem design", null, 1, "2025-12-14", "2025-12-13"],
    [3, "Bestem funksjonaliet", 5, 3, "2026-01-03", null],
    [4, "Lag liste over alle nettsider", 2, 4, "2025-12-15", null],
    [5, "Lag CO2-støvsuger", 4, 5, "2025-12-14", null],
    [6, "Anvend CO2-støvsuger", null, 5, "2025-12-15", null],
    [7, "Sikre hver nettside", 1, 4, "2025-12-23", "2025-12-12"],
    [8, "Lag arbeidsgruppe", 3, 2, "2025-12-11", "2025-12-11"],
    [9, "Velg farger", null, 1, "2025-12-13", null]
  ];
  H.data = {
    idag: "2025-12-13",
    eksempel: { medlem: MEDLEM },
    felle: {
      ansatt: [[1, "Kari"], [2, "Ole"], [3, "Nasir"], [4, "Bo"], [5, "Berit"], [6, "Ida"], [7, "Kari"]],
      oppgave: OPPG_FELLE,
      medlem: MEDLEM.concat([[2, 4], [2, 5], [3, 1], [3, 2]])
    }
  };
  var TESTDB = "Testdatabasen er eksempeldataene pluss noen få ekstra rader: oppgave 9 «Velg farger» (prosjekt 1, frist i dag, ingen ansvarlig), oppgave 7 er ferdig, Jobbportal har 4 medlemmer, Billettsystem 3, og to nye ansatte uten timer (Ida og en til som heter Kari). «I dag» er 13. desember 2025.";

  /* ---------- Felles tabeller til stegdemoene ---------- */
  var OPPG_KOL = ["oid", "beskrivelse", "ansvarlig", "prosjekt"];
  var OPPG = [
    [1, "Lag overordnet struktur", 1, 2], [2, "Bestem design", null, 1], [3, "Bestem funksjonaliet", 5, 3], [4, "Lag liste over alle nettsider", 2, 4],
    [5, "Lag CO2-støvsuger", 4, 5], [6, "Anvend CO2-støvsuger", null, 5], [7, "Sikre hver nettside", 1, 4], [8, "Lag arbeidsgruppe", 3, 2]
  ];
  var PROSJEKT = { navn: "prosjekt", kolonner: ["pid", "navn", "leder"], rader: [[1, "Ny nettside", 2], [2, "Jobbportal", 3], [3, "Billettsystem", 5], [4, "Sikre internett", 2], [5, "Fiks klimaendringene", 3]] };
  function kopi(r) { return r.map(function (x) { return x.slice(); }); }

  var SQL21 = [
    "SELECT *\nFROM ansatt\nWHERE navn LIKE '%i%';",
    "SELECT *\nFROM prosjekt AS p1\n  NATURAL JOIN prosjekt AS p2;",
    "SELECT *\nFROM ansatt\nWHERE navn != navn;",
    "SELECT *\nFROM prosjekt\nLIMIT 1\nOFFSET 5;",
    "SELECT *\nFROM ansatt AS a\nWHERE NOT EXISTS (\n  SELECT *\n  FROM prosjekt AS p\n  WHERE a.aid = p.leder\n);"
  ];

  /* ================================================================ 2.1 */
  H.oppg["2-1"] = {
    kort:
      "<p>Du skal ikke skrive SQL her, bare lese. For hver av fem korte spørringer sier du hvor mange rader den gir på eksempeldataene. " +
      "Hvert riktige tall gir 2 poeng, hvert gale trekker 0,5, og blankt gir 0. Fullt hus (10 p) er fem riktige tall. " +
      "Hver spørring tester én bestemt felle: store og små bokstaver i LIKE, NATURAL JOIN med seg selv, NULL og ulikhet, OFFSET og NOT EXISTS.</p>",
    kunnskap: [
      {
        tittel: "Slik teller du rader: hva endrer antallet?", merke: "kommer ofte",
        eli5: "<p>Tenk på en bunke lapper. FROM legger fram lappene. WHERE kaster noen. SELECT skriver bare om det som står på lappene, men kaster ingen. GROUP BY og DISTINCT slår sammen like lapper. LIMIT tar bare de første.</p>",
        normal:
          "<p>Start med antall rader i FROM: ansatt 5, prosjekt 5, oppgave 8, medlem 8. Så går du gjennom klausulene i den rekkefølgen de utføres:</p><ul>" +
          "<li>To tabeller i FROM gir kryssproduktet: 5 · 5 = 25 rader. En join-betingelse beholder bare radene der den er sann.</li>" +
          "<li>WHERE kan bare fjerne rader.</li>" +
          "<li>GROUP BY gir én rad per gruppe, og HAVING fjerner grupper.</li>" +
          "<li>SELECT endrer ikke antallet (uten DISTINCT). " + m("SELECT *") + " er altså ingen felle.</li>" +
          "<li>DISTINCT fjerner like rader. LIMIT og OFFSET kutter til slutt.</li></ul>",
        teknisk:
          "<p>Logisk rekkefølge: FROM (med join), WHERE, GROUP BY, HAVING, SELECT, DISTINCT, ORDER BY, LIMIT/OFFSET. SQL bruker multimengder, så like rader står flere ganger til DISTINCT eller en mengdeoperator uten ALL fjerner dem. " +
          "For radantall gjelder: |R × S| = |R| · |S|, en indre join gir høyst |R| · |S|, WHERE gir høyst like mange som før, GROUP BY gir antall ulike grupperingsverdier, og LIMIT n OFFSET k gir max(0, min(n, N − k)) av N rader.</p>",
        lenke: { href: "05-sql-videre.html#fane=radantall", tekst: "Hvor mange rader? (SQL videre) →" }
      },
      {
        tittel: "LIKE skiller mellom store og små bokstaver", merke: "kommer ofte",
        eli5: "<p>LIKE leter etter et mønster i en tekst. % betyr «hva som helst her». En liten i og en stor I er to ulike tegn.</p>",
        normal:
          "<p>" + m("%") + " står for null eller flere tegn, og " + m("_") + " for nøyaktig ett tegn. " + m("navn LIKE '%i%'") + " er sann når navnet har en liten i et eller annet sted. " +
          "Kari, Nasir og Berit har det. Ole og Bo har det ikke. Verdier skiller store og små bokstaver, så " + m("'%I%'") + " ville gitt 0 rader her.</p>" + fig("h25-sql-like"),
        teknisk:
          "<p>Nøkkelord og tabellnavn skiller ikke mellom store og små bokstaver, men tekstverdier gjør det. PostgreSQL har " + m("ILIKE") + " for søk som ikke skiller, men det brukes sjelden i kurset. " +
          "LIKE på NULL gir NULL, og raden faller bort i WHERE.</p>",
        lenke: { href: "04-sql.html#fane=anatomi", tekst: "Spørringens anatomi og LIKE →" }
      },
      {
        tittel: "NULL i sammenligninger: WHERE beholder bare TRUE", merke: "kommer ofte",
        eli5: "<p>NULL betyr «vet ikke». Spør du om «vet ikke» er lik noe, er svaret også «vet ikke». WHERE slipper bare gjennom rader der svaret er et sikkert ja.</p>",
        normal:
          "<p>En sammenligning gir TRUE, FALSE eller NULL. Med NULL på en av sidene blir svaret NULL, også for " + m("NULL = NULL") + " og " + m("NULL != NULL") + ". " +
          "WHERE beholder bare rader der betingelsen er TRUE. " + m("navn != navn") + " er FALSE for alle vanlige navn, og NULL om navnet er NULL. I begge tilfeller faller raden bort: 0 rader.</p>" + fig("h25-sql-ulik"),
        teknisk:
          "<p>Kurset kaller den tredje sannhetsverdien NULL. Regler: " + m("NULL AND FALSE = FALSE") + ", " + m("NULL OR TRUE = TRUE") + ", ellers blir det NULL. " +
          "Bruk " + m("IS NULL") + " og " + m("IS NOT NULL") + " for å teste på NULL. I skjemaet er navn NOT NULL, så spørring 3 gir 0 uansett.</p>",
        lenke: { href: "05-sql-videre.html#fane=null", tekst: "NULL og sannhetsverdier →" }
      },
      {
        tittel: "NATURAL JOIN kobler på alle kolonner med samme navn", merke: "kommer ofte",
        eli5: "<p>NATURAL JOIN ser etter kolonner som heter det samme i begge tabellene, og krever at alle disse er like. Tar du en tabell sammen med seg selv, heter alle kolonnene det samme. Da må hele raden være lik, og hver rad passer bare med seg selv.</p>",
        normal:
          "<p>" + m("prosjekt AS p1 NATURAL JOIN prosjekt AS p2") + " joiner på pid, navn og leder. En rad i p1 passer bare med den samme raden i p2. Svaret er de 5 prosjektene, ikke 25 (det ville vært kryssproduktet). " +
          "Kolonnene står bare én gang i svaret.</p>" + fig("h25-sql-natural"),
        teknisk:
          "<p>NATURAL JOIN tilsvarer en indre join med likhet på alle felles kolonnenavn, der hver felles kolonne vises én gang. Har en rad NULL i en felles kolonne, blir likheten NULL, og raden faller bort. " +
          "prosjekt har ingen NULL (pid er PN og leder er NOT NULL, navn er fylt ut), så alle 5 overlever. Den samme spørringen på oppgave ville gitt bare 2 rader. PostgreSQL krever alias når samme tabell står to ganger.</p>",
        lenke: { href: "04-sql.html#fane=join", tekst: "Join og NATURAL JOIN-fellen →" }
      },
      {
        tittel: "LIMIT og OFFSET", merke: "eksamensbasert",
        eli5: "<p>OFFSET 5 betyr «hopp over de fem første». LIMIT 1 betyr «ta høyst én». Har bunken bare fem lapper, er det ingenting igjen etter at du har hoppet over fem.</p>",
        normal:
          "<p>OFFSET k hopper over de k første radene, og LIMIT n tar høyst n av resten. prosjekt har 5 rader, så " + m("LIMIT 1 OFFSET 5") + " gir 0. " + m("OFFSET 4") + " ville gitt 1. " +
          "Uten ORDER BY er det tilfeldig <i>hvilke</i> rader du får, men antallet er sikkert.</p>" + fig("h25-sql-offset"),
        teknisk:
          "<p>LIMIT og OFFSET utføres helt til slutt, etter ORDER BY. Antallet er max(0, min(n, N − k)) av N rader. LIMIT og OFFSET kan stå i hvilken som helst rekkefølge etter ORDER BY.</p>",
        lenke: { href: "04-sql.html#fane=distinct", tekst: "DISTINCT, ORDER BY og LIMIT →" }
      },
      {
        tittel: "EXISTS og NOT EXISTS med korrelert delspørring", merke: "kommer ofte",
        eli5: "<p>For hver ansatt spør vi: «Finnes det et prosjekt der du er sjef?» NOT EXISTS beholder dem som svarer nei.</p>",
        normal:
          "<p>Delspørringen bruker " + m("a.aid") + " fra den ytre spørringen, så den kjøres én gang per ansatt. EXISTS er sann når delspørringen gir minst én rad. NOT EXISTS er sann når den er tom. " +
          "Lederne er 2, 3 og 5. Igjen blir Kari (1) og Bo (4): 2 rader.</p>" + fig("h25-sql-notexists"),
        teknisk:
          "<p>EXISTS gir alltid TRUE eller FALSE, aldri NULL, og bryr seg ikke om hva delspørringen velger (" + m("SELECT *") + " er vanlig). " +
          "Den samme spørringen kan skrives med " + m("NOT IN") + ", " + m("EXCEPT") + " eller " + m("LEFT JOIN … WHERE p.pid IS NULL") + ". Antallet rader i svaret kan aldri bli større enn antall ansatte.</p>",
        lenke: { href: "05-sql-videre.html#fane=delsporringer", tekst: "Delspørringer og EXISTS →" }
      },
      {
        tittel: "Poengregelen: når lønner det seg å gjette?", merke: "eksamensbasert",
        eli5: "<p>Et riktig svar gir 2 poeng, et galt tar 0,5. Gjetter du helt i blinde blant seks tall, taper du litt i snitt. Kan du stryke to av dem, vinner du litt.</p>",
        normal:
          "<p>Svaret er et heltall. Er du helt blank, gir en gjetning i snitt lite eller ingenting. Har du strøket ned til fire eller færre mulige tall, gir et svar mer enn blankt. " +
          "Laveste sum på hele oppgaven er 0, så du kan ikke tape poeng fra andre oppgaver.</p>" + fig("h25-sql-gjett"),
        teknisk:
          "<p>Med k like sannsynlige alternativer er forventet poeng 2/k − 0,5 · (k − 1)/k. Den er negativ for k = 6, null for k = 5 og positiv for k ≤ 4. Minimum 0 gjelder hele oppgaven, ikke hver spørring.</p>"
      }
    ],
    oppskrift: [
      "Skriv ned antall rader i hver tabell i eksempeldataene: ansatt 5, prosjekt 5, oppgave 8, medlem 8.",
      "Se på FROM. Én tabell gir dens rader. Flere tabeller gir kryssproduktet, og join-betingelsen (eller NATURAL JOIN på de felles kolonnene) beholder bare radene som passer.",
      "Gå rad for rad gjennom WHERE og regn ut TRUE, FALSE eller NULL. Bare TRUE blir med. Se særlig etter NULL, store og små bokstaver i LIKE og «ulik seg selv».",
      "Er det GROUP BY: tell gruppene. HAVING fjerner grupper. DISTINCT fjerner like rader. SELECT * endrer ikke antallet.",
      "Bruk LIMIT og OFFSET helt til slutt: hopp over k, ta høyst n.",
      "Kontroller med en sjekk du kan regne på en annen måte (for eksempel: «ansatte som ikke leder» = alle ansatte minus lederne).",
      "Svar bare når du har strøket ned til fire eller færre mulige tall. Ellers la det stå blankt."
    ],
    demoer: [
      { type: "sql", tittel: "1. LIKE '%i%'", sql: SQL21[0],
        tekst: "<p>Klausulene utføres i rekkefølge. Følg WHERE: hver ansatt får TRUE eller FALSE. Tre navn har en liten i. <b>3 rader.</b></p>" },
      { type: "sql", tittel: "2. NATURAL JOIN av prosjekt med seg selv", sql: SQL21[1],
        tekst: "<p>Alle tre kolonnene er felles, så hver rad i p1 møter bare seg selv i p2. <b>5 rader</b>, ikke 25.</p>" },
      { type: "sql", tittel: "3. navn != navn", sql: SQL21[2],
        tekst: "<p>Ingen verdi er ulik seg selv. Alle fem radene får FALSE og forsvinner. <b>0 rader.</b></p>" },
      { type: "sql", tittel: "4. LIMIT 1 OFFSET 5", sql: SQL21[3],
        tekst: "<p>Fem prosjekter, og OFFSET hopper over alle fem. <b>0 rader.</b></p>" },
      { type: "sql", tittel: "5. NOT EXISTS: ansatte som ikke leder et prosjekt", sql: SQL21[4],
        tekst: "<p>Delspørringen kjøres for hver ansatt. Den er tom bare for Kari og Bo. <b>2 rader.</b></p>" },
      { type: "sql", trace: false, tittel: "Endre én ting: stor I i mønsteret", sql: "SELECT *\nFROM ansatt\nWHERE navn LIKE '%I%';",
        tekst: "<p>Ingen navn har stor I. Svaret blir 0. Det er derfor svaret på spørring 1 ikke er 5.</p>" },
      { type: "sql", trace: false, tittel: "Endre én ting: OFFSET 4", sql: "SELECT *\nFROM prosjekt\nLIMIT 1\nOFFSET 4;",
        tekst: "<p>Nå er det én rad igjen etter at fire er hoppet over. Hvilken det blir, er tilfeldig uten ORDER BY, men antallet er alltid 1.</p>" },
      { type: "sql", trace: false, tittel: "Endre én ting: EXISTS uten NOT", sql: "SELECT *\nFROM ansatt AS a\nWHERE EXISTS (\n  SELECT *\n  FROM prosjekt AS p\n  WHERE a.aid = p.leder\n);",
        tekst: "<p>Nå får vi lederne: Ole, Nasir og Berit. 3 rader. Ole og Nasir leder to prosjekter hver, men står likevel bare én gang, fordi WHERE bare filtrerer ansatt.</p>" },
      { type: "sql", trace: false, tittel: "Endre én ting: NATURAL JOIN på en tabell med NULL", sql: "SELECT *\nFROM oppgave AS o1\n  NATURAL JOIN oppgave AS o2;",
        tekst: "<p>oppgave har NULL i ansvarlig og ferdig. " + m("NULL = NULL") + " er ikke TRUE, så bare de to radene uten NULL overlever. 2 rader av 8.</p>" }
    ],
    losning: [
      { tittel: "Spørring 1: 3 rader", html: "<p>Mønsteret " + m("'%i%'") + " krever en liten i et sted i navnet. Kari, Nasir og Berit har det. Ole og Bo har det ikke. LIKE skiller store og små bokstaver, men ingen navn har stor I her, så det endrer ikke svaret.</p>" },
      { tittel: "Spørring 2: 5 rader", html: "<p>p1 og p2 har de samme kolonnene (pid, navn, leder), så NATURAL JOIN krever at hele raden er lik. Hver rad passer med seg selv og ingen andre. Ingen kolonner er NULL, så alle 5 blir med. 25 ville vært svaret for et kryssprodukt.</p>" },
      { tittel: "Spørring 3: 0 rader", html: "<p>" + m("navn != navn") + " er FALSE for alle navn. Hadde et navn vært NULL, ville betingelsen blitt NULL, og raden ville også falt bort. Svaret er altså 0 uansett data.</p>" },
      { tittel: "Spørring 4: 0 rader", html: "<p>prosjekt har 5 rader. OFFSET 5 hopper over alle, og LIMIT 1 har ingenting å ta. Svaret er 0.</p>" },
      { tittel: "Spørring 5: 2 rader", html: "<p>For hver ansatt spør delspørringen om det finnes et prosjekt med den ansatte som leder. Lederne er 2 (Ole), 3 (Nasir) og 5 (Berit). For Kari og Bo er delspørringen tom, så NOT EXISTS er TRUE. Svaret er 2.</p>" },
      { tittel: "Oppsummert", html: fig("h25-sql-radantall-svar") + "<p>Skriv svarene tydelig nummerert. Er du usikker på ett av dem og kan stryke ned til fire eller færre tall, svar likevel. Ellers la det stå blankt.</p>" }
    ],
    provSelv: [
      { type: "bucket", tittel: "Hvor mange rader gir hver variant?",
        spec: {
          id: "h25-2-1-varianter", mode: "bucket",
          prompt: "<p>Alle spørringene kjøres på eksempeldataene. Hvor mange rader gir hver av dem?</p>",
          items: [
            { id: "a", html: m("SELECT * FROM ansatt WHERE navn LIKE '%I%';"), explain: "Ingen navn har stor I. LIKE skiller store og små bokstaver." },
            { id: "b", html: m("SELECT * FROM prosjekt LIMIT 1 OFFSET 4;"), explain: "Fire hoppes over, og én av fem er igjen." },
            { id: "c", html: m("SELECT * FROM oppgave AS o1 NATURAL JOIN oppgave AS o2;"), explain: "Bare oppgave 1 og 8 har ingen NULL. For de andre blir NULL = NULL ikke TRUE." },
            { id: "d", html: m("SELECT * FROM ansatt AS a WHERE EXISTS (SELECT * FROM prosjekt AS p WHERE a.aid = p.leder);"), explain: "Lederne er Ole, Nasir og Berit. Hver ansatt står bare én gang." },
            { id: "e", html: m("SELECT * FROM ansatt WHERE navn NOT LIKE '%i%';"), explain: "Ole og Bo har ingen liten i." },
            { id: "f", html: m("SELECT * FROM prosjekt AS p1, prosjekt AS p2 WHERE p1.leder = p2.leder;"), explain: "Leder 2 har 2 prosjekter (2 · 2 = 4 par), leder 3 har 2 (4 par), leder 5 har 1 (1 par). 4 + 4 + 1 = 9." }
          ],
          zones: [{ id: "z0", label: "0" }, { id: "z1", label: "1" }, { id: "z2", label: "2" }, { id: "z3", label: "3" }, { id: "z5", label: "5" }, { id: "z9", label: "9" }],
          answer: { a: "z0", b: "z1", c: "z2", d: "z3", e: "z2", f: "z9" }
        }
      },
      { type: "regn", tittel: "Regn ut først: join i stedet for EXISTS",
        spec: {
          id: "h25-2-1-regn-join",
          sporsmal: "<p>Samme spørsmål som spørring 5 uten NOT, men nå skrevet som en join. Hvor mange rader gir den på eksempeldataene?</p>" +
            pre("SELECT *\nFROM ansatt AS a, prosjekt AS p\nWHERE a.aid = p.leder;"),
          fasit: 5, enhet: "rader",
          vanligeFeil: [
            { verdi: 3, hint: "3 er antall <i>ulike</i> ledere, og det er det EXISTS-varianten gir. En join gir én rad per par (ansatt, prosjekt) som passer. Ole og Nasir leder to prosjekter hver." },
            { verdi: 25, hint: "25 er hele kryssproduktet, 5 · 5. WHERE beholder bare parene der aid = leder." },
            { verdi: 2, hint: "2 er de som <i>ikke</i> leder noe (NOT EXISTS). Her telles parene der den ansatte er leder." }
          ],
          hint: "Gå gjennom de 5 prosjektene. Hvert prosjekt har nøyaktig én leder, og den lederen finnes i ansatt.",
          forklaring: "<p>Hvert prosjekt har én leder, så hvert prosjekt gir nøyaktig ett par: 5 rader. Ole (prosjekt 1 og 4) og Nasir (prosjekt 2 og 5) står to ganger hver. Det er forskjellen på en join og EXISTS: EXISTS filtrerer bare ansatt, mens en join lager én rad per treff.</p>"
        } }
    ],
    lf:
      "<p>Løsningsforslaget gir bare de fem tallene, uten forklaring. Det er nok for poeng, men ikke for å lære. Over har hvert tall en begrunnelse. Tre ting LF ikke nevner:</p><ul>" +
      "<li>NATURAL JOIN med seg selv gir bare hele tabellen når ingen felles kolonne er NULL. På oppgave ville svaret vært 2, ikke 8.</li>" +
      "<li>Spørring 3 gir 0 også med NULL i navn, fordi WHERE bare beholder TRUE.</li>" +
      "<li>Uten ORDER BY er det tilfeldig hvilken rad LIMIT gir, men antallet er likevel sikkert.</li></ul>",
    feil: [
      "Å telle med Ole eller Bo i spørring 1, eller å tro at LIKE ikke skiller store og små bokstaver.",
      "Å svare 25 på spørring 2, som om NATURAL JOIN var et kryssprodukt. Felles kolonner er her <i>alle</i> kolonnene.",
      "Å tro at OFFSET 5 betyr «start på rad 5» og svare 1 på spørring 4.",
      "Å blande EXISTS og NOT EXISTS i spørring 5 og svare 3 (lederne).",
      "Å gjette blindt på alle de usikre. Hvert galt svar koster 0,5."
    ],
    relatert: [
      { href: "05-sql-videre.html#fane=radantall", tekst: "Hvor mange rader? Flere radantall-oppgaver" },
      { href: "04-sql.html#fane=join", tekst: "Join, selvjoin og NATURAL JOIN" },
      { href: "05-sql-videre.html#fane=null", tekst: "NULL og sannhetsverdier" },
      { href: "05-sql-videre.html#fane=delsporringer", tekst: "Delspørringer, EXISTS og NOT EXISTS" }
    ]
  };

  /* ================================================================ 2.2 */
  H.oppg["2-2"] = {
    kort:
      "<p>Finn beskrivelsen og navnet på den ansvarlige for alle oppgaver med frist i dag. Beskrivelsen står i oppgave og navnet i ansatt, så du må koble tabellene. " +
      "Fullt hus krever riktig join (" + m("ansvarlig = aid") + "), " + m("frist = current_date") + " i WHERE og de to kolonnene i SELECT. LEFT JOIN er best, fordi den også tar med oppgaver uten ansvarlig.</p>",
    kunnskap: [
      {
        tittel: "Join på fremmednøkkel = primærnøkkel", merke: "kommer ofte",
        eli5: "<p>På oppgavelappen står bare et nummer for den ansvarlige. For å finne navnet slår du opp nummeret i ansattlisten.</p>",
        normal:
          "<p>oppgave.ansvarlig er en FN til ansatt(aid). " + m("FROM oppgave AS o INNER JOIN ansatt AS a ON (o.ansvarlig = a.aid)") + " setter hver oppgave sammen med sin ansvarlige. " +
          "Alias (o, a) gjør det tydelig hvilken tabell en kolonne kommer fra.</p>",
        teknisk:
          "<p>En indre join er σ over kryssproduktet: bare par der betingelsen er TRUE blir med. Siden aid er PN, får hver oppgave høyst én partner. Sensorveiledningen trekker 1 poeng for manglende eller feil tabeller i joins.</p>",
        lenke: { href: "04-sql.html#fane=join", tekst: "Join →" }
      },
      {
        tittel: "current_date og datoer", merke: "eksamensbasert",
        eli5: "<p>current_date er dagens dato, som databasen alltid vet. Bruker du den, virker spørringen hver dag.</p>",
        normal:
          "<p>frist har typen date. " + m("WHERE o.frist = current_date") + " beholder oppgavene med frist i dag. Ikke skriv inn en fast dato: oppgaven sier «i dag», og hintet peker på current_date. " +
          "På denne siden later vi som i dag er 13. desember 2025.</p>",
        teknisk:
          "<p>current_date har typen date, så likheten sammenligner dato mot dato. Hadde frist vært timestamp, måtte du gjort den om med " + m("frist::date") + ". Datoer skrives ellers som tekst i fnutter, " + m("'2025-12-13'") + ".</p>",
        lenke: { href: "04-sql.html#fane=anatomi", tekst: "Spørringens anatomi →" }
      },
      {
        tittel: "Indre join mister rader uten partner", merke: "kommer ofte",
        eli5: "<p>En oppgave uten ansvarlig har ikke noe nummer å slå opp. Den vanlige joinen kaster slike oppgaver.</p>",
        normal:
          "<p>ansvarlig kan være NULL (oppgave 2 og 6 i eksempeldataene). " + m("NULL = a.aid") + " er NULL for alle ansatte, så en indre join finner ingen partner, og oppgaven forsvinner fra svaret.</p>" + fig("h25-sql-indre-mister"),
        teknisk:
          "<p>Indre join beholder bare par der betingelsen er TRUE. En rad uten treff (her på grunn av NULL i FN) forsvinner. Oppgaven sier «alle oppgaver med frist i dag», og det taler for å ta dem med.</p>",
        lenke: { href: "05-sql-videre.html#fane=ytre-join", tekst: "Ytre join →" }
      },
      {
        tittel: "LEFT JOIN beholder alle rader fra venstre side", merke: "kommer ofte",
        eli5: "<p>LEFT JOIN sier: behold alle oppgavene uansett. Finner du ingen ansvarlig, skriver du «vet ikke» i navnefeltet.</p>",
        normal:
          "<p>" + m("oppgave AS o LEFT JOIN ansatt AS a ON (o.ansvarlig = a.aid)") + " gir alle oppgavene. De uten ansvarlig får NULL i alle kolonnene fra ansatt. Filteret står på o.frist, altså på venstre tabell, så det ødelegger ikke den ytre joinen.</p>",
        teknisk:
          "<p>LEFT JOIN = indre join pluss radene fra venstre tabell som ikke fikk treff, fylt ut med NULL til høyre. " + m("a RIGHT JOIN b") + " er det samme som " + m("b LEFT JOIN a") + ". " +
          "Betingelser på kolonner fra høyre tabell bør stå i ON eller i en WITH før joinen, ellers kan NULL-radene forsvinne igjen.</p>",
        lenke: { href: "05-sql-videre.html#fane=ytre-join", tekst: "LEFT JOIN og «også de uten» →" }
      }
    ],
    oppskrift: [
      "Les hvilke kolonner som skal ut (beskrivelse, navn) og finn tabellene de står i (oppgave, ansatt).",
      "Finn koblingen mellom tabellene: en FN som peker på en PN (oppgave.ansvarlig → ansatt.aid). Bruk alias.",
      "Spør: kan FN-en være NULL eller mangle partner, og skal de radene være med? Ja ⇒ LEFT JOIN med tabellen som skal beholdes til venstre. Skriv valget som en kommentar.",
      "Legg betingelsene i WHERE. Bruk current_date for «i dag», aldri en fast dato.",
      "Skriv SELECT-listen med bare kolonnene oppgaven ber om.",
      "Test i hodet på eksempeldataene: hvilke rader blir med, og hva skjer med en rad som har NULL?"
    ],
    demoer: [
      { type: "sql", data: "felle", tittel: "LEFT JOIN på testdatabasen", sql: S["2-2"],
        tekst: "<p>" + TESTDB + "</p><p>To oppgaver har frist i dag. Oppgave 9 har ingen ansvarlig, men LEFT JOIN beholder den med navn NULL.</p>" },
      { type: "sql", data: "felle", tittel: "Indre join på den samme databasen", sql: S["2-2-indre"],
        tekst: "<p>Nå forsvinner «Velg farger», fordi den ikke har noen partner i ansatt. Legg merke til at det skjer allerede i FROM, før WHERE.</p>" },
      { type: "sql", tittel: "Eksempeldataene", sql: S["2-2"],
        tekst: "<p>På eksempeldataene har bare oppgave 1 frist 13. desember, og den har en ansvarlig. Her gir indre og ytre join det samme svaret. Det er derfor fellen er lett å overse.</p>" }
    ],
    losning: [
      { tittel: "Finn tabellene", html: "<p>beskrivelse og frist står i oppgave. Navnet står i ansatt. Vi trenger begge tabellene.</p>" },
      { tittel: "Koble dem", html: "<p>oppgave.ansvarlig er en FN til ansatt.aid. Join-betingelsen blir " + m("o.ansvarlig = a.aid") + ".</p>" },
      { tittel: "Velg join-type", html: "<p>Oppgaven sier «alle oppgaver med frist i dag». En oppgave kan mangle ansvarlig, og den ville forsvunnet med indre join. Vi bruker LEFT JOIN med oppgave til venstre og skriver det i en kommentar. Indre join (slik LF gjør) gir også full uttelling.</p>" },
      { tittel: "Filtrer på dagens dato", html: "<p>" + m("WHERE o.frist = current_date") + ". Betingelsen står på venstre tabell, så den ytre joinen beholder sin virkning.</p>" },
      { tittel: "Hele svaret", html: fig("h25-sql-2-2-los") + "<p>På testdatabasen gir den «Lag overordnet struktur | Kari» og «Velg farger | NULL».</p>" }
    ],
    provSelv: [
      { type: "sqlTask", spec: {
        id: "h25-2-2", tittel: "Oppgaver med frist i dag",
        tekst: "<p>Skriv en SQL-spørring som finner beskrivelse og navn på ansvarlig ansatt på alle oppgaver med frist i dag. Bruk " + m("current_date") + ".</p>",
        fasit: S["2-2"],
        godta: [S["2-2-indre"]],
        hint: [
          "Du trenger oppgave og ansatt, koblet med " + m("o.ansvarlig = a.aid") + ".",
          "Skriv " + m("WHERE o.frist = current_date") + ", ikke en fast dato.",
          "Vil du ha med oppgaver uten ansvarlig, bruk LEFT JOIN med oppgave til venstre. Begge deler godtas."
        ],
        tester: "oppgave 9 har frist i dag og ingen ansvarlig"
      } }
    ],
    lf:
      "<p>LF bruker en vanlig (indre) join. Da forsvinner oppgaver med frist i dag som ikke har noen ansvarlig, selv om teksten sier «alle oppgaver». " +
      "Det synes ikke på eksempeldataene, fordi den eneste oppgaven med frist 13. desember har en ansvarlig. Vi bruker LEFT JOIN og skriver tolkningen i en kommentar. " +
      "Sensorveiledningen har ingen egne kriterier for 2.2, bare de generelle trekkene, og LF-varianten gir full uttelling.</p>",
    feil: [
      "Å skrive en fast dato (" + m("'2025-12-12'") + ") i stedet for current_date. Da virker spørringen bare én dag.",
      "Å glemme join-betingelsen, slik at FROM gir kryssproduktet av oppgave og ansatt (sensorveiledningen trekker 1 poeng for manglende eller feil join).",
      "Å glemme ansatt i FROM og likevel velge navn (−1 for manglende tabell).",
      "Å velge " + m("SELECT *") + " eller flere kolonner enn spurt om, eller å glemme én av dem (−0,5 for manglende kolonner i SELECT).",
      "Å skrive " + m("WHERE frist = 'current_date'") + " med fnutter. Da blir det en tekst, ikke funksjonen."
    ],
    relatert: [
      { href: "04-sql.html#fane=join", tekst: "Join" },
      { href: "05-sql-videre.html#fane=ytre-join", tekst: "Ytre join (LEFT, RIGHT, FULL)" }
    ]
  };

  /* ================================================================ 2.3 */
  var EMNE_KOL = ["oppgave", "ord"];
  var TOM_EMNE = { navn: "emneord", kolonner: EMNE_KOL, rader: [], tom: "(tom tabell)" };
  var FINNES_IKKE = { navn: "emneord", kolonner: EMNE_KOL, rader: [], tom: "(tabellen finnes ikke)" };
  var SQL23_FEIL = S["2-3"] ? S["2-3"].replace("(2, 'CSS');", "(2, 'JS');") : "";
  function sjekk(rader, merker, navn) {
    return { navn: navn || "emneord (bare synlig i transaksjonen)", kolonner: ["oppgave", "ord", "length(ord) >= 3"], rader: rader, marks: { rader: merker } };
  }
  H.oppg["2-3"] = {
    kort:
      "<p>Lag en ny tabell emneord med to kolonner: oppgave (FN til oppgave(oid)) og ord (tekst med minst 3 tegn), og fyll den med tre rader. " +
      "Begge kommandoene skal stå i én transaksjon, så de enten lykkes sammen eller feiler sammen. " +
      "Fullt hus krever CREATE TABLE med REFERENCES og CHECK, INSERT av de tre radene, og BEGIN … COMMIT rundt det hele.</p>",
    kunnskap: [
      {
        tittel: "CREATE TABLE og typer", merke: "kommer ofte",
        eli5: "<p>Å lage en tabell er som å tegne opp kolonnene i et nytt skjema og si hva slags ting som får stå i hver kolonne.</p>",
        normal:
          "<p>" + m("CREATE TABLE emneord (oppgave int, ord text);") + " lager en tom tabell. Hver kolonne får navn og type. oppgave må ha samme type som oid (int), fordi den skal peke dit.</p>",
        teknisk:
          "<p>Skranker kan stå rett etter kolonnen (kolonneskranke) eller etter alle kolonnene (tabellskranke), for eksempel " + m("PRIMARY KEY (oppgave, ord)") + ". " +
          "Oppgaven krever ingen PN. En PN (oppgave, ord) hindrer at samme ord registreres to ganger på samme oppgave, og er et fornuftig tillegg.</p>",
        lenke: { href: "04-sql.html#fane=skranker", tekst: "CREATE TABLE og skranker →" }
      },
      {
        tittel: "REFERENCES lager en fremmednøkkel", merke: "kommer ofte",
        eli5: "<p>En fremmednøkkel er et løfte: tallet i denne kolonnen finnes som nummer på en ekte oppgave.</p>",
        normal:
          "<p>" + m("oppgave int REFERENCES oppgave(oid)") + " gjør at databasen avviser en rad med en oppgave-ID som ikke finnes. Oppgave 1 og 2 finnes, så de tre radene er lov.</p>",
        teknisk:
          "<p>Kolonnen det pekes på, må være PN eller UNIQUE. En FN-kolonne kan være NULL med mindre du skriver NOT NULL. Skriver du bare " + m("REFERENCES oppgave") + ", pekes det på PN-en til oppgave.</p>",
        lenke: { href: "04-sql.html#fane=skranker", tekst: "Fremmednøkler →" }
      },
      {
        tittel: "CHECK slipper gjennom NULL", merke: "kommer ofte",
        eli5: "<p>CHECK er en dørvakt som sier nei bare når regelen helt sikkert er brutt. Kommer det en lapp uten noe ord, kan han ikke si at den er for kort, og slipper den inn.</p>",
        normal:
          "<p>" + m("CHECK (length(ord) >= 3)") + " avviser ord med færre enn tre tegn. CSS har nøyaktig 3, og 3 ≥ 3, så den er lov. Står ord som NULL, blir betingelsen NULL, ikke FALSE, og raden slipper inn. Legg derfor til NOT NULL.</p>" + fig("h25-sql-check-null"),
        teknisk:
          "<p>En CHECK-skranke avviser bare rader der uttrykket blir FALSE. NULL godtas. " + m("ord text NOT NULL CHECK (length(ord) >= 3)") + " stopper begge deler. Les «3 eller mer» som " + m(">= 3") + ", ikke " + m("> 3") + ".</p>",
        lenke: { href: "04-sql.html#fane=skranker", tekst: "CHECK og NOT NULL →" }
      },
      {
        tittel: "INSERT med flere rader", merke: "kommer ofte",
        eli5: "<p>INSERT legger nye lapper i tabellen. Du kan legge inn flere på én gang.</p>",
        normal:
          "<p>" + m("INSERT INTO emneord (oppgave, ord) VALUES (1, 'Struktur'), (2, 'Design'), (2, 'CSS');") + " Tall skrives uten fnutter, tekst med enkle fnutter. Å ramse opp kolonnene gjør kommandoen tydelig.</p>",
        teknisk:
          "<p>Én INSERT er én kommando: feiler én av radene (CHECK, FN eller PN), settes ingen av dem inn. Tre separate INSERT-er er også greit her, fordi transaksjonen samler dem uansett.</p>",
        lenke: { href: "04-sql.html#fane=endring", tekst: "INSERT, UPDATE og DELETE →" }
      },
      {
        tittel: "Transaksjoner: BEGIN … COMMIT", merke: "eksamensbasert",
        eli5: "<p>En transaksjon er en pakke. Enten kommer hele pakken fram, eller ingenting. Går noe galt underveis, er det som om du aldri begynte.</p>",
        normal:
          "<p>" + m("BEGIN;") + " starter transaksjonen, og " + m("COMMIT;") + " lagrer alt på én gang. Feiler INSERT, rulles også CREATE TABLE tilbake, og tabellen finnes ikke etterpå. Det er akkurat det oppgaven ber om: «hvis én feiler, så feiler begge».</p>",
        teknisk:
          "<p>Transaksjoner gir atomisitet (alt eller ingenting). I PostgreSQL kan også CREATE TABLE angres i en transaksjon. Etter en feil er transaksjonen avbrutt: senere kommandoer ignoreres, og COMMIT blir til ROLLBACK. " + m("START TRANSACTION;") + " er det samme som BEGIN.</p>",
        lenke: { href: "04-sql.html#fane=endring", tekst: "Transaksjoner →" }
      }
    ],
    oppskrift: [
      "Les kolonnene og kravene i teksten og skriv dem som liste: navn, type, FN, CHECK, NOT NULL.",
      "Skriv CREATE TABLE med én linje per kolonne. FN: " + m("REFERENCES tabell(kolonne)") + ". Regler: " + m("CHECK (…)") + ".",
      "Tenk på NULL: skal kolonnen alltid ha verdi, legg til NOT NULL. CHECK alene stopper ikke NULL.",
      "Vurder en PN (her (oppgave, ord)), og nevn den som et tillegg hvis teksten ikke krever den.",
      "Skriv INSERT med kolonnelisten og én VALUES-tuppel per rad. Tall uten fnutter, tekst med.",
      "Sett BEGIN; først og COMMIT; sist når teksten sier at kommandoene skal lykkes eller feile sammen.",
      "Sjekk dataene mot skrankene: finnes FN-verdiene, og oppfyller hvert ord CHECK?"
    ],
    demoer: [
      { type: "sqlSteps", tittel: "Transaksjonen lykkes", sql: S["2-3"],
        tabeller: [{ navn: "oppgave (utdrag)", kolonner: ["oid", "beskrivelse"], rader: [[1, "Lag overordnet struktur"], [2, "Bestem design"], [3, "Bestem funksjonaliet"]] }],
        visInndata: false,
        steg: [
          { tekst: "Før: tabellen emneord finnes ikke.", tabell: FINNES_IKKE },
          { line: 1, tekst: "BEGIN starter transaksjonen. Det som følger, hører sammen.", tabell: FINNES_IKKE },
          { line: 3, tekst: "CREATE TABLE lager en tom tabell. Den finnes bare inne i transaksjonen til vi har kjørt COMMIT.", tabell: TOM_EMNE },
          { line: 10, tekst: "Første rad: oppgave 1 finnes (FN er oppfylt), og «Struktur» har 8 tegn. CHECK gir TRUE.",
            tabell: sjekk([[1, "Struktur", "TRUE"]], { 0: "new" }) },
          { line: 11, tekst: "«Design» har 6 tegn. TRUE.", tabell: sjekk([[1, "Struktur", "TRUE"], [2, "Design", "TRUE"]], { 1: "new" }) },
          { line: 12, tekst: "«CSS» har akkurat 3 tegn, og 3 >= 3 er TRUE. Raden er lov.", tabell: sjekk([[1, "Struktur", "TRUE"], [2, "Design", "TRUE"], [2, "CSS", "TRUE"]], { 2: "new" }) },
          { line: 14, tekst: "COMMIT lagrer begge kommandoene på én gang. Nå ser alle tabellen med tre rader.",
            tabell: { navn: "emneord", kolonner: EMNE_KOL, rader: [[1, "Struktur"], [2, "Design"], [2, "CSS"]], marks: { rader: { 0: "keep", 1: "keep", 2: "keep" } } } }
        ] },
      { type: "sqlSteps", tittel: "Hva om den siste raden var «JS»?", sql: SQL23_FEIL,
        steg: [
          { tekst: "Samme transaksjon, men det siste ordet har bare 2 tegn.", tabell: FINNES_IKKE },
          { line: 1, tekst: "BEGIN.", tabell: FINNES_IKKE },
          { line: 3, tekst: "Tabellen lages, inne i transaksjonen.", tabell: TOM_EMNE },
          { line: 12, tekst: "<b>ERROR</b>: «JS» har lengde 2, og CHECK gir FALSE. Hele INSERT-kommandoen feiler, også de to første radene. Transaksjonen er nå avbrutt.",
            tabell: sjekk([[1, "Struktur", "TRUE"], [2, "Design", "TRUE"], [2, "JS", "FALSE"]], { 0: "drop", 1: "drop", 2: "drop" }, "INSERT (avvist)") },
          { line: 14, tekst: "COMMIT på en avbrutt transaksjon blir til ROLLBACK. Også CREATE TABLE angres. Tabellen emneord finnes ikke: begge kommandoene feilet.", tabell: FINNES_IKKE }
        ] },
      { type: "fig", tittel: "CHECK og NULL", id: "h25-sql-check-null",
        tekst: "<p>Uten NOT NULL kunne noen satt inn " + m("(3, NULL)") + ", og CHECK ville ikke stoppet det.</p>" }
    ],
    losning: [
      { tittel: "Start transaksjonen", html: "<p>" + m("BEGIN;") + " Teksten sier at kommandoene skal feile sammen, og det er nettopp hva en transaksjon gjør.</p>" },
      { tittel: "Kolonnen oppgave", html: "<p>" + m("oppgave int NOT NULL REFERENCES oppgave(oid)") + ". Typen int passer med oid. REFERENCES gjør den til FN. NOT NULL er et tillegg: et emneord uten oppgave gir ingen mening.</p>" },
      { tittel: "Kolonnen ord", html: "<p>" + m("ord text NOT NULL CHECK (length(ord) >= 3)") + ". «3 eller mer» er " + m(">= 3") + ". NOT NULL trengs fordi CHECK slipper gjennom NULL.</p>" },
      { tittel: "Nøkkel (valgfritt)", html: "<p>" + m("PRIMARY KEY (oppgave, ord)") + " hindrer samme ord to ganger på én oppgave. Teksten krever det ikke, og sensorveiledningen sier ingenting om det, men det viser at du har tenkt på nøkler.</p>" },
      { tittel: "Sett inn dataene og avslutt", html: "<p>Én INSERT med tre VALUES-tupler, deretter " + m("COMMIT;") + ". Alle tre radene oppfyller FN (oppgave 1 og 2 finnes) og CHECK (8, 6 og 3 tegn).</p>" + fig("h25-sql-2-3-los") }
    ],
    provSelv: [
      { type: "bucket", tittel: "Godtas raden?",
        spec: {
          id: "h25-2-3-godtas", mode: "bucket",
          prompt: "<p>Tabellen er laget med " + m("oppgave int REFERENCES oppgave(oid)") + " og " + m("ord text CHECK (length(ord) >= 3)") + ", <b>uten</b> NOT NULL og uten PN. Oppgavene 1–8 finnes. Hvilke INSERT-er godtas?</p>",
          items: [
            { id: "a", html: m("(2, 'CSS')"), explain: "Lengde 3, og 3 >= 3 er TRUE." },
            { id: "b", html: m("(2, 'JS')"), explain: "Lengde 2. CHECK gir FALSE." },
            { id: "c", html: m("(3, NULL)"), explain: "length(NULL) er NULL, og CHECK avviser bare FALSE. Raden slipper inn. Det er grunnen til NOT NULL." },
            { id: "d", html: m("(99, 'Test')"), explain: "Oppgave 99 finnes ikke. FN avviser." },
            { id: "e", html: m("(NULL, 'Test')"), explain: "En FN-kolonne uten NOT NULL kan være NULL. Raden godtas." },
            { id: "f", html: m("(1, 'Struktur')") + " for andre gang", explain: "Uten PN eller UNIQUE er det ingenting som stopper en dobbel rad." }
          ],
          zones: [{ id: "ja", label: "Godtas" }, { id: "nei", label: "Avvises" }],
          answer: { a: "ja", b: "nei", c: "ja", d: "nei", e: "ja", f: "ja" },
          oppsummering: "<p>Tre av de godtatte radene er uønsket. NOT NULL på begge kolonnene og " + m("PRIMARY KEY (oppgave, ord)") + " stopper dem.</p>"
        } }
    ],
    lf:
      "<p>LF har de riktige kommandoene, men sier ikke at CHECK slipper gjennom NULL. Med bare " + m("ord text CHECK (length(ord) >= 3)") + " kan ord være NULL. " +
      "Vi legger til NOT NULL på begge kolonnene og en PN (oppgave, ord) som frivillig tillegg. LF forklarer heller ikke hvorfor BEGIN … COMMIT oppfyller kravet: feiler INSERT, rulles også CREATE TABLE tilbake, slik at tabellen ikke finnes etterpå.</p>",
    feil: [
      "Å glemme BEGIN og COMMIT. Da er hver kommando sin egen transaksjon, og tabellen blir stående selv om INSERT feiler.",
      "Å skrive " + m("CHECK (length(ord) > 3)") + ". Da avvises CSS, og hele transaksjonen feiler.",
      "Å skrive " + m("REFERENCES oppgave") + " på feil kolonne eller med feil type (text i stedet for int).",
      "Å sette tall i fnutter eller tekst uten fnutter i VALUES.",
      "Å tro at CHECK stopper NULL."
    ],
    relatert: [
      { href: "04-sql.html#fane=skranker", tekst: "CREATE TABLE og skranker" },
      { href: "04-sql.html#fane=endring", tekst: "INSERT, UPDATE, DELETE og transaksjoner" }
    ]
  };

  /* ================================================================ 2.4 */
  var FOR24 = { navn: "oppgave (før)", kolonner: OPPG_KOL, rader: kopi(OPPG) };
  var ETTER24 = kopi(OPPG); ETTER24[1][2] = 2; ETTER24[5][2] = 3;
  H.oppg["2-4"] = {
    kort:
      "<p>Noen oppgaver har ingen ansvarlig (NULL). Disse skal få prosjektlederen for sitt prosjekt som ansvarlig. Du skal skrive én UPDATE. " +
      "Fullt hus krever " + m("UPDATE oppgave SET ansvarlig = …") + ", en delspørring som henter lederen for riktig prosjekt, og " + m("WHERE ansvarlig IS NULL") + ".</p>",
    kunnskap: [
      {
        tittel: "UPDATE … SET … WHERE", merke: "kommer ofte",
        eli5: "<p>UPDATE retter på lapper som allerede ligger i tabellen. WHERE sier hvilke lapper. SET sier hva som skal stå der etterpå.</p>",
        normal:
          "<p>" + m("UPDATE oppgave SET ansvarlig = 2 WHERE oid = 2;") + " endrer én rad. Uten WHERE endres <i>alle</i> rader. SET-uttrykket regnes ut på nytt for hver rad som WHERE slipper gjennom.</p>",
        teknisk:
          "<p>UPDATE går gjennom tabellen, tester WHERE for hver rad og regner ut SET-uttrykkene med radens gamle verdier. Svaret fra databasen er antall endrede rader (her " + m("UPDATE 2") + ").</p>",
        lenke: { href: "04-sql.html#fane=endring", tekst: "INSERT, UPDATE og DELETE →" }
      },
      {
        tittel: "IS NULL, ikke = NULL", merke: "kommer ofte",
        eli5: "<p>Du kan ikke spørre om «vet ikke» er lik «vet ikke». Du må spørre: «står det vet ikke her?» Det er IS NULL.</p>",
        normal:
          "<p>" + m("ansvarlig = NULL") + " gir NULL for alle rader, også der ansvarlig er NULL. WHERE slipper bare gjennom TRUE, så ingen rader endres. " + m("ansvarlig IS NULL") + " gir TRUE for oppgave 2 og 6.</p>" + fig("h25-sql-lik-null"),
        teknisk:
          "<p>IS NULL og IS NOT NULL gir alltid TRUE eller FALSE. Enhver sammenligning med =, !=, &lt; og så videre mot NULL gir NULL. Sensor har trukket for " + m("!= NULL") + " før (H20).</p>",
        lenke: { href: "05-sql-videre.html#fane=null", tekst: "NULL →" }
      },
      {
        tittel: "Delspørring som gir én verdi", merke: "kommer ofte",
        eli5: "<p>En liten spørring i parentes kan svare med ett tall. Det tallet kan du bruke akkurat som om du hadde skrevet det selv.</p>",
        normal:
          "<p>" + m("(SELECT p.leder FROM prosjekt AS p WHERE p.pid = 1)") + " gir 2. En slik delspørring kan stå der du ellers ville skrevet en verdi, for eksempel etter " + m("SET ansvarlig =") + ".</p>",
        teknisk:
          "<p>En skalar delspørring må gi høyst én rad med én kolonne. Gir den ingen rader, blir verdien NULL. Gir den flere, feiler kommandoen. Her er det trygt, fordi pid er PN i prosjekt.</p>",
        lenke: { href: "05-sql-videre.html#fane=delsporringer", tekst: "Delspørringer →" }
      },
      {
        tittel: "Korrelert delspørring: bruker raden som oppdateres", merke: "eksamensbasert",
        eli5: "<p>For hver oppgave som mangler ansvarlig, kikker vi på prosjektnummeret <i>til akkurat den oppgaven</i> og slår opp lederen.</p>",
        normal:
          "<p>" + m("WHERE p.pid = o.prosjekt") + " bruker o.prosjekt fra raden UPDATE står på. Derfor gir delspørringen 2 for oppgave 2 (prosjekt 1) og 3 for oppgave 6 (prosjekt 5).</p>",
        teknisk:
          "<p>En delspørring er korrelert når den viser til en kolonne fra den ytre spørringen. Den beregnes da én gang per ytre rad. Gi tabellen et alias (" + m("UPDATE oppgave AS o") + ") så det er tydelig at o.prosjekt er den ytre raden. " +
          "PostgreSQL har også " + m("UPDATE … FROM prosjekt AS p WHERE …") + ", men den står ikke i lysarkene.</p>",
        lenke: { href: "05-sql-videre.html#fane=delsporringer", tekst: "Korrelerte delspørringer →" }
      }
    ],
    oppskrift: [
      "Finn tabellen som skal endres (oppgave) og kolonnen (ansvarlig).",
      "Skriv WHERE for radene som skal endres. Bruk IS NULL når du ser etter NULL.",
      "Finn den nye verdien. Ligger den i en annen tabell, skriv en delspørring som gir nøyaktig én verdi.",
      "Koble delspørringen til raden som oppdateres via en kolonne i den ytre tabellen (o.prosjekt), og bruk alias.",
      "Sjekk at delspørringen gir høyst én rad (filtrer på en PN).",
      "Test som SELECT først: velg den gamle og den nye verdien for radene WHERE treffer."
    ],
    demoer: [
      { type: "sql", tittel: "Forhåndsvisning med SELECT", sql: S["2-4-forhand"],
        tekst: "<p>Motoren kjører bare SELECT, men det er nyttig uansett: skriv WHERE og SET-uttrykket som en SELECT først. Den viser at nøyaktig to rader endres, og hva de endres til.</p>" },
      { type: "sqlSteps", tittel: "UPDATE rad for rad", sql: S["2-4"], tabeller: [PROSJEKT], visInndata: true,
        steg: [
          { tekst: "Før: oppgave 2 og 6 har ingen ansvarlig.", tabell: FOR24 },
          { line: 8, tekst: "WHERE slipper bare gjennom radene der ansvarlig IS NULL er TRUE: oppgave 2 og 6.",
            tabell: { navn: "oppgave", kolonner: OPPG_KOL, rader: kopi(OPPG), marks: { rader: { 0: "drop", 1: "hit", 2: "drop", 3: "drop", 4: "drop", 5: "hit", 6: "drop", 7: "drop" } } } },
          { line: 6, tekst: "Oppgave 2 har prosjekt 1. Delspørringen finner prosjektet med pid = 1 og gir lederen 2 (Ole).",
            tabeller: [{ navn: "rad oid = 2", kolonner: OPPG_KOL, rader: [OPPG[1].slice()], marks: { celler: { "0,prosjekt": "hit" } } },
              { navn: "prosjekt", kolonner: PROSJEKT.kolonner, rader: kopi(PROSJEKT.rader), marks: { rader: { 0: "hit" } } }] },
          { line: 6, tekst: "Oppgave 6 har prosjekt 5. Delspørringen gir lederen 3 (Nasir).",
            tabeller: [{ navn: "rad oid = 6", kolonner: OPPG_KOL, rader: [OPPG[5].slice()], marks: { celler: { "0,prosjekt": "hit" } } },
              { navn: "prosjekt", kolonner: PROSJEKT.kolonner, rader: kopi(PROSJEKT.rader), marks: { rader: { 4: "hit" } } }] },
          { line: 3, tekst: "Etter: to rader er endret (UPDATE 2). Alle andre rader er urørt.",
            tabell: { navn: "oppgave (etter)", kolonner: OPPG_KOL, rader: ETTER24, marks: { celler: { "1,ansvarlig": "hit", "5,ansvarlig": "hit" } } } }
        ] },
      { type: "sql", tittel: "Fellen: = NULL", sql: "SELECT o.oid, o.ansvarlig\nFROM oppgave AS o\nWHERE o.ansvarlig = NULL;",
        tekst: "<p>Med " + m("= NULL") + " treffer WHERE ingen rader. Den samme betingelsen i UPDATE ville endret 0 rader, uten noen feilmelding.</p>" }
    ],
    losning: [
      { tittel: "Hvilke rader?", html: "<p>Bare oppgaver uten ansvarlig: " + m("WHERE o.ansvarlig IS NULL") + ". Med = NULL ville ingenting skjedd.</p>" },
      { tittel: "Hvilken verdi?", html: "<p>Lederen til prosjektet oppgaven hører til. Den står i prosjekt.leder, og prosjektet finnes via oppgave.prosjekt → prosjekt.pid.</p>" },
      { tittel: "Delspørringen", html: "<p>" + m("(SELECT p.leder FROM prosjekt AS p WHERE p.pid = o.prosjekt)") + ". Den er korrelert (bruker o.prosjekt) og gir én verdi, fordi pid er PN.</p>" },
      { tittel: "Hele kommandoen", html: fig("h25-sql-2-4-los") + "<p>På eksempeldataene får oppgave 2 ansvarlig 2 (Ole) og oppgave 6 ansvarlig 3 (Nasir).</p>" },
      { tittel: "Om skjemafeilen", html: "<p>CREATE-skriptet mangler kolonnen oppgave.prosjekt, men eksempeldataene har den, og vi bruker den. Sensor godtar generelt å finne prosjektet via den ansvarliges medlemskap. Det går ikke her: radene som skal endres, har jo ingen ansvarlig.</p>" }
    ],
    provSelv: [
      { type: "sqlTask", spec: {
        id: "h25-2-4-forhand", tittel: "Skriv forhåndsvisningen",
        tekst: "<p>Motoren kan ikke kjøre UPDATE. Skriv i stedet en SELECT som viser oid og den nye ansvarlige (prosjektlederen) for alle oppgaver som mangler ansvarlig. Bruk den samme delspørringen som du ville brukt i SET.</p>",
        fasit: "SELECT o.oid,\n       (SELECT p.leder FROM prosjekt AS p WHERE p.pid = o.prosjekt) AS ny_ansvarlig\nFROM oppgave AS o\nWHERE o.ansvarlig IS NULL;",
        godta: ["SELECT o.oid, p.leder AS ny_ansvarlig\nFROM oppgave AS o\n  INNER JOIN prosjekt AS p ON (p.pid = o.prosjekt)\nWHERE o.ansvarlig IS NULL;"],
        hint: [
          "Bruk " + m("IS NULL") + ", ikke " + m("= NULL") + ".",
          "Delspørringen: " + m("(SELECT p.leder FROM prosjekt AS p WHERE p.pid = o.prosjekt)") + "."
        ],
        tester: "oppgave 9 i prosjekt 1 mangler også ansvarlig"
      } }
    ],
    lf:
      "<p>LF skriver delspørringen med det ukvalifiserte navnet " + m("prosjekt") + ". Det virker, fordi tabellen prosjekt ikke har noen kolonne med det navnet, så navnet løses til den ytre tabellen oppgave. Men det er lett å misforstå. " +
      "Vi bruker alias (o og p) så det er tydelig at det er oppgavens prosjekt. LF sier heller ikke at sensors alternativ (prosjekt via medlemskap) ikke virker for akkurat denne oppgaven, eller at = NULL ikke ville endret noe.</p>",
    feil: [
      m("WHERE ansvarlig = NULL") + ": gir 0 endrede rader.",
      "Å glemme WHERE: da får alle oppgaver prosjektlederen som ansvarlig.",
      "En delspørring som ikke er koblet til raden (uten " + m("p.pid = o.prosjekt") + "). Den gir flere rader og feiler, eller samme leder overalt.",
      "Å skrive UPDATE på prosjekt i stedet for oppgave.",
      "Å bruke medlemskap til å finne prosjektet. Radene som skal endres, har ingen ansvarlig og dermed ikke noe medlemskap."
    ],
    relatert: [
      { href: "04-sql.html#fane=endring", tekst: "UPDATE og DELETE" },
      { href: "05-sql-videre.html#fane=delsporringer", tekst: "Delspørringer" }
    ]
  };

  /* ================================================================ 2.5 */
  H.oppg["2-5"] = {
    kort:
      "<p>Et prosjekt er stort når det har flere enn 3 medlemmer. Lengden er antall dager fra første til siste frist. Finn lengden til de store prosjektene. " +
      "Fullt hus krever at du finner de store prosjektene med GROUP BY og " + m("HAVING count(*) > 3") + ", regner " + m("max(frist) - min(frist)") + " per prosjekt med GROUP BY, og passer på at medlemmer og oppgaver ikke ganges med hverandre.</p>",
    kunnskap: [
      {
        tittel: "GROUP BY og aggregater", merke: "kommer ofte",
        eli5: "<p>GROUP BY legger lappene i bunker, én bunke per prosjekt. Så teller du eller finner største og minste i hver bunke.</p>",
        normal:
          "<p>" + m("SELECT m.prosjekt, count(*) FROM medlem AS m GROUP BY m.prosjekt") + " gir én rad per prosjekt med antall medlemmer. På eksempeldataene har alle prosjektene 1 eller 2 medlemmer.</p>",
        teknisk:
          "<p>Etter GROUP BY kan SELECT bare inneholde grupperte kolonner og aggregater (count, sum, min, max, avg). Grupperer du på en PN, kan andre kolonner fra samme tabell stå i SELECT (PostgreSQL godtar det, og sensor trekker ikke). Manglende GROUP BY gir −2.</p>",
        lenke: { href: "05-sql-videre.html#fane=aggregering", tekst: "Aggregering og GROUP BY →" }
      },
      {
        tittel: "HAVING filtrerer grupper, WHERE filtrerer rader", merke: "kommer ofte",
        eli5: "<p>WHERE kaster lapper før du lager bunkene. HAVING kaster hele bunker etterpå, for eksempel de som er for små.</p>",
        normal:
          "<p>«Flere enn 3 medlemmer» gjelder en hel gruppe, så det står i HAVING: " + m("GROUP BY m.prosjekt HAVING count(*) > 3") + ". «Flere enn 3» betyr " + m("> 3") + ", ikke " + m(">= 3") + ".</p>",
        teknisk:
          "<p>WHERE utføres før GROUP BY og kan ikke inneholde aggregater (−2 hos sensor). HAVING utføres etter. Et SELECT-alias kan ikke brukes i HAVING. Kurset bruker alltid HAVING sammen med GROUP BY.</p>",
        lenke: { href: "05-sql-videre.html#fane=aggregering", tekst: "HAVING →" }
      },
      {
        tittel: "Join av to «mange»-tabeller ganger radene", merke: "eksamensbasert",
        eli5: "<p>Har et prosjekt 2 medlemmer og 2 oppgaver, og du legger alle sammen i én tabell, får du hvert medlem én gang per oppgave: 4 lapper. Teller du da, tror du det er 4 medlemmer.</p>",
        normal:
          "<p>Både medlem og oppgave har mange rader per prosjekt. Joiner du begge med prosjekt i samme FROM, får hvert prosjekt medlemmer × oppgaver rader. count(*) teller da produktet. " +
          "Jobbportal, Sikre internett og Fiks klimaendringene får 4 hver og ser «store» ut, selv om de bare har 2 medlemmer.</p>" + fig("h25-sql-radmult"),
        teknisk:
          "<p>Tell hver «mange»-tabell for seg: i en delspørring (" + m("WHERE p.pid IN (…)") + ") eller en WITH. Alternativet " + m("count(DISTINCT m.ansatt)") + " gir også riktig antall medlemmer, men max/min tåler dupliseringen bare fordi de ikke påvirkes av gjentatte verdier. sum og count ville ikke tålt den.</p>",
        lenke: { href: "05-sql-videre.html#fane=aggregering", tekst: "Aggregering etter join →" }
      },
      {
        tittel: "Datodifferanse, max og min", merke: "eksamensbasert",
        eli5: "<p>Den siste fristen minus den første fristen gir antall dager mellom dem.</p>",
        normal:
          "<p>" + m("max(o.frist) - min(o.frist)") + " per prosjekt. Jobbportal har fristene 11. og 13. desember, altså 2 dager. Sikre internett har 15. og 23. desember, altså 8.</p>",
        teknisk:
          "<p>I PostgreSQL gir date − date et heltall (antall dager). max og min hopper over NULL, og frist er NOT NULL uansett. Et prosjekt med én oppgave får lengde 0.</p>",
        lenke: { href: "05-sql-videre.html#fane=aggregering", tekst: "max og min →" }
      },
      {
        tittel: "Delspørring med IN, eller WITH", merke: "kommer ofte",
        eli5: "<p>Lag først en liste over de store prosjektene. Bruk så lista til å plukke ut de riktige oppgavene.</p>",
        normal:
          "<p>" + m("WHERE p.pid IN (SELECT m.prosjekt FROM medlem AS m GROUP BY m.prosjekt HAVING count(*) > 3)") + " beholder bare de store prosjektene. Det samme kan skrives med " + m("WITH store AS (…)") + " og en join.</p>",
        teknisk:
          "<p>IN med delspørring tester medlemskap i en mengde og dupliserer aldri rader. En join mot en WITH-tabell gjør det samme når WITH-tabellen har én rad per prosjekt. Begge måtene er vanlige i kursets LF.</p>",
        lenke: { href: "05-sql-videre.html#fane=with", tekst: "WITH →" }
      }
    ],
    oppskrift: [
      "Del oppgaven i to deler som hver kan regnes for seg: «hvilke prosjekter er store?» og «hva er lengden?».",
      "Skriv den første delen som egen spørring: GROUP BY per prosjekt og HAVING på antallet. Les «flere enn» som >.",
      "Skriv den andre delen: join prosjekt med oppgave, GROUP BY per prosjekt, og regn max − min.",
      "Koble delene med " + m("IN (delspørring)") + " eller en WITH. Ikke join begge «mange»-tabellene i samme FROM før du teller.",
      "Velg kolonner som viser hvilket prosjekt det gjelder (navn) og lengden, med et tydelig alias.",
      "Test: hva blir svaret på eksempeldataene? Er det tomt, sjekk at det stemmer med dataene (her: ingen har mer enn 2 medlemmer)."
    ],
    demoer: [
      { type: "sql", tittel: "Medlemmer per prosjekt", sql: "SELECT m.prosjekt, count(*) AS medlemmer\nFROM medlem AS m\nGROUP BY m.prosjekt;",
        tekst: "<p>Ingen prosjekter har mer enn 2 medlemmer i eksempeldataene. Det riktige svaret på 2.5 er derfor tomt.</p>" },
      { type: "sql", tittel: "Fellen: medlem og oppgave i samme join", sql: S["2-5-naiv"],
        tekst: "<p>Følg mellomtabellen etter FROM: Jobbportal har 2 medlemmer og 2 oppgaver og gir 4 rader. count(*) blir 4, og tre prosjekter slipper gjennom HAVING, selv om ingen er store.</p>" },
      { type: "sql", data: "felle", tittel: "Riktig svar på testdatabasen", sql: S["2-5"],
        tekst: "<p>" + TESTDB + "</p><p>Jobbportal har nå 4 medlemmer og er det eneste store prosjektet. Lengden er 2 dager. Billettsystem har 3 medlemmer og er ikke stort.</p>" },
      { type: "sql", tittel: "Lengden til alle prosjektene", sql: "SELECT p.navn, max(o.frist) - min(o.frist) AS lengde\nFROM prosjekt AS p\n  INNER JOIN oppgave AS o ON (o.prosjekt = p.pid)\nGROUP BY p.pid, p.navn;",
        tekst: "<p>Uten filteret ser du at max − min virker: 0, 2, 0, 8 og 1 dager. Nyttig for å sjekke delen som regner lengde.</p>" }
    ],
    losning: [
      { tittel: "Finn de store prosjektene", html: "<p>Grupper medlem per prosjekt og behold gruppene med flere enn 3 rader:</p>" + pre("SELECT m.prosjekt\nFROM medlem AS m\nGROUP BY m.prosjekt\nHAVING count(*) > 3") + "<p>count(*) teller medlemmer riktig, fordi PN (prosjekt, ansatt) hindrer at samme ansatt står to ganger.</p>" },
      { tittel: "Regn lengden", html: "<p>Join prosjekt med oppgave, grupper per prosjekt og regn " + m("max(o.frist) - min(o.frist) AS lengde") + ".</p>" },
      { tittel: "Koble delene uten å gange", html: "<p>Bruk den første delen som " + m("WHERE p.pid IN (…)") + ". Da kommer medlem aldri inn i samme FROM som oppgave, og ingen rader ganges.</p>" },
      { tittel: "Hele spørringen", html: fig("h25-sql-2-5-los") + "<p>Det samme med WITH:</p>" + pre(S["2-5-with"] || "") },
      { tittel: "Sjekk svaret", html: "<p>På eksempeldataene er svaret tomt. Det er riktig, fordi ingen prosjekter har mer enn 2 medlemmer. Prosjekter uten oppgaver faller bort med indre join. Teksten sier ikke hva lengden deres er, så det er greit, men skriv det gjerne som en kommentar.</p>" }
    ],
    provSelv: [
      { type: "sqlTask", spec: {
        id: "h25-2-5", tittel: "Lengden til store prosjekter",
        tekst: "<p>Finn navn og lengde (antall dager fra første til siste frist) for alle prosjekter med flere enn 3 medlemmer.</p>",
        fasit: S["2-5"],
        godta: [S["2-5-with"],
          "SELECT p.pid, p.navn, max(o.frist) - min(o.frist) AS lengde\nFROM prosjekt AS p\n  INNER JOIN oppgave AS o ON (o.prosjekt = p.pid)\nWHERE p.pid IN (SELECT m.prosjekt FROM medlem AS m GROUP BY m.prosjekt HAVING count(*) > 3)\nGROUP BY p.pid, p.navn;"],
        hint: [
          "Svaret på eksempeldataene er tomt. Det er riktig.",
          "Finn de store prosjektene i en egen delspørring på medlem med GROUP BY og HAVING.",
          "Joiner du medlem og oppgave i samme FROM, teller count(*) medlemmer × oppgaver."
        ],
        tester: "Jobbportal har 4 medlemmer og Billettsystem 3"
      } },
      { type: "regn", tittel: "Regn ut først: hva teller count(*)?",
        spec: {
          id: "h25-2-5-regn-count",
          sporsmal: "<p>Den naive spørringen joiner prosjekt med både medlem og oppgave, og på eksempeldataene viser den " + m("rader = 4") + " for Jobbportal:</p>" +
            pre((S["2-5-naiv"] || "").replace(/^--.*\n/, "")) +
            "<p>Hvor mange <b>medlemmer</b> har Jobbportal egentlig? Tell i medlem.</p>",
          fasit: 2, enhet: "medlemmer",
          vanligeFeil: [
            { verdi: 4, hint: "4 er det count(*) viser, men det er antall rader etter joinen, ikke antall medlemmer. Jobbportal har 2 medlemmer og 2 oppgaver, og joinen lager én rad for hver kombinasjon av medlem og oppgave: 2 · 2 = 4." },
            { verdi: 1, hint: "Tell radene i medlem der prosjekt = 2. Det er mer enn én." }
          ],
          hint: "Se bare på medlem: hvor mange rader har prosjekt = 2 (Jobbportal)?",
          forklaring: "<p>medlem har to rader for prosjekt 2, så Jobbportal har <b>2</b> medlemmer. Etter joinen med oppgave (også 2 rader) står hvert medlem én gang per oppgave, og count(*) teller 2 · 2 = 4. Derfor slipper Jobbportal, Sikre internett og Fiks klimaendringene gjennom " + m("HAVING count(*) > 3") + ", selv om ingen av dem har flere enn 2 medlemmer.</p>"
        } },
      { type: "finnFeil", tittel: "Finn feilen i den naive spørringen",
        spec: {
          id: "h25-2-5-finnfeil",
          sporsmal: "<p>Spørringen skal finne lengden til prosjekter med flere enn 3 medlemmer. Den gir 3 rader på eksempeldataene, men riktig svar er tomt. Hvilken linje er med på å lage feilen?</p>",
          tittel: "Den naive spørringen",
          linjer: [
            "SELECT p.navn, count(*) AS rader,",
            "       max(o.frist) - min(o.frist) AS lengde",
            "FROM prosjekt AS p",
            "  INNER JOIN medlem AS m ON (m.prosjekt = p.pid)",
            "  INNER JOIN oppgave AS o ON (o.prosjekt = p.pid)",
            "GROUP BY p.pid, p.navn",
            "HAVING count(*) > 3;"
          ],
          feil: [3, 4],
          hint: {
            6: "HAVING count(*) > 3 er riktig regel, og > er riktig for «flere enn». Men count(*) teller rader, og noe tidligere i spørringen har ganget opp radene.",
            1: "max − min er en grei måte å regne lengden på, og max og min tåler like rader. Feilen sitter et annet sted.",
            5: "GROUP BY per prosjekt er riktig. Se på hva som står i FROM."
          },
          forklaring: "<p>Feilen er at linje 4 og 5 står i samme FROM. Både medlem og oppgave har mange rader per prosjekt, så hvert prosjekt får medlemmer × oppgaver rader, og count(*) i linje 7 teller produktet i stedet for medlemmene. Løsningen er å finne de store prosjektene i en egen delspørring eller WITH på medlem, og bare joine oppgave i hoveddelen.</p>",
          linjeForklaring: { 3: "Første «mange»-tabell.", 4: "Andre «mange»-tabell i samme FROM: radene ganges.", 6: "Riktig regel, men den teller nå medlemmer × oppgaver." }
        } }
    ],
    lf:
      "<p>LF teller medlemmene i en egen WITH og regner lengden etterpå. Det er riktig, men LF forklarer ikke <i>hvorfor</i> delingen er nødvendig: joiner man medlem og oppgave i samme spørring, blir count(*) medlemmer × oppgaver, og tre prosjekter med bare 2 medlemmer ser store ut. " +
      "LF sier heller ikke at svaret på eksempeldataene er tomt, noe som kan få deg til å tro at spørringen er feil. Begge deler står over, kjørt i motoren.</p>",
    feil: [
      "Å joine prosjekt, medlem og oppgave i én FROM og bruke " + m("HAVING count(*) > 3") + ". Da telles medlemmer × oppgaver.",
      "Å skrive " + m("count(*) > 3") + " i WHERE (−2 for aggregat i WHERE).",
      "Å glemme GROUP BY i hoveddelen, slik at max − min regnes over alle oppgavene samlet (−2).",
      "Å lese «flere enn 3» som " + m(">= 3") + ".",
      "Å regne min − max og få et negativt tall."
    ],
    relatert: [
      { href: "05-sql-videre.html#fane=aggregering", tekst: "Aggregering, GROUP BY og HAVING" },
      { href: "05-sql-videre.html#fane=delsporringer", tekst: "Delspørringer med IN" },
      { href: "05-sql-videre.html#fane=with", tekst: "WITH og VIEW" }
    ]
  };

  /* ================================================================ 2.6 */
  var VIEW_RES = { navn: "prosjektstatus", kolonner: ["navn", "prosent_ferdig"], rader: [["Ny nettside", 100], ["Jobbportal", 100], ["Billettsystem", 0], ["Sikre internett", 0], ["Fiks klimaendringene", 0]] };
  H.oppg["2-6"] = {
    kort:
      "<p>Lag et VIEW prosjektstatus med navnet på hvert prosjekt og hvor mange prosent av oppgavene som er ferdige. Kolonnen skal hete prosent_ferdig, og viewet skal sorteres fra høyest til lavest. " +
      "Fullt hus krever " + m("CREATE VIEW prosjektstatus AS") + ", F = antall ferdige og T = antall oppgaver per prosjekt (GROUP BY), en divisjon som ikke kutter desimalene, aliaset prosent_ferdig og " + m("ORDER BY prosent_ferdig DESC") + ".</p>",
    kunnskap: [
      {
        tittel: "CREATE VIEW", merke: "kommer ofte",
        eli5: "<p>Et VIEW er en lagret spørring med et navn. Hver gang noen ser på det, kjøres spørringen på nytt, så tallene er alltid ferske.</p>",
        normal:
          "<p>" + m("CREATE VIEW prosjektstatus AS SELECT …;") + " lagrer spørringen. Etterpå kan du skrive " + m("SELECT * FROM prosjektstatus;") + " som om det var en tabell. Ingen data kopieres.</p>",
        teknisk:
          "<p>Et VIEW er en navngitt spørring. Det brukes for utledede verdier som ellers ville blitt utdaterte. Mangler CREATE VIEW når oppgaven ber om det, har sensor trukket 3 poeng (H2020). Kolonnenavnene i viewet kommer fra SELECT-listen, så gi beregnede kolonner et alias.</p>",
        lenke: { href: "05-sql-videre.html#fane=with", tekst: "WITH og VIEW →" }
      },
      {
        tittel: "count(*) mot count(kolonne)", merke: "kommer ofte",
        eli5: "<p>count(*) teller alle lappene. count(ferdig) teller bare lappene der det står en ferdigdato.</p>",
        normal:
          "<p>ferdig er NULL til oppgaven er gjort. Da er " + m("count(o.ferdig)") + " antall ferdige (F) og " + m("count(*)") + " antall oppgaver (T). Jobbportal: F = 2, T = 2. Sikre internett: F = 0, T = 2.</p>",
        teknisk:
          "<p>Alle aggregater unntatt count(*) hopper over NULL. Det samme kan skrives " + m("count(*) FILTER (WHERE …)") + " eller med CASE, men count(kolonne) er det kurset bruker. Begge med count(*) gir 100 % overalt.</p>",
        lenke: { href: "05-sql-videre.html#fane=null", tekst: "Aggregater og NULL →" }
      },
      {
        tittel: "Heltallsdivisjon og ::float", merke: "eksamensbasert",
        eli5: "<p>Datamaskinen deler hele tall som et barn som ikke kan brøk: 1 delt på 2 blir 0, resten kastes. Gjør tallet om til et desimaltall først, så blir det 0,5.</p>",
        normal:
          "<p>count gir heltall. " + m("count(o.ferdig) / count(*)") + " er derfor heltallsdivisjon: 1/2 = 0. Skriv " + m("count(o.ferdig)::float") + " (eller " + m("100.0 * …") + ") før du deler. " +
          "På eksempeldataene er alle prosjektene 0 % eller 100 %, så feilen synes ikke. Sett oppgave 7 ferdig, og Sikre internett gir 0 i stedet for 50.</p>" + fig("h25-sql-heltall"),
        teknisk:
          "<p>" + m("::") + " binder sterkere enn * og /, så " + m("100 * count(o.ferdig)::float / count(*)") + " gjør bare telleren til flyttall, og det holder. " + m("100 * count(o.ferdig) / count(*)") + " (ganger først) gir riktig svar når prosenten er et helt tall, men kutter desimaler ellers (1/3 blir 33). " +
          m("100 * (F / T)") + " med parentes deler først og gir 0 for alt under 100 %.</p>",
        lenke: { href: "05-sql-videre.html#fane=null", tekst: "Andel og heltallsdivisjon →" }
      },
      {
        tittel: "ORDER BY … DESC og alias", merke: "kommer ofte",
        eli5: "<p>DESC betyr «størst først».</p>",
        normal:
          "<p>" + m("ORDER BY prosent_ferdig DESC") + " sorterer fra høyest til lavest. Et SELECT-alias kan brukes i ORDER BY, fordi ORDER BY utføres etter SELECT. Mangler ORDER BY, trekker sensor 2 poeng.</p>",
        teknisk:
          "<p>ORDER BY er lov i et VIEW i PostgreSQL. Strengt tatt er rekkefølgen bare garantert når du sorterer i spørringen mot viewet, men oppgaven ber om det, så ta det med.</p>",
        lenke: { href: "04-sql.html#fane=distinct", tekst: "ORDER BY →" }
      },
      {
        tittel: "Join og gruppering per prosjekt", merke: "kommer ofte",
        eli5: "<p>Legg oppgavene i bunker etter prosjekt, og hent navnet på prosjektet fra prosjekttabellen.</p>",
        normal:
          "<p>" + m("FROM prosjekt AS p INNER JOIN oppgave AS o ON (o.prosjekt = p.pid) GROUP BY p.pid, p.navn") + ". Grupper på pid (to prosjekter kan hete det samme) og ta med navn.</p>",
        teknisk:
          "<p>Indre join gjør at prosjekter uten oppgaver ikke kommer med. Det er bra her: T = 0 ville gitt deling på null. Med LEFT JOIN ville count(*) gitt T = 1 og 0 % for slike prosjekter, og count(o.oid) ville gitt deling på 0.</p>",
        lenke: { href: "05-sql-videre.html#fane=aggregering", tekst: "GROUP BY →" }
      }
    ],
    oppskrift: [
      "Skriv først SELECT-spørringen og test den. Pakk den inn i " + m("CREATE VIEW navn AS") + " til slutt.",
      "Finn hva som skal telles per gruppe, og hvilken kolonne som skiller (ferdig er NULL når oppgaven ikke er gjort).",
      "Bruk count(kolonne) for «de som har en verdi» og count(*) for «alle».",
      "Gjør om til flyttall før du deler (" + m("::float") + " eller " + m("100.0 *") + ").",
      "Gi kolonnen nøyaktig navnet oppgaven sier (" + m("AS prosent_ferdig") + ").",
      "Sorter som oppgaven sier, og sjekk DESC.",
      "Test på data der svaret ikke er 0 eller 100, ellers ser du ikke heltallsfeilen."
    ],
    demoer: [
      { type: "sqlSteps", tittel: "Hva CREATE VIEW gjør", sql: S["2-6"],
        steg: [
          { line: 1, tekst: "CREATE VIEW lagrer bare spørringen under navnet prosjektstatus. Ingen rader kopieres, og ingenting beregnes ennå." },
          { line: 4, tekst: "Når noen skriver SELECT * FROM prosjektstatus, kjøres spørringen. Først joines prosjekt og oppgave, og radene grupperes per prosjekt.",
            tabell: { navn: "per prosjekt (eksempeldata)", kolonner: ["navn", "F = count(o.ferdig)", "T = count(*)"], rader: [["Ny nettside", 1, 1], ["Jobbportal", 2, 2], ["Billettsystem", 0, 1], ["Sikre internett", 0, 2], ["Fiks klimaendringene", 0, 2]] } },
          { line: 3, tekst: "For hver gruppe regnes 100 · F / T med flyttall.",
            tabell: { navn: "prosjektstatus", kolonner: ["navn", "prosent_ferdig"], rader: kopi(VIEW_RES.rader) } },
          { line: 7, tekst: "ORDER BY prosent_ferdig DESC: 100 først, 0 sist. Dette er det SELECT * FROM prosjektstatus gir på eksempeldataene.", tabell: VIEW_RES },
          { tekst: "Senere blir oppgave 7 ferdig (UPDATE oppgave SET ferdig = … WHERE oid = 7). Viewet er ikke en kopi, så neste SELECT * FROM prosjektstatus viser 50 for Sikre internett med en gang.",
            tabell: { navn: "prosjektstatus (etter at oppgave 7 er ferdig)", kolonner: ["navn", "prosent_ferdig"], rader: [["Ny nettside", 100], ["Jobbportal", 100], ["Sikre internett", 50], ["Billettsystem", 0], ["Fiks klimaendringene", 0]], marks: { rader: { 2: "hit" } } } }
        ] },
      { type: "sql", data: "felle", tittel: "F og T med heltall og med flyttall", trace: false,
        sql: "SELECT o.prosjekt,\n       count(o.ferdig) AS f,\n       count(*) AS t,\n       count(o.ferdig) / count(*) AS heltall,\n       count(o.ferdig)::float / count(*) AS flyttall\nFROM oppgave AS o\nGROUP BY o.prosjekt;",
        tekst: "<p>" + TESTDB + "</p><p>Prosjekt 1 og 4 har F = 1 og T = 2. Heltallsdivisjonen gir 0, flyttall gir 0,5.</p>" },
      { type: "sql", data: "felle", tittel: "Fellen: 100 * (F / T)", sql: S["2-6-heltall"],
        tekst: "<p>Ny nettside og Sikre internett får 0 i stedet for 50. På eksempeldataene ville denne spørringen gitt riktig svar, fordi alt er 0 eller 100 der.</p>" },
      { type: "sql", data: "felle", tittel: "Riktig: med ::float", sql: S["2-6-select"],
        tekst: "<p>SELECT-delen av viewet (motoren kjører ikke CREATE VIEW). Nå får de to prosjektene 50, og sorteringen setter dem mellom 100 og 0.</p>" }
    ],
    losning: [
      { tittel: "Grupper per prosjekt", html: "<p>Join prosjekt og oppgave på " + m("o.prosjekt = p.pid") + " og grupper på " + m("p.pid, p.navn") + ".</p>" },
      { tittel: "Tell F og T", html: "<p>F = " + m("count(o.ferdig)") + ", fordi ferdig er NULL for oppgaver som ikke er gjort. T = " + m("count(*)") + ".</p>" },
      { tittel: "Del uten å miste desimaler", html: "<p>" + m("100 * count(o.ferdig)::float / count(*) AS prosent_ferdig") + ". Uten ::float blir 1/2 til 0.</p>" },
      { tittel: "Sorter og lag viewet", html: fig("h25-sql-2-6-los") + "<p>Eksempeldataene gir 100, 100, 0, 0, 0. Med oppgave 7 ferdig får Sikre internett 50.</p>" }
    ],
    provSelv: [
      { type: "sqlTask", spec: {
        id: "h25-2-6", tittel: "SELECT-delen av prosjektstatus",
        tekst: "<p>Motoren kjører ikke CREATE VIEW. Skriv SELECT-delen: navnet på hvert prosjekt og prosent ferdige oppgaver (kolonnen <b>prosent_ferdig</b>), sortert fra høyest til lavest.</p>",
        fasit: S["2-6-select"],
        godta: [
          "SELECT p.navn, 100.0 * count(o.ferdig) / count(*) AS prosent_ferdig\nFROM prosjekt AS p\n  INNER JOIN oppgave AS o ON (o.prosjekt = p.pid)\nGROUP BY p.pid, p.navn\nORDER BY prosent_ferdig DESC;"
        ],
        krav: [
          { med: "ORDER BY", tekst: "Viewet skal være sortert: ORDER BY prosent_ferdig DESC (−2 hvis det mangler)." },
          { kolonner: ["navn", "prosent_ferdig"], tekst: "Kolonnene skal hete navn og prosent_ferdig." }
        ],
        hint: [
          "F = " + m("count(o.ferdig)") + ", T = " + m("count(*)") + ".",
          "Gjør om til flyttall før du deler: " + m("count(o.ferdig)::float") + ".",
          "Er svaret riktig på eksempeldataene, men feil på testdatabasen? Da deler du sannsynligvis heltall."
        ],
        tester: "oppgave 7 er ferdig og oppgave 9 i prosjekt 1 ikke, så to prosjekter er 50 % ferdige"
      } },
      { type: "regn", tittel: "Regn ut først: heltallsdivisjon",
        spec: {
          id: "h25-2-6-regn-heltall",
          sporsmal: "<p>På testdatabasen har Sikre internett to oppgaver, og én av dem er ferdig. Altså er F = " + m("count(o.ferdig)") + " = 1 og T = " + m("count(*)") + " = 2. Hva gir dette uttrykket for Sikre internett?</p>" +
            pre("100 * (count(o.ferdig) / count(*))"),
          fasit: 0,
          vanligeFeil: [
            { verdi: 50, hint: "50 er riktig prosent, men det er ikke det uttrykket gir. Parentesen gjør at F / T regnes først, og count gir heltall." },
            { verdi: 0.5, hint: "0,5 er F / T med desimaler. Men count gir heltall, og da kutter divisjonen bort alt etter komma før vi ganger med 100." },
            { verdi: 100, hint: "100 får du bare når F = T. Her er F = 1 og T = 2." }
          ],
          hint: "Regn innenfra og ut. Hva blir 1 / 2 når begge er heltall?",
          forklaring: "<p>Parentesen regnes først: 1 / 2 med heltall gir <b>0</b>, fordi resten kastes. 100 · 0 = 0. Motoren gir 0 for Sikre internett med dette uttrykket, og 50 med " + m("100 * count(o.ferdig)::float / count(*)") + ". På eksempeldataene synes ikke feilen, fordi alle prosjektene der er 0 % eller 100 % ferdige.</p>"
        } }
    ],
    lf:
      "<p>LF bruker " + m("f::float / t") + ", men forklarer ikke hvorfor. Uten cast er F/T heltallsdivisjon og gir 0 for alt under 100 %. " +
      "Feilen synes ikke på eksempeldataene, fordi alle prosjektene der er 0 % eller 100 % ferdige, så du kan ikke teste deg fram til den. Med oppgave 7 satt ferdig gir heltallsversjonen 0 i stedet for 50 for Sikre internett (motorverifisert). " +
      "LF forklarer heller ikke at count(ferdig) teller bare ikke-NULL, som er hele trikset for F.</p>",
    feil: [
      "Å glemme CREATE VIEW når oppgaven ber om et view.",
      "Heltallsdivisjon: " + m("100 * (count(o.ferdig) / count(*))") + " gir 0 for alt under 100 %.",
      "Å bruke count(*) for både F og T. Da blir alt 100 %.",
      "Å glemme DESC eller hele ORDER BY (−2).",
      "Å kalle kolonnen noe annet enn prosent_ferdig, eller ikke gi den navn i det hele tatt.",
      "Å telle ferdige med " + m("WHERE o.ferdig IS NOT NULL") + ". Da forsvinner de uferdige oppgavene før T telles, og alle prosjekter med minst én ferdig blir 100 %."
    ],
    relatert: [
      { href: "05-sql-videre.html#fane=with", tekst: "WITH og VIEW" },
      { href: "05-sql-videre.html#fane=null", tekst: "NULL, aggregater og heltallsdivisjon" },
      { href: "05-sql-videre.html#fane=aggregering", tekst: "Aggregering" }
    ]
  };

  /* ================================================================ 2.7 */
  var TIMELISTE = "SELECT o.ansvarlig AS aid, 7 AS timer\nFROM oppgave AS o\nUNION ALL\nSELECT p.leder AS aid, 2 AS timer\nFROM prosjekt AS p\n  INNER JOIN oppgave AS o ON (o.prosjekt = p.pid);";
  H.oppg["2-7"] = {
    kort:
      "<p>En ansatt jobber 7 timer per oppgave den er ansvarlig for, og 2 timer per oppgave i prosjekter den leder. Finn navn og totalt antall timer for <i>alle</i> ansatte, også dem med 0 timer. " +
      "Fullt hus krever begge timekildene, at like bidrag ikke slås sammen (UNION ALL), at ansatte uten timer er med (LEFT JOIN), og sum med GROUP BY per ansatt.</p>",
    kunnskap: [
      {
        tittel: "UNION mot UNION ALL", merke: "eksamensbasert",
        eli5: "<p>UNION er som å legge to bunker lapper sammen og kaste alle kopier. UNION ALL legger dem sammen og beholder alt. Er to lapper like fordi Kari har gjort to like jobber, vil du ikke kaste den ene.</p>",
        normal:
          "<p>Kari er ansvarlig for oppgave 1 og 7. Begge gir raden (1, 7). UNION fjerner den ene, og Kari får 7 timer i stedet for 14. UNION ALL beholder begge.</p>" + fig("h25-sql-timeliste"),
        teknisk:
          "<p>UNION, INTERSECT og EXCEPT gir mengder (uten duplikater). Med ALL gir de multimengder: UNION ALL legger sammen antallet. Begge delene må ha like mange kolonner med samme typer. Kolonnenavnene kommer fra den første delen.</p>",
        lenke: { href: "05-sql-videre.html#fane=mengde", tekst: "Mengdeoperatorer →" }
      },
      {
        tittel: "WITH: gi en delspørring et navn", merke: "kommer ofte",
        eli5: "<p>Lag først en hjelpeliste, gi den et navn, og bruk navnet i den egentlige spørringen.</p>",
        normal:
          "<p>" + m("WITH arbeid AS (…) SELECT … FROM ansatt AS a LEFT JOIN arbeid AS ar …") + ". arbeid er timelista: én rad per arbeidsbit med (aid, timer).</p>",
        teknisk:
          "<p>WITH-tabellen finnes bare i spørringen den står foran. Den kan brukes som en vanlig tabell i FROM. Flere WITH-deler skilles med komma.</p>",
        lenke: { href: "05-sql-videre.html#fane=with", tekst: "WITH →" }
      },
      {
        tittel: "LEFT JOIN: også de uten timer", merke: "kommer ofte",
        eli5: "<p>Start med lista over alle ansatte. Finn timene deres. Har noen ingen timer, står de der likevel, med et tomt felt.</p>",
        normal:
          "<p>" + m("FROM ansatt AS a LEFT JOIN arbeid AS ar ON (ar.aid = a.aid)") + " beholder alle ansatte. En ansatt uten bidrag får én rad med NULL, og " + m("sum(ar.timer)") + " blir NULL. Oppgaven godtar NULL.</p>",
        teknisk:
          "<p>Med indre join forsvinner ansatte uten timer. Det har sensor trukket 2 poeng for før (H2019 2.5). Rader i timelista med aid NULL (oppgaver uten ansvarlig) finner ingen ansatt og faller bort av seg selv.</p>",
        lenke: { href: "05-sql-videre.html#fane=ytre-join", tekst: "Ytre join →" }
      },
      {
        tittel: "sum og NULL, og coalesce", merke: "kommer ofte",
        eli5: "<p>Legger du sammen ingenting, sier SQL «vet ikke» i stedet for 0. Vil du ha 0, kan du be om det.</p>",
        normal:
          "<p>sum hopper over NULL. Er alle verdiene NULL (eller det ikke finnes noen), blir sum NULL. " + m("coalesce(sum(ar.timer), 0)") + " gjør NULL om til 0. Oppgaven sier at både 0 og NULL er greit.</p>",
        teknisk:
          "<p>count gir 0 på tom mengde, mens sum, min, max og avg gir NULL. coalesce(x, y) gir den første verdien som ikke er NULL.</p>",
        lenke: { href: "05-sql-videre.html#fane=null", tekst: "Aggregater og NULL →" }
      },
      {
        tittel: "Grupper på aid, ikke bare navn", merke: "kommer ofte",
        eli5: "<p>To ansatte kan hete Kari. Bunker du etter navn, havner begge i samme bunke.</p>",
        normal:
          "<p>" + m("GROUP BY a.aid, a.navn") + ". Grupperer du bare på navn, slås ansatte med samme navn sammen. aid er PN, så navn kan stå i SELECT når aid er gruppert.</p>",
        teknisk:
          "<p>Sensor trekker ikke for å gruppere bare på PN og likevel velge andre kolonner fra samme tabell. PostgreSQL godtar det fordi PN bestemmer resten av raden.</p>",
        lenke: { href: "05-sql-videre.html#fane=aggregering", tekst: "GROUP BY →" }
      },
      {
        tittel: "To LEFT JOIN-er i samme FROM ganger radene", merke: "eksamensbasert",
        eli5: "<p>Hvis du henter Oles oppgaver og Oles prosjektoppgaver i samme tabell, får du hver av hans egne oppgaver én gang for hver prosjektoppgave. Da teller du alt for mange timer.</p>",
        normal:
          "<p>" + m("ansatt ⟕ oppgave (ansvar) ⟕ prosjekt ⟕ oppgave (ledelse)") + " gir ansvar × ledelse rader per ansatt. Ole får 27 og Nasir 36 i stedet for 13 og 15. Stable først med UNION ALL, eller tell hver kilde i en egen skalar delspørring.</p>",
        teknisk:
          "<p>Samme fenomen som i 2.5: to uavhengige én-til-mange-koblinger fra samme rad gir kryssproduktet av treffene. Aggregater som sum og count blir for store. count(DISTINCT …) kan redde tellinger, men ikke summer.</p>",
        lenke: { href: "05-sql-videre.html#fane=ytre-join", tekst: "Ytre join med flere tabeller →" }
      }
    ],
    oppskrift: [
      "Finn alle kildene til det som skal summeres (her: ansvar gir 7 timer, ledelse gir 2 per oppgave).",
      "Skriv én SELECT per kilde som gir én rad per bidrag med de samme kolonnene (aid, timer).",
      "Stable kildene med UNION ALL i en WITH. Aldri UNION når like rader er ekte bidrag.",
      "Start hovedspørringen fra tabellen der alle skal med (ansatt) og bruk LEFT JOIN mot WITH-tabellen.",
      "Summer og grupper på PN-en (aid) pluss kolonnene du viser.",
      "Bestem om ansatte uten bidrag skal vise NULL eller 0 (coalesce).",
      "Test med en ansatt som har flere like bidrag og en som ikke har noen."
    ],
    demoer: [
      { type: "sql", tittel: "Timelista med UNION ALL", sql: TIMELISTE,
        tekst: "<p>Én rad per arbeidsbit. Kari (1) har to rader (1, 7). To rader har aid NULL: oppgavene uten ansvarlig. De faller bort i LEFT JOIN senere.</p>" },
      { type: "sql", trace: false, tittel: "Den samme lista med UNION", sql: TIMELISTE.replace("UNION ALL", "UNION"),
        tekst: "<p>Nå er det bare 9 rader. Karis to like rader er blitt én, og Oles og Nasirs lederrader er slått sammen. Timer er borte.</p>" },
      { type: "sql", data: "felle", tittel: "Hele spørringen på testdatabasen", sql: S["2-7"],
        tekst: "<p>" + TESTDB + "</p><p>Ida og den andre Kari har ingen timer og får NULL. De to Kari-ene står hver for seg fordi vi grupperer på aid.</p>" },
      { type: "sql", trace: false, tittel: "Fellen: to LEFT JOIN-er i samme FROM", sql: "SELECT a.navn, 7 * count(o1.oid) + 2 * count(o2.oid) AS timer\nFROM ansatt AS a\n  LEFT JOIN oppgave AS o1 ON (o1.ansvarlig = a.aid)\n  LEFT JOIN prosjekt AS p ON (p.leder = a.aid)\n  LEFT JOIN oppgave AS o2 ON (o2.prosjekt = p.pid)\nGROUP BY a.aid, a.navn;",
        tekst: "<p>Ole får 27 og Nasir 36. Riktig er 13 og 15. Hver ansvarsrad er ganget med antall lederrader.</p>" },
      { type: "sql", data: "felle", trace: false, tittel: "Alternativ: to skalare delspørringer", sql: S["2-7-del"],
        tekst: "<p>Hver kilde telles for seg per ansatt, så ingenting ganges. Ansatte uten timer får 0 i stedet for NULL, fordi count gir 0.</p>" }
    ],
    losning: [
      { tittel: "Lag timelista", html: "<p>Én rad (ansvarlig, 7) per oppgave, og én rad (leder, 2) per oppgave i et prosjekt vedkommende leder (prosjekt join oppgave).</p>" },
      { tittel: "Stable med UNION ALL", html: "<p>Like rader er ekte arbeid (Kari har to oppgaver). UNION ville gitt Kari 7, Ole 9 og Nasir 9. UNION ALL gir Kari 14, Ole 13 og Nasir 15.</p>" },
      { tittel: "Alle ansatte med", html: "<p>Start fra ansatt og bruk LEFT JOIN mot timelista. Ansatte uten timer får NULL, som oppgaven godtar. Vil du heller ha 0, bruk " + m("coalesce(sum(ar.timer), 0)") + ".</p>" },
      { tittel: "Summer per ansatt", html: "<p>" + m("sum(ar.timer)") + " med " + m("GROUP BY a.aid, a.navn") + ".</p>" + fig("h25-sql-2-7-los") + "<p>Eksempeldataene gir Kari 14, Ole 13, Nasir 15, Bo 7 og Berit 9.</p>" },
      { tittel: "Alternativ som er lettere å lese", html: pre(S["2-7-del"] || "") + "<p>Gir de samme tallene, og 0 for ansatte uten timer. Trolig full uttelling, selv om sensorveiledningen ikke nevner den.</p>" }
    ],
    provSelv: [
      { type: "sqlTask", spec: {
        id: "h25-2-7", tittel: "Timeregnskap",
        tekst: "<p>7 timer per oppgave man er ansvarlig for, og 2 timer per oppgave i prosjekter man leder. Finn navn og antall timer for hver ansatt. Ansatte uten timer skal også med (0 eller NULL).</p>",
        fasit: S["2-7"],
        godta: [
          S["2-7"] ? S["2-7"].replace("sum(ar.timer) AS timer", "coalesce(sum(ar.timer), 0) AS timer") : "",
          "SELECT a.aid, a.navn, sum(ar.timer) AS timer\nFROM ansatt AS a\n  LEFT JOIN (SELECT o.ansvarlig AS aid, 7 AS timer FROM oppgave AS o\n             UNION ALL\n             SELECT p.leder AS aid, 2 AS timer FROM prosjekt AS p INNER JOIN oppgave AS o ON (o.prosjekt = p.pid)) AS ar ON (ar.aid = a.aid)\nGROUP BY a.aid, a.navn;",
          "SELECT a.aid, a.navn, coalesce(sum(ar.timer), 0) AS timer\nFROM ansatt AS a\n  LEFT JOIN (SELECT o.ansvarlig AS aid, 7 AS timer FROM oppgave AS o\n             UNION ALL\n             SELECT p.leder AS aid, 2 AS timer FROM prosjekt AS p INNER JOIN oppgave AS o ON (o.prosjekt = p.pid)) AS ar ON (ar.aid = a.aid)\nGROUP BY a.aid, a.navn;"
        ],
        hint: [
          "Lag en timeliste med én rad per bidrag: (ansvarlig, 7) og (leder, 2).",
          "Bruk UNION ALL. UNION fjerner like rader, og da forsvinner timer.",
          "Start fra ansatt med LEFT JOIN, og grupper på aid. To ansatte kan ha samme navn."
        ],
        tester: "Ida og en ekstra Kari har ingen timer"
      } },
      { type: "finnFeil", tittel: "Finn feilen: ett ord gir for få timer",
        spec: {
          id: "h25-2-7-finnfeil",
          sporsmal: "<p>Denne versjonen gir Kari 7, Ole 9 og Nasir 9 timer på eksempeldataene. Riktig er 14, 13 og 15. Ett av de markerte ordene er galt. Hvilket?</p>",
          tittel: "Timeregnskap med én feil",
          linjer: [
            "WITH arbeid AS (",
            "  SELECT o.ansvarlig AS aid, [[7]] AS timer",
            "  FROM oppgave AS o",
            "  [[UNION]]",
            "  SELECT p.leder AS aid, [[2]] AS timer",
            "  FROM prosjekt AS p",
            "    [[INNER JOIN]] oppgave AS o ON (o.prosjekt = p.pid)",
            ")",
            "SELECT a.navn, [[sum]](ar.timer) AS timer",
            "FROM ansatt AS a",
            "  [[LEFT JOIN]] arbeid AS ar ON (ar.aid = a.aid)",
            "GROUP BY [[a.aid]], a.navn;"
          ],
          feil: [1],
          hint: {
            0: "7 timer per oppgave man er ansvarlig for, slik oppgaven sier.",
            2: "2 timer per oppgave i prosjekter man leder, slik oppgaven sier.",
            3: "INNER JOIN mellom prosjekt og oppgave gir én rad per oppgave i prosjektet. Det er nettopp det vi vil: 2 timer per oppgave.",
            4: "sum er riktig aggregat. Tallene er for små fordi noen rader i arbeid har forsvunnet før sum ser dem.",
            5: "LEFT JOIN fra ansatt gjør at ansatte uten timer kommer med. Det gir ikke færre timer til Kari.",
            6: "Å gruppere på aid er riktig, ellers slås to ansatte med samme navn sammen."
          },
          forklaring: "<p>UNION fjerner like rader. Kari er ansvarlig for oppgave 1 og 7, og begge gir raden (1, 7). UNION beholder bare én, så Kari får 7 i stedet for 14. Det samme skjer med lederradene til Ole og Nasir. Like rader er her ekte arbeid, så det skal stå <b>UNION ALL</b>. Tallene er kjørt i motoren.</p>"
        } }
    ],
    lf:
      "<p>LF bruker UNION ALL, men sier ikke hvorfor. Det er hele fellen: med UNION får Kari 7, Ole 9 og Nasir 9 i stedet for 14, 13 og 15 (motorverifisert). " +
      "LF sier heller ikke at oppgaver uten ansvarlig gir rader med aid NULL i timelista, og at de faller bort i LEFT JOIN uten å gjøre skade. " +
      "Vi viser også et alternativ med to skalare delspørringer, som er lettere å lese og gir 0 i stedet for NULL. Den gir trolig like mye uttelling.</p>",
    feil: [
      "UNION i stedet for UNION ALL. Like bidrag forsvinner.",
      "Indre join fra ansatt. Ansatte uten timer forsvinner (−2 for tilsvarende i H2019).",
      "To ytre join-er i samme FROM (ansvar og ledelse). Radene ganges, og summene blir for store.",
      "Å gruppere bare på navn. Ansatte med samme navn slås sammen.",
      "Å glemme GROUP BY (−2) eller den ene timekilden.",
      "Å telle 2 timer per prosjekt i stedet for 2 timer per oppgave i prosjektet."
    ],
    relatert: [
      { href: "05-sql-videre.html#fane=mengde", tekst: "UNION, INTERSECT og EXCEPT" },
      { href: "05-sql-videre.html#fane=ytre-join", tekst: "Ytre join og «også de med 0»" },
      { href: "05-sql-videre.html#fane=with", tekst: "WITH" }
    ]
  };

  /* ---------- Ekstra sjekkpunkter til «Skriv svaret ditt» (i tillegg til poengpunktene i IN.PERFEKT) ---------- */
  H.oppg["2-2"].sjekk = [
    "Brukt " + m("current_date") + ", ikke en fast dato",
    "Tenkt på oppgaver uten ansvarlig (LEFT JOIN, eller en kommentar om at indre join utelater dem)"
  ];
  H.oppg["2-3"].sjekk = [
    "CHECK bruker " + m(">= 3") + ", ikke " + m("> 3") + " (CSS har lengde 3)",
    "NOT NULL på ord, fordi CHECK slipper gjennom NULL",
    "Tall uten fnutter og tekst med enkle fnutter i VALUES"
  ];
  H.oppg["2-4"].sjekk = [
    "Skrevet " + m("IS NULL") + ", ikke " + m("= NULL"),
    "Delspørringen er koblet til raden som oppdateres (" + m("p.pid = o.prosjekt") + ") og gir én verdi"
  ];
  H.oppg["2-5"].sjekk = [
    "Medlemmer telles for seg (delspørring eller WITH), ikke etter en join med oppgave",
    "«Flere enn 3» er skrevet " + m("> 3"),
    "Ingen aggregat i WHERE"
  ];
  H.oppg["2-6"].sjekk = [
    "Ingen heltallsdivisjon (" + m("::float") + " eller " + m("100.0 *") + " før du deler)",
    "F er " + m("count(ferdig)") + " og T er " + m("count(*)"),
    "Sortert med DESC"
  ];
  H.oppg["2-7"].sjekk = [
    "Brukt UNION ALL, ikke UNION",
    "Ansatte med 0 timer er med (LEFT JOIN fra ansatt)",
    "Ikke to ytre join-er i samme FROM som ganger radene",
    "Gruppert på aid, ikke bare navn"
  ];

  /* ---------- Fra oppgavetekst til SQL (demotypen tekstSteg, se side-h2025.js) ----------
     Én demo per oppgave, lagt FØRST i demoer. kode er hele koden så langt, og siste steg er nøyaktig
     svaret i S (samme tekst som i løsningen). setninger og nokkel er ordrette utdrag av oppgaveteksten
     i eksamensbanken (sjekket mot banken). Hvert steg sier hva teksten sier, og hva vi derfor skriver. */
  function R(setninger, nokkel) { return { setninger: setninger, nokkel: nokkel }; }
  function K() { return Array.prototype.slice.call(arguments).join("\n"); }
  var TS_TITTEL = "Fra oppgavetekst til SQL, steg for steg";
  var TS_TEKST = "<p>Over koden står oppgaveteksten. Setningen som styrer steget er grønn, og ordene som avgjør valget er gule. Koden vokser ett steg om gangen, og linjene som er nye i steget er uthevet.</p>";
  var TS_TEKST5 = "<p>Vi leser oppgaveteksten bit for bit. For hver bit skriver vi litt mer kode. Det grønne i teksten viser hvilken bit vi leser nå, og det uthevede i koden er det vi nettopp skrev.</p>";
  var TS = {};

  var S22 = "Skriv en SQL-spørring som finner beskrivelse og navn på ansvarlig ansatt på alle oppgaver med frist i dag.";
  var K22 = [
    "SELECT o.beskrivelse, a.navn",
    "FROM oppgave AS o",
    "  INNER JOIN ansatt AS a ON (o.ansvarlig = a.aid)",
    "  LEFT JOIN ansatt AS a ON (o.ansvarlig = a.aid)",
    "-- Alle oppgaver med frist i dag, også de uten ansvarlig (navn blir NULL)"
  ];
  TS["2-2"] = [
    { tag: "Hva skal ut?", tekstRef: R([S22], ["beskrivelse og navn"]),
      tekst: "Teksten sier «beskrivelse og navn» → derfor to kolonner i SELECT. Beskrivelsen står i oppgave og navnet i ansatt, så vi gir tabellene korte kallenavn: o og a.",
      eli5: "Oppgaven vil vite to ting: hva oppgaven går ut på, og hvem som har ansvaret. De to tingene skriver vi øverst, i SELECT.",
      kode: K(K22[0]) },
    { tag: "Hovedtabellen", tekstRef: R([S22], ["oppgaver"]),
      tekst: "Teksten sier at vi leter blant «oppgaver» → derfor står oppgave i FROM. Spørringen kjører ikke ennå, for a finnes ikke før neste steg.",
      eli5: "Vi skal se på oppgavelista, så den legger vi på bordet først. Navnet på den ansvarlige mangler fortsatt. Det henter vi i neste steg.",
      kode: K(K22[0], K22[1]) },
    { tag: "Koble på ansatt", tekstRef: R([S22], ["ansvarlig ansatt"]),
      tekst: "Teksten sier «ansvarlig ansatt» → derfor følger vi fremmednøkkelen ansvarlig til " + m("ansatt.aid") + ". Vi starter med en vanlig (indre) join.",
      eli5: "På oppgavelappen står bare nummeret til den ansvarlige. Vi slår opp nummeret i ansattlista og finner navnet.",
      kode: K(K22[0], K22[1], K22[2]) },
    { tag: "«alle» gir LEFT JOIN", tekstRef: R([S22], ["alle oppgaver"]),
      tekst: "Teksten sier «alle oppgaver» → derfor LEFT JOIN. En oppgave uten ansvarlig har NULL i ansvarlig og ville forsvunnet med indre join. Med LEFT JOIN blir den med, og navnet blir NULL. Kommentaren øverst forteller sensor om valget.",
      eli5: "«Alle» betyr at ingen oppgave skal falle ut. Noen oppgaver har ingen ansvarlig. LEFT JOIN tar dem med likevel og skriver «vet ikke» (NULL) der navnet skulle stått.",
      kode: K(K22[4], K22[0], K22[1], K22[3]) },
    { tag: "Frist i dag", tekstRef: R([S22, "Du kan bruke current_date for dagens dato."], ["frist i dag", "current_date"]),
      tekst: "Teksten sier «frist i dag» og gir hintet current_date → derfor " + m("WHERE o.frist = current_date") + ". Betingelsen står på venstre tabell (oppgave), så LEFT JOIN beholder fortsatt oppgavene uten ansvarlig. Nå er svaret ferdig.",
      eli5: "Til slutt plukker vi bare oppgavene med frist i dag. current_date er dagens dato, som databasen alltid vet. Da virker spørringen hver dag.",
      kode: S["2-2"] }
  ];

  var K23 = {
    lag: "CREATE TABLE emneord (",
    opp: "  oppgave int NOT NULL REFERENCES oppgave(oid),",
    ord: "  ord text NOT NULL CHECK (length(ord) >= 3)",
    slutt: ");",
    ins: K("INSERT INTO emneord (oppgave, ord) VALUES", "  (1, 'Struktur'),", "  (2, 'Design'),", "  (2, 'CSS');")
  };
  TS["2-3"] = [
    { tag: "Ny tabell", tekstRef: R(["Skriv en SQL-kommando som oppretter ny tabell med navn emneord som skal ha følgende kolonner:"], ["oppretter ny tabell med navn emneord"]),
      tekst: "Teksten sier «oppretter ny tabell med navn emneord» → derfor " + m("CREATE TABLE emneord") + ". Kolonnene kommer inni parentesen.",
      eli5: "Vi lager en ny, tom tabell som heter emneord. Kolonnene fyller vi inn i de neste stegene.",
      kode: K(K23.lag, K23.slutt) },
    { tag: "Kolonnen oppgave", tekstRef: R(["oppgave som er en fremmenøkkel til oppgave(oid)"], ["fremmenøkkel til oppgave(oid)"]),
      tekst: "Teksten sier at oppgave er en fremmednøkkel til oppgave(oid) → derfor " + m("REFERENCES oppgave(oid)") + ". Typen må passe med oid, som er int. NOT NULL er vårt eget valg: et emneord uten oppgave gir ingen mening.",
      eli5: "Hvert emneord hører til en oppgave. Vi skriver oppgavens nummer, og databasen passer på at nummeret finnes i oppgavelista.",
      kode: K(K23.lag, K23.opp, K23.slutt) },
    { tag: "Kolonnen ord", tekstRef: R(["ord som har typen text og må ha en lengde på 3 eller mer"], ["typen text", "lengde på 3 eller mer"]),
      tekst: "Teksten sier «typen text» og «lengde på 3 eller mer» → derfor text og " + m("CHECK (length(ord) >= 3)") + ". «3 eller mer» betyr >= 3, ikke > 3. CHECK slipper gjennom NULL, så vi legger også på NOT NULL.",
      eli5: "Ordet er tekst, og det må ha minst 3 bokstaver. CHECK er en vakt som stopper for korte ord. Et tomt felt slipper forbi vakten, så vi sier i tillegg at feltet ikke får være tomt.",
      kode: K(K23.lag, K23.opp, K23.ord, K23.slutt) },
    { tag: "Dataene", tekstRef: R(["Skriv også en SQL-kommando som gjør at tabellen inneholder følgende data:"], ["inneholder følgende data"]),
      tekst: "Teksten sier at tabellen skal inneholde «følgende data» og viser tre rader → derfor én INSERT med tre rader etter VALUES.",
      eli5: "Tabellen skal ha tre linjer: ett ord på oppgave 1 og to ord på oppgave 2. Vi legger dem inn i én og samme kommando.",
      kode: K(K23.lag, K23.opp, K23.ord, K23.slutt, "", K23.ins) },
    { tag: "Én transaksjon", tekstRef: R(["De to kommandoene skal kjøres som én transaksjon, altså hvis én feiler så feiler begge."], ["én transaksjon", "hvis én feiler så feiler begge"]),
      tekst: "Teksten sier «én transaksjon» og «hvis én feiler så feiler begge» → derfor " + m("BEGIN;") + " først og " + m("COMMIT;") + " sist. Feiler INSERT, blir også CREATE TABLE angret.",
      eli5: "Vi pakker begge kommandoene inn i én pakke. Enten går hele pakken gjennom, eller så skjer ingenting.",
      kode: K("BEGIN;", "", K23.lag, K23.opp, K23.ord, K23.slutt, "", K23.ins, "", "COMMIT;") },
    { tag: "Eget valg: nøkkel",
      tekst: "Dette står ikke i teksten, og derfor er ingenting uthevet i oppgaveteksten. En primærnøkkel på (oppgave, ord) hindrer at samme ord står to ganger på samme oppgave. Det er et fint tillegg, men ikke et krav. Komma etter ord-linja trengs fordi det kommer en linje til.",
      eli5: "Dette ba ikke oppgaven om. Vi legger det til selv, så samme ord ikke kan stå to ganger på samme oppgave. Uthevet tekst i oppgaven betyr krav, og ingen utheving betyr eget valg.",
      kode: S["2-3"] }
  ];

  var S24 = "Skriv en SQL-kommando som setter ansvarlig lik prosjektlederen for prosjektet som oppgaven tilhører, for alle oppgaver med NULL som ansvarlig.";
  TS["2-4"] = [
    { tag: "UPDATE", tekstRef: R([S24], ["setter ansvarlig"]),
      tekst: "Teksten sier «setter ansvarlig» → derfor " + m("UPDATE … SET ansvarlig") + ". Oppgavene finnes allerede, så det er ikke INSERT. Hva som skal stå etter = finner vi i steg 3.",
      eli5: "Oppgavene finnes allerede. Vi skal ikke lage nye, bare skrive noe inn i et felt som er tomt. Det gjør UPDATE.",
      kode: K("UPDATE oppgave AS o", "SET ansvarlig = …") },
    { tag: "Bare de tomme", tekstRef: R([S24], ["med NULL som ansvarlig"]),
      tekst: "Teksten sier «med NULL som ansvarlig» → derfor " + m("WHERE o.ansvarlig IS NULL") + ". Skriver du = NULL, blir svaret ukjent for hver rad, og ingenting endres.",
      eli5: "Vi skal bare endre oppgaver der ansvarlig-feltet er tomt. Det spør vi om med IS NULL.",
      kode: K("UPDATE oppgave AS o", "SET ansvarlig = …", "WHERE o.ansvarlig IS NULL;") },
    { tag: "Hent lederen", tekstRef: R([S24], ["prosjektlederen"]),
      tekst: "Teksten sier «prosjektlederen» → derfor henter vi verdien fra " + m("prosjekt.leder") + " med en delspørring i parentes. Den må gi nøyaktig én verdi. Slik den står nå, gir den alle lederne, og det fikser neste steg.",
      eli5: "Den nye ansvarlige er sjefen for prosjektet. Sjefene står i prosjektlista, så vi slår opp der med en liten spørring inni den store.",
      kode: K("UPDATE oppgave AS o", "SET ansvarlig = (", "  SELECT p.leder", "  FROM prosjekt AS p", ")", "WHERE o.ansvarlig IS NULL;") },
    { tag: "Riktig prosjekt", tekstRef: R([S24], ["prosjektet som oppgaven tilhører"]),
      tekst: "Teksten sier «prosjektet som oppgaven tilhører» → derfor " + m("WHERE p.pid = o.prosjekt") + " inni delspørringen. Den bruker o fra raden som oppdateres, så den er korrelert og regnes ut én gang per oppgave. pid er primærnøkkel, så vi får alltid én leder.",
      eli5: "Vi vil ikke ha hvilken som helst sjef, bare sjefen for prosjektet som akkurat denne oppgaven hører til. Derfor ser den lille spørringen på oppgavens prosjektnummer.",
      kode: S["2-4"] }
  ];

  var A25 = "La videre et stort prosjekt være et prosjekt med flere enn 3 medlemmer.";
  var B25 = "La lengden til et prosjekt være antall dager fra første frist til siste frist på oppgavene til prosjektet";
  var D1 = "-- Del 1: hvilke prosjekter er store?", D2 = "-- Del 2: lengden til hvert prosjekt";
  var DEL1 = ["SELECT m.prosjekt", "FROM medlem AS m", "GROUP BY m.prosjekt"], HAV = "HAVING count(*) > 3      -- flere enn 3 medlemmer";
  var DEL2 = ["FROM prosjekt AS p", "  INNER JOIN oppgave AS o ON (o.prosjekt = p.pid)", "GROUP BY p.pid, p.navn"];
  TS["2-5"] = [
    { tag: "Del 1: medlemmer", tekstRef: R([A25], ["medlemmer"]),
      tekst: "Teksten sier at et stort prosjekt har mange «medlemmer» → derfor teller vi i tabellen medlem, med én gruppe per prosjekt.",
      eli5: "Først finner vi ut hvilke prosjekter som er store. Vi legger medlemslista i bunker, én bunke per prosjekt.",
      kode: K(D1, DEL1[0], DEL1[1], DEL1[2]) },
    { tag: "Flere enn 3", tekstRef: R([A25], ["flere enn 3"]),
      tekst: "Teksten sier «flere enn 3» → derfor " + m("> 3") + ", ikke " + m(">= 3") + ". Vi filtrerer på grupper og ikke på enkeltrader, så det står i HAVING. Nå har vi lista over store prosjekter. På eksempeldataene er den tom.",
      eli5: "Vi beholder bare bunkene med mer enn 3 lapper. Akkurat 3 er ikke nok, for teksten sier «flere enn».",
      kode: K(D1, DEL1[0], DEL1[1], DEL1[2], HAV) },
    { tag: "Del 2: oppgavene", tekstRef: R([B25], ["oppgavene til prosjektet"]),
      tekst: "Teksten sier at lengden regnes ut fra fristene på «oppgavene til prosjektet» → derfor en egen del som kobler prosjekt og oppgave, med én gruppe per prosjekt. Vi grupperer på pid, for to prosjekter kan ha samme navn.",
      eli5: "Nå lar vi medlemmene ligge og ser på oppgavene i stedet. Vi legger oppgavene i bunker, én bunke per prosjekt.",
      kode: K(D1, DEL1[0], DEL1[1], DEL1[2], HAV, "", D2, "SELECT p.navn", DEL2[0], DEL2[1], DEL2[2]) },
    { tag: "Lengden", tekstRef: R([B25, "i SQL kan man ta differansen mellom to datoer ved å ta den ene minus den andre"], ["første frist", "siste frist", "den ene minus den andre"]),
      tekst: "Teksten sier «første frist» til «siste frist», og hintet sier «den ene minus den andre» → derfor " + m("max(o.frist) - min(o.frist)") + ". En dato minus en dato gir antall dager.",
      eli5: "I hver bunke finner vi den seneste og den tidligste fristen og trekker den ene fra den andre. Svaret er antall dager.",
      kode: K(D1, DEL1[0], DEL1[1], DEL1[2], HAV, "", D2, "SELECT p.navn, max(o.frist) - min(o.frist) AS lengde", DEL2[0], DEL2[1], DEL2[2]) },
    { tag: "Sett sammen", tekstRef: R(["Skrive en spørring som finner lengden til store prosjekter."], ["lengden", "store prosjekter"]),
      tekst: "Teksten ber om «lengden» til «store prosjekter» → derfor setter vi del 1 inn som et filter i del 2: " + m("WHERE p.pid IN (…)") + ". medlem og oppgave står aldri i samme FROM, så medlemmer og oppgaver ganges ikke med hverandre.",
      eli5: "Lista over store prosjekter fra del 1 blir et filter: vi regner bare ut lengden for prosjektene på lista. Medlemmer og oppgaver havner aldri i samme bunke, så ingenting telles dobbelt.",
      kode: S["2-5"] }
  ];

  var V26 = "CREATE VIEW prosjektstatus AS", F26 = ["FROM prosjekt AS p", "  INNER JOIN oppgave AS o ON (o.prosjekt = p.pid)", "GROUP BY p.pid, p.navn"];
  TS["2-6"] = [
    { tag: "VIEW", tekstRef: R(["Skriv en SQL-kommando som oppretter et VIEW med navn prosjektstatus"], ["VIEW med navn prosjektstatus"]),
      tekst: "Teksten sier «VIEW med navn prosjektstatus» → derfor " + m(V26) + ". Et view er en lagret spørring med navn. Spørringen kommer under.",
      eli5: "Et view er en spørring vi lagrer og gir et navn. Navnet står i oppgaven: prosjektstatus.",
      kode: V26 },
    { tag: "Per prosjekt", tekstRef: R(["som inneholder navn på prosjektet og hvor mange prosent av oppgavene på prosjektet som er ferdige"], ["navn på prosjektet", "oppgavene på prosjektet"]),
      tekst: "Teksten vil ha «navn på prosjektet» og regner på «oppgavene på prosjektet» → derfor kobler vi prosjekt og oppgave og lager én gruppe per prosjekt.",
      eli5: "Vi legger oppgavene i bunker, én bunke per prosjekt, og skriver prosjektnavnet på hver bunke.",
      kode: K(V26, "SELECT p.navn", F26[0], F26[1], F26[2]) },
    { tag: "T = alle", tekstRef: R(["T er antall oppgaver på prosjektet totalt"], ["totalt"]),
      tekst: "Teksten sier at T er antall oppgaver på prosjektet «totalt» → derfor " + m("count(*)") + ", som teller alle radene i gruppa. Kolonnen t er bare til hjelp underveis.",
      eli5: "T er hvor mange oppgaver bunken har til sammen. Vi teller alle lappene.",
      kode: K(V26, "SELECT p.navn,", "       count(*) AS t", F26[0], F26[1], F26[2]) },
    { tag: "F = ferdige", tekstRef: R(["F er antall ferdige oppgaver på prosjektet"], ["ferdige"]),
      tekst: "Teksten sier at F er antall «ferdige» oppgaver → derfor " + m("count(o.ferdig)") + ". ferdig er NULL for oppgaver som ikke er ferdige, og count(kolonne) hopper over NULL.",
      eli5: "F er hvor mange oppgaver som er ferdige. En oppgave som ikke er ferdig, har et tomt ferdig-felt, og tomme felt blir ikke talt.",
      kode: K(V26, "SELECT p.navn,", "       count(o.ferdig) AS f,", "       count(*) AS t", F26[0], F26[1], F26[2]) },
    { tag: "Prosenten", tekstRef: R(["altså 100 * (F/T)"], ["100 * (F/T)"]),
      tekst: "Teksten sier «100 * (F/T)» → derfor 100 ganger F delt på T, men med " + m("::float") + ". count gir heltall, og heltall delt på heltall kaster desimalene, så 1/2 ville blitt 0. Vi gjør F om til desimaltall og ganger med 100 før vi deler.",
      eli5: "Prosent er 100 ganger ferdige delt på alle. Datamaskinen deler hele tall uten desimaler, så 1 delt på 2 blir 0. ::float gjør tallet om til et desimaltall først, og da blir det riktig.",
      kode: K(V26, "SELECT p.navn,", "       100 * count(o.ferdig)::float / count(*)", F26[0], F26[1], F26[2]) },
    { tag: "Kolonnenavnet", tekstRef: R(["Denne siste kolonnen skal ha navn prosent_ferdig."], ["prosent_ferdig"]),
      tekst: "Teksten sier at kolonnen skal hete «prosent_ferdig» → derfor " + m("AS prosent_ferdig") + ".",
      eli5: "Oppgaven sier hva kolonnen skal hete, så vi gir den det navnet.",
      kode: K(V26, "SELECT p.navn,", "       100 * count(o.ferdig)::float / count(*) AS prosent_ferdig", F26[0], F26[1], F26[2]) },
    { tag: "Sortering", tekstRef: R(["Resultatet skal være sortert på prosent_ferdig fra høyest til lavest."], ["fra høyest til lavest"]),
      tekst: "Teksten sier «fra høyest til lavest» → derfor " + m("ORDER BY prosent_ferdig DESC") + ". Uten DESC sorteres det fra lavest til høyest.",
      eli5: "Høyeste prosent skal stå først. DESC betyr synkende: fra stort til lite.",
      kode: S["2-6"] }
  ];

  var A27 = "Vi antar at det tar en ansatt 7 timer å gjennomføre én oppgave de er ansvarlige for.";
  var B27 = "Videre antar vi at en ansatt som leder et prosjekt bruker 2 timer med oppfølging per oppgave som er del av prosjektet.";
  var W1 = ["WITH arbeid AS (", "  -- 7 timer per oppgave man er ansvarlig for", "  SELECT o.ansvarlig AS aid, 7 AS timer", "  FROM oppgave AS o"];
  var W2 = ["  -- 2 timer per oppgave i prosjekter man leder", "  SELECT p.leder AS aid, 2 AS timer", "  FROM prosjekt AS p", "    INNER JOIN oppgave AS o ON (o.prosjekt = p.pid)", ")"];
  var SE27 = "SELECT * FROM arbeid;  -- bare for å se lista så langt";
  var H27 = ["FROM ansatt AS a", "GROUP BY a.aid, a.navn;"];
  TS["2-7"] = [
    { tag: "7 timer per oppgave", tekstRef: R([A27], ["7 timer", "ansvarlige for"]),
      tekst: "Teksten sier «7 timer» for hver oppgave de er «ansvarlige for» → derfor en timeliste med én rad (ansvarlig, 7) per oppgave. Vi kaller lista arbeid. Den siste linja viser bare lista så langt.",
      eli5: "Vi lager en liste med én lapp per arbeidsbit. For hver oppgave skriver vi en lapp: den ansvarlige og 7 timer.",
      kode: K(W1[0], W1[1], W1[2], W1[3], ")", SE27) },
    { tag: "2 timer for lederen", tekstRef: R([B27], ["leder et prosjekt", "2 timer"]),
      tekst: "Teksten sier at den som «leder et prosjekt» får «2 timer» per oppgave i prosjektet → derfor en rad (leder, 2) for hver oppgave i prosjekter vedkommende leder. Radene legges under de første med UNION.",
      eli5: "Sjefen for et prosjekt får også lapper: 2 timer for hver oppgave i prosjektet. De lappene legger vi i samme bunke.",
      kode: K(W1[0], W1[1], W1[2], W1[3], "  UNION", W2[0], W2[1], W2[2], W2[3], W2[4], SE27) },
    { tag: "Per oppgave gir ALL", tekstRef: R([A27, B27], ["én oppgave", "per oppgave"]),
      tekst: "Teksten teller per oppgave («én oppgave», «per oppgave») → derfor UNION ALL. Like rader er ekte arbeid: Kari har to oppgaver og får to like rader (1, 7). UNION ville fjernet den ene og gitt Kari 7 timer i stedet for 14.",
      eli5: "To like lapper betyr to ekte arbeidsbiter. UNION kaster kopier, og da forsvinner timer. UNION ALL beholder alle lappene.",
      kode: K(W1[0], W1[1], W1[2], W1[3], "  UNION ALL", W2[0], W2[1], W2[2], W2[3], W2[4], SE27) },
    { tag: "Sum per ansatt", tekstRef: R(["Skriv en SQL-spørring som finner ut hvor mange timer hver ansatt jobber, samt navnet på den ansatte."], ["hvor mange timer hver ansatt", "navnet på den ansatte"]),
      tekst: "Teksten spør «hvor mange timer hver ansatt» jobber og vil ha «navnet på den ansatte» → derfor kobler vi timelista med ansatt, grupperer per ansatt og legger sammen med sum. Vi grupperer på aid, for to ansatte kan hete det samme.",
      eli5: "Vi sorterer lappene i én bunke per ansatt og legger sammen timene i hver bunke. Navnet henter vi fra ansattlista.",
      kode: K(W1[0], W1[1], W1[2], W1[3], "  UNION ALL", W2[0], W2[1], W2[2], W2[3], W2[4], "SELECT a.navn, sum(ar.timer) AS timer", H27[0], "  INNER JOIN arbeid AS ar ON (ar.aid = a.aid)", H27[1]) },
    { tag: "Også de uten timer", tekstRef: R(["Merk at det kan være ansatte som ikke jobber noen timer, og disse skal også med i resultatet (da enten med 0 eller NULL som antall timer)."], ["skal også med i resultatet", "0 eller NULL"]),
      tekst: "Teksten sier at ansatte uten timer «skal også med i resultatet», med «0 eller NULL» → derfor LEFT JOIN fra ansatt. Den som ikke har noen rader i timelista, står der likevel, og sum gir NULL. Det godtar teksten.",
      eli5: "Alle ansatte skal med, også de som ikke har noen lapper. LEFT JOIN starter med hele ansattlista og beholder alle. Den som ikke har timer, får et tomt felt.",
      kode: S["2-7"] }
  ];

  ["2-2", "2-3", "2-4", "2-5", "2-6", "2-7"].forEach(function (nr) {
    var o = H.oppg[nr];
    if (!o) return;
    (o.demoer = o.demoer || []).unshift({ type: "tekstSteg", tittel: TS_TITTEL, tekst: TS_TEKST, tekstEli5: TS_TEKST5, spraak: "sql", steg: TS[nr] });
  });

  /* ---------- 5-åringsversjoner (nivået «Som for en 5-åring» øverst på siden) ----------
     kort → kortEli5, lf → lfEli5, losning[i].html → losning[i].eli5, demoer[i].tekst → demoer[i].tekstEli5.
     Listene følger rekkefølgen i oppgaven over. null = demoen har ingen tekst. Feil lengde gir console.error. */
  function leggEli5(nr, x) {
    var o = H.oppg[nr];
    if (!o) return;
    if (x.kort) o.kortEli5 = x.kort;
    if (x.lf) o.lfEli5 = x.lf;
    // tekstSteg-demoene (over) har tekstEli5 og eli5 på stegene selv, så de telles ikke med her.
    var L = o.losning || [], D = (o.demoer || []).filter(function (d) { return d.type !== "tekstSteg"; });
    if ((x.losning || []).length !== L.length) console.error("eli5 " + nr + ": losning har " + L.length + " steg, eli5 har " + (x.losning || []).length);
    if ((x.demoer || []).length !== D.length) console.error("eli5 " + nr + ": demoer har " + D.length + ", eli5 har " + (x.demoer || []).length);
    (x.losning || []).forEach(function (t, i) { if (t && L[i]) L[i].eli5 = t; });
    (x.demoer || []).forEach(function (t, i) {
      if (!D[i]) return;
      if (t) D[i].tekstEli5 = t;
      else if (D[i].tekst) console.error("eli5 " + nr + ": demo " + i + " har tekst, men ingen tekstEli5");
    });
  }
  var TESTDB5 = "<p>Her bruker vi testdatabasen: eksempeldataene med noen få ekstra rader som avslører fellene.</p>";

  leggEli5("2-1", {
    kort: "<p>Her skal du ikke skrive SQL, bare lese. Du får fem små spørsmål til databasen og skal si hvor mange rader (linjer) svaret får. Hvert spørsmål har en liten felle gjemt i seg. Riktig tall gir 2 poeng, galt tall koster 0,5, og blankt gir 0.</p>",
    losning: [
      "<p>Spørringen leter etter navn med en liten i et sted inni. Kari, Nasir og Berit har det, Ole og Bo har det ikke. Det blir 3 rader.</p>",
      "<p>Prosjektlista settes sammen med seg selv, og to rader passer bare når alt på dem er likt. Da finner hvert prosjekt bare seg selv, som en sokk som bare passer med tvillingen sin. 5 prosjekter gir 5 rader, ikke 25.</p>",
      "<p>Spørringen spør: «Er navnet ditt ulikt navnet ditt?» Det er det aldri, så ingen blir med. Et tomt navnefelt (NULL) ville gitt «vet ikke», og heller ikke det slipper gjennom. 0 rader.</p>",
      "<p>Det finnes 5 prosjekter. OFFSET 5 hopper over alle fem, og da er det ingenting igjen for LIMIT å ta. 0 rader.</p>",
      "<p>For hver ansatt spør vi: «Er du sjef for et prosjekt?» Ole, Nasir og Berit er sjefer. Kari og Bo svarer nei, og NOT EXISTS beholder akkurat dem. 2 rader.</p>",
      fig("h25-sql-radantall-svar") + "<p>Svarene er 3, 5, 0, 0 og 2. Skriv dem tydelig nummerert. Er du usikker, svar bare hvis du har strøket ned til fire eller færre mulige tall.</p>"
    ],
    lf: "<p>Løsningsforslaget gir bare de fem tallene, uten å si hvorfor. Tre ting er greit å vite i tillegg. Setter du oppgavelista sammen med seg selv, passer ikke radene med tomme felt, så den ville gitt 2 rader, ikke 8. Spørring 3 gir 0 selv om et navn skulle være tomt. Og uten sortering vet du ikke <i>hvilken</i> rad LIMIT gir, bare hvor mange.</p>",
    demoer: [
      "<p>Vi går gjennom de ansatte én og én og spør: har navnet en liten i? Tre svarer ja. <b>3 rader.</b></p>",
      "<p>Kolonnene heter det samme i begge kopiene, så hver rad finner bare tvillingen sin. <b>5 rader</b>, ikke 25.</p>",
      "<p>Ingenting er ulikt seg selv. Alle fem får nei og blir kastet. <b>0 rader.</b></p>",
      "<p>Fem prosjekter, og vi hopper over fem. Ingenting igjen. <b>0 rader.</b></p>",
      "<p>For hver ansatt ser vi etter et prosjekt der hen er sjef. Bare Kari og Bo finner ingen. <b>2 rader.</b></p>",
      "<p>Nå leter vi etter en stor I. Ingen navn har det, så svaret er 0.</p>",
      "<p>Hopper vi over fire av fem, er det én igjen. Hvilken vet vi ikke uten sortering, men det er alltid 1.</p>",
      "<p>Nå beholder vi dem som <i>er</i> sjefer: Ole, Nasir og Berit. 3 rader. Ole og Nasir er sjef for to prosjekter hver, men står bare én gang, fordi vi bare plukker fra lista over ansatte.</p>",
      "<p>Oppgavelista har tomme felt (NULL). To tomme felt regnes ikke som like, for vi vet jo ikke hva som skulle stått der. Bare de 2 oppgavene uten tomme felt finner tvillingen sin. 2 rader av 8.</p>"
    ]
  });

  leggEli5("2-2", {
    kort: "<p>Finn alle oppgaver som har frist i dag, og skriv opp hva oppgaven heter og hvem som har ansvaret. Oppgaven står i én liste og navnet i en annen, så du må koble listene. Tenk også på oppgaver som ikke har noen ansvarlig.</p>",
    losning: [
      "<p>Beskrivelsen og fristen står i oppgavelista. Navnet står i ansattlista. Vi trenger begge.</p>",
      "<p>På hver oppgave står nummeret til den ansvarlige. Vi slår opp nummeret i ansattlista: " + m("o.ansvarlig = a.aid") + ".</p>",
      "<p>Noen oppgaver har ingen ansvarlig. En vanlig join kaster dem, fordi de ikke har noen å kobles med. LEFT JOIN beholder alle oppgavene og lar navnet stå tomt. Begge gir full pott, men skriv hva du valgte i en kommentar.</p>",
      "<p>Behold bare oppgaver der fristen er dagens dato: " + m("o.frist = current_date") + ". Filteret ser bare på oppgavelista, så oppgavene uten ansvarlig blir ikke kastet likevel.</p>",
      fig("h25-sql-2-2-los") + "<p>På testdatabasen får vi «Lag overordnet struktur» med Kari, og «Velg farger» med tomt navn (NULL).</p>"
    ],
    lf: "<p>Løsningsforslaget bruker en vanlig join. Den kaster oppgaver uten ansvarlig, selv om teksten sier «alle oppgaver». Du ser det ikke på eksempeldataene, fordi den ene oppgaven med frist i dag har en ansvarlig. Begge variantene gir full pott.</p>",
    demoer: [
      TESTDB5 + "<p>To oppgaver har frist i dag. «Velg farger» har ingen ansvarlig, men LEFT JOIN beholder den med tomt navn.</p>",
      "<p>Med vanlig join forsvinner «Velg farger», fordi den ikke har noen å kobles med. Den er borte allerede når listene kobles, før vi ser på datoen.</p>",
      "<p>I eksempeldataene har bare én oppgave frist 13. desember, og den har en ansvarlig. Da gir begge join-typene samme svar. Derfor er fellen lett å overse.</p>"
    ]
  });

  leggEli5("2-3", {
    kort: "<p>Lag en ny liste, emneord, der hver rad er et ord som hører til en oppgave. Oppgavenummeret må finnes, og ordet må ha minst 3 tegn. Legg inn tre ord. Alt skal skje i én pakke (en transaksjon): går noe galt, skal ingenting bli igjen.</p>",
    losning: [
      "<p>" + m("BEGIN;") + " åpner pakken. Alt som kommer etterpå, lykkes eller feiler sammen.</p>",
      "<p>Kolonnen oppgave er et nummer som må finnes i oppgavelista. Det sier REFERENCES. NOT NULL betyr at feltet aldri får stå tomt.</p>",
      "<p>Kolonnen ord er tekst. CHECK sier at ordet må ha 3 eller flere tegn, altså " + m(">= 3") + ". NOT NULL trengs også, for CHECK slipper inn et tomt felt.</p>",
      "<p>En nøkkel på (oppgave, ord) hindrer at samme ord står to ganger på samme oppgave. Det er ikke krav, men et fint tillegg.</p>",
      "<p>Legg inn de tre ordene med én INSERT, og lukk pakken med " + m("COMMIT;") + ". Oppgave 1 og 2 finnes, og ordene har 8, 6 og 3 tegn, så alt er lov.</p>" + fig("h25-sql-2-3-los")
    ],
    lf: "<p>Løsningsforslaget har riktige kommandoer, men sier ikke at CHECK slipper inn et tomt felt. Derfor legger vi til NOT NULL. Det sier heller ikke hvorfor BEGIN og COMMIT holder: feiler innleggingen, blir også den nye tabellen angret, og ingenting er igjen.</p>",
    demoer: [
      null,
      null,
      "<p>Uten NOT NULL kunne noen lagt inn oppgave 3 med et tomt ord, og CHECK ville sluppet det inn.</p>"
    ]
  });

  leggEli5("2-4", {
    kort: "<p>Noen oppgaver har ingen ansvarlig, feltet er tomt (NULL). De skal få sjefen for prosjektet sitt som ansvarlig. Du skal skrive én UPDATE, en kommando som endrer rader som allerede finnes.</p>",
    losning: [
      "<p>Vi skal bare endre oppgaver med tomt ansvarlig-felt. Det spør vi om med " + m("IS NULL") + ". Skriver du = NULL, svarer databasen «vet ikke» for hver rad, og ingenting endres.</p>",
      "<p>Den nye ansvarlige er sjefen for prosjektet. Oppgaven vet hvilket prosjekt den hører til, og prosjektlista vet hvem som er sjef.</p>",
      "<p>En liten spørring inni den store slår opp prosjektet til akkurat denne oppgaven og henter sjefen. Hvert prosjekt har sitt eget nummer og én sjef, så vi får alltid ett svar.</p>",
      fig("h25-sql-2-4-los") + "<p>Oppgave 2 får Ole (2), og oppgave 6 får Nasir (3).</p>",
      "<p>Skriptet som lager tabellene, har glemt kolonnen prosjekt i oppgave, men dataene har den, så vi bruker den. Å finne prosjektet via den ansvarlige går ikke her: de radene har jo ingen ansvarlig.</p>"
    ],
    lf: "<p>Løsningsforslaget skriver bare «prosjekt» inni den lille spørringen. Det virker, men det er lett å lese feil. Vi bruker korte kallenavn (o og p), så det er klart at det er oppgavens prosjekt. Det sier heller ikke at = NULL ikke ville endret noe.</p>",
    demoer: [
      "<p>Databasen her kan bare lese, ikke endre. Det er greit: vi ser først hvilke rader som ville blitt endret, og hva de ville fått. Det er nøyaktig to.</p>",
      null,
      "<p>Spør du om ansvarlig = NULL, svarer databasen «vet ikke» hver gang, og ingen rader blir med. En UPDATE med den betingelsen ville endret 0 rader uten å si fra.</p>"
    ]
  });

  leggEli5("2-5", {
    kort: "<p>Et prosjekt er stort når det har flere enn 3 medlemmer. Lengden er antall dager fra første til siste frist. Finn lengden til de store prosjektene. Fellen er å telle medlemmer og oppgaver i samme bunke, for da ganges de med hverandre.</p>",
    losning: [
      "<p>Sorter medlemslista i bunker, én per prosjekt. HAVING plukker bunkene med flere enn 3 lapper.</p>" + pre("SELECT m.prosjekt\nFROM medlem AS m\nGROUP BY m.prosjekt\nHAVING count(*) > 3") + "<p>Samme person kan ikke stå to ganger i samme prosjekt, så antall lapper er antall medlemmer.</p>",
      "<p>Legg oppgavene i bunker etter prosjekt. I hver bunke trekker vi tidligste frist fra seneste: " + m("max(o.frist) - min(o.frist)") + ".</p>",
      "<p>Bruk lista over store prosjekter som et filter: " + m("p.pid IN (…)") + ". Da havner medlemmer og oppgaver aldri i samme bunke, og ingenting ganges.</p>",
      fig("h25-sql-2-5-los") + "<p>Det kan også skrives med WITH, som gir hjelpelista et navn først:</p>" + pre(S["2-5-with"] || ""),
      "<p>På eksempeldataene er svaret tomt, og det er riktig: ingen prosjekter har mer enn 2 medlemmer. Et prosjekt uten oppgaver har ingen frister og faller bort. Skriv gjerne en kommentar om det.</p>"
    ],
    lf: "<p>Løsningsforslaget teller medlemmene for seg og regner lengden etterpå, men sier ikke hvorfor. Kobler du medlemmer og oppgaver i samme bunke, står hvert medlem én gang per oppgave, og tre prosjekter med bare 2 medlemmer ser store ut. Det sier heller ikke at svaret på eksempeldataene er tomt.</p>",
    demoer: [
      "<p>Én bunke per prosjekt, og vi teller lappene. Ingen bunke har mer enn 2, så riktig svar på 2.5 er tomt.</p>",
      "<p>Jobbportal har 2 medlemmer og 2 oppgaver. Kobles de sammen, får hvert medlem en rad med hver oppgave: 2 · 2 = 4 rader. Tellingen sier 4, og tre prosjekter ser store ut selv om ingen er det.</p>",
      TESTDB5 + "<p>Jobbportal har 4 medlemmer og er det eneste store prosjektet, med lengde 2 dager. Billettsystem har 3 medlemmer, og 3 er ikke flere enn 3.</p>",
      "<p>Uten filteret ser vi lengden til alle prosjektene: 0, 2, 0, 8 og 1 dager. Fint for å sjekke at regnestykket virker.</p>"
    ]
  });

  leggEli5("2-6", {
    kort: "<p>Lag et VIEW, en lagret spørring med navn, som viser hvert prosjekt og hvor mange prosent av oppgavene som er ferdige. Kolonnen skal hete prosent_ferdig, og høyeste prosent skal stå først.</p>",
    losning: [
      "<p>Koble prosjekt og oppgave, og legg oppgavene i én bunke per prosjekt.</p>",
      "<p>I hver bunke teller vi to ting. " + m("count(o.ferdig)") + " teller bare oppgaver med ferdigdato, altså de ferdige (F). " + m("count(*)") + " teller alle (T).</p>",
      "<p>Prosent er 100 · F / T. Men datamaskinen deler hele tall uten desimaler, så 1/2 blir 0. " + m("::float") + " gjør tallet om til et desimaltall først, og da blir det 0,5.</p>",
      fig("h25-sql-2-6-los") + "<p>Eksempeldataene gir 100, 100, 0, 0, 0. Blir oppgave 7 ferdig, får Sikre internett 50.</p>"
    ],
    lf: "<p>Løsningsforslaget gjør om til desimaltall før det deler, men sier ikke hvorfor. Uten det blir alt under 100 % til 0. Du ser det ikke på eksempeldataene, fordi alle prosjektene der er 0 % eller 100 %. Det sier heller ikke at count(ferdig) bare teller oppgaver med ferdigdato.</p>",
    demoer: [
      null,
      TESTDB5 + "<p>Prosjekt 1 og 4 har 1 ferdig av 2. Deler vi hele tall, blir det 0. Med desimaltall blir det 0,5.</p>",
      "<p>Her deles F på T før vi ganger med 100, og med hele tall blir 1/2 til 0. Ny nettside og Sikre internett får 0 i stedet for 50. På eksempeldataene ville du ikke sett feilen.</p>",
      "<p>Dette er spørringen inni viewet. Nå får de to prosjektene 50, og de havner mellom 100 og 0.</p>"
    ]
  });

  leggEli5("2-7", {
    kort: "<p>En ansatt jobber 7 timer for hver oppgave hen har ansvar for, og 2 timer for hver oppgave i prosjekter hen er sjef for. Finn hvor mange timer hver ansatt jobber. Alle skal med, også de som ikke har noen timer.</p>",
    losning: [
      "<p>Lag en timeliste med én lapp per arbeidsbit: (ansvarlig, 7) for hver oppgave, og (sjef, 2) for hver oppgave i et prosjekt vedkommende leder.</p>",
      "<p>Legg de to bunkene sammen med UNION ALL. Like lapper er ekte arbeid: Kari har to oppgaver og får to like lapper. UNION ville kastet kopiene og gitt Kari 7, Ole 9 og Nasir 9. UNION ALL gir Kari 14, Ole 13 og Nasir 15.</p>",
      "<p>Start med lista over alle ansatte, og bruk LEFT JOIN mot timelista. Den som ikke har timer, står der likevel, med tomt felt (NULL). Vil du heller ha 0, bruk " + m("coalesce(sum(ar.timer), 0)") + ".</p>",
      "<p>Sorter timelappene i én bunke per ansatt, og legg sammen timene i hver bunke. Bunk etter nummer (aid), for to ansatte kan hete det samme.</p>" + fig("h25-sql-2-7-los") + "<p>Eksempeldataene gir Kari 14, Ole 13, Nasir 15, Bo 7 og Berit 9.</p>",
      pre(S["2-7-del"] || "") + "<p>Her telles hver timekilde for seg for hver ansatt, så ingenting ganges. Tallene blir de samme, og den som ikke har timer, får 0.</p>"
    ],
    lf: "<p>Løsningsforslaget bruker UNION ALL, men sier ikke hvorfor. Det er hele fellen: med UNION blir like lapper kastet, og Kari får 7, Ole 9 og Nasir 9 i stedet for 14, 13 og 15. Lapper fra oppgaver uten ansvarlig har tomt nummer og blir bare borte i LEFT JOIN, uten å gjøre skade.</p>",
    demoer: [
      "<p>Én lapp per arbeidsbit. Kari (1) har to like lapper med 7 timer. To lapper har tomt nummer, fra oppgavene uten ansvarlig. De blir borte når vi kobler med ansattlista senere.</p>",
      "<p>Med UNION blir kopiene kastet, og det er bare 9 lapper igjen. Karis to like lapper er blitt én, og det samme skjer med lederlappene til Ole og Nasir. Timer forsvinner.</p>",
      TESTDB5 + "<p>Ida og den andre Kari har ingen timer og får tomt felt (NULL). De to Kari-ene står hver for seg, fordi vi bunker etter nummer og ikke navn.</p>",
      "<p>Her hentes Oles egne oppgaver og Oles prosjektoppgaver i samme kobling. Da står hver egen oppgave én gang per prosjektoppgave, og timene ganges opp. Ole får 27 og Nasir 36, men riktig er 13 og 15.</p>",
      "<p>Her telles hver timekilde for seg for hver ansatt, så ingenting ganges. Den som ikke har timer, får 0, fordi å telle ingenting gir 0.</p>"
    ]
  });
})();
