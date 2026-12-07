/* ============================================================
   IN2090 guide · fig/03-relasjonsalgebra.js
   Illustrasjoner til 03-relasjonsalgebra.html. Tegnes der teksten har <div data-fig="id"></div> (core.js IN.tegnFigurer).
   Bruker sidens egne eksempeltabeller (Student, Tatt, Emne, Foreleser i data-ra.js).
   Klassisk script, lastes etter core.js og viz-relation.js.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  IN.fig = IN.fig || {};

  var STUDENT = [[1, "Ada", "Oslo"], [2, "Bo", "Bergen"], [3, "Cy", "Oslo"], [4, "Di", "Tromsø"]];
  var TATT = [[1, "IN2090", "A"], [1, "IN2010", "A"], [2, "IN2090", "B"], [3, "IN2090", "A"], [3, "EXPHIL", "C"]];
  function snr(liste) { return liste.map(function (x) { return [x]; }); }

  /* Grunnlag, felle: π gir 3 rader og ikke 4 */
  IN.fig["ra-pi-duplikat"] = {
    tittel: "Projeksjon på by: de to Oslo-radene blir like og står én gang i resultatet",
    tabeller: [
      { navn: "Student", kolonner: [{ navn: "snr", pk: true }, "navn", "by"], rader: STUDENT,
        marks: { kolonner: { snr: "drop", navn: "drop", by: "sel" }, rader: { 0: "grp1", 2: "grp1" } } },
      { navn: "π<sub>by</sub>(Student)", kolonner: ["by"], rader: [["Oslo"], ["Bergen"], ["Tromsø"]], marks: { rader: { 0: "grp1" } } }
    ],
    merknad: "Ada og Cy (samme farge) har begge «Oslo». Når bare by er igjen, er de to radene like, og en mengde har Oslo bare én gang."
  };

  /* π, σ og ρ, felle: σ innerst */
  IN.fig["ra-pi-fjerner-by"] = {
    tittel: "Etter projeksjon på navn finnes ikke kolonnen by lenger",
    tabeller: [
      { navn: "Student", kolonner: [{ navn: "snr", pk: true }, "navn", "by"], rader: STUDENT,
        marks: { kolonner: { snr: "drop", navn: "sel", by: "drop" } } },
      { navn: "π<sub>navn</sub>(Student)", kolonner: ["navn"], rader: [["Ada"], ["Bo"], ["Cy"], ["Di"]] }
    ],
    merknad: "π<sub>navn</sub> klipper bort by. En σ<sub>by = 'Oslo'</sub> utenfor har da ingen by-kolonne å se på."
  };

  /* × og ⋈, quiz: R ⋈b S = σb(R × S) */
  IN.fig["ra-theta-sigma-kryss"] = {
    tittel: "Join med betingelse som seleksjon på kryssproduktet: 6 par, 2 beholdes",
    tabeller: [
      { navn: "Student (utdrag)", kolonner: [{ navn: "snr", pk: true }, "navn"], rader: [[1, "Ada"], [2, "Bo"]] },
      { navn: "Tatt (utdrag)", kolonner: [{ navn: "snr", pk: true }, { navn: "kode", pk: true }], rader: [[1, "IN2090"], [2, "IN2090"], [3, "EXPHIL"]] },
      { navn: "Student × Tatt", kolonner: ["Student.snr", "navn", "Tatt.snr", "kode"],
        rader: [[1, "Ada", 1, "IN2090"], [1, "Ada", 2, "IN2090"], [1, "Ada", 3, "EXPHIL"], [2, "Bo", 1, "IN2090"], [2, "Bo", 2, "IN2090"], [2, "Bo", 3, "EXPHIL"]],
        marks: { kolonner: { "Student.snr": "sel", "Tatt.snr": "sel" }, rader: { 0: "keep", 1: "drop", 2: "drop", 3: "drop", 4: "keep", 5: "drop" } } }
    ],
    merknad: "× lager alle 2 · 3 = 6 par. σ<sub>Student.snr = Tatt.snr</sub> beholder de grønne radene, og de er nøyaktig resultatet av joinen med samme betingelse. Bare noen kolonner er vist."
  };

  /* × og ⋈, quiz: R(a, b, c) ⋈ S(b, c, d) */
  IN.fig["ra-naturlig-bc"] = {
    tittel: "Naturlig join kobler på både b og c når begge navnene er felles",
    tabeller: [
      { navn: "R", kolonner: ["a", "b", "c"], rader: [[1, "x", "p"], [2, "x", "q"]],
        marks: { kolonner: { b: "sel", c: "sel" }, rader: { 0: "keep", 1: "drop" } } },
      { navn: "S", kolonner: ["b", "c", "d"], rader: [["x", "p", 7], ["x", "r", 8]],
        marks: { kolonner: { b: "sel", c: "sel" }, rader: { 0: "keep", 1: "drop" } } },
      { navn: "R ⋈ S", kolonner: ["a", "b", "c", "d"], rader: [[1, "x", "p", 7]], marks: { kolonner: { b: "sel", c: "sel" } } }
    ],
    merknad: "Alle radene har b = x, men bare ett par har også lik c. Resultatet har b og c én gang hver."
  };

  /* × og ⋈, quiz: 5 eller 6 kolonner */
  IN.fig["ra-join-kolonner"] = {
    tittel: "Naturlig join har snr én gang, join med betingelse har begge snr-kolonnene",
    tabeller: [
      { navn: "Student ⋈ Tatt (utdrag)", kolonner: ["snr", "navn", "by", "kode", "kar"],
        rader: [[1, "Ada", "Oslo", "IN2090", "A"], [1, "Ada", "Oslo", "IN2010", "A"]], marks: { kolonner: { snr: "sel" } } },
      { navn: "Student ⋈<sub>Student.snr = Tatt.snr</sub> Tatt (utdrag)", kolonner: ["Student.snr", "navn", "by", "Tatt.snr", "kode", "kar"],
        rader: [[1, "Ada", "Oslo", 1, "IN2090", "A"], [1, "Ada", "Oslo", 1, "IN2010", "A"]], marks: { kolonner: { "Student.snr": "sel", "Tatt.snr": "sel" } } }
    ],
    merknad: "To av radene i hvert resultat. Venstre: 5 kolonner. Høyre: 6, fordi begge kopiene av snr blir med."
  };

  /* × og ⋈, felle: tomt svar med Foreleser */
  IN.fig["ra-join-navnefelle"] = {
    tittel: "Naturlig join med Foreleser kobler på både kode og navn og gir tomt svar",
    tabeller: [
      { navn: "Student ⋈ Tatt (utdrag)", kolonner: ["snr", "navn", "kode"], rader: [[1, "Ada", "IN2090"], [2, "Bo", "IN2090"], [3, "Cy", "EXPHIL"]],
        marks: { kolonner: { navn: "sel", kode: "sel" } } },
      { navn: "Foreleser", kolonner: [{ navn: "kode", pk: true }, "navn"], rader: [["IN2090", "Eva"], ["IN2010", "Finn"], ["EXPHIL", "Gro"]],
        marks: { kolonner: { navn: "sel", kode: "sel" } } },
      { navn: "… ⋈ Foreleser", kolonner: ["snr", "navn", "kode"], rader: [], tom: "(tom)" }
    ],
    merknad: "Ada og Eva har samme kode, men ulikt navn. Naturlig join krever at både kode og navn er like, så ingen par blir med."
  };

  /* ∪, ∩ og ∖, felle: samme signatur */
  IN.fig["ra-signatur"] = {
    tittel: "Differanse krever samme signatur: Tatt må projiseres ned til snr først",
    tabeller: [
      { navn: "π<sub>snr</sub>(Student)", kolonner: ["snr"], rader: snr([1, 2, 3, 4]) },
      { navn: "Tatt", kolonner: [{ navn: "snr", pk: true }, { navn: "kode", pk: true }, "kar"], rader: TATT,
        marks: { kolonner: { kode: "drop", kar: "drop" } } },
      { navn: "π<sub>snr</sub>(Tatt)", kolonner: ["snr"], rader: snr([1, 2, 3]) }
    ],
    merknad: "Mengdeoperatorene sammenligner hele rader, og (4) kan aldri være lik (1, IN2090, A). Først når begge sidene bare har snr, kan ∖ sammenligne dem."
  };

  /* ∪, ∩ og ∖, felle: R ∖ S mot S ∖ R */
  IN.fig["ra-diff-retning"] = {
    tittel: "Differanse begge veier: Student-siden minus Tatt-siden gir {4}, motsatt vei gir tomt",
    tabeller: [
      { navn: "R = π<sub>snr</sub>(Student)", kolonner: ["snr"], rader: snr([1, 2, 3, 4]), marks: { rader: { 0: "drop", 1: "drop", 2: "drop", 3: "keep" } } },
      { navn: "S = π<sub>snr</sub>(Tatt)", kolonner: ["snr"], rader: snr([1, 2, 3]) },
      { navn: "R ∖ S", kolonner: ["snr"], rader: snr([4]) },
      { navn: "S ∖ R", kolonner: ["snr"], rader: [], tom: "(tom)" }
    ],
    merknad: "R ∖ S stryker fra R alt som også står i S, og student 4 blir igjen. S ∖ R blir tom, fordi alle i Tatt også står i Student."
  };

  /* ∪, ∩ og ∖, felle: ∩ og ikke ∧ */
  IN.fig["ra-snitt-to-rader"] = {
    tittel: "Både IN2090 og IN2010: to rader i Tatt, to mengder og snittet av dem",
    tabeller: [
      { navn: "Tatt", kolonner: [{ navn: "snr", pk: true }, { navn: "kode", pk: true }, "kar"], rader: TATT,
        marks: { rader: { 0: "hit", 1: "hit" } } },
      { navn: "π<sub>snr</sub>(σ<sub>kode = 'IN2090'</sub>(Tatt))", kolonner: ["snr"], rader: snr([1, 2, 3]), marks: { rader: { 0: "keep" } } },
      { navn: "π<sub>snr</sub>(σ<sub>kode = 'IN2010'</sub>(Tatt))", kolonner: ["snr"], rader: snr([1]), marks: { rader: { 0: "keep" } } },
      { navn: "Snittet (∩)", kolonner: ["snr"], rader: snr([1]) }
    ],
    merknad: "Student 1 har de to kodene på to ulike rader, så ingen enkelt rad oppfyller kode = 'IN2090' ∧ kode = 'IN2010'. Snr 1 står derimot i begge mengdene."
  };

  /* ∪, ∩ og ∖, «Bare A»: finnes minus finnes-ikke */
  IN.fig["ra-bare-a"] = {
    tittel: "Bare A: de med minst én A minus de med minst én annen karakter",
    tabeller: [
      { navn: "Tatt", kolonner: [{ navn: "snr", pk: true }, { navn: "kode", pk: true }, "kar"], rader: TATT,
        marks: { kolonner: { kar: "sel" }, rader: { 4: "hit" } } },
      { navn: "MedA", kolonner: ["snr"], rader: snr([1, 3]), marks: { rader: { 0: "keep", 1: "drop" } } },
      { navn: "IkkeA", kolonner: ["snr"], rader: snr([2, 3]) },
      { navn: "MedA ∖ IkkeA", kolonner: ["snr"], rader: snr([1]) }
    ],
    merknad: "Cy (snr 3) har A i IN2090, men C i EXPHIL, så snr 3 står i begge mengdene og trekkes fra. Bare Ada (snr 1) er igjen."
  };

  /* SQL ↔ RA, felle: != i stedet for EXCEPT */
  IN.fig["ra-ulik-sql"] = {
    tittel: "WHERE s.snr != t.snr over produktet: Ada slipper gjennom selv om Ada har tatt emner",
    tabeller: [
      { navn: "Student × Tatt, radene med Ada", kolonner: ["s.snr", "navn", "t.snr", "kode"],
        rader: [[1, "Ada", 1, "IN2090"], [1, "Ada", 1, "IN2010"], [1, "Ada", 2, "IN2090"], [1, "Ada", 3, "IN2090"], [1, "Ada", 3, "EXPHIL"]],
        marks: { kolonner: { "s.snr": "sel", "t.snr": "sel" }, rader: { 0: "drop", 1: "drop", 2: "keep", 3: "keep", 4: "keep" } } }
    ],
    merknad: "Ada har tatt to emner, men har også par med andre studenters rader, der snr er ulik. Derfor kommer Ada med, og det gjør alle andre studenter også."
  };
})();
