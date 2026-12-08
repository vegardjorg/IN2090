/* ============================================================
   IN2090 · data-h2025-fd.js
   Innhold til eksamen-h2025-del3.html, del 3: oppgave 3.1–3.4 (FD, nøkler, normalformer, dekomposisjon).
   Formatet står øverst i side-h2025.js. Figurene ligger i fig/h2025-fd.js.
   Alle oppgavene bruker R(A, B, C, D) med A → B og B → C.
   3.4 har en liten lekeplass (html-demo): skriv inn FD-er og se KN og normalform med IN.fd.nf.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  var H = (IN.H25 = IN.H25 || {});
  H.oppg = H.oppg || {};

  function K(ref) { return { ref: ref, egneOrd: true }; }
  function fig(id) { return "<div data-fig=\"" + id + "\"></div>"; }
  /* Normalformringene (nf-ringer.js), oppsettet ligger i fig/h2025-fd.js. */
  function ringer(id) { return "<div data-nf-ringer=\"" + id + "\"></div>"; }
  /* Én farge per attributt i FD-spillerne på denne siden (FD-fanene 3.1–3.4). Se medAttrFarge i data-fd.js. */
  if (IN.fd) IN.fd.attrFargeStandard = true;

  /* ---------- Lekeplassen i 3.4 ---------- */
  var ATTR = ["A", "B", "C", "D"];
  function escH(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]; }); }
  function mengde(a) { return "{" + a.join(", ") + "}"; }
  /* Escapet tekst med A, B, C og D merket i hver sin faste farge (IN.attrFarge), ellers bare escapet. */
  function af(s) { return IN.attrFarge ? IN.attrFarge.tekstHtml(s, ATTR) : escH(s); }
  function lekUt(ekstra) {
    var F = IN.fd;
    if (!F || !F.parseSpec || !F.nf) return "<p class=\"muted small\">FD-motoren er ikke lastet.</p>";
    var e = String(ekstra || "").toUpperCase().replace(/[;]/g, ",").replace(/^[\s,]+|[\s,]+$/g, "");
    var p = F.parseSpec("ABCD; A->B, B->C" + (e ? ", " + e : ""));
    if (p.error) return "<p class=\"callout warn small\">" + p.error + "</p>";
    var r = F.nf(p.attrs, p.fds), u = F.util;
    var h = "<p><b>FD-ene nå:</b> <span class=\"mono\">" + af(p.fds.map(u.fdText).join(", ")) + "</span></p>";
    h += "<p><b>Tillukninger:</b> " + ATTR.map(function (a) {
      return "<span class=\"mono\">" + af(a) + "⁺ = " + af(mengde(u.order(F.closure([a], p.fds).plus, ATTR))) + "</span>";
    }).join(" · ") + "</p>";
    h += "<p><b>KN:</b> " + "<span class=\"mono\">" + af(r.kn.map(mengde).join(", ")) + "</span>" + "</p>";
    h += "<div class=\"table-wrap\"><table class=\"cmp-table\"><thead><tr><th>FD (splittet)</th><th>X⁺</th><th>X er SN?</th><th>FD-en gir</th></tr></thead><tbody>";
    r.rows.forEach(function (w) {
      h += "<tr><td class=\"mono\">" + af(u.fdText(w.fd)) + (w.derived ? " (utledet)" : "") + "</td>" +
        "<td class=\"mono\">" + af(w.plus ? mengde(w.plus) : "") + "</td>" +
        "<td>" + (w.sn ? "ja" : "nei") + "</td>" +
        "<td><span class=\"nf-pill nf-" + w.nf + "\">" + w.nf + "</span></td></tr>";
    });
    h += "</tbody></table></div>";
    var hvorfor = r.nf === "BCNF"
      ? "Alle venstresider er SN. Det er akkurat det BCNF krever."
      : "Svakeste FD er <span class=\"mono\">" + af(u.fdText(r.svakest.fd)) + "</span>: <span class=\"mono\">" + af(r.svakest.X.join("")) + "</span>" +
        " er ikke SN. " + (r.nf === "1NF" ? "Den er i tillegg en partiell avhengighet (ekte del av en KN)." :
          r.nf === "2NF" ? "Høyresiden er ikke et nøkkelattributt." : "Høyresiden er et nøkkelattributt, så 3NF holder.");
    h += "<p><b>R er på</b> <span class=\"nf-pill nf-" + r.nf + "\">" + r.nf + "</span> " + hvorfor + "</p>";
    return h;
  }
  H.fdLek = lekUt;
  var LEK_KNAPPER = [["A → D", "A->D"], ["B → A", "B->A"], ["B → AD", "B->AD"], ["LF: B → A, A → D", "B->A, A->D"], ["C → A, A → D", "C->A, A->D"]];
  function lekHtml() {
    return "<div class=\"h25-fdlek\" data-h25fd-lek>" +
      "<p>Startmengden er <span class=\"mono\">A → B, B → C</span>. Skriv FD-ene du vil legge til, skilt med komma, for eksempel <span class=\"mono\">B->AD</span>.</p>" +
      "<p><label>Nye FD-er: <input type=\"text\" class=\"mono\" data-h25fd-inn size=\"22\" autocomplete=\"off\" spellcheck=\"false\" aria-label=\"Nye FD-er som legges til A → B og B → C\"></label></p>" +
      "<div class=\"btn-row\" role=\"group\" aria-label=\"Prøv et ferdig forslag\">" +
      LEK_KNAPPER.map(function (k) { return "<button type=\"button\" class=\"btn sm\" data-h25fd-sett=\"" + escH(k[1]) + "\">" + escH(k[0]) + "</button>"; }).join("") +
      "<button type=\"button\" class=\"btn sm\" data-h25fd-sett=\"\">Tøm</button></div>" +
      "<div data-h25fd-ut aria-live=\"polite\">" + lekUt("") + "</div></div>";
  }
  if (typeof document !== "undefined" && document.addEventListener) {
    var oppdater = function (boks) {
      var inn = boks.querySelector("[data-h25fd-inn]"), ut = boks.querySelector("[data-h25fd-ut]");
      if (inn && ut) ut.innerHTML = lekUt(inn.value);
    };
    document.addEventListener("input", function (ev) {
      var t = ev.target;
      if (t && t.matches && t.matches("[data-h25fd-inn]")) oppdater(t.closest("[data-h25fd-lek]"));
    });
    document.addEventListener("click", function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest("[data-h25fd-sett]") : null;
      if (!b) return;
      var boks = b.closest("[data-h25fd-lek]"), inn = boks && boks.querySelector("[data-h25fd-inn]");
      if (!inn) return;
      inn.value = b.getAttribute("data-h25fd-sett");
      oppdater(boks);
    });
  }

  /* ================================================================
     3.1 FD-er og instanser
     ================================================================ */
  H.oppg["3-1"] = {
    kort:
      "<p>Du får fire små tabeller (instanser) av R(A, B, C, D) og to regler: A → B og B → C. For hver tabell skal du svare JA eller NEI på om den bryter en av reglene. " +
      "Riktig svar gir 1 poeng, galt svar gir −1, blankt gir 0. Fullt hus er NEI på I og JA på II, III og IV.</p>",
    kortEli5:
      "<p>Tenk på reglene som løfter. A → B betyr «samme A gir alltid samme B», og B → C betyr «samme B gir alltid samme C». " +
      "Du får fire små tabeller og skal si JA eller NEI på om hver av dem bryter et løfte. Riktig gir et poeng, feil tar et poeng, og tomt gir null. Svaret er NEI på I og JA på II, III og IV.</p>",
    kunnskap: [
      {
        tittel: "Hva en FD sier", merke: "kommer ofte",
        eli5: "A → B er et løfte: kjenner du A, vet du B. Samme A skal aldri gi to forskjellige B.",
        normal: "<p>X → Y betyr: to rader som er like på X, må også være like på Y. Det sier ingenting om rader med ulik X. I H2025 betyr A → B at alle rader med A = 1 har samme B.</p>",
        teknisk: "<p>R oppfyller X → Y hvis det for alle rader t, u i R gjelder: t[X] = u[X] ⇒ t[Y] = u[Y]. Med flere attributter til høyre er X → AB det samme som X → A og X → B.</p>",
        lenke: { href: "06-fd.html#fane=fd-begrep", tekst: "Funksjonelle avhengigheter i teorien →" }
      },
      {
        tittel: "Et brudd er to rader", merke: "kommer ofte",
        eli5: "For å ta noen i å bryte løftet trenger du to rader: samme A, men forskjellig B.",
        normal: "<p>Let etter et <b>radpar</b> som er likt på venstresiden og ulikt på høyresiden. Finner du ett slikt par, er FD-en brutt. Finner du ingen, holder den i denne instansen.</p>" + fig("h25-fd-31-radpar"),
        teknisk: "<p>Sjekk hver FD for seg: grupper radene på verdien av X, og se om noen gruppe har mer enn én verdi av Y. Ulik X er alltid lov, også om Y er lik (to A-er kan dele samme B).</p>",
        lenke: { href: "06-fd.html#fane=fd-instans", tekst: "FD-er i instanser →" }
      },
      {
        tittel: "Data kan motbevise, aldri bevise", merke: "eksamensbasert",
        eli5: "Én hvit svane beviser ikke at alle svaner er hvite. Én svart svane beviser at de ikke er det.",
        normal: "<p>En instans kan vise at en FD <b>ikke</b> gjelder, men aldri at den gjelder. At instans I ikke bryter FD-ene, betyr bare at akkurat disse radene er i orden.</p>",
        teknisk: "<p>FD-er er regler for alle lovlige instanser av skjemaet. En instans er bare ett utvalg, så den kan bare gi moteksempler.</p>",
        lenke: { href: "06-fd.html#fane=fd-instans", tekst: "FD-er i instanser →" }
      },
      {
        tittel: "Attributter uten FD spiller ingen rolle", merke: "eksamensbasert",
        eli5: "D er ikke med i noen regel, så D kan være hva som helst.",
        normal: "<p>I instans I er D ulik i de to radene med A = 1 (9 og 8). Det er helt greit: ingen FD har D på høyresiden. Ikke la deg lure av at radene «ser forskjellige ut».</p>",
        teknisk: "<p>Bare kolonnene i X og Y for en FD X → Y er med i sjekken. Andre kolonner er irrelevante for den FD-en.</p>"
      },
      {
        tittel: "NULL i en instans: en eksamenskonvensjon", merke: "eksamensbasert",
        eli5: "NULL betyr «vet ikke». Står det x i én rad og «vet ikke» i en annen, kan vi ikke stole på løftet.",
        normal: "<p>Sensor i H2025 regnet instans IV som brudd: A = 1 gir B = x og B = NULL. NULL tolkes som ukjent, og det gir tvetydighet. <b>Dette står ikke i lysarkene.</b> Det er en konvensjon fra denne eksamenen. Skriv antakelsen din i svaret hvis du møter NULL igjen.</p>",
        teknisk: "<p>Lysarkene definerer FD-er uten NULL. Sensorveiledningen i H2025 behandler NULL som en ukjent verdi som ikke kan garanteres lik x, og dermed som brudd. Generaliser det ikke til en regel fra pensum, men følg den på eksamen og si at du gjør det.</p>"
      },
      {
        tittel: "Poengregelen ±1", merke: "eksamensbasert",
        eli5: "Gjetter du feil, mister du et poeng. Er du usikker, la feltet stå tomt.",
        normal: "<p>Riktig gir +1, galt gir −1 og blankt gir 0. Hele oppgaven kan ikke gå under 0. Svar bare når du har funnet et radpar (JA) eller sjekket alle grupper (NEI).</p>"
      }
    ],
    oppskrift: [
      "Skriv opp FD-ene. Splitt høyresider med flere attributter (X → AB blir X → A og X → B).",
      "Ta én FD X → Y om gangen. Grupper radene etter verdien på X.",
      "I hver gruppe med minst to rader: er Y lik i alle? Hvis nei, har du et radpar som bryter FD-en. Noter hvilke rader.",
      "Grupper med bare én rad kan aldri bryte. Ulike X er alltid lov.",
      "Ignorer kolonner som ikke står i FD-en du sjekker.",
      "Møter du NULL: følg H2025-konvensjonen (NULL mot en verdi er brudd) og skriv at du gjør det.",
      "Svar JA hvis minst én FD er brutt, ellers NEI. Er du usikker, la være å svare (−1 for galt)."
    ],
    demoer: [
      { type: "fd", demo: "instans", preset: "H2025 3.1", tittel: "Sjekk FD-ene i hver instans",
        tekst: "<p>Spilleren tar én instans og én FD om gangen og markerer radparet som bryter. Legg merke til at B → C holder i III, og at NULL i IV regnes som brudd.</p>",
        tekstEli5: "<p>Spilleren ser på én tabell og ett løfte om gangen og lyser opp de to radene som bryter løftet. Se etter at B → C holder i III, og at «vet ikke» (NULL) i IV teller som brudd.</p>" },
      { type: "fig", id: "h25-fd-31-radpar", tittel: "Alle fire instansene på én gang" }
    ],
    losning: [
      { tittel: "Instans I: NEI",
        html: "<p><b>A → B:</b> radene med A = 1 har begge B = x. A = 2 står alene. Holder.</p>" +
          "<p><b>B → C:</b> radene med B = x har begge C = y. B = w står alene. Holder.</p>" +
          "<p>D er 9 og 8 i de to første radene, men D står ikke i noen FD. Instans I bryter ingenting.</p>",
        eli5: "<p>Begge radene med A = 1 har samme B, og begge radene med B = x har samme C. Alle løftene holder. At D er forskjellig, gjør ingenting, for ingen regel handler om D. Svaret er NEI.</p>" },
      { tittel: "Instans II: JA (B → C)",
        html: "<p>Rad 1 og 2 har B = x, men C = y og C = z. Det radparet bryter B → C.</p>" +
          "<p>A → B holder (begge radene med A = 1 har B = x), men det hjelper ikke: ett brudd er nok.</p>",
        eli5: "<p>Rad 1 og 2 har samme B (x), men forskjellig C (y og z). Da er løftet «samme B gir samme C» brutt. Ett brutt løfte er nok, så svaret er JA.</p>" },
      { tittel: "Instans III: JA (A → B)",
        html: "<p>Rad 1 og 2 har A = 1, men B = x og B = w. Det radparet bryter A → B.</p>" +
          "<p>B → C holder: C er y overalt, også for de to radene med B = w.</p>",
        eli5: "<p>Rad 1 og 2 har samme A (1), men forskjellig B (x og w). Løftet «samme A gir samme B» er brutt, så svaret er JA, selv om B → C holder.</p>" },
      { tittel: "Instans IV: JA (A → B, med NULL-konvensjonen)",
        html: "<p>Rad 1 og 2 har A = 1, men B = x og B = NULL. Sensor tolker NULL som en ukjent verdi. Vi kan ikke vite at den er x, så A → B regnes som brutt.</p>" +
          "<p>Skriv gjerne én setning om antakelsen, for eksempel: «Jeg tolker NULL som ukjent, så A = 1 gir ikke en entydig B.» Regelen kommer fra sensorveiledningen, ikke fra lysarkene.</p>",
        eli5: "<p>Rad 1 og 2 har A = 1, men den ene har B = x og den andre har NULL, som betyr «vet ikke». Sensor sier at vi da ikke kan stole på løftet, så det teller som brudd, og svaret er JA. Dette er en regel fra akkurat denne eksamenen, så skriv gjerne at du antar det.</p>" },
      { tittel: "Svaret samlet",
        html: "<p>I: NEI. II: JA. III: JA. IV: JA. Bare instans I bryter ingen av FD-ene.</p>" + fig("h25-fd-31-radpar"),
        eli5: "<p>Bare tabell I holder alle løftene. Svaret er I: NEI, II: JA, III: JA og IV: JA.</p>" }
    ],
    provSelv: [
      { type: "bucket", tittel: "Hva bryter radparet?",
        spec: {
          id: "h25-fd-31-par", mode: "bucket",
          prompt: "<p>Hvert kort er to rader (A, B, C, D) i R med A → B og B → C. Hvilken FD bryter radparet?</p>",
          zones: [{ id: "ab", label: "Bryter A → B" }, { id: "bc", label: "Bryter B → C" }, { id: "ingen", label: "Bryter ingen" }],
          items: [
            { id: "p1", html: "<span class=\"mono\">(1,x,y,9) og (1,x,y,8)</span>", explain: "Bare D er ulik, og D står ikke i noen FD." },
            { id: "p2", html: "<span class=\"mono\">(1,x,y,9) og (2,x,z,9)</span>", explain: "B = x i begge, men C er y og z. Ulik A er lov." },
            { id: "p3", html: "<span class=\"mono\">(1,x,y,9) og (1,w,y,9)</span>", explain: "A = 1 i begge, men B er x og w." },
            { id: "p4", html: "<span class=\"mono\">(3,x,y,1) og (4,x,y,2)</span>", explain: "Ulike A kan godt ha samme B. Like B har like C." },
            { id: "p5", html: "<span class=\"mono\">(5,u,y,1) og (6,v,y,1)</span>", explain: "Ulike A og ulike B. Ingen venstreside er lik, så ingenting kan brytes." },
            { id: "p6", html: "<span class=\"mono\">(1,x,y,9) og (1,w,z,9)</span>", explain: "A = 1 gir x og w: A → B brytes. B er ulik, så B → C kan ikke brytes av dette paret." },
            { id: "p7", html: "<span class=\"mono\">(2,w,z,7) og (3,w,y,7)</span>", explain: "B = w gir z og y: B → C brytes." }
          ],
          answer: { p1: "ingen", p2: "bc", p3: "ab", p4: "ingen", p5: "ingen", p6: "ab", p7: "bc" },
          oppsummering: "<p>Regelen er alltid den samme: lik venstreside og ulik høyreside. Alt annet er lov.</p>",
          kilde: [K("FD-lysarkene om instanser (F07-02 s. 2–4)")]
        } }
    ],
    lf:
      "<ul>" +
      "<li><b>Poengene:</b> sensorveiledningen skriver 5 poeng, oppgavearket 4. Del 3 summerer til 20 bare med 4, så 4 er riktig.</li>" +
      "<li><b>«Bare instans I er riktig»</b> i sensorveiledningen betyr at instans I er den eneste som <i>ikke</i> bryter FD-ene. Ordlyden er lett å misforstå.</li>" +
      "<li><b>Begrunnelser:</b> sensor nevner trekk for uklare begrunnelser, men oppgaven er ren JA/NEI med ±1. Vi tar med radparet likevel, fordi det er slik du sjekker deg selv.</li>" +
      "<li><b>NULL:</b> at NULL gir brudd, er en konvensjon for denne eksamenen og står ikke i lysarkene. Vi merker IV slik og anbefaler å skrive antakelsen.</li>" +
      "<li><b>Mer enn LF:</b> vi peker på det konkrete radparet for hvert brudd, viser at B → C holder i III, og forklarer hvorfor ulik D i I ikke betyr noe.</li>" +
      "</ul>",
    lfEli5:
      "<p>Sensorveiledningen sier 5 poeng, men oppgavearket sier 4, og 4 er det som stemmer. Når veiledningen sier «bare instans I er riktig», mener den at I er den eneste tabellen som <i>ikke</i> bryter et løfte. " +
      "At NULL teller som brudd, er en vane fra denne eksamenen og ikke noe fra lysarkene, og vi viser i tillegg nøyaktig hvilke to rader som bryter løftet i hver tabell.</p>",
    feil: [
      "Å svare JA på I fordi D er ulik i radene med A = 1. D er ikke med i noen FD.",
      "Å tro at ulik A med lik B bryter A → B. FD-en sier bare noe om rader med <i>lik</i> A.",
      "Å lete etter B → C-brudd i III og konkludere NEI når det ikke finnes. Ett brudd på A → B er nok til JA.",
      "Å svare NEI på IV fordi «NULL er bare en manglende verdi». Sensor regnet det som brudd.",
      "Å gjette blindt: en 50/50-gjetning gir 0 poeng i snitt, og er du mindre sikker enn det, taper du.",
      "Å tro at instans I beviser at FD-ene gjelder. En instans kan bare motbevise."
    ],
    relatert: [
      { href: "06-fd.html#fane=fd-instans", tekst: "FD-er i instanser (blokk 6)" },
      { href: "06-fd.html#fane=fd-begrep", tekst: "Hva en funksjonell avhengighet er" },
      { href: "06-fd.html#fane=eksamen", tekst: "Flere eksamensoppgaver om FD-er" }
    ]
  };

  /* ================================================================
     3.2 Kandidatnøkler og høyeste normalform
     ================================================================ */
  H.oppg["3-2"] = {
    kort:
      "<p>a) Finn alle kandidatnøkler (KN) i R(A, B, C, D) med A → B og B → C. b) Finn den høyeste normalformen R er på, og begrunn. " +
      "Fullt hus: {A, D} er eneste KN, med tillukningen som bevis, og R er bare på 1NF fordi A → B er en partiell avhengighet.</p>",
    kortEli5:
      "<p>a) En kandidatnøkkel (KN) er det minste settet kolonner som er nok til å finne ut alt annet i en rad. Finn alle slike. " +
      "b) Gi tabellen en karakter, en normalform, og si hvorfor. Svaret er at {A, D} er eneste KN, og at R bare får 1NF, fordi B henger på A alene, og A er bare en bit av nøkkelen.</p>",
    kunnskap: [
      {
        tittel: "Tillukning X⁺", merke: "kommer ofte",
        eli5: "Start med det du har. Hver regel der du har hele venstresiden, gir deg høyresiden gratis. Fortsett til ingen regel gir noe nytt.",
        normal: "<p>X⁺ er alt X bestemmer. Start med X⁺ = X, og legg til høyresiden i hver FD der hele venstresiden allerede er med. Eksempel: A⁺: start {A}, A → B gir {A, B}, B → C gir {A, B, C}. D kommer aldri med.</p>",
        teknisk: "<p>X⁺ er den minste mengden som inneholder X og er lukket under FD-ene. X → A følger av FD-ene nøyaktig når A ∈ X⁺. Gå gjennom lista på nytt etter hvert nytt attributt.</p>",
        lenke: { href: "06-fd.html#fane=tillukning", tekst: "Tillukning →" }
      },
      {
        tittel: "SN og KN", merke: "kommer ofte",
        eli5: "En supernøkkel er en nøkkel som åpner alt. En kandidatnøkkel er en slik nøkkel uten unødvendige tagger.",
        normal: "<p>X er en <b>SN</b> hvis X⁺ er hele R. X er en <b>KN</b> hvis X er SN og ingen ekte del av X er SN. {A, D}⁺ = {A, B, C, D}, men A⁺ = {A, B, C} og D⁺ = {D}. Altså er {A, D} en KN.</p>" + fig("h25-fd-32-tillukning"),
        teknisk: "<p>SN ⇔ X⁺ = R. KN = minimal SN. Et <b>nøkkelattributt</b> er et attributt som er med i minst én KN. Her er A og D nøkkelattributter, B og C er ikke.</p>",
        lenke: { href: "06-fd.html#fane=nokler", tekst: "Nøkler →" }
      },
      {
        tittel: "Trikset: hvem står aldri til høyre?", merke: "kommer ofte",
        eli5: "Ingen regel gir deg A eller D. Da må du ha dem med fra start.",
        normal: "<p>Et attributt som <b>aldri</b> står på en høyreside, kan ikke utledes, så det er med i <b>alle</b> KN-er. Her gjelder det både A og D. Et attributt som <b>bare</b> står til høyre (C), er med i ingen KN. B står begge steder og er «mulig med».</p>",
        teknisk: "<p>Del attributtene i alltid med, aldri med og mulig med. Test først mengden «alltid med». Er den SN, er den eneste KN, fordi alle andre SN-er inneholder den. Ellers legg til «mulig med»-attributter, minste mengder først.</p>",
        lenke: { href: "06-fd.html#fane=finn-kn", tekst: "Finn alle KN-er →" }
      },
      {
        tittel: "Normalformene, per FD", merke: "kommer ofte",
        eli5: "<p>Hver regel får en karakter. BCNF er best, 1NF er dårligst. Tabellen får karakteren til den dårligste regelen.</p>" +
          "<p>Tenk på ringene som rom inni hverandre. Jo lenger inn, jo strengere krav. R må stå i det ytterste rommet som en av reglene står i.</p>" + ringer("h25-32"),
        normal: "<p>For hver ikke-triviell X → A (høyresiden splittet):</p><ul>" +
          "<li><b>BCNF</b> hvis X er SN.</li><li><b>3NF</b> hvis X ikke er SN, men A er et nøkkelattributt.</li>" +
          "<li><b>2NF</b> hvis A ikke er nøkkelattributt og X ikke er en ekte del av en KN.</li>" +
          "<li><b>1NF</b> hvis A ikke er nøkkelattributt og X er en ekte del av en KN (partiell avhengighet).</li></ul>" +
          "<p>Ringene under viser hvor hver FD havner. Trykk på en ring for å lese regelen.</p>" + ringer("h25-32"),
        teknisk: "<p>BCNF: X er SN. 3NF: X er SN eller A er nøkkelattributt. 2NF: ingen ikke-nøkkelattributt avhenger av en ekte delmengde av en KN. Kurset antar at 1NF alltid holder. BCNF ⇒ 3NF ⇒ 2NF ⇒ 1NF.</p>" +
          "<p>Ringene viser det samme som mengder inni hverandre. A → B havner i 1NF-ringen og B → C i 2NF-ringen. R havner der den svakeste FD-en er.</p>" + ringer("h25-32"),
        lenke: { href: "07-normalisering.html#fane=normalformer", tekst: "Normalformene →" }
      },
      {
        tittel: "Den svakeste FD-en bestemmer", merke: "kommer ofte",
        eli5: "En kjede er ikke sterkere enn det svakeste leddet.",
        normal: "<p>Sjekk <b>alle</b> FD-ene, ikke stopp ved den første som bryter BCNF. A → B gir 1NF, B → C gir 2NF. R er på den laveste: 1NF.</p>",
        teknisk: "<p>Per FD: er X SN? Nei: BCNF brytes. Er A nøkkelattributt? Nei: 3NF brytes. Er X en ekte del av en KN? Ja: 2NF brytes. Relasjonen er på den laveste normalformen blant FD-ene.</p>",
        lenke: { href: "07-normalisering.html#fane=nf-per-fd", tekst: "Normalform per FD →" }
      },
      {
        tittel: "Partiell avhengighet i praksis", merke: "eksamensbasert",
        eli5: "B hører til A alene, men lagres en gang for hver D. Da kopieres B mange ganger.",
        normal: "<p>Med KN {A, D} kan samme A stå sammen med mange D-er. Siden B bare avhenger av A, gjentas B (og C) i hver av de radene.</p>" + fig("h25-fd-32-partiell"),
        teknisk: "<p>2NF-brudd gir redundans og oppdateringsanomalier: endrer du B for A = 1, må du endre den i alle rader med A = 1.</p>",
        lenke: { href: "07-normalisering.html#fane=nf-relasjon", tekst: "Normalformen til hele relasjonen →" }
      }
    ],
    oppskrift: [
      "Splitt høyresidene så hver FD har ett attributt til høyre.",
      "Del attributtene i alltid med (aldri til høyre), aldri med (bare til høyre) og mulig med (begge steder).",
      "Regn tillukningen av «alltid med». Er den hele R, er det eneste KN. Ellers legg til mulig med-attributter, minste mengder først, og hopp over mengder som inneholder en KN du alt har.",
      "Vis at hver KN er minimal: ingen ekte del har tillukning lik R.",
      "Finn nøkkelattributtene (med i minst én KN).",
      "Ta hver FD X → A: er X SN? Er A nøkkelattributt? Er X en ekte del av en KN? Gi FD-en sin normalform.",
      "R er på den laveste normalformen blant FD-ene. Nevn hvilken FD som drar den ned."
    ],
    demoer: [
      { type: "fd", demo: "kn", preset: "H2025 3.2a", tittel: "a) Finn alle KN-er",
        tekst: "<p>Spilleren deler attributtene i grupper, tester «alltid med» = {A, D} og stopper der, fordi den allerede er SN.</p>",
        tekstEli5: "<p>Spilleren sorterer kolonnene etter om en regel kan gi deg dem. A og D må være med fra start, og sammen er de nok til å finne alt, så spilleren stopper der.</p>" },
      { type: "fd", demo: "nf", preset: "H2025 3.2b", tittel: "b) Normalform per FD",
        tekst: "<p>Hver FD går gjennom de tre spørsmålene. A → B ender på 1NF, B → C på 2NF.</p>",
        tekstEli5: "<p>Hver regel svarer på tre ja/nei-spørsmål og får en karakter. A → B får 1NF, og B → C får 2NF.</p>" },
      { type: "fig", id: "h25-fd-32-partiell", tittel: "Hvorfor A → B er et problem" }
    ],
    losning: [
      { tittel: "Grupper attributtene",
        html: "<p>Høyresider: B og C. Venstresider: A og B.</p><ul><li><b>Alltid med:</b> A og D (står aldri til høyre).</li>" +
          "<li><b>Aldri med:</b> C (står bare til høyre).</li><li><b>Mulig med:</b> B (står begge steder).</li></ul>" +
          "<p>Både A og D må altså være med i hver KN. Det holder ikke å nevne bare D.</p>",
        eli5: "<p>Se hvilke kolonner reglene kan gi deg. Ingen regel gir deg A eller D, så dem må du ha med fra start. C får du alltid gratis, så den trengs aldri i en nøkkel, og B kan både gis og gi.</p>" },
      { tittel: "Test {A, D}",
        html: "<p>{A, D}⁺: start {A, D}. A → B gir {A, B, D}. B → C gir {A, B, C, D} = R. Altså er {A, D} en SN.</p>" +
          "<p>Minimal: A⁺ = {A, B, C} og D⁺ = {D}. Ingen av dem er R.</p>",
        eli5: "<p>Start med A og D. Fra A får du B, og fra B får du C. Alt du kan finne ut fra {A, D}, kalles {A, D}⁺, og her er det hele R, så {A, D} er nok. " +
          "A alene gir bare A, B og C, og D alene gir bare D, så ingen av dem klarer seg uten den andre.</p>" },
      { tittel: "a) {A, D} er eneste KN",
        html: "<p>Hver KN må inneholde A og D. {A, D} er selv en KN, så enhver annen SN inneholder {A, D} og er ikke minimal. <b>Svar a): eneste KN er {A, D}.</b></p>" +
          "<p>Nøkkelattributter: A og D. Ikke-nøkkelattributter: B og C.</p>",
        eli5: "<p>Hver nøkkel må ha både A og D, og {A, D} er allerede nok. Alt større har med kolonner som ikke trengs. Svar a): eneste KN er {A, D}, og A og D kalles nøkkelattributter fordi de er med i en KN.</p>" },
      { tittel: "Sjekk A → B",
        html: "<p>A⁺ = {A, B, C}, så A er ikke SN: BCNF brytes. B er ikke nøkkelattributt: 3NF brytes. A er en ekte del av KN-en {A, D}: 2NF brytes. A → B gir <b>1NF</b>.</p>",
        eli5: "<p>A alene finner aldri D, så A er ikke en supernøkkel (SN), altså noe som er nok til å finne alt. B er ikke med i nøkkelen, og A er bare en bit av nøkkelen {A, D}. Det er den verste kombinasjonen, så A → B får 1NF.</p>" },
      { tittel: "Sjekk B → C",
        html: "<p>B⁺ = {B, C}, så B er ikke SN: BCNF brytes. C er ikke nøkkelattributt: 3NF brytes. B er ikke en del av noen KN, så 2NF holder. B → C gir <b>2NF</b>.</p>",
        eli5: "<p>B gir bare B og C, så B er heller ikke nok til å finne alt, og C er ikke med i nøkkelen. Men B er ingen bit av nøkkelen {A, D}, så regelen slipper unna den verste feilen og får 2NF.</p>" },
      { tittel: "b) R er på 1NF",
        html: "<p>Den laveste av 1NF og 2NF er 1NF. <b>Svar b): R er bare på 1NF</b>, fordi A → B er en partiell avhengighet: B avhenger av A, som er en ekte del av KN-en {A, D}, og B er ikke et nøkkelattributt.</p>",
        eli5: "<p>Tabellen får karakteren til den dårligste regelen, og det er A → B med 1NF. B hører til A alene, men A er bare halve nøkkelen. Svar b): R er bare på 1NF.</p>" }
    ],
    provSelv: [
      { type: "bucket", tittel: "Alltid med, aldri med eller mulig med?",
        spec: {
          id: "h25-fd-32-grupper", mode: "bucket",
          prompt: "<p>R(A, B, C, D) med A → B og B → C. Hvor hører hvert attributt hjemme når du leter etter KN-er?</p>",
          zones: [{ id: "alltid", label: "Alltid med i KN" }, { id: "aldri", label: "Aldri med i KN" }, { id: "mulig", label: "Mulig med" }],
          items: [
            { id: "a", html: "A", explain: "A står bare til venstre. Ingen FD gir A, så A må være med." },
            { id: "b", html: "B", explain: "B står både til venstre (B → C) og til høyre (A → B)." },
            { id: "c", html: "C", explain: "C står bare til høyre. Den kan alltid utledes og er aldri med i en KN." },
            { id: "d", html: "D", explain: "D står ikke i noen FD. Da står den aldri til høyre og må være med." }
          ],
          answer: { a: "alltid", b: "mulig", c: "aldri", d: "alltid" },
          oppsummering: "<p>{A, D}⁺ = R, så «alltid med» er allerede en SN. Da er {A, D} eneste KN, og B trengs ikke.</p>",
          kilde: [K("FD-lysarkene om nøkler (F07-02 s. 9–11)")]
        } },
      { type: "bucket", tittel: "Hvilken normalform gir FD-en?",
        spec: {
          id: "h25-fd-32-perfd", mode: "bucket",
          prompt: "<p>Fortsatt R(A, B, C, D) med KN {A, D}. Plasser hver FD (de oppgitte og noen som følger av dem) etter normalformen den gir.</p>",
          zones: [{ id: "BCNF", label: "BCNF" }, { id: "3NF", label: "3NF" }, { id: "2NF", label: "2NF" }, { id: "1NF", label: "1NF" }],
          items: [
            { id: "ab", html: "<span class=\"mono\">A → B</span>", explain: "A er ikke SN, B er ikke nøkkelattributt, A er en ekte del av {A, D}: 1NF." },
            { id: "bc", html: "<span class=\"mono\">B → C</span>", explain: "B er ikke SN, C er ikke nøkkelattributt, B er ikke del av noen KN: 2NF." },
            { id: "ac", html: "<span class=\"mono\">A → C</span> (følger av A → B og B → C)", explain: "Samme som A → B: A er en ekte del av KN-en, og C er ikke nøkkelattributt. 1NF." },
            { id: "adb", html: "<span class=\"mono\">AD → B</span>", explain: "AD er SN, så FD-en bryter ingenting: BCNF." }
          ],
          answer: { ab: "1NF", bc: "2NF", ac: "1NF", adb: "BCNF" },
          oppsummering: "<p>Laveste er 1NF, så R er på 1NF. Ingen FD her gir 3NF, fordi ingen høyreside er et nøkkelattributt.</p>",
          kilde: [K("Lysarkene om å bestemme normalform (F08-01 s. 5–10)")]
        } },
      { type: "regn", tittel: "Regn ut først: A⁺",
        spec: {
          id: "h25-fd-32-regn-aplus", svar: "mengde",
          sporsmal: "<p>R(A, B, C, D) med A → B og B → C. Regn ut tillukningen A⁺. Skriv mengden, for eksempel <span class=\"mono\">{A, B}</span>.</p>",
          fasit: "{A, B, C}", fasitTekst: "A⁺ = {A, B, C}",
          vanligeFeil: [
            { verdi: "{A, B}", hint: "Du stoppet etter A → B. Nå har du B, så gå gjennom FD-ene en gang til: B → C gir også C." },
            { verdi: "{A, B, C, D}", hint: "Ingen FD har D på høyresiden, så D kan aldri komme med i A⁺. Det er derfor A alene ikke er en SN." },
            { verdi: ["{B, C}", "{B}"], hint: "X⁺ inneholder alltid X selv. Start med A⁺ = {A}." }
          ],
          hint: "Start med {A}. Legg til høyresiden i hver FD der hele venstresiden allerede er med, og fortsett til ingenting nytt kommer.",
          forklaring: "<p>Start {A}. A → B gir {A, B}. B → C gir {A, B, C}. Ingen FD gir mer, så <b>A⁺ = {A, B, C}</b>. Siden A⁺ ikke er hele R, er A ikke en SN. Det er grunnen til at A → B bryter BCNF, og at KN-en må ha med D.</p>"
        } }
    ],
    lf:
      "<ul>" +
      "<li><b>Begrunnelsen i a)</b> nevner bare at D aldri står til høyre. Men A står heller aldri til høyre. Begge må være med, og det er nettopp derfor {A, D} er den eneste KN-en. Vi viser i tillegg tillukningen {A, D}⁺ = R og at ingen ekte del er SN (minimal).</li>" +
      "<li><b>B → C</b> nevnes ikke. Den bryter 3NF (B er ikke SN, C er ikke nøkkelattributt). Det endrer ikke svaret, men prosedyren er å sjekke alle FD-er og ta den laveste.</li>" +
      "<li><b>Notasjon:</b> vi skriver tillukning som X⁺ og bruker KN/SN som i kurset.</li>" +
      "</ul>",
    lfEli5:
      "<p>LF sier bare at D aldri kommer fra en regel, men det gjelder A også, og det er derfor begge må være med i nøkkelen. " +
      "LF sjekker heller ikke B → C. Svaret blir det samme, men du skal alltid se på alle reglene og ta den dårligste karakteren.</p>",
    feil: [
      "Å bare oppgi KN-en uten tillukningen. Vis {A, D}⁺ = R som begrunnelse.",
      "Å glemme A i KN-en og svare {D} eller {B, D}. A står aldri til høyre og må være med.",
      "Å oppgi {A, B, D} som KN. Den er SN, men ikke minimal (B er overflødig).",
      "Å stoppe ved første FD som bryter BCNF og svare «3NF» eller «2NF». Sjekk alle FD-ene; A → B drar R ned til 1NF.",
      "Å kalle B → C partiell. B er ikke en del av noen KN, så den bryter 3NF, ikke 2NF.",
      "Å tro at «nøkkelattributt» betyr «med i primærnøkkelen». Det betyr med i minst én KN."
    ],
    sjekk: [
      "Sagt at både A og D aldri står på en høyreside, og derfor er med i alle KN-er",
      "Vist {A, D}⁺ = {A, B, C, D} med stegene",
      "Vist at {A, D} er minimal (A⁺ og D⁺ er ikke hele R)",
      "Sjekket begge FD-ene, også B → C, og tatt den laveste normalformen",
      "Kalt A → B en partiell avhengighet (A er en ekte del av KN-en, B er ikke nøkkelattributt)"
    ],
    relatert: [
      { href: "06-fd.html#fane=tillukning", tekst: "Tillukning (blokk 6)" },
      { href: "06-fd.html#fane=finn-kn", tekst: "Finn alle KN-er (blokk 6)" },
      { href: "07-normalisering.html#fane=nf-per-fd", tekst: "Normalform per FD (blokk 7)" },
      { href: "07-normalisering.html#fane=svarform", tekst: "Slik skriver du svaret (blokk 7)" }
    ]
  };

  /* ================================================================
     3.3 Første BCNF-steg og tapsfrihet
     ================================================================ */
  H.oppg["3-3"] = {
    kort:
      "<p>a) Pek ut én FD som bryter BCNF. b) Bruk den til å dele R i to relasjoner R1 og R2 etter BCNF-algoritmen. c) Si om delingen er tapsfri og hvorfor. " +
      "Fullt hus: A → B (A er ikke SN), R1(A, B, C) og R2(A, D) med A⁺ = {A, B, C} (sensorveiledningen oppgir i stedet R1(A, B), R2(A, C, D)), og tapsfri etter Fagins teorem fordi A bestemmer hele R1.</p>",
    kortEli5:
      "<p>BCNF betyr at hver regel starter fra en nøkkel, altså fra noe som er nok til å finne ut alt. a) Finn en regel som ikke gjør det. b) Del tabellen i to etter oppskriften. c) Si om bitene kan settes sammen igjen uten at det dukker opp falske rader. " +
      "Svaret er A → B, bitene R1(A, B, C) og R2(A, D), og ja, det er tapsfritt fordi A er nok til å finne resten av R1. Sensorveiledningen deler litt annerledes, i R1(A, B) og R2(A, C, D).</p>",
    kunnskap: [
      {
        tittel: "Hva som bryter BCNF", merke: "kommer ofte",
        eli5: "BCNF krever at hver regel starter med noe som åpner hele tabellen.",
        normal: "<p>En ikke-triviell X → Y bryter BCNF hvis X ikke er en SN. Her er A⁺ = {A, B, C} og B⁺ = {B, C}. Ingen av dem er hele R, så både A → B og B → C bryter BCNF.</p>",
        teknisk: "<p>R er på BCNF hvis venstresiden i hver ikke-triviell FD som gjelder i R, er en SN. Triviell betyr at høyresiden er en del av venstresiden.</p>",
        lenke: { href: "07-normalisering.html#fane=normalformer", tekst: "Normalformene →" }
      },
      {
        tittel: "BCNF-algoritmen, ett steg", merke: "kommer ofte",
        eli5: "Ta ut alt A bestemmer i en egen tabell. La A bli igjen i den gamle tabellen som lim.",
        normal: "<p>Velg en FD Y → A som bryter BCNF. Regn Y⁺. Del R i <b>S₁(Y⁺)</b> og <b>S₂(Y ∪ (R − Y⁺))</b>. Med A → B: A⁺ = {A, B, C}, så R1(A, B, C) og R2(A, D).</p>",
        teknisk: "<p>Algoritmen: finn KN-ene, splitt høyresidene, finn Y → A som bryter BCNF, beregn Y⁺, del i S₁(Y⁺) og S₂(Y ∪ (R − Y⁺)), og fortsett rekursivt på hver del med FD-ene som gjelder der. Stopp når alle deler er på BCNF. Oppgi KN og FD-er for hver ny relasjon.</p>",
        lenke: { href: "07-normalisering.html#fane=bcnf-dekomp", tekst: "BCNF-dekomposisjon →" }
      },
      {
        tittel: "FD-er som følger med inn i delene", merke: "eksamensbasert",
        eli5: "Regler som gjaldt i den store tabellen, gjelder fortsatt i biten, også de som ikke stod skrevet.",
        normal: "<p>En del arver alle FD-er som følger av de opprinnelige og bare bruker dens egne attributter. A → C står ikke i lista, men følger av A → B og B → C. Lager du R2(A, C, D), gjelder A → C der.</p>",
        teknisk: "<p>FD-ene i Sᵢ er alle X → A som følger av F (A ∈ X⁺ regnet i hele R) med X ∪ {A} ⊆ Sᵢ. Ser du bare på FD-ene som står skrevet, kan du gå glipp av et brudd.</p>"
      },
      {
        tittel: "Tapsfri dekomposisjon", merke: "kommer ofte",
        eli5: "Deler du et puslespill, skal du kunne sette det sammen igjen uten ekstra biter.",
        normal: "<p>En dekomposisjon er tapsfri hvis join av delene gir nøyaktig R igjen, uten falske rader. «Tap» betyr at du får <i>for mange</i> rader og ikke lenger vet hvilke som var ekte.</p>" + fig("h25-fd-33-tap"),
        teknisk: "<p>R(X) → {S₁(Y₁), …, Sₙ(Yₙ)} med Y₁ ∪ ⋯ ∪ Yₙ = X er tapsfri hvis π<sub>Y₁</sub>(R) ⋈ ⋯ ⋈ π<sub>Yₙ</sub>(R) = R for alle lovlige instanser.</p>",
        lenke: { href: "07-normalisering.html#fane=tapsfri", tekst: "Tapsfrihet →" }
      },
      {
        tittel: "Fagins teorem", merke: "kommer ofte",
        eli5: "Limet mellom delene må være en nøkkel i minst én av dem.",
        normal: "<p>R(X, Y, Z) delt i S₁(X, Y) og S₂(X, Z) er tapsfri hvis X → Y eller X → Z. Fellesattributtene må altså bestemme resten av én av delene. Her er snittet {A}, og A → BC, så A bestemmer hele R1.</p>" + fig("h25-fd-33-tapsfri"),
        teknisk: "<p>Hvert steg i BCNF-algoritmen er tapsfritt av konstruksjon: snittet er Y, og Y → Y⁺ = S₁. Begrunnelsen på eksamen: «snittet er …, og det bestemmer hele …, så tapsfri etter Fagins teorem».</p>",
        lenke: { href: "07-normalisering.html#fane=tapsfri", tekst: "Fagins teorem →" }
      },
      {
        tittel: "Varianten uten tillukning", merke: "eksamensbasert",
        eli5: "Noen tar bare ut A og B, ikke alt A bestemmer. Det går an, men du må rydde mer etterpå.",
        normal: "<p>Bruker du bare Y og A fra FD-en (R1(A, B)) i stedet for hele Y⁺, blir R2(A, C, D). Det er også tapsfritt, men R2 bryter BCNF fordi A → C gjelder der.</p>",
        teknisk: "<p>Et lysark om design i praksis viser algoritmen «uten tillukningen av venstresiden». Resultatet er fortsatt tapsfritt (snittet Y bestemmer A), men det trengs ofte flere steg. Standardalgoritmen bruker Y⁺.</p>"
      }
    ],
    oppskrift: [
      "Finn KN-ene og splitt høyresidene.",
      "Finn en FD Y → A der Y ikke er SN (Y⁺ ≠ R). Det er bruddet i a).",
      "Regn Y⁺ og vis stegene.",
      "Del: S₁ = Y⁺ og S₂ = Y ∪ (R − Y⁺). Skriv begge med attributter.",
      "Oppgi FD-ene og KN-ene i hver del, også FD-er som følger av de oppgitte.",
      "Tapsfrihet: finn snittet (det er Y) og vis at det bestemmer hele S₁. Si «Fagins teorem».",
      "Sjekk om delene er på BCNF. Spør oppgaven bare om første steg, holder det å nevne hva som gjenstår."
    ],
    demoer: [
      { type: "fd", demo: "bcnf", preset: "H2025 3.3 (videre til BCNF)", tittel: "Algoritmen hele veien til BCNF",
        tekst: "<p>Første steg deler på A → B med A⁺ = {A, B, C}: R1(A, B, C) og R2(A, D). Spilleren går videre og deler R1 på B → C. Sluttresultatet er (B, C), (A, B) og (A, D).</p>",
        tekstEli5: "<p>Først deler spilleren på A → B og får R1(A, B, C) og R2(A, D). Så deler den R1 en gang til på B → C. Til slutt står du igjen med tre små tabeller: (B, C), (A, B) og (A, D).</p>" },
      { type: "fig", id: "h25-fd-33-to-spor", tittel: "Algoritmen mot sensors variant",
        tekst: "<p>Begge er tapsfrie. Men bare den ene tar med A⁺, og ingen av dem er ferdig på BCNF etter første steg.</p>",
        tekstEli5: "<p>Begge måtene å dele på kan settes sammen igjen uten tap. Bare den ene tar med alt A gir deg, og begge må deles mer før de er ferdige.</p>" },
      { type: "fig", id: "h25-fd-33-tapsfri", tittel: "Tapsfri i praksis: join gir originalen" }
    ],
    losning: [
      { tittel: "a) A → B bryter BCNF",
        html: "<p>KN er {A, D} (fra 3.2). A⁺ = {A, B, C} ≠ R, så A er ikke SN, og A → B bryter BCNF.</p>" +
          "<p>B → C kunne også vært valgt (B⁺ = {B, C}). Da blir første steg R1(B, C) og R2(A, B, D). Vi følger A → B, som LF og sensorveiledningen gjør.</p>",
        eli5: "<p>Fra A finner du B og C, men aldri D. A er altså ikke nok til å finne alt, så A → B starter ikke fra en nøkkel og bryter BCNF. B → C hadde også gått, men vi bruker A → B, slik LF og sensor gjør.</p>" },
      { tittel: "b) Regn A⁺",
        html: "<p>Start {A}. A → B gir {A, B}. B → C gir {A, B, C}. Ingen FD gir mer. A⁺ = {A, B, C}.</p>",
        eli5: "<p>Samle alt A gir deg: A gir B, og B gir C. Mer kommer ikke. Alt du kan finne ut fra A, kalles A⁺, og her er A⁺ = {A, B, C}.</p>" },
      { tittel: "b) Del R",
        html: "<p>S₁ = A⁺ = <b>R1(A, B, C)</b>. S₂ = {A} ∪ (R − A⁺) = {A} ∪ {D} = <b>R2(A, D)</b>.</p>" +
          "<p>R1 har FD-ene A → B og B → C og KN {A}. R2 har ingen ikke-trivielle FD-er og KN {A, D}.</p>",
        eli5: "<p>Den ene biten får alt A gir deg: R1(A, B, C). Den andre biten får det som er igjen (D), pluss A som lim: R2(A, D). " +
          "I R1 gjelder A → B og B → C, og A alene er nøkkelen. I R2 finnes ingen regler, så der trengs både A og D som nøkkel.</p>" },
      { tittel: "Sensors variant: R1(A, B), R2(A, C, D)",
        html: "<p>Sensorveiledningen gir R1(A, B) og R2(A, C, D). Det er varianten der man tar ut bare A og B, ikke hele A⁺. Sensorveiledningen gir denne varianten, LF gir R1(A, B, C), R2(A, D).</p>" +
          "<p>Men R2(A, C, D) er <b>ikke</b> på BCNF: A → C følger av A → B og B → C, og alle tre attributtene er i R2, så A → C gjelder fortsatt der. KN i R2 er {A, D}, og A er ikke SN. Man må altså dele R2 igjen. " +
          "Med algoritmen er det R1(A, B, C) som må deles videre (B → C). Ingen av variantene er ferdig etter ett steg, men vi følger algoritmen med A⁺, fordi oppgaven sier «standardalgoritmen».</p>" + fig("h25-fd-33-to-spor"),
        eli5: "<p>Sensor tar bare ut A og B: R1(A, B) og R2(A, C, D). Men i R2 gjelder fortsatt «samme A gir samme C», fordi A gir B og B gir C, og A er ikke nok til å finne D. " +
          "Så R2 bryter BCNF og må deles igjen. Oppskriften med A⁺ gir R1(A, B, C), som også må deles én gang til, så ingen av måtene er ferdige etter ett steg.</p>" },
      { tittel: "c) Tapsfri etter Fagins teorem",
        html: "<p>Snittet R1 ∩ R2 = {A}. A⁺ = {A, B, C}, så A → BC, og A bestemmer hele R1. Fagins teorem: en deling av R(X, Y, Z) i (X, Y) og (X, Z) er tapsfri hvis X → Y eller X → Z. Her er X = A, Y = BC og Z = D, og A → BC. <b>Dekomposisjonen er tapsfri.</b></p>" +
          "<p>Det samme argumentet gjelder sensors variant: snittet er A, og A → B bestemmer hele R1(A, B).</p>",
        eli5: "<p>Limet mellom bitene er A, og A er nok til å finne alt i R1 (B og C). Da kan bitene alltid settes sammen igjen uten falske rader, og det er det Fagins teorem sier. Delingen er tapsfri, og det samme gjelder sensors variant.</p>" },
      { tittel: "Hvor det ender (ikke spurt om)",
        html: "<p>R1(A, B, C) bryter BCNF med B → C. Neste steg: B⁺ = {B, C} gir (B, C) og (A, B). Sluttresultatet er R ⟶ {(B, C), (A, B), (A, D)}, alle på BCNF. Spilleren over viser stegene.</p>",
        eli5: "<p>R1(A, B, C) har fortsatt regelen B → C, og B er ikke nok til å finne A. Del den i (B, C) og (A, B). Da har du tre små tabeller, (B, C), (A, B) og (A, D), og alle er på BCNF.</p>" }
    ],
    provSelv: [
      { type: "bucket", tittel: "BCNF eller ikke?",
        spec: {
          id: "h25-fd-33-bcnf", mode: "bucket",
          prompt: "<p>Hver relasjon er en del av R(A, B, C, D) med A → B og B → C. FD-ene som gjelder i delen, er de som følger av A → B og B → C og bare bruker delens attributter. Er delen på BCNF?</p>",
          zones: [{ id: "ja", label: "På BCNF" }, { id: "nei", label: "Bryter BCNF" }],
          items: [
            { id: "abc", html: "(A, B, C)", explain: "B → C gjelder, og B er ikke SN (KN er {A})." },
            { id: "ad", html: "(A, D)", explain: "Ingen ikke-trivielle FD-er. Da er relasjonen på BCNF." },
            { id: "ab", html: "(A, B)", explain: "Bare A → B, og A er KN." },
            { id: "acd", html: "(A, C, D)", explain: "A → C følger av A → B og B → C. KN er {A, D}, så A er ikke SN." },
            { id: "bc", html: "(B, C)", explain: "Bare B → C, og B er KN." },
            { id: "abd", html: "(A, B, D)", explain: "A → B gjelder, KN er {A, D}, og A er ikke SN." },
            { id: "cd", html: "(C, D)", explain: "Ingen FD har bare C og D. På BCNF." }
          ],
          answer: { abc: "nei", ad: "ja", ab: "ja", acd: "nei", bc: "ja", abd: "nei", cd: "ja" },
          oppsummering: "<p>(A, C, D) er fellen: A → C står ikke i lista, men følger av den. Derfor er sensors R2 ikke ferdig.</p>",
          kilde: [K("Lysarkene om dekomponering (F08-02 s. 7–9)")]
        } },
      { type: "sort", tittel: "Sett stegene i rekkefølge",
        spec: {
          id: "h25-fd-33-steg", mode: "sort",
          prompt: "<p>Ett steg av BCNF-algoritmen på R(A, B, C, D) med A → B og B → C. Sett stegene i riktig rekkefølge.</p>",
          items: [
            { id: "s1", html: "Finn KN: {A, D}" },
            { id: "s2", html: "Velg en FD som bryter BCNF: A → B" },
            { id: "s3", html: "Regn A⁺ = {A, B, C}" },
            { id: "s4", html: "Del i R1(A, B, C) og R2(A, D)" },
            { id: "s5", html: "Oppgi FD-er og KN i R1 og R2" },
            { id: "s6", html: "Begrunn tapsfrihet: A er felles og A → BC (Fagin)" }
          ],
          answer: ["s1", "s2", "s3", "s4", "s5", "s6"],
          kilde: [K("Lysarkene om dekomponering (F08-02 s. 7)")]
        } },
      { type: "regn", tittel: "Regn ut først: hvor mange tabeller til slutt?",
        spec: {
          id: "h25-fd-33-regn-antall",
          sporsmal: "<p>Oppgaven spør bare om første steg. Men hvis du fortsetter BCNF-algoritmen til alle delene er på BCNF, hvor mange relasjoner ender du med? Start med A → B.</p>",
          fasit: 3, enhet: "relasjoner",
          vanligeFeil: [
            { verdi: 2, hint: "2 er etter første steg: R1(A, B, C) og R2(A, D). Men R1 bryter fortsatt BCNF med B → C, fordi B ikke er SN i R1." },
            { verdi: 4, hint: "R2(A, D) har ingen ikke-trivielle FD-er og er allerede på BCNF. Den skal ikke deles mer." }
          ],
          hint: "Ta ett steg om gangen. Etter hvert steg: sjekk hver del. Er det en FD i delen der venstresiden ikke er SN?",
          forklaring: "<p>Steg 1 på A → B: A⁺ = {A, B, C} gir R1(A, B, C) og R2(A, D). R2 er ferdig. Steg 2 på B → C i R1: B⁺ = {B, C} gir (B, C) og (A, B). Resultatet er R ⟶ {(B, C), (A, B), (A, D)}: <b>3 relasjoner</b>. Starter du med B → C, ender du på de samme tre.</p>"
        } },
      { type: "finnFeil", tittel: "Finn feilen i et BCNF-steg med B → C",
        spec: {
          id: "h25-fd-33-finnfeil",
          sporsmal: "<p>En student valgte B → C i stedet for A → B. Én linje i svaret er feil. Hvilken?</p>",
          tittel: "Studentens svar",
          linjer: [
            "a) B → C bryter BCNF, fordi B ikke er SN i R.",
            "b) B⁺ = {B, C}.",
            "   S₁ = B⁺, altså R1(B, C).",
            "   S₂ = R − B⁺, altså R2(A, D).",
            "   R1 har KN {B} og FD-en B → C."
          ],
          feil: [3],
          hint: {
            0: "B⁺ = {B, C} er ikke hele R, så B er ikke SN. Bruddet er ekte, og B → C er et lovlig valg.",
            1: "Start {B}. B → C gir {B, C}. A → B kan ikke brukes, for A er ikke med. B⁺ er riktig.",
            2: "S₁ er hele tillukningen B⁺. Det stemmer.",
            4: "I R1(B, C) gjelder B → C, og B bestemmer hele R1. KN {B} er riktig."
          },
          forklaring: "<p>S₂ skal være <b>Y ∪ (R − Y⁺)</b>, ikke bare R − Y⁺. Med Y = B blir det {B} ∪ {A, D}, altså <b>R2(A, B, D)</b>. Uten B har R1 og R2 ingen felles attributter. Da blir joinen et kryssprodukt, og dekomposisjonen er ikke tapsfri. Med B i begge er snittet {B}, og B → C bestemmer hele R1, så Fagins teorem gir tapsfri.</p>",
          linjeForklaring: { 3: "Riktig: S₂ = {B} ∪ (R − B⁺) = R2(A, B, D), med KN {A, D}." }
        } }
    ],
    lf:
      "<ul>" +
      "<li><b>LF og sensor er uenige om b).</b> LF gir R1(A, B, C), R2(A, D), som følger standardalgoritmen med A⁺. Sensor gir R1(A, B), R2(A, C, D), som er varianten uten tillukning. Vi følger algoritmen med X⁺, fordi oppgaven ber om standardalgoritmen.</li>" +
      "<li><b>Sensors R2(A, C, D) er ikke på BCNF</b>, fordi A → C (utledet fra A → B og B → C) gjelder der. Det sier verken LF eller sensor.</li>" +
      "<li><b>LF sin R1(A, B, C)</b> er heller ikke på BCNF (B → C). Oppgaven spør bare om første steg, men vi viser hvor algoritmen ender.</li>" +
      "<li><b>Tapsfriheten</b> begrunnes med «A er nøkkel i R1». Vi skriver det som Fagins teorem: snittet er {A}, og A bestemmer resten av R1.</li>" +
      "<li><b>FD-bevaring</b> er ikke pensum. Vi nevner den ikke som krav.</li>" +
      "</ul>",
    lfEli5:
      "<p>LF og sensor deler på hver sin måte: LF tar med alt A gir deg og får R1(A, B, C) og R2(A, D), mens sensor tar bare A og B og får R1(A, B) og R2(A, C, D). " +
      "Ingen av dem sier at begge svarene må deles mer, for eksempel at A → C fortsatt gjelder i sensors R2. Vi følger oppskriften med A⁺ og begrunner tapsfriheten med Fagins teorem.</p>",
    feil: [
      "Å ta R1 = (A, B) og tro at R2(A, C, D) er ferdig. A → C gjelder i R2 og bryter BCNF.",
      "Å glemme A i R2 og skrive R2(D) eller R2(C, D). Da er det ingen felles attributter, og joinen blir et kryssprodukt.",
      "Å oppgi relasjonene uten FD-er og KN-er. Det har gitt trekk tidligere år.",
      "Å begrunne tapsfrihet med at «alle attributtene er med». Det er nødvendig, men ikke nok: snittet må bestemme en av delene.",
      "Å velge en FD som ikke bryter BCNF. Sjekk at venstresidens tillukning ikke er hele R.",
      "Å se bare på FD-ene som står skrevet når du sjekker en del. Utledede FD-er som A → C teller også."
    ],
    sjekk: [
      "Begrunnet bruddet i a) med A⁺ = {A, B, C} ≠ R",
      "Brukt A⁺ for å finne R1, og tatt med A i R2",
      "Oppgitt FD-er og KN for R1 og R2",
      "Begrunnet tapsfrihet med fellesattributtet A og at det bestemmer hele R1 (Fagins teorem)",
      "Hvis du delte i R1(A, B) og R2(A, C, D): sett at A → C fortsatt gjelder i R2"
    ],
    relatert: [
      { href: "07-normalisering.html#fane=bcnf-dekomp", tekst: "BCNF-dekomposisjon (blokk 7)" },
      { href: "07-normalisering.html#fane=tapsfri", tekst: "Tapsfrihet og Fagins teorem (blokk 7)" },
      { href: "07-normalisering.html#fane=eksamen", tekst: "Flere eksamensoppgaver om normalisering" }
    ]
  };

  /* ================================================================
     3.4 Legg til FD-er slik at R blir BCNF
     ================================================================ */
  H.oppg["3-4"] = {
    kort:
      "<p>Du skal ikke dele R, men finne nye FD-er som gjør at R(A, B, C, D) blir på BCNF når de legges til A → B og B → C. Så skal du vise at det virker. " +
      "Fullt hus: et konkret sett (for eksempel B → AD) og en begrunnelse som viser at alle ikke-trivielle FD-er nå har SN på venstresiden.</p>",
    kortEli5:
      "<p>Nå skal du ikke dele tabellen. I stedet skal du finne på nye regler, slik at hver regel starter fra noe som er nok til å finne ut alt (det er BCNF). " +
      "A → B og B → C skal bli stående. Et godt svar er B → AD: da finner du alt både fra A og fra B, og du viser at det stemmer.</p>",
    kunnskap: [
      {
        tittel: "BCNF: hver venstreside er en SN", merke: "kommer ofte",
        eli5: "<p>Hver regel må starte med noe som åpner hele tabellen.</p><p>Velg et tillegg og se om R hopper helt inn i den innerste ringen.</p>" + ringer("h25-34"),
        normal: "<p>R er på BCNF når venstresiden i hver ikke-triviell FD er en SN. A → B og B → C må bli stående. Da må både A og B bli SN-er.</p>" +
          "<p>Velg et tillegg under. Bare B → AD flytter alle FD-ene, og dermed R, inn i BCNF-ringen.</p>" + ringer("h25-34"),
        teknisk: "<p>Krav: for hver ikke-triviell X → Y som følger av FD-ene, er X⁺ = R. Det holder å vise at A⁺ = R og B⁺ = R, og at alle andre venstresider bare gir trivielle FD-er.</p>" +
          "<p>Ringene regner ut KN-ene og normalformen per FD på nytt for hvert tillegg. Legg merke til B → A: B blir nøkkelattributt, så A → B går opp til 3NF, men B → C faller til 1NF fordi B nå er en ekte del av KN-en {B, D}.</p>" + ringer("h25-34"),
        lenke: { href: "07-normalisering.html#fane=normalformer", tekst: "Normalformene →" }
      },
      {
        tittel: "Tillukning som SN-test", merke: "kommer ofte",
        eli5: "Følg reglene fra X. Kommer du til alle kolonnene, er X en supernøkkel.",
        normal: "<p>X er SN hvis X⁺ = R. Med B → AD lagt til: B⁺ = {B} → {A, B, D} → {A, B, C, D}. A⁺ = {A} → {A, B} → {A, B, C} → {A, B, C, D}.</p>",
        teknisk: "<p>Regn tillukningen med <i>den nye</i> mengden FD-er. En ny FD kan gjøre andre venstresider til SN-er: A blir SN fordi A → B og B → AD.</p>",
        lenke: { href: "06-fd.html#fane=tillukning", tekst: "Tillukning →" }
      },
      {
        tittel: "Trivielle FD-er teller ikke", merke: "kommer ofte",
        eli5: "«Kjenner du C, vet du C» er alltid sant og bryter aldri noe.",
        normal: "<p>En FD er triviell når høyresiden er en del av venstresiden, som CD → C. Den kan ikke bryte BCNF. Derfor holder det å vise at C, D og CD bare bestemmer seg selv.</p>",
        teknisk: "<p>Y ⊆ X ⇒ X → Y er triviell. BCNF stiller bare krav til ikke-trivielle FD-er. Hvis X⁺ = X, følger det bare trivielle FD-er med X til venstre.</p>",
        lenke: { href: "06-fd.html#fane=fd-begrep", tekst: "Trivielle FD-er →" }
      },
      {
        tittel: "Hvorfor ett tillegg ikke alltid er nok", merke: "eksamensbasert",
        eli5: "Å fikse én regel hjelper ikke hvis den andre fortsatt er ødelagt.",
        normal: "<p>Legger du bare til A → D, blir A en SN (A⁺ = {A, B, C, D}) og eneste KN. Men B⁺ = {B, C}, så B → C bryter fortsatt BCNF. R blir bare 2NF. Begge venstresidene må bli SN.</p>",
        teknisk: "<p>Med A → D lagt til er KN {A}. B → C har B som ikke er SN, og C er ikke nøkkelattributt, men B er heller ikke del av en KN. Det gir 2NF.</p>"
      },
      {
        tittel: "Flere riktige svar", merke: "eksamensbasert",
        eli5: "Det er mange måter å låse opp alt på. Alle som gjør A og B til supernøkler, virker.",
        normal: "<p>Enkleste svar er én FD: <b>B → AD</b> (eller B → A og B → D). LF bruker B → A og A → D. Også C → A og A → D virker (da blir A, B og C alle KN-er). Sensor godtar alle sett som gjør A og B til SN-er, med riktig begrunnelse.</p>" + fig("h25-fd-34-tillukning")
      }
    ],
    oppskrift: [
      "Finn venstresidene som ikke er SN i dag (her A og B). Dem må du gjøre til SN-er.",
      "Velg den venstresiden som «står lengst ned» i kjeden (her B) og la den bestemme det som mangler i tillukningen (A og D).",
      "Regn tillukningene på nytt med de nye FD-ene: hver venstreside må gi hele R.",
      "Sjekk at mengdene uten nøkkel (her C, D og CD) bare bestemmer seg selv, så de gir bare trivielle FD-er.",
      "Skriv konklusjonen: alle ikke-trivielle FD-er har SN på venstresiden, altså BCNF. Nevn de nye KN-ene.",
      "Test gjerne et feilforslag (som A → D alene) for å se at det ikke holder."
    ],
    demoer: [
      { type: "fd", demo: "nf", preset: "H2025 3.2b", tittel: "Utgangspunktet: to FD-er bryter BCNF",
        tekst: "<p>Både A → B og B → C har en venstreside som ikke er SN. Begge må fikses, ikke bare den ene.</p>",
        tekstEli5: "<p>Her ser du startpunktet: verken A eller B er nok til å finne alt. Derfor må begge reglene fikses, ikke bare den ene.</p>" },
      { type: "fig", id: "h25-fd-34-tillukning", tittel: "Etter B → AD: alle tillukningene" }
    ],
    losning: [
      { tittel: "Hva som må fikses",
        html: "<p>I dag er A⁺ = {A, B, C} og B⁺ = {B, C}. Ingen av dem er SN, så både A → B og B → C bryter BCNF. Vi skal beholde dem, så både A og B må bli SN-er.</p>",
        eli5: "<p>I dag finner du bare A, B og C fra A, og bare B og C fra B. Ingen av dem er nok til å finne alt, så begge reglene bryter BCNF. Reglene skal bli stående, så vi må gjøre både A og B til supernøkler (SN), altså nok til å finne alt.</p>" },
      { tittel: "Forslag: legg til B → AD",
        html: "<p>Nye FD-er: <b>B → A og B → D</b> (skrevet sammen: B → AD).</p>",
        eli5: "<p>Legg til én ny regel: B → AD, altså «samme B gir alltid samme A og samme D».</p>" },
      { tittel: "B og A er nå SN",
        html: "<p>B⁺: start {B}. B → AD gir {A, B, D}. B → C gir {A, B, C, D} = R.</p>" +
          "<p>A⁺: start {A}. A → B gir {A, B}. B → C gir {A, B, C}. B → AD gir {A, B, C, D} = R.</p>",
        eli5: "<p>Fra B får du nå A og D, og så C. Det er alt. Fra A får du B, og fra B får du resten, så både A og B er nå nok til å finne alt.</p>" },
      { tittel: "Alle ikke-trivielle FD-er har SN til venstre",
        html: "<p>Alle mengder som inneholder A eller B, er SN. Mengdene uten A og B er C, D og CD. C⁺ = {C}, D⁺ = {D} og CD⁺ = {C, D}, så de gir bare trivielle FD-er.</p>" +
          "<p>Altså har hver ikke-triviell FD (A → B, B → C, B → A, B → D og alle som følger av dem) en SN på venstresiden. <b>R er på BCNF.</b> KN-ene er nå {A} og {B}.</p>" + fig("h25-fd-34-tillukning"),
        eli5: "<p>Alt som inneholder A eller B, er nå nok til å finne alt. C, D og CD gir ingenting nytt, bare seg selv, og «kjenner du C, vet du C» bryter aldri noe. " +
          "Altså starter hver ekte regel fra noe som er nok: R er på BCNF, og nøklene (KN) er nå {A} og {B}.</p>" },
      { tittel: "Hvorfor ikke bare A → D?",
        html: "<p>Med bare A → D blir A⁺ = R, men B⁺ = {B, C}. B → C bryter da fortsatt BCNF, og R er bare på 2NF. Det er den vanligste halve løsningen.</p>" +
          "<p>LF sitt forslag, B → A og A → D, virker også: B⁺ = {B, A, C, D} og A⁺ = {A, B, C, D}. LF skriver tillukningene som «A∗» og «B∗». Det er en trykkfeil for A⁺ og B⁺.</p>",
        eli5: "<p>Med bare A → D blir A nok til alt, men B gir fortsatt bare B og C. Da bryter B → C fortsatt, og R får bare 2NF. LF sitt forslag, B → A og A → D, virker også, og «A∗» i LF er en trykkfeil for A⁺.</p>" }
    ],
    provSelv: [
      { type: "html", tittel: "Lekeplass: legg til FD-er og se normalformen", html: lekHtml(),
        tekst: "<p>Skriv inn egne FD-er eller trykk på et forslag. Tabellen viser tillukningene, KN-ene og normalformen R får. Prøv først A → D og B → A hver for seg, og så B → AD.</p>" },
      { type: "bucket", tittel: "Gir tillegget BCNF?",
        spec: {
          id: "h25-fd-34-forslag", mode: "bucket",
          prompt: "<p>Hvert kort er FD-er som legges til A → B og B → C i R(A, B, C, D). Blir R på BCNF?</p>",
          zones: [{ id: "ja", label: "R blir BCNF" }, { id: "nei", label: "R blir ikke BCNF" }],
          items: [
            { id: "f1", html: "<span class=\"mono\">B → AD</span>", explain: "B⁺ = R og A⁺ = R. Begge venstresidene er SN." },
            { id: "f2", html: "<span class=\"mono\">A → D</span>", explain: "A blir SN, men B⁺ = {B, C}. B → C bryter fortsatt (2NF)." },
            { id: "f3", html: "<span class=\"mono\">B → A, A → D</span>", explain: "LF-forslaget. B⁺ = {A, B, C, D} og A⁺ = {A, B, C, D}." },
            { id: "f4", html: "<span class=\"mono\">B → A</span>", explain: "D kommer aldri med. KN-ene blir {A, D} og {B, D}, og R er bare 1NF." },
            { id: "f5", html: "<span class=\"mono\">B → D</span>", explain: "B⁺ = {B, C, D}, fortsatt uten A. A⁺ = R, så A blir eneste KN, men B → C bryter." },
            { id: "f6", html: "<span class=\"mono\">C → A, A → D</span>", explain: "C⁺ = {A, B, C, D}, og A, B blir også SN. KN-ene er {A}, {B} og {C}." },
            { id: "f7", html: "<span class=\"mono\">AB → D</span>", explain: "A⁺ = {A, B, C, D} via A → B og AB → D, men B⁺ = {B, C}. B → C bryter." }
          ],
          answer: { f1: "ja", f2: "nei", f3: "ja", f4: "nei", f5: "nei", f6: "ja", f7: "nei" },
          oppsummering: "<p>Testen er alltid den samme: regn A⁺ og B⁺ med de nye FD-ene. Begge må bli hele R.</p>",
          kilde: [K("Lysarkene om normalformer (F07-03 s. 9–10)")]
        } }
    ],
    lf:
      "<ul>" +
      "<li><b>Notasjonen «A∗» og «B∗»</b> i LF er en trykkfeil. Tillukning skrives A⁺ og B⁺.</li>" +
      "<li><b>Enkleste svar</b> er én FD, B → AD. LF bruker to (B → A og A → D). Begge er riktige.</li>" +
      "<li><b>Begrunnelsen sensor krever</b> er at <i>alle</i> ikke-trivielle FD-er har SN til venstre. LF viser bare A⁺ og B⁺. Vi viser i tillegg at C, D og CD bare bestemmer seg selv, så ingen andre FD-er kan bryte.</li>" +
      "<li><b>Den halve løsningen</b> A → D nevnes ikke. Den gir bare 2NF, fordi B → C fortsatt bryter.</li>" +
      "</ul>",
    lfEli5:
      "<p>LF skriver «A∗» og «B∗», men det skal være A⁺ og B⁺. LF bruker to nye regler, mens én (B → AD) holder. " +
      "LF viser bare at A og B blir nok til å finne alt, mens vi også viser at C og D ikke kan lage trøbbel, og at A → D alene bare gir 2NF.</p>",
    feil: [
      "Å legge til bare A → D. A blir SN, men B → C bryter fortsatt BCNF.",
      "Å legge til B → A og tro at det holder. D kommer da aldri med i noen tillukning, og R er bare 1NF.",
      "Å begrunne med «A er nå KN» uten å si noe om B → C.",
      "Å regne tillukningen med de gamle FD-ene i stedet for med de nye.",
      "Å skrive A∗ i stedet for A⁺ fordi LF gjør det.",
      "Å fjerne eller endre A → B eller B → C. Oppgaven sier at de skal beholdes."
    ],
    sjekk: [
      "Beholdt A → B og B → C uendret",
      "Gjort både A og B til SN-er, ikke bare A",
      "Regnet A⁺ og B⁺ med de nye FD-ene og fått hele R",
      "Vist at C, D og CD bare bestemmer seg selv (bare trivielle FD-er)",
      "Skrevet tillukning som X⁺, ikke X∗"
    ],
    relatert: [
      { href: "07-normalisering.html#fane=normalformer", tekst: "Normalformene (blokk 7)" },
      { href: "07-normalisering.html#fane=nf-relasjon", tekst: "Normalformen til hele relasjonen (blokk 7)" },
      { href: "06-fd.html#fane=tillukning", tekst: "Tillukning (blokk 6)" }
    ]
  };
})();
