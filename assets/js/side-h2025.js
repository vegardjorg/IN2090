/* ============================================================
   IN2090 · eksamen-h2025.html: én fane per oppgave i H2025.
   Oppgavetekst, skjema og sensorveiledning hentes fra eksamensbanken
   (IN_EXAM_BANK.H2025 og IN.PERFEKT), så de ligger ett sted.
   Nytt innhold per oppgave ligger i IN.H25.oppg["1-1"] … (data-h2025-*.js):
     kort       html: hva oppgaven spør om, med enkle ord
     kunnskap   [{tittel, merke?, eli5?, normal, teknisk?, lenke?:{href, tekst}}]  all grunnkunnskap
     oppskrift  [html]  fremgangsmåten i rekkefølge
     demoer     [demo]  «Se det skje»
     provSelv   [demo]  interaktive øvinger
     losning    [{tittel, html}]  bedre løsning steg for steg
     lf         html: hva løsningsforslaget hopper over eller sier uklart
     feil       [html]  vanlige feil (fra sensorveiledningen og egne)
     relatert   [{href, tekst}]
     sjekk      [html]  ekstra sjekkpunkter i «Skriv svaret ditt» (i tillegg til poengpunktene i IN.PERFEKT)
     dittSvar   false = ingen skrivefelt (settes automatisk av når oppgaven har del1)
   demo = {type, tittel?, tekst?, …}:
     fig {id} · html {html} · er {fig, opts?}
     erSteg {steg:[{tag?, tekst, fig, tekstRef?}], oppgavetekst?, fullskjerm?}  ER-figuren bygget steg for steg
       Over scenen står en tekstfølger (IN.tekstFolger, tekstfolger.js) med hele oppgaveteksten fra banken.
       oppgavetekst  html som erstatter bankteksten, eller false = ingen tekstfølger
       tekstRef      {setninger:[eksakte utdrag av oppgaveteksten], nokkel:[ord som styrer valget]}: grønn setning,
                     gule nøkkelord, og stripa ruller dit. Uten tekstRef er ingenting uthevet i steget.
       fullskjerm    false slår av knappen «⛶ Fullskjerm» (på som standard)
     sql {sql, data?:"eksempel"|"felle", trace?:true}  kjøres i sql-motor på H2025-dataene
     sqlSteps {sql, tabeller?, steg:[{line?, tekst, tabell}]}  forhåndsberegnet (UPDATE, INSERT, VIEW)
     fd {demo:"tillukning"|"kn"|"nf"|"bcnf"|"instans"|"tapsfri", preset}
     ra {uttrykk, db?, edit?, presets?}  stegvis RA (uttrykkstre + mellomtabeller), IN.raSide.player
     raMini {uttrykk, db?, inn?} · raOvelse {oppgaver:[{…som data-ra.js ovinger}], db?}
       db: {Navn: {kolonner, pk, rader}}; standard er IN.dataRa.db (har Kunde og Båt fra H2025 1.3)
     sqlTask {spec} · bucket|match|sort {spec}
     regn {spec}      «Regn ut først», IN.ovelse.regn (ovelse.js): spec = {id, sporsmal, svar?:"tall"|"mengde"|"tekst",
                      fasit, vanligeFeil?:[{verdi, hint}], hint?, forklaring?, enhet?}. Skriv svaret, typiske gale svar gir målrettet hint.
     finnFeil {spec}  «Finn feilen», IN.ovelse.finnFeil: spec = {id, sporsmal?, tittel?, linjer:[ren tekst], feil:[indeks],
                      hint?:{indeks: html}, forklaring, linjeForklaring?}. [[ord]] i en linje gjør bare de ordene trykkbare.
   Bygges først når fanen vises (in:shown), fordi ER-figurer måler bredden.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  var H = (IN.H25 = IN.H25 || {});
  H.oppg = H.oppg || {};
  var el, qs, qsa;

  var REKKE = ["1-1", "1-2", "1-3", "2-1", "2-2", "2-3", "2-4", "2-5", "2-6", "2-7", "3-1", "3-2", "3-3", "3-4"];
  var IDAG = "2025-12-13";

  function feil(navn, e) { if (window.console) console.error("[h2025] " + navn, e); }
  function trygt(navn, fn) { try { return fn(); } catch (e) { feil(navn, e); return null; } }
  function bank() { return (window.IN_EXAM_BANK || {}).H2025 || null; }
  function bankOppg(nr) {
    var b = bank(), key = "H2025-" + nr.replace("-", "."), o = null;
    if (b) (b.oppgaver || []).forEach(function (x) { if (x.key === key) o = x; });
    return o;
  }

  /* ---------- Databasene (motoren følger eksempeldataene: prosjekt har pid) ---------- */
  var DBS = null;
  function dbs() {
    if (DBS) return DBS;
    var b = bank();
    if (!b || !IN.sqlMotor) return null;
    DBS = trygt("lagDbs", function () {
      var d = H.data || {};
      if (IN.sqlTask && IN.sqlTask.lagDbs) {
        return IN.sqlTask.lagDbs({ skjema: b.skjema, idag: d.idag || IDAG, datasett: { eksempel: d.eksempel || null, felle: d.felle || null } }, 11);
      }
      return { eksempel: IN.sqlMotor.lagDb(b.skjema, d.eksempel || null, d.idag || IDAG) };
    });
    return DBS;
  }

  /* ---------- Oppgaveteksten fra banken ---------- */
  function oppgaveNode(nr, o) {
    var b = bank(), wrap = el("div", { class: "bank-oppg" });
    if (/^sql|relasjonsalgebra/.test(o.block || "") && b && b.skjema && IN.schema) {
      trygt("skjema", function () { IN.schema(wrap, b.skjema, { open: false, year: "H2025" }); });
    }
    if (o.oppgave) { var t = el("div"); t.innerHTML = o.oppgave; wrap.appendChild(t); }
    if (o.avvik) wrap.appendChild(el("p", { class: "callout warn small", html: "<b>Avvik i oppgavesettet:</b> " + o.avvik }));
    if (o.del1 && IN.del1) {
      var d = el("div", { class: "bank-del1" });
      wrap.appendChild(d);
      trygt("del1", function () { IN.del1(d, o.del1, { id: "h25-del1-" + nr, kilde: "Kilde: sensorveiledning IN2090 H2025, oppgave " + nr.replace("-", ".") }); });
    }
    return wrap;
  }

  /* ---------- Demoer ---------- */
  function vert(host, d) {
    var box = el("div", { class: "h25-demo card" });
    if (d.tittel) box.appendChild(el("h4", { class: "h25-demo-t", html: d.tittel }));
    if (d.tekst) box.appendChild(el("div", { class: "h25-demo-tekst", html: d.tekst }));
    var inn = el("div", { class: "h25-demo-inn" });
    box.appendChild(inn);
    host.appendChild(box);
    return inn;
  }
  var TYPER = {
    fig: function (h, d) { h.appendChild(el("div", { "data-fig": d.id })); },
    html: function (h, d) { var x = el("div"); x.innerHTML = d.html; h.appendChild(x); },
    er: function (h, d) {
      var o = d.opts || { fit: true, fitMin: 0.6 };
      IN.vizEr(h, d.fig, o);
    },
    erSteg: function (h, d, ktx) {
      var o = ktx && ktx.o, tf = null;
      var otekst = d.oppgavetekst === false ? null : (d.oppgavetekst || (o && o.oppgave) || null);
      if (otekst && IN.tekstFolger) tf = trygt("tekstFolger", function () {
        return IN.tekstFolger(null, { tekst: otekst, linjer: 5, linjerSmal: 4,
          tittel: "Oppgaveteksten" + (o ? " (" + o.oppgave_nr.replace("Oppgave ", "H2025 ") + ")" : ""),
          kilde: "Kilde: oppgaveteksten, UiO IN2090 H2025" + (o ? ", " + o.oppgave_nr.toLowerCase() : "") + "." });
      });
      IN.stepPlayer(h, {
        initial: [1], customInput: false,
        ekstraTopp: tf ? tf.el : null,
        fullskjerm: d.fullskjerm !== false,
        generate: function () { return d.steg.map(function (s, i) { return { tag: s.tag || ("Steg " + (i + 1)), text: s.tekst, fig: s.fig, ref: s.tekstRef || null, i: i }; }); },
        render: function (s, ctx) {
          if (tf && !ctx.maaler) tf.vis(s.ref);   // stripa står utenfor scenen og påvirker ikke målingen
          var st = ctx.stage; IN.clear(st);
          /* Teksten står i spillerens bildetekst. Hvert steg tegnes i sin egen størrelse (ramme fra
             siste steg gjorde de første stegene bittesmå), så figuren vokser etter hvert. */
          st.appendChild(el("p", { class: "small muted", text: s.i > 0 ? "Farget = nytt i dette steget." : "Første steg." }));
          var f = el("div", { class: "h25-er sp-fyll" }); st.appendChild(f);
          var svg = IN.vizEr(f, s.fig, { fit: true, fitMin: 0.55 });
          if (IN.vizEr.markNy && s.i > 0) trygt("markNy", function () {
            var forrige = IN.vizEr.markNy(IN.vizEr(null, d.steg[s.i - 1].fig), null);
            IN.vizEr.markNy(svg && svg.nodeType ? svg : f.querySelector("svg"), forrige);
          });
        }
      });
    },
    sql: function (h, d) {
      var D = dbs(); if (!D) { h.appendChild(el("p", { class: "muted small", text: "SQL-motoren er ikke lastet." })); return; }
      var db = D[d.data || "eksempel"] || D.eksempel;
      if (d.trace !== false && IN.sqlPipeline && IN.sqlMotor.trace) {
        var tr = IN.sqlMotor.trace(d.sql, db, { idag: (H.data || {}).idag || IDAG });
        if (tr && !tr.feil && tr.steg && tr.steg.length) { IN.sqlPipeline(h, tr, { sql: d.sql }); return; }
      }
      if (IN.sql && IN.sql.render) IN.sql.render(h, d.sql); else h.appendChild(el("pre", { text: d.sql }));
      var r = IN.sqlMotor.run(d.sql, db, { idag: (H.data || {}).idag || IDAG });
      if (r.feil) { h.appendChild(el("p", { class: "callout warn small", text: "Feil: " + r.feil })); return; }
      IN.vizTable(h, { navn: d.resultatNavn || "Resultat", kolonner: r.kolonner, rader: r.rader, caption: r.rader.length + " rader" });
    },
    sqlSteps: function (h, d) { IN.sqlSteps(h, { sql: d.sql, tabeller: d.tabeller, steg: d.steg, visInndata: d.visInndata }); },
    fd: function (h, d) {
      var sp = el("div"), pc = el("div", { class: "h25-pc" });
      h.appendChild(sp); if (d.pseudo !== false) h.appendChild(pc);
      var fn = IN.fdDemo && IN.fdDemo[d.demo];
      if (!fn) { h.appendChild(el("p", { class: "muted small", text: "FD-demoen mangler." })); return; }
      if (d.demo === "instans" || d.demo === "tapsfri" || d.demo === "fyll") fn(sp, { preset: d.preset, bare: d.bare !== false });
      else fn(sp, d.pseudo === false ? null : pc, { preset: d.preset, bare: d.bare !== false });
    },
    ra: function (h, d) {
      if (!IN.raSide) { h.appendChild(el("p", { class: "muted small", text: "RA-motoren er ikke lastet." })); return; }
      IN.raSide.player(h, { db: d.db || (IN.dataRa && IN.dataRa.db), initial: d.uttrykk, edit: d.edit !== false, presets: d.presets || null });
    },
    raMini: function (h, d) { IN.raSide.mini(h, d.uttrykk, { db: d.db || (IN.dataRa && IN.dataRa.db), inn: d.inn }); },
    raOvelse: function (h, d) { IN.raSide.ovelse(h, d.oppgaver, { db: d.db || (IN.dataRa && IN.dataRa.db) }); },
    sqlTask: function (h, d) {
      var D = dbs(); if (!D) return;
      IN.sqlTask(h, d.spec, { dbs: D });
    },
    bucket: function (h, d) { IN.bucketTask(h, d.spec, d.opts); },
    match: function (h, d) { IN.matchTask(h, d.spec, d.opts); },
    sort: function (h, d) { IN.sortTask(h, d.spec, d.opts); },
    regn: function (h, d) {
      if (!IN.ovelse) { h.appendChild(el("p", { class: "muted small", text: "Øvingen er ikke lastet." })); return; }
      IN.ovelse.regn(h, d.spec);
    },
    finnFeil: function (h, d) {
      if (!IN.ovelse) { h.appendChild(el("p", { class: "muted small", text: "Øvingen er ikke lastet." })); return; }
      IN.ovelse.finnFeil(h, d.spec);
    }
  };
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); }
  function demo(host, d, ktx) {
    var f = TYPER[d.type];
    if (!f) { feil("ukjent demotype " + d.type, null); return; }
    var inn = vert(host, d);
    trygt("demo " + d.type + " " + (d.tittel || ""), function () { f(inn, d, ktx || {}); });
  }

  /* ---------- Skriv svaret selv, så sjekkliste fra fullpoengssvaret ----------
     Utkast lagres i in2090:h25:svar:<nr> (også ved pagehide), avkrysning i in2090:h25:sjekk:<nr>.
     Sjekkpunktene er poengpunktene i IN.PERFEKT pluss eventuelle x.sjekk (egne punkter). */
  function dittSvar(host, nr, o, x) {
    var pf = (IN.PERFEKT || {})[o.key] || {}, punkter = [];
    (pf.svar || []).forEach(function (sv) { (sv.poeng || []).forEach(function (p) { punkter.push((sv.del ? sv.del + " " : "") + p); }); });
    (x.sjekk || []).forEach(function (p) { punkter.push(p); });
    var kS = "in2090:h25:svar:" + nr, kC = "in2090:h25:sjekk:" + nr, st = IN.store;
    host.appendChild(el("p", { class: "small muted", text: "Skriv som på eksamen, uten å se på løsningen. Så krysser du av for hvert punkt sensor gir poeng for. Svaret lagres i nettleseren." }));
    var ta = el("textarea", { class: "h25-ta mono", rows: "8", spellcheck: "false", "aria-label": "Ditt svar på " + o.oppgave_nr });
    ta.value = (st && st.get(kS)) || "";
    var t = null;
    function lagre() { clearTimeout(t); t = null; if (st) st.set(kS, ta.value); }
    ta.addEventListener("input", function () { clearTimeout(t); t = setTimeout(lagre, 300); });
    window.addEventListener("pagehide", lagre);
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") lagre(); });
    host.appendChild(ta);
    if (!punkter.length) return;
    var liste = el("ul", { class: "h25-sjekk", hidden: true }), sum = el("p", { class: "small", hidden: true, "aria-live": "polite" });
    var lagret = {}; try { lagret = JSON.parse((st && st.get(kC)) || "{}") || {}; } catch (e) { lagret = {}; }
    function oppdater() {
      var n = 0; punkter.forEach(function (_, i) { if (lagret[i]) n++; });
      sum.textContent = n + " av " + punkter.length + " punkter er med i svaret ditt.";
    }
    punkter.forEach(function (p, i) {
      var id = "h25-sj-" + nr + "-" + i, cb = el("input", { type: "checkbox", id: id });
      cb.checked = !!lagret[i];
      cb.addEventListener("change", function () { lagret[i] = cb.checked; if (st) st.set(kC, JSON.stringify(lagret)); oppdater(); });
      liste.appendChild(el("li", null, [cb, el("label", { for: id, html: " " + p })]));
    });
    var knapp = el("button", { class: "btn sm", type: "button", text: "Sjekk svaret mot poengpunktene", onclick: function () {
      liste.hidden = !liste.hidden; sum.hidden = liste.hidden; knapp.textContent = liste.hidden ? "Sjekk svaret mot poengpunktene" : "Skjul sjekklisten";
    } });
    host.appendChild(el("div", { class: "h25-ditt-rad" }, [knapp]));
    host.appendChild(liste); host.appendChild(sum); oppdater();
  }

  /* ---------- Én fane ---------- */
  function seksjon(host, tittel, cls) {
    var s = el("section", { class: "h25-sek " + (cls || "") });
    s.appendChild(el("h3", { html: tittel }));
    host.appendChild(s);
    return s;
  }
  function byggPanel(nr, host) {
    var o = bankOppg(nr), x = H.oppg[nr] || {};
    if (!o) { host.appendChild(el("p", { class: "muted", text: "Fant ikke oppgaven i eksamensbanken." })); return; }

    var hode = el("div", { class: "h25-hode" }, [
      el("span", { class: "et-year", text: "H2025 · " + o.oppgave_nr }),
      el("span", { class: "h25-pts", text: o.points + " poeng" })
    ]);
    host.appendChild(hode);
    host.appendChild(el("h2", { class: "h25-tittel", text: o.title }));

    var sOpp = seksjon(host, "Oppgaven", "h25-oppgave");
    sOpp.appendChild(oppgaveNode(nr, o));

    if (x.kort) { var sK = seksjon(host, "Kort fortalt", "h25-kort"); sK.appendChild(el("div", { class: "callout", html: x.kort })); }

    if (x.kunnskap && x.kunnskap.length) {
      var sKu = seksjon(host, "Dette må du kunne", "h25-kunnskap");
      sKu.appendChild(el("p", { class: "small muted", text: "Alt du trenger for å løse oppgaven. Teksten følger nivået du har valgt øverst på siden." }));
      x.kunnskap.forEach(function (k, i) {
        var kort = el("div", { class: "h25-ku card" });
        var h4 = el("h4", null, [el("span", { text: (i + 1) + ". " + k.tittel + " " }), el("span", { class: "tag" + (k.merke === "kommer ofte" ? " tag-kjerne" : ""), text: k.merke || "eksamensbasert" })]);
        kort.appendChild(h4);
        var b = el("div"); kort.appendChild(b);
        IN.explain(b, { eli5: k.eli5 || k.normal, normal: k.normal, teknisk: k.teknisk || k.normal });
        if (k.lenke) kort.appendChild(el("p", { class: "small" }, [el("a", { href: k.lenke.href, text: k.lenke.tekst || "Les mer i teorien →" })]));
        sKu.appendChild(kort);
      });
    }

    if (x.oppskrift && x.oppskrift.length) {
      var sO = seksjon(host, "Oppskrift", "h25-oppskrift");
      var ol = el("ol", { class: "h25-steg" });
      x.oppskrift.forEach(function (t) { ol.appendChild(el("li", { html: t })); });
      sO.appendChild(ol);
    }

    if (x.demoer && x.demoer.length) {
      var sD = seksjon(host, "Se det skje", "h25-demoer");
      x.demoer.forEach(function (d) { demo(sD, d, { nr: nr, o: o }); });
    }

    if (!o.del1 && x.dittSvar !== false) trygt("dittSvar", function () { dittSvar(seksjon(host, "Skriv svaret ditt og rett deg selv", "h25-ditt"), nr, o, x); });

    if (x.losning && x.losning.length) {
      var sL = seksjon(host, "Løsningen steg for steg", "h25-losning");
      var det = el("details", { class: "h25-losdet" }, [el("summary", { html: "<b>Vis løsningen</b> (prøv selv først)" })]);
      x.losning.forEach(function (s, i) {
        var st = el("div", { class: "h25-ls" });
        st.appendChild(el("h4", { class: "h25-ls-t", html: "Steg " + (i + 1) + ": " + s.tittel }));
        var b = el("div"); b.innerHTML = s.html; st.appendChild(b);
        det.appendChild(st);
      });
      sL.appendChild(det);
    }

    if (x.provSelv && x.provSelv.length) {
      var sP = seksjon(host, "Prøv selv", "h25-prov");
      x.provSelv.forEach(function (d) { demo(sP, d, { nr: nr, o: o }); });
    }

    if (x.lf) { var sLf = seksjon(host, "Det løsningsforslaget ikke sier", "h25-lf"); sLf.appendChild(el("div", { class: "callout info", html: x.lf })); }

    if (x.feil && x.feil.length) {
      var sF = seksjon(host, "Vanlige feil", "h25-feil");
      var ul = el("ul", { class: "h25-feilliste" });
      x.feil.forEach(function (t) { ul.appendChild(el("li", { html: t })); });
      sF.appendChild(ul);
    }

    var sS = seksjon(host, "Fullpoengssvar og sensorveiledning", "h25-fasit");
    sS.appendChild(el("p", { class: "small muted", text: "Eksamenskortet med fullpoengssvar, poengfordeling og sensorveiledningen ordrett." }));
    trygt("examTask", function () {
      var data = {};
      for (var p in o) if (Object.prototype.hasOwnProperty.call(o, p)) data[p] = o[p];
      data.id = "o-H2025-" + nr.replace("-", "_");
      data.oppgave = oppgaveNode(nr, o);
      IN.examTask(sS, data, { variant: "flat" });
    });

    if (x.relatert && x.relatert.length) {
      var sR = seksjon(host, "Les mer", "h25-rel");
      var ul2 = el("ul");
      x.relatert.forEach(function (r) { ul2.appendChild(el("li", null, [el("a", { href: r.href, text: r.tekst })])); });
      sR.appendChild(ul2);
    }
    if (IN.tegnFigurer) trygt("figurer", function () { IN.tegnFigurer(host); });
  }

  /* ---------- Om-fanen ---------- */
  function byggOm(host) {
    var b = bank(); if (!b) return;
    var tab = el("table", { class: "cmp-table h25-oversikt" });
    tab.appendChild(el("thead", null, [el("tr", null, [el("th", { text: "Oppgave" }), el("th", { text: "Tema" }), el("th", { text: "Poeng" }), el("th", { text: "Minutter (ca.)" })])]));
    var tb = el("tbody"), sum = 0;
    REKKE.forEach(function (nr) {
      var o = bankOppg(nr); if (!o) return;
      sum += o.points;
      tb.appendChild(el("tr", null, [
        el("td", null, [el("a", { href: "#fane=o" + nr, text: o.oppgave_nr.replace("Oppgave ", "") })]),
        el("td", { text: o.title }),
        el("td", { text: String(o.points) }),
        el("td", { text: String(Math.round(o.points * 3.6)) })
      ]));
    });
    tb.appendChild(el("tr", { class: "sum" }, [el("td", { text: "Sum" }), el("td"), el("td", { text: String(sum) }), el("td", { text: "360" })]));
    tab.appendChild(tb);
    host.appendChild(el("div", { class: "table-wrap" }, [tab]));
    var sk = el("div", { class: "h25-skjema" });
    host.appendChild(el("h3", { text: "Databaseskjemaet (del 2)" }));
    host.appendChild(sk);
    trygt("skjema om", function () { IN.schema(sk, b.skjema, { open: true, pin: true, year: "H2025" }); });
  }

  /* ---------- Oppstart ---------- */
  function init() {
    el = IN.el; qs = IN.qs; qsa = IN.qsa;
    var om = qs("#h25-om-oversikt");
    if (om) trygt("om", function () { byggOm(om); });
    var bygget = {};
    function bygg(panel) {
      if (!panel) return;
      var id = panel.getAttribute("data-panel");
      if (!/^o\d-\d$/.test(id) || bygget[id]) return;
      bygget[id] = true;
      var host = qs(".h25-host", panel);
      if (!host) { host = el("div", { class: "h25-host" }); panel.insertBefore(host, panel.firstChild); }
      trygt("panel " + id, function () { byggPanel(id.slice(1), host); });
    }
    document.addEventListener("in:shown", function (e) { var p = e.target && e.target.closest ? e.target.closest("[data-panel]") : null; bygg(p); });
    setTimeout(function () { qsa("[data-panel]").forEach(function (p) { if (!p.hidden) bygg(p); }); }, 0);
    IN.H25.byggAlle = function () { qsa("[data-panel]").forEach(bygg); };
  }
  IN.H25.init = init;
  IN.H25.REKKE = REKKE;
})();
