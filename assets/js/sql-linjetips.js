/* ============================================================
   IN2090 guide · sql-linjetips.js
   Forklaring på hver linje i en SQL-blokk: hold over, fokuser (Tab) eller trykk på en linje.
   Tipset står i den felles boksen #pc-tip (IN.tips i core.js), så det virker likt i lyst og mørkt
   tema og på mobil (trykk for å vise, trykk igjen eller utenfor for å lukke).

   IN.sqlLinjeTips.start(root, grupper)   tipser alle SQL-blokker under root, også de som tegnes senere
                                         (stegspillere, faner som bygges når de åpnes, SQL-kjeden).
   IN.sqlLinjeTips.bruk(root, grupper)    én gjennomgang (start kaller denne)
   IN.sqlLinjeTips.tip(kontekst, def, eksempel?)  lager tipsteksten: kontekst, «Definisjon: …», «Eksempel: …»
   IN.sqlLinjeTips.DEF                    felles definisjoner { nøkkel: { def, eks? } }, samme ordlyd overalt

   Blokker som tipses: .pseudo.sql (IN.sql.render, én .pc-line per linje), <pre> og code.spl-sql
   (klausulkortene i IN.sqlPipeline). <pre> og <code> får ett span.sql-linje per linje rundt teksten
   (innrykk og linjeskift står utenfor), så kopiering gir nøyaktig den samme teksten som før.
   Ikke tipset: skrivefeltet i Prøv selv (.sqlo-pre) og «Skrives»-visningen i SQL-kjeden (.spl-pre),
   der klausulene alt er knapper.

   grupper = [{ id, panel?, kjenne?, sted?, linjer: { "linjetekst": "tips" } }]
     panel   data-panel-id blokken må stå i (f.eks. "o2-1"); uten panel gjelder gruppen overalt
     kjenne  RegExp som hele blokkteksten må treffe (skiller spørringer med like linjer)
     sted    CSS-velger blokken må stå inni (f.eks. ".h25-prov": egne tips som ikke røper svaret i øvinger)
     linjer  nøkkelen er linja uten innrykk og med enkle mellomrom. «linje@inne» gjelder bare når linja
             har innrykk (f.eks. SELECT * inne i en delspørring) og vinner da over «linje».
   Oppslag per linje: første gruppe som passer og har linja. Linja og nøkkelen sammenlignes også uten
   sluttkommentar (-- …) og uten avsluttende ; eller komma. Finnes ingen, brukes de generelle
   reglene nederst (kommentarlinjer). Linjer uten tips får ingen markering.
   Klassisk script. Lastes etter core.js (IN.tips).
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});

  /* ---------- Felles definisjoner (kursets ordbruk: sammenligning med NULL gir NULL, ikke «UNKNOWN») ---------- */
  var DEF = {
    selectStjerne: { def: "SELECT * tar med alle kolonnene fra FROM. SELECT velger kolonner, men fjerner ingen rader." },
    select: { def: "SELECT bestemmer hvilke kolonner og utregnede verdier svaret får. Den fjerner ingen rader." },
    from: { def: "FROM sier hvilken tabell radene hentes fra. AS gir tabellen et kort navn (alias)." },
    alias: { def: "AS gir tabellen et alias. Når samme tabell står to ganger i FROM, må kopiene ha hvert sitt alias." },
    where: { def: "WHERE sjekker betingelsen for hver rad og beholder bare rader der den er TRUE. FALSE og NULL fjernes." },
    like: { def: "LIKE sammenligner tekst med et mønster. % er null eller flere tegn, _ er nøyaktig ett tegn. Store og små bokstaver er ulike tegn.",
      eks: "'Kari' LIKE '%i%' er TRUE, 'Ole' LIKE '%i%' er FALSE." },
    natural: { def: "NATURAL JOIN kobler på alle kolonner som heter det samme i begge tabellene og krever likhet i alle. Hver felles kolonne vises én gang." },
    ulik: { def: "!= (også skrevet <>) betyr ulik. Er en av sidene NULL, blir svaret NULL, ikke TRUE, og WHERE fjerner raden.",
      eks: "'Bo' != 'Bo' er FALSE. NULL != 'Bo' er NULL." },
    lik: { def: "= er TRUE når verdiene er like. Med NULL på en av sidene blir svaret NULL, også for NULL = NULL." },
    limit: { def: "LIMIT n gir høyst n rader. Uten ORDER BY er det tilfeldig hvilke." },
    offset: { def: "OFFSET k hopper over de k første radene, og LIMIT tar fra resten. LIMIT og OFFSET kan stå i begge rekkefølger.",
      eks: "3 rader med OFFSET 3 gir ingen rader." },
    exists: { def: "EXISTS (delspørring) er TRUE når delspørringen gir minst én rad, ellers FALSE. Den blir aldri NULL." },
    notExists: { def: "NOT EXISTS (delspørring) er TRUE når delspørringen gir ingen rader. Brukes for «uten»: rader som ikke har noen partner.",
      eks: "ansatt 1 og 2, ett prosjekt med leder 1: bare ansatt 2 beholdes." },
    korrelert: { def: "En korrelert delspørring bruker en kolonne fra den ytre spørringen og regnes ut på nytt for hver ytre rad." },
    skalar: { def: "En skalar delspørring gir én verdi (én rad, én kolonne). Gir den ingen rader, blir verdien NULL. Gir den flere, feiler setningen." },
    kryss: { def: "To tabeller med komma i FROM gir kryssproduktet: alle par av rader. WHERE plukker så ut parene som hører sammen." },
    isNull: { def: "IS NULL er TRUE når verdien mangler, ellers FALSE. Den blir aldri NULL. = NULL virker ikke: det gir alltid NULL.",
      eks: "NULL IS NULL er TRUE, 3 IS NULL er FALSE." },
    isNotNull: { def: "IS NOT NULL er TRUE når verdien finnes, ellers FALSE. != NULL virker ikke: det gir NULL for alle rader, og WHERE fjerner dem alle.",
      eks: "3 IS NOT NULL er TRUE, NULL IS NOT NULL er FALSE." },
    likNull: { def: "Test på manglende verdi med IS NULL. = NULL og != NULL gir alltid NULL, uansett hva som står i kolonnen." },
    leftJoin: { def: "LEFT JOIN beholder alle rader fra venstre tabell. Finnes ingen partner der ON er TRUE, får høyre tabells kolonner NULL.",
      eks: "oppgave med ansvarlig NULL får a.navn = NULL i stedet for å forsvinne." },
    innerJoin: { def: "INNER JOIN (eller bare JOIN) gir bare radpar der ON-betingelsen er TRUE. Rader uten partner forsvinner." },
    currentDate: { def: "current_date er dagens dato når spørringen kjøres. Da stemmer svaret hvilken dag som helst." },
    groupBy: { def: "GROUP BY gir én rad per gruppe av like verdier. Utenfor aggregater kan SELECT bare ha kolonnene det grupperes på." },
    having: { def: "HAVING er en slags WHERE for grupper: den beholder grupper der betingelsen er TRUE. Aggregater som count(*) hører hjemme her, ikke i WHERE." },
    countStjerne: { def: "count(*) teller alle radene i gruppen, også rader med NULL. count(kol) teller bare rader der kol ikke er NULL." },
    countKol: { def: "count(kol) teller rader der kol ikke er NULL. count(*) teller alle rader.",
      eks: "ferdig = (2025-12-12, NULL) gir count(ferdig) = 1 og count(*) = 2." },
    maxMin: { def: "max og min gir største og minste verdi i gruppen og hopper over NULL. Dato minus dato gir antall dager." },
    inSub: { def: "x IN (delspørring) er TRUE når x er lik minst én verdi delspørringen gir. Med NOT IN gir en NULL i delspørringen ingen rader." },
    with: { def: "WITH navn AS (spørring) gir et mellomresultat et navn. Resten av setningen kan bruke det som en vanlig tabell." },
    unionAll: { def: "UNION ALL setter to svar etter hverandre og beholder like rader. Kolonnene må passe sammen i antall og type.",
      eks: "(1, 7) UNION ALL (1, 7) gir to rader, UNION gir én." },
    union: { def: "UNION fjerner like rader (mengde). UNION ALL beholder dem (multimengde).",
      eks: "(1, 7) UNION (1, 7) gir én rad, UNION ALL gir to." },
    sum: { def: "sum adderer verdiene i gruppen og hopper over NULL. Er det bare NULL, blir summen NULL, ikke 0." },
    konstant: { def: "Et tall i SELECT, som 7 AS timer, gir en kolonne med den samme verdien på hver rad." },
    float: { def: "::float gjør tallet om til desimaltall. Heltall delt på heltall gir heltall: 1 / 2 = 0, men 1::float / 2 = 0,5." },
    heltall: { def: "I PostgreSQL gir heltall delt på heltall et heltall. Desimalene kuttes bort, så 1 / 2 = 0." },
    orderBy: { def: "ORDER BY sorterer svaret. DESC er synkende (størst først), ASC (standard) stigende. Et SELECT-alias kan brukes her, men ikke i WHERE." },
    createView: { def: "CREATE VIEW navn AS spørring lagrer spørringen under et navn. Viewet regnes ut på nytt hver gang noen spør i det." },
    createTable: { def: "CREATE TABLE lager en ny, tom tabell med kolonner, typer og skranker." },
    notNull: { def: "NOT NULL er en skranke: kolonnen må alltid ha en verdi." },
    references: { def: "REFERENCES t(k) gjør kolonnen til fremmednøkkel: hver verdi som ikke er NULL, må finnes i t.k." },
    primaryKey: { def: "PRIMARY KEY er UNIQUE og NOT NULL. En tabell har én primærnøkkel. Med flere kolonner er det kombinasjonen som må være unik." },
    check: { def: "CHECK (betingelse) avviser bare rader der betingelsen er FALSE. NULL er ikke FALSE og slipper gjennom.",
      eks: "length('CSS') = 3, og 3 >= 3 er TRUE." },
    insert: { def: "INSERT INTO t (kolonner) VALUES (…), (…) legger inn én rad per parentes, i samme rekkefølge som kolonnelista." },
    begin: { def: "BEGIN starter en transaksjon. Alt fram til COMMIT lagres samlet, eller ingenting hvis noe feiler." },
    commit: { def: "COMMIT avslutter transaksjonen og lagrer alt i den samtidig. Har noe feilet, blir det ROLLBACK i stedet." },
    update: { def: "UPDATE t SET kol = verdi WHERE … endrer rader som finnes fra før. Uten WHERE endres alle radene." },
    kommentar: { def: "-- starter en kommentar. Resten av linja leses ikke av databasen." },
    lukk: { def: "En parentes lukker det som ble åpnet lenger opp. ; avslutter hele setningen." }
  };

  function tip(kontekst, def, eksempel) {
    var d = typeof def === "string" ? DEF[def] : def;
    if (typeof def === "string" && !d && window.console) console.warn("[sql-linjetips] ukjent definisjon", def);
    var s = kontekst || "";
    if (d && d.def) s += (s ? "\n" : "") + "Definisjon: " + d.def;
    var eks = eksempel === false ? null : (eksempel || (d && d.eks) || null);
    if (eks) s += "\nEksempel: " + eks;
    return s;
  }

  /* ---------- Normalisering og oppslag ---------- */
  function norm(s) { return String(s || "").replace(/ /g, " ").replace(/\s+/g, " ").trim(); }
  function utenKommentar(s) {
    // -- utenfor en tekststreng
    var i = 0, inStr = false;
    for (; i < s.length - 1; i++) {
      var c = s[i];
      if (c === "'") inStr = !inStr;
      else if (!inStr && c === "-" && s[i + 1] === "-") return norm(s.slice(0, i));
    }
    return s;
  }
  function utenSlutt(s) { return s.replace(/\s*[;,]\s*$/, ""); }
  function varianter(t) {
    var a = [t], k = utenKommentar(t);
    if (k && k !== t) a.push(k);
    var s = utenSlutt(t); if (s !== t) a.push(s);
    var ks = utenSlutt(k); if (ks && a.indexOf(ks) < 0) a.push(ks);
    return a;
  }
  function generell(t) {
    if (/^--/.test(t)) return { tekst: tip("Kommentar til den som leser svaret. Bruk slike linjer på eksamen til å forklare valg og antakelser.", "kommentar"), kilde: "generell" };
    return null;
  }

  function kandidater(blokk, tekst, grupper) {
    var p = blokk.closest ? blokk.closest("[data-panel]") : null, pid = p ? p.getAttribute("data-panel") : "";
    return grupper.filter(function (g) {
      if (g.panel && (Array.isArray(g.panel) ? g.panel.indexOf(pid) < 0 : g.panel !== pid)) return false;   // utenfor et panel: bare grupper uten panel
      if (g.sted && !blokk.closest(g.sted)) return false;
      if (g.ikkeSted && blokk.closest(g.ikkeSted)) return false;
      if (g.kjenne && !g.kjenne.test(tekst)) return false;
      return true;
    });
  }
  // Nøklene slås opp både som de er skrevet og uten sluttkommentar og ; eller komma (skrevet form vinner).
  function indeks(g) {
    if (g._idx) return g._idx;
    var L = g.linjer || {}, idx = {}, k;
    for (k in L) if (Object.prototype.hasOwnProperty.call(L, k)) idx[k] = L[k];
    for (k in L) if (Object.prototype.hasOwnProperty.call(L, k)) {
      varianter(k).forEach(function (v) { if (!Object.prototype.hasOwnProperty.call(idx, v)) idx[v] = L[k]; });
    }
    return (g._idx = idx);
  }
  function slaOpp(linje, inne, kand) {
    var v = varianter(linje);
    for (var i = 0; i < kand.length; i++) {
      var L = indeks(kand[i]);
      for (var j = 0; j < v.length; j++) {
        var k = v[j];
        if (inne && Object.prototype.hasOwnProperty.call(L, k + "@inne")) return { tekst: L[k + "@inne"], kilde: kand[i].id };
        if (Object.prototype.hasOwnProperty.call(L, k)) return { tekst: L[k], kilde: kand[i].id };
      }
    }
    return generell(linje);
  }

  /* ---------- Linjene i en blokk ---------- */
  // .pseudo.sql: radene finnes alt. <pre>/<code>: del barnenodene i linjer og pakk hver linje i et span.
  function linjerPseudo(box) {
    return Array.prototype.map.call(box.querySelectorAll(".pc-line"), function (row) {
      var t = row.querySelector(".pc-txt"), ind = row.querySelector(".pc-ind");
      return { el: row, tekst: norm(t ? t.textContent : ""), inne: !!(ind && ind.textContent.length) };
    });
  }
  function pakkInn(blokk) {
    var kids = Array.prototype.slice.call(blokk.childNodes), i;
    for (i = 0; i < kids.length; i++) {   // linjeskift inne i et element: ikke trygt å dele, la blokka være
      if (kids[i].nodeType === 1 && kids[i].textContent.indexOf("\n") >= 0) return null;
    }
    var linjer = [[]];
    kids.forEach(function (n) {
      if (n.nodeType !== 3 || n.nodeValue.indexOf("\n") < 0) { linjer[linjer.length - 1].push(n); return; }
      var deler = n.nodeValue.split("\n");
      deler.forEach(function (d, j) {
        if (j > 0) linjer.push([]);
        if (d) linjer[linjer.length - 1].push(document.createTextNode(d));
      });
    });
    var frag = document.createDocumentFragment(), ut = [];
    linjer.forEach(function (ns, j) {
      if (j > 0) frag.appendChild(document.createTextNode("\n"));
      // innrykk utenfor spennet
      if (ns.length && ns[0].nodeType === 3) {
        var m = ns[0].nodeValue.match(/^\s+/);
        if (m) {
          frag.appendChild(document.createTextNode(m[0]));
          var rest = ns[0].nodeValue.slice(m[0].length);
          if (rest) ns[0] = document.createTextNode(rest); else ns.shift();
        }
      }
      var tekst = norm(ns.map(function (n) { return n.textContent; }).join(""));
      if (!tekst) { ns.forEach(function (n) { frag.appendChild(n); }); return; }
      var sp = document.createElement("span");
      sp.className = "sql-linje";
      ns.forEach(function (n) { sp.appendChild(n); });
      frag.appendChild(sp);
      ut.push({ el: sp, tekst: tekst });
    });
    while (blokk.firstChild) blokk.removeChild(blokk.firstChild);
    blokk.appendChild(frag);
    return ut;
  }

  var VELGER = ".pseudo.sql, pre, code.spl-sql";
  var IKKE = ".sqlo-pre, .spl-pre, .et-skjema, .sql-ingen-tips";

  function blokkTekst(b) {
    if (b.classList.contains("pseudo")) return linjerPseudo(b).map(function (l) { return l.tekst; }).join("\n");
    return b.textContent;
  }

  function tipsBlokk(b, grupper) {
    if (b.matches(IKKE) || (b.tagName !== "DIV" && b.closest(".pseudo"))) return;
    var sig = blokkTekst(b), pseudo = b.classList.contains("pseudo");
    if (b._sqlTipsSig === sig) return;
    // Klausulkortene i SQL-kjeden viser bare en bit av spørringen: kjenn den igjen på alle kortene sammen.
    var liste = !pseudo && b.tagName === "CODE" && b.closest(".spl-list");
    var hel = liste ? Array.prototype.map.call(liste.querySelectorAll("code.spl-sql"), function (c) { return c.textContent; }).join("\n") : sig;
    var kand = kandidater(b, hel.split("\n").map(norm).join("\n"), grupper);
    if (!kand.length && !/(^|\n)\s*--/.test(sig)) { b._sqlTipsSig = sig; return; }
    // Finn tipsene først. Pakk bare inn <pre>/<code> når minst én linje har et spesifikt tips (ikke resultattabeller o.l.).
    var rå = pseudo ? linjerPseudo(b) : String(b.textContent).split("\n").map(function (t) { return { tekst: norm(t), inne: /^\s/.test(t) }; }).filter(function (l) { return l.tekst; });
    var funn = rå.map(function (l) { return l.tekst ? slaOpp(l.tekst, l.inne, kand) : null; });
    var spesifikke = funn.filter(function (f) { return f && f.kilde !== "generell"; }).length;
    b._sqlTipsSig = sig;
    if (!spesifikke) return;
    var linjer = pseudo ? rå : pakkInn(b);
    if (!linjer) return;
    if (!pseudo) b._sqlTipsSig = blokkTekst(b);
    var i = 0, iKnapp = !!b.closest("button");
    linjer.forEach(function (l) {
      if (!l.tekst) return;
      var f = funn[pseudo ? linjer.indexOf(l) : i++];
      l.el.classList.add("sql-linje");
      if (!f) { l.el.setAttribute("data-sqltip-mangler", ""); return; }
      l.el.setAttribute("data-tip", f.tekst);
      l.el.setAttribute("data-tip-linjer", "");
      l.el.setAttribute("data-sqltip-kilde", f.kilde);
      if (iKnapp && !l.el.hasAttribute("tabindex")) l.el.setAttribute("tabindex", "-1");   // ikke egne tabstopp inni en knapp
    });
    b.classList.add("har-sqltips");
    if (IN.tips) IN.tips(b);
  }

  function bruk(root, grupper) {
    root = root || document;
    Array.prototype.forEach.call(root.querySelectorAll(VELGER), function (b) {
      try { tipsBlokk(b, grupper || []); } catch (e) { if (window.console) console.error("[sql-linjetips]", e); }
    });
  }

  // Vakta ser bare på det som er nytt eller endret: blokker i lagt-til-noder og blokka en endring skjer inni.
  // Hele root skannes ikke på nytt (stegspillere tegner om ved hvert steg). Egne endringer (pakkInn) kastes
  // med takeRecords, og blokker med uendret tekst hoppes over (_sqlTipsSig).
  function start(root, grupper) {
    root = root || document.body;
    grupper = grupper || [];
    bruk(root, grupper);
    if (!window.MutationObserver || root._sqlTipsObs) return;
    var obs = new MutationObserver(function (recs) {
      var blokker = [];
      function legg(b) { if (b && blokker.indexOf(b) < 0) blokker.push(b); }
      for (var i = 0; i < recs.length; i++) {
        var r = recs[i], t = r.target && r.target.nodeType === 1 ? r.target : null;
        if (t && t.closest) legg(t.closest(VELGER));
        for (var j = 0; j < r.addedNodes.length; j++) {
          var n = r.addedNodes[j];
          if (n.nodeType !== 1) continue;
          if (n.matches(VELGER)) legg(n);
          if (n.firstElementChild) Array.prototype.forEach.call(n.querySelectorAll(VELGER), legg);
        }
      }
      blokker.forEach(function (b) {
        if (!b.isConnected) return;
        try { tipsBlokk(b, grupper); } catch (e) { if (window.console) console.error("[sql-linjetips]", e); }
      });
      obs.takeRecords();   // våre egne endringer (span rundt linjene) skal ikke gi en ny runde
    });
    obs.observe(root, { childList: true, subtree: true });
    root._sqlTipsObs = obs;
  }

  IN.sqlLinjeTips = { DEF: DEF, tip: tip, bruk: bruk, start: start, norm: norm };
})();
