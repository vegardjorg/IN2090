/* ============================================================
   IN2090 guide · tekstfolger.js
   «Tekstfølger»: en smal stripe med hele oppgaveteksten som følger en demo steg for steg.
   Setningene steget bygger på får svak grønn bakgrunn, og ordene som styrer valget får sterkere
   gul bakgrunn, halvfet skrift og strek under (farge er aldri eneste kjennetegn).
   Sammenfoldet viser stripa omtrent `linjer` linjer og ruller mykt til første uthevede setning
   (rett rulling når brukeren har bedt om redusert bevegelse). «Vis hele oppgaveteksten» folder ut.

   Bruk:
     var tf = IN.tekstFolger(host, { tekst, linjer?, linjerSmal?, tittel?, kilde? });
       tekst       html (f.eks. <p>…</p> fra eksamensbanken) eller ren tekst (blank linje = nytt avsnitt)
       linjer      synlige linjer sammenfoldet (standard 5)
       linjerSmal  synlige linjer under 620 px (standard linjer − 1, minst 3)
       tittel      overskrift og tilgjengelig navn (standard «Oppgaveteksten»)
       kilde       liten kildelinje som vises når teksten er foldet ut
     tf.vis({ setninger: ["eksakt utdrag", …], nokkel: ["ord", …] })
       setninger   finnes som delstreng (mellomrom normaliseres, store og små bokstaver teller)
       nokkel      finnes uten hensyn til store og små bokstaver, bare inni setningene når slike er gitt
     tf.vis(null)  ingenting uthevet
     tf.rull()     ruller vinduet til første uthevede setning på nytt (f.eks. etter at bredden er endret)
     tf.aapne(bool) · tf.aapen · tf.el (rotelementet) · tf.mangler (utdrag som ikke ble funnet sist)
   Et skjult aria-live-område (polite) leser opp de uthevede setningene når steget skifter.
   Stil i assets/css/tekstfolger.css. Klassisk script, lastes etter core.js.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  var teller = 0;

  function norm(s) { return String(s == null ? "" : s).replace(/\s+/g, " ").trim(); }
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); }
  function somHtml(t) {
    t = String(t || "");
    if (/<[a-z][\s\S]*>/i.test(t)) return t;
    return t.split(/\n\s*\n/).map(function (p) { return "<p>" + esc(p.trim()) + "</p>"; }).join("");
  }
  function rolig() { return !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); }

  IN.tekstFolger = function (host, opts) {
    if (typeof host === "string") host = IN.qs(host);
    opts = opts || {};
    var el = IN.el;
    var linjer = +opts.linjer || 5;
    var linjerSmal = +opts.linjerSmal || Math.max(3, linjer - 1);
    var tittel = opts.tittel || "Oppgaveteksten";
    var base = somHtml(opts.tekst);
    var uid = "tf-" + (++teller);

    var root = el("div", { class: "tf", role: "region", "aria-label": tittel });
    root.style.setProperty("--tf-l", linjer);
    root.style.setProperty("--tf-ls", linjerSmal);
    var knapp = el("button", { class: "btn sm tf-knapp", type: "button", "aria-expanded": "false", "aria-controls": uid,
      onclick: function () { aapne(!aapen); } });
    // Smal skjerm: «Vis hele» (resten skjules visuelt, men står i navnet)
    function knappTekst() {
      knapp.innerHTML = aapen ? "Vis mindre" : "Vis hele<span class=\"tf-smal-skjul\"> oppgaveteksten</span>";
    }
    knappTekst();
    root.appendChild(el("div", { class: "tf-hode" }, [el("span", { class: "tf-tittel", text: tittel }), knapp]));
    var tekst = el("div", { class: "tf-tekst" });
    var vindu = el("div", { class: "tf-vindu", id: uid, tabindex: "0", "aria-label": tittel + ". Rull for å lese mer." }, [tekst]);
    root.appendChild(el("div", { class: "tf-ramme" }, [vindu]));
    if (opts.kilde) root.appendChild(el("p", { class: "tf-kilde", text: opts.kilde }));
    var live = el("div", { class: "tf-live", "aria-live": "polite" });
    root.appendChild(live);
    tekst.innerHTML = base;
    if (host) host.appendChild(root);

    var aapen = false, sist = null, mangler = [], liveT = 0;

    function aapne(on) {
      aapen = !!on;
      root.classList.toggle("tf-aapen", aapen);
      knapp.setAttribute("aria-expanded", aapen ? "true" : "false");
      knappTekst();
      if (!aapen) rull(true);
    }

    /* Bygg teksten på nytt med <mark>. Tegnene i tekstnodene legges i én normalisert streng
       (mellomromsrekker blir ett mellomrom), med et kart tilbake til node og posisjon. */
    function marker(ref) {
      tekst.innerHTML = base;
      mangler = [];
      if (!ref) return [];
      var nodes = [], kart = [], s = "", forrigeRom = true;
      var w = document.createTreeWalker(tekst, NodeFilter.SHOW_TEXT, null, false);
      while (w.nextNode()) {
        var n = w.currentNode, t = n.nodeValue, ni = nodes.push(n) - 1;
        for (var i = 0; i < t.length; i++) {
          var c = t.charAt(i);
          if (/\s/.test(c)) { if (forrigeRom) continue; c = " "; forrigeRom = true; } else forrigeRom = false;
          s += c; kart.push([ni, i]);
        }
      }
      var lav = s.toLowerCase(), flagg = new Uint8Array(s.length), omr = [], funnet = [];
      (ref.setninger || []).forEach(function (x) {
        var nd = norm(x); if (!nd) return;
        var at = s.indexOf(nd);
        if (at < 0) { mangler.push(x); return; }
        omr.push([at, at + nd.length]); funnet.push([at, nd]);
        for (var i = at; i < at + nd.length; i++) flagg[i] |= 1;
      });
      (ref.nokkel || []).forEach(function (x) {
        var nd = norm(x).toLowerCase(); if (!nd) return;
        var fra = 0, at, treff = false;
        while ((at = lav.indexOf(nd, fra)) >= 0) {
          var slutt = at + nd.length;
          var inni = !omr.length || omr.some(function (r) { return at >= r[0] && slutt <= r[1]; });
          if (inni) { treff = true; for (var i = at; i < slutt; i++) flagg[i] |= 2; }
          fra = slutt;
        }
        if (!treff) mangler.push(x);
      });
      // Flagg per tekstnode; sammenslåtte mellomrom arver flagget til tegnet foran
      var perNode = nodes.map(function (n) { return new Int16Array(n.nodeValue.length).fill(-1); });
      kart.forEach(function (k, i) { perNode[k[0]][k[1]] = flagg[i]; });
      nodes.forEach(function (n, ni) {
        var f = perNode[ni], t = n.nodeValue, any = false, forrige = 0, i;
        for (i = 0; i < f.length; i++) { if (f[i] < 0) f[i] = forrige; forrige = f[i]; if (f[i]) any = true; }
        if (!any) return;
        var frag = document.createDocumentFragment(), start = 0;
        for (i = 1; i <= t.length; i++) {
          if (i < t.length && f[i] === f[start]) continue;
          var bit = t.slice(start, i), fl = f[start];
          if (!fl) frag.appendChild(document.createTextNode(bit));
          else frag.appendChild(el("mark", { class: (fl & 1 ? "tf-s" : "") + (fl === 3 ? " " : "") + (fl & 2 ? "tf-k" : ""), text: bit }));
          start = i;
        }
        n.parentNode.replaceChild(frag, n);
      });
      if (mangler.length && window.console) console.warn("[tekstFolger] fant ikke:", mangler);
      funnet.sort(function (a, b) { return a[0] - b[0]; });
      return funnet.map(function (x) { return x[1]; });
    }

    function rull(straks) {
      if (aapen || !vindu.offsetParent) return;
      var m = tekst.querySelector("mark.tf-s") || tekst.querySelector("mark");
      var top = 0;
      if (m) {
        // Toppen av linja (ikke av bokstavene), så ingen halv linje står klippet øverst
        var lh = parseFloat(getComputedStyle(vindu).lineHeight) || 22;
        var r = m.getClientRects()[0], hoy = r ? r.height : lh;
        top = Math.max(0, Math.round(m.offsetTop - Math.max(0, (lh - hoy) / 2)));
      }
      // Kalles alltid (også når vi står der): et nytt kall avbryter en myk rulling som er på vei et annet sted
      var b = straks || rolig() ? "auto" : "smooth";
      if (vindu.scrollTo) vindu.scrollTo({ top: top, behavior: b }); else vindu.scrollTop = top;
    }

    function vis(ref) {
      var noekkel = ref ? JSON.stringify([ref.setninger || [], ref.nokkel || []]) : "";
      if (noekkel !== sist) {
        sist = noekkel;
        var setn = marker(ref);
        root.classList.toggle("tf-har", !!(ref && tekst.querySelector("mark")));
        clearTimeout(liveT);
        // Litt forsinket: stegspilleren tegner alle stegene når den måler høyden, og da skal ingenting leses opp
        liveT = setTimeout(function () {
          live.textContent = setn.length ? "Fra oppgaveteksten: " + setn.join(" ") : "";
        }, 400);
      }
      rull();
    }

    // Når bredden endres (fullskjerm inn/ut, rotasjon, vindusstørrelse) brytes linjene på nytt, og den gamle
    // rulleposisjonen peker et annet sted i teksten. Rull da rett til den uthevede setningen igjen.
    if (window.ResizeObserver) {
      var sistB = 0, roT = 0, roT2 = 0;
      new ResizeObserver(function (e) {
        var b = Math.round(e[0].contentRect.width);
        if (!b || b === sistB) return;
        sistB = b;
        clearTimeout(roT);
        clearTimeout(roT2);
        roT = setTimeout(function () { rull(true); }, 60);
        // Én gang til når oppsettet har satt seg (stegspilleren tegner på nytt etter fullskjerm inn/ut)
        roT2 = setTimeout(function () { rull(true); }, 450);
      }).observe(vindu);
    }
    window.addEventListener("fullscreenchange", function () { setTimeout(function () { rull(true); }, 120); });

    return {
      el: root, vis: vis, rull: function () { rull(true); }, aapne: aapne,
      get aapen() { return aapen; }, get mangler() { return mangler.slice(); }
    };
  };
})();
