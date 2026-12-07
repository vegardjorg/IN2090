/* ============================================================
   helhet.js: boksen «Hvor siden passer inn, og hva du må forstå» øverst på blokksidene 0–10.
   Legges inn i .pagehead-info ut fra <body data-page="…">. Åpen første gang, og husker
   deretter om brukeren lot den stå åpen eller lukket (in2090:helhet:<side>).
   Innholdet bygger på plan/gjennomgang/sammenheng-2026-12-07.md (begrepskart og læringssti).
   Ingen h4 her, så boksen trenger ikke eksamensmerke (se CLAUDE.md).
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  function a(href, tekst) { return '<a href="' + href + '">' + tekst + "</a>"; }
  function m(s) { return '<span class="mono">' + s + "</span>"; }

  /* plass: hvor siden passer inn · forsta: [overskrift, forklaring] · spor: hvilket spor siden hører til */
  var H = {
    begreper: {
      plass: "Blokk 0 er ordboka for resten av guiden. Du trenger ordene her i realiseringen (blokk 2), der hver tabell får KN, PN og FN, i SQL (blokk 4–5), der nøklene blir skranker, og i FD-delen (blokk 6–7), der nøklene regnes ut. Kom tilbake hit når et av ordene glipper.",
      forsta: [
        ["Relasjon = tabell med en mengde rader.", "Ingen like rader og ingen fast rekkefølge. Ordet «relasjon» betyr noe annet i ER-modellen (blokk 1), der det er romben."],
        ["SQL bruker multimengder.", "En SQL-tabell kan ha like rader, og derfor finnes DISTINCT (" + a("04-sql.html#fane=distinct", "blokk 4") + ")."],
        ["Nøkler er regler for alle lovlige tilstander,", "ikke en beskrivelse av dataene du ser nå. Data kan motbevise en nøkkel, men aldri bevise den."],
        ["SN, KN, PN og FN.", "En supernøkkel skiller alle rader, en kandidatnøkkel er en minimal supernøkkel, primærnøkkelen er den KN-en du velger, og en fremmednøkkel peker på en nøkkel i en annen tabell."],
        ["Nøkkelattributt = med i minst én KN.", "Begrepet trengs igjen i " + a("06-fd.html#fane=nokler", "blokk 6") + " og " + a("07-normalisering.html#fane=normalformer", "blokk 7") + "."]
      ]
    },
    er: {
      plass: "ER er oppgave 1 hvert år og starten på kjeden. Diagrammet du tegner her, blir til tabeller i " + a("02-realisering.html", "blokk 2") + ", og nøklene og tallene dine avgjør hvordan. Du trenger ingen andre blokker først.",
      forsta: [
        ["Kardinalitet leses over romben.", "Tallet ved en entitet sier hvor mange av den entiteten den andre siden høyst kan være knyttet til. Det er den vanligste lesefeilen."],
        ["Kardinalitet og deltakelse er to forskjellige spørsmål.", "Tallet (1 eller N) sier «høyst», dobbel strek sier «minst én» (total deltakelse)."],
        ["Nøkkelattributter er understreket.", "De blir kandidatnøkler i realiseringen, og ordene KN og PN står i " + a("00-begreper.html#fane=nokler", "blokk 0") + "."],
        ["Svak entitet.", "Den har en svak nøkkel som bare er unik sammen med nøkkelen til den identifiserende entiteten."],
        ["Ternær er ikke det samme som tre binære.", "Det er kombinasjonen av alle tre som lagres."],
        ["«Relasjon» i ER er romben,", "ikke tabellen fra " + a("00-begreper.html#fane=relasjon", "blokk 0") + ". I realiseringen blir begge deler tabeller, og da glir ordene sammen."]
      ]
    },
    realisering: {
      plass: "Bygger på ER-diagrammet fra " + a("01-er.html", "blokk 1") + " og nøkkelordene fra " + a("00-begreper.html#fane=nokler", "blokk 0") + ". Resultatet er et relasjonsskjema. Det er det du lager med CREATE TABLE i " + a("04-sql.html#fane=skranker", "blokk 4") + ", og det du vurderer med FD-er og normalformer i " + a("06-fd.html", "blokk 6") + "–" + a("07-normalisering.html", "7") + ".",
      forsta: [
        ["KN, PN og FN.", "Hver tabell skal ha kandidatnøkler, én primærnøkkel og fremmednøkler der den peker ut (" + a("00-begreper.html#fane=nokler", "blokk 0") + ")."],
        ["Kardinalitet og deltakelse avgjør hvor FN-en havner.", "Ved 1:N havner FN-en på N-siden. Ved 1:1 velger du helst siden med total deltakelse, så FN-en aldri blir NULL (" + a("01-er.html#fane=relasjoner", "blokk 1") + ")."],
        ["Målet er færrest mulig tabeller og NULL-er,", "uten at noe av informasjonen i diagrammet går tapt."],
        ["En FN i en 1:1-relasjon er unik.", "Står den på en side med total deltakelse, er den heller aldri NULL, og da er den også en kandidatnøkkel."],
        ["Skjemaet håndhever ikke alt diagrammet sier.", "Krav som «minst én» kan ikke alltid uttrykkes med nøkler, og det skal du nevne i svaret."],
        ["Realiseringen garanterer bare 1NF.", "Derfor trengs FD-analysen i " + a("07-normalisering.html", "blokk 7") + "."]
      ]
    },
    relasjonsalgebra: {
      plass: "RA er språket under SQL, og bygger på relasjonsbegrepet i " + a("00-begreper.html#fane=relasjon", "blokk 0") + ". Det brukes videre i blokk 4–5 (join, DISTINCT, mengdeoperatorer og «for alle»), i " + a("07-normalisering.html#fane=tapsfri", "blokk 7") + " (tapsfri dekomposisjon er π og ⋈) og i " + a("10-indekser.html#fane=nar", "blokk 10") + " (spørretrær). Fanen SQL ↔ RA bruker SQL: les den gjerne etter " + a("04-sql.html#fane=anatomi", "blokk 4, Anatomi") + ".",
      forsta: [
        ["Hver operator tar relasjoner og gir en ny relasjon.", "Derfor kan operatorene settes inn i hverandre, og et uttrykk kan tegnes som et tre."],
        ["Relasjoner er mengder.", "π kan derfor gi færre rader enn den fikk inn, fordi like rader slås sammen (" + a("00-begreper.html#fane=relasjon", "blokk 0") + ")."],
        ["σ ser på én rad om gangen.", "«Både og» på tvers av rader krever snitt eller join."],
        ["Naturlig join kobler på alle attributter med likt navn.", "Sjekk hvilke navn de to relasjonene deler, før du bruker den."],
        ["SQL-grunnformen.", m("SELECT … FROM … WHERE") + " svarer til π, × og σ. Fanen SQL ↔ RA forutsetter at du har sett den i " + a("04-sql.html#fane=anatomi", "blokk 4") + "."]
      ]
    },
    sql: {
      plass: "Bygger på relasjonsmodellen i " + a("00-begreper.html", "blokk 0") + ", skjemaet fra realiseringen i " + a("02-realisering.html#fane=hele", "blokk 2") + " og operatorene i " + a("03-relasjonsalgebra.html#fane=join", "blokk 3") + ": FROM er kryssproduktet, WHERE er σ og SELECT er π. Alt i " + a("05-sql-videre.html", "blokk 5") + ", " + a("08-sql-programmering.html", "blokk 8") + " og " + a("sql-skolen.html", "SQL-skolen") + " bygger på denne blokka.",
      forsta: [
        ["Logisk rekkefølge.", "Spørringen utføres FROM → WHERE → SELECT → ORDER BY, selv om den skrives med SELECT først. Det forklarer navnereglene."],
        ["Kryssprodukt pluss betingelse er en join.", "Det er det samme som θ-join i " + a("03-relasjonsalgebra.html#fane=join", "blokk 3") + "."],
        ["Multimengder.", "SQL beholder like rader, og DISTINCT fjerner dem (" + a("00-begreper.html#fane=relasjon", "blokk 0") + ")."],
        ["NULL betyr ukjent.", m("= NULL") + " er aldri sant, så bruk IS NULL. Den fulle forklaringen står i " + a("05-sql-videre.html#fane=null", "blokk 5") + "."],
        ["Nøklene blir skranker.", "PN blir PRIMARY KEY, en annen KN blir UNIQUE NOT NULL, og en FN blir REFERENCES (skjemaet kommer fra " + a("02-realisering.html#fane=hele", "blokk 2") + ")."],
        ["Eksemplene bruker biblioteksdatabasen.", "Fest skjemaet, så har du radene for hånden."]
      ]
    },
    "sql-videre": {
      plass: "Bygger direkte på " + a("04-sql.html", "blokk 4") + " (logisk rekkefølge, join og NULL i WHERE) og på mengdeoperatorene i " + a("03-relasjonsalgebra.html#fane=mengde", "blokk 3") + ". Dette er den største poengkilden på eksamen. VIEW-oppgavene i " + a("08-sql-programmering.html#fane=views", "blokk 8") + " og oppgavene i " + a("sql-skolen.html", "SQL-skolen") + " er i praksis spørringer herfra.",
      forsta: [
        ["WHERE filtrerer rader før grupperingen, HAVING filtrerer grupper etter.", "Det følger av den logiske rekkefølgen fra " + a("04-sql.html#fane=anatomi", "blokk 4") + "."],
        ["Aggregater hopper over NULL.", "Unntaket er " + m("count(*)") + ", som teller rader."],
        ["En delspørring gir en tabell.", "Den kan stå der det trengs en tabell, en liste eller én verdi."],
        ["Ytre join beholder rader uten partner", "og fyller inn NULL. Derfor kan du telle 0."],
        ["SQL har ikke «for alle».", "Skriv det som «det finnes ikke et moteksempel» med NOT EXISTS, samme idé som differansen i " + a("03-relasjonsalgebra.html#fane=mengde", "blokk 3") + "."],
        ["UNION fjerner duplikater, UNION ALL beholder dem.", "Det er forskjellen på mengder og multimengder igjen."]
      ]
    },
    fd: {
      plass: "Bygger på nøkkelbegrepene i " + a("00-begreper.html#fane=nokler", "blokk 0") + ", men nå med en test du kan regne på. Alt her (tillukning, alle KN og nøkkelattributtene) er råvaren til normalformene og BCNF-dekomposisjonen i " + a("07-normalisering.html", "blokk 7") + ". Hvorfor dette er viktig, altså redundans og anomalier, står i starten av " + a("07-normalisering.html#fane=normalformer", "blokk 7") + ". Blokk 6 og 7 bygger på blokk 0 og 2, ikke på SQL.",
      forsta: [
        ["En FD er en regel for alle lovlige tilstander.", "Data kan bare motbevise den, aldri bevise den (" + a("00-begreper.html#fane=nokler", "blokk 0") + ")."],
        [m("AB → C") + " betyr {A, B} → C,", "altså A og B sammen, ikke «A eller B»."],
        ["X⁺ er alt X bestemmer.", "Tillukningen regnes ut med en fast løkke til ingenting nytt kommer til."],
        ["X er en supernøkkel hvis og bare hvis X⁺ er hele R.", "Det er testen for nøklene fra blokk 0."],
        ["Nøkkelattributt = med i minst én KN.", "Du må finne alle kandidatnøklene for å vite hvilke attributter det er."]
      ]
    },
    normalisering: {
      plass: "Siste steg i designsporet: " + a("02-realisering.html", "realiseringen") + " gir et skjema, og her sjekker du om det har redundans, med FD-ene og nøklene fra " + a("06-fd.html", "blokk 6") + ". Dekomponeringen bruker π og naturlig join fra " + a("03-relasjonsalgebra.html#fane=join", "blokk 3") + ".",
      forsta: [
        ["Alle KN og nøkkelattributter må være funnet først.", "Det gjør du med metoden i " + a("06-fd.html#fane=finn-kn", "blokk 6") + "."],
        ["Splitt høyresidene", "før du vurderer FD-ene, så hver FD har ett attributt til høyre."],
        ["Normalformene per FD X → A.", "BCNF: X er en supernøkkel. 3NF: X er en supernøkkel, eller A er et nøkkelattributt. 2NF: hvis A ikke er et nøkkelattributt, er X ikke en ekte delmengde av en KN."],
        ["Hele relasjonen er på den laveste normalformen", "blant FD-ene."],
        ["Dekomponering er π på delene,", "og naturlig join av delene skal gi R tilbake (" + a("03-relasjonsalgebra.html#fane=join", "blokk 3") + ")."],
        ["Et skjema fra ER er ofte på BCNF, men bare 1NF er garantert.", "Se " + a("02-realisering.html#fane=hele", "blokk 2") + "."]
      ]
    },
    "sql-programmering": {
      plass: "Bygger på spørringene fra " + a("04-sql.html", "blokk 4") + "–" + a("05-sql-videre.html", "5") + ". Et view gir en slik spørring et navn, en transaksjon samler kommandoer til én enhet, og programmering sender dem fra kode. Parametrene her er hele løsningen på SQL-injection i " + a("09-sikkerhet.html#fane=injection", "blokk 9") + ".",
      forsta: [
        ["Et view er en lagret spørring.", "Selve SQL-en lærer du i " + a("05-sql-videre.html", "blokk 5") + "."],
        ["En transaksjon er alt eller ingenting.", "Feiler én kommando, for eksempel fordi en skranke fra " + a("04-sql.html#fane=skranker", "blokk 4") + " brytes, rulles alt tilbake."],
        ["Programmet sender SQL som tekst.", "Verdier fra brukeren skal sendes som parametre, ikke limes inn i teksten."],
        ["Python lagrer ikke før " + m("commit()") + ",", "mens Java har autocommit på som standard."],
        ["Utledbare attributter fra ER", "kan regnes ut i et view i stedet for å lagres."]
      ]
    },
    sikkerhet: {
      plass: "Kort blokk som bygger på programmeringen i " + a("08-sql-programmering.html#fane=program", "blokk 8") + ". Det eneste som har vært spurt om, er at løsningen ikke er sårbar for SQL-injection, og det løser du med parametrene du allerede kan.",
      forsta: [
        ["En parametrisert spørring sender verdien for seg,", "så den aldri leses som SQL (" + a("08-sql-programmering.html#fane=program", "blokk 8") + ")."],
        ["Injection krever at brukerinput limes inn i SQL-teksten.", "Uten liming, ingen injection."],
        ["Et view kan gi tilgang til en oppsummering", "uten å gi tilgang til radene under (" + a("08-sql-programmering.html#fane=views", "blokk 8, Views") + ")."],
        ["«Integritet» betyr her at uvedkommende ikke kan endre data.", "Det er beslektet med, men ikke det samme som, integritetsskrankene i " + a("04-sql.html#fane=skranker", "blokk 4") + "."]
      ]
    },
    indekser: {
      plass: "Aldri spurt om på eksamen. Bygger på WHERE og join fra " + a("04-sql.html", "blokk 4") + " og uttrykkstrærne fra " + a("03-relasjonsalgebra.html#fane=tre", "blokk 3") + ", og viser hvordan databasen kan svare raskt uten at du endrer spørringen.",
      forsta: [
        ["En indeks endrer aldri svaret,", "bare hvor lang tid det tar."],
        ["Den hjelper på WHERE og join på kolonnen den er laget for", "(" + a("04-sql.html#fane=join", "blokk 4") + ")."],
        ["PRIMARY KEY gir indeks automatisk.", "En fremmednøkkel (REFERENCES) gjør det ikke i PostgreSQL (" + a("04-sql.html#fane=skranker", "blokk 4, skranker") + ")."],
        ["Databasen velger mellom likeverdige uttrykkstrær", "ut fra hva den tror blir billigst (" + a("03-relasjonsalgebra.html#fane=tre", "blokk 3") + ")."]
      ]
    }
  };
  IN.helhet = H;

  function bygg() {
    var side = document.body && document.body.getAttribute("data-page"), h = H[side];
    var host = document.querySelector(".pagehead-info");
    if (!h || !host || host.querySelector(".helhet")) return;
    var KEY = "in2090:helhet:" + side;
    var d = document.createElement("details");
    d.className = "card helhet";
    var lukket = false;
    try { lukket = (IN.store ? IN.store.get(KEY, "1") : localStorage.getItem(KEY)) === "0"; } catch (e) { /* lagring av */ }
    d.open = !lukket;
    var html = "<summary>Hvor siden passer inn, og hva du må forstå</summary>" +
      "<p><b>Hvor siden passer inn.</b> " + h.plass + "</p>" +
      "<p><b>Dette må du forstå.</b> Er ett av punktene uklart, les det som lenkes til først.</p><ol class=\"helhet-liste\">";
    h.forsta.forEach(function (f) { html += "<li><b>" + f[0] + "</b> " + f[1] + "</li>"; });
    html += "</ol><p class=\"small muted\">Hele læringsstien står på " + a("index.html#laeringssti", "forsiden") + ".</p>";
    d.innerHTML = html;
    d.addEventListener("toggle", function () {
      try { if (IN.store) IN.store.set(KEY, d.open ? "1" : "0"); else localStorage.setItem(KEY, d.open ? "1" : "0"); } catch (e) { /* lagring av */ }
    });
    host.appendChild(d);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bygg); else bygg();
})();
