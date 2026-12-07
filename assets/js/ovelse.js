/* ============================================================
   IN2090 guide · ovelse.js
   To øvingstyper, portert og slanket fra IN2120 (assets/js/ovelse.js der). Klassisk script,
   lastes etter core.js. Stil: assets/css/ovelse.css. Alt henger på IN.ovelse.
   Tekst merket «tekst» kan være html-streng eller nivåobjekt {eli5, normal, teknisk}
   (velges med IN.level.pick og tegnes på nytt når nivået byttes).
   Tilbakemelding går til en synlig aria-live-region. Alt kan brukes med tastatur.

   ---------------------------------------------------------------------------------------
   IN.ovelse.regn(host, o) → handle      «Regn ut først»: studenten skriver et svar før fasiten vises
     o = {
       id?,                   lagring in2090:ovelse:regn:<side>:<id>, fremdrift IN.progress.solved("regn", id, 1|0,5|0, 1)
       sporsmal: tekst,
       svar?: "tall" | "mengde" | "tekst"      (standard "tall")
                "tall":   «4», «4,5», «50 %», «0.5». Mellomrom og enhet bak tallet fjernes.
                "mengde": attributtmengde. «{A, B, C}», «A,B,C», «ABC» og «C B A» er det samme.
                "tekst":  små og store bokstaver og ekstra mellomrom teller ikke.
       fasit: tall | streng | [godtatte svar],
       toleranse?: 0          absolutt avvik som godtas for "tall"
       enhet?: "rader"        vises bak feltet
       vanligeFeil?: [{ verdi: tall | streng | [svar], hint: tekst }]
                              et svar som treffer verdi gir dette hintet i stedet for det generelle
       hint?: tekst           generelt hint for andre gale svar
       fasitTekst?: tekst     egen visning av fasiten (standard: fasit[0])
       forklaring?: tekst     vises sammen med fasiten
       forsok?: 2             antall forsøk før fasiten vises
     }
     Knapper: «Sjekk svar» (også Enter), «Vis fasit» (aktiv etter første forsøk), «↺ Nullstill».
     handle: { el, sjekk(tekst?) → {status: "riktig"|"vanlig-feil"|"feil"|"ugyldig"|"ferdig", hint?},
               visSvar(), nullstill(), tilstand() → {forsok, vist, riktig}, feedback() → tekst }

   ---------------------------------------------------------------------------------------
   IN.ovelse.finnFeil(host, o) → handle  «Finn feilen»: trykk på linja eller ordet som er galt
     o = {
       id?,                   lagring in2090:ovelse:feil:<side>:<id>, fremdrift solved("finnfeil", id, …, 1)
       sporsmal?: tekst, tittel?: "Spørringen" (liten overskrift over linjene),
       linjer: [ren tekst]    vises monospace og nummerert (teksten escapes, så < og > går fint).
                              Står det [[…]] i en linje, blir bare de bitene trykkbare («ord»-modus).
                              Uten [[…]] noe sted er hver linje trykkbar («linje»-modus).
       feil: [indeks],        trykkbare enheter (linje eller [[ord]], 0-basert i rekkefølge) som er riktig svar.
                              Står flere der, holder det å velge én av dem; alle markeres når svaret vises.
       hint?: { indeks: tekst }   målrettet hint når studenten velger akkurat den enheten
       hintAnnet?: tekst      hint for andre gale valg
       forklaring: tekst      vises når svaret er riktig eller vist
       linjeForklaring?: { linjeindeks: tekst }   vises under linjene når svaret er vist
       forsok?: 2
     }
     Trykk velger (trykk igjen fjerner). ←/→ og ↑/↓ flytter mellom enhetene, Home/End til første/siste.
     handle: { el, velg(i), sjekk() → {status, hint?}, visSvar(), nullstill(), modus() → "linje"|"ord",
               enhet(i) → knappen, feedback() → tekst }

   ---------------------------------------------------------------------------------------
   Lagring: bare med o.id. IN.store får en JSON-streng med fingeravtrykk av oppgaven;
   posten forkastes når oppgaven endres. Ingen fetch, ingen moduler.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  var uidN = 0;

  /* ---------------- Felles hjelpere ---------------- */
  function el(t, a, c) { return IN.el(t, a, c); }
  function pick(v) {
    if (v == null) return "";
    if (typeof v === "object" && !v.nodeType) return IN.level && IN.level.pick ? IN.level.pick(v) : (v.normal || "");
    return v;
  }
  function put(node, v) {
    while (node.firstChild) node.removeChild(node.firstChild);
    v = pick(v);
    if (v && v.nodeType) node.appendChild(v); else node.innerHTML = v == null ? "" : String(v);
    return node;
  }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function plain(h) { var d = document.createElement("div"); d.innerHTML = String(h == null ? "" : h); return (d.textContent || "").replace(/\s+/g, " ").trim(); }
  function arr(v) { return v == null ? [] : [].concat(v); }
  function hash(s) { var h = 5381; s = String(s); for (var i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); }
  function fpAv(x) { return hash(JSON.stringify(x)); }
  function feedback() { var n = el("div", { class: "ov-fb", role: "status", "aria-live": "polite" }); return n; }
  function setFb(node, tone, v) { node.className = "ov-fb" + (tone ? " is-" + tone : ""); node._tone = tone || ""; put(node, v); }
  function solved(kind, id, s, m) { if (id && IN.progress && IN.progress.solved) { try { IN.progress.solved(kind, id, s, m); } catch (e) {} } }
  function lager(type, o) {
    if (!o.id || !IN.store) return null;
    var key = "in2090:ovelse:" + type + ":" + (IN.pageId ? IN.pageId() : "index") + ":" + o.id;
    return {
      hent: function (fp) { try { var s = JSON.parse(IN.store.get(key, "null")); return s && s.h === fp ? s : null; } catch (e) { return null; } },
      sett: function (rec, fp) { rec.h = fp; IN.store.set(key, JSON.stringify(rec)); },
      fjern: function () { IN.store.set(key, ""); }
    };
  }
  function onLevel(root, fn) {
    var h = function () { if (!root.isConnected && root._sett) { window.removeEventListener("in:level", h); return; } fn(); };
    window.addEventListener("in:level", h);
  }

  /* ---------------- Tolking av svar ---------------- */
  function tolkTall(s, enhet) {
    s = String(s == null ? "" : s).trim();
    if (enhet) { var en = String(enhet).toLowerCase(); if (s.toLowerCase().slice(-en.length) === en) s = s.slice(0, -en.length).trim(); }
    s = s.replace(/%$/, "").replace(/^[≈~=]+/, "").replace(/[\s  ]+/g, "").replace(/−/g, "-");
    if (s.indexOf(",") >= 0 && s.indexOf(".") >= 0) s = s.replace(/\./g, "").replace(/,/g, ".");
    else s = s.replace(/,/g, ".");
    if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return NaN;
    return parseFloat(s);
  }
  /* «{A, B, C}», «A,B,C», «ABC», «c b a» → "A,B,C". Tom mengde «{}» eller «∅» → "". */
  function tolkMengde(s) {
    s = String(s == null ? "" : s).trim();
    if (/^(\{\s*\}|∅)$/.test(s)) return "";
    s = s.replace(/[{}()\[\]]/g, " ").replace(/⁺/g, "");
    var deler = s.split(/[\s,;]+/).filter(Boolean);
    if (!deler.length) return null;
    var ut = [];
    deler.forEach(function (d) {
      if (/^[A-Za-zÆØÅæøå]+$/.test(d) && d.length > 1 && d === d.toUpperCase()) ut = ut.concat(d.split(""));
      else ut.push(d.length === 1 ? d.toUpperCase() : d);
    });
    var u = {}; ut.forEach(function (x) { u[x] = true; });
    return Object.keys(u).sort().join(",");
  }
  function tolkTekst(s) { return String(s == null ? "" : s).trim().replace(/\s+/g, " ").toLowerCase(); }

  /* ====================================================================
     IN.ovelse.regn
     ==================================================================== */
  function regn(host, o) {
    host = typeof host === "string" ? IN.qs(host) : host;
    if (!host || !o) return null;
    var uid = "ovr" + (++uidN), form = o.svar || "tall", maxTry = o.forsok || 2;
    var tol = o.toleranse != null ? Math.abs(+o.toleranse) : 0;
    var st = { forsok: 0, vist: false, riktig: false };

    function norm(v) {
      if (form === "tall") return typeof v === "number" ? v : tolkTall(v, plain(pick(o.enhet)));
      if (form === "mengde") return tolkMengde(v);
      return tolkTekst(v);
    }
    function lik(a, b) {
      if (form === "tall") return isFinite(a) && isFinite(b) && Math.abs(a - b) <= tol + 1e-9 * Math.max(1, Math.abs(b));
      return a != null && a === b;
    }
    function treff(v, liste) { return arr(liste).some(function (f) { return lik(v, norm(f)); }); }

    var wrap = el("div", { class: "ov ov-regn" });
    var q = el("div", { class: "ov-q", id: uid + "-q" });
    var fid = uid + "-svar";
    var ph = form === "mengde" ? "f.eks. {A, B}" : form === "tall" ? "et tall" : "kort svar";
    var ia = { id: fid, type: "text", class: "ov-num", autocomplete: "off", spellcheck: "false", autocapitalize: "off",
      "aria-describedby": uid + "-q", placeholder: ph };
    if (form === "tall") ia.inputmode = "decimal";
    var input = el("input", ia);
    var bSjekk = el("button", { class: "btn primary", type: "button", text: "Sjekk svar", onclick: function () { sjekk(); } });
    var bVis = el("button", { class: "btn", type: "button", text: "Vis fasit", disabled: true, onclick: function () { visSvar(); } });
    var bReset = el("button", { class: "btn", type: "button", text: "↺ Nullstill", onclick: function () { nullstill(true); } });
    var row = el("div", { class: "ov-svarrad" }, [
      el("label", { for: fid, class: "ov-svar-l", text: "Ditt svar" }), input,
      o.enhet ? el("span", { class: "ov-enhet", html: pick(o.enhet) }) : null,
      el("span", { class: "ov-knapper" }, [bSjekk, bVis, bReset])].filter(Boolean));
    var fb = feedback();
    var losn = el("div", { class: "ov-losn", hidden: true });
    var losnFasit = el("p", { class: "ov-fasit" }), losnFork = el("div", { class: "ov-fork" });
    losn.appendChild(losnFasit); losn.appendChild(losnFork);
    [q, row, fb, losn].forEach(function (x) { wrap.appendChild(x); });
    host.appendChild(wrap); wrap._sett = true;

    input.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); sjekk(); } });
    input.addEventListener("input", function () { persist(); });

    function fasitVis() {
      if (o.fasitTekst) return pick(o.fasitTekst);
      var f = arr(o.fasit)[0];
      if (form === "tall") return String(f).replace(".", ",") + (o.enhet ? " " + pick(o.enhet) : "");
      return esc(String(f));
    }
    function paintQ() { put(q, o.sporsmal); }
    function paintLosn() {
      losnFasit.innerHTML = "<b>Fasit:</b> " + fasitVis();
      put(losnFork, o.forklaring);
    }
    function reveal(riktig) {
      st.vist = true;
      paintLosn(); losn.hidden = false;
      bVis.disabled = true;
      wrap.classList.toggle("is-right", !!riktig);
      wrap.classList.toggle("is-wrong", !riktig);
    }
    function sjekk(tekst) {
      if (tekst != null) input.value = String(tekst);
      if (st.vist) {
        if (!st.riktig) setFb(fb, "", "Fasiten er vist. Trykk «↺ Nullstill» hvis du vil prøve på nytt.");
        return { status: "ferdig" };
      }
      var v = norm(input.value);
      var tom = !String(input.value).trim();
      if (tom || (form === "tall" && !isFinite(v)) || (form === "mengde" && v == null)) {
        setFb(fb, "warn", tom ? "Skriv svaret ditt i feltet først." :
          form === "tall" ? "Skriv et tall, for eksempel <b>4</b> eller <b>2,5</b>." : "Skriv attributtene, for eksempel <b>{A, B}</b>.");
        input.setAttribute("aria-invalid", "true");
        return { status: "ugyldig" };
      }
      input.removeAttribute("aria-invalid");
      st.forsok++;
      bVis.disabled = st.vist;
      if (treff(v, o.fasit)) {
        st.riktig = true;
        setFb(fb, "right", "<b>Riktig.</b>" + (st.forsok > 1 ? " Du fikk det til på forsøk " + st.forsok + "." : ""));
        if (!st.vist) solved("regn", o.id, st.forsok === 1 ? 1 : 0.5, 1);
        reveal(true); persist();
        return { status: "riktig" };
      }
      var f = null;
      arr(o.vanligeFeil).some(function (x) { if (treff(v, x.verdi)) { f = x; return true; } return false; });
      var hint = f ? pick(f.hint) : pick(o.hint) || "Se på regnestykket en gang til.";
      var msg = "<b>Ikke riktig.</b> " + hint;
      if (st.forsok >= maxTry && !st.vist) {
        setFb(fb, "wrong", msg + " Her er fasiten.");
        solved("regn", o.id, 0, 1);
        reveal(false);
      } else setFb(fb, "wrong", msg + (st.vist ? "" : " Du har " + (maxTry - st.forsok) + " forsøk igjen."));
      persist();
      return { status: f ? "vanlig-feil" : "feil", hint: plain(hint) };
    }
    function visSvar() {
      if (st.vist) return;
      if (!st.forsok) { setFb(fb, "warn", "Prøv å regne selv først, og trykk «Sjekk svar»."); return; }
      setFb(fb, "", "Fasiten står under.");
      solved("regn", o.id, 0, 1);
      reveal(false); persist();
    }
    function nullstill(bruker) {
      st = { forsok: 0, vist: false, riktig: false };
      input.value = ""; input.removeAttribute("aria-invalid");
      losn.hidden = true; bVis.disabled = true;
      wrap.classList.remove("is-right", "is-wrong");
      setFb(fb, "", bruker ? "Nullstilt." : "");
      if (lag) lag.fjern();
    }
    var lag = lager("regn", o), fp = fpAv({ q: plain(pick(o.sporsmal)), f: o.fasit, s: form }), laster = true;
    function persist() {
      if (laster || !lag) return;
      lag.sett({ svar: input.value, st: st, fb: { t: fb._tone || "", h: fb.innerHTML } }, fp);
    }
    function restore() {
      var rec = lag && lag.hent(fp);
      if (!rec) return;
      if (typeof rec.svar === "string") input.value = rec.svar;
      if (rec.st) {
        st = { forsok: +rec.st.forsok || 0, vist: !!rec.st.vist, riktig: !!rec.st.riktig };
        bVis.disabled = st.vist || !st.forsok;
        if (st.vist) reveal(st.riktig);
      }
      if (rec.fb && rec.fb.h) setFb(fb, rec.fb.t, rec.fb.h);
    }
    paintQ(); restore(); laster = false;
    onLevel(wrap, function () { paintQ(); if (st.vist) paintLosn(); });
    return {
      el: wrap, sjekk: sjekk, visSvar: visSvar, nullstill: function () { nullstill(true); },
      tilstand: function () { return { forsok: st.forsok, vist: st.vist, riktig: st.riktig }; },
      feedback: function () { return fb.textContent; }
    };
  }

  /* ====================================================================
     IN.ovelse.finnFeil
     ==================================================================== */
  function finnFeil(host, o) {
    host = typeof host === "string" ? IN.qs(host) : host;
    if (!host || !o || !o.linjer) return null;
    var maxTry = o.forsok || 2, feil = arr(o.feil).map(Number);
    var ordModus = o.linjer.some(function (l) { return /\[\[[^\]]+\]\]/.test(l); });
    var valgt = null, forsok = 0, ferdig = false;

    var wrap = el("div", { class: "ov ov-feil" + (ordModus ? " ov-feil-ord" : "") });
    var q = o.sporsmal ? el("div", { class: "ov-q" }) : null;
    var steg = el("p", { class: "ov-steg", text: ordModus ? "Trykk på ordet som er galt." : "Trykk på linja som er gal." });
    var kode = el("div", { class: "ov-kode", role: "group", "aria-label": ordModus ? "Trykkbare ord i løsningen" : "Linjene i løsningen" });
    if (o.tittel) kode.appendChild(el("div", { class: "ov-kode-t", text: plain(pick(o.tittel)) }));
    var enheter = [], linjeX = [];

    o.linjer.forEach(function (l, li) {
      var x = el("div", { class: "ov-linje-x", hidden: true });
      if (!ordModus) {
        var b = el("button", { class: "ov-linje", type: "button", "aria-pressed": "false" }, [
          el("span", { class: "ov-linje-n", "aria-hidden": "true", text: String(li + 1) }),
          el("code", { class: "ov-linje-k", html: esc(l) }),
          el("span", { class: "ov-linje-m", "aria-hidden": "true" })]);
        b.setAttribute("aria-label", "Linje " + (li + 1) + ": " + l);
        enheter.push(b); kode.appendChild(b);
      } else {
        var rad = el("div", { class: "ov-linje ov-linje-ord" }, [el("span", { class: "ov-linje-n", "aria-hidden": "true", text: String(li + 1) })]);
        var k = el("code", { class: "ov-linje-k" });
        var re = /\[\[([^\]]+)\]\]/g, sist = 0, m;
        while ((m = re.exec(l))) {
          if (m.index > sist) k.appendChild(document.createTextNode(l.slice(sist, m.index)));
          var w = el("button", { class: "ov-ord", type: "button", "aria-pressed": "false", text: m[1] });
          w.setAttribute("aria-label", m[1] + " (linje " + (li + 1) + ")");
          enheter.push(w); k.appendChild(w);
          sist = m.index + m[0].length;
        }
        if (sist < l.length) k.appendChild(document.createTextNode(l.slice(sist)));
        rad.appendChild(k);
        kode.appendChild(rad);
      }
      kode.appendChild(x); linjeX.push(x);
    });
    enheter.forEach(function (b, i) {
      b.addEventListener("click", function () { velg(i); });
      b.addEventListener("keydown", function (e) {
        var j = null, n = enheter.length;
        if (e.key === "ArrowDown" || e.key === "ArrowRight") j = Math.min(n - 1, i + 1);
        else if (e.key === "ArrowUp" || e.key === "ArrowLeft") j = Math.max(0, i - 1);
        else if (e.key === "Home") j = 0; else if (e.key === "End") j = n - 1;
        if (j == null) return;
        e.preventDefault(); enheter[j].focus();
      });
    });

    var bSjekk = el("button", { class: "btn primary", type: "button", text: "Sjekk svar", onclick: function () { sjekk(); } });
    var bVis = el("button", { class: "btn", type: "button", text: "Vis fasit", disabled: true, onclick: function () { visSvar(); } });
    var bReset = el("button", { class: "btn", type: "button", text: "↺ Nullstill", onclick: function () { nullstill(true); } });
    var foot = el("div", { class: "qz-foot" }, [bSjekk, bVis, bReset]);
    var fb = feedback();
    var fork = el("div", { class: "ov-losn", hidden: true });
    [q, steg, kode, foot, fb, fork].forEach(function (x) { if (x) wrap.appendChild(x); });
    host.appendChild(wrap); wrap._sett = true;

    function navn(i) { return ordModus ? "«" + enheter[i].textContent + "»" : "linje " + (i + 1); }
    function tegnValg() { enheter.forEach(function (b, j) { b.setAttribute("aria-pressed", j === valgt ? "true" : "false"); b.classList.toggle("sel", j === valgt); }); }
    function velg(i) {
      if (ferdig) return;
      valgt = valgt === i ? null : i;
      tegnValg(); persist();
    }
    function paintText() {
      if (q) put(q, o.sporsmal);
      if (ferdig) paintSvar();
    }
    function paintSvar() {
      enheter.forEach(function (b, i) {
        var erFeil = feil.indexOf(i) >= 0;
        b.classList.toggle("is-wrong", erFeil);
        b.classList.toggle("is-miss", !erFeil && i === valgt);
        b.setAttribute("aria-disabled", "true");
        var mk = b.querySelector(".ov-linje-m");
        if (mk) mk.textContent = erFeil ? "feil" : i === valgt ? "ok" : "";
        if (erFeil) b.setAttribute("aria-label", (ordModus ? b.textContent : "Linje " + (i + 1)) + ": her er feilen");
      });
      linjeX.forEach(function (x, li) {
        var lf = o.linjeForklaring && o.linjeForklaring[li];
        if (lf) { x.hidden = false; put(x, lf); } else x.hidden = true;
      });
      put(fork, o.forklaring); fork.hidden = !o.forklaring;
    }
    function avslutt(riktig, stille) {
      ferdig = true;
      bSjekk.disabled = true; bVis.disabled = true;
      wrap.classList.toggle("is-right", !!riktig);
      paintSvar();
      if (!stille) solved("finnfeil", o.id, riktig ? (forsok === 1 ? 1 : 0.5) : 0, 1);
    }
    function sjekk() {
      if (ferdig) return { status: "ferdig" };
      if (valgt == null) {
        setFb(fb, "warn", ordModus ? "Trykk først på ordet du mener er galt." : "Trykk først på linja du mener er gal.");
        return { status: "ugyldig" };
      }
      forsok++;
      bVis.disabled = false;
      if (feil.indexOf(valgt) >= 0) {
        setFb(fb, "right", "<b>Riktig.</b> Feilen står i " + feil.map(navn).join(" og ") + "." + (forsok > 1 ? " (forsøk " + forsok + ")" : ""));
        avslutt(true); persist();
        return { status: "riktig" };
      }
      var h = o.hint && o.hint[valgt] != null ? pick(o.hint[valgt]) : null;
      var hint = h || pick(o.hintAnnet) || "Den delen er i orden. Les resten en gang til.";
      var msg = "<b>Ikke " + navn(valgt) + ".</b> " + hint;
      if (forsok >= maxTry) { setFb(fb, "wrong", msg + " Her er svaret."); avslutt(false); }
      else setFb(fb, "wrong", msg + " Prøv igjen (" + (maxTry - forsok) + " forsøk igjen).");
      persist();
      return { status: h ? "vanlig-feil" : "feil", hint: plain(hint) };
    }
    function visSvar() {
      if (ferdig) return;
      setFb(fb, "", "Svaret er markert over, og forklaringen står under.");
      avslutt(false); persist();
    }
    function nullstill(bruker) {
      valgt = null; forsok = 0; ferdig = false;
      bSjekk.disabled = false; bVis.disabled = true;
      wrap.classList.remove("is-right");
      enheter.forEach(function (b, i) {
        b.removeAttribute("aria-disabled"); b.classList.remove("is-wrong", "is-miss", "sel");
        b.setAttribute("aria-pressed", "false");
        var mk = b.querySelector(".ov-linje-m"); if (mk) mk.textContent = "";
        b.setAttribute("aria-label", ordModus ? b.textContent : "Linje " + (i + 1) + ": " + o.linjer[i]);
      });
      linjeX.forEach(function (x) { x.hidden = true; });
      fork.hidden = true;
      setFb(fb, "", bruker ? "Nullstilt." : "");
      if (lag) lag.fjern();
    }
    var lag = lager("feil", o), fp = fpAv({ l: o.linjer, f: feil }), laster = true;
    function persist() {
      if (laster || !lag) return;
      lag.sett({ v: valgt, n: forsok, ferdig: ferdig, ok: wrap.classList.contains("is-right"), fb: { t: fb._tone || "", h: fb.innerHTML } }, fp);
    }
    function restore() {
      var rec = lag && lag.hent(fp);
      if (!rec) return;
      valgt = typeof rec.v === "number" && rec.v >= 0 && rec.v < enheter.length ? rec.v : null;
      tegnValg();
      forsok = +rec.n || 0;
      if (forsok) bVis.disabled = false;
      if (rec.ferdig) avslutt(!!rec.ok, true);
      if (rec.fb && rec.fb.h) setFb(fb, rec.fb.t, rec.fb.h);
    }
    paintText(); restore(); laster = false;
    onLevel(wrap, paintText);
    return {
      el: wrap, velg: velg, sjekk: sjekk, visSvar: visSvar, nullstill: function () { nullstill(true); },
      modus: function () { return ordModus ? "ord" : "linje"; },
      enhet: function (i) { return enheter[i]; },
      feedback: function () { return fb.textContent; }
    };
  }

  IN.ovelse = { regn: regn, finnFeil: finnFeil, tolkTall: tolkTall, tolkMengde: tolkMengde };
})();
