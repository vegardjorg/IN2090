/* ============================================================
   IN2090 guide · fig/01-er.js
   Illustrasjoner til 01-er.html. Tegnes der teksten har <div data-fig="id"></div> (core.js IN.tegnFigurer).
   Konvensjon som i data-er.js: ledd[].kard står på streken mellom den entiteten og romben,
   total: true = dobbel strek ved den entiteten. «Feil og riktig» tegnes i samme figur, og
   merknaden sier hvilken del som er hvilken.
   Klassisk script, lastes etter core.js og viz-er.js.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  IN.fig = IN.fig || {};

  /* ---------- Tegneguide ---------- */
  IN.fig["er-feil-tall-side"] = {
    tittel: "To versjoner av KONTRAKT mellom ARTIST og PLATESELSKAP: øverst med tallene byttet om (feil), nederst riktig",
    er: {
      entiteter: [
        { id: "A1", navn: "ARTIST", pos: [0, 0], attr: [] },
        { id: "P1", navn: "PLATESELSKAP", pos: [2, 0], attr: [] },
        { id: "A2", navn: "ARTIST", pos: [0, 1.1], attr: [] },
        { id: "P2", navn: "PLATESELSKAP", pos: [2, 1.1], attr: [] }
      ],
      relasjoner: [
        { id: "K1", navn: "KONTRAKT", pos: [1, 0],
          ledd: [ { entitet: "A1", kard: "1", total: false }, { entitet: "P1", kard: "N", total: true } ], attr: [] },
        { id: "K2", navn: "KONTRAKT", pos: [1, 1.1],
          ledd: [ { entitet: "A2", kard: "N", total: false }, { entitet: "P2", kard: "1", total: true } ], attr: [] }
      ]
    },
    erOpts: { cell: [170, 85] },
    merknad: "<b>Øverst, feil:</b> 1 ved ARTIST sier at et plateselskap har høyst én artist. <b>Nederst, riktig:</b> «høyst ett plateselskap per artist» teller plateselskaper, så 1 står ved PLATESELSKAP."
  };

  IN.fig["er-feil-dobbel-strek"] = {
    tittel: "To versjoner av KONTRAKT: øverst dobbel strek ved ARTIST (feil), nederst dobbel strek ved PLATESELSKAP (riktig)",
    er: {
      entiteter: [
        { id: "A1", navn: "ARTIST", pos: [0, 0], attr: [] },
        { id: "P1", navn: "PLATESELSKAP", pos: [2, 0], attr: [] },
        { id: "A2", navn: "ARTIST", pos: [0, 1.1], attr: [] },
        { id: "P2", navn: "PLATESELSKAP", pos: [2, 1.1], attr: [] }
      ],
      relasjoner: [
        { id: "K1", navn: "KONTRAKT", pos: [1, 0],
          ledd: [ { entitet: "A1", kard: "N", total: true }, { entitet: "P1", kard: "1", total: false } ], attr: [] },
        { id: "K2", navn: "KONTRAKT", pos: [1, 1.1],
          ledd: [ { entitet: "A2", kard: "N", total: false }, { entitet: "P2", kard: "1", total: true } ], attr: [] }
      ]
    },
    erOpts: { cell: [170, 85] },
    merknad: "<b>Øverst, feil:</b> dobbel strek ved ARTIST sier at hver artist må ha et plateselskap. <b>Nederst, riktig:</b> det er plateselskapene som må ha minst én artist, så deres strek er dobbel."
  };

  IN.fig["er-noyaktig-en"] = {
    tittel: "SJEF mellom SCENE og FRIVILLIG: dobbel strek ved SCENE og 1 ved FRIVILLIG",
    er: {
      entiteter: [
        { id: "SCENE", navn: "SCENE", pos: [0, 0], attr: [] },
        { id: "FRIVILLIG", navn: "FRIVILLIG", pos: [2, 0], attr: [] }
      ],
      relasjoner: [
        { id: "SJEF", navn: "SJEF", pos: [1, 0],
          ledd: [ { entitet: "SCENE", kard: "1", total: true }, { entitet: "FRIVILLIG", kard: "1", total: false } ], attr: [] }
      ]
    },
    erOpts: { cell: [170, 80] },
    merknad: "Dobbel strek ved SCENE gir minst én sjef, og 1 ved FRIVILLIG gir høyst én. Sammen blir det nøyaktig én."
  };

  /* ---------- Attributter ---------- */
  IN.fig["er-to-nokler-mot-sammensatt"] = {
    tittel: "To FRIVILLIG: til venstre én sammensatt nøkkel Kontakt (feil), til høyre to nøkler Epost og Mobil (riktig)",
    er: {
      entiteter: [
        { id: "F1", navn: "FRIVILLIG", pos: [0, 0],
          attr: [ { navn: "Kontakt", nokkel: true, ang: 90, deler: [ { navn: "Epost" }, { navn: "Mobil" } ] } ] },
        { id: "F2", navn: "FRIVILLIG", pos: [1.1, 0],
          attr: [ { navn: "Epost", nokkel: true, ang: 55 }, { navn: "Mobil", nokkel: true, ang: 125 } ] }
      ],
      relasjoner: []
    },
    erOpts: { cell: [230, 70] },
    merknad: "<b>Venstre, feil (A):</b> én understreket forelder betyr at bare paret (Epost, Mobil) er unikt. <b>Høyre, riktig (B):</b> to understrekede ovaler, og hver av dem er unik alene."
  };

  IN.fig["er-feil-sammensatt-nokkel"] = {
    tittel: "To FESTIVALPASS: til venstre er År og Løpenr understreket (feil), til høyre bare Passkode (riktig)",
    er: {
      entiteter: [
        { id: "P1", navn: "FESTIVALPASS", pos: [0, 0],
          attr: [ { navn: "Passkode", ang: 90, deler: [ { navn: "År", nokkel: true }, { navn: "Løpenr", nokkel: true } ] } ] },
        { id: "P2", navn: "FESTIVALPASS", pos: [1.15, 0],
          attr: [ { navn: "Passkode", nokkel: true, ang: 90, deler: [ { navn: "År" }, { navn: "Løpenr" } ] } ] }
      ],
      relasjoner: []
    },
    erOpts: { cell: [230, 70] },
    merknad: "<b>Venstre, feil:</b> understrek på År og Løpenr sier at hvert år og hvert løpenummer bare kan finnes én gang. <b>Høyre, riktig:</b> bare Passkode er understreket, så det er paret som er unikt."
  };

  IN.fig["er-sammensatt-nokkel-tabell"] = {
    tittel: "Tre festivalpass: 2025 står to ganger og løpenummer 1 står to ganger, men paret er ulikt på hver rad",
    tabeller: [
      { navn: "Festivalpass (eksempler)", kolonner: ["År", "Løpenr", "Type"],
        rader: [ [2025, 1, "dagspass"], [2025, 2, "helgepass"], [2026, 1, "dagspass"] ],
        marks: { celler: { "0,0": "hit", "1,0": "hit", "0,1": "hit", "2,1": "hit" } } }
    ],
    merknad: "År gjentas, og Løpenr gjentas. Ingen rader har likevel samme par (År, Løpenr), og det er bare paret nøkkelen Passkode lover."
  };

  IN.fig["er-flerverdi-ikke-nokkel"] = {
    tittel: "To frivillige med flerverdiattributtet Språk: begge snakker norsk",
    tabeller: [
      { navn: "Frivillige (eksempler)", kolonner: ["Epost", "Språk"],
        rader: [ ["ada@fest.no", "{norsk, engelsk}"], ["bo@fest.no", "{norsk}"] ],
        marks: { celler: { "0,1": "hit", "1,1": "hit" } } }
    ],
    merknad: "Ada har to språk, og «norsk» finnes hos både Ada og Bo. En verdi i Språk peker derfor ikke ut én frivillig."
  };

  /* ---------- Relasjoner ---------- */
  IN.fig["er-tre-kardinaliteter"] = {
    tittel: "Tre binære relasjoner: SJEF (1:1), KONTRAKT (1:N) og BEHERSKER (M:N)",
    er: {
      entiteter: [
        { id: "S", navn: "SCENE", pos: [0, 0], attr: [] },
        { id: "F", navn: "FRIVILLIG", pos: [2, 0], attr: [] },
        { id: "A1", navn: "ARTIST", pos: [0, 1], attr: [] },
        { id: "P", navn: "PLATESELSKAP", pos: [2, 1], attr: [] },
        { id: "A2", navn: "ARTIST", pos: [0, 2], attr: [] },
        { id: "I", navn: "INSTRUMENT", pos: [2, 2], attr: [] }
      ],
      relasjoner: [
        { id: "SJEF", navn: "SJEF", pos: [1, 0],
          ledd: [ { entitet: "S", kard: "1", total: true }, { entitet: "F", kard: "1", total: false } ], attr: [] },
        { id: "KONTRAKT", navn: "KONTRAKT", pos: [1, 1],
          ledd: [ { entitet: "A1", kard: "N", total: false }, { entitet: "P", kard: "1", total: true } ], attr: [] },
        { id: "BEHERSKER", navn: "BEHERSKER", pos: [1, 2],
          ledd: [ { entitet: "A2", kard: "M", total: false }, { entitet: "I", kard: "N", total: true } ], attr: [] }
      ]
    },
    erOpts: { cell: [170, 85] },
    merknad: "Ovenfra: 1:1, 1:N og M:N. Tallet ved en entitet sier hvor mange av den én entitet på den andre siden kan ha."
  };

  IN.fig["er-feil-relasjonsattributt"] = {
    tittel: "To versjoner av JOBBER_FOR: øverst Tittel som flerverdi på PERSON (feil), nederst Tittel på romben (riktig)",
    er: {
      entiteter: [
        { id: "PE1", navn: "PERSON", pos: [0, 0], attr: [ { navn: "Tittel", flerverdi: true, ang: -90 } ] },
        { id: "FI1", navn: "FIRMA", pos: [2, 0], attr: [] },
        { id: "PE2", navn: "PERSON", pos: [0, 1.5], attr: [] },
        { id: "FI2", navn: "FIRMA", pos: [2, 1.5], attr: [] }
      ],
      relasjoner: [
        { id: "J1", navn: "JOBBER_FOR", pos: [1, 0],
          ledd: [ { entitet: "PE1", kard: "M", total: false }, { entitet: "FI1", kard: "N", total: false } ], attr: [] },
        { id: "J2", navn: "JOBBER_FOR", pos: [1, 1.5],
          ledd: [ { entitet: "PE2", kard: "M", total: false }, { entitet: "FI2", kard: "N", total: false } ],
          attr: [ { navn: "Tittel", ang: 90 } ] }
      ]
    },
    erOpts: { cell: [180, 90] },
    merknad: "<b>Øverst, feil:</b> titlene henger på personen, så vi vet ikke hvilket firma hver tittel gjelder. <b>Nederst, riktig:</b> Tittel på romben hører til paret (person, firma)."
  };

  IN.fig["er-feil-to-roller"] = {
    tittel: "Overføringer mellom kontoer: øverst FRA-KONTO og TIL-KONTO som to entiteter (feil), nederst én KONTO med relasjonene FRA og TIL (riktig)",
    er: {
      entiteter: [
        { id: "FK", navn: "FRA-KONTO", pos: [0, 0], attr: [] },
        { id: "TK", navn: "TIL-KONTO", pos: [0, 1], attr: [] },
        { id: "O1", navn: "OVERFØRING", pos: [2, 0.5], attr: [] },
        { id: "K", navn: "KONTO", pos: [0, 2.85], attr: [] },
        { id: "O2", navn: "OVERFØRING", pos: [2, 2.85], attr: [] }
      ],
      relasjoner: [
        { id: "FRA1", navn: "FRA", pos: [1, 0],
          ledd: [ { entitet: "FK", kard: "1", total: false }, { entitet: "O1", kard: "N", total: true } ], attr: [] },
        { id: "TIL1", navn: "TIL", pos: [1, 1],
          ledd: [ { entitet: "TK", kard: "1", total: false }, { entitet: "O1", kard: "N", total: true } ], attr: [] },
        { id: "FRA2", navn: "FRA", pos: [1, 2.35],
          ledd: [ { entitet: "K", kard: "1", total: false }, { entitet: "O2", kard: "N", total: true } ], attr: [] },
        { id: "TIL2", navn: "TIL", pos: [1, 3.35],
          ledd: [ { entitet: "K", kard: "1", total: false }, { entitet: "O2", kard: "N", total: true } ], attr: [] }
      ]
    },
    erOpts: { cell: [180, 80] },
    merknad: "<b>Øverst, feil:</b> samme konto deles i to entiteter etter hvilken rolle den har. <b>Nederst, riktig:</b> KONTO tegnes én gang, og rollene er de to relasjonene FRA og TIL. I løsningsforslaget til H2023 er transaksjonen i tillegg svak, med FRA og TIL som identifiserende relasjoner."
  };

  /* ---------- Svake entiteter ---------- */
  IN.fig["er-svak-start-tabell"] = {
    tittel: "Tre konserter: starttid 20:00 finnes på to scener",
    tabeller: [
      { navn: "Konserter, med scenen de går på", kolonner: ["Scene", "Start", "Slutt"],
        rader: [ ["Teltet", "20:00", "21:30"], ["Månescenen", "20:00", "21:00"], ["Teltet", "22:00", "23:30"] ],
        marks: { celler: { "0,1": "hit", "1,1": "hit" } } }
    ],
    merknad: "Start 20:00 står to ganger, så Start alene er ikke unik. Sammen med scenen (som kommer gjennom PÅ) er den det: (Scene.Navn, Start)."
  };

  IN.fig["er-feil-svak"] = {
    tittel: "KONSERT og SCENE: øverst fire feil (vanlig rombe, enkel strek, heltrukken understrek, Scenenavn som attributt), nederst riktig",
    er: {
      entiteter: [
        { id: "S1", navn: "SCENE", pos: [0, 0], attr: [] },
        { id: "K1", navn: "KONSERT", svak: true, pos: [2, 0],
          attr: [ { navn: "Start", nokkel: true, ang: -30 }, { navn: "Scenenavn", ang: 30 } ] },
        { id: "S2", navn: "SCENE", pos: [0, 1.25], attr: [] },
        { id: "K2", navn: "KONSERT", svak: true, pos: [2, 1.25],
          attr: [ { navn: "Start", delvisNokkel: true, ang: 0 } ] }
      ],
      relasjoner: [
        { id: "PA1", navn: "PÅ", pos: [1, 0],
          ledd: [ { entitet: "S1", kard: "1", total: false }, { entitet: "K1", kard: "N", total: false } ], attr: [] },
        { id: "PA2", navn: "PÅ", identifiserende: true, pos: [1, 1.25],
          ledd: [ { entitet: "S2", kard: "1", total: false }, { entitet: "K2", kard: "N", total: true } ], attr: [] }
      ]
    },
    erOpts: { cell: [150, 90] },
    merknad: "<b>Øverst, feil:</b> vanlig rombe, enkel strek ved KONSERT, heltrukken understrek på Start og scenens navn som eget attributt. <b>Nederst, riktig:</b> dobbel rombe, dobbel strek og stiplet understrek, og scenen kommer med gjennom PÅ."
  };

  IN.fig["er-to-identifiserende"] = {
    tittel: "Den svake entiteten LYDPRØVE med to identifiserende relasjoner, AV til ARTIST og PÅ til SCENE",
    er: {
      entiteter: [
        { id: "ARTIST", navn: "ARTIST", pos: [0, 0], attr: [ { navn: "Artistnr", nokkel: true, ang: 180 } ] },
        { id: "LP", navn: "LYDPRØVE", svak: true, pos: [2, 0], attr: [ { navn: "Dato", delvisNokkel: true, ang: -45 }, { navn: "Tid", ang: 45 } ] },
        { id: "SCENE", navn: "SCENE", pos: [2, 2], attr: [ { navn: "Navn", nokkel: true, ang: 0 } ] }
      ],
      relasjoner: [
        { id: "AV", navn: "AV", identifiserende: true, pos: [1, 0],
          ledd: [ { entitet: "ARTIST", kard: "1", total: false }, { entitet: "LP", kard: "N", total: true } ], attr: [] },
        { id: "PA", navn: "PÅ", identifiserende: true, pos: [2, 1],
          ledd: [ { entitet: "SCENE", kard: "1", total: false }, { entitet: "LP", kard: "N", total: true } ], attr: [] }
      ]
    },
    erOpts: { cell: [170, 85] },
    merknad: "Dato er bare unik innenfor ett par (artist, scene), så LYDPRØVE har to identifiserende entiteter. Full nøkkel: (Artistnr, Scene.Navn, Dato)."
  };

  /* ---------- Ternære ---------- */
  IN.fig["er-ternaer-mot-par"] = {
    tittel: "VAKT som tripler ved siden av de to parrelasjonene JOBBER_PÅ og KAN for Ada",
    tabeller: [
      { navn: "VAKT (tripler)", kolonner: ["Frivillig", "Scene", "Oppgave"],
        rader: [ ["Ada", "Teltet", "bar"], ["Ada", "Månescenen", "sikkerhet"] ] },
      { navn: "JOBBER_PÅ (par)", kolonner: ["Frivillig", "Scene"],
        rader: [ ["Ada", "Teltet"], ["Ada", "Månescenen"] ] },
      { navn: "KAN (par)", kolonner: ["Frivillig", "Oppgave"],
        rader: [ ["Ada", "bar"], ["Ada", "sikkerhet"] ] }
    ],
    merknad: "VAKT husker at Ada hadde bar på Teltet. Parene i JOBBER_PÅ og KAN passer like godt med at hun hadde sikkerhet på Teltet."
  };

  IN.fig["er-ternaer-tell"] = {
    tittel: "Fire mulige vakter, der den siste gir Ada to oppgaver på Teltet",
    tabeller: [
      { navn: "VAKT", kolonner: ["Frivillig", "Scene", "Oppgave"],
        rader: [ ["Ada", "Teltet", "bar"], ["Ada", "Månescenen", "bar"], ["Bo", "Teltet", "bar"], ["Ada", "Teltet", "sikkerhet"] ],
        marks: { rader: { 0: "hit", 3: "drop" } } }
    ],
    merknad: "Hold (Ada, Teltet) fast: 1 ved OPPGAVE gir plass til bare én oppgave, så den siste raden er ikke lov. (Ada, bar) har to scener og (Teltet, bar) to frivillige, og det tillater N og M."
  };
})();
