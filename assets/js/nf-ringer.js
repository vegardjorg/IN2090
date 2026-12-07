/* ============================================================
   IN2090 · nf-ringer.js
   To små hjelpere for FD-stoffet. Klassisk script, lastes etter core.js og data-fd.js.

   1) IN.nfRinger(host, oppsett): normalformene som ringer inni hverandre,
      1NF ⊃ 2NF ⊃ 3NF ⊃ BCNF. Hver FD havner i ringen den gir, og relasjonen R
      havner i ringen til den svakeste FD-en. Plasseringen regnes alltid ut med
      IN.fd.nf, så figuren kan ikke si noe annet enn FD-motoren.
        oppsett = {
          tittel:    "tilgjengelig navn",
          varianter: [{ navn: "knappetekst", spec: "ABCD; A->B, B->C" | ex: "billett" (IN.fd.EX),
                        vis?: ["A → B", …] (bare disse FD-ene som brikker; R regnes alltid av alle) }],
          start?:    indeks for varianten som vises først
        }
      Plassholder i tekst: <div data-nf-ringer="id"></div>, med oppsettet i IN.NF_RINGER[id]
      (fig/h2025-fd.js og fig/07-normalisering.js). En observatør tegner nye plassholdere,
      også når teksten byttes ved nytt forklaringsnivå.

   2) IN.attrFarge(navn): fast farge per attributt (A, B, C, D …), samme farge i FD-lister,
      tillukningssteg og dekomposisjonstabeller. Returnerer CSS-klassen «af-N».
      Fargen er aldri eneste kjennetegn: navnet står alltid synlig inni merket.
        IN.attrFarge.indeks(navn)            → 0–7
        IN.attrFarge.html(navn)              → "<span class=\"af af-N\">navn</span>"
        IN.attrFarge.tekstHtml(tekst, attrs) → escapet html med attributtene merket
        IN.attrFarge.farglegg(rot, attrs)    → merker attributtene i .mono, .ch, th og td under rot
      Paletten ligger i nf-ringer.css (lys og mørk, kontrast ≥ 4,5:1 mellom tekst og bakgrunn i merket).
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  IN.NF_RINGER = IN.NF_RINGER || {};

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]; });
  }

  /* ================================================================
     1. Én farge per attributt
     ================================================================ */
  var ANTALL = 8;
  function indeks(navn) {
    var s = String(navn == null ? "" : navn);
    if (/^[A-Z]$/.test(s)) return (s.charCodeAt(0) - 65) % ANTALL;   // A, B, C, D … får faste farger i rekkefølge
    var h = 0;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return h % ANTALL;
  }
  function attrFarge(navn) { return "af-" + indeks(navn); }
  attrFarge.indeks = indeks;
  attrFarge.html = function (navn) { return "<span class=\"af " + attrFarge(navn) + "\">" + esc(navn) + "</span>"; };

  var ORD = /[A-Za-zÆØÅæøå_][A-Za-z0-9ÆØÅæøå_]*/g;
  function bokstaver(attrs) { return attrs.every(function (a) { return a.length === 1; }); }
  /* Deler en tekst i biter: { t: tekst } eller { a: attributt }. «AD» blir A og D når alle attributtene er én bokstav. */
  function biter(tekst, attrs) {
    var ut = [], sist = 0, m, enkel = bokstaver(attrs);
    ORD.lastIndex = 0;
    while ((m = ORD.exec(tekst))) {
      var w = m[0], deler = null;
      if (attrs.indexOf(w) >= 0) deler = [w];
      else if (enkel && /^[A-Z]+$/.test(w) && w.split("").every(function (c) { return attrs.indexOf(c) >= 0; })) deler = w.split("");
      if (!deler) continue;
      if (m.index > sist) ut.push({ t: tekst.slice(sist, m.index) });
      deler.forEach(function (d) { ut.push({ a: d }); });
      sist = m.index + w.length;
    }
    if (sist < tekst.length) ut.push({ t: tekst.slice(sist) });
    return ut;
  }
  attrFarge.tekstHtml = function (tekst, attrs) {
    return biter(String(tekst), attrs || []).map(function (b) { return b.a != null ? attrFarge.html(b.a) : esc(b.t); }).join("");
  };
  var MAL = ".mono, .ch, th, td";
  attrFarge.farglegg = function (rot, attrs) {
    if (!rot || !attrs || !attrs.length || !rot.querySelectorAll) return;
    var verter = Array.prototype.slice.call(rot.querySelectorAll(MAL));
    verter.forEach(function (v) {
      if (v.closest(".af, .pc-host, .nfr")) return;
      var gaa = document.createTreeWalker(v, NodeFilter.SHOW_TEXT, null), noder = [], n;
      while ((n = gaa.nextNode())) {
        if (n.parentNode && n.parentNode.closest && n.parentNode.closest(".af")) continue;
        noder.push(n);
      }
      noder.forEach(function (tn) {
        var b = biter(tn.nodeValue, attrs);
        if (!b.some(function (x) { return x.a != null; })) return;
        var frag = document.createDocumentFragment();
        b.forEach(function (x) {
          if (x.a == null) { frag.appendChild(document.createTextNode(x.t)); return; }
          var s = document.createElement("span");
          s.className = "af " + attrFarge(x.a);
          s.textContent = x.a;
          frag.appendChild(s);
        });
        tn.parentNode.replaceChild(frag, tn);
      });
    });
  };
  IN.attrFarge = attrFarge;

  /* ================================================================
     2. Normalformringene
     ================================================================ */
  var NIVAA = ["1NF", "2NF", "3NF", "BCNF"];            // ytterst til innerst
  var REGEL = {
    "1NF": { krav: "Alle verdier er atomære. Kurset antar at det alltid holder.",
      her: "X er en ekte del av en KN, og A er ikke et nøkkelattributt (partiell avhengighet). Da er 2NF brutt.",
      kort: "partiell avhengighet" },
    "2NF": { krav: "Hvis A er et ikke-nøkkelattributt, er X ikke en ekte delmengde av en KN.",
      her: "X er ikke SN, og A er ikke et nøkkelattributt, så 3NF er brutt. X er ikke en ekte del av en KN, så 2NF holder.",
      kort: "ikke-nøkkel bestemt av ikke-SN" },
    "3NF": { krav: "X er en SN, eller A er et nøkkelattributt.",
      her: "X er ikke SN, men A er et nøkkelattributt. Da er BCNF brutt.",
      kort: "nøkkelattributt til høyre" },
    "BCNF": { krav: "X er en SN.",
      her: "X er en SN (X⁺ = R). FD-en bryter ingenting.",
      kort: "X er SN" }
  };

  var NS = "http://www.w3.org/2000/svg";
  function S(tag, a, kids) {
    var e = document.createElementNS(NS, tag);
    if (a) for (var k in a) if (a[k] != null) e.setAttribute(k, a[k]);
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return e;
  }
  function H(tag, a, kids) { return IN.el(tag, a, kids); }

  var W = 400, INNRYKK = 13, LINJE = 24, RAD = 24, PADX = 10, TEGN = 7.3;
  function brikkeBredde(t) { return Math.ceil(t.length * TEGN + 16); }
  /* Fordeler brikkene i rader inni båndet sitt. Returnerer [{ x, rad, b, tekst, utledet }]. */
  function radDel(brikker, bredde) {
    var x = 0, rad = 0, ut = [];
    brikker.forEach(function (br) {
      var b = brikkeBredde(br.tekst);
      if (x > 0 && x + b > bredde) { rad++; x = 0; }
      ut.push({ x: x, rad: rad, b: b, tekst: br.tekst, utledet: br.utledet });
      x += b + 6;
    });
    return { brikker: ut, rader: ut.length ? rad + 1 : 0 };
  }

  function regnUt(v) {
    var F = IN.fd;
    var rel;
    if (v.ex) rel = F.EX && F.EX[v.ex];
    else {
      var p = F.parseSpec(v.spec);
      if (p.error) return { feil: p.error };
      rel = p.rel;
    }
    if (!rel) return { feil: "Fant ikke eksempelet." };
    var r = F.nf(rel.attrs, rel.fds), u = F.util;
    var rader = r.rows.filter(function (w) {
      return !v.vis || v.vis.indexOf(u.fdText(w.fd)) >= 0;
    });
    var perNivaa = { "1NF": [], "2NF": [], "3NF": [], "BCNF": [] };
    rader.forEach(function (w) {
      perNivaa[w.nf].push({ tekst: u.fdText(w.fd) + (w.derived ? " (utledet)" : ""), utledet: !!w.derived });
    });
    return { rel: rel, r: r, perNivaa: perNivaa, u: u };
  }

  function forklaring(res) {
    var r = res.r, u = res.u, navn = res.rel.navn;
    var kn = r.kn.map(function (k) { return "{" + k.join(", ") + "}"; }).join(", ");
    var t = navn + " havner i " + r.nf + "-ringen. KN: " + kn + ". ";
    if (r.nf === "BCNF") return t + "Alle venstresider er SN-er.";
    var w = r.svakest;
    var xs = w.X.length === 1 ? w.X[0] : "{" + w.X.join(", ") + "}";
    t += "Den svakeste FD-en er " + u.fdText(w.fd) + (w.derived ? " (utledet)" : "") + ": " + xs + " er ikke SN";
    if (r.nf === "3NF") return t + ", men " + w.A + " er et nøkkelattributt.";
    t += ", og " + w.A + " er ikke et nøkkelattributt";
    if (r.nf === "2NF") return t + ". " + xs + " er heller ikke en ekte del av en KN.";
    return t + ". " + xs + " er en ekte del av KN-en {" + w.delKN.join(", ") + "}, altså en partiell avhengighet.";
  }

  var teller = 0;
  function nfRinger(host, opp) {
    if (typeof host === "string") host = IN.qs(host);
    if (!host || !opp || !opp.varianter || !opp.varianter.length) return null;
    if (!IN.fd || !IN.fd.nf) { host.appendChild(H("p", { class: "muted small", text: "FD-motoren er ikke lastet." })); return null; }
    var id = "nfr" + (++teller);
    var res = opp.varianter.map(regnUt);
    var feil = res.filter(function (x) { return x.feil; })[0];
    if (feil) { host.appendChild(H("p", { class: "callout warn small", html: feil.feil })); return null; }

    /* Fast oppsett: høyden på hvert bånd er største antall brikkerader over alle variantene. */
    var x0 = [], bredde = [], rader = [];
    NIVAA.forEach(function (nf, k) {
      x0[k] = k * INNRYKK;
      bredde[k] = W - 2 * k * INNRYKK;
      var nyttig = bredde[k] - 2 * PADX;
      rader[k] = Math.max(1, Math.max.apply(null, res.map(function (x) { return radDel(x.perNivaa[nf], nyttig).rader; })));
    });
    var topp = [], y = 0;
    NIVAA.forEach(function (nf, k) { topp[k] = y; y += LINJE + rader[k] * RAD + 4; });
    var Ht = y + 3 * INNRYKK + 4;

    var boks = H("div", { class: "nfr" });
    if (opp.varianter.length > 1) {
      var knapper = H("div", { class: "btn-row nfr-valg", role: "group", "aria-label": "Velg hvilke FD-er R har" });
      opp.varianter.forEach(function (v, i) {
        var b = H("button", { type: "button", class: "btn sm", "data-i": String(i), "aria-pressed": "false" });
        b.innerHTML = esc(v.navn);
        knapper.appendChild(b);
      });
      boks.appendChild(knapper);
    }

    var svg = S("svg", { viewBox: "0 0 " + W + " " + Ht, class: "nfr-svg", role: "group",
      "aria-label": (opp.tittel || "Normalformene som ringer") + ". Tab til en ring og trykk Enter for å lese regelen." });
    var baand = [];
    NIVAA.forEach(function (nf, k) {
      var h = Ht - topp[k] - k * INNRYKK;
      var g = S("g", { class: "nfr-band nfr-" + nf, tabindex: "0", role: "button", "data-nf": nf, "aria-pressed": "false",
        "aria-label": nf + "-ringen. Krav: " + REGEL[nf].krav });
      g.appendChild(S("rect", { x: x0[k] + 0.5, y: topp[k] + 0.5, width: bredde[k] - 1, height: h - 1, rx: 12, class: "nfr-flate" }));
      g.appendChild(S("text", { x: x0[k] + PADX, y: topp[k] + 17, class: "nfr-navn" }, [nf]));
      g.appendChild(S("text", { x: x0[k] + PADX + (nf === "BCNF" ? 44 : 34), y: topp[k] + 17, class: "nfr-kort" }, [REGEL[nf].kort]));
      svg.appendChild(g);
      baand.push(g);
    });
    var brikkeLag = S("g", { class: "nfr-brikker", "aria-hidden": "true" });
    svg.appendChild(brikkeLag);
    var punkt = S("g", { class: "nfr-punkt", "aria-hidden": "true" }, [
      S("circle", { cx: 0, cy: 0, r: 11 }), S("text", { x: 0, y: 4, "text-anchor": "middle" }, ["R"])
    ]);
    svg.appendChild(punkt);
    var figWrap = H("div", { class: "nfr-fig" });
    figWrap.appendChild(svg);
    boks.appendChild(figWrap);

    var ut = H("p", { class: "nfr-ut", "aria-live": "polite", id: id + "-ut" });
    boks.appendChild(ut);
    var fdListe = H("p", { class: "nfr-fdliste small" });
    boks.appendChild(fdListe);

    var regler = H("ol", { class: "nfr-regler", "aria-label": "Regelen for hver ring, fra ytterst til innerst" });
    NIVAA.forEach(function (nf) {
      var li = H("li", { "data-nf": nf });
      li.innerHTML = "<span class=\"nf-pill nf-" + nf + "\">" + nf + "</span> <b>Krav:</b> " + esc(REGEL[nf].krav) +
        " <span class=\"nfr-her\"><b>Havner her når</b> " + esc(REGEL[nf].her) + "</span>";
      regler.appendChild(li);
    });
    boks.appendChild(H("p", { class: "small", text: "Kravet gjelder hver ikke-triviell FD X → A (høyresiden splittet):" }));
    boks.appendChild(regler);
    boks.appendChild(H("p", { class: "small muted", text: "Hver ring ligger inni den forrige: BCNF ⊆ 3NF ⊆ 2NF ⊆ 1NF. En FD havner i ringen den gir, og R havner i ringen til den svakeste FD-en." }));
    host.appendChild(boks);

    var valgt = null;
    function velgRing(nf) {
      valgt = nf;
      baand.forEach(function (g) { g.setAttribute("aria-pressed", g.getAttribute("data-nf") === nf ? "true" : "false"); });
      Array.prototype.forEach.call(regler.children, function (li) { li.classList.toggle("on", li.getAttribute("data-nf") === nf); });
    }
    baand.forEach(function (g) {
      function trykk() { velgRing(g.getAttribute("data-nf")); }
      g.addEventListener("click", trykk);
      g.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" || ev.key === " " || ev.key === "Spacebar") { ev.preventDefault(); trykk(); }
      });
    });

    function vis(i) {
      var x = res[i];
      while (brikkeLag.firstChild) brikkeLag.removeChild(brikkeLag.firstChild);
      NIVAA.forEach(function (nf, k) {
        var del = radDel(x.perNivaa[nf], bredde[k] - 2 * PADX);
        del.brikker.forEach(function (br) {
          var bx = x0[k] + PADX + br.x, by = topp[k] + LINJE + br.rad * RAD;
          brikkeLag.appendChild(S("g", { class: "nfr-brikke nfr-b-" + nf + (br.utledet ? " utledet" : "") }, [
            S("rect", { x: bx, y: by, width: br.b, height: RAD - 5, rx: 9 }),
            S("text", { x: bx + br.b / 2, y: by + 14, "text-anchor": "middle" }, [br.tekst])
          ]));
        });
      });
      var k = NIVAA.indexOf(x.r.nf);
      punkt.setAttribute("transform", "translate(" + (x0[k] + bredde[k] - 22) + " " + (topp[k] + 13) + ")");
      baand.forEach(function (g) { g.classList.toggle("har-r", g.getAttribute("data-nf") === x.r.nf); });
      ut.textContent = forklaring(x);
      fdListe.innerHTML = "<b>FD-ene (splittet), ringen hver av dem gir:</b> " + x.r.rows
        .filter(function (w) { return !opp.varianter[i].vis || opp.varianter[i].vis.indexOf(x.u.fdText(w.fd)) >= 0; })
        .map(function (w) {
          return "<span class=\"nfr-fd\"><span class=\"mono\">" + esc(x.u.fdText(w.fd)) + "</span>" + (w.derived ? " (utledet)" : "") +
            " <span class=\"nf-pill nf-" + w.nf + "\">" + w.nf + "</span></span>";
        }).join(" ");
      var kn = boks.querySelectorAll(".nfr-valg button");
      Array.prototype.forEach.call(kn, function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-i") === String(i) ? "true" : "false"); });
      velgRing(x.r.nf);
    }
    boks.addEventListener("click", function (ev) {
      var b = ev.target.closest && ev.target.closest(".nfr-valg button");
      if (b && boks.contains(b)) vis(+b.getAttribute("data-i"));
    });
    vis(Math.min(opp.start || 0, res.length - 1));
    return { vis: vis, velgRing: velgRing, resultat: res };
  }
  IN.nfRinger = nfRinger;

  /* Plassholdere: <div data-nf-ringer="id"></div>. */
  nfRinger.tegn = function (rot) {
    var liste = (rot || document).querySelectorAll("[data-nf-ringer]:not([data-nf-ringer-tegnet])");
    Array.prototype.forEach.call(liste, function (h) {
      var id = h.getAttribute("data-nf-ringer"), o = IN.NF_RINGER[id];
      h.setAttribute("data-nf-ringer-tegnet", o ? "1" : "mangler");
      if (!o) { if (window.console) console.error("Ringoppsett mangler i IN.NF_RINGER: " + id); return; }
      try { nfRinger(h, o); } catch (e) { if (window.console) console.error("Normalformringer " + id + ": ", e); }
    });
  };
  function vakt() {
    nfRinger.tegn(document);
    if (!window.MutationObserver) return;
    var t = null;
    new MutationObserver(function () {
      if (t) return;
      t = setTimeout(function () { t = null; nfRinger.tegn(document); }, 0);
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", vakt);
    else vakt();
  }
})();
