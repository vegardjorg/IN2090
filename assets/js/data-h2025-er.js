/* ============================================================
   IN2090 · data-h2025-er.js
   Innhold til eksamen-h2025-del1.html, del 1: H.oppg["1-1"] (ER-modell), ["1-2"] (realisering), ["1-3"] (relasjonsalgebra).
   Formatet står øverst i side-h2025.js. Oppgavetekst, skjema og sensorveiledning hentes fra eksamensbanken.
   ER-stegene bygges fra vårt ferdige svar IN.PERFEKT["H2025-1.1"].svar[0].er, så fasit og steg aldri spriker.
   Eksempeldataene (Kari, Per, Liv, Ola, BE6, SN5 …) er våre egne og de samme som i fig/h2025-er.js.
   LF og forelesninger er gjengitt med egne ord. Sitater i «» er fra oppgaveteksten (UiO, IN2090 H2025).
   Klassisk script, lastes etter eksamensbank/h2025.js.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  var H = (IN.H25 = IN.H25 || {});
  H.oppg = H.oppg || {};

  /* ---------------- hjelpere ---------------- */
  function F(id) { return '<div data-fig="' + id + '"></div>'; }
  function tab(hode, rader) {
    var h = '<div class="table-wrap"><table class="cmp-table"><thead><tr>';
    hode.forEach(function (c) { h += "<th>" + c + "</th>"; });
    h += "</tr></thead><tbody>";
    rader.forEach(function (r) { h += "<tr>"; r.forEach(function (c) { h += "<td>" + c + "</td>"; }); h += "</tr>"; });
    return h + "</tbody></table></div>";
  }
  function pre(t) { return '<pre class="et-pf-pre et-skjema">' + t + "</pre>"; }
  function K(ref) { return { ref: ref, egneOrd: true }; }
  var KILDE_TEKST = "Sitater i «» er fra oppgaveteksten, UiO IN2090 H2025 oppgave 1.1.";

  /* ---------------- ER-stegene (1.1) ---------------- */
  function fullEr() {
    var p = IN.PERFEKT && IN.PERFEKT["H2025-1.1"];
    return (p && p.svar && p.svar[0] && p.svar[0].er) || { entiteter: [], relasjoner: [] };
  }
  /* spec.e = { ENTITETID: "*" | [attributtnavn …] }, spec.r = { RELID: "bare" | "kard" | "full" } */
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
    /* Oppgavetipsene (viz-er.js, fig.tips) følger med. Tips til en strek («REL|ENTITET») tas bare med når
       tall og strektype er tegnet (r: "full"), ellers ville tipset forklare noe som ikke står i figuren ennå. */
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
  function rel(a, b, c, d, e, g) { return { TYPE: a, ANSVARLIG: b, LIGGER_I: c, VEDLIKEHOLD: d, FOR: e, SENDT_TIL: g }; }
  /* Utdrag av oppgaveteksten (eksakt, fra eksamensbanken) som stegets tekstfølger utheves: setninger grønn, nøkkelord gul */
  function R(setninger, nokkel) { return { setninger: setninger, nokkel: nokkel }; }
  function rens(o) { var x = {}; for (var k in o) if (o[k]) x[k] = o[k]; return x; }

  /* Fast mønster i hver forklaring: Teksten sier, Det betyr, I figuren, og ev. Hvorfor ikke / Antakelse */
  function T(sier, betyr, fig, ekstra) {
    var h = '<span class="ers"><b>Teksten sier:</b> ' + sier + "</span>" +
      '<span class="ers"><b>Det betyr:</b> ' + betyr + "</span>" +
      '<span class="ers"><b>I figuren:</b> ' + fig + "</span>";
    if (ekstra) h += '<span class="ers"><b>' + ekstra[0] + "</b> " + ekstra[1] + "</span>";
    return h;
  }

  var ER_STEG = [
    /* ---- 1. Entitetene med egen nøkkel, med attributter ---- */
    { tag: "Entitet: KUNDE",
      eli5: "Tenk deg et kartotek med ett kort per kunde. Boksen KUNDE er kortet, og ovalene er feltene på kortet. Kundenr er understreket fordi det er nøkkelen: det som gjør hver kunde unik.",
      tekstRef: R(["En kunde identifiseres med kundenummer.", "Kunden har et navn."],
        ["identifiseres med kundenummer", "et navn"]),
      fig: erDel({ e: { KUNDE: ["Kundenr", "Navn"] } }),
      tekst: T("«En kunde identifiseres med kundenummer. Kunden har et navn.»",
        "Kunden er en ting med egen identitet, altså en entitet. Kundenummeret er nøkkelen. Navnet er et vanlig attributt.",
        "KUNDE i et rektangel. Kundenr og Navn i hver sin oval. Kundenr har heltrukken understrek fordi det er en nøkkel.") },
    { tag: "Attributter: adressene",
      eli5: "En adresse er ett felt med tre små rubrikker inni: gate, nummer og postnummer. Kunden har to slike adresser, så vi tegner to ovaler med tre små ovaler under hver. Det kalles et sammensatt attributt.",
      tekstRef: R(["I tillegg har kunden en postadresse og en fakturaadresse.", "Begge disse adressene er satt sammen av gatenavn, gatenummer, og postnummer."],
        ["postadresse", "fakturaadresse", "satt sammen av"]),
      fig: erDel({ e: { KUNDE: ["Kundenr", "Navn", "Postadresse", "Fakturaadresse"] } }),
      tekst: T("kunden har «en postadresse og en fakturaadresse», og begge er «satt sammen av gatenavn, gatenummer, og postnummer».",
        "To sammensatte attributter med de samme tre delene.",
        "Postadresse og Fakturaadresse er ovaler med tre små ovaler under seg: Gatenavn, Gatenr og Postnr.",
        ["Hvorfor ikke tre vanlige ovaler rett på KUNDE?", "Da vet ingen hvilket postnummer som hører til hvilken adresse."]) },
    { tag: "Attributter: telefonene",
      eli5: "Telefonnummeret er unikt, akkurat som kundenummeret, så det får også strek under. Portnumrene er en liste med plass til mange, og en slik liste tegnes som dobbel oval (et flerverdiattributt).",
      tekstRef: R(["Kunden skal ha et unikt telefonnummer som kunden kan nås på.", "I tillegg kan kunden ha registrert en eller flere andre telefonnummer som kunden kan ringe inn fra for å åpne porten til en havn utenfor åpningstid.", "Merk at de ekstra telefonnumrene er knyttet til kunden, ikke til båten."],
        ["unikt telefonnummer", "en eller flere", "knyttet til kunden"]),
      fig: erDel({ e: { KUNDE: "*" } }),
      tekst: T("kunden har «et unikt telefonnummer», og i tillegg «en eller flere andre telefonnummer» som er «knyttet til kunden, ikke til båten».",
        "Telefonnummeret er unikt, så det er en nøkkel nummer to. De ekstra numrene kan være mange for én kunde. Det er et flerverdiattributt.",
        "Telefonnr har sin egen understrek. To understreker betyr to nøkler, ikke én nøkkel av to deler. Porttelefon er en dobbel oval på KUNDE.",
        ["Hvorfor ikke på BÅT?", "Teksten sier rett ut at numrene hører til kunden."]) },
    { tag: "Entitet: BÅTTYPE",
      eli5: "Båttyper er som modeller i en katalog. Hver modell har sitt eget kortnavn, for eksempel BE6, og det er nøkkelen.",
      tekstRef: R(["Firma har et register over båttyper.", "En båttype er identifisert ved et kortnavn, og inneholder dessuten data om modell og typebetegnelse."],
        ["register over båttyper", "identifisert ved et kortnavn", "modell og typebetegnelse"]),
      fig: erDel({ e: { KUNDE: "*", BATTYPE: "*" } }),
      tekst: T("firmaet har «et register over båttyper», og en båttype er «identifisert ved et kortnavn» med «modell og typebetegnelse».",
        "BÅTTYPE er en entitet med egen nøkkel.",
        "BÅTTYPE i et rektangel. Kortnavn er understreket. Modell og Typebetegnelse er vanlige ovaler.") },
    { tag: "Entitet: BÅS",
      eli5: "En bås er en plass på brygga med eget nummer. Plassen finnes selv når den står tom, så den får sin egen boks.",
      tekstRef: R(["Båsen identifiseres med et nummer og har tilknyttet informasjon om bredde og dybde.", "En bås kan være tom eller ha én båt, men ikke flere båter på samme tid."],
        ["identifiseres med et nummer", "bredde og dybde", "kan være tom"]),
      fig: erDel({ e: { KUNDE: "*", BATTYPE: "*", BAS: "*" } }),
      tekst: T("«Båsen identifiseres med et nummer og har tilknyttet informasjon om bredde og dybde.» Den «kan være tom».",
        "Båsen har egen nøkkel og egne attributter, og den finnes selv når ingen båt ligger der. Da er den en entitet.",
        "BÅS i et rektangel. Nummer er understreket. Bredde og Dybde er vanlige ovaler.",
        ["Hvorfor ikke et attributt Bås på BÅT?", "Da kunne vi ikke lagre bredde og dybde for en tom bås."]) },
    { tag: "Entitet: ARBEIDSORDRE",
      eli5: "En arbeidsordre er en jobblapp med eget nummer og en beskrivelse av jobben. Den får sin egen boks.",
      tekstRef: R(["Når firmaet avtaler å gjøre vedlikehold på en båt, opprettes en unik arbeidsordre, identifisert med et ordrenummer, med tilhørende arbeidsbeskrivelse."],
        ["unik arbeidsordre", "identifisert med et ordrenummer", "arbeidsbeskrivelse"]),
      fig: erDel({ e: { KUNDE: "*", BATTYPE: "*", BAS: "*", ARBEIDSORDRE: "*" } }),
      tekst: T("det opprettes «en unik arbeidsordre, identifisert med et ordrenummer, med tilhørende arbeidsbeskrivelse».",
        "ARBEIDSORDRE er en entitet. Ordrenummeret er nøkkelen.",
        "ARBEIDSORDRE i et rektangel. Ordrenr er understreket. Beskrivelse er en vanlig oval.") },
    { tag: "Entitet: FAKTURA",
      eli5: "Fakturaen er regningen. Den har eget nummer og et beløp, så den får også sin egen boks.",
      tekstRef: R(["Når vedlikeholdet er ferdig, opprettes en faktura med unikt fakturanummer og fakturabeløp."],
        ["unikt fakturanummer", "fakturabeløp"]),
      fig: erDel({ e: { KUNDE: "*", BATTYPE: "*", BAS: "*", ARBEIDSORDRE: "*", FAKTURA: "*" } }),
      tekst: T("det opprettes «en faktura med unikt fakturanummer og fakturabeløp».",
        "FAKTURA er en entitet. Fakturanummeret er nøkkelen.",
        "FAKTURA i et rektangel. Fakturanr er understreket. Beløp er en vanlig oval. Nå står de fem entitetene som har egen nøkkel. Båten har ingen, så den tar vi i neste steg.") },
    /* ---- 2. Den svake entiteten og den identifiserende relasjonen ---- */
    { tag: "Svak entitet: BÅT og TYPE",
      eli5: "Båten heter bare «nr. 1», og det finnes en nr. 1 av mange båttyper. Først sammen med båttypen, som «BE6 nr. 1», vet vi hvilken båt det er. En slik boks låner navnet sitt fra en annen og kalles svak: den får dobbel kant, og koblingen den låner gjennom (TYPE) blir en dobbel rombe.",
      tekstRef: R(["En båt identifiseres med båttype og eksemplar, der eksemplar skiller ulike forekomster av samme båttype.", "For eksempel, hvis det er registrert to ulike båter av modell BRIG EAGLE 6, vil disse kunne identifiseres som BE6-1 og BE6-2."],
        ["identifiseres med båttype og eksemplar", "av samme båttype", "BE6-1 og BE6-2"]),
      fig: erDel({ e: ALLE_E, r: rens(rel("bare")) }),
      tekst: T("«En båt identifiseres med båttype og eksemplar», og eksemplar skiller båter «av samme båttype» (BE6-1 og BE6-2).",
        "Eksemplar alene er ikke unikt, for nr. 1 finnes for mange båttyper. Båten trenger båttypen for å bli entydig. BÅT er derfor en svak entitet, og BÅTTYPE er den identifiserende entiteten.",
        "BÅT i dobbelt rektangel. Eksemplar er svak nøkkel med stiplet understrek. TYPE er den identifiserende relasjonen og tegnes som dobbel rombe.",
        ["Hvorfor ikke en vanlig nøkkel Båtnr?", "Teksten gir ingen slik nøkkel. Den sier at båten identifiseres med båttype og eksemplar."]) },
    /* ---- 3. Relasjonene ---- */
    { tag: "Relasjon: ANSVARLIG",
      eli5: "Hver båt har en kunde som har ansvaret for den. En kobling mellom to bokser tegnes som en rombe med en strek til hver av dem. Det kalles en relasjon.",
      tekstRef: R(["Men dersom en båt er registrert, må den ha en unik kunde som står som ansvarlig for båten."],
        ["står som ansvarlig"]),
      fig: erDel({ e: ALLE_E, r: rens(rel("bare", "bare")) }),
      tekst: T("en båt må ha «en unik kunde som står som ansvarlig for båten».",
        "Kunden og båten er koblet. Koblingen blir relasjonen ANSVARLIG.",
        "Romben ANSVARLIG med en strek til KUNDE og en til BÅT. Tall og strektype setter vi i steg 12 til 17.",
        ["Hvorfor ikke Kundenr som attributt på BÅT?", "I ER kobles entiteter med relasjoner. Fremmednøkler kommer først når modellen realiseres."]) },
    { tag: "Relasjoner: LIGGER_I og VEDLIKEHOLD",
      eli5: "Båten kan ligge på en plass på brygga, og en jobblapp gjelder en båt. Det gir to nye romber.",
      tekstRef: R(["Hvis båten ligger i firmaets havn, skal det registreres hvilken bås båten ligger i.", "Når firmaet avtaler å gjøre vedlikehold på en båt, opprettes en unik arbeidsordre, identifisert med et ordrenummer, med tilhørende arbeidsbeskrivelse.", "En arbdisordre gjelder bare for én båt."],
        ["hvilken bås båten ligger i", "vedlikehold på en båt", "gjelder bare for én båt"]),
      fig: erDel({ e: ALLE_E, r: rens(rel("bare", "bare", "bare", "bare")) }),
      tekst: T("det registreres «hvilken bås båten ligger i», og «En arbdisordre gjelder bare for én båt» (skrivefeilen står i originalen).",
        "To nye koblinger: båt og bås, og arbeidsordre og båt.",
        "Romben LIGGER_I mellom BÅT og BÅS, og romben VEDLIKEHOLD mellom BÅT og ARBEIDSORDRE.") },
    { tag: "Relasjoner: FOR og SENDT_TIL",
      eli5: "Jobben gir en regning, så FOR kobler jobblapp og regning. Regningen sendes til den som betaler, og det er ikke alltid eieren. Derfor får regningen sin egen strek til kunden, og datoen for sendingen henger på den romben.",
      tekstRef: R(["Hver arbeidsordre gir opphav til nøyaktig én faktura, og hver faktura hører til nøyaktig én arbeidsordre.", "Det registreres så dato for når faktura og tilhørende arbeidsordre sendes til kunden som skal betale fakturaen (det trenger ikke være båtens eier)."],
        ["gir opphav til", "dato", "sendes til kunden", "trenger ikke være båtens eier"]),
      fig: erDel({ e: ALLE_E, r: rel("bare", "bare", "bare", "bare", "bare", "bare") }),
      tekst: T("arbeidsordren «gir opphav til nøyaktig én faktura», og fakturaen «sendes til kunden som skal betale fakturaen (det trenger ikke være båtens eier)». Det registreres en «dato» for sendingen.",
        "FOR kobler ARBEIDSORDRE og FAKTURA. Betaleren kan være en annen kunde enn eieren, så FAKTURA trenger sin egen kobling til KUNDE. Datoen hører til selve sendingen.",
        "Romben FOR mellom ARBEIDSORDRE og FAKTURA, og romben SENDT_TIL mellom FAKTURA og KUNDE. Dato er en oval på romben SENDT_TIL.",
        ["Hvorfor ikke finne betaleren via BÅT og ANSVARLIG?", "Den veien gir eieren, og teksten sier at betaleren kan være en annen."]) },
    /* ---- 4. Kardinalitet (1 eller N) og deltakelse (enkel eller dobbel strek), én rombe om gangen ---- */
    { tag: "Tall og strek: TYPE",
      eli5: "Hver båt har nøyaktig én båttype, men én båttype kan ha mange båter: derfor 1 ved BÅTTYPE og N ved BÅT. Dobbel strek betyr «må være med». Hver båt må ha en type, men mange typer har ingen båt, så BÅTTYPE får enkel strek.",
      tekstRef: R(["Den må også være registrert med én (og bare én) båttype.", "Flere båter kan ha samme båttype.", "Båttypene hentes ned fra et eksternt register, så det vil alltid være mange flere båttyper i databasen enn båter."],
        ["må også være registrert med én (og bare én) båttype", "Flere båter kan ha samme båttype", "mange flere båttyper i databasen enn båter"]),
      fig: erDel({ e: ALLE_E, r: rel("full", "bare", "bare", "bare", "bare", "bare") }),
      tekst: T("en båt «må også være registrert med én (og bare én) båttype». «Flere båter kan ha samme båttype.» Det vil alltid være «mange flere båttyper i databasen enn båter».",
        "Én båt har nøyaktig én båttype, og én båttype kan ha mange båter. Hver båt må være med. Mange båttyper har ingen båt, så de kan stå utenfor.",
        "1 på streken mot BÅTTYPE og N på streken mot BÅT. Les det slik: én båt har 1 båttype, og én båttype har N båter. Dobbel strek ved BÅT er total deltakelse (må være med). Enkel strek ved BÅTTYPE er partiell (kan stå utenfor).",
        ["Husk:", "En svak entitet har alltid total deltakelse i den identifiserende relasjonen, og 1 ved den identifiserende entiteten."]) },
    { tag: "Tall og strek: ANSVARLIG",
      eli5: "En båt har én ansvarlig kunde, og en kunde kan ha mange båter: 1 ved KUNDE og N ved BÅT. Hver båt må ha en ansvarlig (dobbel strek), men en kunde kan godt være uten båt (enkel strek).",
      tekstRef: R(["En kunde uten en båt kan være registrert i systemet.", "Men dersom en båt er registrert, må den ha en unik kunde som står som ansvarlig for båten."],
        ["uten en båt kan", "må den ha en unik kunde"]),
      fig: erDel({ e: ALLE_E, r: rel("full", "full", "bare", "bare", "bare", "bare") }),
      tekst: T("en båt «må ... ha en unik kunde», og «En kunde uten en båt kan være registrert i systemet».",
        "Én båt har nøyaktig én ansvarlig kunde, og hver båt må ha en. En kunde kan stå uten båt.",
        "1 på streken mot KUNDE og N mot BÅT. Les det slik: én båt har 1 ansvarlig kunde, og én kunde kan ha N båter. Dobbel strek ved BÅT, enkel ved KUNDE.",
        ["Antakelse:", "Teksten sier ikke rett ut at en kunde kan ha flere båter. Ingenting forbyr det, så N er det trygge valget."]) },
    { tag: "Tall og strek: LIGGER_I",
      eli5: "En båt ligger på høyst én plass, og en plass har høyst én båt, så det står 1 på begge sider. Båten kan være et annet sted, og plassen kan stå tom, så begge strekene er enkle.",
      tekstRef: R(["Hvis båten ligger i firmaets havn, skal det registreres hvilken bås båten ligger i.", "En bås kan være tom eller ha én båt, men ikke flere båter på samme tid."],
        ["Hvis båten ligger", "hvilken bås", "kan være tom", "ikke flere båter på samme tid"]),
      fig: erDel({ e: ALLE_E, r: rel("full", "full", "full", "bare", "bare", "bare") }),
      tekst: T("«Hvis båten ligger i firmaets havn», registreres «hvilken bås» den ligger i. «En bås kan være tom eller ha én båt, men ikke flere båter på samme tid.»",
        "Én båt ligger i høyst én bås, og én bås har høyst én båt. Det er en 1-1-relasjon. Ingen av sidene må være med: båten kan ligge et annet sted, og båsen kan stå tom.",
        "1 på begge strekene. Enkel strek på begge sider.") },
    { tag: "Tall og strek: VEDLIKEHOLD",
      eli5: "En jobblapp gjelder én båt, men en båt kan få mange jobber: 1 ved BÅT og N ved ARBEIDSORDRE. Hver jobblapp må høre til en båt (dobbel strek), men en båt trenger ingen jobb (enkel strek).",
      tekstRef: R(["Når firmaet avtaler å gjøre vedlikehold på en båt, opprettes en unik arbeidsordre, identifisert med et ordrenummer, med tilhørende arbeidsbeskrivelse.", "En arbdisordre gjelder bare for én båt."],
        ["vedlikehold på en båt", "gjelder bare for én båt"]),
      fig: erDel({ e: ALLE_E, r: rel("full", "full", "full", "full", "bare", "bare") }),
      tekst: T("arbeidsordren lages for «vedlikehold på en båt», og «En arbdisordre gjelder bare for én båt».",
        "Én ordre gjelder nøyaktig én båt, så hver ordre må være med. En båt kan få mange ordrer, og den trenger ingen.",
        "1 på streken mot BÅT og N mot ARBEIDSORDRE. Dobbel strek ved ARBEIDSORDRE, enkel ved BÅT.",
        ["Antakelse:", "Teksten sier ikke hvor mange ordrer en båt kan få. Vi velger N og enkel strek ved BÅT, fordi en båt kan vedlikeholdes mange ganger eller aldri."]) },
    { tag: "Tall og strek: FOR",
      eli5: "Én jobb gir én regning, og én regning hører til én jobb: 1 på begge sider. Regningen må alltid høre til en jobb (dobbel strek). Men regningen skrives først når jobben er ferdig, så en jobb kan vente uten regning en stund (enkel strek).",
      tekstRef: R(["Når vedlikeholdet er ferdig, opprettes en faktura med unikt fakturanummer og fakturabeløp.", "Hver arbeidsordre gir opphav til nøyaktig én faktura, og hver faktura hører til nøyaktig én arbeidsordre."],
        ["Når vedlikeholdet er ferdig", "nøyaktig én faktura", "hver faktura hører til nøyaktig én arbeidsordre"]),
      fig: erDel({ e: ALLE_E, r: rel("full", "full", "full", "full", "full", "bare") }),
      tekst: T("«Hver arbeidsordre gir opphav til nøyaktig én faktura, og hver faktura hører til nøyaktig én arbeidsordre.» Men fakturaen lages først «Når vedlikeholdet er ferdig».",
        "Det er en 1-1-relasjon. En faktura hører alltid til en ordre, så FAKTURA må være med. Ordren finnes før fakturaen, så en ordre kan mangle faktura en stund.",
        "1 på begge strekene. Dobbel strek ved FAKTURA, enkel ved ARBEIDSORDRE.",
        ["Antakelse:", "«nøyaktig én faktura» kunne også gitt dobbel strek ved ARBEIDSORDRE. Vi velger enkel, slik sensors figur gjør, og skriver hvorfor på arket."]) },
    { tag: "Tall og strek: SENDT_TIL",
      eli5: "En regning sendes til én kunde, og en kunde kan få mange regninger: 1 ved KUNDE og N ved FAKTURA. Regningen finnes før den sendes, og mange kunder får aldri en, så begge strekene er enkle. Nå er tegningen ferdig.",
      tekstRef: R(["Det registreres så dato for når faktura og tilhørende arbeidsordre sendes til kunden som skal betale fakturaen (det trenger ikke være båtens eier)."],
        ["dato for når", "sendes til kunden som skal betale"]),
      fig: erDel({ e: ALLE_E, r: rel("full", "full", "full", "full", "full", "full") }),
      tekst: T("fakturaen «sendes til kunden som skal betale fakturaen», og det registreres en «dato for når» den sendes.",
        "En faktura sendes til én kunde, og en kunde kan få mange fakturaer. Fakturaen finnes før den er sendt, og mange kunder får aldri en faktura. Begge sider er derfor partielle.",
        "1 på streken mot KUNDE og N mot FAKTURA. Enkel strek på begge sider. Nå har alle seks rombene tall og strek på begge sider, og modellen er ferdig.",
        ["Antakelse:", "Teksten sier ikke om hver faktura må være sendt. Vi velger enkel strek ved FAKTURA og skriver det på arket."]) }
  ];

  /* ================================================================
     1.1 ER-modell
     ================================================================ */
  H.oppg["1-1"] = {
    kortEli5: "<p>Du får en historie om et båtverksted og skal tegne et kart over hva databasen skal huske: kunder, båter, båttyper, plasser på brygga, jobber og regninger. Bokser er ting, ovaler er det vi vet om tingene, og romber er koblinger mellom tingene. På hver kobling skriver du hvor mange (1 eller N) og om tingen må være med (dobbel strek).</p>",
    kort:
      "<p>Du skal lese en tekst om et båtfirma og tegne ER-diagrammet: seks entiteter med attributter og nøkler, og seks relasjoner med 1 eller N og enkel eller dobbel strek på <b>begge</b> sider.</p>" +
      "<p>For fullt hus må BÅT være en svak entitet med identifiserende relasjon til BÅTTYPE, adressene må være sammensatte, porttelefonene et flerverdiattributt, og fakturaen må ha en egen relasjon til kunden som betaler, med datoen på. Skriv antakelsene dine der teksten kan leses på to måter.</p>",

    sjekk: [
      "BÅT har dobbelt rektangel, Eksemplar stiplet understrek og TYPE dobbel rombe",
      "Tall (1 eller N) og strektype på begge sider av alle seks rombene",
      "1 ved KUNDE og dobbel strek ved BÅT i ANSVARLIG",
      "Enkel strek ved BÅTTYPE i TYPE («mange flere båttyper enn båter»)",
      "LIGGER_I er 1-1 med enkel strek på begge sider",
      "Dobbel strek ved FAKTURA i FOR, og en skrevet begrunnelse for strektypen ved ARBEIDSORDRE",
      "Egen relasjon SENDT_TIL mellom FAKTURA og KUNDE, med datoen på romben",
      "Kundenr og Telefonnr understreket hver for seg"
    ],
    kunnskap: [
      {
        tittel: "Entitet, attributt og nøkkel", merke: "kommer ofte",
        eli5: "<p>En entitet er en ting du vil ha et kartotekkort for, som en kunde eller en båt. Attributtene er feltene på kortet. Nøkkelen er feltet som aldri er likt på to kort, som kundenummeret.</p>",
        normal:
          "<p>En <b>entitet</b> (rektangel) er en ting med egen identitet som databasen skal huske. Egenskapene er <b>attributter</b> (ovaler). Et attributt som er unikt for hver entitet, er en <b>nøkkel</b> og understrekes.</p>" +
          "<p>I teksten gir «En kunde identifiseres med kundenummer» entiteten KUNDE med nøkkelen Kundenr. «Kunden skal ha et unikt telefonnummer» gir en nøkkel til, Telefonnr. De understrekes hver for seg, fordi hver av dem alene er nok til å finne kunden.</p>",
        teknisk:
          "<p>Entitetstyper tegnes som rektangler med navn i versaler, attributter som ovaler koblet med enkel strek. Et nøkkelattributt har heltrukken understrek. Har en entitet flere uavhengige nøkler, understrekes hver av dem. To understrekede attributter betyr altså to nøkler, ikke én nøkkel av to deler.</p>" +
          "<p>Seks ting i teksten har egen identitet («identifiseres med», «unik»): kunde, båttype, båt, bås, arbeidsordre og faktura.</p>",
        lenke: { href: "01-er.html#fane=attributter", tekst: "Attributter og nøkler i teorien →" }
      },
      {
        tittel: "Sammensatt attributt og flerverdiattributt", merke: "kommer ofte",
        eli5: "<p>En adresse er ett felt med tre små rubrikker inni: gate, nummer og postnummer. Det er et sammensatt attributt. Ekstra telefonnumre er en liste med plass til mange. Det er et flerverdiattributt.</p>",
        normal:
          "<p>Et <b>sammensatt attributt</b> er en oval med egne små ovaler under seg. Postadresse og Fakturaadresse er begge satt sammen av Gatenavn, Gatenr og Postnr. Et <b>flerverdiattributt</b> kan ha mange verdier for én entitet og tegnes som dobbel oval. Porttelefonene («en eller flere andre telefonnummer») er et slikt.</p>" + F("h25-er-kunde"),
        teknisk:
          "<p>Sammensatt: forelderoval med barneovaler. Ved realisering blir bare bladene kolonner. Flerverdi: dobbel oval. Den kan ikke være nøkkel og blir en egen tabell ved realisering.</p>" +
          "<p>Teksten sier at de ekstra numrene er «knyttet til kunden, ikke til båten», så ovalen henger på KUNDE. Attributtypene er et eget punkt i sensorveiledningen (1–2 p).</p>",
        lenke: { href: "01-er.html#fane=attributter", tekst: "Sammensatte og flerverdiattributter →" }
      },
      {
        tittel: "Relasjon og kardinalitet: hvor står tallet?", merke: "kommer ofte",
        eli5: "<p>Tallet ved en boks svarer på: hvor mange slike kan den andre siden ha? En båt har bare én ansvarlig kunde, så det står 1 ved KUNDE.</p>",
        normal:
          "<p>En <b>relasjon</b> (rombe) kobler entiteter. På hver strek står en <b>kardinalitet</b>, 1 eller N. Tallet ved en entitet sier hvor mange av <i>den</i> entiteten én forekomst på den andre siden kan kobles til.</p>" +
          "<p>«Dersom en båt er registrert, må den ha en unik kunde som står som ansvarlig» betyr at én båt har høyst én kunde: 1 ved KUNDE. En kunde kan ha mange båter: N ved BÅT.</p>" + F("h25-er-ansvarlig"),
        teknisk:
          "<p>Kardinaliteten er den øvre grensen og skrives bare som 1 eller N (M). Les alltid fra den andre siden: velg én BÅT og spør hvor mange KUNDE den kan ha. Svaret skrives ved KUNDE.</p>" +
          "<p>Her er ANSVARLIG, TYPE, VEDLIKEHOLD og SENDT_TIL 1-N, mens LIGGER_I og FOR er 1-1. Kardinalitet og deltakelse skal stå på begge sider av hver rombe. Tidligere sensorveiledninger trekker 1 poeng per feil og 2 når de mangler helt.</p>",
        lenke: { href: "01-er.html#fane=relasjoner", tekst: "Relasjoner og kardinalitet →" }
      },
      {
        tittel: "Total og partiell deltakelse: dobbel eller enkel strek", merke: "kommer ofte",
        eli5: "<p>Dobbel strek betyr «må være med». Hver båt må ha en ansvarlig, så BÅT har dobbel strek til ANSVARLIG. En kunde kan godt være uten båt, så KUNDE har enkel strek.</p>",
        normal:
          "<p>Deltakelsen er den nedre grensen. <b>Total</b> (dobbel strek) betyr at hver forekomst må være med minst én gang. <b>Partiell</b> (enkel strek) betyr at den kan stå utenfor.</p>" +
          "<p>Signalord: «må», «nøyaktig én», «alltid» gir total. «kan», «hvis», «kan være tom», «uten» gir partiell. «En kunde uten en båt kan være registrert» gir enkel strek ved KUNDE i ANSVARLIG. «må den ha en unik kunde» gir dobbel strek ved BÅT.</p>",
        teknisk:
          "<p>«Nøyaktig én» er total deltakelse pluss 1. Den doble streken står mellom romben og entiteten som må delta. Spør alltid «hvem må?»: i «Hvis båten ligger i firmaets havn» er det båten som kan stå utenfor (enkel strek ved BÅT i LIGGER_I), og i «En bås kan være tom» er det båsen.</p>" +
          "<p>Når teksten ikke sier noe, er partiell det trygge valget. Skriv da antakelsen på arket.</p>",
        lenke: { href: "01-er.html#fane=relasjoner", tekst: "Total og partiell deltakelse →" }
      },
      {
        tittel: "Svak entitet og identifiserende relasjon", merke: "kommer ofte",
        eli5: "<p>«Eksemplar 1» betyr ingenting alene, for det finnes både en BE6 nr. 1 og en snekke nr. 1. Først sammen med båttypen blir det én bestemt båt. Da er BÅT svak: den låner identiteten sin fra BÅTTYPE.</p>",
        normal:
          "<p>«En båt identifiseres med båttype og eksemplar» er det klassiske tegnet på en <b>svak entitet</b>. BÅT tegnes med dobbelt rektangel, Eksemplar er <b>svak nøkkel</b> (stiplet understrek), og relasjonen TYPE til BÅTTYPE er <b>identifiserende</b> (dobbel rombe). BÅTTYPE er den identifiserende entiteten.</p>" + F("h25-er-svak-tabell"),
        teknisk:
          "<p>En svak entitet har ingen nøkkel alene. Den svake nøkkelen er bare unik innen én forekomst av den identifiserende entiteten. I den identifiserende relasjonen har den svake entiteten alltid total deltakelse, og det står 1 ved den identifiserende entiteten.</p>" +
          "<p>Alle tre markeringene trengs: dobbelt rektangel, dobbel rombe og stiplet understrek. Tidligere sensorveiledninger trekker for hver som mangler. BÅTTYPE er partiell i TYPE fordi det «alltid» finnes «mange flere båttyper i databasen enn båter».</p>",
        lenke: { href: "01-er.html#fane=svake", tekst: "Svake entiteter →" }
      },
      {
        tittel: "Attributt på relasjonen", merke: "eksamensbasert",
        eli5: "<p>Datoen en faktura ble sendt hører ikke til fakturaen alene eller kunden alene. Den hører til selve sendingen, altså streken mellom dem.</p>",
        normal:
          "<p>Et attributt kan henge på en rombe når verdien beskriver koblingen. «Det registreres så dato for når faktura og tilhørende arbeidsordre sendes til kunden» handler om utsendingen, så Dato henger på SENDT_TIL.</p>" +
          "<p>Fordi SENDT_TIL er 1-N med N ved FAKTURA, kunne datoen også stått på FAKTURA. Den havner der uansett når modellen realiseres.</p>",
        teknisk:
          "<p>Et relasjonsattributt er en oval koblet til romben, og det kan aldri være nøkkel. Ved 1-N følger det med fremmednøkkelen til N-siden ved realisering (i 1.2 blir det kolonnen Dato_sendt i Faktura). Ved M-N må det ligge på relasjonen.</p>",
        lenke: { href: "01-er.html#fane=relasjoner", tekst: "Attributter på relasjoner →" }
      },
      {
        tittel: "En ny rolle trenger en egen relasjon", merke: "eksamensbasert",
        eli5: "<p>Den som betaler regningen er ikke alltid den som eier båten. Da kan du ikke finne betaleren ved å gå via båten. Du må tegne en egen strek fra fakturaen til kunden.</p>",
        normal:
          "<p>Det er fristende å hoppe over en relasjon hvis du kan gå en omvei i diagrammet. FAKTURA → ARBEIDSORDRE → BÅT → KUNDE gir eieren. Men teksten sier at mottakeren «trenger ikke være båtens eier». Derfor trengs SENDT_TIL direkte mellom FAKTURA og KUNDE.</p>",
        teknisk:
          "<p>En sti gjennom diagrammet gir bare den koblingen den beskriver. Når teksten nevner en ny rolle (betaler) som kan være en annen forekomst enn den stien gir (eier), trengs en egen relasjon. Samme regel gjelder andre veien: del aldri én entitet i to fordi den har to roller. Bruk heller to relasjoner til samme entitet.</p>",
        lenke: { href: "01-er.html#fane=tekst-til-diagram", tekst: "Fra tekst til diagram →" }
      }
    ],

    oppskrift: [
      "Les teksten og merk alle substantiv med egen identitet («identifiseres med», «unik», «register over»). De blir entiteter.",
      "Gi hver entitet attributtene og nøkkelen. Se etter «satt sammen av» (sammensatt), «en eller flere» (flerverdi) og «unik» (ekstra nøkkel, understreket for seg).",
      "Se etter svake entiteter: «identifiseres med X og Y» der X er en annen entitet. Tegn dobbelt rektangel, dobbel rombe og stiplet understrek på den svake nøkkelen.",
      "Finn relasjonene: verb mellom to entiteter («ligger i», «gjelder for», «sendes til»). Spør om en ny rolle (betaler, eier) krever en egen relasjon.",
      "Kardinalitet: for hver strek, velg én forekomst på den andre siden og spør «hvor mange av denne kan den ha?». Skriv 1 eller N ved denne entiteten.",
      "Deltakelse: for hver strek, spør «må hver forekomst være med?». Ja gir dobbel strek. Bruk signalordene «må», «nøyaktig», «kan», «hvis», «tom».",
      "Legg attributter som beskriver selve koblingen (en dato for sending, en rolle) på romben.",
      "Sjekk at hver rombe har tall og strektype på begge sider, og skriv antakelsene som korte kommentarer på arket."
    ],

    demoer: [
      { type: "erSteg", tittel: "ER-modellen bygget bit for bit",
        tekst: "<p>Samme rekkefølge som kursets oppskrift: først entitetene som har egen nøkkel, med attributter. Så den svake entiteten med sin identifiserende relasjon. Så de andre relasjonene. Til slutt tall (1 eller N) og strek (enkel eller dobbel) for én rombe om gangen. Hver forklaring sier hva teksten sier, hva det betyr og hva som er tegnet. " + KILDE_TEKST + "</p>",
        tekstEli5: "<p>Her bygger vi tegningen litt om gangen, som en legomodell etter oppskrift. Først boksene, så den spesielle båtboksen, så koblingene, og til slutt tallene og strekene. Den grønne setningen øverst viser hvor i oppgaveteksten hver bit kommer fra. " + KILDE_TEKST + "</p>",
        steg: ER_STEG }
    ],

    losning: [
      { tittel: "Entitetene og nøklene",
        eli5: "<p>Let i teksten etter ting som har sitt eget nummer eller navn som aldri er likt for to. Hver slik ting blir en boks, og nummeret blir nøkkelen (det som gjør hver ting unik).</p>",
        html:
          "<p>Gå gjennom teksten og noter alt som har egen identitet. Hver linje under er én setning og det den gir.</p>" +
          tab(["Teksten sier", "Det gir"], [
            ["«En kunde identifiseres med kundenummer»", "KUNDE, nøkkel Kundenr, attributtet Navn"],
            ["«Kunden skal ha et unikt telefonnummer»", "Telefonnr, understreket for seg som nøkkel nr. 2"],
            ["«En båttype er identifisert ved et kortnavn»", "BÅTTYPE, nøkkel Kortnavn, attributtene Modell og Typebetegnelse"],
            ["«En båt identifiseres med båttype og eksemplar»", "BÅT som svak entitet, Eksemplar som svak nøkkel"],
            ["«Båsen identifiseres med et nummer»", "BÅS, nøkkel Nummer, attributtene Bredde og Dybde"],
            ["«en unik arbeidsordre, identifisert med et ordrenummer»", "ARBEIDSORDRE, nøkkel Ordrenr, attributtet Beskrivelse"],
            ["«en faktura med unikt fakturanummer og fakturabeløp»", "FAKTURA, nøkkel Fakturanr, attributtet Beløp"]
          ]) +
          "<p>BÅS er en entitet og ikke et attributt på BÅT, fordi den har egen nøkkel og egne attributter og kan finnes uten båt.</p>" },
      { tittel: "Attributtene på KUNDE",
        eli5: "<p>Adressene er felt med tre små rubrikker inni (sammensatte attributter). Portnumrene er en liste med plass til mange (dobbel oval), og de hører til kunden, ikke båten.</p>",
        html:
          "<p>Postadresse og Fakturaadresse er sammensatte attributter med delene Gatenavn, Gatenr og Postnr. Porttelefon er et flerverdiattributt (dobbel oval) fordi kunden kan ha «en eller flere» slike numre. Den henger på KUNDE, siden teksten sier at numrene er knyttet til kunden og ikke til båten.</p>" + F("h25-er-kunde") },
      { tittel: "BÅT er svak, identifisert gjennom BÅTTYPE",
        eli5: "<p>Båten heter bare «nr. 1» innen sin båttype, så den låner navnet fra båttypen. Den er svak: dobbel kant på boksen, stiplet strek under Eksemplar og dobbel rombe på koblingen TYPE.</p>",
        html:
          "<p>Eksemplar skiller bare båter av samme type, så den er ikke unik alene. BÅT blir svak entitet (dobbelt rektangel), Eksemplar svak nøkkel (stiplet understrek) og TYPE identifiserende relasjon (dobbel rombe). Ved TYPE står 1 og enkel strek ved BÅTTYPE, N og dobbel strek ved BÅT.</p>" },
      { tittel: "Relasjonene og kardinalitetene",
        eli5: "<p>For hver kobling holder du én ting på den ene siden og spør: hvor mange kan den ha på den andre siden? Svaret, 1 eller N, skrives ved den andre siden.</p>",
        html:
          tab(["Relasjon", "Setningen", "Kardinalitet"], [
            ["ANSVARLIG (KUNDE, BÅT)", "«må den ha en unik kunde som står som ansvarlig»", "1 ved KUNDE, N ved BÅT"],
            ["TYPE (BÅTTYPE, BÅT)", "«én (og bare én) båttype. Flere båter kan ha samme båttype»", "1 ved BÅTTYPE, N ved BÅT"],
            ["LIGGER_I (BÅT, BÅS)", "«En bås kan være tom eller ha én båt, men ikke flere båter på samme tid»", "1 ved BÅT, 1 ved BÅS"],
            ["VEDLIKEHOLD (BÅT, ARBEIDSORDRE)", "«gjelder bare for én båt»", "1 ved BÅT, N ved ARBEIDSORDRE"],
            ["FOR (ARBEIDSORDRE, FAKTURA)", "«nøyaktig én faktura, og hver faktura hører til nøyaktig én arbeidsordre»", "1 ved ARBEIDSORDRE, 1 ved FAKTURA"],
            ["SENDT_TIL (KUNDE, FAKTURA), med Dato", "«sendes til kunden som skal betale fakturaen (det trenger ikke være båtens eier)»", "1 ved KUNDE, N ved FAKTURA"]
          ]) +
          "<p>Husk lesemåten: tallet ved en entitet sier hvor mange av den én forekomst på den andre siden kan ha.</p>" },
      { tittel: "Deltakelsen, strek for strek",
        eli5: "<p>For hver strek spør du: må hver slik ting være med? Ja gir dobbel strek, nei gir enkel. Ordene «må» og «nøyaktig» peker mot dobbel, mens «kan», «hvis» og «tom» peker mot enkel.</p>",
        html:
          tab(["Strek", "Type", "Hvorfor"], [
            ["BÅT i ANSVARLIG", "dobbel", "«må den ha en unik kunde»"],
            ["KUNDE i ANSVARLIG", "enkel", "«En kunde uten en båt kan være registrert»"],
            ["BÅT i TYPE", "dobbel", "svak entitet, og «må … være registrert med én (og bare én) båttype»"],
            ["BÅTTYPE i TYPE", "enkel", "«alltid … mange flere båttyper i databasen enn båter»"],
            ["BÅT i LIGGER_I", "enkel", "«Hvis båten ligger i firmaets havn»"],
            ["BÅS i LIGGER_I", "enkel", "«En bås kan være tom»"],
            ["ARBEIDSORDRE i VEDLIKEHOLD", "dobbel", "en ordre gjelder alltid én båt"],
            ["BÅT i VEDLIKEHOLD", "enkel", "en båt trenger ingen arbeidsordre"],
            ["FAKTURA i FOR", "dobbel", "«hver faktura hører til nøyaktig én arbeidsordre»"],
            ["ARBEIDSORDRE i FOR", "enkel (valg)", "se neste steg"],
            ["KUNDE i SENDT_TIL", "enkel", "ikke alle kunder har fått faktura"],
            ["FAKTURA i SENDT_TIL", "enkel (valg)", "se neste steg"]
          ]) },
      { tittel: "To valg du må begrunne: FOR og SENDT_TIL",
        eli5: "<p>To steder kan teksten leses på to måter. Jobben finnes før regningen, og regningen finnes før den sendes. Vi velger enkel strek begge steder og skriver én setning om hvorfor på arket.</p>",
        html:
          "<p><b>ARBEIDSORDRE i FOR.</b> Ordrett gir «Hver arbeidsordre gir opphav til nøyaktig én faktura» total deltakelse. Men ordren opprettes når vedlikeholdet avtales, og fakturaen «Når vedlikeholdet er ferdig». I tiden mellom finnes ordren uten faktura. Derfor velger vi partiell, slik sensors figur gjør. Total er også forsvarlig hvis du skriver at du leser teksten bokstavelig. Da er FOR total på begge sider, og i 1.2 kan Arbeidsordre og Faktura slås sammen.</p>" +
          "<p><b>FAKTURA i SENDT_TIL.</b> «Det registreres så dato for når faktura … sendes». Ordet «så» viser at fakturaen finnes før den sendes, så den er partiell her. KUNDE er partiell fordi ikke alle kunder har fått faktura.</p>" +
          "<p>Skriv begge tolkningene som én linje hver på arket. Det er nettopp slike begrunnelser som skiller et fullt svar fra et nesten fullt.</p>" },
      { tittel: "Den ferdige modellen",
        eli5: "<p>Sjekk at alle seks boksene og alle seks rombene er med, og at alle tolv strekene har tall og riktig strek.</p>",
        html: F("h25-er-svar") +
          "<p>Sjekkliste før du leverer: seks entiteter, BÅT med dobbelt rektangel og stiplet Eksemplar, TYPE med dobbel rombe, to understrekede nøkler på KUNDE, to sammensatte adresser, dobbel oval for Porttelefon, Dato på SENDT_TIL, og tall og strektype på alle tolv strekene.</p>" }
    ],

    provSelv: [
      { type: "bucket", tittel: "Dobbel eller enkel strek?",
        spec: {
          id: "h25-1-1-deltakelse", mode: "bucket",
          prompt: "<p>Legg hver side av hver relasjon i riktig bøtte. Tenk på setningen i oppgaveteksten som avgjør det.</p>",
          zones: [{ id: "tot", label: "Total (dobbel strek)" }, { id: "par", label: "Partiell (enkel strek)" }],
          items: [
            { id: "a1", html: "BÅT i ANSVARLIG", explain: "«må den ha en unik kunde»: hver båt må ha en ansvarlig." },
            { id: "a2", html: "KUNDE i ANSVARLIG", explain: "«En kunde uten en båt kan være registrert»." },
            { id: "t1", html: "BÅT i TYPE", explain: "Svak entitet er alltid total i den identifiserende relasjonen." },
            { id: "t2", html: "BÅTTYPE i TYPE", explain: "Det finnes alltid mange flere båttyper enn båter." },
            { id: "l1", html: "BÅT i LIGGER_I", explain: "«Hvis båten ligger i firmaets havn»: ikke alle gjør det." },
            { id: "l2", html: "BÅS i LIGGER_I", explain: "«En bås kan være tom»." },
            { id: "v1", html: "ARBEIDSORDRE i VEDLIKEHOLD", explain: "En arbeidsordre gjelder alltid én båt." },
            { id: "v2", html: "BÅT i VEDLIKEHOLD", explain: "En båt trenger ingen arbeidsordre." },
            { id: "f1", html: "FAKTURA i FOR", explain: "«hver faktura hører til nøyaktig én arbeidsordre»." },
            { id: "f2", html: "ARBEIDSORDRE i FOR", explain: "Vi velger partiell fordi ordren finnes før fakturaen. Total godtas også hvis du skriver at du leser «nøyaktig én faktura» bokstavelig." },
            { id: "s1", html: "KUNDE i SENDT_TIL", explain: "Ikke alle kunder har fått en faktura." },
            { id: "s2", html: "FAKTURA i SENDT_TIL", explain: "Fakturaen lages før den sendes («Det registreres så dato …»). Total godtas med en skrevet antakelse." }
          ],
          answer: { a1: "tot", a2: "par", t1: "tot", t2: "par", l1: "par", l2: "par", v1: "tot", v2: "par", f1: "tot", f2: "par", s1: "par", s2: "par" },
          godta: { f2: ["tot"], s2: ["tot"] },
          kilde: [K("UiO IN2090 H2025 oppgave 1.1 og sensorveiledningens figur"), K("Forelesning 05-02, total og partiell deltakelse")]
        } },
      { type: "match", tittel: "Hvilken setning gir hva?",
        spec: {
          id: "h25-1-1-setning", mode: "match",
          prompt: "<p>Koble hver setning fra oppgaveteksten til ER-elementet den gir.</p>",
          poolLabel: "Setninger",
          zones: [
            { id: "z1", label: "Telefonnr understreket som ekstra nøkkel" },
            { id: "z2", label: "Porttelefon som dobbel oval på KUNDE" },
            { id: "z3", label: "To sammensatte adresser" },
            { id: "z4", label: "BÅT svak, TYPE med dobbel rombe" },
            { id: "z5", label: "Enkel strek ved BÅTTYPE i TYPE" },
            { id: "z6", label: "Enkel strek ved BÅS i LIGGER_I" },
            { id: "z7", label: "1 ved BÅT i LIGGER_I" },
            { id: "z8", label: "Egen relasjon SENDT_TIL fra FAKTURA til KUNDE" },
            { id: "z9", label: "Enkel strek ved KUNDE i ANSVARLIG" }
          ],
          items: [
            { id: "i1", html: "«Kunden skal ha et unikt telefonnummer»" },
            { id: "i2", html: "«en eller flere andre telefonnummer … knyttet til kunden»" },
            { id: "i3", html: "«satt sammen av gatenavn, gatenummer, og postnummer»" },
            { id: "i4", html: "«En båt identifiseres med båttype og eksemplar»" },
            { id: "i5", html: "«mange flere båttyper i databasen enn båter»" },
            { id: "i6", html: "«En bås kan være tom»" },
            { id: "i7", html: "«ikke flere båter på samme tid»", explain: "En bås har høyst én båt. Tallet ved BÅT sier hvor mange båter én bås kan ha." },
            { id: "i8", html: "«det trenger ikke være båtens eier»" },
            { id: "i9", html: "«En kunde uten en båt kan være registrert»" }
          ],
          answer: { i1: "z1", i2: "z2", i3: "z3", i4: "z4", i5: "z5", i6: "z6", i7: "z7", i8: "z8", i9: "z9" },
          kilde: [K("UiO IN2090 H2025 oppgave 1.1")]
        } }
    ],

    lfEli5: "<p>Løsningsforslaget er bare en ferdig tegning uten forklaring. Det sier ikke hvilken setning som gir hvilket tall eller hvilken strek. Det sier heller ikke hvorfor jobben og regningen har enkel strek der teksten kunne leses på to måter. Derfor har vi skrevet forklaringene over.</p>",
    lf:
      "<ul>" +
      "<li><b>Ingen begrunnelser.</b> Løsningsforslaget er bare en figur. Det viser ikke hvilken setning som gir hvilket tall eller hvilken dobbel strek. Tabellene i løsningen over fyller det hullet.</li>" +
      "<li><b>ARBEIDSORDRE i FOR.</b> Teksten sier at hver arbeidsordre gir «nøyaktig én faktura», men figuren har enkel strek ved ARBEIDSORDRE uten å si hvorfor. Valget kan forsvares fordi ordren finnes før fakturaen. Vi skriver begrunnelsen og mener at total også bør godtas når den er begrunnet.</li>" +
      "<li><b>SENDT_TIL.</b> Figuren har FAKTURA partiell uten forklaring. Grunnen er at fakturaen lages før den sendes. Den sier heller ikke hvorfor relasjonen trengs i det hele tatt: betaleren trenger ikke være eieren, så omveien via BÅT holder ikke.</li>" +
      "<li><b>BÅTTYPE partiell og Telefonnr som nøkkel.</b> Figuren gjør begge deler riktig, men kobler dem ikke til teksten. «mange flere båttyper … enn båter» er signalet for enkel strek, og «unikt» er grunnen til den ekstra understreken.</li>" +
      "<li><b>Poengene.</b> Spennene i sensorveiledningen summerer til 9–13 av 18 poeng. Hvordan resten fordeles, står ikke. Regn med at svak entitet, kardinaliteter og deltakelse på alle sider teller tungt, og at «store feil» kan gi maks 5–6 poeng.</li>" +
      "<li><b>Ordbruk.</b> Kursets ord er <i>svak nøkkel</i> for Eksemplar og <i>identifiserende entitet</i> for BÅTTYPE. Vi bruker dem gjennomgående.</li>" +
      "</ul>",

    feil: [
      "BÅT tegnet som vanlig entitet med Eksemplar som nøkkel. Eksemplar er bare unik innen én båttype, så BÅT er svak. Mangler dobbelt rektangel, dobbel rombe eller stiplet understrek, trekkes det for hver.",
      "Tallet på feil side. Tallet ved KUNDE i ANSVARLIG er 1, fordi én båt har høyst én ansvarlig kunde. Les alltid fra den andre siden.",
      "Kardinalitet eller strektype bare på én side av romben. Begge sider skal ha begge deler.",
      "Betaleren funnet via båten. Teksten sier at mottakeren ikke trenger å være eieren, så FAKTURA trenger sin egen relasjon til KUNDE.",
      "Porttelefon på BÅT eller som vanlig attributt. Den er et flerverdiattributt på KUNDE.",
      "Telefonnr som vanlig attributt, eller Kundenr og Telefonnr tolket som én nøkkel av to deler. De er to separate nøkler.",
      "Bås som attributt på BÅT. Båsen har egen nøkkel, egne attributter og kan stå tom, så den er en entitet."
    ],

    relatert: [
      { href: "01-er.html#fane=tekst-til-diagram", tekst: "ER: fra tekst til diagram" },
      { href: "01-er.html#fane=svake", tekst: "ER: svake entiteter" },
      { href: "01-er.html#fane=relasjoner", tekst: "ER: relasjoner, kardinalitet og deltakelse" },
      { href: "01-er.html#fane=eksamen", tekst: "ER: eksamensoppgaver" }
    ]
  };

  /* ================================================================
     1.2 Realisering
     ================================================================ */
  var SKJEMA12 =
    "Kunde(Kundenr, Navn, Telefonnr,\n" +
    "      Post_gatenavn, Post_gatenr, Post_postnr,\n" +
    "      Faktura_gatenavn, Faktura_gatenr, Faktura_postnr)\n" +
    "  KN: {Kundenr}, {Telefonnr}   PN: {Kundenr}\n" +
    "Båttype(Kortnavn, Modell, Typebetegnelse)\n" +
    "  KN: {Kortnavn}   PN: {Kortnavn}\n" +
    "Bås(Nummer, Bredde, Dybde)\n" +
    "  KN: {Nummer}   PN: {Nummer}\n" +
    "Arbeidsordre(Ordrenr, Beskrivelse, Kortnavn, Eksemplar)\n" +
    "  KN: {Ordrenr}   PN: {Ordrenr}\n" +
    "  FN: (Kortnavn, Eksemplar) → Båt(Kortnavn, Eksemplar)\n" +
    "Faktura(Fakturanr, Beløp, Ordrenr, Betaler, Dato_sendt)\n" +
    "  KN: {Fakturanr}, {Ordrenr}   PN: {Fakturanr}\n" +
    "  FN: Ordrenr → Arbeidsordre(Ordrenr)\n" +
    "  FN: Betaler → Kunde(Kundenr)\n" +
    "Båt(Kortnavn, Eksemplar, Kundenr, Båsnr)\n" +
    "  KN: {Kortnavn, Eksemplar}   PN: {Kortnavn, Eksemplar}\n" +
    "  FN: Kortnavn → Båttype(Kortnavn)\n" +
    "  FN: Kundenr → Kunde(Kundenr)\n" +
    "  FN: Båsnr → Bås(Nummer)\n" +
    "Porttelefon(Kundenr, Porttelefonnr)\n" +
    "  KN: {Kundenr, Porttelefonnr}   PN: {Kundenr, Porttelefonnr}\n" +
    "  FN: Kundenr → Kunde(Kundenr)";

  /* Eksempelrader som vokser med stegene */
  function pk(n) { return { navn: n, pk: true }; }
  function fk(n, t, erPk) { return { navn: n, fk: t, pk: !!erPk }; }
  var KUNDE_T = { navn: "Kunde",
    kolonner: [pk("Kundenr"), "Navn", "Telefonnr", "Post_gatenavn", "Post_gatenr", "Post_postnr", "Faktura_gatenavn", "Faktura_gatenr", "Faktura_postnr"],
    rader: [
      [101, "Kari", "90011111", "Strandveien", "4", "1350", "Strandveien", "4", "1350"],
      [102, "Per", "90022222", "Storgata", "10", "0150", "Bryggeveien", "2", "1350"],
      [103, "Liv", "90033333", "Fjordveien", "8", "1350", "Fjordveien", "8", "1350"],
      [104, "Ola", "90044444", "Kaigata", "1", "5003", "Kaigata", "1", "5003"]] };
  var BATTYPE_T = { navn: "Båttype", kolonner: [pk("Kortnavn"), "Modell", "Typebetegnelse"],
    rader: [["BE6", "BRIG EAGLE 6", "RIB"], ["SN5", "SNEKKE 5", "Snekke"], ["XR9", "XR 9", "Seilbåt"]] };
  var BAS_T = { navn: "Bås", kolonner: [pk("Nummer"), "Bredde", "Dybde"], rader: [[7, 3.0, 1.5], [12, 3.5, 2.0], [15, 4.0, 2.5]] };
  var ORDRE_RADER = [[801, "Bunnstoff", "BE6", 1], [802, "Motorservice", "SN5", 1], [803, "Ny propell", "BE6", 2], [804, "Vinterlagring", "SN5", 1]];
  var FAKT_RADER = [[9001, 4500, 801, 101, "2025-11-02"], [9002, 3200, 802, 102, "2025-11-20"], [9003, 2100, 803, null, null]];
  var BAT_RADER = [["BE6", 1, 101, 12], ["BE6", 2, 103, null], ["SN5", 1, 101, 7], ["SN5", 2, 104, null]];
  function kutt(rader, n) { return rader.map(function (r) { return r.slice(0, n); }); }
  function ny(navn) { var o = {}; navn.forEach(function (n) { o[n] = "new"; }); return { kolonner: o }; }

  var ARB_T0 = { navn: "Arbeidsordre", kolonner: [pk("Ordrenr"), "Beskrivelse"], rader: kutt(ORDRE_RADER, 2) };
  var FAKT_T0 = { navn: "Faktura", kolonner: [pk("Fakturanr"), "Beløp"], rader: kutt(FAKT_RADER, 2) };
  var BAT_T0 = { navn: "Båt", kolonner: [fk("Kortnavn", "Båttype", true), pk("Eksemplar")], rader: kutt(BAT_RADER, 2), marks: ny(["Kortnavn", "Eksemplar"]) };
  var FAKT_T1 = { navn: "Faktura", kolonner: [pk("Fakturanr"), "Beløp", fk("Ordrenr", "Arbeidsordre")], rader: kutt(FAKT_RADER, 3), marks: ny(["Ordrenr"]),
    caption: "Ordrenr er unik og aldri NULL: KN" };
  var BAT_T1 = { navn: "Båt", kolonner: [fk("Kortnavn", "Båttype", true), pk("Eksemplar"), fk("Båsnr", "Bås")],
    rader: BAT_RADER.map(function (r) { return [r[0], r[1], r[3]]; }), marks: ny(["Båsnr"]), caption: "NULL der båten ikke ligger i havna" };
  var BAT_T2 = { navn: "Båt", kolonner: [fk("Kortnavn", "Båttype", true), pk("Eksemplar"), fk("Kundenr", "Kunde"), fk("Båsnr", "Bås")],
    rader: BAT_RADER, marks: ny(["Kundenr"]) };
  var ARB_T1 = { navn: "Arbeidsordre", kolonner: [pk("Ordrenr"), "Beskrivelse", fk("Kortnavn", "Båt"), fk("Eksemplar", "Båt")],
    rader: ORDRE_RADER, marks: ny(["Kortnavn", "Eksemplar"]) };
  var FAKT_T2 = { navn: "Faktura", kolonner: [pk("Fakturanr"), "Beløp", fk("Ordrenr", "Arbeidsordre"), fk("Betaler", "Kunde"), "Dato_sendt"],
    rader: FAKT_RADER, marks: ny(["Betaler", "Dato_sendt"]), caption: "9002: Per betaler for Karis båt. 9003 er ikke sendt ennå." };
  var PORT_T = { navn: "Porttelefon", kolonner: [fk("Kundenr", "Kunde", true), pk("Porttelefonnr")],
    rader: [[101, "41111111"], [101, "41111112"], [103, "43333333"]], marks: ny(["Kundenr", "Porttelefonnr"]) };

  var REAL_STEG = [
    { line: 1, tabell: KUNDE_T,
      tekst: "<b>Vanlig entitet KUNDE.</b> Den blir en tabell. De sammensatte adressene gir bare bladene, med prefiks så de to adressene ikke får like kolonnenavn. Begge nøklene blir KN, og vi velger Kundenr som PN fordi et kundenummer ikke endrer seg. Porttelefon venter til flerverdisteget." },
    { line: 5, tabell: BATTYPE_T,
      tekst: "<b>Vanlig entitet BÅTTYPE.</b> Kortnavn er nøkkelen og blir KN og PN. XR9 har ingen båt, og det er helt i orden." },
    { line: 7, tabell: BAS_T,
      tekst: "<b>Vanlig entitet BÅS.</b> Nummer blir KN og PN." },
    { line: 9, tabell: ARB_T0,
      tekst: "<b>Vanlig entitet ARBEIDSORDRE.</b> Foreløpig bare Ordrenr og Beskrivelse. FN-en til båten kommer i 1-N-steget." },
    { line: 12, tabell: FAKT_T0,
      tekst: "<b>Vanlig entitet FAKTURA.</b> Fakturanr og Beløp. FN-ene kommer med 1-1- og 1-N-stegene." },
    { line: 16, tabell: BAT_T0,
      tekst: "<b>Svak entitet BÅT.</b> Den får PN-en til den identifiserende entiteten (Kortnavn) og legger til den svake nøkkelen: PN = {Kortnavn, Eksemplar}. Kortnavn er også FN til Båttype. Det er hele realiseringen av TYPE, så TYPE får ingen egen tabell." },
    { line: 14, tabell: FAKT_T1,
      tekst: "<b>1-1: FOR.</b> FAKTURA er total, ARBEIDSORDRE partiell. FN-en legges på den totale siden, i Faktura, så den aldri blir NULL. Fordi relasjonen er 1-1, kan ingen ordre ha to fakturaer. Ordrenr blir derfor også KN: {Fakturanr}, {Ordrenr}. Sammenslåing krever total på begge sider, og ordre 804 har ingen faktura ennå." },
    { line: 20, tabell: BAT_T1,
      tekst: "<b>1-1: LIGGER_I.</b> Partiell på begge sider, så NULL kan ikke unngås med en FN. Vi legger Båsnr i Båt. Den skal være unik der den finnes, men er ikke KN siden den kan være NULL. En egen tabell Ligger_i hadde unngått NULL, mot én tabell ekstra." },
    { line: 19, tabell: BAT_T2,
      tekst: "<b>1-N: ANSVARLIG.</b> FN på N-siden: Kundenr i Båt. BÅT er total, så kolonnen er aldri NULL. Kari (101) har to båter, og det går fint fordi FN-en står i båtradene." },
    { line: 11, tabell: ARB_T1,
      tekst: "<b>1-N: VEDLIKEHOLD.</b> FN på N-siden: Arbeidsordre peker på båten. Båt har en sammensatt PN, så FN-en er også sammensatt: (Kortnavn, Eksemplar). Bare Kortnavn ville pekt på en båttype, ikke en båt." },
    { line: 15, tabell: FAKT_T2,
      tekst: "<b>1-N: SENDT_TIL.</b> FN på N-siden (FAKTURA): Betaler → Kunde. Relasjonsattributtet Dato følger med og blir Dato_sendt. Begge er NULL til fakturaen er sendt, siden FAKTURA er partiell her. Vi kaller kolonnen Betaler så den ikke forveksles med eierens Kundenr." },
    { line: 21, tabell: PORT_T,
      tekst: "<b>Flerverdi: Porttelefon.</b> Egen tabell med kundens PN og verdien. En kunde kan ha mange numre, så KN = begge kolonnene. Kundenr er FN til Kunde. Nå er hele skjemaet ferdig." }
  ];

  H.oppg["1-2"] = {
    kortEli5: "<p>Nå skal tegningen fra 1.1 gjøres om til tabeller, omtrent som ark i et regneark. Hver tabell får kolonner og en primærnøkkel (PN, det som gjør hver rad unik). Andre kolonner som også er unike, er kandidatnøkler (KN), og en fremmednøkkel (FN) er en kolonne som peker til en rad i en annen tabell.</p>",
    kort:
      "<p>Gjør ER-modellen fra 1.1 om til tabeller. For hver tabell oppgir du kolonnene, KN, PN og FN.</p>" +
      "<p>For fullt hus: riktige Kunde, Båttype og Båt (Båt med sammensatt PN), Porttelefon i egen tabell, og de fire FN-ene Båt → Kunde, Båt → Båttype, Arbeidsordre → Båt og Faktura → Arbeidsordre. Skriv én linje begrunnelse per valg, og bruk de samme navnene overalt.</p>",

    sjekk: [
      "Båt har PN {Kortnavn, Eksemplar}, og TYPE har ingen egen tabell",
      "FN fra Arbeidsordre til Båt er sammensatt: (Kortnavn, Eksemplar)",
      "Faktura.Ordrenr er KN (FOR er 1-1 og FAKTURA er total)",
      "Kunde har KN {Kundenr} og {Telefonnr}, og adressene er flatet ut med prefiks",
      "Dato fra SENDT_TIL står i Faktura sammen med FN-en til betaleren",
      "Samme navn i tabellhodet og i KN/PN/FN-linjene",
      "Én linje begrunnelse for FOR, LIGGER_I og SENDT_TIL"
    ],
    kunnskap: [
      {
        tittel: "Realiseringen går i fast rekkefølge", merke: "kommer ofte",
        eli5: "<p>Du pakker om tegningen til tabeller i en fast rekkefølge, som en oppskrift: først boksene, så pilene, til slutt listene.</p>",
        normal:
          "<p>Kurset gjør det alltid i samme rekkefølge: vanlige entiteter, svake entiteter, 1-1, 1-N, M-N, flerverdiattributter og til slutt relasjoner med tre eller flere entiteter. Målet er færrest mulig tabeller og færrest mulig NULL-verdier.</p>" +
          "<p>Her blir det sju tabeller: fem vanlige entiteter, én svak (Båt) og én for flerverdiattributtet (Porttelefon). Relasjonene blir FN-er, ingen egne tabeller.</p>",
        teknisk:
          "<p>Rekkefølgen sikrer at PN-en til en tabell finnes før noen peker på den. Utledbare attributter droppes, flerverdiattributter venter til sitt eget steg. Hver nøkkel i ER blir en KN, og du velger én av dem som PN.</p>",
        lenke: { href: "02-realisering.html#fane=algoritmen", tekst: "Realiseringsalgoritmen →" }
      },
      {
        tittel: "Vanlig entitet, sammensatt attributt og flerverdi", merke: "kommer ofte",
        eli5: "<p>En boks blir en tabell. En adresse med tre rubrikker blir tre kolonner. En liste med mange telefonnumre får sin egen lille tabell, for én celle kan bare ha én verdi.</p>",
        normal:
          "<p>KUNDE blir tabellen Kunde. Av de sammensatte adressene blir bare bladene kolonner, og prefiksene Post_ og Faktura_ skiller dem. Kundenr og Telefonnr blir begge KN. Porttelefon blir en egen tabell med Kundenr og nummeret, der begge til sammen er KN.</p>" + F("h25-real-kunde"),
        teknisk:
          "<p>Flerverdi: egen tabell med eierens PN (som også er FN) og verdien. KN = alle kolonnene, fordi både en kunde kan ha mange numre og (i prinsippet) et nummer kan høre til flere kunder. Kall verdien Porttelefonnr, så den ikke forveksles med Telefonnr i Kunde.</p>",
        lenke: { href: "02-realisering.html#fane=flerverdi", tekst: "Flerverdiattributter i realiseringen →" }
      },
      {
        tittel: "Svak entitet: PN = identifiserende PN + svak nøkkel", merke: "kommer ofte",
        eli5: "<p>En båt heter «BE6, nr. 1». Tabellen trenger begge delene for å vite hvilken båt det er, akkurat som en leilighet trenger både gateadresse og leilighetsnummer.</p>",
        normal:
          "<p>Båt får med seg PN-en til den identifiserende entiteten, Kortnavn, og legger til den svake nøkkelen Eksemplar. PN = {Kortnavn, Eksemplar}. Kortnavn er samtidig FN til Båttype.</p>" + F("h25-real-svak"),
        teknisk:
          "<p>Den identifiserende relasjonen er ferdig realisert gjennom denne FN-en og skal ikke få egen tabell (tidligere sensorveiledninger trekker for dobbel realisering). Alt som peker på Båt, trenger en sammensatt FN: (Kortnavn, Eksemplar) → Båt(Kortnavn, Eksemplar).</p>",
        lenke: { href: "02-realisering.html#fane=svake", tekst: "Svake entiteter i realiseringen →" }
      },
      {
        tittel: "1-N: FN på N-siden", merke: "kommer ofte",
        eli5: "<p>En kunde har mange båter, men en båt har én kunde. Det er lett å skrive kundenummeret på hver båtlapp, men umulig å skrive alle båtene på kundelappen.</p>",
        normal:
          "<p>For 1-N legger du FN-en i tabellen på N-siden, for der har hver rad bare én verdi. ANSVARLIG gir Kundenr i Båt. VEDLIKEHOLD gir (Kortnavn, Eksemplar) i Arbeidsordre. SENDT_TIL gir Betaler i Faktura, og relasjonsattributtet Dato blir med som Dato_sendt.</p>",
        teknisk:
          "<p>Er N-siden total, er FN-en NOT NULL (Båt.Kundenr, Arbeidsordre.Kortnavn/Eksemplar). Er den partiell, kan den være NULL (Faktura.Betaler før sending). Alternativet er en egen tabell med N-sidens PN som PN, men det gir en tabell ekstra og brukes sjelden.</p>",
        lenke: { href: "02-realisering.html#fane=en-til-mange", tekst: "1-N i realiseringen →" }
      },
      {
        tittel: "1-1: FN på den totale siden blir også KN", merke: "kommer ofte",
        eli5: "<p>Hver faktura hører til nøyaktig én ordre, og hver ordre har høyst én faktura. Skriv ordrenummeret på fakturaen, og pass på at det aldri står på to fakturaer.</p>",
        normal:
          "<p>For 1-1 finnes fire valg: slå sammen, FN i den ene tabellen, FN i den andre, eller egen tabell. Sammenslåing går bare når begge sider er totale. Ellers legger du FN-en på den totale siden. Fordi relasjonen er 1-1, er den kolonnen unik, og fordi siden er total, er den aldri NULL. Da er den en KN.</p>" + F("h25-real-faktura-kn"),
        teknisk:
          "<p>FOR: FAKTURA er total, så Ordrenr i Faktura blir KN: {Fakturanr}, {Ordrenr}. LIGGER_I er partiell på begge sider. FN-en Båsnr i Båt er unik når den finnes, men kan være NULL, og blir derfor ikke KN. Det er kursets regel: FN-en i en 1-1 blir KN bare når siden den står i er total.</p>",
        lenke: { href: "02-realisering.html#fane=en-til-en", tekst: "1-1 i realiseringen →" }
      },
      {
        tittel: "Skrivemåten og begrunnelsene", merke: "eksamensbasert",
        eli5: "<p>Skriv tabellen, så hvilke nøkler den har, så hvor den peker. Og skriv én setning om hvorfor du valgte som du gjorde.</p>",
        normal:
          "<p>Skriv <code>Tabell(kolonne, …)</code> og under den <code>KN: {…}, {…}</code>, <code>PN: {…}</code> og <code>FN: kolonne → Tabell(kolonne)</code>. Bruk nøyaktig de samme navnene i nøkkellinjene som i tabellhodet. Skriv én linje begrunnelse for hvert valg som kunne vært gjort annerledes (FOR, LIGGER_I, SENDT_TIL).</p>",
        teknisk:
          "<p>Tidligere sensorveiledninger trekker et halvt poeng per ubegrunnet valg og mer når forklaringen mangler helt. Navnekollisjoner er lette å lage her: Kundenr brukes for eieren i Båt, så betaleren i Faktura bør hete noe annet (Betaler). Pass også på at KN-navnet er det samme som kolonnenavnet (Telefonnr, ikke Hovedtelefon i den ene og Telefonnr i den andre).</p>",
        lenke: { href: "02-realisering.html#fane=hele", tekst: "Et helt eksempel fra start til slutt →" }
      }
    ],

    oppskrift: [
      "Vanlige entiteter: én tabell hver. Enkle attributter blir kolonner, sammensatte gir bare bladene (prefiks ved like navn). Hver nøkkel blir KN, velg én som PN.",
      "Svake entiteter: legg til PN-en til den identifiserende entiteten. PN = den + svak nøkkel, og den er også FN. Den identifiserende relasjonen er da ferdig.",
      "1-1: slå sammen bare hvis begge sider er totale. Ellers FN på den totale siden (blir også KN), eller på én av sidene hvis begge er partielle.",
      "1-N: FN på N-siden. Relasjonsattributter flyttes med.",
      "M-N: egen tabell der PN = de to FN-ene.",
      "Flerverdiattributter: egen tabell med eierens PN og verdien. KN = alle kolonnene.",
      "Skriv KN, PN og FN under hver tabell med samme navn som i tabellhodet. FN mot en sammensatt PN er sammensatt.",
      "Skriv én linje begrunnelse for hvert valg, særlig der du kunne valgt annerledes."
    ],

    demoer: [
      { type: "sqlSteps", tittel: "Skjemaet tabell for tabell, regel for regel",
        tekstEli5: "<p>Her bygger vi tabellene én om gangen. Til venstre står hele listen, og hvert steg viser hvilken linje som lages nå, med noen eksempelrader.</p>",
        tekst: "<p>Til venstre står det ferdige skjemaet. Hvert steg markerer linjen som lages nå, og viser regelen og eksempelrader. Kolonner som er nye i steget, er merket. Radene er våre egne eksempler.</p>",
        sql: SKJEMA12, steg: REAL_STEG },
      { type: "fig", tittel: "LIGGER_I: tre lovlige valg", id: "h25-real-ligger-i" }
    ],

    losning: [
      { tittel: "Vanlige entiteter",
        eli5: "<p>Hver vanlig boks blir en tabell, og nøkkelen blir det som gjør hver rad unik. En adresse med tre rubrikker blir tre kolonner.</p>",
        html:
          "<p>Fem vanlige entiteter blir fem tabeller. Sammensatte adresser gir bladene med prefiks. Hver nøkkel blir KN.</p>" +
          pre("Kunde(Kundenr, Navn, Telefonnr, Post_gatenavn, Post_gatenr, Post_postnr,\n      Faktura_gatenavn, Faktura_gatenr, Faktura_postnr)\n  KN: {Kundenr}, {Telefonnr}\n  PN: {Kundenr}\n\nBåttype(Kortnavn, Modell, Typebetegnelse)\n  KN: {Kortnavn}\n  PN: {Kortnavn}\n\nBås(Nummer, Bredde, Dybde)\n  KN: {Nummer}\n  PN: {Nummer}") +
          "<p>Arbeidsordre(Ordrenr, Beskrivelse) og Faktura(Fakturanr, Beløp) får FN-ene sine i stegene under.</p>" },
      { tittel: "Den svake entiteten Båt",
        eli5: "<p>En båt heter «BE6 nr. 1», så tabellen trenger både Kortnavn og Eksemplar for å vite hvilken båt det er. Kortnavn peker også til båttypen (en fremmednøkkel), og det er hele koblingen TYPE.</p>",
        html:
          pre("Båt(Kortnavn, Eksemplar, …)\n  KN: {Kortnavn, Eksemplar}\n  PN: {Kortnavn, Eksemplar}\n  FN: Kortnavn → Båttype(Kortnavn)") +
          "<p>Begrunnelse: Eksemplar er bare unik innen én båttype, så PN-en må ha med Kortnavn fra den identifiserende entiteten. Denne FN-en er hele realiseringen av TYPE.</p>" },
      { tittel: "1-1: FOR i Faktura, med Ordrenr som KN",
        eli5: "<p>Hver regning hører til én jobb, så regningen får jobbnummeret som en peker. Siden en jobb bare har én regning, kan samme jobbnummer aldri stå to ganger. Det er altså unikt, en kandidatnøkkel (KN).</p>",
        html:
          pre("Faktura(Fakturanr, Beløp, Ordrenr, …)\n  KN: {Fakturanr}, {Ordrenr}\n  PN: {Fakturanr}\n  FN: Ordrenr → Arbeidsordre(Ordrenr)") +
          "<p>Begrunnelse: FAKTURA er total i FOR, så FN-en legges der og blir aldri NULL. FOR er 1-1, så ingen ordre kan ha to fakturaer. Ordrenr er altså unik og aldri NULL, og dermed en KN. Vi slår ikke sammen med Arbeidsordre, fordi en ordre kan finnes uten faktura (ARBEIDSORDRE er partiell).</p>" },
      { tittel: "1-1: LIGGER_I i Båt",
        eli5: "<p>En båt ligger på én plass eller ingen. Vi skriver plassnummeret i båttabellen, og feltet står tomt (NULL) når båten ikke ligger i havna.</p>",
        html:
          pre("Båt(Kortnavn, Eksemplar, Båsnr, …)\n  FN: Båsnr → Bås(Nummer)   -- unik når den ikke er NULL") +
          "<p>Begrunnelse: begge sider er partielle, så NULL kan ikke unngås med en FN. Vi velger Båt fordi det er der spørsmålet «hvor ligger båten?» naturlig stilles. Båsnr er ikke KN, siden den kan være NULL. En egen tabell Ligger_i(Kortnavn, Eksemplar, Båsnr) med KN {Kortnavn, Eksemplar} og {Båsnr} hadde også vært riktig.</p>" },
      { tittel: "1-N: ANSVARLIG, VEDLIKEHOLD og SENDT_TIL",
        eli5: "<p>Når én kunde kan ha mange båter, skriver vi kundenummeret i hver båtrad, ikke en liste i kunderaden. Pekeren havner alltid hos «de mange». Det samme gjelder jobber og regninger.</p>",
        html:
          pre("Båt(…, Kundenr, …)\n  FN: Kundenr → Kunde(Kundenr)\n\nArbeidsordre(Ordrenr, Beskrivelse, Kortnavn, Eksemplar)\n  FN: (Kortnavn, Eksemplar) → Båt(Kortnavn, Eksemplar)\n\nFaktura(…, Betaler, Dato_sendt)\n  FN: Betaler → Kunde(Kundenr)") +
          "<p>Begrunnelse: FN på N-siden hver gang. Båt og Arbeidsordre er totale, så de FN-ene er aldri NULL. FN-en mot Båt er sammensatt fordi Båt har sammensatt PN. SENDT_TIL har Dato, som følger med til Faktura. Betaler og Dato_sendt er NULL til fakturaen er sendt.</p>" },
      { tittel: "Flerverdi: Porttelefon",
        eli5: "<p>En celle i en tabell kan bare ha én verdi. Mange portnumre trenger derfor sin egen lille tabell med én rad per nummer.</p>",
        html:
          pre("Porttelefon(Kundenr, Porttelefonnr)\n  KN: {Kundenr, Porttelefonnr}\n  PN: {Kundenr, Porttelefonnr}\n  FN: Kundenr → Kunde(Kundenr)") +
          "<p>Begrunnelse: en kunde kan ha mange porttelefoner, og én celle kan bare ha én verdi. Derfor egen tabell, og KN er begge kolonnene.</p>" },
      { tittel: "Hele skjemaet",
        eli5: "<p>Til slutt har du sju tabeller. Bruk de samme navnene overalt, og skriv én kort setning om hvorfor du valgte som du gjorde.</p>",
        html: pre(SKJEMA12) +
          "<p>Sju tabeller, alle navn like i tabellhodet og i nøkkellinjene. De fire FN-ene sensor spør etter er Båt → Kunde, Båt → Båttype, Arbeidsordre → Båt og Faktura → Arbeidsordre.</p>" }
    ],

    provSelv: [
      { type: "bucket", tittel: "Hvilken regel realiserer hva?",
        spec: {
          id: "h25-1-2-regel", mode: "bucket",
          prompt: "<p>Sorter bitene fra ER-modellen i 1.1 etter regelen som realiserer dem.</p>",
          zones: [
            { id: "ent", label: "Egen tabell, nøklene blir KN" },
            { id: "blad", label: "Bare bladene blir kolonner" },
            { id: "svak", label: "PN = identifiserende PN + svak nøkkel" },
            { id: "ingen", label: "Ingen egen realisering" },
            { id: "n", label: "FN på N-siden" },
            { id: "tot", label: "1-1: FN på den totale siden, blir KN" },
            { id: "par", label: "1-1: FN på én side, kan være NULL" },
            { id: "fler", label: "Egen tabell, KN = alle kolonnene" }
          ],
          items: [
            { id: "kunde", html: "KUNDE", explain: "Vanlig entitet. Kundenr og Telefonnr blir begge KN." },
            { id: "battype", html: "BÅTTYPE", explain: "Vanlig entitet med Kortnavn som KN." },
            { id: "faktura", html: "FAKTURA", explain: "Vanlig entitet med Fakturanr som KN." },
            { id: "post", html: "Postadresse", explain: "Sammensatt: Post_gatenavn, Post_gatenr, Post_postnr." },
            { id: "bat", html: "BÅT", explain: "Svak: PN = {Kortnavn, Eksemplar}." },
            { id: "type", html: "TYPE", explain: "Den identifiserende relasjonen er ferdig gjennom Båt sin PN og FN." },
            { id: "ansv", html: "ANSVARLIG", explain: "1-N: Kundenr i Båt." },
            { id: "vedl", html: "VEDLIKEHOLD", explain: "1-N: (Kortnavn, Eksemplar) i Arbeidsordre." },
            { id: "sendt", html: "SENDT_TIL med Dato", explain: "1-N: Betaler og Dato_sendt i Faktura." },
            { id: "for", html: "FOR", explain: "FAKTURA er total, så Ordrenr i Faktura blir FN og KN." },
            { id: "ligg", html: "LIGGER_I", explain: "Partiell på begge sider: Båsnr i Båt, kan være NULL, ikke KN." },
            { id: "port", html: "Porttelefon", explain: "Flerverdi: Porttelefon(Kundenr, Porttelefonnr), KN = begge." }
          ],
          answer: { kunde: "ent", battype: "ent", faktura: "ent", post: "blad", bat: "svak", type: "ingen", ansv: "n", vedl: "n", sendt: "n", "for": "tot", ligg: "par", port: "fler" },
          kilde: [K("Forelesning 06-02, realiseringsalgoritmen"), K("UiO IN2090 H2025 oppgave 1.2")]
        } },
      { type: "bucket", tittel: "Hvilken tabell havner kolonnen i?",
        spec: {
          id: "h25-1-2-tabell", mode: "bucket",
          prompt: "<p>Hver relasjon og hvert flerverdiattributt gir nye kolonner i en tabell. Hvor havner de?</p>",
          zones: [{ id: "bat", label: "Båt" }, { id: "arb", label: "Arbeidsordre" }, { id: "fak", label: "Faktura" }, { id: "port", label: "Porttelefon" }],
          items: [
            { id: "k1", html: "Kundenr fra ANSVARLIG", explain: "1-N med N ved BÅT." },
            { id: "k2", html: "Båsnr fra LIGGER_I", explain: "Vårt valg. FN i Bås eller egen tabell er også lov når det begrunnes." },
            { id: "k3", html: "(Kortnavn, Eksemplar) fra VEDLIKEHOLD", explain: "1-N med N ved ARBEIDSORDRE." },
            { id: "k4", html: "Ordrenr fra FOR", explain: "1-1, FAKTURA er total." },
            { id: "k5", html: "Betaler fra SENDT_TIL", explain: "1-N med N ved FAKTURA." },
            { id: "k6", html: "Dato_sendt", explain: "Relasjonsattributtet følger FN-en til N-siden." },
            { id: "k7", html: "Porttelefonnr", explain: "Flerverdi gir egen tabell." }
          ],
          answer: { k1: "bat", k2: "bat", k3: "arb", k4: "fak", k5: "fak", k6: "fak", k7: "port" },
          kilde: [K("Forelesning 06-02, 1-1 og 1-N"), K("UiO IN2090 H2025 oppgave 1.2")]
        } },
      { type: "finnFeil", tittel: "Finn feilen: 1-1-relasjonen FOR",
        spec: {
          id: "h25-1-2-finnfeil",
          sporsmal: "<p>Her er en kortversjon av et skjema for 1.2. Én linje realiserer 1-1-relasjonen FOR (ARBEIDSORDRE er partiell, FAKTURA er total) feil. Hvilken?</p>",
          tittel: "Skjemaet (forkortet)",
          linjer: [
            "Kunde(Kundenr, Navn, Telefonnr, …)  KN: {Kundenr}, {Telefonnr}",
            "Båttype(Kortnavn, Modell, Typebetegnelse)  PN: {Kortnavn}",
            "Båt(Kortnavn, Eksemplar, Kundenr, Båsnr)  PN: {Kortnavn, Eksemplar}",
            "Arbeidsordre(Ordrenr, Beskrivelse, Kortnavn, Eksemplar, Fakturanr)  KN: {Ordrenr}, {Fakturanr}  FN: Fakturanr → Faktura(Fakturanr)",
            "Faktura(Fakturanr, Beløp, Betaler, Dato_sendt)  PN: {Fakturanr}",
            "Porttelefon(Kundenr, Porttelefonnr)  PN: {Kundenr, Porttelefonnr}"
          ],
          feil: [3],
          hint: {
            2: "Båsnr i Båt kommer fra LIGGER_I, som er partiell på begge sider. Da er FN på én av sidene greit, og Båsnr er ikke KN fordi den kan være NULL. Den linja er i orden.",
            4: "Det stemmer at Faktura mangler Ordrenr. Men det er en følge av valget i en annen linje. Se hvor FN-en for FOR er lagt, og hva den linja sier om KN.",
            0: "Kunde har to KN-er, Kundenr og Telefonnr, slik ER-modellen sier.",
            5: "Flerverdiattributtet har egen tabell der begge kolonnene er KN. Det er riktig."
          },
          forklaring: "<p>FN-en for FOR er lagt i Arbeidsordre, som er den <b>partielle</b> siden. Det er lov, men en ordre uten faktura får da NULL i Fakturanr. En kolonne som kan være NULL, kan ikke være KN, så <b>KN: {Fakturanr}</b> er feil. Det bedre valget er FN-en på den <b>totale</b> siden. Da står Ordrenr i Faktura, er aldri NULL, og blir KN fordi relasjonen er 1-1. Det er også FN-en Faktura → Arbeidsordre sensor gir poeng for.</p>",
          linjeForklaring: { 3: "Fakturanr kan være NULL her og er derfor ikke KN. Bedre: Faktura(Fakturanr, Beløp, Ordrenr, …), KN: {Fakturanr}, {Ordrenr}, FN: Ordrenr → Arbeidsordre(Ordrenr)." }
        } }
    ],

    lfEli5: "<p>Løsningsforslaget kaller samme kolonne ved to navn, glemmer at jobbnummeret i regningen er unikt, og forklarer ikke valgene sine. Det sier heller ikke hvilke felt som kan stå tomme (NULL). Vi bruker ett navn per ting og skriver en grunn for hvert valg.</p>",
    lf:
      "<ul>" +
      "<li><b>Navnene spriker.</b> I Kunde står KN-en som Telefonnr mens kolonnen heter Hovedtelefon. I Bås heter kolonnen BåsNr mens KN og PN står som Nummer. Vi bruker ett navn per ting gjennom hele skjemaet.</li>" +
      "<li><b>Ordrenr i Faktura mangler som KN.</b> FOR er 1-1 og FAKTURA er total, så FN-en der er unik og aldri NULL. Den er altså en KN, og vi skriver KN: {Fakturanr}, {Ordrenr}. Uten den tillater skjemaet to fakturaer for samme ordre.</li>" +
      "<li><b>Ingen begrunnelser.</b> Løsningsforslaget sier ikke hvorfor Båsnr står i Båt, hvorfor DatoSendt står i Faktura eller hvorfor tabellene ikke slås sammen. Vi har én linje per valg.</li>" +
      "<li><b>NULL sies ikke.</b> Kundenr i Faktura (vår Betaler) og datoen kan være NULL fordi FAKTURA er partiell i SENDT_TIL. Båsnr kan være NULL fordi BÅT er partiell i LIGGER_I.</li>" +
      "<li><b>Samme navn, to roller.</b> Løsningsforslaget kaller betaleren Kundenr i Faktura, samme navn som eieren i Båt. Det er lov, men lett å blande. Vi kaller den Betaler.</li>" +
      "<li><b>Poengene.</b> Kriteriene i sensorveiledningen summerer til 4–5 av 7 poeng. Resten er ikke beskrevet. Sensor skriver «Multiverdiattributt», mens kurset sier flerverdiattributt.</li>" +
      "</ul>",

    feil: [
      "Båt med bare Eksemplar som PN. PN-en må også ha Kortnavn fra den identifiserende entiteten.",
      "FN fra Arbeidsordre til Båt med bare én kolonne. Båt har sammensatt PN, så FN-en må være (Kortnavn, Eksemplar).",
      "TYPE realisert som egen tabell i tillegg til FN-en i Båt. Den identifiserende relasjonen er allerede dekket.",
      "Porttelefon som kolonne i Kunde. En celle kan bare ha én verdi, så flerverdiattributtet må ha egen tabell.",
      "Faktura og Arbeidsordre slått sammen selv om ARBEIDSORDRE er partiell. Sammenslåing krever total på begge sider.",
      "Ordrenr i Faktura ikke merket som KN. Den er unik og aldri NULL når FN-en står på den totale siden av en 1-1.",
      "Ulike navn i tabellhodet og i KN/PN/FN-linjene, eller valg uten én linje begrunnelse."
    ],

    relatert: [
      { href: "02-realisering.html#fane=algoritmen", tekst: "Realisering: algoritmen" },
      { href: "02-realisering.html#fane=svake", tekst: "Realisering: svake entiteter" },
      { href: "02-realisering.html#fane=en-til-en", tekst: "Realisering: 1-1-relasjoner" },
      { href: "02-realisering.html#fane=eksamen", tekst: "Realisering: eksamensoppgaver" }
    ]
  };

  /* ================================================================
     1.3 Relasjonsalgebra
     ================================================================ */
  var KUNDE_RA = { navn: "Kunde", kolonner: [pk("Kundenr"), "Navn", "Telefonnr", "Post_postnr", "Faktura_postnr"],
    rader: [[101, "Kari", "90011111", "1350", "1350"], [102, "Per", "90022222", "0150", "1350"], [103, "Liv", "90033333", "1350", "1350"], [104, "Ola", "90044444", "5003", "5003"]],
    caption: "Adressekolonnene utenom postnumrene er utelatt" };
  var KUNDE_RB = { navn: "Kunde", kolonner: [pk("Kundenr"), "Navn", "Telefonnr"],
    rader: [[101, "Kari", "90011111"], [102, "Per", "90022222"], [103, "Liv", "90033333"], [104, "Ola", "90044444"]] };
  var BAT_RB = { navn: "Båt", kolonner: [pk("Kortnavn"), pk("Eksemplar"), fk("Kundenr", "Kunde")],
    rader: [["BE6", 1, 101], ["BE6", 2, 103], ["SN5", 1, 101], ["SN5", 2, 104]] };
  var JOIN_KOL = ["Kunde.Kundenr", "Navn", "Telefonnr", "Kortnavn", "Eksemplar", "Båt.Kundenr"];
  var JOIN_RADER = [[101, "Kari", "90011111", "BE6", 1, 101], [101, "Kari", "90011111", "SN5", 1, 101], [103, "Liv", "90033333", "BE6", 2, 103], [104, "Ola", "90044444", "SN5", 2, 104]];
  var RA_B_SQL =
    "π_{Navn, Telefonnr}(\n" +
    "  Kunde ⋈_{Kunde.Kundenr = Båt.Kundenr} Båt\n" +
    ")";
  var RA_B_STEG = [
    { line: 2, tabeller: [KUNDE_RB, BAT_RB],
      tekst: "Navn og Telefonnr står i Kunde, men hvem som eier en båt står i Båt.Kundenr. Vi trenger begge tabellene." },
    { line: 2, tabell: { navn: "Kunde ⋈ Båt", kolonner: JOIN_KOL, rader: JOIN_RADER },
      tekst: "Join med betingelse lager alle par av en kunderad og en båtrad der kundenumrene er like. Per har ingen båt og får ingen par, så han er borte. Kari har to båter og står to ganger." },
    { line: 1, tabell: { navn: "π før duplikatene fjernes", kolonner: ["Navn", "Telefonnr"],
        rader: JOIN_RADER.map(function (r) { return [r[1], r[2]]; }), marks: { rader: { 1: "drop" } } },
      tekst: "π klipper bort alle kolonner utenom Navn og Telefonnr. Da blir Karis to rader helt like." },
    { line: 1, tabell: { navn: "Svar", kolonner: ["Navn", "Telefonnr"], rader: [["Kari", "90011111"], ["Liv", "90033333"], ["Ola", "90044444"]] },
      tekst: "Relasjonsalgebra arbeider med mengder, så like rader finnes bare én gang. Kari står én gang uten at vi gjør noe. I SQL hadde du trengt SELECT DISTINCT for å få det samme." }
  ];

  var RA_DB = {
    Kunde: { kolonner: ["Kundenr", "Navn", "Telefonnr", "Post_postnr", "Faktura_postnr"], pk: ["Kundenr"], rader: KUNDE_RA.rader },
    "Båt": { kolonner: ["Kortnavn", "Eksemplar", "Kundenr"], pk: ["Kortnavn", "Eksemplar"], rader: BAT_RB.rader }
  };
  var RA_PRESETS = {
    "1.3.1": "π_{Kundenr, Navn}(σ_{Post_postnr = '1350'}(Kunde))",
    "1.3.1 felle: fakturaadressen": "π_{Kundenr, Navn}(σ_{Faktura_postnr = '1350'}(Kunde))",
    "1.3.2": "π_{Navn, Telefonnr}(Kunde ⋈_{Kunde.Kundenr = Båt.Kundenr} Båt)",
    "1.3.2 med σ over ×": "π_{Navn, Telefonnr}(σ_{Kunde.Kundenr = Båt.Kundenr}(Kunde × Båt))",
    "1.3.2 med naturlig join": "π_{Navn, Telefonnr}(Kunde ⋈ Båt)",
    "1.3.2 felle: × uten betingelse": "π_{Navn, Telefonnr}(Kunde × Båt)"
  };

  H.oppg["1-3"] = {
    kortEli5: "<p>Nå skal du stille to spørsmål til tabellene med relasjonsalgebra, et lite regnespråk for tabeller. σ plukker ut rader, π plukker ut kolonner, og join limer to tabeller sammen der kundenummeret er likt.</p>",
    kort:
      "<p>To små uttrykk i relasjonsalgebra på skjemaet ditt fra 1.2. Det første velger kunder etter postnummer og viser kundenummer og navn. Det andre finner kunder som eier minst én båt og viser navn og telefonnummer.</p>" +
      "<p>For fullt hus: riktige tabeller og operatorer (σ for radene, π for kolonnene, join med betingelse for å koble Kunde og Båt), postadressens postnummer, og kolonnenavn som stemmer med ditt eget skjema.</p>",

    sjekk: [
      "Post_postnr (postadressen), ikke Faktura_postnr",
      "σ innenfor π i 1.3.1",
      "Join med betingelse Kunde.Kundenr = Båt.Kundenr (eller σ over ×)",
      "Ingen SQL-ord og ingen telling i uttrykkene",
      "Kolonnenavnene finnes i ditt eget skjema fra 1.2"
    ],
    kunnskap: [
      {
        tittel: "σ velger rader", merke: "kommer ofte",
        eli5: "<p>σ er en sil. Den slipper bare gjennom radene som passer betingelsen.</p>",
        normal: "<p>σ<sub>betingelse</sub>(R) gir radene i R der betingelsen er sann. Kolonnene er de samme. σ<sub>Post_postnr = '1350'</sub>(Kunde) gir kundene som bor i 1350.</p>",
        teknisk: "<p>Betingelsen skrives i senket skrift og kan bruke =, ≠, &lt;, &gt;, ≤, ≥ og ∧, ∨, ¬. Konstanter skrives i fnutter. Postnummer er tekst (0150 har ledende null), så '1350' er det ryddigste. Uttrykket tilsvarer WHERE i SQL.</p>",
        lenke: { href: "03-relasjonsalgebra.html#fane=unaere", tekst: "σ og π i teorien →" }
      },
      {
        tittel: "π velger kolonner og fjerner duplikater", merke: "kommer ofte",
        eli5: "<p>π er en saks. Den klipper bort kolonnene du ikke vil ha. Blir to rader helt like etterpå, beholdes bare én.</p>",
        normal: "<p>π<sub>A, B</sub>(R) beholder bare kolonnene A og B. Fordi resultatet er en mengde, forsvinner like rader. Står π ytterst og σ inni, testes betingelsen før kolonnene klippes bort.</p>",
        teknisk: "<p>Attributtlisten står i senket skrift med komma og uten krøllparentes. π svarer til SELECT-listen, men med DISTINCT. Rekkefølgen π(σ(…)) er viktig når σ bruker en kolonne som π fjerner.</p>",
        lenke: { href: "03-relasjonsalgebra.html#fane=unaere", tekst: "Projeksjon →" }
      },
      {
        tittel: "Join med betingelse", merke: "kommer ofte",
        eli5: "<p>Join limer sammen to lister der kundenummeret er det samme, så du ser hver kunde ved siden av båtene sine.</p>",
        normal: "<p>Kunde ⋈<sub>Kunde.Kundenr = Båt.Kundenr</sub> Båt lager én rad for hvert par av kunde og båt med samme kundenummer. Kunder uten båt får ingen par og forsvinner. Det er akkurat «minst én båt».</p>",
        teknisk: "<p>R ⋈<sub>θ</sub> S er definert som σ<sub>θ</sub>(R × S). Et svar med kryssprodukt og seleksjon er derfor like riktig. Når begge tabellene har en kolonne med samme navn, skriver du tabellnavnet foran (Kunde.Kundenr) i betingelsen.</p>",
        lenke: { href: "03-relasjonsalgebra.html#fane=join", tekst: "Join i teorien →" }
      },
      {
        tittel: "Naturlig join og navnefellen", merke: "eksamensbasert",
        eli5: "<p>Naturlig join limer på alle kolonner som heter det samme. Heter to kolonner likt ved et uhell, blir limingen feil.</p>",
        normal: "<p>Kunde ⋈ Båt uten betingelse kobler på alle kolonnenavn de har felles. I skjemaet vårt er det bare Kundenr, så det virker. Hadde Båt hatt en kolonne Navn (båtnavn), ville join krevd at kunden og båten het det samme.</p>" + F("h25-ra-natur-felle"),
        teknisk: "<p>Kurset skriver naturlig join på to måter: ett lysark bruker ⋆, andre bruker ⋈ uten senket skrift. Sjekk alltid de felles navnene mot ditt eget skjema fra 1.2 før du bruker den. Join med betingelse er alltid trygg.</p>",
        lenke: { href: "03-relasjonsalgebra.html#fane=join", tekst: "Naturlig join →" }
      },
      {
        tittel: "Relasjonsalgebra er mengder, SQL er multimengder", merke: "kommer ofte",
        eli5: "<p>I relasjonsalgebra står hver rad bare én gang, som navn på en gjesteliste. SQL kan ha samme rad mange ganger, som en handleliste.</p>",
        normal: "<p>Kari har to båter, så join-en har to rader for henne. Etter π er de to radene like, og i relasjonsalgebra blir de til én. Derfor trenger du ingen telling eller noe som DISTINCT i 1.3.2. I SQL ville <code>SELECT navn, telefonnr FROM …</code> vist Kari to ganger, og du hadde trengt <code>SELECT DISTINCT</code>.</p>",
        teknisk: "<p>RA-oversettelsen π<sub>k</sub>(σ<sub>u</sub>(t<sub>1</sub> × … × t<sub>n</sub>)) av en SELECT er bare lik SQL-svaret opp til duplikater. DISTINCT og mengdeoperatorene uten ALL gir mengder i SQL.</p>",
        lenke: { href: "03-relasjonsalgebra.html#fane=mengde", tekst: "Mengder og multimengder →" }
      },
      {
        tittel: "Fra SQL til relasjonsalgebra", merke: "kommer ofte",
        eli5: "<p>Tenk SQL først, og bytt så ut ordene: WHERE blir σ, SELECT blir π og JOIN blir ⋈.</p>",
        normal: "<p><code>SELECT k FROM t WHERE u</code> svarer til π<sub>k</sub>(σ<sub>u</sub>(t)). <code>FROM a JOIN b ON (a.x = b.y)</code> svarer til a ⋈<sub>a.x = b.y</sub> b. Les uttrykket innenfra og ut: tabellene innerst, så σ, så π ytterst.</p>",
        teknisk: "<p>Skriv aldri SQL-ord inne i et RA-uttrykk. Det er to forskjellige språk, og sensor gir 0 poeng ved feil operatorer. Delresultater kan navngis med :=, men her er uttrykkene så korte at det ikke trengs.</p>",
        lenke: { href: "03-relasjonsalgebra.html#fane=sql", tekst: "SQL og relasjonsalgebra →" }
      },
      {
        tittel: "Les spørsmålet mot ditt eget skjema", merke: "eksamensbasert",
        eli5: "<p>Bruk navnene du selv skrev i 1.2. Står det «bor i», er det hjemmeadressen du skal se på.</p>",
        normal: "<p>Oppgaven bygger på skjemaet fra 1.2. Kunde har to postnumre: Post_postnr og Faktura_postnr. «bor i postnummer 1350» betyr postadressen. «telefonnummer» betyr det unike nummeret i Kunde (Telefonnr), ikke porttelefonene.</p>",
        teknisk: "<p>Sensorveiledningen gir 1 poeng per deloppgave. Trolig gir sensor delpoeng når hovedideen er riktig, og ingenting ved feil tabeller eller operatorer. Et kolonnenavn som ikke finnes i ditt eget skjema regnes trolig som en småfeil. Skriv tolkningen («bor i = postadressen») i en kort kommentar.</p>",
        lenke: { href: "03-relasjonsalgebra.html#fane=eksamen", tekst: "Relasjonsalgebra på eksamen →" }
      }
    ],

    oppskrift: [
      "Finn tabellene i skjemaet ditt fra 1.2 som har kolonnene du trenger, både de som skal vises og de som brukes i betingelser.",
      "Trenger du mer enn én tabell, join dem med betingelse der FN = PN (Kunde.Kundenr = Båt.Kundenr).",
      "Legg radbetingelsene i σ, med konstanter i fnutter.",
      "Ytterst: π med kolonnene spørsmålet ber om.",
      "Sjekk duplikater: relasjonsalgebra er mengder, så π fjerner dem. «Minst én» klarer seg med en join, uten telling.",
      "Les uttrykket innenfra og ut på noen eksempelrader, og sjekk at σ ikke tester en kolonne som π alt har fjernet.",
      "Skriv tolkningen din (for eksempel «bor i = postadressen») i én linje."
    ],

    demoer: [
      { type: "ra", tittel: "Kjør uttrykkene selv: treet og mellomtabellene",
        tekstEli5: "<p>Velg et uttrykk og se tabellene bli til steg for steg, innenfra og ut. Per bor i 0150, men regningen hans går til 1350, og Kari har to båter. Prøv fellene og se hva som går galt.</p>",
        tekst: "<p>Velg et uttrykk i listen, eller skriv ditt eget, og gå gjennom treet innenfra og ut. Databasen er våre egne eksempelrader: Per (102) bor i 0150, men har fakturaadresse i 1350, og Kari (101) har to båter. Prøv også fellene: Faktura_postnr gir Per med, og kryssprodukt uten betingelse gir Per med i 1.3.2.</p>",
        db: RA_DB, uttrykk: RA_PRESETS["1.3.1"], presets: RA_PRESETS },
      { type: "sqlSteps", tittel: "1.3.2 innenfra og ut: kunder med minst én båt",
        tekstEli5: "<p>Her ser du Karis to rader bli til én når like rader fjernes. Det er derfor hun bare står én gang i svaret.</p>",
        tekst: "<p>Motoren over fjerner like rader etter hvert steg, så du ser aldri duplikatet. Her er π-steget delt i to, så du ser Karis to rader bli til én. Radene er våre egne eksempler.</p>",
        sql: RA_B_SQL, steg: RA_B_STEG }
    ],

    losning: [
      { tittel: "1.3.1: finn tabellen og tolk «bor i»",
        eli5: "<p>Alt vi trenger står i kundetabellen. Kunden har to adresser, og «bor i» betyr postadressen, ikke fakturaadressen.</p>",
        html: "<p>Alt vi trenger står i Kunde: Kundenr, Navn og postnumrene. Kunden har to adresser. «bor i» betyr postadressen, så vi bruker Post_postnr. Postnummer er tekst, så konstanten står i fnutter.</p>" },
      { tittel: "1.3.1: uttrykket",
        eli5: "<p>Først plukker σ ut kundene med postnummer 1350, så plukker π ut bare kundenummer og navn. Gjør du det omvendt, har du kastet postnummeret før du rakk å se på det.</p>",
        html: "<p class=\"et-c\">π<sub>Kundenr, Navn</sub>(σ<sub>Post_postnr = '1350'</sub>(Kunde))</p>" +
          "<p>σ innerst velger radene, π ytterst velger kolonnene. Omvendt rekkefølge går ikke, fordi π<sub>Kundenr, Navn</sub> fjerner Post_postnr før σ får sett den.</p>" },
      { tittel: "1.3.2: finn tabellene",
        eli5: "<p>Navn og telefon står hos kunden, men om kunden har båt, ser vi bare i båttabellen. Vi trenger begge, limt sammen på kundenummeret.</p>",
        html: "<p>Navn og Telefonnr står i Kunde. Om kunden har båt, ser vi bare i Båt, der Kundenr er FN til Kunde. Vi trenger begge tabellene, koblet på kundenummeret.</p>" },
      { tittel: "1.3.2: uttrykket",
        eli5: "<p>Join limer hver båt til eieren sin, så bare kunder med båt blir igjen. Har Kari to båter, blir hun to rader, men relasjonsalgebra fjerner like rader, så hun står bare én gang i svaret.</p>",
        html: "<p class=\"et-c\">π<sub>Navn, Telefonnr</sub>(Kunde ⋈<sub>Kunde.Kundenr = Båt.Kundenr</sub> Båt)</p>" +
          "<p>Join-en gir bare kunder med minst én båt. En kunde med to båter gir to rader i join-en, men etter π er radene like, og fordi relasjonsalgebra er mengdebasert, står kunden bare én gang i svaret. Telefonnr er det unike nummeret i Kunde, ikke porttelefonene.</p>" },
      { tittel: "Andre riktige skrivemåter",
        eli5: "<p>Det finnes flere riktige måter å skrive det samme på, for eksempel kryssprodukt med σ, eller naturlig join. I SQL må du selv skrive DISTINCT for å fjerne like rader.</p>",
        html:
          "<ul><li>Med kryssprodukt: π<sub>Navn, Telefonnr</sub>(σ<sub>Kunde.Kundenr = Båt.Kundenr</sub>(Kunde × Båt)). Det er definisjonen av join med betingelse.</li>" +
          "<li>Med naturlig join: π<sub>Navn, Telefonnr</sub>(Kunde ⋈ Båt). Riktig i vårt skjema, fordi Kundenr er det eneste navnet Kunde og Båt har felles.</li>" +
          "<li>Tallet 1350 uten fnutter (som løsningsforslaget) godtas også.</li></ul>" +
          "<p>Til sammenligning i SQL: <code>SELECT kundenr, navn FROM kunde WHERE post_postnr = '1350';</code> og <code>SELECT DISTINCT k.navn, k.telefonnr FROM kunde AS k JOIN båt AS b ON (k.kundenr = b.kundenr);</code>. DISTINCT trengs i SQL fordi SQL ikke fjerner duplikater av seg selv.</p>" }
    ],

    provSelv: [
      { type: "raOvelse", tittel: "Skriv uttrykkene selv",
        tekstEli5: "<p>Skriv uttrykket selv. Svaret ditt sjekkes mot eksempelradene.</p>",
        tekst: "<p>Skriv uttrykket med kursets tegn eller med _{…} for senket skrift. Svaret sammenlignes som mengde med fasiten på eksempelradene.</p>",
        db: RA_DB, oppgaver: [
          { id: "h25-ra-1350", tittel: "1.3.1: kunder som bor i 1350", tekst: "Finn navn og kundenummer for alle kunder som bor i postnummer 1350 (tabellen Kunde).",
            fasit: "π_{Kundenr, Navn}(σ_{Post_postnr = '1350'}(Kunde))", hint: "«bor i» er postadressen. σ innerst, π ytterst, konstanten i fnutter." },
          { id: "h25-ra-baat", tittel: "1.3.2: kunder med minst én båt", tekst: "Finn navn og telefonnummer for alle kunder som har minst én båt (tabellene Kunde og Båt).",
            fasit: "π_{Navn, Telefonnr}(Kunde ⋈_{Kunde.Kundenr = Båt.Kundenr} Båt)", hint: "Join Kunde og Båt på kundenummeret, og projiser. π fjerner Karis duplikat." },
          { id: "h25-ra-utenbaat", tittel: "Ekstra: kunder uten båt", tekst: "Finn kundenummeret til alle kunder som ikke har noen båt.",
            fasit: "π_{Kundenr}(Kunde) ∖ π_{Kundenr}(Båt)", hint: "Alle kundenumre minus kundenumrene som står i Båt. Begge sidene må ha samme kolonner." }
        ] },
      { type: "bucket", tittel: "Hvilken operator gjør jobben?",
        spec: {
          id: "h25-1-3-operator", mode: "bucket",
          prompt: "<p>Legg hver bit av oppgaven i bøtta til operatoren som løser den.</p>",
          zones: [{ id: "sig", label: "σ (velg rader)" }, { id: "pi", label: "π (velg kolonner)" }, { id: "join", label: "⋈ (koble tabeller)" }],
          items: [
            { id: "b1", html: "bare kunder som bor i 1350", explain: "En betingelse på radene: σ<sub>Post_postnr = '1350'</sub>." },
            { id: "b2", html: "vis bare navn og kundenummer", explain: "Kolonnevalg: π<sub>Kundenr, Navn</sub>." },
            { id: "b3", html: "bare kunder som har minst én båt", explain: "Join med Båt beholder bare kunder som har et par i Båt." },
            { id: "b4", html: "Kari med to båter skal stå én gang", explain: "π gir en mengde, så like rader slås sammen." },
            { id: "b5", html: "sett hver kunde ved siden av båtene sine", explain: "Det er nettopp hva join gjør." },
            { id: "b6", html: "fjern Kortnavn og Eksemplar fra svaret", explain: "π klipper bort kolonner." },
            { id: "b7", html: "σ<sub>Kunde.Kundenr = Båt.Kundenr</sub>(Kunde × Båt)", explain: "Dette er definisjonen av Kunde ⋈<sub>Kunde.Kundenr = Båt.Kundenr</sub> Båt." }
          ],
          answer: { b1: "sig", b2: "pi", b3: "join", b4: "pi", b5: "join", b6: "pi", b7: "join" },
          kilde: [K("Forelesning 02-03, relasjonsalgebra"), K("UiO IN2090 H2025 oppgave 1.3")]
        } },
      { type: "match", tittel: "SQL-bit til RA-bit",
        spec: {
          id: "h25-1-3-sql-ra", mode: "match",
          prompt: "<p>Koble hver SQL-bit til den delen av relasjonsalgebrauttrykket den svarer til.</p>",
          poolLabel: "SQL",
          zones: [
            { id: "z1", label: "π<sub>Navn, Telefonnr</sub>(…)" },
            { id: "z2", label: "σ<sub>Post_postnr = '1350'</sub>(…)" },
            { id: "z3", label: "Kunde ⋈<sub>Kunde.Kundenr = Båt.Kundenr</sub> Båt" },
            { id: "z4", label: "π<sub>Kundenr, Navn</sub>(…)" }
          ],
          items: [
            { id: "i1", html: "<code>SELECT DISTINCT navn, telefonnr</code>", explain: "π fjerner duplikater, så den svarer til SELECT DISTINCT." },
            { id: "i2", html: "<code>WHERE post_postnr = '1350'</code>" },
            { id: "i3", html: "<code>FROM kunde JOIN båt ON (kunde.kundenr = båt.kundenr)</code>" },
            { id: "i4", html: "<code>SELECT DISTINCT kundenr, navn</code>", explain: "Kundenr er KN, så her blir det aldri duplikater uansett." }
          ],
          answer: { i1: "z1", i2: "z2", i3: "z3", i4: "z4" },
          kilde: [K("Forelesning 03-01, fra SQL til relasjonsalgebra")]
        } }
    ],

    lfEli5: "<p>Løsningsforslaget sier ikke hvorfor det er postadressen som gjelder, eller hvorfor Kari med to båter bare kommer med én gang. Det bruker også andre kolonnenavn enn i 1.2. Bruk navnene fra ditt eget skjema.</p>",
    lf:
      "<ul>" +
      "<li><b>Postadresse uten kommentar.</b> Løsningsforslaget velger postadressens postnummer, men sier ikke hvorfor. Kunden har to postnumre, og «bor i» er grunnen til at det er postadressen.</li>" +
      "<li><b>Mengder.</b> Det står ikke at en kunde med to båter står bare én gang i svaret, eller at det er derfor uttrykket i 1.3.2 holder uten noe som DISTINCT. Demoen over viser det.</li>" +
      "<li><b>Konstanten.</b> Løsningsforslaget sammenligner med tallet 1350. Kurset skriver konstanter i fnutter, og postnummer er tekst (0150). Begge deler godtas.</li>" +
      "<li><b>Navnene.</b> Løsningsforslaget bruker Post_postnummer og Hovedtelefon, mens kandidatnøkkelen i 1.2 het Telefonnr. Bruk navnene fra ditt eget skjema.</li>" +
      "<li><b>Poengene.</b> Sensorveiledningen sier «1 p per deloppgave (1–5)», men det er bare to deloppgaver og 5 poeng. Hvordan poengene fordeles, er uklart. Det som er klart: 0,5 poeng for småfeil med riktig idé, 0 ved feil tabeller eller operatorer.</li>" +
      "</ul>",

    feil: [
      "Faktura_postnr i stedet for Post_postnr. «bor i» betyr postadressen.",
      "π innenfor σ: π<sub>Kundenr, Navn</sub> fjerner Post_postnr før σ får testet den.",
      "Kryssprodukt uten betingelse: Kunde × Båt gir alle kunder sammen med alle båter, også Per som ikke har båt.",
      "Naturlig join uten å sjekke de felles navnene. Har begge tabellene for eksempel en kolonne Navn, blir svaret feil.",
      "SQL-ord inne i uttrykket (SELECT, WHERE, DISTINCT) eller telling med count. Relasjonsalgebra har egne operatorer, og «minst én» klarer seg med join.",
      "Kolonnenavn som ikke finnes i ditt eget skjema fra 1.2, eller porttelefonene i stedet for Telefonnr."
    ],

    relatert: [
      { href: "03-relasjonsalgebra.html#fane=unaere", tekst: "Relasjonsalgebra: σ og π" },
      { href: "03-relasjonsalgebra.html#fane=join", tekst: "Relasjonsalgebra: join" },
      { href: "03-relasjonsalgebra.html#fane=mengde", tekst: "Relasjonsalgebra: mengder og multimengder" },
      { href: "03-relasjonsalgebra.html#fane=ovelse", tekst: "Relasjonsalgebra: øvinger (også «som H2025 1.3»)" }
    ]
  };

  /* ---------- Fra oppgavetekst til svar (demotypen tekstSteg, se side-h2025.js) ----------
     Samme mønster som i data-h2025-sql.js: én demo per oppgave, lagt FØRST i demoer.
     1.2: kode er hele skjemaet så langt, og siste steg er nøyaktig SKJEMA12 (samme tekst som i løsningen).
     Oppgaveteksten i 1.2 er bare én setning, så tekstfølgeren viser den pluss beskrivelsen fra 1.1
     (uten det første avsnittet med tegneinstruksen). setninger og nokkel er ordrette utdrag av den teksten.
     1.3: spraak "html", RA-uttrykkene vokser innenfra og ut, det nye er markert med <mark>. */
  function bankTekst(nr) {
    var b = (window.IN_EXAM_BANK || {}).H2025, t = null;
    if (b) (b.oppgaver || []).forEach(function (x) { if (x.key === "H2025-" + nr) t = x.oppgave; });
    return t;
  }
  var TEKST12 = (function () {
    var t11 = bankTekst("1.1"), t12 = bankTekst("1.2");
    if (!t11 || !t12) return undefined;   // uten banken: standardteksten (1.2)
    return t12 + "<p><i>Beskrivelsen fra oppgave 1.1, som skjemaet bygger på:</i></p>" + t11.replace(/^\s*<p>[\s\S]*?<\/p>/, "");
  })();
  var L12 = SKJEMA12.split("\n");   // linjene i det ferdige skjemaet
  var KUNDE0 = ["Kunde(Kundenr, Navn, Telefonnr)", L12[3]];
  var KUNDE1 = L12.slice(0, 4), BATTYPE = L12.slice(4, 6), BAS = L12.slice(6, 8);
  var ARB0 = ["Arbeidsordre(Ordrenr, Beskrivelse)", L12[9]], ARB1 = L12.slice(8, 11);
  var FAKT0 = ["Faktura(Fakturanr, Beløp)", "  KN: {Fakturanr}   PN: {Fakturanr}"];
  var FAKT1 = ["Faktura(Fakturanr, Beløp, Ordrenr)", L12[12], L12[13]], FAKT2 = L12.slice(11, 15);
  var BAT0 = ["Båt(Kortnavn, Eksemplar)", L12[16], L12[17]];
  var BAT1 = ["Båt(Kortnavn, Eksemplar, Båsnr)", L12[16], L12[17], L12[19]], BAT2 = L12.slice(15, 20);
  var PORT = L12.slice(20, 23);
  function skjema() { return [].concat.apply([], arguments).join("\n"); }

  var TS12 = [
    { tag: "Vanlig entitet: Kunde",
      tekstRef: R(["En kunde identifiseres med kundenummer.", "Kunden har et navn.", "Kunden skal ha et unikt telefonnummer som kunden kan nås på."],
        ["identifiseres med kundenummer", "et navn", "unikt telefonnummer"]),
      tekst: "Teksten sier at en kunde «identifiseres med kundenummer» og har «et unikt telefonnummer» → derfor tabellen Kunde med to KN: {Kundenr} og {Telefonnr}. Vi velger Kundenr som PN. KUNDE er en vanlig entitet i ER-modellen fra 1.1, og vanlige entiteter tas først.",
      eli5: "Hver kunde får en rad i tabellen Kunde. Både kundenummeret og telefonnummeret er unike, så begge kan skille kundene fra hverandre. Vi velger kundenummeret som hovednøkkel (PN).",
      kode: skjema(KUNDE0) },
    { tag: "Sammensatte adresser",
      tekstRef: R(["I tillegg har kunden en postadresse og en fakturaadresse.", "Begge disse adressene er satt sammen av gatenavn, gatenummer, og postnummer."],
        ["postadresse", "fakturaadresse", "satt sammen av"]),
      tekst: "Teksten sier at begge adressene er «satt sammen av gatenavn, gatenummer, og postnummer» → derfor blir bare de tre delene kolonner, ikke adressen som helhet. Kunden har to slike adresser, så prefiksene Post_ og Faktura_ hindrer like kolonnenavn.",
      eli5: "En adresse har tre rubrikker: gate, nummer og postnummer. Hver rubrikk blir en kolonne. Kunden har to adresser, så vi setter Post_ og Faktura_ foran. Ellers ville to kolonner hett det samme.",
      kode: skjema(KUNDE1) },
    { tag: "Vanlig entitet: Båttype",
      tekstRef: R(["En båttype er identifisert ved et kortnavn, og inneholder dessuten data om modell og typebetegnelse."],
        ["identifisert ved et kortnavn", "modell og typebetegnelse"]),
      tekst: "Teksten sier at en båttype er «identifisert ved et kortnavn» og har «modell og typebetegnelse» → derfor Båttype(Kortnavn, Modell, Typebetegnelse) med Kortnavn som KN og PN.",
      eli5: "Båttypene er en egen liste. Kortnavnet, for eksempel BE6, skiller typene fra hverandre.",
      kode: skjema(KUNDE1, BATTYPE) },
    { tag: "Vanlig entitet: Bås",
      tekstRef: R(["Båsen identifiseres med et nummer og har tilknyttet informasjon om bredde og dybde."],
        ["identifiseres med et nummer", "bredde og dybde"]),
      tekst: "Teksten sier at båsen «identifiseres med et nummer» og har «bredde og dybde» → derfor Bås(Nummer, Bredde, Dybde) med Nummer som KN og PN. Hvilken båt som ligger der, er en relasjon og kommer senere.",
      eli5: "Hver bås får en rad med nummer, bredde og dybde. Nummeret skiller båsene fra hverandre.",
      kode: skjema(KUNDE1, BATTYPE, BAS) },
    { tag: "Vanlige entiteter: Arbeidsordre og Faktura",
      tekstRef: R(["Når firmaet avtaler å gjøre vedlikehold på en båt, opprettes en unik arbeidsordre, identifisert med et ordrenummer, med tilhørende arbeidsbeskrivelse.", "Når vedlikeholdet er ferdig, opprettes en faktura med unikt fakturanummer og fakturabeløp."],
        ["identifisert med et ordrenummer", "arbeidsbeskrivelse", "unikt fakturanummer", "fakturabeløp"]),
      tekst: "Teksten sier at arbeidsordren er «identifisert med et ordrenummer» og har en «arbeidsbeskrivelse», og at fakturaen har «unikt fakturanummer» og «fakturabeløp» → derfor to tabeller med hver sin PN. Koblingene til båt og kunde er relasjoner. De kommer som FN i 1-1- og 1-N-stegene.",
      eli5: "Jobben og regningen får hver sin tabell. Hva de hører til, skriver vi inn litt senere, når vi tar for oss koblingene.",
      kode: skjema(KUNDE1, BATTYPE, BAS, ARB0, FAKT0) },
    { tag: "Svak entitet: Båt",
      tekstRef: R(["En båt identifiseres med båttype og eksemplar, der eksemplar skiller ulike forekomster av samme båttype."],
        ["identifiseres med båttype og eksemplar", "samme båttype"]),
      tekst: "Teksten sier at en båt «identifiseres med båttype og eksemplar» → derfor er BÅT en svak entitet. Båt får PN-en til Båttype (Kortnavn) pluss den svake nøkkelen Eksemplar: PN = {Kortnavn, Eksemplar}. Kortnavn er samtidig FN til Båttype. Da er den identifiserende relasjonen TYPE ferdig, og den får ingen egen tabell.",
      eli5: "En båt heter for eksempel BE6-1. Tallet 1 alene er ikke nok, for det kan også finnes en SN5-1. Derfor trenger tabellen både kortnavnet og tallet for å vite hvilken båt det er.",
      kode: skjema(KUNDE1, BATTYPE, BAS, ARB0, FAKT0, BAT0) },
    { tag: "1-1: FOR",
      tekstRef: R(["Når vedlikeholdet er ferdig, opprettes en faktura med unikt fakturanummer og fakturabeløp.", "Hver arbeidsordre gir opphav til nøyaktig én faktura, og hver faktura hører til nøyaktig én arbeidsordre."],
        ["Når vedlikeholdet er ferdig", "hver faktura hører til nøyaktig én arbeidsordre"]),
      tekst: "Teksten sier at «hver faktura hører til nøyaktig én arbeidsordre», og at fakturaen først lages «Når vedlikeholdet er ferdig» → derfor er FOR 1-1 med FAKTURA total og ARBEIDSORDRE partiell, slik vi valgte i 1.1. FN-en legges på den totale siden: Ordrenr i Faktura. Den er aldri NULL og kan ikke stå på to fakturaer, så den er også KN. Vi slår ikke sammen tabellene, for en ordre kan finnes uten faktura.",
      eli5: "Hver regning hører til én jobb, så vi skriver jobbnummeret på regningen. En jobb har bare én regning, så samme jobbnummer kan aldri stå på to regninger. Da er det unikt, altså en KN.",
      kode: skjema(KUNDE1, BATTYPE, BAS, ARB0, FAKT1, BAT0) },
    { tag: "1-1: LIGGER_I",
      tekstRef: R(["Hvis båten ligger i firmaets havn, skal det registreres hvilken bås båten ligger i.", "En bås kan være tom eller ha én båt, men ikke flere båter på samme tid."],
        ["Hvis båten ligger", "kan være tom", "ikke flere båter på samme tid"]),
      tekst: "Teksten sier «Hvis båten ligger» i havna, og at en bås «kan være tom» → derfor er LIGGER_I 1-1 med partiell deltakelse på begge sider. NULL kan ikke unngås med en FN, så vi legger Båsnr i Båt. Båsnr er unik når den finnes, men den kan være NULL og blir derfor ikke KN.",
      eli5: "En båt ligger på én plass eller ingen. Vi skriver plassnummeret på båten. Ligger båten ikke i havna, står feltet tomt (NULL).",
      kode: skjema(KUNDE1, BATTYPE, BAS, ARB0, FAKT1, BAT1) },
    { tag: "1-N: ANSVARLIG",
      tekstRef: R(["Men dersom en båt er registrert, må den ha en unik kunde som står som ansvarlig for båten."],
        ["må den ha en unik kunde", "står som ansvarlig"]),
      tekst: "Teksten sier at når en båt er registrert, «må den ha en unik kunde som står som ansvarlig» → derfor 1-N med N ved BÅT. FN-en legges på N-siden: Kundenr i Båt. BÅT er total, så Kundenr er aldri NULL.",
      eli5: "En kunde kan ha mange båter, men en båt har én ansvarlig kunde. Det er lett å skrive kundenummeret på hver båt. Alle båtene får ikke plass i én celle hos kunden.",
      kode: skjema(KUNDE1, BATTYPE, BAS, ARB0, FAKT1, BAT2) },
    { tag: "1-N: VEDLIKEHOLD",
      tekstRef: R(["En arbdisordre gjelder bare for én båt."], ["gjelder bare for én båt"]),
      tekst: "Teksten sier «En arbdisordre gjelder bare for én båt» (skrivefeilen står i originalen) → derfor 1-N med N ved ARBEIDSORDRE, og FN-en står i Arbeidsordre. Båt har sammensatt PN, så FN-en blir også sammensatt: (Kortnavn, Eksemplar). Bare Kortnavn ville pekt på en båttype, ikke på en båt.",
      eli5: "Hver jobb gjelder én båt, så jobben får båtens fulle navn: både kortnavnet og tallet. Bare BE6 er ikke nok, for det kan finnes mange BE6-båter.",
      kode: skjema(KUNDE1, BATTYPE, BAS, ARB1, FAKT1, BAT2) },
    { tag: "1-N: SENDT_TIL",
      tekstRef: R(["Det registreres så dato for når faktura og tilhørende arbeidsordre sendes til kunden som skal betale fakturaen (det trenger ikke være båtens eier)."],
        ["dato for når", "sendes til kunden som skal betale", "trenger ikke være båtens eier"]),
      tekst: "Teksten sier at fakturaen «sendes til kunden som skal betale», og at det registreres en «dato for når» → derfor 1-N med N ved FAKTURA. FN-en til betaleren står i Faktura, og relasjonsattributtet Dato følger med som Dato_sendt. Det «trenger ikke være båtens eier», så vi kaller FN-en Betaler. Begge kan være NULL til fakturaen er sendt.",
      eli5: "Regningen får nummeret til den som skal betale, og datoen den ble sendt. Den som betaler, kan være en annen enn den som eier båten. Derfor heter kolonnen Betaler.",
      kode: skjema(KUNDE1, BATTYPE, BAS, ARB1, FAKT2, BAT2) },
    { tag: "Flerverdi: Porttelefon",
      tekstRef: R(["I tillegg kan kunden ha registrert en eller flere andre telefonnummer som kunden kan ringe inn fra for å åpne porten til en havn utenfor åpningstid.", "Merk at de ekstra telefonnumrene er knyttet til kunden, ikke til båten."],
        ["en eller flere", "knyttet til kunden"]),
      tekst: "Teksten sier at kunden kan ha «en eller flere» andre telefonnumre, og at de er «knyttet til kunden» → derfor er Porttelefon et flerverdiattributt på KUNDE. Én celle kan bare ha én verdi, så det får egen tabell med Kundenr og nummeret. KN er begge kolonnene, og Kundenr er FN til Kunde. Nå er skjemaet ferdig og likt løsningen.",
      eli5: "En kunde kan ha mange portnumre, men en celle har bare plass til ett. Derfor får numrene sin egen lille tabell med én rad per nummer. Hver rad sier hvilken kunde nummeret hører til.",
      kode: skjema(KUNDE1, BATTYPE, BAS, ARB1, FAKT2, BAT2, PORT) }
  ];

  /* 1.3: begge uttrykkene vokser innenfra og ut */
  var Q131 = "Skriv et relasjonsalgebrauttrykk som finner navn og kundenummer for alle kunder som bor i postnummer 1350.";
  var Q132 = "Skriv et relasjonsalgebrauttrykk som finner navn og telefonnummer for alle kunder som har minst én båt.";
  function M(t) { return "<mark>" + t + "</mark>"; }
  function RA2(a, b) {
    return '<p class="mono"><b>1.3.1</b>&nbsp;&nbsp;' + a + "</p>" + (b ? '<p class="mono"><b>1.3.2</b>&nbsp;&nbsp;' + b + "</p>" : "");
  }
  var SIG = "σ<sub>Post_postnr = '1350'</sub>(", PI1 = "π<sub>Kundenr, Navn</sub>(", PI2 = "π<sub>Navn, Telefonnr</sub>(";
  var JOIN = "Kunde ⋈<sub>Kunde.Kundenr = Båt.Kundenr</sub> Båt";
  var RA131 = PI1 + SIG + "Kunde))";
  var TS13 = [
    { tag: "1.3.1: hvilken tabell?",
      tekstRef: R(["I denne oppgaven skal du bruke relasjonsskjemaet du laget i forrige oppgave.", Q131], ["relasjonsskjemaet du laget i forrige oppgave", "kunder"]),
      tekst: "Teksten sier at vi skal bruke «relasjonsskjemaet du laget i forrige oppgave», og spør etter «kunder» → derfor starter vi innerst med tabellen Kunde fra 1.2. Navn, Kundenr og postnumrene står alle der, så vi trenger ingen join.",
      eli5: "Alt vi trenger til det første spørsmålet, står i kundetabellen. Den legger vi på bordet først.",
      html: RA2(M("Kunde")) },
    { tag: "1.3.1: σ velger radene",
      tekstRef: R([Q131], ["bor i postnummer 1350"]),
      tekst: "Teksten sier «bor i postnummer 1350» → derfor σ<sub>Post_postnr = '1350'</sub> rundt Kunde. «bor i» betyr postadressen, ikke fakturaadressen. Postnummer er tekst, så konstanten står i fnutter.",
      eli5: "σ er en sil. Den slipper bare gjennom kundene som bor i 1350. «Bor i» er hjemmeadressen, ikke adressen regningen går til.",
      html: RA2(M(SIG) + "Kunde" + M(")")) },
    { tag: "1.3.1: π velger kolonnene",
      tekstRef: R([Q131], ["navn og kundenummer"]),
      tekst: "Teksten ber om «navn og kundenummer» → derfor π<sub>Kundenr, Navn</sub> ytterst. π må stå utenfor σ. Ellers er Post_postnr klippet bort før σ får teste den.",
      eli5: "π er en saks. Den klipper bort alle kolonner utenom kundenummer og navn. Vi siler først og klipper etterpå, ellers har vi kastet postnummeret før vi fikk se på det.",
      html: RA2(M(PI1) + SIG + "Kunde)" + M(")")) },
    { tag: "1.3.2: koble Kunde og Båt",
      tekstRef: R([Q132], ["har minst én båt"]),
      tekst: "Teksten spør etter kunder som «har minst én båt» → derfor join Kunde med Båt på kundenummeret. Bare Båt vet hvem som eier en båt, for Båt.Kundenr er FN til Kunde. En kunde uten båt får ingen partner i Båt og faller bort. Det er akkurat «minst én».",
      eli5: "Join limer hver båt til eieren sin. Kunder uten båt har ingenting å limes til, så de blir borte. Da står bare kundene med minst én båt igjen.",
      html: RA2(RA131, M(JOIN)) },
    { tag: "1.3.2: π velger kolonnene",
      tekstRef: R([Q132], ["navn og telefonnummer"]),
      tekst: "Teksten ber om «navn og telefonnummer» → derfor π<sub>Navn, Telefonnr</sub> ytterst. Telefonnr er det unike nummeret i Kunde, ikke porttelefonene. En kunde med to båter gir to like rader etter π. Relasjonsalgebra arbeider med mengder, så kunden står bare én gang, og vi trenger ingen telling.",
      eli5: "Til slutt klipper π bort alt utenom navn og telefon. Kari har to båter og blir to like rader, men i relasjonsalgebra står like rader bare én gang.",
      html: RA2(RA131, M(PI2) + JOIN + M(")")) }
  ];

  var TS_TEKST = "<p>Over scenen står oppgaveteksten. Setningen som styrer steget er grønn, og ordene som avgjør valget er gule. Svaret vokser ett steg om gangen, og det som er nytt i steget, er uthevet.</p>";
  if (H.oppg["1-2"]) H.oppg["1-2"].demoer.unshift({ type: "tekstSteg", tittel: "Fra oppgavetekst til skjema, steg for steg", spraak: "sql", oppgavetekst: TEKST12, steg: TS12,
    tekst: TS_TEKST + "<p>Oppgave 1.2 er bare én setning, så under den står beskrivelsen fra 1.1. Stegene følger kursets rekkefølge: vanlige entiteter, svak entitet, 1-1, 1-N og flerverdi. Det siste steget er hele skjemaet fra løsningen.</p>",
    tekstEli5: "<p>Vi leser beskrivelsen bit for bit og bygger tabellene én regel om gangen. Det grønne i teksten viser hvilken bit vi leser nå, og det uthevede i skjemaet er det vi nettopp skrev.</p>" });
  if (H.oppg["1-3"]) H.oppg["1-3"].demoer.unshift({ type: "tekstSteg", tittel: "Fra oppgavetekst til uttrykk, steg for steg", spraak: "html", steg: TS13,
    tekst: TS_TEKST + "<p>Uttrykkene bygges innenfra og ut: først tabellen, så σ eller join, og til slutt π ytterst.</p>",
    tekstEli5: "<p>Vi leser spørsmålet bit for bit. For hver bit legger vi til en ny del av uttrykket, fra innerst til ytterst. Det grønne i teksten viser hvilken bit vi leser nå.</p>" });
})();
