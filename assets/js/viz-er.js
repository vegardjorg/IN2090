/* ============================================================
   IN2090 guide · viz-er.js
   ER-diagram i kursets notasjon (Chen / Elmasri–Navathe) som SVG, fra data (plan/format.md § 4).

   IN.vizEr(host, fig, opts) → <svg>
     entitet      rektangel (dobbelt = svak entitet)
     relasjon     rombe (dobbel = identifiserende relasjon)
     attributt    oval: understreket = nøkkel, stiplet understrek = svak nøkkel (feltet heter delvisNokkel),
                  dobbel oval = flerverdi, stiplet oval = utledbart attributt (feltet heter avledet),
                  deler = sammensatt (egne ovaler ut fra den)
     ledd         1 / N / M ved romben, dobbel strek = total deltakelse, rolle som liten tekst
     isa          UBRUKT og IKKE kursnotasjon: kurset tegner ikke ISA (grafisk symbol ukjent, F13 bruker bare
                  mengder og logikk, se plan/vranglaere.md A1/A6). Koden (sirkel med d/o, ⊂ på strekene) er
                  Elmasri-symbolikk og skal ikke tas i bruk på noen side.
   skisse: true på en entitet eller relasjon: bare en blek, stiplet plassholder (klassen er-skisse), uten forklaring.
                Blyantarket bruker det til å vise plassen som er satt av til det som ikke er tegnet ennå.
                Attributtene til en skisse tegnes ikke; strekene til en skisse-relasjon er enkle.
   Plassering: pos = [kolonne, rad] i et rutenett (desimaler er lov). Attributtene legges i den
   største ledige vinkelen rundt noden. attr.ang (grader, 0 = høyre, 90 = ned) overstyrer.
   opts: { cell: [bredde, høyde] (standard [230, 160]), title: "tilgjengelig navn",
           bounds: [x, y, b, h] (fast viewBox, f.eks. fra IN.vizEr.bounds(ferdigFigur)),
           fit: true (skaleres til bredden av forelderen, men ikke under fitMin, standard 0.7; da ruller figuren),
           tips: false (ingen forklaringer, der figuren selv er oppgaven) }
   Forklaringer: hver form, strek og hvert tall får en generell forklaring (data-tip, vist av IN.tips).
   Oppgavetips: fig.tips legger en forklaring fra en bestemt oppgave etter den generelle. Bare ren tekst.
     fig.tips = {
       "KUNDE":                  entitet eller relasjon (navn, ev. id),
       "BÅT.Eksemplar":          attributt (Eier.Attributt; eier = entitet eller relasjon),
       "KUNDE.Postadresse.Postnr": del av et sammensatt attributt (Eier.Helhet.Del, ellers Eier.Del),
       "TYPE|BÅT":               strek og tall mellom relasjonen og entiteten,
       "NABO|LAND|nabo":         samme, med rolle når entiteten står i begge ender
     }
     Verdien er en tekst, eller { fra: "ordrett fra oppgaveteksten" | ["…", "…"], grunn: "kort begrunnelse" },
     som vises som «Fra oppgaven: «…». Begrunnelse.» Sitatene skal være eksakte delstrenger av oppgaveteksten
     (fig.tipsFra = oppgavenøkkel, f.eks. "H2025-1.1"; sjekkes av plan/verktoy/sjekk-er-tips.js).
     Uten treff i fig.tips står den generelle forklaringen alene.
     fig.tips = false slår av alle forklaringer for figuren overalt (som opts.tips: false), for figurer som selv er oppgaven.
   Farger fra temaet (viz.css: .er-*). Klassisk script, lastes etter core.js.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  var NS = "http://www.w3.org/2000/svg";

  function s(tag, attrs, text) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) if (attrs[k] != null) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    return n;
  }
  function textW(t, size) { return String(t).length * (size || 13) * 0.6; }

  /* ---- Forklaringstekstene (enkle, kursets ord: plan/vranglaere.md) ---- */
  function navn(fig, id) { var e = (fig.entiteter || []).filter(function (x) { return x.id === id; })[0]; return e ? e.navn : id; }
  function liste(a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " og " + a[a.length - 1]; }
  var FIG = null;   // figuren som tegnes nå (tekstene slår opp entitetsnavn)
  function entTip(d) {
    if (d.svak) return "Svak entitet: " + d.navn + ". Har ingen nøkkel alene. Den identifiseres sammen med nøkkelen til en annen entitet (den identifiserende entiteten). Tegnes som dobbelt rektangel.";
    return "Entitet: " + d.navn + ". En type ting vi lagrer data om. Hver forekomst får sine egne verdier for attributtene. Tegnes som rektangel.";
  }
  function relTip(d) {
    var ents = (d.ledd || []).map(function (l) { return navn(FIG, l.entitet); });
    if (d.identifiserende) return "Identifiserende relasjon: " + d.navn + ". Kobler den svake entiteten til den identifiserende entiteten (" + liste(ents) + "), og gir den svake entiteten resten av nøkkelen. Tegnes som dobbel rombe.";
    var t = "Relasjon: " + d.navn + ". Kobler " + liste(ents) + ".";
    if (ents.length > 2) t += " Den har tre ledd, så den er en ternær relasjon.";
    if (ents.length === 2 && ents[0] === ents[1]) t += " Samme entitet i begge ender, med en rolle på hver strek.";
    return t + " Tegnes som rombe." + ((d.attr || []).length ? " Attributtene på romben beskriver selve koblingen." : "");
  }
  function attrTip(a, eier, helhet) {
    var t;
    if (a.nokkel) t = "Nøkkelattributt: " + a.navn + ". Understreket: verdien er unik, så den skiller forekomstene av " + eier + " fra hverandre.";
    else if (a.delvisNokkel) t = "Svak nøkkel: " + a.navn + ". Stiplet understrek: unik bare sammen med nøkkelen til den identifiserende entiteten.";
    else if (a.flerverdi) t = "Flerverdiattributt: " + a.navn + ". Dobbel oval: hver forekomst av " + eier + " kan ha flere verdier.";
    else if (a.avledet) t = "Avledet attributt: " + a.navn + ". Stiplet oval: kan regnes ut fra andre data, så det lagres ikke nødvendigvis.";
    else if (a.deler && a.deler.length) t = "Sammensatt attributt: " + a.navn + ". Består av delene " + liste(a.deler.map(function (x) { return x.navn; })) + ".";
    else t = "Attributt: " + a.navn + ". En egenskap ved " + eier + ".";
    if (helhet) t += " Del av det sammensatte attributtet " + helhet + ".";
    else if (!a.nokkel && !a.delvisNokkel) t += " Oval koblet til " + eier + ".";
    return t;
  }
  /* Oppgavetips fra fig.tips (se toppkommentaren): første nøkkel som finnes, vinner */
  function spesTekst(v) {
    if (v == null || v === "") return "";
    if (typeof v === "string") return v;
    var fra = [].concat(v.fra || []).filter(Boolean), t = "";
    if (fra.length) t = "Fra oppgaven: " + fra.map(function (q) { return "«" + q + "»"; }).join(" og ") + ".";
    if (v.grunn) t += (t ? " " : "") + v.grunn;
    return t;
  }
  function med(gen, keys) {
    var T = FIG && FIG.tips;
    if (T) for (var i = 0; i < keys.length; i++) {
      if (keys[i] && Object.prototype.hasOwnProperty.call(T, keys[i])) { var x = spesTekst(T[keys[i]]); return x ? gen + " " + x : gen; }
    }
    return gen;
  }
  function leddNokler(r, l) {
    var E = navn(FIG, l.entitet), k = [];
    if (l.rolle) k.push(r.navn + "|" + E + "|" + l.rolle, r.id + "|" + l.entitet + "|" + l.rolle);
    k.push(r.navn + "|" + E, r.id + "|" + l.entitet);
    return k;
  }
  function leddTip(r, l) {
    var E = navn(FIG, l.entitet), andre = (r.ledd || []).filter(function (x) { return x !== l; }).map(function (x) { return navn(FIG, x.entitet); });
    var t = "";
    if (l.kard) {
      var fra = andre.length > 1 ? "hver kombinasjon av " + liste(andre) : "hver forekomst av " + (andre[0] || E);
      t = l.kard === "1"
        ? l.kard + " ved " + E + ": " + fra + " er knyttet til høyst 1 " + E + " gjennom " + r.navn + ". "
        : l.kard + " ved " + E + ": " + fra + " kan være knyttet til mange " + E + " gjennom " + r.navn + ". ";
    }
    t += l.total
      ? "Dobbel strek: total deltakelse. Alle forekomster av " + E + " må være med i " + r.navn + "."
      : "Enkel strek: partiell deltakelse. En forekomst av " + E + " trenger ikke være med i " + r.navn + ".";
    if (l.rolle) t += " Rollen «" + l.rolle + "» sier hva " + E + " er i koblingen.";
    return t;
  }

  IN.vizEr = function (host, fig, opts) {
    if (typeof host === "string") host = IN.qs(host);
    opts = opts || {};
    FIG = fig;
    var cw = (opts.cell || [230, 160])[0], ch = (opts.cell || [230, 160])[1];
    var svg = s("svg", { class: "er-svg", role: "img", "aria-label": opts.title || "ER-diagram" });
    var gLines = s("g", { class: "er-lines" }), gShapes = s("g"), gLabels = s("g");
    svg.appendChild(gLines); svg.appendChild(gShapes); svg.appendChild(gLabels);
    var box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
    function grow(x0, y0, x1, y1) { box.x0 = Math.min(box.x0, x0); box.y0 = Math.min(box.y0, y0); box.x1 = Math.max(box.x1, x1); box.y1 = Math.max(box.y1, y1); }

    /* Forklaringer (opts.tips !== false): et usynlig lag øverst med data-tip per form og strek,
       vist av IN.tips (hover, fokus, trykk på mobil). Slås av der figuren er en oppgave (puggekort, mock, bank). */
    var TIPS = opts.tips !== false && fig.tips !== false && !!host, gHit = s("g", { class: "er-hits" }), hits = [];
    function hit(n, tip, fok) { if (!TIPS) return; n.setAttribute("class", "er-hit"); n.setAttribute("data-tip", tip); if (!fok) n.setAttribute("tabindex", "-1"); hits.push(n); }
    var nodes = {};
    function center(pos) { return [pos[0] * cw + cw / 2, pos[1] * ch + ch / 2]; }
    (fig.entiteter || []).forEach(function (e) {
      var c = center(e.pos || [0, 0]), w = Math.max(96, textW(e.navn, 14) + 28), h = 42;
      nodes[e.id] = { kind: "e", d: e, x: c[0], y: c[1], w: w, h: h, dirs: [] };
    });
    (fig.relasjoner || []).forEach(function (r) {
      var c = center(r.pos || [0, 0]), w = Math.max(110, textW(r.navn, 12) + 46), h = 60;
      nodes[r.id] = { kind: "r", d: r, x: c[0], y: c[1], w: w, h: h, dirs: [] };
    });

    /* Kant fra midten av en node til randen i retning (dx, dy) */
    function edgePoint(n, dx, dy) {
      var len = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / len, uy = dy / len, t;
      if (n.kind === "r") t = 1 / (Math.abs(ux) / (n.w / 2) + Math.abs(uy) / (n.h / 2));
      else if (n.kind === "a") t = 1 / Math.sqrt((ux * ux) / ((n.w / 2) * (n.w / 2)) + (uy * uy) / ((n.h / 2) * (n.h / 2)));
      else if (n.kind === "c") t = n.r;
      else t = Math.min(Math.abs(ux) > 1e-6 ? (n.w / 2) / Math.abs(ux) : Infinity, Math.abs(uy) > 1e-6 ? (n.h / 2) / Math.abs(uy) : Infinity);
      return [n.x + ux * t, n.y + uy * t];
    }
    function line(a, b, cls, dbl) {
      var p = edgePoint(a, b.x - a.x, b.y - a.y), q = edgePoint(b, a.x - b.x, a.y - b.y);
      if (!dbl) { gLines.appendChild(s("line", { x1: p[0], y1: p[1], x2: q[0], y2: q[1], class: cls || "er-line" })); return [p, q]; }
      var dx = q[0] - p[0], dy = q[1] - p[1], L = Math.sqrt(dx * dx + dy * dy) || 1, ox = -dy / L * 2.4, oy = dx / L * 2.4;
      [1, -1].forEach(function (k) { gLines.appendChild(s("line", { x1: p[0] + k * ox, y1: p[1] + k * oy, x2: q[0] + k * ox, y2: q[1] + k * oy, class: cls || "er-line" })); });
      return [p, q];
    }
    function ang(a, b) { return Math.atan2(b.y - a.y, b.x - a.x); }

    /* Relasjonsledd */
    (fig.relasjoner || []).forEach(function (r) {
      var rn = nodes[r.id];
      (r.ledd || []).forEach(function (l, li) {
        var en = nodes[l.entitet]; if (!en) return;
        // Rekursiv relasjon (samme entitet to ganger): bøy streken litt ut
        var same = (r.ledd || []).filter(function (x) { return x.entitet === l.entitet; }).length > 1;
        var target = en, source = rn, side = 1;
        if (same) {
          // Begge ender forskyves (entiteten ±26, romben ±14) så de to strekene og tallene skilles
          var off = li % 2 ? 26 : -26, dx = en.x - rn.x, dy = en.y - rn.y, L = Math.sqrt(dx * dx + dy * dy) || 1;
          target = { kind: "e", x: en.x - dy / L * off, y: en.y + dx / L * off, w: en.w, h: en.h };
          source = { kind: "r", x: rn.x - dy / L * off * 0.55, y: rn.y + dx / L * off * 0.55, w: rn.w, h: rn.h };
          side = off > 0 ? 1 : -1;
        }
        var pq = line(source, target, "er-line" + (r.skisse ? " er-skisse" : ""), !!l.total);
        if (TIPS && !r.skisse) {
          var tip = med(leddTip(r, l), leddNokler(r, l));
          hit(s("line", { x1: pq[0][0], y1: pq[0][1], x2: pq[1][0], y2: pq[1][1] }), tip);
        }
        rn.dirs.push(ang(rn, target)); en.dirs.push(ang(en, rn));
        var p = pq[0], q = pq[1], dx2 = q[0] - p[0], dy2 = q[1] - p[1], L2 = Math.sqrt(dx2 * dx2 + dy2 * dy2) || 1;
        var nx = -dy2 / L2 * side, ny = dx2 / L2 * side;
        if (l.kard) {
          var t = Math.min(22, L2 * 0.35), kx = p[0] + dx2 / L2 * t + nx * 10, ky = p[1] + dy2 / L2 * t + ny * 10;
          gLabels.appendChild(s("text", { x: kx, y: ky + 4, class: "er-kard", "text-anchor": "middle" }, l.kard));
          if (TIPS) hit(s("circle", { cx: kx, cy: ky, r: 10 }), med(leddTip(r, l), leddNokler(r, l)));
        }
        if (l.rolle) {
          var mx = (p[0] + q[0]) / 2 - nx * 11, my = (p[1] + q[1]) / 2 - ny * 11;
          gLabels.appendChild(s("text", { x: mx, y: my + 4, class: "er-rolle", "text-anchor": "middle" }, l.rolle));
        }
      });
    });

    /* ISA: ubrukt og ikke kursnotasjon (se toppkommentaren). Ikke ta i bruk. */
    (fig.isa || []).forEach(function (isa, i) {
      var sup = nodes[isa.super]; if (!sup) return;
      var subs = (isa.sub || []).map(function (id) { return nodes[id]; }).filter(Boolean);
      if (!subs.length) return;
      var ax = subs.reduce(function (a, n) { return a + n.x; }, 0) / subs.length, ay = subs.reduce(function (a, n) { return a + n.y; }, 0) / subs.length;
      var c = isa.pos ? center(isa.pos) : [(sup.x + ax) / 2, (sup.y + ay) / 2];
      var cn = { kind: "c", x: c[0], y: c[1], r: 13 };
      line(sup, cn, "er-line", !!isa.total);
      sup.dirs.push(ang(sup, cn));
      subs.forEach(function (sn) {
        var pq = line(cn, sn, "er-line", false);
        sn.dirs.push(ang(sn, cn));
        var mx = (pq[0][0] + pq[1][0]) / 2, my = (pq[0][1] + pq[1][1]) / 2, deg = Math.atan2(pq[1][1] - pq[0][1], pq[1][0] - pq[0][0]) * 180 / Math.PI;
        // ⊂ åpner seg mot underklassen
        gLabels.appendChild(s("text", { x: mx, y: my + 5, class: "er-subset", "text-anchor": "middle", transform: "rotate(" + (deg + 180) + " " + mx + " " + my + ")" }, "⊂"));
      });
      gShapes.appendChild(s("circle", { cx: c[0], cy: c[1], r: 13, class: "er-isa" }));
      var mark = isa.disjunkt === true ? "d" : isa.disjunkt === false ? "o" : "";
      if (mark) gLabels.appendChild(s("text", { x: c[0], y: c[1] + 5, class: "er-isa-t", "text-anchor": "middle" }, mark));
      grow(c[0] - 14, c[1] - 14, c[0] + 14, c[1] + 14);
    });

    /* Attributter i den største ledige vinkelen */
    function freeAngles(dirs, n) {
      if (!n) return [];
      var TAU = Math.PI * 2;
      if (!dirs.length) { var st = -Math.PI / 2; return range(n).map(function (i) { return st + TAU * i / n; }); }
      var ds = dirs.map(function (a) { return (a + TAU) % TAU; }).sort(function (a, b) { return a - b; });
      // Fordel attributtene på gapene etter størrelse
      var gaps = ds.map(function (a, i) { var b = i + 1 < ds.length ? ds[i + 1] : ds[0] + TAU; return { a: a, b: b, len: b - a, k: 0 }; });
      for (var j = 0; j < n; j++) {
        gaps.sort(function (x, y) { return y.len / (y.k + 1) - x.len / (x.k + 1); });
        gaps[0].k++;
      }
      var out = [];
      gaps.forEach(function (g) { for (var m = 1; m <= g.k; m++) out.push(g.a + g.len * m / (g.k + 1)); });
      return out;
    }
    function range(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }

    function drawAttr(a, x, y, parent, eier, helhet) {
      var w = Math.max(54, textW(a.navn, 12) + 22), h = 28;
      var an = { kind: "a", x: x, y: y, w: w, h: h };
      line(parent, an, "er-line", false);
      var cls = "er-attr" + (a.avledet ? " er-derived" : "");
      gShapes.appendChild(s("ellipse", { cx: x, cy: y, rx: w / 2, ry: h / 2, class: cls }));
      if (a.flerverdi) gShapes.appendChild(s("ellipse", { cx: x, cy: y, rx: w / 2 - 3.5, ry: h / 2 - 3.5, class: cls + " er-inner" }));
      var t = s("text", { x: x, y: y + 4, class: "er-attr-t" + (a.nokkel ? " er-key" : "") + (a.delvisNokkel ? " er-pkey" : ""), "text-anchor": "middle" }, a.navn);
      gLabels.appendChild(t);
      if (a.delvisNokkel) {
        var tw = textW(a.navn, 12);
        gLabels.appendChild(s("line", { x1: x - tw / 2, y1: y + 7, x2: x + tw / 2, y2: y + 7, class: "er-pkey-u" }));
      }
      grow(x - w / 2, y - h / 2, x + w / 2, y + h / 2);
      if (TIPS) hit(s("ellipse", { cx: x, cy: y, rx: w / 2, ry: h / 2 }),
        med(attrTip(a, eier, helhet), helhet ? [eier + "." + helhet + "." + a.navn, eier + "." + a.navn] : [eier + "." + a.navn]));
      return an;
    }
    function placeAttrs(n, attrs) {
      if (!attrs || !attrs.length) return;
      var auto = attrs.filter(function (a) { return a.ang == null; });
      var angles = freeAngles(n.dirs, auto.length), ai = 0;
      attrs.forEach(function (a, idx) {
        var th = a.ang != null ? a.ang * Math.PI / 180 : angles[ai++];
        var rx = n.w / 2 + 58, ry = n.h / 2 + 38;
        // Annenhver attributt litt lenger ut når det er mange
        if (attrs.length > 5 && idx % 2) { rx += 26; ry += 18; }
        var x = n.x + Math.cos(th) * rx, y = n.y + Math.sin(th) * ry;
        var an = drawAttr(a, x, y, n, n.d.navn);
        if (a.deler && a.deler.length) {
          // Delene på en rad på tvers av retningen ut fra forelderen. Avstanden velges etter ovalenes
          // bredde (vannrett) og høyde (loddrett), så de ikke dekker hverandre uansett retning.
          var k = a.deler.length, maxW = 0, H = 28;
          a.deler.forEach(function (sub) { maxW = Math.max(maxW, Math.max(54, textW(sub.navn, 12) + 22)); });
          var ux = Math.cos(th), uy = Math.sin(th), px = -uy, py = ux;
          var dist = Math.min(Math.abs(ux) > 1e-3 ? ((an.w + maxW) / 2 + 22) / Math.abs(ux) : Infinity,
                              Math.abs(uy) > 1e-3 ? (H + 30) / Math.abs(uy) : Infinity);
          var gap = Math.min(Math.abs(px) > 1e-3 ? (maxW + 10) / Math.abs(px) : Infinity,
                             Math.abs(py) > 1e-3 ? (H + 10) / Math.abs(py) : Infinity);
          a.deler.forEach(function (sub, si) {
            var o = (si - (k - 1) / 2) * gap, back = Math.abs(si - (k - 1) / 2) * 6;
            drawAttr(sub, x + ux * (dist - back) + px * o, y + uy * (dist - back) + py * o, an, n.d.navn, a.navn);
          });
        }
      });
    }

    /* Tegn nodene */
    Object.keys(nodes).forEach(function (id) {
      var n = nodes[id], d = n.d;
      var sk = d.skisse ? " er-skisse" : "";
      if (n.kind === "e") {
        gShapes.appendChild(s("rect", { x: n.x - n.w / 2, y: n.y - n.h / 2, width: n.w, height: n.h, class: "er-ent" + sk }));
        if (d.svak) gShapes.appendChild(s("rect", { x: n.x - n.w / 2 + 4, y: n.y - n.h / 2 + 4, width: n.w - 8, height: n.h - 8, class: "er-ent er-inner" + sk }));
        gLabels.appendChild(s("text", { x: n.x, y: n.y + 5, class: "er-ent-t" + sk, "text-anchor": "middle" }, d.navn));
        if (TIPS && !d.skisse) hit(s("rect", { x: n.x - n.w / 2, y: n.y - n.h / 2, width: n.w, height: n.h }), med(entTip(d), [d.navn, d.id]), true);
      } else {
        var pts = function (k) { return [[n.x, n.y - n.h / 2 + k], [n.x + n.w / 2 - k * 1.8, n.y], [n.x, n.y + n.h / 2 - k], [n.x - n.w / 2 + k * 1.8, n.y]].map(function (p) { return p.join(","); }).join(" "); };
        gShapes.appendChild(s("polygon", { points: pts(0), class: "er-rel" + sk }));
        if (d.identifiserende) gShapes.appendChild(s("polygon", { points: pts(5), class: "er-rel er-inner" + sk }));
        gLabels.appendChild(s("text", { x: n.x, y: n.y + 4, class: "er-rel-t" + sk, "text-anchor": "middle" }, d.navn));
        if (TIPS && !d.skisse) hit(s("polygon", { points: pts(0) }), med(relTip(d), [d.navn, d.id]), true);
      }
      grow(n.x - n.w / 2, n.y - n.h / 2, n.x + n.w / 2, n.y + n.h / 2);
    });
    Object.keys(nodes).forEach(function (id) { if (!nodes[id].d.skisse) placeAttrs(nodes[id], nodes[id].d.attr); });

    if (TIPS && hits.length) {
      // Former under, streker og tall over, så de smale strekene kan treffes også der de møter en form
      hits.sort(function (a, b) { var r = function (n) { return n.tagName === "line" ? 1 : n.tagName === "circle" ? 2 : 0; }; return r(a) - r(b); });
      hits.forEach(function (n) { gHit.appendChild(n); });
      svg.appendChild(gHit);
      if (IN.tips) IN.tips(svg);
    }
    if (!isFinite(box.x0)) { box = { x0: 0, y0: 0, x1: 100, y1: 40 }; }
    var pad = 12, vb = [box.x0 - pad, box.y0 - pad, box.x1 - box.x0 + pad * 2, box.y1 - box.y0 + pad * 2].map(function (v) { return Math.round(v); });
    svg._bounds = vb;
    if (!host) return svg;   // brukt av IN.vizEr.bounds
    if (opts.bounds) vb = opts.bounds;
    svg.setAttribute("viewBox", vb.join(" "));
    if (opts.fit) svg.setAttribute("width", "100%");   // skaleres ned til bredden av forelderen
    else svg.setAttribute("width", vb[2]);
    svg.style.maxWidth = vb[2] + "px";
    // fit krymper aldri under fitMin (standard 0.7, ca. 8 px tekst): smalere enn det ruller figuren
    // inni rammen i stedet for at teksten blir uleselig (erfaring fra IN2120, 27.11.2026).
    // fitMin: 0 krymper alltid til bredden (puggekortene, der sideveis rulling forstyrrer sveipet til neste kort).
    var fitMin = opts.fitMin != null ? +opts.fitMin : 0.7;
    if (opts.fit && fitMin > 0) svg.style.minWidth = Math.round(vb[2] * fitMin) + "px";
    var wrap = IN.el("div", { class: "er-wrap" + (opts.fit ? " er-fit" : "") });
    wrap.appendChild(svg);
    host.appendChild(wrap);
    if (opts.fit && IN.scrollFade) IN.scrollFade(wrap);
    return svg;
  };

  /* Fast ramme for steg-for-steg-visning: tegn den ferdige figuren én gang og bruk rammen på alle steg.
     var b = IN.vizEr.bounds(figFerdig);  …  IN.vizEr(host, figSteg, { bounds: b, fit: true }) */
  IN.vizEr.bounds = function (fig, opts) { return IN.vizEr(null, fig, opts)._bounds; };

  /* Marker det som er nytt siden forrige steg (stegspillere): forrige = nøklene fra kallet før
     (null på første steg, da markeres ingenting). Returnerer nøklene for dette steget.
     Nøkkel = tekst + løpenummer, så to attributter som heter «Navn» skilles. */
  IN.vizEr.markNy = function (svg, forrige) {
    if (!svg) return [];
    var tall = {}, keys = [];
    function num(n, a) { return parseFloat(n.getAttribute(a)) || 0; }
    function inni(sh, x, y) {
      var t = sh.tagName.toLowerCase();
      if (t === "rect") return x >= num(sh, "x") && x <= num(sh, "x") + num(sh, "width") && y >= num(sh, "y") && y <= num(sh, "y") + num(sh, "height");
      if (t === "ellipse") { var dx = (x - num(sh, "cx")) / (num(sh, "rx") || 1), dy = (y - num(sh, "cy")) / (num(sh, "ry") || 1); return dx * dx + dy * dy <= 1; }
      var p = (sh.getAttribute("points") || "").trim().split(/\s+/).map(function (q) { return q.split(",").map(Number); });
      var xs = p.map(function (q) { return q[0]; }), ys = p.map(function (q) { return q[1]; });
      return x >= Math.min.apply(null, xs) && x <= Math.max.apply(null, xs) && y >= Math.min.apply(null, ys) && y <= Math.max.apply(null, ys);
    }
    var shapes = Array.prototype.slice.call(svg.querySelectorAll("rect.er-ent:not(.er-skisse), polygon.er-rel:not(.er-skisse), ellipse.er-attr"));
    Array.prototype.forEach.call(svg.querySelectorAll("text.er-ent-t, text.er-rel-t, text.er-attr-t, text.er-kard"), function (t) {
      if (t.classList.contains("er-skisse")) return;   // skissen (skisse: true) er ikke tegnet ennå
      var k = t.textContent;
      // kardinaliteter («1», «N») skilles på plassen, siden nodene står fast mellom stegene
      if (t.classList.contains("er-kard")) k += "@" + Math.round(num(t, "x") / 6) + "," + Math.round(num(t, "y") / 6);
      else { tall[k] = (tall[k] || 0) + 1; k += "#" + tall[k]; }
      keys.push(k);
      if (!forrige || forrige.indexOf(k) >= 0) return;
      t.classList.add("er-ny-t");
      var x = num(t, "x"), y = num(t, "y") - 4;
      shapes.forEach(function (sh) { if (inni(sh, x, y)) sh.classList.add("er-ny"); });
    });
    return keys;
  };

  if (IN.registerEngine) IN.registerEngine("er", { viz: "vizEr", file: "assets/js/viz-er.js", host: "er-host", customInput: false });
})();
