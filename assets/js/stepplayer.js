/* ============================================================
   IN2090 guide · stepplayer.js  (kopiert fra IN2010-guiden 2026-11-25)
   Generisk steg-spiller: Forrige / Spill / Neste / Nullstill,
   piltaster, autospill, presets + egen input, steg-teller,
   nivåstyrt forklaringsboks, synkronisert pseudokode. Klassisk script.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  var el = IN.el, clear = IN.clear;

  /* opts:
     { generate(input)->steps, presets:{navn:input}, render(step,ctx),
       pseudo: handle, legend:[{cls,label}], speed, parseInput, inputLabel,
       inputAria (standard «Egen input»), customInput:false (skjul «Eget:»-feltet),
       countControl:{min,max,unit} (unit standard «elementer»),
       gjett: false (slår av «Gjett før neste» for denne spilleren),
       render får ctx = {stage, level, index, total, maaler (true mens høyden måles), fullskjerm},
       ekstraTopp: element (legges rett over scenen, f.eks. IN.tekstFolger(…).el; står med i fullskjerm),
       fullskjerm: true (knappen «⛶ Fullskjerm» i kontrollraden, se under) }
     Fullskjerm (2090, 08.12.2026): spilleren dekker hele vinduet som et fast lag (.sp-fs, over toppmenyen og
       fanelinja), og nettleserens fullskjerm (Fullscreen API på <html>, så tips som legges i <body> fortsatt vises)
       prøves i tillegg. Mangler API-et (iOS) eller nekter nettleseren, står laget alene. Esc og knappen avslutter.
       Scenen får høyden som er igjen (ingen målt minstehøyde), og render kalles på nytt ved inngang, utgang og ny
       størrelse, så figurer med fit tilpasser seg. Piltastene virker uten musepeker over demoen, og Tab blir i laget.
     «Gjett før neste» (fra IN2120 2026-12-07): et steg kan ha
       spor: { sporsmal (html | {eli5,normal,teknisk}), valg: [html], fasit: indeks | [indekser], forklaring? }
       spor: { sporsmal, tall: true, fasit: tall, toleranse?, forklaring? }
     Står studenten på steget FØR et steg med spor, vises spørsmålet under forklaringen, og «Neste», autospill
     og → er låst til studenten svarer eller trykker «Hopp over». Autospill stopper ved spørsmålet.
     Svar huskes per spiller (til ny input / Nullstill). Steg uten spor oppfører seg som før.
     Avkrysningen «Gjett før neste steg» vises bare når minst ett steg har spor. Den lagres i in2090:gjett
     ("1"/"0") og er på til studenten krysser den av. */
  IN.stepPlayer = function (host, opts) {
    if (typeof host === "string") host = IN.qs(host);
    opts = opts || {};
    var speed = opts.speed || 900;
    var parseInput = opts.parseInput || function (s) {
      return s.split(",").map(function (x) { return parseInt(x.trim(), 10); })
              .filter(function (x) { return !isNaN(x); }).slice(0, 10);
    };

    // Knappene over scenen (fra IN2120): de står stille uansett hvor høy scenen blir. navTopp: false gir gammel rekkefølge.
    var wrap = el("div", { class: "stepplayer" + (opts.navTopp === false ? "" : " sp-navtopp") });

    // «Gjett før neste steg» (vises bare når minst ett steg har spor)
    var GKEY = "in2090:gjett";
    var gjettOn = IN.store ? IN.store.get(GKEY, "1") !== "0" : true;
    var gTog = el("input", { type: "checkbox" });
    gTog.checked = gjettOn;
    var gRow = el("label", { class: "sp-gjett-tog small", hidden: true }, [gTog, el("span", { text: " Gjett før neste steg" })]);
    gTog.addEventListener("change", function () { gjettOn = gTog.checked; if (IN.store) IN.store.set(GKEY, gjettOn ? "1" : "0"); if (steps.length) renderStep(); });
    wrap.appendChild(gRow);

    // Presets + egen input
    var presetRow = null;
    if (opts.presets) {
      presetRow = el("div", { class: "sp-presets" });
      presetRow.appendChild(el("span", { class: "lbl", text: "Eksempler:" }));
      Object.keys(opts.presets).forEach(function (navn) {
        presetRow.appendChild(el("button", {
          class: "btn sm", type: "button", text: navn,
          onclick: function () { setInput(opts.presets[navn]); }
        }));
      });
      wrap.appendChild(presetRow);
      // Egen linje: egen input (felt + Bruk samlet) og antall − / +
      var toolRow = el("div", { class: "sp-presets sp-tools" });
      if (opts.customInput !== false) {
        var fld = el("input", { type: "text", placeholder: opts.inputLabel || "f.eks. 5,1,4,2,8", "aria-label": opts.inputAria || "Egen input" });
        var go = el("button", { class: "btn sm", type: "button", text: "Bruk",
          onclick: function () { var v = parseInput(fld.value); if (v.length) setInput(v); } });
        fld.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); go.click(); } });
        toolRow.appendChild(el("span", { class: "sp-custom" }, [el("span", { class: "lbl", text: "Eget:" }), fld, go]));
      }
      // Flere / færre elementer (med fornuftige grenser)
      if (opts.countControl) {
        var cmin = opts.countControl.min || 3, cmax = opts.countControl.max || 9, cunit = opts.countControl.unit || "elementer";
        var cval = el("span", { class: "cval", "aria-live": "polite" });
        var bMinus = el("button", { class: "btn sm", type: "button", title: "Færre " + cunit, "aria-label": "Færre " + cunit, text: "−",
          onclick: function () { if (input && input.length > cmin) { input = input.slice(0, -1); regen(); countUpdate(); } } });
        var bPlus = el("button", { class: "btn sm", type: "button", title: "Flere " + cunit, "aria-label": "Flere " + cunit, text: "+",
          onclick: function () { if (input && input.length < cmax) { input = input.concat([1 + Math.floor(Math.random() * 9)]); regen(); countUpdate(); } } });
        countUpdate = function () {
          var n = input ? input.length : 0;
          cval.textContent = n + " " + cunit;
          bMinus.disabled = n <= cmin; bPlus.disabled = n >= cmax;
        };
        toolRow.appendChild(el("span", { class: "sp-count" }, [
          el("span", { class: "lbl", text: "Antall:" }), bMinus, cval, bPlus
        ]));
      }
      if (toolRow.childNodes.length) wrap.appendChild(toolRow);
    }

    var stage = el("div", { class: "sp-stage", tabindex: "0", role: "group", "aria-label": "Visualisering" });
    // Rammen rundt scenen har en diskret bunnlinje: hurtigtaster til venstre, «Steg x av y» til høyre.
    var counter = el("span", { class: "sp-counter", "aria-live": "polite" });
    var hint = el("span", { class: "sp-hint",
      html: (window.matchMedia && matchMedia("(hover: none)").matches)
        ? "Trykk «Neste» og «Forrige» for å gå steg for steg."
        : "Hold musa over demoen: <span class=\"kbd\">←</span> <span class=\"kbd\">→</span> for steg · <span class=\"kbd\">mellomrom</span> spill/pause" });
    if (opts.ekstraTopp) wrap.appendChild(el("div", { class: "sp-ekstra" }, [opts.ekstraTopp]));
    wrap.appendChild(el("div", { class: "sp-frame" }, [stage, el("div", { class: "sp-foot" }, [hint, counter])]));
    // Mobil: aktiv kodelinje rett under scenen (vises bare under 620 px, se styles.css)
    var pcLine = el("div", { class: "sp-pcline", hidden: "", "aria-hidden": "true" });
    wrap.appendChild(pcLine);

    // Kontroller
    var bPrev = el("button", { class: "btn sm", type: "button", html: "← Forrige", onclick: function () { step(-1); } });
    // «Neste →» er hovedknappen. «▶ Spill av» er sekundær, og bare ikon på smal skjerm.
    var bNext = el("button", { class: "btn primary sm sp-next", type: "button", html: "Neste →", onclick: function () { step(1); } });
    var playIc = el("span", { class: "sp-play-ic", "aria-hidden": "true", text: "▶" });
    var playTx = el("span", { class: "sp-play-tx", text: " Spill av" });
    var bPlay = el("button", { class: "btn sm sp-play", type: "button", title: "Spill av", "aria-label": "Spill av", onclick: togglePlay }, [playIc, playTx]);
    function playLabel(on) {
      playIc.textContent = on ? "❚❚" : "▶";
      playTx.textContent = on ? " Pause" : " Spill av";
      bPlay.title = on ? "Pause" : "Spill av";
      bPlay.setAttribute("aria-label", on ? "Pause" : "Spill av");
    }
    var bReset = el("button", { class: "btn sm", type: "button", text: "↺ Nullstill", onclick: function () { svar = {}; goto(0); } });
    var scope = IN.levelScope({ initial: opts.initial_level || null });
    var bFs = null;
    if (opts.fullskjerm) {
      bFs = el("button", { class: "btn sm sp-fs-knapp", type: "button", onclick: function () { if (fsOn) fsExit(); else fsEnter(); } });
    }
    var controlsRow = el("div", { class: "sp-controls" }, [bPrev, bNext, bPlay, bReset, bFs, scope.el]);
    wrap.appendChild(controlsRow);
    var lockHint = el("p", { class: "sp-lashint small", hidden: true, text: "Gjett først (under forklaringen), eller trykk «Hopp over»." });
    wrap.appendChild(lockHint);

    /* Mobil: når demoen er i bildet, men knappene er rullet ut (f.eks. mens man leser pseudokoden under),
       vises en fast rad nederst med aktiv kodelinje og Forrige · Steg x av y · Neste – innen rekkevidde for tommelen. */
    var dock = null, dockLine = null, dockCount = null, dPrev = null, dNext = null;
    var MOB = window.matchMedia ? window.matchMedia("(max-width: 619.98px)") : null;
    // Settes opp etter at siden har lagt spilleren og pseudokoden inn i dokumentet
    if (MOB && "IntersectionObserver" in window) setTimeout(setupDock, 0);
    function setupDock() {
      if (!opts.pseudo || !document.body.contains(wrap)) return;
      var area = wrap;
      while (area.parentElement && area.parentElement !== document.body && !area.querySelector(".pseudo")) area = area.parentElement;
      if (!area.querySelector(".pseudo")) return;
      dPrev = el("button", { class: "btn sm", type: "button", text: "← Forrige", onclick: function () { step(-1); } });
      dNext = el("button", { class: "btn sm", type: "button", text: "Neste →", onclick: function () { step(1); } });
      dockCount = el("span", { class: "sp-dock-n", "aria-live": "polite" });
      dockLine = el("div", { class: "sp-dock-line", "aria-hidden": "true" });
      dock = el("div", { class: "sp-dock", hidden: "", role: "group", "aria-label": "Steg for steg" },
        [dockLine, el("div", { class: "sp-dock-row" }, [dPrev, dockCount, dNext])]);
      document.body.appendChild(dock);
      var ctrlIn = true, areaIn = false;
      var syncDock = function () {
        var show = MOB.matches && areaIn && !ctrlIn && wrap.offsetParent !== null;
        if (show) { if (IN._spDock && IN._spDock !== dock) IN._spDock.hidden = true; IN._spDock = dock; }
        dock.hidden = !show;
        document.body.classList.toggle("has-sp-dock", !!(IN._spDock && !IN._spDock.hidden));
      };
      new IntersectionObserver(function (es) { ctrlIn = es[es.length - 1].isIntersecting; syncDock(); }).observe(controlsRow);
      new IntersectionObserver(function (es) { areaIn = es[es.length - 1].isIntersecting; syncDock(); }).observe(area);
      if (MOB.addEventListener) MOB.addEventListener("change", syncDock);
      paintDock();
    }
    function paintDock() {
      if (!dock) return;
      dockCount.textContent = counter.textContent;
      dockLine.innerHTML = (pcLine.hidden || pcLine.style.visibility === "hidden") ? "&nbsp;" : pcLine.innerHTML;
      dPrev.disabled = bPrev.disabled;
      dNext.disabled = bNext.disabled;
    }

    var explain = el("div", { class: "sp-explain" });
    wrap.appendChild(explain);

    var gBox = el("div", { class: "sp-gjett", role: "group", "aria-label": "Gjett før neste steg", hidden: true });
    wrap.appendChild(gBox);

    if (opts.legend) {
      var lg = el("div", { class: "legend" });
      opts.legend.forEach(function (it) {
        var word = legendWord(it), lab = String(it.label || "");
        var txt = el("span");
        var vm = word && /^([^\s:]{1,6}): (.+)$/.exec(lab);   // «k: minste så langt» → «Kandidat (k): minste så langt»
        if (vm) {
          txt.appendChild(el("span", { class: "lw", text: word + " (" + vm[1] + "): " }));
          txt.appendChild(document.createTextNode(vm[2]));
        } else if (word) {
          txt.appendChild(el("span", { class: "lw", text: word + ": " }));
          txt.appendChild(document.createTextNode(lowerFirst(dropWord(lab, word))));
        } else txt.textContent = fixedFirst(it, lab);
        lg.appendChild(el("span", { class: "item" }, [
          it.cls === "tried" ? el("span", { class: "sw sw-tried" })
                             : el("span", { class: "sw", style: "background:" + (it.color || cssVar(it.cls)) }),
          txt
        ]));
      });
      wrap.appendChild(lg);
    }

    clear(host); host.appendChild(wrap);

    /* Faste ord i fargeforklaringen (samme ord for samme farge, se ordboken i ui-revisjon-farger.md 3.2):
       Nå (compare) · Ferdig (sorted) · Funnet (target, bare når det er et funn) · Ny (min) · Bytt / Feil (swap).
       Ordet settes bare der det stemmer; ellers står forklaringen som før. it.word overstyrer (false = ingen). */
    function legendWord(it) {
      if (it.word === false) return null;
      if (typeof it.word === "string") return it.word;
      var l = String(it.label || ""), w = null;
      if (it.color) return null;
      if (it.cls === "compare") w = "Nå";
      else if (it.cls === "sorted") w = /i bruk|kanten finnes|kan nås/i.test(l) ? null : "Ferdig";
      else if (it.cls === "target") w = /svar/i.test(l) ? null : /funnet|duplikat|etterfølger/i.test(l) ? "Funnet" : null;
      else if (it.cls === "min") w = /^(ny|satt inn|skrevet|legges inn)/i.test(l) ? "Ny" : /så langt/i.test(l) ? "Kandidat" : null;
      else if (it.cls === "swap") w = /bytt/i.test(l) ? "Bytt" : /frigjort|fjern|roter|merke|tømt/i.test(l) ? null : "Feil";
      if (!w) return null;
      // Står ordet allerede først, trengs det ikke to ganger.
      if (l.toLowerCase().indexOf(w.toLowerCase()) === 0) return null;
      return w;
    }
    // Begynner forklaringen allerede med det faste ordet («byttet», «ferdig på plass»), får den stor forbokstav.
    function fixedFirst(it, lab) {
      var w = { compare: "nå", sorted: "ferdig", target: "funnet", min: "ny", swap: "bytt" }[it.cls];
      return w && !it.color && lab.toLowerCase().indexOf(w) === 0 ? lab.charAt(0).toUpperCase() + lab.slice(1) : lab;
    }
    // Ordet står nå først, så det tas bort lenger ut: «Besøkt / ferdig» → «besøkt», «sammenlignes nå» → «sammenlignes».
    function dropWord(lab, w) {
      var out = lab.replace(new RegExp("\\s*/\\s*" + w + "(?![a-zæøå])", "i"), "")
                   .replace(new RegExp("\\s+" + w + "(?![a-zæøå])(?=\\s*(\\(|$))", "i"), "");
      return out || lab;
    }
    function lowerFirst(s) {
      // «Gjeldende node» → «gjeldende node», men ikke «LCA», «A1[i]» eller «Free(D)».
      return /^[A-ZÆØÅ]([a-zæøå]|\s[a-zæøå])/.test(s) && !/^[A-ZÆØÅ][a-zæøå]*\(/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s;
    }

    /* Hendelsen i steget (F4): s.kind, ellers utledet fra søylemerkene eller stikkordet.
       Gir en prikk foran stikkordet og en strek på aktiv kodelinje i samme farge. Uten treff: ingen. */
    var KIND_RX = [
      ["swap", /^(bytt(et)?( array)?$|bytte trengs|pivot plassert|høyrerotasjon|venstrerotasjon|ubalanse|ikke funnet|diamant|sykel!|feil\b|for skjev)/i],
      ["target", /^(funnet|treff|par!|lca =|fant s)/i],
      ["min", /^(ny node|satt inn|ny minste|nytt minste|mindre funnet|antatt minste|minste = |bedre vei)/i],
      ["sorted", /^(ferdig|på plass|allerede på plass|står riktig|i orden|løkka ferdig|runde ferdig|rehash ferdig|sortert|delsortert)/i],
      ["compare", /^(sammenlign|sjekk\b|midten)/i]
    ];
    function kindOf(s) {
      if (s.kind) return s.kind;
      var m = s.marks;
      if (m && m.swap != null && !(Array.isArray(m.swap) && !m.swap.length)) return "swap";
      var t = String(s.tag || "");
      for (var i = 0; i < KIND_RX.length; i++) if (KIND_RX[i][1].test(t)) return KIND_RX[i][0];
      return null;
    }
    var evRows = [];
    function markRows(kind) {
      evRows.forEach(function (r) { r.className = r.className.replace(/\s?ev-[a-z]+/g, ""); });
      evRows = (IN.pseudo && IN.pseudo._hl) ? IN.pseudo._hl.slice() : [];
      if (kind) evRows.forEach(function (r) { r.classList.add("ev-" + kind); });
      // Mobil (F11): aktiv kodelinje som én linje under scenen
      var r = evRows[0];
      if (r) {
        var ln = r.querySelector(".ln"), code = r.querySelector(".pc-txt") || r.querySelector(".code");
        pcLine.innerHTML = "";
        pcLine.appendChild(el("span", { class: "ln", text: "Linje " + (ln ? ln.textContent : "") + " ·" }));
        pcLine.appendChild(el("span", { class: "code", html: code ? code.innerHTML : "" }));
        pcLine.className = "sp-pcline" + (kind ? " ev-" + kind : "");
        pcLine.hidden = false;
        pcLine.style.visibility = "";
      } else if (pcKeep && measuring !== true) {
        // Ingen aktiv linje i dette steget: hold plassen (usynlig), se stabilize()
        pcLine.innerHTML = "";
        pcLine.appendChild(el("span", { class: "ln", text: " " }));
        pcLine.className = "sp-pcline";
        pcLine.hidden = false;
        pcLine.style.visibility = "hidden";
      } else { pcLine.hidden = true; pcLine.style.visibility = ""; }
    }

    function cssVar(cls) {
      var map = { compare: "--c-compare", min: "--c-min", swap: "--c-swap", sorted: "--c-sorted", target: "--c-target", "default": "--c-default" };
      return "var(" + (map[cls] || "--c-default") + ")";
    }

    var steps = [], idx = 0, timer = null, input = null;
    var svar = {};   // steg-indeks med spor -> { ok, skip, v }
    // (countUpdate er satt over når countControl finnes – ikke overskriv den)
    var countUpdate = countUpdate || function () {};

    function setInput(inp) { input = inp.slice(); regen(); countUpdate(); }
    function regen() {
      steps = opts.generate(input) || [];
      svar = {};
      gRow.hidden = !gjettAktiv(true);
      goto(0);
      stabilize();
    }

    /* ---------- Gjett før neste (fra IN2120) ---------- */
    function harSpor() { return steps.some(function (s) { return s && s.spor; }); }
    function gjettAktiv(ignorerBryter) {
      if (opts.gjett === false || !harSpor()) return false;
      return ignorerBryter ? true : gjettOn;
    }
    function nesteSpor() {
      var n = steps[idx + 1];
      return gjettAktiv() && n && n.spor ? n.spor : null;
    }
    function locked() { return !measuring && !!nesteSpor() && !svar[idx + 1]; }
    function fasitTekst(sp) {
      if (sp.tall) return String(sp.fasit).replace(".", ",");
      return [].concat(sp.fasit).map(function (i) { return (sp.valg || [])[i]; }).join(" og ");
    }
    function vurderSvar(sp, v) {
      if (sp.tall) {
        var x = parseFloat(String(v).replace(",", ".").replace(/\s+/g, ""));
        return !isNaN(x) && Math.abs(x - +sp.fasit) <= (+sp.toleranse || 0) + 1e-9;
      }
      var f = [].concat(sp.fasit).slice().sort().join(","), g = [].concat(v).slice().sort().join(",");
      return f === g;
    }
    function svarPaa(v, skip) {
      var sp = nesteSpor(); if (!sp || svar[idx + 1]) return;
      svar[idx + 1] = skip ? { skip: true } : { ok: vurderSvar(sp, v), v: v };
      paintGjett(true);
      gBox.classList.remove("is-locked");
      lockHint.hidden = true;
      bNext.disabled = idx >= steps.length - 1;
      bPlay.disabled = false;
      paintDock();
      if (!bNext.disabled) bNext.focus({ preventScroll: true });
    }
    function paintGjett(annonser) {
      clear(gBox);
      var sp = gjettAktiv() && steps[idx + 1] && steps[idx + 1].spor;
      gBox.classList.remove("is-right", "is-wrong");
      if (!sp) { gBox.hidden = true; return; }
      gBox.hidden = false;
      var a = svar[idx + 1], multi = Array.isArray(sp.fasit);
      gBox.appendChild(el("span", { class: "tagline", text: "Gjett før neste steg" }));
      gBox.appendChild(el("div", { class: "sp-gjett-q", html: IN.level.pick(sp.sporsmal, scope.get()) || "" }));
      var fb = el("div", { class: "sp-gjett-fb", "aria-live": "polite" });
      var ctl = el("div", { class: "sp-gjett-valg" });
      if (sp.tall) {
        var fld = el("input", { type: "text", inputmode: "numeric", class: "sp-gjett-tall", "aria-label": "Ditt svar (tall)", autocomplete: "off" });
        var ok = el("button", { class: "btn sm primary", type: "button", text: "Svar", onclick: function () { if (fld.value.trim()) svarPaa(fld.value); } });
        fld.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); ok.click(); } });
        if (a) { fld.value = a.v != null ? a.v : ""; fld.disabled = true; ok.disabled = true; }
        ctl.appendChild(fld); ctl.appendChild(ok);
      } else if (multi) {
        var boxes = [], fs = [].concat(sp.fasit);
        (sp.valg || []).forEach(function (t, i) {
          var c = el("input", { type: "checkbox", value: String(i) });
          if (a) { c.disabled = true; c.checked = a.v ? a.v.indexOf(i) >= 0 : false; }
          boxes.push(c);
          var st = a && !a.skip ? (fs.indexOf(i) >= 0 ? " is-right" : c.checked ? " is-wrong" : "") : "";
          ctl.appendChild(el("label", { class: "sp-gjett-opt" + st }, [c, el("span", { html: " " + t })]));
        });
        ctl.appendChild(el("button", { class: "btn sm primary", type: "button", text: "Svar", disabled: !!a,
          onclick: function () { var v = boxes.filter(function (b) { return b.checked; }).map(function (b) { return +b.value; }); if (v.length) svarPaa(v); } }));
      } else {
        (sp.valg || []).forEach(function (t, i) {
          var cls = "btn sm sp-gjett-btn";
          if (a && !a.skip) cls += i === +sp.fasit ? " is-right" : i === a.v ? " is-wrong" : "";
          ctl.appendChild(el("button", { class: cls, type: "button", html: t, disabled: !!a,
            "aria-pressed": a && a.v === i ? "true" : "false", onclick: function () { svarPaa(i); } }));
        });
      }
      gBox.appendChild(ctl);
      if (!a) {
        gBox.appendChild(el("div", { class: "sp-gjett-bar" }, [
          el("button", { class: "btn sm sp-gjett-hopp", type: "button", text: "Hopp over", onclick: function () { svarPaa(null, true); } }),
          el("span", { class: "small muted sp-gjett-las", text: multi ? "Kryss av alle som passer. «Neste» åpnes når du har svart eller hoppet over." : "«Neste» åpnes når du har svart eller hoppet over." })
        ]));
      } else {
        if (a.ok) gBox.classList.add("is-right"); else if (!a.skip) gBox.classList.add("is-wrong");
        var msg = a.skip ? "Hoppet over. Svaret er <b>" + fasitTekst(sp) + "</b>."
          : a.ok ? "<b>Riktig!</b>" : "<b>Ikke helt.</b> Svaret er <b>" + fasitTekst(sp) + "</b>.";
        var fx = sp.forklaring ? " " + IN.level.pick(sp.forklaring, scope.get()) : "";
        fb.innerHTML = msg + fx + (annonser ? " Trykk «Neste» for å se steget." : "");
      }
      gBox.appendChild(fb);
      if (IN.symbolTips) IN.symbolTips(gBox);
    }
    // Prøver man å gå videre mens spørsmålet står åpent: flytt fokus dit (og rull det fram)
    function visSporsmal() {
      lockHint.hidden = false;
      var first = gBox.querySelector("button:not([disabled]), input:not([disabled])");
      if (first) first.focus();
    }

    /* Fast høyde mens man stepper: scenen, forklaringen og kodelinja varierer fra steg til steg, og da
       hopper siden (særlig på mobil). Vi tegner alle stegene én gang, måler høyeste og setter min-height
       på spilleren (og på .et-demo-left rundt den i eksamenskort, der «✓ Samme sluttilstand» kommer til slutt).
       Måles på nytt ved ny input, nivåbytte og når bredden endres. Usynlig spiller (skjult fane) måles når den vises.
       Smal skjerm (< 620 px) med knappene over scenen: scenen, forklaringen og kortet følger steget, ellers blir det
       stort tomrom under korte steg og «Gjett før neste steg» havner langt nede. Knappene flytter seg ikke (de står
       over scenen); bare innholdet under gjør det. Kodelinja holdes fortsatt fast (samme høyde som dokken). */
    var measuring = false, measuredW = 0, measuredVW = 0, pcKeep = false, MAX_MEASURE = 400;
    var outer = host.parentNode && host.parentNode.classList && host.parentNode.classList.contains("et-demo-left") ? host.parentNode : null;
    function hOf(x) { return x.getBoundingClientRect().height; }
    function stabilize() {
      if (measuring || !steps.length) return;
      if (fsOn) {
        // Fullskjerm: scenen får høyden som er igjen (CSS), så ingen målt minstehøyde
        [stage, explain, pcLine].concat(outer ? [outer] : []).forEach(function (x) { x.style.minHeight = ""; });
        measuredW = wrap.offsetWidth; measuredVW = window.innerWidth;
        renderStep();
        return;
      }
      var w = wrap.offsetWidth;
      if (!w || wrap.offsetParent === null) { measuredW = 0; return; }   // ikke synlig ennå
      measuredW = w; measuredVW = window.innerWidth;
      var parts = [stage, explain];
      parts.concat(outer ? [outer, pcLine] : [pcLine]).forEach(function (x) { x.style.minHeight = ""; });
      pcKeep = false;
      if (steps.length > MAX_MEASURE) { renderStep(); return; }
      var keep = idx, mx = [0, 0], mo = 0, pcAny = false, pcMax = 0, i;
      var fritt = opts.navTopp !== false && !!(MOB && MOB.matches);   // smal skjerm: bare kodelinja holdes fast
      measuring = true;
      try {
        // 1: scenen og forklaringen hver for seg
        for (i = 0; i < steps.length; i++) {
          idx = i; renderStep();
          parts.forEach(function (x, j) { mx[j] = Math.max(mx[j], hOf(x)); });
          if (!pcLine.hidden && pcLine.offsetHeight) { pcAny = true; pcMax = Math.max(pcMax, hOf(pcLine)); }
        }
        if (pcMax) pcLine.style.minHeight = Math.ceil(pcMax) + "px";
        // Kodelinja på mobil: står den i ett steg, står den (tom) i alle, så kontrollene ikke flytter seg
        pcKeep = pcAny;
        if (!fritt) parts.forEach(function (x, j) { if (mx[j]) x.style.minHeight = Math.ceil(mx[j]) + "px"; });
        // 2: hele demoen i kortet (med «✓ Samme sluttilstand …» i siste steg), nå med fast scene og forklaring
        if (outer && !fritt) {
          measuring = "outer";
          for (i = 0; i < steps.length; i++) { idx = i; renderStep(); mo = Math.max(mo, hOf(outer)); }
          if (mo) outer.style.minHeight = Math.ceil(mo) + "px";
        }
      } finally {
        idx = keep; measuring = false;
      }
      renderStep();
    }
    // Mål på nytt når spillerens bredde eller vindusbredden er endret (mediespørringer endrer oppsettet
    // også når spilleren selv får samme bredde), og når en skjult spiller blir synlig.
    function stale() {
      var w = wrap.offsetWidth;
      return w > 0 && (Math.abs(w - measuredW) > 1 || window.innerWidth !== measuredVW);
    }
    wrap._stabilize = function () { stabilize(); };
    if (window.ResizeObserver) new ResizeObserver(function () { if (stale()) stabilize(); }).observe(wrap);
    var rzT = 0;
    window.addEventListener("resize", function () {
      clearTimeout(rzT);
      rzT = setTimeout(function () { if (stale()) stabilize(); }, 150);
    });
    // Reserve når ResizeObserver ikke har meldt fra (f.eks. bakgrunnsfane): sjekk før hvert steg
    function freshen() { if (!measuring && steps.length && stale()) stabilize(); }
    function goto(i) {
      stopPlay();
      freshen();
      idx = Math.max(0, Math.min(steps.length - 1, i));
      renderStep();
    }
    function step(d) {
      stopPlay(); freshen();
      if (d > 0 && locked()) { visSporsmal(); return; }
      if (idx + d >= 0 && idx + d < steps.length) { idx += d; renderStep(); }
    }

    function renderStep() {
      var s = steps[idx] || {};
      opts.render(s, { stage: stage, level: scope.get(), index: idx, total: steps.length, maaler: !!measuring, fullskjerm: fsOn });
      if (IN.pseudo) IN.pseudo._hl = [];
      if (opts.pseudo && s.line != null) opts.pseudo.highlight(s.line);
      else if (opts.pseudo) opts.pseudo.clear();
      var kind = kindOf(s);
      markRows(kind);
      paintExplain(s, kind);
      counter.textContent = "Steg " + (idx + 1) + " av " + steps.length;
      // Flytt fokus før knappen blir deaktivert, så tastaturbrukere ikke havner øverst på siden
      var atStart = idx === 0, atEnd = idx >= steps.length - 1;
      if (!measuring && atEnd && document.activeElement === bNext) bPrev.focus();
      if (!measuring && atStart && document.activeElement === bPrev && !atEnd) bNext.focus();
      bPrev.disabled = atStart;
      if (measuring) { gBox.hidden = true; bNext.disabled = atEnd; return; }
      paintGjett(false);
      var lock = locked();
      if (lock && (document.activeElement === bNext || document.activeElement === bPlay)) {
        var first = gBox.querySelector("button, input");
        if (first) first.focus({ preventScroll: true });
      }
      // «Neste» står aktiv også når den er låst: et trykk flytter fokus til spørsmålet (visSporsmal)
      bNext.disabled = atEnd;
      bNext.classList.toggle("is-locked", lock);
      bNext.setAttribute("aria-disabled", lock ? "true" : "false");
      bPlay.disabled = lock;
      lockHint.hidden = true;
      gBox.classList.toggle("is-locked", lock);
      paintDock();
    }
    function paintExplain(s, kind) {
      clear(explain);
      var txt = IN.level.pick(s.text, scope.get());
      if (kind === undefined) kind = kindOf(s);
      if (s.tag) {
        var tl = el("span", { class: "tagline" });
        if (kind) tl.appendChild(el("span", { class: "vl-dot is-" + kind, "aria-hidden": "true" }));
        tl.appendChild(document.createTextNode(s.tag));
        explain.appendChild(tl);
      }
      explain.appendChild(el("span", { html: txt || "" }));
      if (IN.symbolTips) IN.symbolTips(explain);
    }

    function togglePlay() {
      if (timer) stopPlay();
      else {
        if (idx >= steps.length - 1) goto(0); else freshen();
        if (locked()) { visSporsmal(); return; }
        timer = setInterval(function () {
          if (idx >= steps.length - 1 || locked()) { stopPlay(); return; }
          idx++; renderStep();
          if (locked()) stopPlay();   // autospill stopper ved et spørsmål
        }, speed);
        playLabel(true);
      }
    }
    function stopPlay() {
      if (timer) { clearInterval(timer); timer = null; }
      playLabel(false);
    }

    stage.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
      else if (e.key === " ") { e.preventDefault(); togglePlay(); }
    });

    // Snarveier (piltaster / mellomrom): virker når pekeren er over demoen,
    // slik at vi ikke stjeler sidens egen scrolling når demoen bare ligger synlig lenger nede.
    // (Tastaturbrukere: fokusér scenen – egen handler over gjelder da.)
    var hovering = false;
    wrap.addEventListener("mouseenter", function () { hovering = true; });
    wrap.addEventListener("mouseleave", function () { hovering = false; });
    document.addEventListener("keydown", function (e) {
      if (e.defaultPrevented) return;
      if (!hovering && !fsOn) return;                   // bare når musa er over demoen (eller i fullskjerm)
      if (!fsOn && wrap.offsetParent === null) return;  // demoen ligger i en skjult fane (fast lag har ingen offsetParent)
      if (!steps.length) return;
      var ae = document.activeElement, tag = ae && ae.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (ae && ae.isContentEditable)) return;
      if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
      else if (e.key === " " && tag !== "BUTTON" && tag !== "A") { e.preventDefault(); togglePlay(); }
    });

    // Nivåbytte (lokalt eller fra toppen): tegn forklaring + visualisering på nytt
    scope.onChange(function () { if (steps.length) { renderStep(); stabilize(); } });

    // Når fanen vises første gang (fra core.js tabs-event): sørg for layout
    var shown = false;
    // Hendelsen sendes på fane-panelet (som ligger utenfor host), så vi lytter der.
    var panelEl = (host.closest && host.closest("[data-panel]")) || host;
    panelEl.addEventListener("in:shown", function () { if (!shown && steps.length) { shown = true; renderStep(); stabilize(); } });

    /* ---------- Fullskjerm ---------- */
    var fsOn = false, fsNative = false, fsFokusFoer = null;
    function fsPaint() {
      if (!bFs) return;
      // Smal skjerm: bare ikonet vises (.sp-fs-tx skjules), navnet står i aria-label
      bFs.innerHTML = fsOn ? "<span aria-hidden=\"true\">✕</span><span class=\"sp-fs-tx\"> Avslutt fullskjerm</span>"
                           : "<span aria-hidden=\"true\">⛶</span><span class=\"sp-fs-tx\"> Fullskjerm</span>";
      bFs.setAttribute("aria-label", fsOn ? "Avslutt fullskjerm" : "Fullskjerm");
      bFs.title = fsOn ? "Avslutt fullskjerm (Esc)" : "Vis demoen i fullskjerm";
    }
    function fsElement() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
    function fsRelayout() {
      measuredW = 0;
      stabilize();
      // Én gang til når nettleserens fullskjerm har fått sin endelige størrelse
      setTimeout(function () { if (stale()) stabilize(); }, 250);
    }
    function fsEnter() {
      if (fsOn) return;
      if (IN._spFs && IN._spFs !== fsExit) IN._spFs();
      fsOn = true; IN._spFs = fsExit;
      fsFokusFoer = document.activeElement;
      wrap.classList.add("sp-fs");
      wrap.setAttribute("role", "dialog");
      wrap.setAttribute("aria-modal", "true");
      wrap.setAttribute("aria-label", "Demo i fullskjerm");
      document.documentElement.classList.add("sp-fs-aapen");
      if (dock) dock.hidden = true;
      var de = document.documentElement, rq = de.requestFullscreen || de.webkitRequestFullscreen;
      fsNative = false;
      if (rq && !fsElement()) {
        try {
          var pr = rq.call(de);
          fsNative = true;
          if (pr && pr.then) pr.then(null, function () { fsNative = false; });
        } catch (e) { fsNative = false; }
      }
      fsPaint();
      fsRelayout();
      if (bFs) bFs.focus({ preventScroll: true });
    }
    function fsExit(fraHendelse) {
      if (!fsOn) return;
      fsOn = false; if (IN._spFs === fsExit) IN._spFs = null;
      wrap.classList.remove("sp-fs");
      wrap.removeAttribute("role"); wrap.removeAttribute("aria-modal"); wrap.removeAttribute("aria-label");
      document.documentElement.classList.remove("sp-fs-aapen");
      if (fsNative && fraHendelse !== true && fsElement()) {
        var ex = document.exitFullscreen || document.webkitExitFullscreen;
        try { var pr = ex && ex.call(document); if (pr && pr.then) pr.then(null, function () {}); } catch (e) { /* ingen fullskjerm */ }
      }
      fsNative = false;
      fsPaint();
      fsRelayout();
      var tilbake = bFs || fsFokusFoer;
      if (tilbake && tilbake.focus) tilbake.focus({ preventScroll: true });
      if (bFs) bFs.scrollIntoView({ block: "nearest" });
    }
    if (bFs) {
      fsPaint();
      var fsEndret = function () { if (fsOn && fsNative && !fsElement()) fsExit(true); };
      document.addEventListener("fullscreenchange", fsEndret);
      document.addEventListener("webkitfullscreenchange", fsEndret);
      document.addEventListener("keydown", function (e) {
        if (fsOn && e.key === "Escape" && !e.defaultPrevented) { e.preventDefault(); fsExit(); }
      });
      // Tab blir i laget: fokus som havner utenfor (bak laget) sendes tilbake til knappen
      document.addEventListener("focusin", function (e) {
        if (!fsOn || wrap.contains(e.target)) return;
        if (e.target && e.target.closest && e.target.closest(".sym-tip, .bt-tip, [role=tooltip]")) return;
        bFs.focus({ preventScroll: true });
      });
    }

    // Init
    if (opts.initial) setInput(opts.initial);
    else if (opts.presets) setInput(opts.presets[Object.keys(opts.presets)[0]]);

    return {
      goto: goto, next: function () { step(1); }, prev: function () { step(-1); },
      setInput: setInput, stabilize: stabilize, get steps() { return steps; }, get index() { return idx; },
      get locked() { return locked(); },
      get fullskjerm() { return fsOn; }, fullskjermPaa: function () { fsEnter(); }, fullskjermAv: function () { fsExit(); },
      answer: function (v) { svarPaa(v); }, skip: function () { svarPaa(null, true); }
    };
  };
})();
