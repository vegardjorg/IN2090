/* ============================================================
   IN2090 guide · fig/09-sikkerhet.js
   Illustrasjoner til 09-sikkerhet.html. Tegnes der teksten har <div data-fig="id"></div> (core.js IN.tegnFigurer).
   Klassisk script, lastes etter core.js og viz-relation.js.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  IN.fig = IN.fig || {};

  var K_BOK = [{ navn: "bid", pk: true }, "tittel", "forfatter"];
  var BOK = [[1, "Sult", "Knut Hamsun"], [2, "Kristin Lavransdatter", "Sigrid Undset"], [3, "Naiv. Super.", "Erlend Loe"], [4, "Rock'n'roll-boka", "Ola Nordmann"]];

  /* GRANT: rettighetene etter de seks linjene */
  IN.fig["sik-rettigheter"] = {
    tittel: "Rettighetene til rollene laaner og bibliotekar etter alle seks linjene",
    tabeller: [
      { navn: "rettigheter etter linje 6", kolonner: ["rolle", "brukere", "på bok", "på utlaan"],
        rader: [["laaner", "per", "SELECT", "ingen"], ["bibliotekar", "kari", "UPDATE (tittel)", "SELECT, INSERT"]] }
    ],
    merknad: "Hver rolle har bare det som er gitt med GRANT. Rollen bibliotekar kan rette titler, men ikke lese bok, og UPDATE på utlaan ble tatt bort i linje 6."
  };

  /* Tilgang gjennom et view */
  IN.fig["sik-view-tilgang"] = {
    tittel: "Tabellen utlaan og viewet utlaan_per_bok: lånerne får lese opptellingen, ikke radene",
    tabeller: [
      { navn: "utlaan (laaner: ingen tilgang)", kolonner: ["bid", "laaner"],
        rader: [[1, "per"], [3, "ada"], [1, "ada"], [2, "per"], [1, "bo"]],
        marks: { rader: { 0: "grp1", 1: "grp3", 2: "grp1", 3: "grp2", 4: "grp1" } } },
      { navn: "utlaan_per_bok (laaner: SELECT)", kolonner: ["bid", "antall"],
        rader: [[1, 3], [2, 1], [3, 1]], marks: { rader: { 0: "grp1", 1: "grp2", 2: "grp3" } } }
    ],
    merknad: "Viewet viser bare hvor mange lån hver bok har (samme farge = samme bok). Hvem som har lånt, står bare i utlaan, og der har lånerne ingen rettigheter."
  };

  /* REVOKE tar bare bort det som står i kommandoen */
  IN.fig["sik-revoke-insert"] = {
    tittel: "bibliotekar sine rettigheter på utlaan før og etter REVOKE INSERT",
    tabeller: [
      { navn: "bibliotekar på utlaan", kolonner: ["rettighet"], rader: [["SELECT"], ["INSERT"], ["UPDATE"]],
        marks: { rader: { 1: "drop" } }, caption: "REVOKE INSERT ON utlaan FROM bibliotekar;" }
    ],
    merknad: "Bare INSERT forsvinner. SELECT og UPDATE står igjen, og kari har dem gjennom rollen."
  };

  /* Injection: ' OR TRUE-- gir alle radene */
  IN.fig["sik-inj-or-true"] = {
    tittel: "Spørringen med inndataene ' OR TRUE-- treffer alle radene i bok",
    sql: "SELECT * FROM bok WHERE tittel = '' OR TRUE--';",
    tabeller: [{ navn: "bok", kolonner: K_BOK, rader: BOK, marks: { rader: { 0: "hit", 1: "hit", 2: "hit", 3: "hit" } } }],
    merknad: "Tittelen <span class=\"mono\">''</span> passer ingen rad, men <span class=\"mono\">OR TRUE</span> er sant for alle. Alle fire radene kommer ut."
  };

  /* Injection: UNION henter rader fra en annen tabell */
  IN.fig["sik-inj-union"] = {
    tittel: "UNION-angrep: radene fra bruker kommer ut under kolonnenavnene fra bok",
    sql: "SELECT tittel, forfatter FROM bok WHERE tittel = '' AND FALSE\nUNION SELECT brukernavn, passord FROM bruker--';",
    tabeller: [
      { navn: "bruker", kolonner: [{ navn: "brukernavn", pk: true }, "passord"], rader: [["ada", "hemmelig1"], ["bibliotekar", "bok123"], ["per", "sommer2026"]] },
      { navn: "svaret programmet får", kolonner: ["tittel", "forfatter"], rader: [["ada", "hemmelig1"], ["bibliotekar", "bok123"], ["per", "sommer2026"]],
        marks: { rader: { 0: "hit", 1: "hit", 2: "hit" } } }
    ],
    merknad: "<span class=\"mono\">AND FALSE</span> gjør at bok ikke bidrar med noen rader. Alt i svaret kommer fra bruker, men programmet viser det som titler og forfattere."
  };

  /* Parameter: apostrof i verdien er bare et tegn */
  IN.fig["sik-param-rock"] = {
    tittel: "Parametrisert søk etter Rock'n'roll-boka finner riktig rad",
    sql: "SELECT tittel, forfatter FROM bok WHERE tittel = %s;\n-- parameter 1: Rock'n'roll-boka",
    tabeller: [{ navn: "bok", kolonner: K_BOK, rader: BOK, marks: { rader: { 3: "hit" } } }],
    merknad: "Verdien sendes for seg. Apostrofene er bare tegn i teksten, så databasen finner boka med akkurat denne tittelen."
  };
})();
