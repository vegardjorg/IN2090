/* ============================================================
   IN2090 · h2025-sider.js: hvilken side hver fane i Eksamen H2025 står på.
   Eksamenssiden er delt i fire sider så nettleseren bare bygger én del om gangen:
     eksamen-h2025.html       Oversikt (om)
     eksamen-h2025-del1.html  Del 1: ER, realisering og relasjonsalgebra (o1-1 … o1-3)
     eksamen-h2025-del2.html  Del 2: SQL (o2-1 … o2-7)
     eksamen-h2025-del3.html  Del 3: FD, nøkler og normalformer (o3-1 … o3-4)
   Fanelinja på hver side viser alle fanene. Faner på en annen side er lenker dit (#fane=… som før).
   Lastes i <head>, før siden tegnes: en gammel lenke som eksamen-h2025.html#fane=o2-3 sendes rett
   videre til riktig side (resten av adressen, som &oppg=…, følger med).
   IN.H25SIDER.side(fane) → filnavn · IN.H25SIDER.lenke(fane) → "fil#fane=…" (relativ til denne siden)
   IN.H25SIDER.FANER = alle fanene i rekkefølge [{id, tekst}]
   Klassisk script.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  var FANER = [
    { id: "om", tekst: "Oversikt", side: "eksamen-h2025.html" },
    { id: "o1-1", tekst: "1.1 ER-modell", side: "eksamen-h2025-del1.html" },
    { id: "o1-2", tekst: "1.2 Realisering", side: "eksamen-h2025-del1.html" },
    { id: "o1-3", tekst: "1.3 Rel.algebra", side: "eksamen-h2025-del1.html" },
    { id: "o2-1", tekst: "2.1 Radantall", side: "eksamen-h2025-del2.html" },
    { id: "o2-2", tekst: "2.2 Frist i dag", side: "eksamen-h2025-del2.html" },
    { id: "o2-3", tekst: "2.3 CREATE + INSERT", side: "eksamen-h2025-del2.html" },
    { id: "o2-4", tekst: "2.4 UPDATE", side: "eksamen-h2025-del2.html" },
    { id: "o2-5", tekst: "2.5 Prosjektlengde", side: "eksamen-h2025-del2.html" },
    { id: "o2-6", tekst: "2.6 VIEW", side: "eksamen-h2025-del2.html" },
    { id: "o2-7", tekst: "2.7 Timeregnskap", side: "eksamen-h2025-del2.html" },
    { id: "o3-1", tekst: "3.1 FD og instans", side: "eksamen-h2025-del3.html" },
    { id: "o3-2", tekst: "3.2 Nøkler og NF", side: "eksamen-h2025-del3.html" },
    { id: "o3-3", tekst: "3.3 BCNF-steg", side: "eksamen-h2025-del3.html" },
    { id: "o3-4", tekst: "3.4 Flere FD-er", side: "eksamen-h2025-del3.html" }
  ];
  function finn(id) { for (var i = 0; i < FANER.length; i++) if (FANER[i].id === id) return FANER[i]; return null; }
  function side(id) { var f = finn(id); return f ? f.side : null; }
  function lenke(id) { return (side(id) || "eksamen-h2025.html") + "#fane=" + id; }
  function denne() { return (location.pathname.split("/").pop() || "eksamen-h2025.html"); }
  IN.H25SIDER = { FANER: FANER, side: side, lenke: lenke, denne: denne };

  // Gammel dyplenke til en fane på en annen side: send videre med en gang (replace: tilbake-knappen hopper over).
  try {
    var m = location.hash.match(/fane=([\w-]+)/), maal = m && side(m[1]);
    if (maal && maal !== denne()) location.replace(maal + location.search + location.hash);
  } catch (e) {}
})();
