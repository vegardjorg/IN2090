/* ============================================================
   IN2090 guide · blyantark.js
   «Blyantarket»: et hvitt eksamensark med hele oppgaveteksten (satt som i eksamens-PDF-en), der en blyant jobber seg gjennom teksten steg for steg.
   Den ringer inn ting, streker under ord, skriver korte notater i margen og haker av det som er tegnet.
   Ved siden av (eller under) vokser ER-diagrammet i takt med arket (IN.vizEr). Stegene spilles med IN.stepPlayer.

   Bruk i en side:
     var ba = IN.blyantArk(host, data, opts?)   → { el, player, goto(i), lukk? }
   Bruk som eget vindu (modal med lukkeknapp, Esc og fokusfelle, nesten hele skjermen):
     var v = IN.blyantArk.popup(data)            → { lukk(), ark }   (data.startSteg velger første steg)
     Eksempel fra en ER-gjennomgang (f.eks. knappen «Se det på papir» ved erSteg nr. k i eksamen-h2025-del1.html):
       IN.blyantArk.popup(Object.assign({}, IN.BLYANT.h2025er, { startSteg: IN.blyantArk.stegFor(IN.BLYANT.h2025er, k) }));
     Krever at core.js, stepplayer.js, viz-er.js, blyantark.js og datafila (f.eks. data-blyant-h2025.js) er lastet,
     og assets/css/blyantark.css.

   data = {
     tittel?    overskrift i vinduet og navnet på arket (standard «Oppgaveteksten»)
     tekst      html (<p>…</p>, f.eks. fra eksamensbanken) eller ren tekst (blank linje = nytt avsnitt)
     kilde      kildelinje nederst på arket (eksamenstekst kan stå ordrett med kilde)
    hode?      { tittel?, del?, oppgave? }: tittel øverst (som eksamenssettets tittel), delens og oppgavens overskrift,
               satt som i eksamens-PDF-en. Står utenfor teksten blyanten søker i, så ref-ene påvirkes ikke.
     steg: [{
       id?      kort navn (startSteg kan være id eller indeks)
       tag      overskrift i forklaringen
       tekst    forklaring (html), eli5? og teknisk? gir egne nivåer (IN.level, som i side-h2025.js)
       merk: [{ ref: "eksakt delstreng av teksten", inni?: "lengre delstreng som ref ligger i", nr?: forekomst (0 = første),
                type: "entitet" | "svak" | "attributt" | "nokkel" | "svaknokkel" | "relasjon" | "kard" | "huske" | "kryss" | "notat",
                notat?: "kort tekst i margen" }]
         entitet    blå boks rundt ordet (som rektangelet i ER)          svak        dobbel boks (svak entitet)
         attributt  enkel strek under                                     nokkel      tykk rød strek under, «KN» i margen
         svaknokkel stiplet strek under (som svak nøkkel i ER)            relasjon    grønn løkke rundt ordene
         kard       oransje bølgestrek under (tall og strek)              huske       tynn grå strek under
         kryss      hake i venstre marg og svak gjennomstreking (delen er tegnet)
         notat      bare et notat i margen, ved linja der ref står
       fig?     ER-figuren så langt (formatet i viz-er.js). Mangler den, står «Ingenting tegnet ennå».
       fot?     { linjer?: ["håndskrevet linje", …], skisse?: true }: skrives nederst på arket, under teksten, og blir stående
                i senere steg (svakere). skisse tegner et lite kart over data.skisse: boks per entitet, liten rombe per
                relasjon og streker mellom (planen for arket før du tegner).
       erSteg?  indeks i en annen ER-gjennomgang som steget svarer til (brukes av stegFor)
     }],
     figTittel? tilgjengelig navn på figuren
     skisse?    hele skjelettet (ER-figur med alle entiteter og relasjoner; attributtene brukes ikke). Fra steg skisseFra
                (indeks eller id) står det som ikke er tegnet ennå, blekt og stiplet i figuren (skisse: true i viz-er.js), og
                alle figurene får samme ramme (IN.vizEr.bounds av den siste figuren), så ingenting flytter seg.
     skisseKort? { ENTITETID: "kort navn" } i minikartet i foten (f.eks. ORDRE for ARBEIDSORDRE)
     startSteg? indeks eller id (popup og opts)
   }
   opts = { startSteg?, popup? (intern), fullskjerm? (stegspillerens fullskjermknapp, standard av), speed? (ms per steg i
            «Spill av», standard 5200), stor? (funksjon: knappen «Åpne stort» kaller den; standard åpner popup med samme data) }

   Merkene i gjeldende steg tegnes som en blyant (SVG-strek med stroke-dasharray/-dashoffset), én etter én. Strekene
   er litt ujevne, med fast frø, så de ser like ut hver gang. Merker fra tidligere steg står svakere. Med
   prefers-reduced-motion vises sluttilstanden uten animasjon. Arket tegnes på nytt (uten animasjon) når bredden endres.
   Klassisk script, lastes etter core.js, stepplayer.js og viz-er.js.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  var NS = "http://www.w3.org/2000/svg";
  var teller = 0;

  function el() { return IN.el.apply(null, arguments); }
  function s(tag, attrs) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) if (attrs[k] != null) n.setAttribute(k, attrs[k]);
    return n;
  }
  function rolig() { return !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); }
  function esc(t) { return String(t).replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); }
  function somHtml(t) {
    t = String(t || "");
    if (/<[a-z][\s\S]*>/i.test(t)) return t;
    return t.split(/\n\s*\n/).map(function (p) { return "<p>" + esc(p.trim()) + "</p>"; }).join("");
  }
  function feil(navn, e) { if (window.console) console.error("[blyantark] " + navn, e); }

  /* ---------- Fast frø: samme ujevne strek hver gang ---------- */
  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function fro(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- Håndtegnede streker ---------- */
  function f1(v) { return Math.round(v * 10) / 10; }
  // Glatt kurve gjennom punktene (Catmull-Rom → kubisk Bézier)
  function glatt(p, start) {
    if (!p.length) return "";
    var d = (start === false ? "L" : "M") + f1(p[0][0]) + " " + f1(p[0][1]);
    for (var i = 0; i < p.length - 1; i++) {
      var p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
      d += " C" + f1(p1[0] + (p2[0] - p0[0]) / 6) + " " + f1(p1[1] + (p2[1] - p0[1]) / 6) + " " +
        f1(p2[0] - (p3[0] - p1[0]) / 6) + " " + f1(p2[1] - (p3[1] - p1[1]) / 6) + " " + f1(p2[0]) + " " + f1(p2[1]);
    }
    return d;
  }
  // Punkter langs en litt skjelvende linje fra a til b
  function linjePkt(a, b, rnd, amp) {
    var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy) || 1;
    var n = Math.max(2, Math.round(L / 16)), nx = -dy / L, ny = dx / L, p = [], drift = (rnd() - 0.5) * amp;
    for (var i = 0; i <= n; i++) {
      var t = i / n, o = (i === 0 || i === n) ? (rnd() - 0.5) * amp * 0.6 : (rnd() - 0.5) * amp + drift * Math.sin(Math.PI * t);
      p.push([a[0] + dx * t + nx * o, a[1] + dy * t + ny * o]);
    }
    return p;
  }
  function strek(x0, y, x1, rnd, amp) {
    // litt skrå og med små overheng i endene, som en hånd
    var skj = (rnd() - 0.5) * 1.6;
    return glatt(linjePkt([x0 - 2 - rnd() * 2, y + skj], [x1 + 1 + rnd() * 3, y - skj], rnd, amp == null ? 1.3 : amp));
  }
  function boks(r, rnd, pad) {
    var x0 = r.x - pad - rnd() * 1.5, y0 = r.y - pad * 0.55 - rnd(), x1 = r.x + r.w + pad + rnd() * 1.5, y1 = r.y + r.h + pad * 0.55 + rnd();
    var hj = [[x0, y0 + 1.5], [x1, y0 - 0.5], [x1 + 0.5, y1], [x0 - 0.5, y1 + 0.5], [x0 + 5, y0 + 0.5]];
    var p = [];
    for (var i = 0; i < hj.length - 1; i++) {
      var seg = linjePkt(hj[i], hj[i + 1], rnd, 1.1);
      if (i) seg.shift();
      p = p.concat(seg);
    }
    return glatt(p);
  }
  function lokke(r, rnd) {
    var cx = r.x + r.w / 2, cy = r.y + r.h / 2, rx = r.w / 2 + 9, ry = r.h / 2 + 5;
    var a0 = -2.4 + rnd() * 0.5, n = 34, p = [];
    for (var i = 0; i <= n + 4; i++) {
      var t = i / n, a = a0 + t * Math.PI * 2, k = 1 + (rnd() - 0.5) * 0.04 + t * 0.05;
      p.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
    }
    return glatt(p);
  }
  function bolge(x0, y, x1, rnd) {
    var p = [], bolgL = 7, amp = 1.9;
    for (var x = x0 - 1; x <= x1 + 2; x += bolgL / 4) p.push([x, y + Math.sin((x - x0) / bolgL * Math.PI * 2) * amp + (rnd() - 0.5) * 0.5]);
    return glatt(p);
  }
  function hake(x, y, rnd) {
    var j = function () { return (rnd() - 0.5) * 1.4; };
    return glatt([[x + j(), y + 7 + j()], [x + 4 + j(), y + 12 + j()], [x + 6, y + 13], [x + 16 + j(), y - 1 + j()]]);
  }

  /* ---------- Finn delstrenger i teksten ---------- */
  function tekstKart(rot) {
    var noder = [], str = "", w = document.createTreeWalker(rot, NodeFilter.SHOW_TEXT, null, false), n;
    while ((n = w.nextNode())) { noder.push({ n: n, s: str.length }); str += n.nodeValue; }
    return { noder: noder, str: str };
  }
  function finnIndeks(str, sub, nr, fra) {
    var i = (fra || 0) - 1, k = -1;
    do { i = str.indexOf(sub, i + 1); if (i < 0) return -1; k++; } while (k < (nr || 0));
    return i;
  }
  // Returnerer [start, slutt] i den samlede teksten, eller null
  function finn(kart, m) {
    var str = kart.str, i;
    if (m.inni) {
      var j = finnIndeks(str, m.inni, m.nr || 0, 0);
      if (j < 0) return null;
      i = str.indexOf(m.ref, j);
      if (i < 0 || i + m.ref.length > j + m.inni.length) return null;
    } else {
      i = finnIndeks(str, m.ref, m.nr || 0, 0);
      if (i < 0) return null;
    }
    return [i, i + m.ref.length];
  }
  function posisjon(kart, idx, slutt) {
    var no = kart.noder;
    for (var k = 0; k < no.length; k++) {
      var a = no[k].s, b = a + no[k].n.nodeValue.length;
      if (idx < b || (slutt && idx === b)) return [no[k].n, idx - a];
    }
    var siste = no[no.length - 1];
    return [siste.n, siste.n.nodeValue.length];
  }
  // Ett rektangel per linje (relativt til arket)
  function linjeRekt(kart, span, base) {
    var a = posisjon(kart, span[0], false), b = posisjon(kart, span[1], true), r = document.createRange();
    r.setStart(a[0], a[1]); r.setEnd(b[0], b[1]);
    var ut = [];
    Array.prototype.forEach.call(r.getClientRects(), function (q) {
      if (q.width < 1 || q.height < 1) return;
      var x = q.left - base.left, y = q.top - base.top, siste = ut[ut.length - 1];
      if (siste && Math.abs(siste.y - y) < 4 && x <= siste.x + siste.w + 3) {   // samme linje: slå sammen
        var x1 = Math.max(siste.x + siste.w, x + q.width);
        siste.x = Math.min(siste.x, x); siste.w = x1 - siste.x; siste.h = Math.max(siste.h, q.height);
      } else ut.push({ x: x, y: y, w: q.width, h: q.height });
    });
    return ut;
  }

  var STANDARD_NOTAT = { nokkel: "KN", svaknokkel: "svak nøkkel", svak: "svak!" };

  /* ================================================================ motoren */
  IN.blyantArk = function (host, data, opts) {
    if (typeof host === "string") host = IN.qs(host);
    opts = opts || {};
    data = data || {};
    var steg = data.steg || [];
    var uid = "ba" + (++teller);
    var root = el("div", { class: "ba-root" + (opts.popup ? " ba-pop" : "") });

    /* Tegnforklaring: samme strektyper som på arket (farge er aldri eneste kjennetegn) */
    var forkl = el("ul", { class: "ba-forkl small", "aria-label": "Slik merker blyanten" });
    [["entitet", "boks", "ting (entitet)"], ["attributt", "strek", "egenskap (attributt)"], ["nokkel", "strek", "nøkkel, «KN» i margen"],
     ["relasjon", "lokke", "kobling (relasjon)"], ["kard", "bolge", "tall og strek"], ["kryss", "hake", "tegnet, kan krysses av"]].forEach(function (f) {
      var sv = s("svg", { class: "ba-forkl-svg", viewBox: "0 0 34 18", width: 34, height: 18, "aria-hidden": "true" }), rnd = fro(hash(f[0]));
      var d = f[1] === "boks" ? boks({ x: 6, y: 5, w: 22, h: 8 }, rnd, 3) : f[1] === "lokke" ? lokke({ x: 8, y: 6, w: 18, h: 6 }, rnd)
        : f[1] === "bolge" ? bolge(4, 12, 30, rnd) : f[1] === "hake" ? hake(9, 2, rnd) : strek(5, 13, 29, rnd);
      sv.appendChild(s("path", { d: d, class: "ba-m ba-" + f[0] }));
      forkl.appendChild(el("li", {}, [sv, el("span", { text: f[2] })]));
    });

    /* Arket: tekst, et SVG-lag for strekene og et lag for notatene i margen */
    var tekstEl = el("div", { class: "ba-tekst" });
    tekstEl.innerHTML = somHtml(data.tekst);
    var svg = s("svg", { class: "ba-svg", "aria-hidden": "true", focusable: "false" });
    var filt = s("filter", { id: uid + "-grafitt", x: "-5%", y: "-20%", width: "110%", height: "140%" });
    filt.appendChild(s("feTurbulence", { type: "fractalNoise", baseFrequency: "0.9", numOctaves: "1", seed: "3", result: "st" }));
    filt.appendChild(s("feDisplacementMap", { in: "SourceGraphic", in2: "st", scale: "1.6" }));
    var defs = s("defs", {}); defs.appendChild(filt); svg.appendChild(defs);
    var lag = s("g", { filter: "url(#" + uid + "-grafitt)" }); svg.appendChild(lag);
    var notater = el("div", { class: "ba-notater", "aria-hidden": "true" });
    var hd = data.hode || {};
    var hode = (hd.tittel || hd.del || hd.oppgave) ? el("div", { class: "ba-hode" }, [
      hd.tittel ? el("p", { class: "ba-h-tittel", text: hd.tittel }) : null,
      hd.del ? el("p", { class: "ba-h-del", text: hd.del }) : null,
      hd.oppgave ? el("p", { class: "ba-h-oppg", text: hd.oppgave }) : null
    ]) : null;
    var fotEl = el("div", { class: "ba-fot", "aria-hidden": "true" });
    var side = el("div", { class: "ba-side", lang: "nb" }, [hode, tekstEl, fotEl, svg, notater,
      data.kilde ? el("p", { class: "ba-kilde", text: data.kilde }) : null]);
    var vindu = el("div", { class: "ba-vindu", tabindex: "0", role: "region", "aria-label": (data.tittel || "Oppgaveteksten") + " på arket" }, [side]);
    var figur = el("div", { class: "ba-fig" });
    var scene = el("div", { class: "ba-scene" }, [
      el("div", { class: "ba-arkkol" }, [vindu]),
      el("div", { class: "ba-figkol" }, [el("p", { class: "ba-figtit small", text: "Diagrammet så langt" }), figur])
    ]);
    var live = el("p", { class: "ba-sr ba-live", "aria-live": "polite" });

    var verktoy = el("div", { class: "ba-verktoy" }, [forkl]);
    if (!opts.popup) {
      var stor = el("button", { class: "btn sm ba-stor", type: "button", html: "<span aria-hidden=\"true\">⛶</span> Åpne stort",
        title: "Åpne arket og diagrammet i et stort vindu",
        onclick: function () {
          var fra = player ? player.index : 0;
          if (opts.stor) opts.stor(fra);
          else IN.blyantArk.popup(Object.assign({}, data, { startSteg: fra }));
        } });
      verktoy.appendChild(stor);
    }
    root.appendChild(verktoy);
    var spHost = el("div", { class: "ba-spiller" });
    root.appendChild(spHost);
    root.appendChild(live);
    host.appendChild(root);

    /* Bredt oppsett (ark og figur side om side) bare når det er god plass */
    // (960: også i fanen på vanlig skjerm, så forklaringen under får plass i samme skjermbilde)
    function bredde() { root.classList.toggle("ba-bred", root.clientWidth >= 960); }

    /* ---------- Tegn arket for steg idx ---------- */
    var visIdx = -1, ventAnim = null, sistNokkel = "", fotIdx = null, fotTid = 0;
    /* Foten under teksten (steg.fot): håndskrevne linjer og ev. en liten skisse av boksene (fot.skisse).
       Bygges bare når steget skifter, så høyden står fast mens blyanten tegner. */
    function byggFot(idx, anim) {
      if (fotIdx === idx) return;
      fotIdx = idx; fotTid = 0;
      IN.clear(fotEl);
      var tid = 0;
      for (var si = 0; si <= idx && si < steg.length; si++) {
        var ft = steg[si].fot;
        if (!ft) continue;
        var naa = si === idx, blokk = el("div", { class: "ba-fot-blokk" + (naa ? " ba-naa" : " ba-gml") });
        (ft.linjer || []).forEach(function (t) {
          var l = el("p", { class: "ba-notat ba-fot-linje", text: t });
          if (naa && anim) { l.style.animation = "ba-skriv 900ms ease-out " + tid + "ms both"; tid += 650; }
          blokk.appendChild(l);
        });
        if (ft.skisse) blokk.appendChild(el("div", { class: "ba-fot-skisse", "data-steg": si }));
        fotEl.appendChild(blokk);
      }
      if (anim) fotTid = tid;
    }
    // Minikartet i foten: boks per entitet, liten rombe per relasjon, streker mellom (fra data.skisse)
    function tegnFotSkisse(base, sti, notat) {
      var sk = data.skisse;
      Array.prototype.forEach.call(fotEl.querySelectorAll(".ba-fot-skisse"), function (omr) {
        if (!sk) return;
        var si = +omr.getAttribute("data-steg"), naa = si === visIdx;
        var r = omr.getBoundingClientRect(), ox = r.left - base.left, oy = r.top - base.top, W = r.width, H = r.height;
        var alle = (sk.entiteter || []).concat(sk.relasjoner || []);
        var cs = alle.map(function (n) { return n.pos[0]; }), rs = alle.map(function (n) { return n.pos[1]; });
        var c0 = Math.min.apply(null, cs), c1 = Math.max.apply(null, cs), r0 = Math.min.apply(null, rs), r1 = Math.max.apply(null, rs);
        var px = 34, py = 12;
        function xy(p) { return [ox + px + (c1 > c0 ? (p[0] - c0) / (c1 - c0) : .5) * (W - 2 * px), oy + py + (r1 > r0 ? (p[1] - r0) / (r1 - r0) : .5) * (H - 2 * py)]; }
        var kort = data.skisseKort || {}, bokser = {};
        (sk.entiteter || []).forEach(function (e) {
          var c = xy(e.pos), n = notat(kort[e.id] || e.navn, 0, "entitet", naa);
          n.classList.add("ba-fot-navn"); n.style.maxWidth = "none";
          var bw = n.offsetWidth, bh = n.offsetHeight;
          n.style.left = (c[0] - bw / 2) + "px"; n.style.top = (c[1] - bh / 2) + "px";
          bokser[e.id] = { x: c[0] - bw / 2, y: c[1] - bh / 2, w: bw, h: bh };
          var rnd = fro(hash("fot|" + e.id));
          sti(boks(bokser[e.id], rnd, 3), "entitet", 0, naa);
          if (e.svak) sti(boks(bokser[e.id], rnd, 6), "entitet", 0, naa);
        });
        (sk.relasjoner || []).forEach(function (rl) {
          var c = xy(rl.pos), rnd = fro(hash("fot|" + rl.id)), d = 5;
          sti(glatt([[c[0], c[1] - d], [c[0] + d * 1.5, c[1]], [c[0], c[1] + d], [c[0] - d * 1.5, c[1]], [c[0], c[1] - d]]), "relasjon", 0, naa);
          (rl.ledd || []).forEach(function (l) {
            var b = bokser[l.entitet]; if (!b) return;
            var bx = b.x + b.w / 2, by = b.y + b.h / 2, dx = c[0] - bx, dy = c[1] - by, L = Math.sqrt(dx * dx + dy * dy) || 1;
            var tb = Math.min(Math.abs(dx) > .1 ? (b.w / 2 + 5) / Math.abs(dx) : 9, Math.abs(dy) > .1 ? (b.h / 2 + 4) / Math.abs(dy) : 9);
            var tr = (d * 1.6) / L;
            if (tb + tr >= 1) return;
            sti(glatt(linjePkt([bx + dx * tb, by + dy * tb], [c[0] - dx * tr, c[1] - dy * tr], rnd, .9)), "relasjon", 0, naa);
          });
        });
      });
    }
    function tegnArk(idx, tving) {
      var w = side.clientWidth;
      if (!w || !side.offsetParent) return;
      byggFot(idx, ventAnim === idx && !rolig());
      var nokkel = idx + "|" + w + "|" + Math.round(side.clientHeight);
      if (!tving && nokkel === sistNokkel && ventAnim !== idx) return;
      sistNokkel = nokkel;
      var anim = ventAnim === idx && !rolig();
      ventAnim = null;
      while (lag.firstChild) lag.removeChild(lag.firstChild);
      IN.clear(notater);
      svg.setAttribute("width", w); svg.setAttribute("height", side.scrollHeight);
      svg.setAttribute("viewBox", "0 0 " + w + " " + side.scrollHeight);
      var base = side.getBoundingClientRect(), kart = tekstKart(tekstEl);
      var tl = tekstEl.offsetLeft, tr = tl + tekstEl.offsetWidth;
      var margX = tr + 10, margW = Math.max(30, w - margX - 4);
      var forsteY = null, tid = anim ? fotTid : 0, mangler = [], rask = false;

      function animer(node, dur, erTekst) {
        if (!anim) return;
        node.style.animation = (erTekst ? "ba-skriv " : "ba-tegn ") + dur + "ms ease-out " + tid + "ms both";
        tid += dur * (erTekst ? 0.6 : rask ? 0.45 : 0.75);
      }
      function sti(d, cls, i, naa) {
        var p = s("path", { d: d, class: "ba-m ba-" + cls + (naa ? " ba-naa" : " ba-gml") });
        lag.appendChild(p);
        if (naa && anim) {
          var L = 0;
          try { L = p.getTotalLength(); } catch (e) { L = 200; }
          p.style.strokeDasharray = L + " " + (L + 4);
          p.style.strokeDashoffset = L;
          // Gjennomstreking og haker går fort, så et steg er ferdig tegnet på noen få sekunder
          var tak = rask ? 160 : cls === "stryk" ? 360 : cls === "hake" ? 240 : 720;
          animer(p, cls === "svaknokkel" ? 80 : Math.round(Math.min(tak, 200 + L * 1.3)));
        }
        return p;
      }
      // Notatene lages i tegnerekkefølge (for animasjonen), men plasseres etter linja de hører til:
      // sortert ovenfra og ned, og et notat som ville dekket det forrige, flyttes litt ned.
      var notatListe = [];
      function notat(tekst, y, type, naa) {
        var n = el("span", { class: "ba-notat ba-n-" + type + (naa ? " ba-naa" : " ba-gml"), text: tekst });
        n.style.left = margX + "px"; n.style.maxWidth = margW + "px";
        notater.appendChild(n);
        notatListe.push({ n: n, y: y, k: notatListe.length });
        if (naa) animer(n, 420, true);
        return n;
      }
      // Hakene i venstre marg: én hake per linje (flere setninger som begynner på samme linje deler den)
      var hakeLinjer = [];
      function nyHakeLinje(y) {
        for (var i = 0; i < hakeLinjer.length; i++) if (Math.abs(hakeLinjer[i] - y) < 10) return false;
        hakeLinjer.push(y);
        return true;
      }

      for (var si = 0; si <= idx && si < steg.length; si++) {
        var naa = si === idx;
        (steg[si].merk || []).forEach(function (m, mi) {
          var span = finn(kart, m);
          if (!span) { mangler.push(m.ref); return; }
          var rekt = linjeRekt(kart, span, base);
          if (!rekt.length) return;
          var rnd = fro(hash(si + "|" + mi + "|" + m.type + "|" + m.ref));
          var y0 = rekt[0].y;
          if (naa && forsteY == null) forsteY = y0;
          rekt.forEach(function (r) {
            var bunn = r.y + r.h - 2;
            switch (m.type) {
              case "entitet": sti(boks(r, rnd, 3), "entitet", mi, naa); break;
              case "svak": sti(boks(r, rnd, 3), "entitet", mi, naa); sti(boks(r, rnd, 7), "entitet", mi, naa); break;
              case "attributt": sti(strek(r.x, bunn, r.x + r.w, rnd), "attributt", mi, naa); break;
              case "nokkel": sti(strek(r.x, bunn, r.x + r.w, rnd), "nokkel", mi, naa); break;
              case "svaknokkel":
                // stiplet: korte stykker, tegnet etter hverandre
                for (var x = r.x - 1; x < r.x + r.w; x += 9) sti(strek(x + 2, bunn, Math.min(x + 7, r.x + r.w + 1), rnd, 0.6), "svaknokkel", mi, naa);
                break;
              case "relasjon": sti(lokke(r, rnd), "relasjon", mi, naa); break;
              case "kard": sti(bolge(r.x, bunn + 1, r.x + r.w, rnd), "kard", mi, naa); break;
              case "huske": sti(strek(r.x, bunn, r.x + r.w, rnd, 0.9), "huske", mi, naa); break;
              case "kryss": sti(strek(r.x, r.y + r.h * 0.55, r.x + r.w, rnd, 0.8), "stryk", mi, naa); break;
              default: break;
            }
          });
          if (m.type === "kryss") {
            if (nyHakeLinje(y0)) sti(hake(Math.max(2, tl - 26), y0 + 2, rnd), "hake", mi, naa);
          }
          var nt = m.notat || (m.type !== "kryss" ? STANDARD_NOTAT[m.type] : "");
          if (nt) notat(nt, y0, m.type === "notat" ? "notat" : m.type, naa);
        });
      }
      var iTekst = notatListe.length;
      rask = true;   // minikartet har mange små streker: tegn dem fort
      tegnFotSkisse(base, sti, notat);
      rask = false;
      notatListe = notatListe.slice(0, iTekst);   // navnene i minikartet står fast, de skal ikke flyttes som margnotater
      notatListe.sort(function (a, b) { return a.y - b.y || a.k - b.k; });
      var bunnH = -Infinity;
      notatListe.forEach(function (o) {
        var yy = Math.max(o.y - 3, bunnH + 1);
        o.n.style.top = yy + "px";
        bunnH = yy + o.n.offsetHeight;
      });
      if (mangler.length) feil("fant ikke i teksten", mangler);
      if (steg[idx] && steg[idx].fot) forsteY = fotEl.offsetTop;   // steg med fot: vis foten

      // Rull arket så det nye står i synet
      if (forsteY != null && vindu.scrollHeight > vindu.clientHeight + 4) {
        var mal = Math.max(0, forsteY + side.offsetTop - vindu.clientHeight * 0.28);
        if (Math.abs(vindu.scrollTop - mal) > 8) {
          if (anim && vindu.scrollTo) vindu.scrollTo({ top: mal, behavior: "smooth" });
          else vindu.scrollTop = mal;
        }
      }
    }

    /* ---------- Figuren ---------- */
    function harFig(f) { return f && ((f.entiteter || []).length || (f.relasjoner || []).length); }
    // Skissen (data.skisse) står blekt bak fra steg data.skisseFra: det som ikke er tegnet ennå, vises som plassholder
    var skisseFra = data.skisse ? IN.blyantArk.indeks(data, data.skisseFra) : Infinity, ramme = null;
    function figFor(i) {
      var f = steg[i] && steg[i].fig;
      if (i < skisseFra || !data.skisse) return f;
      return IN.blyantArk.medSkisse(f, data.skisse);
    }
    function rammeFor(i) {
      if (i < skisseFra || !IN.vizEr.bounds) return null;
      if (!ramme) {
        var siste = null;
        for (var k = steg.length - 1; k >= 0 && !siste; k--) if (harFig(steg[k].fig)) siste = k;
        try { ramme = IN.vizEr.bounds(figFor(siste != null ? siste : skisseFra)); } catch (e) { feil("bounds", e); }
      }
      return ramme;
    }
    function tegnFig(i, maaler) {
      IN.clear(figur);
      var f = figFor(i);
      if (!harFig(f)) { figur.appendChild(el("p", { class: "ba-tom small muted", text: "Ingenting tegnet ennå. Først leser vi." })); return; }
      var svgF = IN.vizEr(figur, f, { fit: true, fitMin: 0.55, bounds: rammeFor(i), title: (data.figTittel || "ER-diagrammet") + " etter steg " + (i + 1) });
      if (!(svgF && svgF.nodeType)) svgF = figur.querySelector("svg");
      if (svgF && svgF.querySelector(".er-skisse")) {
        var ingen = !harFig(steg[i].fig);
        figur.appendChild(el("p", { class: "ba-skissenote small", text: ingen
          ? "Bare en skisse: boksene står der de skal, men ingenting er tegnet ennå."
          : "Stiplet og blekt: plassen er satt av, men delen er ikke tegnet ennå." }));
      }
      var forr = i > 0 ? figFor(i - 1) : null;
      if (IN.vizEr.markNy && harFig(forr) && svgF) {
        try { IN.vizEr.markNy(svgF, IN.vizEr.markNy(IN.vizEr(null, forr), null)); } catch (e) { feil("markNy", e); }
      }
      // Smal figur som ruller sideveis: rull så det nye er midt i synet
      var rull = svgF && svgF.parentNode;
      if (!maaler && rull && rull.scrollWidth > rull.clientWidth + 4) {
        var ny = svgF.querySelectorAll(".er-ny-t"), x0 = Infinity, x1 = -Infinity, sr = rull.getBoundingClientRect();
        Array.prototype.forEach.call(ny, function (n) { var b = n.getBoundingClientRect(); x0 = Math.min(x0, b.left); x1 = Math.max(x1, b.right); });
        if (x0 < Infinity) rull.scrollLeft = Math.max(0, rull.scrollLeft + (x0 + x1) / 2 - sr.left - rull.clientWidth / 2);
      }
    }

    function tekstFor(st) {
      if (st.eli5 || st.teknisk) return { eli5: st.eli5 || st.tekst, normal: st.tekst, teknisk: st.teknisk || st.tekst };
      return st.tekst;
    }
    function rentekst(h) { var d = document.createElement("div"); d.innerHTML = h || ""; return d.textContent || ""; }

    var player = IN.stepPlayer(spHost, {
      initial: [1], customInput: false, gjett: false,
      fullskjerm: opts.fullskjerm === true,
      speed: opts.speed || 5200,
      generate: function () {
        return steg.map(function (st, i) { return { tag: st.tag || ("Steg " + (i + 1)), text: tekstFor(st), i: i }; });
      },
      render: function (st, ctx) {
        var stage = ctx.stage;
        if (stage.firstChild !== scene) { IN.clear(stage); stage.appendChild(scene); stage.classList.add("ba-stage"); }
        bredde();
        tegnFig(ctx.index, ctx.maaler);
        if (ctx.maaler) return;
        if (ctx.index !== visIdx) {
          ventAnim = (visIdx < 0 || ctx.index > visIdx) ? ctx.index : null;
          visIdx = ctx.index;
          var navn = steg[ctx.index] && steg[ctx.index].tag;
          live.textContent = navn ? "Blyanten: " + navn + "." : "";
        }
        tegnArk(ctx.index, false);
      }
    });

    if (window.ResizeObserver) new ResizeObserver(function () { bredde(); if (visIdx >= 0) tegnArk(visIdx, false); }).observe(side);
    var panel = host.closest && host.closest("[data-panel]");
    if (panel) panel.addEventListener("in:shown", function () { setTimeout(function () { if (visIdx >= 0) tegnArk(visIdx, false); }, 0); });

    var start = IN.blyantArk.indeks(data, opts.startSteg != null ? opts.startSteg : data.startSteg);
    if (start > 0 && player) player.goto(start);

    return {
      el: root, player: player,
      goto: function (i) { player.goto(IN.blyantArk.indeks(data, i)); },
      _uid: uid, _rentekst: rentekst
    };
  };

  /* Indeks for et steg gitt som tall eller id */
  IN.blyantArk.indeks = function (data, v) {
    if (v == null) return 0;
    if (typeof v === "number") return Math.max(0, Math.min((data.steg || []).length - 1, v | 0));
    var i = -1;
    (data.steg || []).forEach(function (st, k) { if (i < 0 && st.id === v) i = k; });
    return Math.max(0, i);
  };
  /* Figuren f med skissen sk bak: entiteter og relasjoner fra sk som mangler i f, legges til med skisse: true
     (uten attributter, enkle streker uten tall). Posisjonene er de samme, så alt står der det skal stå til slutt. */
  IN.blyantArk.medSkisse = function (f, sk) {
    f = f || {};
    var harE = {}, harR = {};
    (f.entiteter || []).forEach(function (e) { harE[e.id] = 1; });
    (f.relasjoner || []).forEach(function (r) { harR[r.id] = 1; });
    return {
      entiteter: (f.entiteter || []).concat((sk.entiteter || []).filter(function (e) { return !harE[e.id]; }).map(function (e) {
        return { id: e.id, navn: e.navn, svak: e.svak, pos: e.pos, attr: [], skisse: true };
      })),
      relasjoner: (f.relasjoner || []).concat((sk.relasjoner || []).filter(function (r) { return !harR[r.id]; }).map(function (r) {
        return { id: r.id, navn: r.navn, identifiserende: r.identifiserende, pos: r.pos, attr: [], skisse: true,
          ledd: (r.ledd || []).map(function (l) { return { entitet: l.entitet, rolle: l.rolle }; }) };
      })),
      tips: f.tips
    };
  };
  /* Arksteget som svarer til steg k i en annen ER-gjennomgang (feltet erSteg) */
  IN.blyantArk.stegFor = function (data, k) {
    var i = 0;
    (data.steg || []).forEach(function (st, j) { if (st.erSteg === k && !i) i = j; });
    return i;
  };

  /* ================================================================ eget vindu */
  IN.blyantArk.popup = function (data) {
    data = data || {};
    var forrigeFokus = document.activeElement;
    var tid = "ba-pop-t" + (++teller);
    var lukkKnapp = el("button", { class: "btn sm ba-lukk", type: "button", "aria-label": "Lukk", title: "Lukk (Esc)",
      html: "<span aria-hidden=\"true\">✕</span><span class=\"ba-lukk-tx\"> Lukk</span>" });
    var kropp = el("div", { class: "ba-modal-kropp" });
    var boksEl = el("div", { class: "ba-modal-boks" }, [
      el("div", { class: "ba-modal-hode" }, [el("h2", { id: tid, class: "ba-modal-tittel", text: data.popupTittel || data.tittel || "Fra tekst til ER med blyant" }), lukkKnapp]),
      kropp
    ]);
    var modal = el("div", { class: "ba-modal", role: "dialog", "aria-modal": "true", "aria-labelledby": tid }, [boksEl]);

    // Resten av siden blir inert mens vinduet er åpent
    var inerte = [];
    Array.prototype.forEach.call(document.body.children, function (c) {
      if (c.tagName === "SCRIPT" || c.hasAttribute("inert")) return;
      c.setAttribute("inert", ""); inerte.push(c);
    });
    document.body.appendChild(modal);
    document.documentElement.classList.add("ba-modal-aapen");

    var ark = null;
    try { ark = IN.blyantArk(kropp, data, { popup: true, startSteg: data.startSteg }); } catch (e) { feil("popup", e); }

    function fokuserbare() {
      return Array.prototype.filter.call(modal.querySelectorAll("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])"),
        function (n) { return !n.disabled && !n.hidden && n.offsetParent !== null; });
    }
    function tast(e) {
      if (e.key === "Escape") { e.preventDefault(); lukk(); return; }
      if (e.key === "Tab") {
        var f = fokuserbare();
        if (!f.length) { e.preventDefault(); return; }
        var forst = f[0], sist = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === forst || !modal.contains(document.activeElement))) { e.preventDefault(); sist.focus(); }
        else if (!e.shiftKey && (document.activeElement === sist || !modal.contains(document.activeElement))) { e.preventDefault(); forst.focus(); }
        return;
      }
      if (e.defaultPrevented || !ark || !ark.player) return;
      var ae = document.activeElement, tag = ae && ae.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowRight") { e.preventDefault(); ark.player.next(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); ark.player.prev(); }
    }
    function fokusInn(e) { if (!modal.contains(e.target)) lukkKnapp.focus({ preventScroll: true }); }
    modal.addEventListener("keydown", tast);
    document.addEventListener("focusin", fokusInn);
    modal.addEventListener("mousedown", function (e) { if (e.target === modal) lukk(); });   // klikk utenfor boksen
    lukkKnapp.addEventListener("click", function () { lukk(); });
    var lukket = false;
    function lukk() {
      if (lukket) return;
      lukket = true;
      document.removeEventListener("focusin", fokusInn);
      inerte.forEach(function (c) { c.removeAttribute("inert"); });
      document.documentElement.classList.remove("ba-modal-aapen");
      if (modal.parentNode) modal.parentNode.removeChild(modal);
      if (forrigeFokus && forrigeFokus.focus && document.body.contains(forrigeFokus)) forrigeFokus.focus({ preventScroll: true });
    }
    lukkKnapp.focus({ preventScroll: true });
    return { lukk: lukk, ark: ark, el: modal };
  };
})();
