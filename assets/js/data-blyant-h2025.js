/* ============================================================
   IN2090 · data-blyant-h2025.js
   Data til blyantarket (assets/js/blyantark.js) for H2025 oppgave 1.1 (båthavna): IN.BLYANT.h2025er.
   Oppgaveteksten hentes ordrett fra eksamensbanken (IN_EXAM_BANK.H2025, eksamensbank/h2025.js), med kilde.
   Rekkefølgen og avgjørelsene følger den 17 steg lange ER-gjennomgangen i data-h2025-er.js (ER_STEG) med de samme
   antakelsene. To lesesteg og ett plansteg står først og et sjekksteg sist, så arksteg k + 3 svarer til ER-steg k (feltet erSteg).
   Plansteget («Planlegg arket») skriver ting og koblinger nederst på arket med en liten skisse, og fra da av står hele
   skjelettet (data.skisse) blekt i figuren, så du ser plassen som er satt av fylles opp.
   Figurene bygges fra vårt ferdige svar IN.PERFEKT["H2025-1.1"].svar[0].er med samme utsnitt (erDel) som i
   data-h2025-er.js, så arket, gjennomgangen og fasiten aldri spriker.
   Hver ref er en eksakt delstreng av oppgaveteksten (inni/nr skiller like ord). Sjekk: plan/verktoy/sjekk-blyant.js.
   Klassisk script, lastes etter eksamensbank/h2025.js og blyantark.js.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  IN.BLYANT = IN.BLYANT || {};

  function bankTekst() {
    var b = (window.IN_EXAM_BANK || {}).H2025, o = null;
    if (b) (b.oppgaver || []).forEach(function (x) { if (x.key === "H2025-1.1") o = x; });
    return o ? o.oppgave : "";
  }

  /* ---- figurutsnitt, samme som erDel i data-h2025-er.js ---- */
  function fullEr() {
    var p = IN.PERFEKT && IN.PERFEKT["H2025-1.1"];
    return (p && p.svar && p.svar[0] && p.svar[0].er) || { entiteter: [], relasjoner: [] };
  }
  /* spec.e = { ENTITETID: "*" | [attributtnavn …] }, spec.r = { RELID: "bare" | "full" } */
  function erDel(spec) {
    var f = fullEr();
    var ent = f.entiteter.filter(function (e) { return spec.e[e.id]; }).map(function (e) {
      var keep = spec.e[e.id];
      return { id: e.id, navn: e.navn, svak: e.svak, pos: e.pos,
        attr: keep === "*" ? e.attr : e.attr.filter(function (a) { return keep.indexOf(a.navn) >= 0; }) };
    });
    var rel = f.relasjoner.filter(function (r) { return spec.r && spec.r[r.id]; }).map(function (r) {
      var m = spec.r[r.id];
      return { id: r.id, navn: r.navn, identifiserende: r.identifiserende, pos: r.pos, attr: r.attr,
        ledd: r.ledd.map(function (l) { return { entitet: l.entitet, kard: m === "bare" ? undefined : l.kard, total: m === "full" ? l.total : false }; }) };
    });
    /* Oppgavetipsene (viz-er.js, fig.tips) følger med, som i data-h2025-er.js: tips til en strek tas bare med når tallene er tegnet */
    var tips = null;
    if (f.tips) {
      tips = {};
      Object.keys(f.tips).forEach(function (k) {
        var del = k.split("|");
        if (del.length > 1) {
          var r = f.relasjoner.filter(function (x) { return x.navn === del[0] || x.id === del[0]; })[0];
          if (!r || !spec.r || spec.r[r.id] !== "full") return;
        }
        tips[k] = f.tips[k];
      });
    }
    return { entiteter: ent, relasjoner: rel, tips: tips };
  }
  var ALLE_E = { KUNDE: "*", BATTYPE: "*", BAT: "*", BAS: "*", ARBEIDSORDRE: "*", FAKTURA: "*" };
  function rel(a, b, c, d, e, g) {
    var o = { TYPE: a, ANSVARLIG: b, LIGGER_I: c, VEDLIKEHOLD: d, FOR: e, SENDT_TIL: g }, x = {};
    for (var k in o) if (o[k]) x[k] = o[k];
    return x;
  }

  /* ---- merkene ---- */
  function E(ref, o) { return M("entitet", ref, o); }
  function A(ref, o) { return M("attributt", ref, o); }
  function N(ref, o) { return M("nokkel", ref, o); }
  function R(ref, o) { return M("relasjon", ref, o); }
  function K(ref, notat, o) { o = o || {}; o.notat = notat; return M("kard", ref, o); }
  function H(ref, notat, o) { o = o || {}; o.notat = notat; return M("huske", ref, o); }
  function X(ref, o) { return M("kryss", ref, o); }
  function NT(ref, notat, o) { o = o || {}; o.notat = notat; return M("notat", ref, o); }
  function M(type, ref, o) {
    var m = { type: type, ref: ref };
    if (typeof o === "string") m.notat = o;
    else if (o) for (var k in o) m[k] = o[k];
    return m;
  }

  /* Setningene i teksten (eksakte), brukt til avkrysning */
  var S = {
    oppdrag: "Lag et ER-diagram basert på beskrivelsen i oppgaveteksten under.",
    huske: "Sørg for å inkludere: entitetstyper, attributter, nøkler, relasjonstyper, kardinaliteter, flerverdiattributter og eventuelle sammensatte attributter.",
    huske2: "For hver relasjonstype, husk å oppgi kardinalitet og marker om hver side har total eller partiell deltakelse.",
    intro1: "Du skal modellere informasjon som et fritidsbåt-firma skal bruke som grunnlag for å designe en database-løsning.",
    intro2: "Databasen skal inneholde informasjon om kunder, kundenes båter, og fakturaer som sendes etter at vedlikeholdsarbeid er utført.",
    intro3: "Lag ER-diagram ut fra følgende beskrivelse.",
    k1: "En kunde identifiseres med kundenummer.",
    k2: "Kunden har et navn.",
    k3: "I tillegg har kunden en postadresse og en fakturaadresse.",
    k4: "Begge disse adressene er satt sammen av gatenavn, gatenummer, og postnummer.",
    k5: "Kunden skal ha et unikt telefonnummer som kunden kan nås på.",
    k6: "I tillegg kan kunden ha registrert en eller flere andre telefonnummer som kunden kan ringe inn fra for å åpne porten til en havn utenfor åpningstid.",
    k7: "Merk at de ekstra telefonnumrene er knyttet til kunden, ikke til båten.",
    t1: "Firma har et register over båttyper.",
    t2: "En båttype er identifisert ved et kortnavn, og inneholder dessuten data om modell og typebetegnelse.",
    t3: "For eksempel kan BE6 være kortnavn for modellen BRIG EAGLE 6 med typebetegnelse RIB.",
    b1: "En kunde uten en båt kan være registrert i systemet.",
    b2: "Men dersom en båt er registrert, må den ha en unik kunde som står som ansvarlig for båten.",
    b3: "Den må også være registrert med én (og bare én) båttype.",
    b4: "Flere båter kan ha samme båttype.",
    b5: "En båt identifiseres med båttype og eksemplar, der eksemplar skiller ulike forekomster av samme båttype.",
    b6: "For eksempel, hvis det er registrert to ulike båter av modell BRIG EAGLE 6, vil disse kunne identifiseres som BE6-1 og BE6-2.",
    b7: "Hvis båten ligger i firmaets havn, skal det registreres hvilken bås båten ligger i.",
    b8: "Båsen identifiseres med et nummer og har tilknyttet informasjon om bredde og dybde.",
    b9: "En bås kan være tom eller ha én båt, men ikke flere båter på samme tid.",
    r1: "Båttypene hentes ned fra et eksternt register, så det vil alltid være mange flere båttyper i databasen enn båter.",
    a1: "Når firmaet avtaler å gjøre vedlikehold på en båt, opprettes en unik arbeidsordre, identifisert med et ordrenummer, med tilhørende arbeidsbeskrivelse.",
    a2: "En arbdisordre gjelder bare for én båt.",
    a3: "Når vedlikeholdet er ferdig, opprettes en faktura med unikt fakturanummer og fakturabeløp.",
    a4: "Hver arbeidsordre gir opphav til nøyaktig én faktura, og hver faktura hører til nøyaktig én arbeidsordre.",
    a5: "Det registreres så dato for når faktura og tilhørende arbeidsordre sendes til kunden som skal betale fakturaen (det trenger ikke være båtens eier)."
  };

  var STEG = [
    /* ---- 0–1: les før du tegner ---- */
    { id: "les", tag: "Les hele oppgaven først",
      merk: [
        H("entitetstyper, attributter, nøkler, relasjonstyper, kardinaliteter, flerverdiattributter og eventuelle sammensatte attributter", "huskeliste"),
        H("total eller partiell deltakelse", "begge sider!"),
        NT(S.intro2, "bare oversikt")
      ],
      tekst: "<p>Blyanten tegner ingenting ennå. Først leser du hele oppgaven én gang. Det første avsnittet er en huskeliste over alt sensor vil se i diagrammet. Strek under den, så kan du krysse av til slutt.</p><p>Legg merke til «total eller partiell deltakelse». Det skal stå på begge sider av hver rombe, og det er der flest mister poeng.</p><p>Arket her er en måte å øve på: skriv ut oppgaven og jobb med blyant. På eksamen er oppgaveteksten digital. Da gjør du det samme i hodet eller på kladdepapir, for eksempel med huskelista skrevet av på kladden.</p>",
      eli5: "<p>Før vi tegner, leser vi hele historien. Øverst står en liste over det læreren vil se i tegningen. Den streker vi under, så vi kan krysse av til slutt, som en handleliste.</p><p>Dette er for å øve. På eksamen står teksten på skjermen, og da skriver vi lista på et kladdeark i stedet.</p>" },
    { id: "ting", tag: "Ring inn tingene",
      merk: [
        E("En kunde", { inni: "En kunde identifiseres" }),
        E("båttyper", { inni: "register over båttyper" }),
        E("En båt", { inni: "En båt identifiseres", notat: "egen nøkkel?" }),
        E("Båsen"),
        E("arbeidsordre", { inni: "unik arbeidsordre" }),
        E("faktura", { inni: "opprettes en faktura" })
      ],
      tekst: "<p>Andre gang du leser, ringer du inn substantiv som har sin egen identitet. Se etter «identifiseres med», «unik» og «register over». Seks ting peker seg ut: kunde, båttype, båt, bås, arbeidsordre og faktura.</p><p>En boks på arket blir et rektangel i diagrammet, altså en entitet. Båten får et spørsmålstegn, for teksten gir den ikke noe eget nummer. Den venter vi med.</p>",
      eli5: "<p>Nå leter vi etter tingene historien handler om, og tegner en boks rundt dem. Kunde, båttype, båt, bås, arbeidsordre og faktura. Hver boks på arket blir en boks i tegningen. Båten har ikke noe eget nummer, så den setter vi et spørsmålstegn ved.</p>" },

    /* ---- 2: planlegg arket før du tegner ---- */
    { id: "plan", tag: "Plan: tell og plasser",
      merk: [NT(S.intro3, "plan først!")],
      fot: { linjer: ["6 ting: KUNDE, BÅT, BÅTTYPE, BÅS, ARBEIDSORDRE, FAKTURA",
        "6 koblinger: kunde–båt, båt–type, båt–bås, båt–ordre, ordre–faktura, faktura–kunde",
        "BÅT har flest (4) → i midten. KUNDE ytterst, mye plass"], skisse: true },
      tekst: "<p>Før du tegner noe, teller du. Seks ting og seks koblinger. På øvingsarket skriver blyanten dem nederst. På eksamen skriver du de samme listene på kladdepapir. Da har du hele bildet på ett sted.</p>" +
        "<p>BÅT har flest koblinger, fire. Den får plassen midt på arket. BÅTTYPE står rett ved siden av, fordi den svake båten skal henge på typen sin. Ting som er koblet, står ved siden av hverandre, med luft til en rombe imellom.</p>" +
        "<p>KUNDE får mange attributter: to sammensatte adresser og telefonnumre. Den står ytterst til venstre, så ovalene kan peke utover, bort fra strekene. Målet er at ingen streker krysser hverandre.</p>" +
        "<p>En rask skisse med bokser og streker på kladden tar ett minutt. Den sparer deg for å tegne alt på nytt fordi det ble for trangt, enten du tegner på papir eller i et tegneverktøy. Plasser så boksene først. Deretter rombene og attributtene. Tall og doble streker kommer til slutt. I figuren står skissen blekt, og i stegene videre fyller vi den ut, én del om gangen.</p>",
      eli5: "<p>Før vi tegner, teller vi. Seks bokser og seks streker mellom dem. Båten har flest venner, så den står i midten. Kunden har mange ting hengende på seg, så den står ytterst, der det er god plass.</p>" +
        "<p>Vi lager en liten skisse først, nederst på øvingsarket eller på et kladdeark på eksamen. Da slipper vi å begynne på nytt fordi det ble for trangt. Den bleke tegningen til høyre er planen. Den fyller vi ut bit for bit.</p>",
      teknisk: "<p>Tell entitetstypene og relasjonstypene før du tegner: seks av hver. På eksamen gjør du tellingen og skissen på kladd. Tell så hvor mange relasjoner hver entitet er med i. BÅT er med i fire (TYPE, ANSVARLIG, LIGGER_I og VEDLIKEHOLD) og står i midten. Den svake entiteten står ved siden av den identifiserende entiteten, så den doble romben TYPE blir kort.</p>" +
        "<p>KUNDE har to sammensatte attributter og et flerverdiattributt. Den står i kanten, med ovalene utover og bort fra strekene. Plasser slik at ingen streker krysser. Tegn i denne rekkefølgen: rektangler først, så romber, så ovaler, og til slutt kardinaliteter og doble streker for total deltakelse.</p>" },

    /* ---- 3–9: entitetene med egen nøkkel ---- */
    { id: "kunde", erSteg: 0, tag: "KUNDE med nøkkel og navn",
      merk: [N("kundenummer", { inni: "identifiseres med kundenummer" }), A("navn", { inni: "Kunden har et navn" }), X(S.k1), X(S.k2)],
      fig: erDel({ e: { KUNDE: ["Kundenr", "Navn"] } }),
      tekst: "<p>«identifiseres med kundenummer» betyr at kundenummeret er nøkkelen. Det får tykk strek under og «KN» i margen, kort for kandidatnøkkel. Navnet er et vanlig attributt og får enkel strek.</p><p>I diagrammet står KUNDE i et rektangel, Kundenr er understreket og Navn er en vanlig oval. Begge setningene er tegnet, så de får en hake i margen.</p>",
      eli5: "<p>Kundenummeret er det som gjør hver kunde unik, akkurat som et personnummer. Det får en tykk rød strek og «KN» i margen. Navnet er bare noe vi vet om kunden. Når noe er tegnet, får setningen en hake.</p>" },
    { id: "adresser", erSteg: 1, tag: "To sammensatte adresser",
      merk: [A("postadresse"), A("fakturaadresse"), A("satt sammen av gatenavn, gatenummer, og postnummer", { notat: "sammensatt ×2" }), X(S.k3), X(S.k4)],
      fig: erDel({ e: { KUNDE: ["Kundenr", "Navn", "Postadresse", "Fakturaadresse"] } }),
      tekst: "<p>Begge adressene er «satt sammen av» tre deler. Det er et sammensatt attributt, og det skriver du i margen. I diagrammet får Postadresse og Fakturaadresse hver sin oval med tre små ovaler under: Gatenavn, Gatenr og Postnr.</p><p>Tre løse ovaler rett på KUNDE ville ikke holdt. Da vet ingen hvilket postnummer som hører til hvilken adresse.</p>",
      eli5: "<p>En adresse er ett felt med tre små rubrikker inni: gate, nummer og postnummer. Kunden har to slike. Vi skriver «sammensatt» i margen og tegner en oval med tre små ovaler under, to ganger.</p>" },
    { id: "telefon", erSteg: 2, tag: "Telefonnumrene",
      merk: [N("unikt telefonnummer", { notat: "KN nr. 2" }), A("en eller flere andre telefonnummer", { notat: "flerverdi" }),
        H("knyttet til kunden, ikke til båten", "på KUNDE"), X(S.k5), X(S.k6), X(S.k7)],
      fig: erDel({ e: { KUNDE: "*" } }),
      tekst: "<p>«unikt telefonnummer» gir en nøkkel til. Den understrekes for seg, så to understreker betyr to nøkler, ikke én nøkkel av to deler. «en eller flere» betyr mange verdier for én kunde. Det er et flerverdiattributt, Porttelefon, med dobbel oval.</p><p>Teksten sier selv at numrene hører til kunden. Derfor henger ovalen på KUNDE, ikke på BÅT.</p>",
      eli5: "<p>Telefonnummeret er også unikt, så det får sin egen røde strek. De ekstra numrene er en liste med plass til mange. En slik liste tegnes som en dobbel oval. Teksten sier at listen hører til kunden, så den henger på kunden.</p>" },
    { id: "battype", erSteg: 3, tag: "BÅTTYPE",
      merk: [N("kortnavn", { inni: "identifisert ved et kortnavn" }), A("modell", { inni: "data om modell og" }), A("typebetegnelse", { inni: "modell og typebetegnelse" }),
        NT(S.t3, "bare eksempel"), X(S.t1), X(S.t2), X(S.t3)],
      fig: erDel({ e: { KUNDE: "*", BATTYPE: "*" } }),
      tekst: "<p>«identifisert ved et kortnavn» gir nøkkelen Kortnavn. Modell og typebetegnelse er vanlige attributter. Eksempelet med BE6 forklarer bare hva et kortnavn er. Det gir ingen nye ting å tegne.</p>",
      eli5: "<p>Båttyper er som modeller i en katalog. Hver modell har et kortnavn, som BE6, og det er nøkkelen. Eksempelet med BE6 er bare der for å hjelpe oss å forstå.</p>" },
    { id: "bas", erSteg: 4, tag: "BÅS",
      merk: [N("et nummer", { inni: "Båsen identifiseres med et nummer" }), A("bredde"), A("dybde"), H("kan være tom", "egen boks"), X(S.b8)],
      fig: erDel({ e: { KUNDE: "*", BATTYPE: "*", BAS: "*" } }),
      tekst: "<p>Båsen har eget nummer, bredde og dybde, og den «kan være tom». Den finnes altså selv når ingen båt ligger der. Da blir den en entitet med nøkkel, ikke et attributt på båten.</p><p>Setningen om tom bås er ikke ferdig ennå. Den bruker vi igjen når vi setter tall og strek på LIGGER_I.</p>",
      eli5: "<p>En bås er en plass på brygga med eget nummer. Plassen finnes selv når den står tom, så den får sin egen boks. Ordene «kan være tom» bruker vi igjen senere.</p>" },
    { id: "arbeidsordre", erSteg: 5, tag: "ARBEIDSORDRE",
      merk: [N("ordrenummer"), A("arbeidsbeskrivelse")],
      fig: erDel({ e: { KUNDE: "*", BATTYPE: "*", BAS: "*", ARBEIDSORDRE: "*" } }),
      tekst: "<p>Ordrenummeret er nøkkelen, og arbeidsbeskrivelsen er et vanlig attributt. Setningen sier også at ordren gjelder en båt. Den koblingen tar vi senere, så setningen får ingen hake ennå.</p>",
      eli5: "<p>En arbeidsordre er en jobblapp med eget nummer og en beskrivelse av jobben. Den får sin egen boks. At jobben gjelder en båt, tar vi senere.</p>" },
    { id: "faktura", erSteg: 6, tag: "FAKTURA",
      merk: [N("unikt fakturanummer"), A("fakturabeløp")],
      fig: erDel({ e: { KUNDE: "*", BATTYPE: "*", BAS: "*", ARBEIDSORDRE: "*", FAKTURA: "*" } }),
      tekst: "<p>Fakturanummeret er unikt og blir nøkkelen. Beløpet er et vanlig attributt. Nå står de fem entitetene som har egen nøkkel. Bare båten mangler, og den tar vi i neste steg.</p>",
      eli5: "<p>Fakturaen er regningen. Den har eget nummer og et beløp, så den får sin egen boks. Nå mangler bare båten.</p>" },

    /* ---- 10: den svake entiteten ---- */
    { id: "svak", erSteg: 7, tag: "Svak entitet: BÅT og TYPE",
      merk: [M("svak", "En båt", { inni: "En båt identifiseres", notat: "svak!" }), R("båttype", { inni: "identifiseres med båttype og eksemplar", notat: "TYPE, dobbel" }),
        M("svaknokkel", "eksemplar", { inni: "båttype og eksemplar" }), X(S.b5), X(S.b6)],
      fig: erDel({ e: ALLE_E, r: rel("bare") }),
      tekst: "<p>Nå får spørsmålstegnet et svar. Båten «identifiseres med båttype og eksemplar». Eksemplar alene er ikke unikt, for nr. 1 finnes for mange båttyper. Båten trenger båttypen for å bli entydig. Den er en svak entitet, og BÅTTYPE er den identifiserende entiteten.</p><p>Tre ting skal tegnes: dobbelt rektangel rundt BÅT, stiplet strek under Eksemplar (svak nøkkel) og dobbel rombe for TYPE.</p>",
      teknisk: "<p>Båten «identifiseres med båttype og eksemplar», så Eksemplar er bare unikt innenfor én båttype. BÅT er en svak entitet med svak nøkkel Eksemplar, og BÅTTYPE er den identifiserende entiteten gjennom den identifiserende relasjonen TYPE.</p><p>Alle tre markeringene må være med: dobbelt rektangel, stiplet understrek og dobbel rombe. Tidligere sensorveiledninger trekker for hver som mangler.</p>",
      eli5: "<p>Båten heter bare «nr. 1», og det finnes en nr. 1 av mange båttyper. Først sammen med båttypen, som «BE6 nr. 1», vet vi hvilken båt det er. Da er båten svak. Den får dobbel boks, og koblingen den låner navnet gjennom blir en dobbel rombe.</p>" },

    /* ---- 11–13: relasjonene ---- */
    { id: "ansvarlig", erSteg: 8, tag: "Relasjon: ANSVARLIG",
      merk: [R("står som ansvarlig", { notat: "ANSVARLIG" })],
      fig: erDel({ e: ALLE_E, r: rel("bare", "bare") }),
      tekst: "<p>Nå leter blyanten etter verb som kobler to ting. «står som ansvarlig» kobler kunde og båt. Det blir romben ANSVARLIG med en strek til hver side. Tall og strektype venter vi med til alle rombene står.</p>",
      eli5: "<p>Hver båt har en kunde som passer på den. En kobling mellom to bokser tegnes som en rombe. Vi ringer inn ordene som kobler, og skriver navnet på romben i margen.</p>" },
    { id: "ligger-vedlikehold", erSteg: 9, tag: "Relasjoner: LIGGER_I og VEDLIKEHOLD",
      merk: [R("ligger i", { inni: "hvilken bås båten ligger i", notat: "LIGGER_I" }), R("vedlikehold på en båt", { notat: "VEDLIKEHOLD" })],
      fig: erDel({ e: ALLE_E, r: rel("bare", "bare", "bare", "bare") }),
      tekst: "<p>«hvilken bås båten ligger i» kobler båt og bås. «vedlikehold på en båt» kobler arbeidsordre og båt. To nye romber: LIGGER_I og VEDLIKEHOLD.</p>",
      eli5: "<p>Båten kan ligge på en plass på brygga, og en jobblapp gjelder en båt. Det gir to nye romber.</p>" },
    { id: "for-sendt", erSteg: 10, tag: "Relasjoner: FOR og SENDT_TIL",
      merk: [R("gir opphav til", { notat: "FOR" }), R("sendes til kunden", { notat: "SENDT_TIL" }),
        A("dato", { inni: "registreres så dato", notat: "på romben" }), H("det trenger ikke være båtens eier", "egen kobling!")],
      fig: erDel({ e: ALLE_E, r: rel("bare", "bare", "bare", "bare", "bare", "bare") }),
      tekst: "<p>«gir opphav til» kobler arbeidsordre og faktura: romben FOR. Fakturaen «sendes til kunden», og den kunden «trenger ikke være båtens eier». Derfor kan du ikke finne betaleren via BÅT og ANSVARLIG. Fakturaen trenger sin egen kobling til KUNDE: SENDT_TIL.</p><p>Datoen gjelder selve sendingen, så den henger som en oval på romben SENDT_TIL.</p>",
      eli5: "<p>Jobben gir en regning, så FOR kobler jobblapp og regning. Regningen sendes til den som betaler, og det er ikke alltid eieren. Derfor får regningen sin egen strek til kunden. Datoen for sendingen henger på den romben.</p>" },

    /* ---- 14–19: tall og strek, én rombe om gangen ---- */
    { id: "kard-type", erSteg: 11, tag: "Tall og strek: TYPE",
      merk: [K("én (og bare én) båttype", "1 + total"), K("Flere båter kan ha samme båttype", "N ved BÅT"),
        K("mange flere båttyper i databasen enn båter", "BÅTTYPE partiell"), X(S.b3), X(S.b4), X(S.r1)],
      fig: erDel({ e: ALLE_E, r: rel("full", "bare", "bare", "bare", "bare", "bare") }),
      tekst: "<p>Nå går blyanten gjennom teksten en gang til og ser bare etter tall og «må». En båt har «én (og bare én) båttype»: 1 ved BÅTTYPE og dobbel strek ved BÅT. «Flere båter kan ha samme båttype»: N ved BÅT.</p><p>Det finnes «mange flere båttyper i databasen enn båter». Mange båttyper har altså ingen båt, så BÅTTYPE får enkel strek (partiell).</p>",
      teknisk: "<p>Kardinaliteten leses fra den andre siden: én BÅT har høyst 1 BÅTTYPE, så 1 står ved BÅTTYPE. Én BÅTTYPE kan ha N båter. «én (og bare én)» gir i tillegg total deltakelse for BÅT. Det er alltid slik for en svak entitet i den identifiserende relasjonen.</p><p>«mange flere båttyper … enn båter» gir partiell deltakelse for BÅTTYPE.</p>",
      eli5: "<p>Hver båt har nøyaktig én båttype, men én båttype kan ha mange båter. Derfor 1 ved BÅTTYPE og N ved BÅT. Hver båt må ha en type, så den får dobbel strek. Mange typer har ingen båt, så de får enkel strek.</p>" },
    { id: "kard-ansvarlig", erSteg: 12, tag: "Tall og strek: ANSVARLIG",
      merk: [K("uten en båt kan", "KUNDE partiell"), K("må den ha en unik kunde", "1 + total"),
        NT("står som ansvarlig for båten", "N? antakelse"), X(S.b1), X(S.b2)],
      fig: erDel({ e: ALLE_E, r: rel("full", "full", "bare", "bare", "bare", "bare") }),
      tekst: "<p>En båt «må … ha en unik kunde»: 1 ved KUNDE og dobbel strek ved BÅT. «En kunde uten en båt kan være registrert»: enkel strek ved KUNDE.</p><p>Teksten sier ikke rett ut at en kunde kan ha flere båter. Ingenting forbyr det, så N ved BÅT er det trygge valget. Det er en antakelse, og den skriver du ved figuren.</p>",
      eli5: "<p>En båt har én ansvarlig kunde, og en kunde kan ha mange båter. Hver båt må ha en ansvarlig (dobbel strek), men en kunde kan godt være uten båt (enkel strek). At en kunde kan ha mange båter, gjetter vi, så vi skriver «antakelse».</p>" },
    { id: "kard-ligger", erSteg: 13, tag: "Tall og strek: LIGGER_I",
      merk: [K("Hvis båten ligger", "BÅT partiell"), K("kan være tom", "BÅS partiell"), K("ikke flere båter på samme tid", "1 og 1"), X(S.b7), X(S.b9)],
      fig: erDel({ e: ALLE_E, r: rel("full", "full", "full", "bare", "bare", "bare") }),
      tekst: "<p>En båt ligger i høyst én bås, og en bås har «ikke flere båter på samme tid». Det gir 1 på begge sider. «Hvis båten ligger» betyr at båten kan ligge et annet sted, og båsen «kan være tom». Begge strekene blir enkle.</p>",
      eli5: "<p>En båt ligger på høyst én plass, og en plass har høyst én båt, så det står 1 på begge sider. Båten kan være et annet sted, og plassen kan stå tom, så begge strekene er enkle.</p>" },
    { id: "kard-vedlikehold", erSteg: 14, tag: "Tall og strek: VEDLIKEHOLD",
      merk: [K("gjelder bare for én båt", "1 + total"), NT("vedlikehold på en båt", "N? antakelse"), X(S.a1), X(S.a2)],
      fig: erDel({ e: ALLE_E, r: rel("full", "full", "full", "full", "bare", "bare") }),
      tekst: "<p>En arbeidsordre «gjelder bare for én båt»: 1 ved BÅT og dobbel strek ved ARBEIDSORDRE. Teksten sier ikke hvor mange ordrer en båt kan få. En båt kan vedlikeholdes mange ganger eller aldri, så vi velger N ved ARBEIDSORDRE og enkel strek ved BÅT. Det er en antakelse.</p><p>Skrivefeilen «arbdisordre» står i originalen.</p>",
      eli5: "<p>En jobblapp gjelder én båt, men en båt kan få mange jobber. Hver jobblapp må høre til en båt (dobbel strek), men en båt trenger ingen jobb (enkel strek).</p>" },
    { id: "kard-for", erSteg: 15, tag: "Tall og strek: FOR",
      merk: [K("nøyaktig én faktura", "1"), K("hver faktura hører til nøyaktig én arbeidsordre", "1 + total"),
        K("Når vedlikeholdet er ferdig", "antakelse?"), X(S.a3), X(S.a4)],
      fig: erDel({ e: ALLE_E, r: rel("full", "full", "full", "full", "full", "bare") }),
      tekst: "<p>Én ordre gir «nøyaktig én faktura», og hver faktura hører til «nøyaktig én arbeidsordre». Det er 1 på begge sider. En faktura hører alltid til en ordre, så FAKTURA får dobbel strek.</p><p>Men fakturaen lages først «Når vedlikeholdet er ferdig». En ordre kan altså vente uten faktura en stund. Vi gir ARBEIDSORDRE enkel strek, slik sensors figur gjør, og skriver antakelsen på arket.</p>",
      eli5: "<p>Én jobb gir én regning, og én regning hører til én jobb, så det står 1 på begge sider. Regningen må alltid høre til en jobb (dobbel strek). Men regningen skrives først når jobben er ferdig, så en jobb kan vente uten regning en stund (enkel strek).</p>" },
    { id: "kard-sendt", erSteg: 16, tag: "Tall og strek: SENDT_TIL",
      merk: [K("sendes til kunden som skal betale", "1 ved KUNDE, N"), NT("dato for når faktura", "partiell? antakelse"), X(S.a5)],
      fig: erDel({ e: ALLE_E, r: rel("full", "full", "full", "full", "full", "full") }),
      tekst: "<p>En faktura sendes til én kunde, og en kunde kan få mange fakturaer: 1 ved KUNDE og N ved FAKTURA. Fakturaen finnes før den er sendt, og mange kunder får aldri en faktura. Begge strekene blir enkle. Teksten sier ikke om hver faktura må være sendt, så det skriver du som en antakelse.</p>",
      eli5: "<p>En regning sendes til én kunde, og en kunde kan få mange regninger. Regningen finnes før den sendes, og mange kunder får aldri en, så begge strekene er enkle.</p>" },

    /* ---- 20: sjekk mot huskelista ---- */
    { id: "sjekk", tag: "Sjekk mot huskelista",
      merk: [X(S.oppdrag), X(S.huske), X(S.huske2), X(S.intro1), X(S.intro2), X(S.intro3)],
      fig: erDel({ e: ALLE_E, r: rel("full", "full", "full", "full", "full", "full") }),
      tekst: "<p>Til slutt går blyanten tilbake til huskelista øverst og krysser av punkt for punkt. Entitetstyper, attributter og nøkler er på plass. De sammensatte adressene og flerverdiattributtet er med. Alle seks rombene har tall og strek på begge sider.</p><p>Nå har hver setning en hake. Skriv antakelsene fra margen kort ved figuren, så sensor ser hvorfor du valgte som du gjorde.</p>",
      eli5: "<p>Til slutt sjekker vi handlelista øverst. Alt er med, og hver setning har en hake. Det vi gjettet på, skriver vi kort ved tegningen, så læreren skjønner hvorfor.</p>" }
  ];

  IN.BLYANT.h2025er = {
    tittel: "H2025 oppgave 1.1",
    popupTittel: "Fra tekst til ER med blyant: H2025 oppgave 1.1",
    tekst: bankTekst(),
    hode: { tittel: "Eksamen IN2090 Høsten 2025", del: "1 ER-modellering, relasjonsmodellen og relasjonsalgebra (30)", oppgave: "1.1 ER-modell (18)" },
    kilde: "Kilde: oppgaveteksten, UiO IN2090 H2025, oppgave 1.1 (ordrett). Skrivefeilen «arbdisordre» står i originalen.",
    figTittel: "ER-diagrammet for båthavna",
    skisse: erDel({ e: ALLE_E, r: rel("bare", "bare", "bare", "bare", "bare", "bare") }),
    skisseFra: "plan",
    skisseKort: { ARBEIDSORDRE: "ORDRE" },
    steg: STEG
  };
})();
