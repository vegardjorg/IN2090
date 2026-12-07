/* ============================================================
   IN2090 guide · fig/02-realisering.js
   Illustrasjoner til 02-realisering.html. Tegnes der teksten har <div data-fig="id"></div> (core.js IN.tegnFigurer).
   Klassisk script, lastes etter core.js, viz-relation.js og viz-er.js.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  IN.fig = IN.fig || {};

  /* ---------- Entiteter: to sammensatte attributter med like delnavn ---------- */
  IN.fig["real-prefiks-sammensatt"] = {
    tittel: "ER-figur: PLATESELSKAP med to sammensatte attributter, Postadresse og Besøksadresse, og tabellen de gir",
    er: {
      entiteter: [
        { id: "PS", navn: "PLATESELSKAP", pos: [1, 0.6], attr: [
          { navn: "Orgnr", nokkel: true, ang: -90 },
          { navn: "Postadresse", ang: 180, deler: [ { navn: "Gatenavn" }, { navn: "Postnr" } ] },
          { navn: "Besøksadresse", ang: 0, deler: [ { navn: "Gatenavn" }, { navn: "Postnr" } ] }
        ] }
      ],
      relasjoner: []
    },
    erOpts: { cell: [220, 120] },
    skjema: "Plateselskap(Orgnr, Post_gatenavn, Post_postnr, Besok_gatenavn, Besok_postnr)\n  KN: {Orgnr}\n  PN: {Orgnr}",
    merknad: "Bare bladene blir kolonner. Begge adressene har bladene Gatenavn og Postnr, så kolonnene får et prefiks etter det sammensatte attributtet, slik løsningsforslaget til H2025 (1.2) gjør."
  };

  /* ---------- Svake: flere identifiserende entiteter ---------- */
  IN.fig["real-svak-to-identifiserende"] = {
    tittel: "ER-figur: den svake entiteten LYDPRØVE med to identifiserende entiteter, ARTIST og SCENE, og tabellen den gir",
    er: {
      entiteter: [
        { id: "ARTIST", navn: "ARTIST", pos: [0, 0], attr: [ { navn: "Artistnr", nokkel: true, ang: -90 } ] },
        { id: "LYDPRØVE", navn: "LYDPRØVE", svak: true, pos: [2, 0], attr: [
          { navn: "Dato", delvisNokkel: true, ang: -60 }, { navn: "Tid", ang: 0 } ] },
        { id: "SCENE", navn: "SCENE", pos: [2, 2], attr: [ { navn: "Navn", nokkel: true, ang: 180 } ] }
      ],
      relasjoner: [
        { id: "AV", navn: "AV", identifiserende: true, pos: [1, 0],
          ledd: [ { entitet: "ARTIST", kard: "1", total: false }, { entitet: "LYDPRØVE", kard: "N", total: true } ], attr: [] },
        { id: "PAA", navn: "PÅ", identifiserende: true, pos: [2, 1],
          ledd: [ { entitet: "SCENE", kard: "1", total: false }, { entitet: "LYDPRØVE", kard: "N", total: true } ], attr: [] }
      ]
    },
    erOpts: { cell: [170, 90] },
    skjema: "Lydprøve(Artist, Scene, Dato, Tid)\n  KN: {Artist, Scene, Dato}\n  PN: {Artist, Scene, Dato}\n  FN: (Artist) -> Artist(Artistnr)\n  FN: (Scene) -> Scene(Navn)",
    merknad: "LYDPRØVE har to identifiserende relasjoner (doble romber). PN-en til begge de identifiserende entitetene kommer med, sammen med den svake nøkkelen Dato, og hver av dem gir sin egen FN."
  };

  /* ---------- Svake: FN mot bare en del av PN-en ---------- */
  IN.fig["real-svak-fn-del-av-pn"] = {
    tittel: "Tabeller: Konsert med to konserter som starter 18:00, og en låtplass som bare peker på Start",
    tabeller: [
      { navn: "Konsert", kolonner: [{ navn: "Scene", pk: true }, { navn: "Start", pk: true }, "Slutt"],
        rader: [["Teltet", "18:00", "19:00"], ["Teltet", "20:00", "21:30"], ["Månescenen", "18:00", "19:15"]],
        marks: { celler: { "0,1": "hit", "2,1": "hit" } } },
      { navn: "Låtplass (feil FN)", kolonner: [{ navn: "Start", fk: "Konsert" }, "Nr", "Låttittel"],
        rader: [["18:00", 1, "Vind"]],
        marks: { celler: { "0,0": "hit" } } }
    ],
    merknad: "Låtplassen sier bare 18:00, men to konserter starter da. Start er ikke en KN i Konsert, så FN-en må være hele (Scene, Start)."
  };

  /* ---------- 1:1: de fire valgene for SJEF ---------- */
  IN.fig["real-11-fire-valg"] = {
    tittel: "ER-figur: 1:1-relasjonen SJEF, total ved SCENE, og de fire måtene å realisere den på",
    er: {
      entiteter: [
        { id: "SCENE", navn: "SCENE", pos: [0, 0], attr: [ { navn: "Navn", nokkel: true, ang: -90 } ] },
        { id: "FRIVILLIG", navn: "FRIVILLIG", pos: [2, 0], attr: [ { navn: "Epost", nokkel: true, ang: -90 } ] }
      ],
      relasjoner: [
        { id: "SJEF", navn: "SJEF", pos: [1, 0],
          ledd: [ { entitet: "SCENE", kard: "1", total: true }, { entitet: "FRIVILLIG", kard: "1", total: false } ], attr: [] }
      ]
    },
    erOpts: { cell: [170, 90] },
    skjema: "1  Sammensmelting: ikke lov her, FRIVILLIG er partiell\n\n" +
      "2  Scene(Navn, Kapasitet, Sjef)\n     KN: {Navn}, {Sjef}\n     PN: {Navn}\n     FN: (Sjef) -> Frivillig(Epost)\n     -- ingen NULL: best her\n\n" +
      "3  Frivillig(Epost, Fornavn, Etternavn, Fdato, Sjef_for)\n     KN: {Epost}\n     PN: {Epost}\n     FN: (Sjef_for) -> Scene(Navn)\n     -- NULL for alle som ikke er sjef\n\n" +
      "4  Sjef(Scene, Frivillig)\n     KN: {Scene}, {Frivillig}\n     PN: {Scene}\n     FN: (Scene) -> Scene(Navn)\n     FN: (Frivillig) -> Frivillig(Epost)\n     -- ingen NULL, men én tabell mer",
    merknad: "Dobbel strek ved SCENE gjør valg 2 best: FN-en står på den totale siden, er aldri NULL og blir en KN."
  };

  /* ---------- 1:1: sammensmelting når bare én side er total ---------- */
  IN.fig["real-11-sammensmelting-feil"] = {
    tittel: "Tabell: Scene og Frivillig slått sammen, med NULL i scenekolonnene for frivillige som ikke er sjef",
    tabeller: [
      { navn: "Frivillig og Scene slått sammen (feil)", kolonner: [{ navn: "Epost", pk: true }, "Fornavn", "Navn", "Kapasitet"],
        rader: [["ada@fest.no", "Ada", "Teltet", 800], ["bo@fest.no", "Bo", "Månescenen", 3000],
                ["cem@fest.no", "Cem", null, null], ["dina@fest.no", "Dina", null, null]],
        marks: { celler: { "2,2": "hit", "2,3": "hit", "3,2": "hit", "3,3": "hit" } } }
    ],
    merknad: "Cem og Dina er ikke sjef for noen scene, så scenekolonnene blir NULL, også Navn, som skulle vært en KN."
  };

  /* ---------- 1:N: egen tabell med feil PN ---------- */
  IN.fig["real-1n-feil-pn"] = {
    tittel: "Tabell: Kontrakt med PN {Artist, Plateselskap}, der samme artist står med to plateselskaper",
    tabeller: [
      { navn: "Kontrakt med PN {Artist, Plateselskap} (feil)",
        kolonner: [{ navn: "Artist", pk: true, fk: "Artist" }, { navn: "Plateselskap", pk: true, fk: "Plateselskap" }, "Signert"],
        rader: [[1, 900111, "2025-03-01"], [1, 900222, "2025-06-10"], [2, 900111, "2024-11-15"]],
        marks: { celler: { "0,0": "hit", "1,0": "hit" } } }
    ],
    merknad: "Paret er unikt, så begge radene for artist 1 er lov. Men 1 ved PLATESELSKAP sier høyst ett plateselskap per artist. Med PN {Artist} blir den andre raden avvist."
  };

  /* ---------- M:N: relasjonsattributt i PN ---------- */
  IN.fig["real-mn-honorar-i-pn"] = {
    tittel: "Tabell: Spiller med Honorar i PN, der samme artist og konsert står to ganger",
    tabeller: [
      { navn: "Spiller med Honorar i PN (feil)",
        kolonner: [{ navn: "Artist", pk: true }, { navn: "Scene", pk: true }, { navn: "Start", pk: true }, { navn: "Honorar", pk: true }],
        rader: [[1, "Teltet", "18:00", 40000], [1, "Teltet", "18:00", 55000]],
        marks: { rader: { 0: "hit", 1: "hit" } } }
    ],
    merknad: "De to radene er forskjellige bare i Honorar, så PN-en slipper begge inn. Samme artist har da to honorarer for samme konsert."
  };

  /* ---------- Flerverdi som også er sammensatt ---------- */
  IN.fig["real-flerverdi-sammensatt"] = {
    tittel: "ER-figur: FRIVILLIG med flerverdiattributtet Telefon, som har delene Landskode og Nummer, og tabellen det gir",
    er: {
      entiteter: [
        { id: "FRIVILLIG", navn: "FRIVILLIG", pos: [0, 0.3], attr: [
          { navn: "Epost", nokkel: true, ang: 180 },
          { navn: "Telefon", flerverdi: true, ang: 0, deler: [ { navn: "Landskode" }, { navn: "Nummer" } ] }
        ] }
      ],
      relasjoner: []
    },
    erOpts: { cell: [200, 110] },
    tabeller: [
      { navn: "Telefon",
        kolonner: [{ navn: "Frivillig", pk: true, fk: "Frivillig" }, { navn: "Landskode", pk: true }, { navn: "Nummer", pk: true }],
        rader: [["ada@fest.no", "+47", "91234567"], ["ada@fest.no", "+46", "701234567"], ["bo@fest.no", "+47", "92345678"]] }
    ],
    merknad: "Dobbel oval: flerverdi. Bladene Landskode og Nummer blir kolonner, og alle tre kolonnene sammen er PN. Ada står to ganger, men hver kombinasjon bare én gang. (Eget eksempel: forelesningene viser ikke et attributt som er både flerverdi og sammensatt, men reglene er de samme.)"
  };

  /* ---------- Hele: total deltakelse på den refererte siden ---------- */
  IN.fig["real-ikke-handhevet"] = {
    tittel: "ER-figur: KONTRAKT med dobbel strek ved PLATESELSKAP, og tabeller der et plateselskap ikke har noen artist",
    er: {
      entiteter: [
        { id: "ARTIST", navn: "ARTIST", pos: [0, 0], attr: [ { navn: "Artistnr", nokkel: true, ang: -90 } ] },
        { id: "PLATESELSKAP", navn: "PLATESELSKAP", pos: [2, 0], attr: [ { navn: "Orgnr", nokkel: true, ang: -90 } ] }
      ],
      relasjoner: [
        { id: "KONTRAKT", navn: "KONTRAKT", pos: [1, 0],
          ledd: [ { entitet: "ARTIST", kard: "N", total: false }, { entitet: "PLATESELSKAP", kard: "1", total: true } ], attr: [] }
      ]
    },
    erOpts: { cell: [180, 90] },
    tabeller: [
      { navn: "Plateselskap", kolonner: [{ navn: "Orgnr", pk: true }, "Navn"],
        rader: [[900111, "Lydbølge"], [900222, "Stille Plater"]], marks: { rader: { 1: "hit" } } },
      { navn: "Artist", kolonner: [{ navn: "Artistnr", pk: true }, "Kunstnernavn", { navn: "Plateselskap", fk: "Plateselskap" }],
        rader: [[1, "Nordlys", 900111], [2, "Kai Kvist", 900111], [3, "Myra", null]] }
    ],
    merknad: "Dobbel strek ved PLATESELSKAP: hvert plateselskap skal ha minst én artist. Ingen artist peker på 900222, men skjemaet godtar likevel raden."
  };

  /* ---------- Hele: bare 1NF er garantert ---------- */
  IN.fig["real-bcnf-postnr"] = {
    tittel: "Tabell: Frivillig med Postnr og Poststed, der poststedet gjentas for samme postnummer",
    tabeller: [
      { navn: "Frivillig", kolonner: [{ navn: "Epost", pk: true }, "Postnr", "Poststed"],
        rader: [["ada@fest.no", "0150", "Oslo"], ["bo@fest.no", "0150", "Oslo"], ["cem@fest.no", "5003", "Bergen"]],
        marks: { celler: { "0,1": "hit", "0,2": "hit", "1,1": "hit", "1,2": "hit" } } }
    ],
    merknad: "Oslo lagres på nytt for hver frivillig med postnummer 0150. Det er FD-en Postnr → Poststed, og den finnes ikke i ER-diagrammet."
  };

  /* ---------- Ternær: 1 på to sider ---------- */
  IN.fig["real-ternaer-to-kn"] = {
    tittel: "ER-figur: den ternære relasjonen VAKT med 1 ved både OPPGAVE og SCENE, og skjemaet med to KN-er",
    er: {
      entiteter: [
        { id: "FRIVILLIG", navn: "FRIVILLIG", pos: [0, 0], attr: [ { navn: "Epost", nokkel: true, ang: -90 } ] },
        { id: "SCENE", navn: "SCENE", pos: [2, 0], attr: [ { navn: "Navn", nokkel: true, ang: -90 } ] },
        { id: "OPPGAVE", navn: "OPPGAVE", pos: [1, 2], attr: [ { navn: "Navn", nokkel: true, ang: 180 } ] }
      ],
      relasjoner: [
        { id: "VAKT", navn: "VAKT", pos: [1, 1],
          ledd: [ { entitet: "FRIVILLIG", kard: "N", total: false },
                  { entitet: "SCENE", kard: "1", total: false },
                  { entitet: "OPPGAVE", kard: "1", total: true } ],
          attr: [ { navn: "Timer", ang: 0 } ] }
      ]
    },
    erOpts: { cell: [170, 85] },
    skjema: "Vakt(Frivillig, Scene, Oppgave, Timer)\n  KN: {Frivillig, Scene}, {Frivillig, Oppgave}\n  PN: {Frivillig, Scene}\n  FN: (Frivillig) -> Frivillig(Epost)\n  FN: (Scene) -> Scene(Navn)\n  FN: (Oppgave) -> Oppgave(Navn)",
    merknad: "1 ved OPPGAVE gir KN {Frivillig, Scene}. 1 ved SCENE gir KN {Frivillig, Oppgave}. Hver 1-side gir en KN av de to andre FN-ene, og Timer er aldri med. Dette er en variant av VAKT med andre tall enn i hovedeksempelet."
  };
})();
