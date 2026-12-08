/* ============================================================
   IN2090 · fig/h2025-er.js
   Figurer til eksamen-h2025-del1.html, del 1 (1.1 ER-modell, 1.2 realisering, 1.3 relasjonsalgebra).
   Tegnes der teksten har <div data-fig="id"></div> (core.js IN.tegnFigurer).
   Eksempeldataene (kunder, båter, ordrer, fakturaer) er våre egne og brukes likt i alle tre fanene.
   Klassisk script, lastes etter core.js, viz-relation.js og viz-er.js. Eksamensbanken lastes senere,
   så den ferdige ER-modellen hentes først når figuren tegnes (getter).
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  IN.fig = IN.fig || {};

  /* Oppgavetipsene (viz-er.js, fig.tips) til utsnittene under er de samme som til hele svaret i eksamensbanken.
     Banken lastes senere, så tipsene hentes først når figuren tegnes (getter). */
  function medTips(er) {
    Object.defineProperty(er, "tips", { enumerable: true, configurable: true, get: function () {
      var p = IN.PERFEKT && IN.PERFEKT["H2025-1.1"], svar = p && p.svar && p.svar[0] && p.svar[0].er;
      return (svar && svar.tips) || null;
    } });
    return er;
  }

  /* ---------- KUNDE med alle attributtene ---------- */
  var KUNDE_ER = {
    entiteter: [
      { id: "KUNDE", navn: "KUNDE", pos: [1.5, 1], attr: [
        { navn: "Kundenr", nokkel: true, ang: 245 },
        { navn: "Navn", ang: 295 },
        { navn: "Telefonnr", nokkel: true, ang: 0 },
        { navn: "Porttelefon", flerverdi: true, ang: 180 },
        { navn: "Postadresse", ang: 130, deler: [{ navn: "Gatenavn" }, { navn: "Gatenr" }, { navn: "Postnr" }] },
        { navn: "Fakturaadresse", ang: 50, deler: [{ navn: "Gatenavn" }, { navn: "Gatenr" }, { navn: "Postnr" }] }
      ] }
    ],
    relasjoner: []
  };
  medTips(KUNDE_ER);

  IN.fig["h25-er-kunde"] = {
    tittel: "ER-figur: KUNDE med to nøkler, to sammensatte adresser og flerverdiattributtet Porttelefon",
    er: KUNDE_ER,
    erOpts: { cell: [220, 150] },
    merknad: "Kundenr og Telefonnr er understreket hver for seg: to nøkler, hver av dem nok alene. Adressene har hver sine tre deler. Porttelefon har dobbel oval fordi en kunde kan ha mange slike numre."
  };

  /* ---------- Lese kardinalitet: ANSVARLIG ---------- */
  IN.fig["h25-er-ansvarlig"] = {
    tittel: "ER-figur: KUNDE 1, ANSVARLIG, N BÅT, med dobbel strek ved BÅT",
    er: medTips({
      entiteter: [
        { id: "KUNDE", navn: "KUNDE", pos: [0, 0], attr: [] },
        { id: "BAT", navn: "BÅT", svak: true, pos: [2, 0], attr: [] }
      ],
      relasjoner: [
        { id: "ANSVARLIG", navn: "ANSVARLIG", pos: [1, 0],
          ledd: [{ entitet: "KUNDE", kard: "1", total: false }, { entitet: "BAT", kard: "N", total: true }] }
      ]
    }),
    erOpts: { cell: [190, 80] },
    merknad: "Velg én båt og spør: hvor mange ansvarlige kunder kan den ha? Én. Derfor står 1 ved KUNDE. Velg én kunde: hun kan ha mange båter, så N står ved BÅT. Dobbel strek ved BÅT fordi hver båt må ha en ansvarlig. Enkel strek ved KUNDE fordi kunder uten båt er lov."
  };

  /* ---------- Svak entitet: BÅT under BÅTTYPE ---------- */
  var SVAK_ER = {
    entiteter: [
      { id: "BATTYPE", navn: "BÅTTYPE", pos: [0, 0], attr: [
        { navn: "Kortnavn", nokkel: true, ang: -110 }, { navn: "Modell", ang: 180 }, { navn: "Typebetegnelse", ang: 110 } ] },
      { id: "BAT", navn: "BÅT", svak: true, pos: [2, 0], attr: [{ navn: "Eksemplar", delvisNokkel: true, ang: -70 }] }
    ],
    relasjoner: [
      { id: "TYPE", navn: "TYPE", identifiserende: true, pos: [1, 0],
        ledd: [{ entitet: "BATTYPE", kard: "1", total: false }, { entitet: "BAT", kard: "N", total: true }] }
    ]
  };
  medTips(SVAK_ER);

  IN.fig["h25-er-svak-tabell"] = {
    tittel: "Svak entitet: BÅT identifiseres av båttype og eksemplar, vist som ER-figur og som eksempelrader",
    er: SVAK_ER,
    erOpts: { cell: [200, 120] },
    tabeller: [
      { navn: "Båttype", kolonner: [{ navn: "Kortnavn", pk: true }, "Modell", "Typebetegnelse"],
        rader: [["BE6", "BRIG EAGLE 6", "RIB"], ["SN5", "SNEKKE 5", "Snekke"], ["XR9", "XR 9", "Seilbåt"]],
        marks: { rader: { 2: "hit" } }, caption: "XR9 har ingen båt: BÅTTYPE er partiell" },
      { navn: "Båt", kolonner: [{ navn: "Kortnavn", pk: true, fk: "Båttype" }, { navn: "Eksemplar", pk: true }],
        rader: [["BE6", 1], ["BE6", 2], ["SN5", 1]],
        marks: { celler: { "0,1": "hit", "2,1": "hit" } }, caption: "Eksemplar 1 finnes to ganger" }
    ],
    merknad: "Eksemplar alene er ikke unik: BE6-1 og SN5-1 har begge eksemplar 1. Først paret (Kortnavn, Eksemplar) peker ut én båt. Derfor er BÅT svak (dobbelt rektangel), Eksemplar svak nøkkel (stiplet understrek) og TYPE identifiserende (dobbel rombe)."
  };

  /* ---------- Hele vårt ER-svar (fra eksamensbanken når figuren tegnes) ---------- */
  Object.defineProperty(IN.fig, "h25-er-svar", {
    enumerable: true, configurable: true,
    get: function () {
      var p = IN.PERFEKT && IN.PERFEKT["H2025-1.1"], er = p && p.svar && p.svar[0] && p.svar[0].er;
      return {
        tittel: "ER-figur: hele modellen for fritidsbåt-firmaet med seks entiteter og seks relasjoner",
        er: er || { entiteter: [], relasjoner: [] },
        merknad: "Tallet ved en entitet sier hvor mange av den den andre siden kan kobles til. Dobbel strek betyr total deltakelse. BÅT er svak med svak nøkkel Eksemplar, og TYPE er den identifiserende relasjonen."
      };
    }
  });

  /* ---------- 1.2: KUNDE blir to tabeller ---------- */
  IN.fig["h25-real-kunde"] = {
    tittel: "Realisering av KUNDE: adressene flates ut med prefiks, Porttelefon får egen tabell",
    er: KUNDE_ER,
    erOpts: { cell: [220, 150] },
    skjema:
      "Kunde(Kundenr, Navn, Telefonnr, Post_gatenavn, Post_gatenr, Post_postnr,\n" +
      "      Faktura_gatenavn, Faktura_gatenr, Faktura_postnr)\n" +
      "  KN: {Kundenr}, {Telefonnr}\n  PN: {Kundenr}\n\n" +
      "Porttelefon(Kundenr, Porttelefonnr)\n" +
      "  KN: {Kundenr, Porttelefonnr}\n  PN: {Kundenr, Porttelefonnr}\n" +
      "  FN: Kundenr → Kunde(Kundenr)",
    merknad: "Bare bladene i de sammensatte attributtene blir kolonner, og prefiksene Post_ og Faktura_ skiller de to adressene. Begge nøklene blir KN, og vi velger Kundenr som PN. Flerverdiattributtet kan ikke stå i én celle, så det får sin egen tabell der begge kolonnene til sammen er KN."
  };

  /* ---------- 1.2: svak entitet ---------- */
  IN.fig["h25-real-svak"] = {
    tittel: "Realisering av den svake entiteten BÅT: PN er Kortnavn fra BÅTTYPE pluss Eksemplar",
    er: SVAK_ER,
    erOpts: { cell: [200, 120] },
    skjema:
      "Båt(Kortnavn, Eksemplar, …)\n  KN: {Kortnavn, Eksemplar}\n  PN: {Kortnavn, Eksemplar}\n  FN: Kortnavn → Båttype(Kortnavn)\n\n" +
      "Arbeidsordre(Ordrenr, Beskrivelse, Kortnavn, Eksemplar)\n  FN: (Kortnavn, Eksemplar) → Båt(Kortnavn, Eksemplar)",
    merknad: "Kortnavn i Båt er både en del av PN og en FN til Båttype. Det er hele realiseringen av TYPE, så den identifiserende relasjonen får ingen egen tabell. Alt som peker på en båt, må bruke begge kolonnene, slik Arbeidsordre gjør."
  };

  /* ---------- 1.2: hvorfor Ordrenr må være KN i Faktura ---------- */
  IN.fig["h25-real-faktura-kn"] = {
    tittel: "Tabeller: Faktura der Ordrenr ikke er unik, og Arbeidsordre med en ordre uten faktura",
    tabeller: [
      { navn: "Faktura (uten KN på Ordrenr)", kolonner: [{ navn: "Fakturanr", pk: true }, "Beløp", { navn: "Ordrenr", fk: "Arbeidsordre" }],
        rader: [[9001, 4500, 801], [9002, 3200, 802], [9004, 1200, 801]],
        marks: { celler: { "0,2": "hit", "2,2": "hit" } }, caption: "Ordre 801 har fått to fakturaer" },
      { navn: "Arbeidsordre", kolonner: [{ navn: "Ordrenr", pk: true }, "Beskrivelse"],
        rader: [[801, "Bunnstoff"], [802, "Motorservice"], [803, "Ny propell"], [804, "Vinterlagring"]],
        marks: { rader: { 3: "hit" } }, caption: "804 er ikke ferdig og har ingen faktura ennå" }
    ],
    merknad: "FOR er 1-1, og FAKTURA er total. FN-en Ordrenr legges i Faktura, der den aldri er NULL. Men uten KN på Ordrenr kan to fakturaer peke på samme ordre, og da er det ikke lenger «nøyaktig én faktura» per ordre. Løsningen er å skrive KN: {Fakturanr}, {Ordrenr}. Ordre 804 viser hvorfor vi ikke slår sammen tabellene: en arbeidsordre kan finnes før fakturaen."
  };

  /* ---------- 1.2: LIGGER_I, partiell på begge sider ---------- */
  IN.fig["h25-real-ligger-i"] = {
    tittel: "Realisering av LIGGER_I: FN Båsnr i Båt, NULL for båter som ikke ligger i havna",
    er: {
      entiteter: [
        { id: "BAT", navn: "BÅT", svak: true, pos: [0, 0], attr: [] },
        { id: "BAS", navn: "BÅS", pos: [2, 0], attr: [{ navn: "Nummer", nokkel: true, ang: -90 }] }
      ],
      relasjoner: [
        { id: "LIGGER_I", navn: "LIGGER_I", pos: [1, 0],
          ledd: [{ entitet: "BAT", kard: "1", total: false }, { entitet: "BAS", kard: "1", total: false }] }
      ]
    },
    erOpts: { cell: [190, 90] },
    tabeller: [
      { navn: "Båt", kolonner: [{ navn: "Kortnavn", pk: true }, { navn: "Eksemplar", pk: true }, { navn: "Båsnr", fk: "Bås" }],
        rader: [["BE6", 1, 12], ["BE6", 2, null], ["SN5", 1, 7], ["SN5", 2, null]],
        marks: { rader: { 1: "hit", 3: "hit" } }, caption: "To båter ligger ikke i havna" },
      { navn: "Bås", kolonner: [{ navn: "Nummer", pk: true }, "Bredde", "Dybde"],
        rader: [[7, 3.0, 1.5], [12, 3.5, 2.0], [15, 4.0, 2.5]],
        marks: { rader: { 2: "hit" } }, caption: "Bås 15 er tom" }
    ],
    merknad: "Begge sider er partielle, så uansett hvor FN-en legges, blir noen celler NULL. Vi legger den i Båt. Båsnr skal være unik der den finnes (to båter kan ikke ligge i samme bås), men den er ikke KN fordi den kan være NULL. Alternativene er FN i Bås (Båt_kortnavn, Båt_eksemplar) eller en egen tabell Ligger_i med to KN-er og ingen NULL. Alle tre er riktige når valget begrunnes."
  };

  /* ---------- 1.3: naturlig join-fellen ---------- */
  IN.fig["h25-ra-natur-felle"] = {
    tittel: "Tabeller: naturlig join mellom Kunde og en Båt med kolonnen Navn (båtnavn) gir tomt svar",
    tabeller: [
      { navn: "Kunde", kolonner: [{ navn: "Kundenr", pk: true }, "Navn"], rader: [[101, "Kari"], [103, "Liv"], [104, "Ola"]] },
      { navn: "Båt (med båtnavn)", kolonner: [{ navn: "Kortnavn", pk: true }, { navn: "Eksemplar", pk: true }, { navn: "Kundenr", fk: "Kunde" }, "Navn"],
        rader: [["BE6", 1, 101, "Måken"], ["BE6", 2, 103, "Bølgen"], ["SN5", 2, 104, "Tante Olga"]] },
      { navn: "Kunde ⋈ Båt", kolonner: ["Kundenr", "Navn", "Kortnavn", "Eksemplar"], rader: [], tom: "Ingen rader" }
    ],
    merknad: "Naturlig join kobler på alle kolonner med likt navn, her både Kundenr og Navn. Ingen kunde heter det samme som båten sin, så svaret blir tomt. I skjemaet vårt fra 1.2 er Kundenr det eneste felles navnet i Kunde og Båt, så der virker naturlig join. Join med betingelse, Kunde ⋈<sub>Kunde.Kundenr = Båt.Kundenr</sub> Båt, er trygt uansett."
  };
})();
