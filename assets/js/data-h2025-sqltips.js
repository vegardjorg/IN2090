/* ============================================================
   IN2090 · linjetips til all SQL på eksamen-h2025*.html (oppgave 2.1–2.7, SQL-blokkene i 1.3 og databaseskjemaet på oversikten).
   Mekanismen og de felles definisjonene ligger i assets/js/sql-linjetips.js (IN.sqlLinjeTips).
   Hver gruppe dekker én spørring eller én oppgave. Tipset forklarer linja i sammenhengen
   (hva den gjør her, hva aliasene viser til), så kommer «Definisjon: …» og noen ganger «Eksempel: …».
   Ingen tips oppgir radantall eller svar, så de kan stå i oppgaveteksten og i Prøv selv.
   Grupper med sted ".h25-prov" er for øvingene og røper ikke svaret. De står først.
   Format: se toppen av sql-linjetips.js. Lastes etter sql-linjetips.js og før side-h2025.js.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  var H = (IN.H25 = IN.H25 || {});
  if (!IN.sqlLinjeTips) return;
  var T = IN.sqlLinjeTips.tip;
  function med(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b) o[k] = b[k]; return o; }

  /* ================================================================ Skjemaet (CREATE TABLE i oppgaveteksten) */
  var SKJEMA = {
    "CREATE TABLE ansatt (": T("Første tabell i skjemaet til del 2. Alle SQL-oppgavene bruker disse fire tabellene.", "createTable"),
    "aid int PRIMARY KEY,": T("aid er nummeret som skiller de ansatte fra hverandre. prosjekt.leder, oppgave.ansvarlig og medlem.ansatt peker hit.", "primaryKey"),
    "navn text NOT NULL": T("Hver ansatt har et navn. Navn er ikke en nøkkel, så to ansatte kan hete det samme.", "notNull"),
    ");": T("Lukker kolonnelista og avslutter CREATE TABLE. Hver av de fire tabellene slutter slik.", "lukk"),
    "CREATE TABLE prosjekt (": T("Tabellen prosjekt. Skriptet mangler pid, men tabellbeskrivelsen og eksempeldataene har pid, og sidene følger dem.", "createTable"),
    "navn text PRIMARY KEY,": T("I CREATE-skriptet er prosjektnavnet primærnøkkel. Eksempeldataene bruker pid som nøkkel i stedet.", "primaryKey"),
    "leder int NOT NULL REFERENCES ansatt(aid)": T("Hvert prosjekt har nøyaktig én leder, og lederen er en ansatt. NOT EXISTS i 2.1 og 2-timersregelen i 2.7 bruker denne kolonnen.", "references"),
    "CREATE TABLE oppgave (": T("Tabellen oppgave: arbeidsoppgaver med frist. Skriptet mangler kolonnen prosjekt, men eksempeldataene har den (oppgave.prosjekt peker på prosjekt(pid)).", "createTable"),
    "oid int PRIMARY KEY,": T("oid skiller oppgavene. emneord.oppgave i 2.3 peker hit.", "primaryKey"),
    "beskrivelse text NOT NULL,": T("Hver oppgave har en beskrivelse. Den skrives ut i 2.2.", "notNull"),
    "ansvarlig int REFERENCES ansatt(aid),": T("Den ansatte som har ansvaret. Uten NOT NULL kan den være NULL: da har oppgaven ingen ansvarlig. Det er disse 2.2 må tenke på og 2.4 skal fylle ut.", "references", false),
    "frist date NOT NULL,": T("Fristen er alltid satt. 2.2 sammenligner den med current_date, og 2.5 regner siste minus første frist.", "notNull"),
    "ferdig date": T("Datoen oppgaven ble gjort. NULL betyr ikke ferdig ennå. Derfor teller count(ferdig) i 2.6 bare ferdige oppgaver.", "countKol", false),
    "CREATE TABLE medlem (": T("Koblingstabellen medlem: hvilke ansatte som er med i hvilke prosjekter (mange-til-mange). 2.5 teller medlemmer her.", "createTable"),
    "prosjekt text REFERENCES prosjekt(navn),": T("Prosjektet medlemskapet gjelder. Skriptet peker på navn, eksempeldataene bruker pid.", "references"),
    "ansatt int REFERENCES ansatt(aid),": T("Den ansatte som er medlem.", "references"),
    "PRIMARY KEY(prosjekt, ansatt)": T("Samme ansatt kan ikke være med i samme prosjekt to ganger. Derfor er count(*) per prosjekt i medlem lik antall medlemmer.", "primaryKey")
  };

  /* ================================================================ 2.1 Radantall */
  var Q1 = {
    "SELECT *": T("Tar med alle kolonnene i ansatt. SELECT endrer ikke antall rader, så det er WHERE-linja som avgjør tellingen.", "selectStjerne"),
    "FROM ansatt": T("Radene kommer fra ansatt, én rad per ansatt. WHERE-linja under sjekker dem én og én.", "from"),
    "WHERE navn LIKE '%i%';": T("Beholder ansatte der navnet har en liten i et eller annet sted. ; avslutter spørringen.", "like"),
    "WHERE navn LIKE '%I%';": T("Samme spørring, men med stor I i mønsteret. Et navn som Kari har bare liten i og passer ikke lenger.", "like", "'Kari' LIKE '%I%' er FALSE. ILIKE ville ignorert forskjellen, men brukes sjelden i kurset.")
  };
  var Q2 = {
    "SELECT *": T("Tar med alle kolonnene etter joinen. NATURAL JOIN viser hver felles kolonne én gang, så du får kolonnene til prosjekt, ikke to kopier.", "selectStjerne"),
    "FROM prosjekt AS p1": T("Første kopi av prosjekt, med aliaset p1. Samme tabell står to ganger, så hver kopi trenger sitt eget navn.", "alias"),
    "NATURAL JOIN prosjekt AS p2;": T("Kobler p1 med kopien p2. Alle kolonnene heter det samme i begge, så hele raden må være lik: hver rad passer bare med seg selv.", "natural", "NULL = NULL er NULL, så en rad med NULL i en felles kolonne passer ikke engang med seg selv.")
  };
  var Q2b = {
    "SELECT *": T("Tar med alle kolonnene etter joinen, hver felles kolonne én gang.", "selectStjerne"),
    "FROM oppgave AS o1": T("Første kopi av oppgave. Her har flere rader NULL i ansvarlig eller ferdig, og det er poenget med varianten.", "alias"),
    "NATURAL JOIN oppgave AS o2;": T("Kobler hver oppgave med seg selv på alle kolonnene. En rad med NULL i ansvarlig eller ferdig får NULL = NULL, som er NULL og ikke TRUE, så raden forsvinner.", "natural", false)
  };
  var Q3 = {
    "SELECT *": T("Tar med alle kolonnene i ansatt. Hvor mange rader som blir igjen, avgjøres av WHERE-linja.", "selectStjerne"),
    "FROM ansatt": T("Hver ansatt blir én rad som WHERE sjekker.", "from"),
    "WHERE navn != navn;": T("Sammenligner navnet i hver rad med seg selv. En verdi er aldri ulik seg selv, så svaret er FALSE. Var navn NULL, ble svaret NULL. WHERE fjerner begge.", "ulik")
  };
  var Q4 = {
    "SELECT *": T("Tar med alle kolonnene i prosjekt. Antallet avgjøres av LIMIT og OFFSET.", "selectStjerne"),
    "FROM prosjekt": T("Radene er alle prosjektene i tabellen.", "from"),
    "LIMIT 1": T("Svaret får høyst én rad. LIMIT tar først etter at OFFSET har hoppet over sine rader, selv om LIMIT står øverst.", "limit"),
    "OFFSET 5;": T("Hopper over de fem første radene før LIMIT tar sin. Finnes det ikke flere rader enn det, er ingenting igjen.", "offset"),
    "OFFSET 4;": T("Hopper over fire rader, og LIMIT 1 tar den neste. Uten ORDER BY er det tilfeldig hvilken rad det blir, men antallet er sikkert.", "offset", false)
  };
  var Q5 = {
    "SELECT *": T("Den ytre spørringen: alle kolonnene i ansatt, for de ansatte som slipper gjennom NOT EXISTS-testen.", "selectStjerne"),
    "FROM ansatt AS a": T("Den ytre spørringen går gjennom ansatt én rad om gangen. Aliaset a brukes inne i delspørringen for å vise til den ansatte vi ser på nå.", "from"),
    "WHERE NOT EXISTS (": T("For hver ansatt kjøres delspørringen i parentesen. Den ansatte beholdes bare hvis delspørringen gir ingen rader, altså hvis hen ikke leder noe prosjekt.", "notExists"),
    "SELECT *@inne": T("Delspørringens SELECT. Hva den velger, spiller ingen rolle: EXISTS spør bare om det finnes minst én rad, så SELECT * og SELECT 1 virker likt.", "exists"),
    "FROM prosjekt AS p": T("Delspørringen leter i prosjekt. Aliaset p skiller prosjektets kolonner fra den ansattes (a).", "from"),
    "WHERE a.aid = p.leder": T("Kobler delspørringen til den ytre raden: a.aid er den ansatte vi ser på nå, p.leder er lederen av hvert prosjekt. Delspørringen finner prosjektene denne ansatte leder.", "korrelert"),
    ");": T("Lukker delspørringen som NOT EXISTS ( åpnet, og ; avslutter hele spørringen.", "lukk"),
    ")": T("Lukker delspørringen som NOT EXISTS ( åpnet.", "lukk")
  };
  var Q5b = med(Q5, {
    "SELECT *": T("Den ytre spørringen: alle kolonnene i ansatt, for de ansatte som slipper gjennom EXISTS-testen.", "selectStjerne"),
    "WHERE EXISTS (": T("Uten NOT snus testen: den ansatte beholdes hvis delspørringen finner minst ett prosjekt hen leder. Da får du lederne.", "exists"),
    ");": T("Lukker delspørringen som EXISTS ( åpnet, og ; avslutter hele spørringen.", "lukk"),
    ")": T("Lukker delspørringen som EXISTS ( åpnet.", "lukk")
  });
  // Prøv selv (Regn ut først): tipsene røper ikke tallet
  var P21 = {
    "SELECT *": T("Tar med alle kolonnene fra begge tabellene: først ansattens, så prosjektets.", "selectStjerne"),
    "FROM ansatt AS a, prosjekt AS p": T("Komma mellom to tabeller: hver ansatt settes sammen med hvert prosjekt. a og p er aliasene WHERE-linja bruker.", "kryss"),
    "WHERE a.aid = p.leder;": T("Beholder bare parene der den ansatte faktisk er lederen av prosjektet. Tenk: hvor mange slike par kan hvert prosjekt ha, når leder er NOT NULL?", "lik")
  };

  /* ================================================================ 2.2 Oppgaver med frist i dag */
  var O22 = {
    "SELECT o.beskrivelse, a.navn": T("Svaret skal ha oppgavens beskrivelse og navnet til den ansvarlige. o og a er aliasene fra FROM- og JOIN-linja under.", "select"),
    "FROM oppgave AS o": T("Vi starter i oppgave, fordi det er oppgavene vi lister. oppgave står til venstre i joinen, og LEFT JOIN beholder alle radene herfra.", "from"),
    "LEFT JOIN ansatt AS a ON (o.ansvarlig = a.aid)": T("Henter den ansvarlige: ansatt-raden der aid er lik oppgavens ansvarlig. En oppgave med ansvarlig NULL har ingen partner, men LEFT JOIN beholder den med a.navn = NULL.", "leftJoin", false),
    "INNER JOIN ansatt AS a ON (o.ansvarlig = a.aid)": T("Indre join: bare oppgaver der o.ansvarlig = a.aid er TRUE for en ansatt. Er ansvarlig NULL, blir likheten NULL for alle ansatte, og oppgaven forsvinner.", "innerJoin"),
    "FROM oppgave AS o JOIN ansatt AS a ON (o.ansvarlig = a.aid)": T("Sensorveiledningens løsning med FROM og join på én linje. JOIN er det samme som INNER JOIN, så oppgaver uten ansvarlig kommer ikke med. Fullpoengssvaret bruker LEFT JOIN og tar dem med.", "innerJoin"),
    "WHERE o.frist = current_date;": T("Beholder bare oppgaver med frist i dag. WHERE kjøres etter joinen, men testen gjelder o.frist i oppgave, så den fjerner ikke radene LEFT JOIN fylte med NULL.", "currentDate")
  };

  /* ================================================================ 2.3 emneord */
  var O23 = {
    "BEGIN;": T("Starter en transaksjon rundt CREATE TABLE og INSERT. Enten blir tabellen laget og alle radene lagt inn, eller ingenting.", "begin"),
    "CREATE TABLE emneord (": T("Lager den nye tabellen emneord, ett emneord per rad. En oppgave kan ha flere emneord, derfor en egen tabell.", "createTable"),
    "oppgave int NOT NULL REFERENCES oppgave(oid),": T("Hvilken oppgave emneordet hører til. REFERENCES gjør kolonnen til fremmednøkkel mot oppgave(oid). NOT NULL hindrer emneord uten oppgave.", "references"),
    "ord text NOT NULL CHECK (length(ord) >= 3),": T("Selve emneordet, minst 3 tegn. CHECK avviser kortere ord. NOT NULL trengs i tillegg, fordi CHECK slipper gjennom NULL.", "check"),
    "PRIMARY KEY (oppgave, ord)": T("Samme ord kan ikke stå to ganger på samme oppgave, men samme ord kan brukes på flere oppgaver. Ikke krevd i oppgaven, men naturlig.", "primaryKey"),
    ");": T("Lukker kolonnelista og avslutter CREATE TABLE.", "lukk"),
    "INSERT INTO emneord (oppgave, ord) VALUES": T("Legger inn emneordene fra oppgaveteksten. (oppgave, ord) sier hvilken kolonne hver verdi i parentesene under går til.", "insert"),
    "INSERT INTO emneord VALUES": T("Sensorveiledningens versjon uten kolonneliste. Da må verdiene stå i samme rekkefølge som kolonnene i CREATE TABLE: oppgave, ord.", "insert"),
    "(1, 'Struktur'),": T("Rad 1: oppgave 1 får emneordet Struktur. Komma betyr at flere rader følger. Tall uten fnutter, tekst med.", "insert"),
    "(2, 'Design'),": T("Oppgave 2 får emneordet Design.", "check", false),
    "(2, 'CSS');": T("Oppgave 2 får også CSS. Det går fordi nøkkelen er paret (oppgave, ord). CSS har akkurat 3 tegn, så CHECK godtar det. ; avslutter INSERT.", "check"),
    "(2, 'JS');": T("Varianten med JS: length('JS') = 2, og CHECK blir FALSE. Hele INSERT feiler, og siden alt står i én transaksjon, lagres verken tabellen eller radene.", "check", false),
    "COMMIT;": T("Avslutter transaksjonen og lagrer tabellen og radene samtidig. Feilet noe før dette, lagres ingenting.", "commit"),
    "oppgave int REFERENCES oppgave(oid),": T("Sensorveiledningens versjon: fremmednøkkel mot oppgave(oid), men uten NOT NULL.", "references"),
    "ord text CHECK (length(ord) >= 3)": T("Sensorveiledningens versjon uten NOT NULL. CHECK slipper gjennom NULL, så en rad uten ord ville blitt godtatt.", "check", false)
  };

  /* ================================================================ 2.4 UPDATE ansvarlig */
  var O24 = {
    "UPDATE oppgave AS o": T("Endrer rader som finnes i oppgave. Aliaset o brukes i delspørringen for å vise til oppgaven som oppdateres nå.", "update"),
    "UPDATE oppgave": T("Sensorveiledningens versjon uten alias. Delspørringen bruker da kolonnenavn uten prefiks.", "update"),
    "SET ansvarlig = (": T("Ny verdi i ansvarlig: det delspørringen i parentesen gir, altså lederen av prosjektet oppgaven hører til.", "skalar"),
    "SET ansvarlig = …": T("Plassholder: hva ansvarlig skal bli, kommer i et senere steg. SET sier hvilken kolonne som får ny verdi.", "update"),
    "SELECT p.leder": T("Delspørringen henter lederen. Den må gi én verdi per oppgave, og det gjør den fordi oppgaven hører til ett prosjekt og pid er nøkkel.", "skalar"),
    "FROM prosjekt AS p": T("Lederen står i prosjekt. Aliaset p skiller prosjektets kolonner fra oppgavens (o).", "from"),
    "WHERE p.pid = o.prosjekt": T("Velger prosjektet som oppgaven hører til. o.prosjekt kommer fra raden UPDATE behandler, så delspørringen regnes ut på nytt for hver oppgave.", "korrelert"),
    ")": T("Lukker delspørringen. Verdien den ga, blir ny ansvarlig.", "lukk"),
    "WHERE o.ansvarlig IS NULL;": T("Bare oppgaver som mangler ansvarlig, endres. De andre beholder den de har.", "isNull"),
    "SELECT leder": T("Sensorveiledningens delspørring uten alias: lederen av prosjektet.", "skalar"),
    "FROM prosjekt": T("Delspørringen leter i prosjekt.", "from"),
    "WHERE pid = prosjekt": T("pid finnes bare i prosjekt, og kolonnen prosjekt bare i oppgave. Derfor viser prosjekt til raden som oppdateres, og delspørringen blir korrelert.", "korrelert"),
    "WHERE ansvarlig IS NULL;": T("Bare oppgaver uten ansvarlig endres.", "isNull"),
    // Forhåndsvisning med SELECT
    "SELECT o.oid, o.ansvarlig,": T("Viser oppgavenummer og dagens ansvarlig for radene UPDATE ville endret. En SELECT med samme WHERE er en trygg måte å teste en UPDATE på.", "select"),
    "(SELECT p.leder": T("Samme skalare delspørring som i SET, her som en ekstra kolonne. Den viser hva ansvarlig ville blitt.", "skalar"),
    "WHERE p.pid = o.prosjekt) AS ny_ansvarlig": T("Kobler til oppgaven i den ytre raden og lukker delspørringen. AS ny_ansvarlig gir kolonnen et navn i svaret.", "korrelert"),
    "SELECT o.oid,": T("Viser oppgavenummeret for hver oppgave som ville blitt endret.", "select"),
    "(SELECT p.leder FROM prosjekt AS p WHERE p.pid = o.prosjekt) AS ny_ansvarlig": T("Hele den skalare delspørringen på én linje: lederen av prosjektet til oppgaven i den ytre raden. AS ny_ansvarlig navngir kolonnen.", "skalar"),
    // Fellen = NULL
    "SELECT o.oid, o.ansvarlig": T("Viser oppgavenummer og ansvarlig, så du ser hvilke rader WHERE slipper gjennom.", "select"),
    "WHERE o.ansvarlig = NULL;": T("Fellen: = NULL gir NULL for hver rad, også der ansvarlig er NULL. WHERE beholder bare TRUE, så ingen rader kommer med, og en UPDATE med denne WHERE endrer ingenting.", "likNull")
  };

  /* ================================================================ 2.5 Lengden til store prosjekter */
  var GB_P = T("Én gruppe per prosjekt, så max og min regnes per prosjekt. Vi grupperer på nøkkelen pid, og navn tas med så det kan stå i SELECT.", "groupBy");
  var HAVING3 = T("Beholder prosjektene med flere enn 3 medlemmer. Det må være HAVING: count(*) finnes først etter grupperingen og kan ikke stå i WHERE.", "having", "> 3 betyr 4 eller flere. >= 3 ville også tatt med prosjekter med 3.");
  var JOIN_O = T("Kobler hvert prosjekt med oppgavene sine, én rad per oppgave. Prosjekter uten oppgaver faller bort, og det er greit: de har ingen frister å måle.", "innerJoin");
  var O25 = {
    "SELECT m.prosjekt": T("Prosjektnummeret, én rad per prosjekt etter GROUP BY. I den ferdige spørringen er dette lista IN sjekker p.pid mot.", "select"),
    "FROM medlem AS m": T("Medlemskapene: én rad per (prosjekt, ansatt). Å telle rader per prosjekt her er å telle medlemmer.", "from"),
    "GROUP BY m.prosjekt": T("Samler medlemskapene i én gruppe per prosjekt, så count(*) teller medlemmene i hvert prosjekt.", "groupBy"),
    "HAVING count(*) > 3": HAVING3,
    "SELECT p.navn": T("Starter med prosjektnavnet. Lengden kommer i neste steg.", "select"),
    "SELECT p.navn, max(o.frist) - min(o.frist) AS lengde": T("For hvert prosjekt: navnet og lengden, siste frist minus første frist. Svaret er et antall dager.", "maxMin"),
    "SELECT p.pid, p.navn, max(o.frist) - min(o.frist) AS lengde": T("For hvert prosjekt: nummer, navn og lengde, siste frist minus første frist i dager.", "maxMin"),
    "FROM prosjekt AS p": T("Prosjektene, med aliaset p. Navnet hentes herfra.", "from"),
    "INNER JOIN oppgave AS o ON (o.prosjekt = p.pid)": JOIN_O,
    "WHERE p.pid IN (": T("Beholder bare rader der prosjektet er blant de store, altså blant numrene delspørringen gir. WHERE kjøres før GROUP BY, så små prosjekter er borte før max og min regnes.", "inSub"),
    ")": T("Lukker IN-delspørringen.", "lukk"),
    "GROUP BY p.pid, p.navn": GB_P,
    // WITH-varianten
    "WITH store AS (": T("Gir lista over store prosjekter navnet store. Hovedspørringen under bruker den som en tabell.", "with"),
    "SELECT m.prosjekt AS pid": T("Prosjektnummeret, omdøpt til pid så joinen under blir lett å lese.", "select"),
    "FROM store AS s": T("Starter i de store prosjektene. Bare de kommer videre gjennom joinene.", "from"),
    "INNER JOIN prosjekt AS p ON (p.pid = s.pid)": T("Henter navnet til hvert stort prosjekt.", "innerJoin"),
    // Medlemmer per prosjekt
    "SELECT m.prosjekt, count(*) AS medlemmer": T("Prosjektnummer og antall medlemmer. Hver rad i medlem er ett medlemskap, så count(*) per gruppe er antall medlemmer.", "countStjerne"),
    "GROUP BY m.prosjekt;": T("Én gruppe per prosjekt.", "groupBy"),
    // Sensorveiledningen
    "WITH": T("WITH åpner en liste med navngitte delspørringer. Her er det bare én: store_prosjekter.", "with"),
    "store_prosjekter AS (": T("Delspørringen som finner de store prosjektene, med navnet store_prosjekter.", "with"),
    "SELECT p.pid, p.navn": T("Tar med nummer og navn for hvert stort prosjekt.", "select"),
    "FROM prosjekt AS p JOIN medlem AS m ON (p.pid = m.prosjekt)": T("Kobler hvert prosjekt med medlemmene sine, én rad per medlem. Her teller count(*) derfor medlemmer.", "innerJoin"),
    "FROM store_prosjekter AS p JOIN oppgave AS o ON (p.pid = o.prosjekt)": T("Bruker WITH-tabellen som en vanlig tabell, med aliaset p, og kobler den med oppgavene.", "innerJoin"),
    "GROUP BY pid, navn;": T("Én gruppe per stort prosjekt. Uten prefiks går det fordi pid og navn bare finnes i store_prosjekter her.", "groupBy")
  };
  var O25_WITH = med(O25, {
    ")": T("Lukker WITH-delen. Hovedspørringen starter på neste linje.", "lukk")
  });
  var O25_SENSOR = med(O25, {
    "GROUP BY p.pid, p.navn": T("Én gruppe per prosjekt, så count(*) i HAVING teller medlemmene.", "groupBy"),
    ")": T("Lukker WITH-delspørringen. Hovedspørringen starter på neste linje.", "lukk")
  });
  var O25_NAIV = med(O25, {
    "SELECT p.navn, count(*) AS rader,": T("Viser count(*) per prosjekt, så du ser hvor mange rader joinen ga. Det er ikke antall medlemmer.", "countStjerne"),
    "max(o.frist) - min(o.frist) AS lengde": T("Lengden blir riktig likevel: max og min endres ikke av at radene er doblet.", "maxMin"),
    "INNER JOIN medlem AS m ON (m.prosjekt = p.pid)": T("Gir én rad per medlem av prosjektet.", "innerJoin"),
    "INNER JOIN oppgave AS o ON (o.prosjekt = p.pid)": T("Hver medlemsrad kobles med hver oppgave i prosjektet. 2 medlemmer og 2 oppgaver gir 4 rader. Derfor teller count(*) feil.", "innerJoin"),
    "HAVING count(*) > 3": T("Tester count(*) etter at medlem og oppgave er joinet. Da teller den medlemmer ganger oppgaver, og feil prosjekter kan slippe gjennom.", "having")
  });
  // Prøv selv (Regn ut først): samme naive spørring, men uten svaret
  var P25 = {
    "SELECT p.navn, count(*) AS rader,": T("count(*) teller radene i hver gruppe etter begge joinene. Spørsmålet er hva hver av de radene står for.", "countStjerne"),
    "max(o.frist) - min(o.frist) AS lengde": T("Lengden i dager: siste frist minus første frist i gruppen.", "maxMin"),
    "FROM prosjekt AS p": T("Prosjektene, med aliaset p.", "from"),
    "INNER JOIN medlem AS m ON (m.prosjekt = p.pid)": T("Kobler hvert prosjekt med medlemmene sine: én rad per medlem.", "innerJoin"),
    "INNER JOIN oppgave AS o ON (o.prosjekt = p.pid)": T("Kobler i tillegg med oppgavene i prosjektet. Tenk på hva som skjer med hver medlemsrad når prosjektet har flere oppgaver.", "innerJoin"),
    "GROUP BY p.pid, p.navn": T("Én gruppe per prosjekt.", "groupBy"),
    "HAVING count(*) > 3;": T("Beholder grupper med flere enn 3 rader. Hva radene teller, avhenger av joinene over.", "having")
  };

  /* ================================================================ 2.6 VIEW prosjektstatus */
  var PROSENT = T("Andelen ferdige oppgaver i prosent. count(o.ferdig) teller de ferdige, count(*) alle. ::float gjør telleren til desimaltall, så delingen ikke blir heltallsdivisjon.", "float");
  var O26 = {
    "CREATE VIEW prosjektstatus AS": T("Lagrer spørringen under navnet prosjektstatus. Viewet regnes ut på nytt hver gang noen spør i det, så prosentene følger med når oppgaver blir ferdige.", "createView"),
    "SELECT p.navn,": T("Én rad per prosjekt, med navnet først. Prosenten står på linja under.", "select"),
    "100 * count(o.ferdig)::float / count(*) AS prosent_ferdig": PROSENT,
    "100 * count(o.ferdig)::float / count(*)": PROSENT,
    "count(*) AS t": T("Teller alle oppgavene i prosjektet, også de som ikke er ferdige. Det er nevneren T.", "countStjerne"),
    "count(o.ferdig) AS f,": T("Teller bare oppgaver der ferdig ikke er NULL, altså de ferdige. Det er telleren F.", "countKol"),
    "FROM prosjekt AS p": T("Prosjektene, med aliaset p. Navnet hentes herfra.", "from"),
    "INNER JOIN oppgave AS o ON (o.prosjekt = p.pid)": T("Kobler hvert prosjekt med oppgavene sine. Prosjekter uten oppgaver faller bort, og det er greit: der ville prosenten vært deling på 0.", "innerJoin"),
    "GROUP BY p.pid, p.navn": T("Én gruppe per prosjekt, så count teller oppgavene i hvert prosjekt.", "groupBy"),
    "ORDER BY prosent_ferdig DESC;": T("Sorterer fra høyest til lavest prosent, slik oppgaven ber om. Aliaset prosent_ferdig fra SELECT kan brukes her.", "orderBy"),
    // Heltall mot flyttall
    "SELECT o.prosjekt,": T("Én rad per prosjekt, med prosjektnummeret fra oppgave.", "select"),
    "count(o.ferdig) / count(*) AS heltall": T("Heltallsdivisjon: begge tallene er heltall, så desimalene kuttes. Et prosjekt med 1 av 2 ferdige får 0, ikke 0,5.", "heltall"),
    "count(o.ferdig)::float / count(*) AS flyttall": T("Samme brøk, men telleren gjøres om til desimaltall først, så 1 av 2 gir 0,5.", "float"),
    "FROM oppgave AS o": T("Oppgavene, med aliaset o.", "from"),
    "GROUP BY o.prosjekt": T("Én gruppe per prosjekt, så count teller oppgavene i hvert.", "groupBy"),
    // Fellen
    "100 * (count(o.ferdig) / count(*)) AS prosent_ferdig": T("Fellen: parentesen regnes først, og der er begge tallene heltall. F / T blir 0 for alle prosjekter som ikke er helt ferdige, og 100 * 0 = 0.", "heltall"),
    // Sensorveiledningen
    "WITH": T("WITH åpner en liste med navngitte delspørringer. Her er det bare én: antall.", "with"),
    "antall AS (": T("Delspørringen antall teller per prosjekt: f er ferdige oppgaver, t er alle.", "with"),
    "SELECT prosjekt, count(ferdig) AS f, count(*) AS t": T("For hvert prosjekt: count(ferdig) teller ferdige oppgaver (ferdig er ikke NULL), count(*) teller alle.", "countKol"),
    "FROM oppgave": T("Oppgavene, uten alias.", "from"),
    "GROUP BY prosjekt": T("Én gruppe per prosjekt.", "groupBy"),
    ")": T("Lukker WITH-delspørringen. Hovedspørringen starter på neste linje.", "lukk"),
    "100 * (f::float/t) AS prosent_ferdig": T("f gjøres om til desimaltall før delingen, så parentesen gir en brøk, og 100 * gir prosent. Uten ::float ville f / t blitt 0.", "float"),
    "FROM antall": T("Bruker WITH-tabellen antall som en vanlig tabell.", "with"),
    "JOIN prosjekt AS p ON (prosjekt = p.pid)": T("Henter prosjektnavnet. prosjekt er kolonnen fra antall, p.pid er nøkkelen i prosjekt.", "innerJoin")
  };
  // Prøv selv (Regn ut først): bare uttrykket, uten svaret
  var P26 = {
    "100 * (count(o.ferdig) / count(*))": T("Parentesen regnes først. Se på typene: count gir et heltall på begge sider av /.", "heltall")
  };

  /* ================================================================ 2.7 Timer per ansatt */
  var SUMLINJE = T("Navnet og summen av timene i timelista. En ansatt uten rader i arbeid får summen NULL, ikke 0. Oppgaven godtar begge.", "sum");
  var O27 = {
    "arbeid AS (": T("Timelista får navnet arbeid: én rad per arbeidsbit med (aid, timer). Hovedspørringen summerer den per ansatt.", "with"),
    "WITH arbeid AS (": T("Bygger en timeliste med navnet arbeid: én rad per arbeidsbit med (aid, timer). Hovedspørringen nederst summerer den per ansatt.", "with"),
    "SELECT o.ansvarlig AS aid, 7 AS timer": T("Én rad per oppgave: den ansvarlige og tallet 7. Kolonnen heter aid i begge delene, så UNION ALL kan sette dem sammen.", "konstant"),
    "FROM oppgave AS o": T("Alle oppgavene, én rad hver.", "from"),
    "WHERE o.ansvarlig IS NOT NULL": T("Tar bort oppgaver uten ansvarlig, så timelista bare har ekte ansatte. Ikke strengt nødvendig: NULL i aid ville uansett ikke matchet noen i LEFT JOIN-en nederst.", "isNotNull"),
    "UNION ALL": T("Setter de to listene etter hverandre og beholder like rader. Det trengs: to oppgaver for samme ansatt gir to like rader (aid, 7), og begge skal telle.", "unionAll"),
    "UNION": T("Fellen: UNION fjerner like rader. En ansatt med to oppgaver får (aid, 7) to ganger, men bare én blir igjen, så timene blir for lave.", "union"),
    "SELECT p.leder AS aid, 2 AS timer": T("Én rad per oppgave i et prosjekt man leder: lederen og tallet 2. Samme kolonner (aid, timer) som første del.", "konstant"),
    "FROM prosjekt AS p": T("Prosjektene. Lederen står her.", "from"),
    "INNER JOIN oppgave AS o ON (o.prosjekt = p.pid)": T("Én rad per oppgave i prosjektet, så lederen får 2 timer for hver av dem. Prosjekter uten oppgaver gir ingen timer.", "innerJoin"),
    ")": T("Lukker WITH-delen. Timelista arbeid er ferdig, og hovedspørringen starter på neste linje.", "lukk"),
    "SELECT * FROM arbeid;": T("Midlertidig linje i stegene: viser timelista slik den er nå. Den byttes ut med hovedspørringen senere.", "selectStjerne"),
    "SELECT a.navn, sum(ar.timer) AS timer": SUMLINJE,
    "SELECT a.aid, a.navn, sum(ar.timer) AS timer": SUMLINJE,
    "FROM ansatt AS a": T("Starter i ansatt, så alle ansatte kan komme med, også de uten timer. ansatt står til venstre i LEFT JOIN.", "from"),
    "LEFT JOIN arbeid AS ar ON (ar.aid = a.aid)": T("Kobler hver ansatt med radene sine i timelista. LEFT JOIN beholder ansatte uten rader (ar.timer blir NULL), så alle ansatte står i svaret.", "leftJoin", false),
    "INNER JOIN arbeid AS ar ON (ar.aid = a.aid)": T("Første forsøk med indre join: ansatte uten rader i timelista får ingen partner og forsvinner. Neste steg bytter til LEFT JOIN.", "innerJoin"),
    "GROUP BY a.aid, a.navn": T("Én gruppe per ansatt, så sum regnes per person. aid er med fordi to ansatte kan hete det samme og ellers ville blitt slått sammen.", "groupBy"),
    // To LEFT JOIN-er i samme FROM
    "SELECT a.navn, 7 * count(o1.oid) + 2 * count(o2.oid) AS timer": T("Prøver å telle egne oppgaver (o1) og ledede oppgaver (o2) i samme spørring. count(kol) hopper over NULL fra LEFT JOIN, men radene er alt ganget opp, så tallene blir for høye.", "countKol", false),
    "LEFT JOIN oppgave AS o1 ON (o1.ansvarlig = a.aid)": T("Én rad per oppgave den ansatte er ansvarlig for, eller én rad med NULL.", "leftJoin", false),
    "LEFT JOIN prosjekt AS p ON (p.leder = a.aid)": T("Hver rad over kobles med hvert prosjekt den ansatte leder. Her begynner gangingen.", "leftJoin", false),
    "LEFT JOIN oppgave AS o2 ON (o2.prosjekt = p.pid)": T("Og så med hver oppgave i de prosjektene. 2 egne oppgaver og 3 ledede gir 2 · 3 = 6 rader, så begge count-ene blir for store.", "leftJoin", false),
    // To skalare delspørringer
    "SELECT a.navn,": T("For hver ansatt: navnet, og timene regnet ut av de to delspørringene under.", "select"),
    "7 * (SELECT count(*)": T("Første delspørring teller oppgavene den ansatte er ansvarlig for. Ganget med 7 blir det timer. count(*) gir 0, ikke NULL, når ingen rader passer.", "skalar"),
    "WHERE o.ansvarlig = a.aid)": T("Korrelert: a.aid er den ansatte i den ytre raden. ) lukker den første delspørringen.", "korrelert"),
    "+ 2 * (SELECT count(*)": T("Andre delspørring teller oppgaver i prosjekter den ansatte leder, ganget med 2. Summen av de to er timene.", "skalar"),
    "WHERE p.leder = a.aid) AS timer": T("Bare prosjekter den ansatte i den ytre raden leder. ) lukker delspørringen, og AS timer navngir hele summen.", "korrelert"),
    "FROM ansatt AS a;": T("Den ytre spørringen: én rad per ansatt. Her er det ingen join, så alle ansatte kommer med, også de uten timer (de får 0).", "from"),
    // Sensorveiledningen
    "WITH": T("WITH åpner en liste med navngitte delspørringer. Her er det bare én: timer.", "with"),
    "timer AS (": T("Timelista heter timer her. Kolonnene er ansatt og ant_timer.", "with"),
    "SELECT ansvarlig AS ansatt, 7 AS ant_timer": T("7 timer per oppgave for den ansvarlige. Oppgaver uten ansvarlig gir rader med NULL, men de matcher ingen ansatt senere.", "konstant"),
    "FROM oppgave": T("Alle oppgavene.", "from"),
    "SELECT p.leder AS ansatt, 2 AS ant_timer": T("2 timer per oppgave i prosjekter man leder. Samme kolonner som første del.", "konstant"),
    "FROM prosjekt AS p JOIN oppgave AS o ON (p.pid = o.prosjekt)": T("Én rad per oppgave i hvert prosjekt, så lederen får 2 timer for hver.", "innerJoin"),
    "SELECT a.navn, sum(t.ant_timer) AS timer_totalt": T("Navnet og summen av timene. Ansatte uten rader i timer får NULL, som oppgaven godtar.", "sum"),
    "LEFT JOIN timer AS t ON (a.aid = t.ansatt)": T("Kobler hver ansatt med radene sine i timelista. LEFT JOIN beholder ansatte uten timer.", "leftJoin", false)
  };
  var O27_DEL = med(O27, {
    "FROM oppgave AS o": T("Den første delspørringen leter i oppgave.", "from"),
    "FROM prosjekt AS p": T("Den andre delspørringen starter i prosjekt for å finne prosjektene den ansatte leder.", "from"),
    "INNER JOIN oppgave AS o ON (o.prosjekt = p.pid)": T("Én rad per oppgave i hvert av prosjektene.", "innerJoin")
  });

  H.sqlLinjeTips = [
    // Øvinger først (røper ikke svaret)
    { id: "2-1-prov", panel: "o2-1", sted: ".h25-prov", kjenne: /ansatt AS a, prosjekt AS p/, linjer: P21 },
    { id: "2-5-prov", panel: "o2-5", sted: ".h25-prov", kjenne: /count\(\*\) AS rader/, linjer: P25 },
    { id: "2-6-prov", panel: "o2-6", sted: ".h25-prov", linjer: P26 },
    // Skjemaet står i alle SQL-fanene
    { id: "skjema", kjenne: /CREATE TABLE ansatt \(/, linjer: SKJEMA },
    // 2.1
    { id: "2-1-like", panel: "o2-1", kjenne: /LIKE '%[iI]%'/, linjer: Q1 },
    { id: "2-1-natural-oppgave", panel: "o2-1", kjenne: /NATURAL JOIN oppgave/, linjer: Q2b },
    { id: "2-1-natural", panel: "o2-1", kjenne: /NATURAL JOIN prosjekt/, linjer: Q2 },
    { id: "2-1-ulik", panel: "o2-1", kjenne: /navn != navn/, linjer: Q3 },
    { id: "2-1-offset", panel: "o2-1", kjenne: /OFFSET/, linjer: Q4 },
    { id: "2-1-notexists", panel: "o2-1", kjenne: /NOT EXISTS/, linjer: Q5 },
    { id: "2-1-exists", panel: "o2-1", kjenne: /WHERE EXISTS/, linjer: Q5b },
    { id: "2-1-kryss", panel: "o2-1", kjenne: /ansatt AS a, prosjekt AS p/, linjer: P21 },
    // 2.2–2.7
    { id: "2-2", panel: "o2-2", linjer: O22 },
    { id: "2-3", panel: "o2-3", linjer: O23 },
    { id: "2-4", panel: "o2-4", linjer: O24 },
    { id: "2-5-naiv", panel: "o2-5", kjenne: /count\(\*\) AS rader/, linjer: O25_NAIV },
    { id: "2-5-with", panel: "o2-5", kjenne: /WITH store AS/, linjer: O25_WITH },
    { id: "2-5-sensor", panel: "o2-5", kjenne: /store_prosjekter/, linjer: O25_SENSOR },
    { id: "2-5", panel: "o2-5", linjer: O25 },
    { id: "2-6", panel: "o2-6", linjer: O26 },
    { id: "2-7-del", panel: "o2-7", kjenne: /\* \(SELECT count/, linjer: O27_DEL },
    { id: "2-7", panel: "o2-7", linjer: O27 }
  ];
})();
