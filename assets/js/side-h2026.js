/* ============================================================
   IN2090 · side-h2026.js: eksamen-h2026.html, løsningsforslag til eksamen 9. desember 2026.
   Lett side: teksten står i HTML-en. Dette skriptet
     - farger SQL-en i <pre class="h26-sql"> (IN.sql.tokenize) og gir hver linje et tips (IN.sqlLinjeTips),
     - tegner de to ER-figurene (IN.vizEr) først når fanen vises,
     - lager resultattabellene (data-h26-res) og bygger skjemaet og hele viewet først når <details> åpnes.
   Oppgavetekst og databaseskjema: IN2090 eksamen H2026 (egen kopi, ikke publisert av UiO ennå), ordrett.
   Løsningene og tipsene er våre egne. Alle resultatene er kjørt i SQLite og i IN.sqlMotor (9.12.2026).
   Klassisk script. Lastes etter core.js, sql-lang.js, viz-er.js og sql-linjetips.js.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  var H = (IN.H26 = IN.H26 || {});

  /* ---------------------------------------------------------------- Databaseskjemaet (ordrett) */
  var SKJEMA = [
    "CREATE TABLE kommune (",
    "  kid int PRIMARY KEY,",
    "  navn text NOT NULL,",
    "  fylke text NOT NULL,",
    "  mulige_stemmer int NOT NULL",
    ");",
    "",
    "CREATE TABLE parti (",
    "  pid text PRIMARY KEY,",
    "  navn text NOT NULL,",
    "  etablert int NOT NULL",
    ");",
    "",
    "CREATE TABLE valg (",
    "  kommune int REFERENCES kommune(kid),",
    "  år int,",
    "  parti text REFERENCES parti(pid),",
    "  stemmer int NOT NULL,",
    "  PRIMARY KEY (kommune, år, parti)",
    ");"
  ].join("\n");
  var BESKRIVELSE = [
    "Tabellen kommune beskriver kommunene i Norge, hvor kid er et unikt kommunenummer, navn er navnet på kommunen, fylke er navnet på fylke som kommunen ligger i, og mulige_stemmer er det totale antalle mulige stemmer i kommunen (altså antall stemmeberetigede i kommunen, vi antar her at dette ikke endrer seg fra år til år).",
    "Tabellen parti beskriver de politiske partiene i Norge, hvor pid er en unik forkortelse (slik som 'AP' og 'H'), navn er partiets fulle navn, og etablert er året partiet ble etablert.",
    "Tabellen valg inneholder valgresultater for Stortingsvalg for kommuner, hvor hver rad da sier hvor mange stemmer (angitt i stemmer) et parti (angitt i parti) fikk i en kommune (angitt i kommune) et bestemt år (angitt i år)."
  ];
  var DATA = {
    parti: { kolonner: ["pid", "navn", "etablert"], tall: [2], rader: [
      ["AP", "Arbeiderpartiet", 1887], ["H", "Høyre", 1884], ["SV", "Sosialistisk Venstreparti", 1975], ["SP", "Senterpartiet", 1920],
      ["FRP", "Fremskrittspartiet", 1973], ["KRF", "Kristelig Folkeparti", 1933], ["V", "Venstre", 1884], ["MDG", "Miljøpartiet De Grønne", 1988],
      ["R", "Rødt", 2007], ["PF", "Pasientfokus", 2021]] },
    kommune: { kolonner: ["kid", "navn", "fylke", "mulige_stemmer"], tall: [0, 3], rader: [
      [301, "Oslo", "Oslo", 570413], [1103, "Stavanger", "Rogaland", 112857], [1804, "Bodø", "Nordland", 41923], [3124, "Aremark", "Østfold", 1120],
      [3201, "Bærum", "Akershus", 100249], [3203, "Asker", "Akershus", 75510], [3205, "Lillestrøm", "Akershus", 72050], [3207, "Nordre Follo", "Akershus", 48227],
      [5001, "Trondheim", "Trøndelag", 169021], [5006, "Steinkjer", "Trøndelag", 19109], [5007, "Namsos", "Trøndelag", 11938]] },
    valg: { kolonner: ["kommune", "år", "parti", "stemmer"], tall: [0, 1, 3], rader: [
      [301, 2021, "AP", 165342], [301, 2021, "H", 123856], [301, 2021, "SV", 65243], [301, 2021, "FRP", 29567], [301, 2021, "SP", 14532],
      [301, 2017, "AP", 158245], [301, 2017, "H", 112456], [301, 2017, "SV", 58765], [301, 2017, "FRP", 32154],
      [1103, 2021, "AP", 28456], [1103, 2021, "H", 26345], [1103, 2021, "FRP", 15234], [1103, 2021, "SP", 8765], [1103, 2021, "SV", 7654],
      [1103, 2017, "AP", 27432], [1103, 2017, "H", 25678], [1103, 2017, "FRP", 16234],
      [1804, 2021, "AP", 12456], [1804, 2021, "H", 7890], [1804, 2021, "SV", 6432], [1804, 2021, "SP", 5234],
      [1804, 2017, "AP", 11678], [1804, 2017, "H", 7523], [1804, 2017, "SV", 5890],
      [3124, 2021, "AP", 215], [3124, 2021, "H", 146], [3124, 2021, "SP", 198], [3124, 2021, "SV", 102],
      [3124, 2017, "AP", 192], [3124, 2017, "H", 137], [3124, 2017, "SP", 185]] }
  };

  /* ---------------------------------------------------------------- Resultatene (kjørt, se toppen) */
  var VIEW = [
    [2017, 301, "AP", 158245, "0.43760024334937225"], [2017, 301, "FRP", 32154, "0.08891654222664676"], [2017, 301, "H", 112456, "0.31097837508987336"],
    [2017, 301, "SV", 58765, "0.16250483933410761"], [2017, 301, "ikke_stemt", 208793, "0.36603829155366374"],
    [2021, 301, "AP", 165342, "0.4148692728458875"], [2021, 301, "FRP", 29567, "0.07418828724845687"], [2021, 301, "H", 123856, "0.310774326290962"],
    [2021, 301, "SP", 14532, "0.03646309027952025"], [2021, 301, "SV", 65243, "0.1637050233351734"], [2021, 301, "ikke_stemt", 171873, "0.30131325898953915"],
    [2017, 1103, "AP", 27432, "0.3955929856945085"], [2017, 1103, "FRP", 16234, "0.2341082141209045"], [2017, 1103, "H", 25678, "0.370298800184587"],
    [2017, 1103, "ikke_stemt", 43513, "0.3855587158971087"],
    [2021, 1103, "AP", 28456, "0.3291461355171536"], [2021, 1103, "FRP", 15234, "0.17620931362342981"], [2021, 1103, "H", 26345, "0.30472852615263607"],
    [2021, 1103, "SP", 8765, "0.10138339463761076"], [2021, 1103, "SV", 7654, "0.08853263006916973"], [2021, 1103, "ikke_stemt", 26403, "0.23395092905180892"],
    [2017, 1804, "AP", 11678, "0.4654258499063409"], [2017, 1804, "H", 7523, "0.299828623809334"], [2017, 1804, "SV", 5890, "0.23474552628432505"],
    [2017, 1804, "ikke_stemt", 16832, "0.40149798439997136"],
    [2021, 1804, "AP", 12456, "0.3891040859677621"], [2021, 1804, "H", 7890, "0.2464700737223541"], [2021, 1804, "SP", 5234, "0.16350118705485442"],
    [2021, 1804, "SV", 6432, "0.20092465325502937"], [2021, 1804, "ikke_stemt", 9911, "0.23640960809102401"],
    [2017, 3124, "AP", 192, "0.3735408560311284"], [2017, 3124, "H", 137, "0.26653696498054474"], [2017, 3124, "SP", 185, "0.35992217898832685"],
    [2017, 3124, "ikke_stemt", 606, "0.5410714285714285"],
    [2021, 3124, "AP", 215, "0.32526475037821484"], [2021, 3124, "H", 146, "0.22087745839636913"], [2021, 3124, "SP", 198, "0.29954614220877457"],
    [2021, 3124, "SV", 102, "0.15431164901664146"], [2021, 3124, "ikke_stemt", 459, "0.40982142857142856"]
  ];
  var VIEW_KOL = ["år", "kommune", "parti", "antall_stemmer", "oppslutning"];
  var RES = {
    r24: { kolonner: ["navn"], rader: [["Kristelig Folkeparti"], ["Miljøpartiet De Grønne"], ["Pasientfokus"], ["Rødt"], ["Venstre"]] },
    r25oppg: { kolonner: VIEW_KOL, tall: [0, 1, 3, 4], rader: VIEW.slice(0, 15), mer: true },
    r25alle: { kolonner: VIEW_KOL, tall: [0, 1, 3, 4], rader: VIEW },
    r26: { kolonner: ["parti", "kommune", "endring", "omtrent"], tall: [2, 3], rader: [
      ["Arbeiderpartiet", "Oslo", "-0.02273097050348477"], ["Fremskrittspartiet", "Oslo", "-0.014728254978189886"],
      ["Høyre", "Oslo", "-0.0002040487989113382"], ["Sosialistisk Venstreparti", "Oslo", "0.0012001840010657794"],
      ["Arbeiderpartiet", "Stavanger", "-0.06644685017735491"], ["Fremskrittspartiet", "Stavanger", "-0.057898900497474676"],
      ["Høyre", "Stavanger", "-0.06557027403195093"],
      ["Arbeiderpartiet", "Bodø", "-0.07632176393857881"], ["Høyre", "Bodø", "-0.0533585500869799"],
      ["Sosialistisk Venstreparti", "Bodø", "-0.03382087302929568"],
      ["Arbeiderpartiet", "Aremark", "-0.04827610565291357"], ["Høyre", "Aremark", "-0.04565950658417561"],
      ["Senterpartiet", "Aremark", "-0.06037603677955228"]
    ].map(function (r) {
      // «omtrent» er vår egen hjelpekolonne (ikke en del av svaret): endringen i prosentpoeng
      var pp = (parseFloat(r[2]) * 100).toFixed(2).replace(".", ",").replace(/^-/, "−");
      return r.concat([pp + " pp"]);
    }) },
    r27: { kolonner: ["pid", "navn", "etablert", "farge"], tall: [2], rader: DATA.parti.rader.map(function (r) {
      var rod = ["R", "SV", "AP", "SP", "MDG"].indexOf(r[0]) >= 0;
      return r.concat([rod ? "rød" : r[2] < 2000 ? "blå" : "ingen"]);
    }) }
  };
  H.DATA = DATA; H.RES = RES; H.SKJEMA = SKJEMA;

  /* ---------------------------------------------------------------- ER-figurene */
  // 1.1: vårt svar. Tipsene siterer oppgaveteksten ordrett (fra) og gir en kort grunn.
  H.er11 = {
    entiteter: [
      { id: "KUNDE", navn: "KUNDE", pos: [0, 0], attr: [
        { navn: "Kundenr", nokkel: true, ang: -60 },
        { navn: "Adresse", ang: -125, deler: [{ navn: "Gatenavn" }, { navn: "Husnr" }, { navn: "Postnr" }] },
        { navn: "Navn", ang: 180 },
        { navn: "Telefon", flerverdi: true, ang: 145 }
      ] },
      { id: "DYR", navn: "DYR", pos: [2, 0], attr: [
        { navn: "Dyrenr", nokkel: true, ang: -145 },
        { navn: "Navn", ang: -112 },
        { navn: "Art", ang: -78 },
        { navn: "Fødselsdato", ang: -42 }
      ] },
      { id: "MIKROCHIP", navn: "MIKROCHIP", pos: [4, 0], attr: [{ navn: "Chipnr", nokkel: true, ang: 0 }] },
      { id: "BESOK", navn: "BESØK", svak: true, pos: [0, 2], attr: [
        { navn: "Besøksnr", delvisNokkel: true, ang: 180 },
        { navn: "Dato", ang: -150 },
        { navn: "Klokkeslett", ang: 150 },
        { navn: "Årsak", ang: -118 },
        { navn: "Notat", ang: 118 }
      ] },
      { id: "VET", navn: "VETERINÆR", pos: [0, 4], attr: [
        { navn: "Ansattnr", nokkel: true, ang: -155 },
        { navn: "Navn", ang: 155 }
      ] },
      { id: "TJT", navn: "TJENESTETYPE", pos: [2, 2], attr: [
        { navn: "Tjenestekode", nokkel: true, ang: -30 },
        { navn: "Navn", ang: 25 },
        { navn: "VeiledendePris", ang: 80 }
      ] }
    ],
    relasjoner: [
      { id: "HAR", navn: "HAR", pos: [3, 0], ledd: [{ entitet: "DYR", kard: "1", total: false }, { entitet: "MIKROCHIP", kard: "1", total: true }] },
      { id: "PRIM", navn: "PRIMÆRKONTAKT", pos: [1, 0], ledd: [{ entitet: "KUNDE", kard: "1", total: false }, { entitet: "DYR", kard: "N", total: true }] },
      { id: "GJELDER", navn: "GJELDER", identifiserende: true, pos: [1, 1], ledd: [{ entitet: "DYR", kard: "1", total: false }, { entitet: "BESOK", kard: "N", total: true }] },
      { id: "BRAKTE", navn: "BRAKTE", pos: [0, 1], ledd: [{ entitet: "KUNDE", kard: "1", total: false }, { entitet: "BESOK", kard: "N", total: true }] },
      { id: "ANSV", navn: "ANSVARLIG", pos: [0, 3], ledd: [{ entitet: "VET", kard: "1", total: false }, { entitet: "BESOK", kard: "N", total: true }] },
      { id: "OMF", navn: "OMFATTER", pos: [1, 2], attr: [{ navn: "FaktiskPris", ang: 90 }],
        ledd: [{ entitet: "BESOK", kard: "M", total: true }, { entitet: "TJT", kard: "N", total: false }] }
    ],
    tips: {
      "KUNDE.Telefon": { fra: ["ett eller flere telefonnumre", "Flere kunder kan ha samme telefonnummer."], grunn: "Derfor flerverdi og ikke nøkkel." },
      "KUNDE.Adresse": { fra: "En adresse består av gatenavn, husnummer og postnummer.", grunn: "Derfor et sammensatt attributt." },
      "DYR.Fødselsdato": { fra: "Dersom den nøyaktige fødselsdatoen er ukjent, brukes en anslått dato.", grunn: "Vi antar at den anslåtte datoen lagres i samme attributt." },
      "BESØK": { fra: "Et besøk identifiseres ved kombinasjonen av dyret og besøksnummeret.", grunn: "Besøksnummeret alene er ikke unikt, så BESØK er svak med DYR som identifiserende entitet." },
      "BESØK.Besøksnr": { fra: "unikt blant besøkene til det aktuelle dyret", grunn: "Unikt bare sammen med dyrenummeret: svak nøkkel." },
      "OMFATTER.FaktiskPris": { fra: "registrerer klinikken den faktiske prisen for tjenesten ved dette besøket", grunn: "Prisen hører til paret besøk og tjenestetype, så den står på romben." },
      "HAR|MIKROCHIP": { fra: ["Det registreres maksimalt én mikrochip per dyr.", "Hver mikrochip som er registrert i databasen, er knyttet til nøyaktig ett dyr."], grunn: "1 ved MIKROCHIP og dobbel strek." },
      "HAR|DYR": { fra: "Et dyr kan være registrert med en mikrochip, men dette er ikke obligatorisk.", grunn: "Enkel strek ved DYR." },
      "PRIMÆRKONTAKT|DYR": { fra: "Hvert dyr skal ha nøyaktig én registrert kunde som primærkontakt.", grunn: "Dobbel strek ved DYR." },
      "PRIMÆRKONTAKT|KUNDE": { fra: "En kunde kan være primærkontakt for flere dyr eller for ingen dyr.", grunn: "1 ved KUNDE (hvert dyr har én), enkel strek." },
      "GJELDER|BESØK": { fra: "Hvert besøk gjelder nøyaktig ett dyr.", grunn: "Dobbel strek ved BESØK og 1 ved DYR." },
      "ANSVARLIG|BESØK": { fra: "Hvert besøk skal ha nøyaktig én ansvarlig veterinær.", grunn: "Dobbel strek ved BESØK og 1 ved VETERINÆR." },
      "OMFATTER|BESØK": { fra: "Hvert besøk omfatter minst én tjenestetype og kan omfatte flere.", grunn: "Dobbel strek ved BESØK." },
      "OMFATTER|TJENESTETYPE": { fra: "kan ennå ikke ha vært benyttet ved noe besøk", grunn: "Enkel strek ved TJENESTETYPE." },
      "BRAKTE": { fra: "Denne kunden kan være dyrets primærkontakt eller en annen kunde.", grunn: "Derfor en egen relasjon ved siden av PRIMÆRKONTAKT." }
    }
  };
  // 1.2: universitetsmodellen fra oppgaven, tegnet på nytt
  H.er12 = {
    entiteter: [
      { id: "STUDENT", navn: "STUDENT", pos: [0, 0], attr: [
        { navn: "StudentNr", nokkel: true, ang: -95 },
        { navn: "Navn", ang: -140 },
        { navn: "Epost", flerverdi: true, ang: 180 },
        { navn: "Fødselsdato", ang: 135 }
      ] },
      { id: "PROGRAM", navn: "PROGRAM", pos: [2, 0], attr: [{ navn: "ProgramKode", nokkel: true, ang: -90 }] },
      { id: "EMNE", navn: "EMNE", pos: [3, 0], attr: [{ navn: "EmneKode", nokkel: true, ang: -90 }, { navn: "Tittel", ang: 0 }] },
      { id: "KORT", navn: "STUDENTKORT", pos: [0, 2], attr: [{ navn: "KortNr", nokkel: true, ang: 120 }, { navn: "Utløpsdato", ang: 60 }] },
      { id: "INST", navn: "INSTITUTT", pos: [2, 2], attr: [{ navn: "InstituttKode", nokkel: true, ang: 180 }, { navn: "Navn", ang: 0 }] },
      { id: "EI", navn: "EMNEINSTANS", svak: true, pos: [3, 2], attr: [
        { navn: "Periode", delvisNokkel: true, ang: 70, deler: [{ navn: "År" }, { navn: "Semester" }] }
      ] },
      { id: "UND", navn: "UNDERVISER", pos: [1.5, 4], attr: [{ navn: "AnsattNr", nokkel: true, ang: 180 }] }
    ],
    relasjoner: [
      { id: "TILH", navn: "TILHØRER", pos: [1, 0], ledd: [{ entitet: "STUDENT", kard: "N", total: true }, { entitet: "PROGRAM", kard: "1", total: false }] },
      { id: "TILB", navn: "TILBYR", pos: [2, 1], ledd: [{ entitet: "PROGRAM", kard: "N", total: false }, { entitet: "INST", kard: "1", total: false }] },
      { id: "HK", navn: "HAR KORT", pos: [0, 1], ledd: [{ entitet: "STUDENT", kard: "1", total: false }, { entitet: "KORT", kard: "1", total: true }] },
      { id: "HI", navn: "HAR INSTANS", identifiserende: true, pos: [3, 1], ledd: [{ entitet: "EMNE", kard: "1", total: false }, { entitet: "EI", kard: "N", total: true }] },
      { id: "UV", navn: "UNDERVISNING", pos: [1.5, 3], attr: [{ navn: "Timer", ang: 35 }],
        ledd: [{ entitet: "STUDENT", kard: "M", total: false }, { entitet: "EI", kard: "N", total: false }, { entitet: "UND", kard: "1", total: false }] }
    ]
  };

  /* ---------------------------------------------------------------- Linjetipsene */
  var T = IN.sqlLinjeTips ? IN.sqlLinjeTips.tip : function (a) { return a; };
  var D = {
    distinct: { def: "SELECT DISTINCT fjerner like rader fra svaret, så hver kombinasjon av verdier står én gang." },
    konstantTekst: { def: "En konstant i SELECT gir den samme verdien på hver rad. Hvor mange rader det blir, avgjør FROM og WHERE." },
    tekstLik: { def: "= på tekst sammenligner tegn for tegn. Store og små bokstaver er ulike tegn, så 'Akershus' = 'AKERSHUS' er FALSE." },
    and: { def: "AND er TRUE bare når begge sidene er TRUE. WHERE sjekker betingelsen for én rad om gangen." },
    or: { def: "OR er TRUE når minst én av sidene er TRUE." },
    inListe: { def: "x IN ('a', 'b') er det samme som x = 'a' OR x = 'b'." },
    caseDef: { def: "CASE prøver WHEN-linjene ovenfra og gir verdien fra den første som er TRUE. ELSE gjelder når ingen passer, og END avslutter." },
    alter: { def: "ALTER TABLE t ADD COLUMN k type legger til en ny kolonne. Den er NULL i alle radene som finnes fra før." },
    unionNavn: { def: "I UNION ALL får kolonnene navnene fra første del. Andre del må ha like mange kolonner med typer som passer." }
  };

  var SKJEMA_TIPS = {
    "CREATE TABLE kommune (": T("Tabellen med kommunene. Alle SQL-oppgavene bruker disse tre tabellene.", "createTable"),
    "kid int PRIMARY KEY,": T("Kommunenummeret skiller kommunene. valg.kommune peker hit.", "primaryKey"),
    "navn text NOT NULL,": T("Navnet må alltid være satt. Det er ikke en nøkkel, så to rader kan ha samme navn.", "notNull"),
    "fylke text NOT NULL,": T("Fylket kommunen ligger i, som tekst. 2.1 B, 2.1 E og 2.2 filtrerer eller grupperer på denne.", "notNull"),
    "mulige_stemmer int NOT NULL": T("Antall stemmeberettigede. Brukes i 2.2 og i ikke_stemt-radene i 2.5.", "notNull"),
    ");": T("Lukker kolonnelista og avslutter CREATE TABLE.", "lukk"),
    "CREATE TABLE parti (": T("Tabellen med partiene.", "createTable"),
    "pid text PRIMARY KEY,": T("Den korte forkortelsen ('AP', 'H') skiller partiene. valg.parti peker hit.", "primaryKey"),
    "etablert int NOT NULL": T("Året partiet ble etablert, som heltall. 2.1 A og 2.7 sammenligner med år 2000.", "notNull"),
    "CREATE TABLE valg (": T("Én rad per parti, kommune og år med antall stemmer.", "createTable"),
    "kommune int REFERENCES kommune(kid),": T("Kommunen raden gjelder. Fremmednøkkel til kommune.", "references"),
    "år int,": T("Valgåret. Eksempeldataene har 2017 og 2021."),
    "parti text REFERENCES parti(pid),": T("Partiet raden gjelder. Fremmednøkkel til parti.", "references"),
    "stemmer int NOT NULL,": T("Antall stemmer partiet fikk i kommunen det året.", "notNull"),
    "PRIMARY KEY (kommune, år, parti)": T("Kombinasjonen er unik: et parti har høyst én rad per kommune og år. Kolonnene i en PN er aldri NULL, så valg.parti er aldri NULL.", "primaryKey")
  };

  var Q21 = {
    a: {
      "SELECT 'hei' FROM parti": T("Skriver teksten 'hei' én gang for hver rad i parti som slipper gjennom WHERE. Ingen kolonner fra parti vises, men radene teller likevel.", D.konstantTekst),
      "WHERE etablert > 2000": T("Beholder partier etablert etter år 2000. > er streng, så et parti fra år 2000 ville ikke vært med.", "where")
    },
    b: {
      "SELECT DISTINCT fylke FROM kommune": T("Viser fylket til hver kommune som er igjen etter WHERE, men DISTINCT slår sammen like fylkesnavn.", D.distinct),
      "WHERE fylke = 'Akershus'": T("Beholder kommunene i fylket 'Akershus'.", D.tekstLik)
    },
    c: {
      "SELECT * FROM parti": T("Alle kolonnene fra parti. Antall rader avgjøres av WHERE.", "selectStjerne"),
      "WHERE navn LIKE '%partiet%'": T("Beholder partier der navnet inneholder «partiet» et sted. % står for null eller flere tegn på hver side.", "like", false)
    },
    d: {
      "SELECT * FROM parti": T("Alle kolonnene fra parti. Antall rader avgjøres av WHERE.", "selectStjerne"),
      "WHERE pid = 'SV' and pid = 'SP'": T("Begge likhetene må være TRUE for den samme raden.", D.and)
    },
    e: {
      "SELECT fylke FROM kommune": T("Radene kommer fra kommune, og SELECT viser fylket. GROUP BY under gjør det til én rad per fylke.", "select"),
      "GROUP BY fylke HAVING count(*) > 2": T("Én gruppe per fylke. HAVING beholder bare grupper med flere enn 2 rader, altså fylker med mer enn 2 kommuner.", "having")
    }
  };

  var Q22 = {
    "SELECT sum(mulige_stemmer)": T("Legger sammen mulige stemmer i radene som er igjen etter WHERE. Uten GROUP BY blir svaret én rad.", "sum"),
    "FROM kommune": T("Både mulige_stemmer og fylke står i kommune, så ingen join trengs.", "from"),
    "WHERE fylke = 'Oslo' OR fylke = 'Akershus'": T("Kommuner i Oslo og kommuner i Akershus. Hver rad har ett fylke, så det må være OR. Verdiene må skrives nøyaktig som i dataene.", D.or),
    "WHERE fylke IN ('Oslo', 'Akershus')": T("Kortere form av de to likhetene med OR.", D.inListe)
  };
  var Q23 = {
    "SELECT p.navn": T("Partinavnet, fra parti (aliaset p).", "select"),
    "FROM valg AS v": T("Starter i valg, der stemmene står. v er aliaset.", "from"),
    "JOIN kommune AS k ON k.kid = v.kommune": T("Henter kommunen til hver valgrad, så vi kan filtrere på navnet 'Aremark'. valg.kommune er FN til kommune.kid.", "innerJoin"),
    "JOIN parti AS p ON p.pid = v.parti": T("Henter partiet til hver valgrad, så vi får partinavnet.", "innerJoin"),
    "WHERE k.navn = 'Aremark' AND v.år = 2021": T("Bare radene for Aremark i 2021.", "where"),
    "ORDER BY v.stemmer DESC": T("Flest stemmer først.", "orderBy"),
    "LIMIT 1": T("Bare den første raden, altså partiet med flest stemmer. Trygt fordi oppgaven sier at ingen fikk like mange.", "limit"),
    "AND v.stemmer = (": T("Beholder raden der stemmetallet er lik det største som delspørringen finner.", "skalar"),
    "SELECT max(v2.stemmer)": T("Største stemmetall i Aremark i 2021. v2 og k2 er nye alias, så delspørringen ikke blandes med den ytre.", "maxMin"),
    "FROM valg AS v2": T("Delspørringen leter i valg på nytt.", "from"),
    "JOIN kommune AS k2 ON k2.kid = v2.kommune": T("Kommunenavnet trengs her også.", "innerJoin"),
    "WHERE k2.navn = 'Aremark' AND v2.år = 2021": T("Samme betingelser som den ytre spørringen. Ellers blir max hentet fra feil kommune eller år.", "where"),
    ")": T("Lukker delspørringen. ; avslutter setningen.", "lukk")
  };
  var Q24 = {
    "SELECT p.navn": T("Partinavnet.", "select"),
    "FROM parti AS p": T("Starter i parti, ett parti per rad. Hvert parti sjekkes mot valg.", "from"),
    "WHERE NOT EXISTS (": T("Beholder partiet bare hvis delspørringen ikke finner noen valgrad for det.", "notExists", false),
    "SELECT *": T("Hvilke kolonner delspørringen gir, spiller ingen rolle for EXISTS. Det som teller, er om den gir rader.", "exists"),
    "FROM valg AS v": T("Delspørringen leter i valg.", "from"),
    "WHERE v.parti = p.pid": T("Bruker p.pid fra den ytre spørringen, så delspørringen regnes på nytt for hvert parti.", "korrelert"),
    ")": T("Lukker delspørringen.", "lukk"),
    "ORDER BY p.navn": T("Alfabetisk etter navn, slik oppgaven ber om.", "orderBy"),
    "LEFT JOIN valg AS v ON v.parti = p.pid": T("Kobler hvert parti med valgradene sine. Partier uten valgrader blir med, med NULL i v-kolonnene.", "leftJoin", false),
    "WHERE v.parti IS NULL": T("Beholder bare partiene som ikke fikk noen partner i valg.", "isNull"),
    "SELECT navn": T("Partinavnet.", "select"),
    "FROM parti": T("Ett parti per rad.", "from"),
    "WHERE pid NOT IN (SELECT parti FROM valg)": T("Partier der pid ikke står blant partiene i valg. Trygt her, fordi valg.parti er del av PN og aldri NULL.", "inSub"),
    "ORDER BY navn": T("Alfabetisk etter navn.", "orderBy")
  };
  var Q25 = {
    "CREATE VIEW oppslutning AS": T("Lagrer spørringen under navnet oppslutning, som 2.6 bruker som en tabell.", "createView"),
    "WITH totalt AS (": T("Mellomresultatet totalt: avlagte stemmer per kommune og år. Brukes i begge delene under.", "with"),
    "SELECT kommune, år, sum(stemmer) AS avlagte": T("Én rad per kommune og år med summen av stemmene på alle partiene.", "sum"),
    "FROM valg": T("Summen regnes fra valg.", "from"),
    "GROUP BY kommune, år": T("Én gruppe per kommune og år. Begge kolonnene står i SELECT, så de må grupperes på.", "groupBy"),
    ")": T("Lukker WITH-delen. Resten er selve spørringen i viewet.", "lukk"),
    "SELECT v.år, v.kommune, v.parti": T("Første del: én rad per rad i valg. Kolonnenavnene herfra blir navnene i viewet.", "select"),
    "v.stemmer AS antall_stemmer": T("Stemmene til partiet, med navnet oppgaven krever.", "select"),
    "v.stemmer::float / t.avlagte AS oppslutning": T("Partiets andel av de avlagte stemmene i kommunen det året.", "float"),
    "FROM valg AS v": T("Første del starter i valg.", "from"),
    "JOIN totalt AS t ON v.kommune = t.kommune AND v.år = t.år": T("Henter summen for samme kommune og samme år. Begge kolonnene må være like.", "innerJoin"),
    "UNION ALL": T("Setter ikke_stemt-radene under partiradene.", "unionAll"),
    "SELECT t.år, t.kommune, 'ikke_stemt'": T("Andre del: én rad per kommune og år, med teksten 'ikke_stemt' i kolonnen parti.", D.konstantTekst),
    "k.mulige_stemmer - t.avlagte": T("Antall som ikke stemte: mulige minus avlagte. Kolonnen heter antall_stemmer fordi navnet kommer fra første del.", D.unionNavn),
    "(k.mulige_stemmer - t.avlagte)::float / k.mulige_stemmer": T("Andelen som ikke stemte. Her er nevneren mulige stemmer, ikke avlagte.", "float"),
    "FROM totalt AS t": T("Starter i totalt, så det kommer bare kommuner og år som finnes i valg.", "from"),
    "JOIN kommune AS k ON k.kid = t.kommune": T("Henter mulige_stemmer for kommunen.", "innerJoin")
  };
  var Q26 = {
    "SELECT p.navn AS parti, k.navn AS kommune": T("Partinavnet og kommunenavnet, med kolonnenavnene oppgaven bruker.", "select"),
    "o21.oppslutning - o17.oppslutning AS endring": T("2021 minus 2017, i den rekkefølgen oppgaven sier. Positivt tall betyr økt oppslutning.", "select"),
    "FROM oppslutning AS o17": T("Viewet brukes som en vanlig tabell. o17 blir kopien med radene fra 2017 (se WHERE).", "alias"),
    "JOIN oppslutning AS o21": T("En kopi til av viewet, for radene fra 2021.", "alias"),
    "ON o17.kommune = o21.kommune AND o17.parti = o21.parti": T("Samme kommune og samme parti i begge kopiene.", "innerJoin"),
    "JOIN parti AS p ON p.pid = o17.parti": T("Gir partinavnet. ikke_stemt-radene har ingen partner i parti og faller bort her.", "innerJoin"),
    "JOIN kommune AS k ON k.kid = o17.kommune": T("Gir kommunenavnet.", "innerJoin"),
    "WHERE o17.år = 2017 AND o21.år = 2021": T("Velger 2017 i den ene kopien og 2021 i den andre.", "where")
  };
  var Q27 = {
    "BEGIN": T("Starter transaksjonen. Oppgaven krever at scriptet kjøres som én transaksjon.", "begin"),
    "ALTER TABLE parti ADD COLUMN farge text": T("Ny tekstkolonne farge i parti. Kommandoen står i oppgaveteksten.", D.alter),
    "UPDATE parti SET farge =": T("Setter farge i alle radene (ingen WHERE). Verdien regnes ut av CASE under.", "update"),
    "CASE": T("Velger fargen for hver rad.", D.caseDef),
    "WHEN pid IN ('R', 'SV', 'AP', 'SP', 'MDG') THEN 'rød'": T("Rød hvis pid står i lista. Denne sjekkes først.", D.inListe),
    "WHEN etablert < 2000 THEN 'blå'": T("Hit kommer bare partier som ikke er røde. Etablert før år 2000 gir blå.", D.caseDef),
    "ELSE 'ingen'": T("Resten: ikke rød og ikke etablert før 2000.", D.caseDef),
    "END": T("Avslutter CASE. ; avslutter UPDATE-setningen.", D.caseDef),
    "COMMIT": T("Lagrer kolonnen og verdiene samtidig.", "commit"),
    "UPDATE parti SET farge = 'rød'": T("Første UPDATE: de røde partiene.", "update"),
    "WHERE pid IN ('R', 'SV', 'AP', 'SP', 'MDG')": T("pid i lista over røde partier.", D.inListe),
    "UPDATE parti SET farge = 'blå'": T("Andre UPDATE: de blå partiene.", "update"),
    "WHERE farge IS NULL AND etablert < 2000": T("Ikke farget ennå (altså ikke rød) og etablert før 2000.", "isNull"),
    "UPDATE parti SET farge = 'ingen'": T("Tredje UPDATE: resten.", "update"),
    "WHERE farge IS NULL": T("Alle som ikke har fått farge ennå.", "isNull")
  };

  H.sqlLinjeTips = [
    { id: "h26-skjema", kjenne: /CREATE TABLE kommune \(/, linjer: SKJEMA_TIPS },
    { id: "h26-21a", panel: "o2-1", kjenne: /SELECT 'hei'/, linjer: Q21.a },
    { id: "h26-21b", panel: "o2-1", kjenne: /DISTINCT fylke/, linjer: Q21.b },
    { id: "h26-21c", panel: "o2-1", kjenne: /LIKE '%partiet%'/, linjer: Q21.c },
    { id: "h26-21d", panel: "o2-1", kjenne: /pid = 'SV' and/, linjer: Q21.d },
    { id: "h26-21e", panel: "o2-1", kjenne: /HAVING count/, linjer: Q21.e },
    { id: "h26-22", panel: "o2-2", kjenne: /mulige_stemmer|fylke IN/, linjer: Q22 },
    { id: "h26-23", panel: "o2-2", kjenne: /Aremark/, linjer: Q23 },
    { id: "h26-24", panel: "o2-2", kjenne: /FROM parti/, linjer: Q24 },
    { id: "h26-25", panel: "o2-5", kjenne: /CREATE VIEW/, linjer: Q25 },
    { id: "h26-26", panel: "o2-5", kjenne: /o17/, linjer: Q26 },
    { id: "h26-27", panel: "o2-7", linjer: Q27 }
  ];

  /* ---------------------------------------------------------------- Bygging */
  var el, qs, qsa;
  function feil(navn, e) { if (window.console) console.error("[h2026] " + navn, e); }
  function trygt(navn, fn) { try { return fn(); } catch (e) { feil(navn, e); return null; } }

  function farg(pre, tekst) {
    if (!IN.sql || !IN.sql.tokenize) { pre.textContent = tekst; return; }
    pre.innerHTML = tekst.split("\n").map(IN.sql.tokenize).join("\n");
  }
  function tabell(spec, tittel) {
    var tall = spec.tall || [];
    var t = el("table", { class: "h26-res" });
    if (tittel) t.appendChild(el("caption", { text: tittel }));
    t.appendChild(el("thead", null, [el("tr", null, spec.kolonner.map(function (k, i) { return el("th", { class: tall.indexOf(i) >= 0 ? "num" : null, text: k }); }))]));
    var tb = el("tbody");
    spec.rader.forEach(function (r) {
      tb.appendChild(el("tr", null, r.map(function (v, i) { return el("td", { class: tall.indexOf(i) >= 0 ? "num" : null, text: String(v) }); })));
    });
    if (spec.mer) tb.appendChild(el("tr", null, spec.kolonner.map(function (k, i) { return el("td", { class: tall.indexOf(i) >= 0 ? "num" : null, text: "..." }); })));
    t.appendChild(tb);
    return el("div", { class: "table-wrap h26-res-wrap", "data-bt-off": "" }, [t]);
  }
  function byggSkjema(host) {
    host.appendChild(el("p", { text: "Databaseskjemaet er laget av følgende kommandoer:" }));
    var pre = el("pre", { class: "h26-sql" });
    farg(pre, SKJEMA);
    host.appendChild(pre);
    BESKRIVELSE.forEach(function (b) { host.appendChild(el("p", { text: b })); });
    host.appendChild(el("h3", { text: "Eksempeldata" }));
    host.appendChild(el("p", { text: "Under følger eksempler på hvordan tabellene kan se ut. Spørringene dine kan ikke anta at dataene ser slik ut, med mindre dette står i oppgaven." }));
    var g = el("div", { class: "h26-data" });
    ["parti", "kommune", "valg"].forEach(function (n) { g.appendChild(tabell(DATA[n], n + ":")); });
    host.appendChild(g);
    host.appendChild(el("p", { class: "small muted h26-kilde", text: "Databaseskjema og eksempeldata: IN2090 eksamen høsten 2026, vedlegget in2090h26_eksamen_databaseskjema.pdf (egen kopi, ikke publisert av UiO ennå). Skrivemåten er som i vedlegget." }));
  }
  function lat(det, bygg) {
    var ferdig = false;
    function kjør() { if (ferdig || !det.open) return; ferdig = true; trygt("lat", bygg); }
    det.addEventListener("toggle", kjør);
    kjør();
  }

  var tegnet = {};
  function tegnEr(panel) {
    if (!panel || !IN.vizEr) return;
    qsa("[data-h26-er]", panel).forEach(function (host) {
      var id = host.getAttribute("data-h26-er");
      if (tegnet[id]) return;
      tegnet[id] = true;
      trygt("er " + id, function () {
        IN.vizEr(host, H[id], { fit: true, fitMin: 0.62, title: id === "er11" ? "ER-diagram, vårt svar på 1.1: smådyrklinikken" : "ER-diagram fra oppgave 1.2: universitetet" });
      });
    });
  }

  function init() {
    el = IN.el; qs = IN.qs; qsa = IN.qsa;
    qsa("pre.h26-sql").forEach(function (p) { farg(p, p.textContent.replace(/^\n+|\s+$/g, "")); });
    qsa("[data-h26-res]").forEach(function (h) { var s = RES[h.getAttribute("data-h26-res")]; if (s) h.appendChild(tabell(s)); });
    qsa("details[data-h26-skjema]").forEach(function (d) { lat(d, function () { byggSkjema(qs(".h26-skjema-inn", d) || d); }); });
    qsa("details[data-h26-lat]").forEach(function (d) {
      var s = RES[d.getAttribute("data-h26-lat")];
      if (s) lat(d, function () { (qs(".h26-lat-inn", d) || d).appendChild(tabell(s)); });
    });
    // Lenkene i oversiktstabellen bytter fane
    qsa("a[data-h26-fane]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        var b = qs('.tabs [data-tab="' + a.getAttribute("data-h26-fane") + '"]');
        if (!b) return;
        e.preventDefault();
        b.click();
        try { b.focus({ preventScroll: true }); } catch (x) { b.focus(); }
        window.scrollTo({ top: 0, behavior: "instant" });
      });
    });
    document.addEventListener("in:shown", function (e) { tegnEr(e.target && e.target.closest ? e.target.closest("[data-panel]") : null); });
    setTimeout(function () { qsa("[data-panel]").forEach(function (p) { if (!p.hidden) tegnEr(p); }); }, 0);
    H.tegnAlle = function () { qsa("[data-panel]").forEach(tegnEr); };
    if (IN.sqlLinjeTips) trygt("sqlLinjeTips", function () { IN.sqlLinjeTips.start(qs("main") || document.body, H.sqlLinjeTips); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { trygt("init", init); });
  else trygt("init", init);
})();
