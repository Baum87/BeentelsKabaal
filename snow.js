// Sneeuw-effect. Wordt aangestuurd via content/instellingen.json (CMS: Instellingen > Sneeuw)
//   "aan"  = altijd sneeuw
//   "uit"  = nooit sneeuw
//   "auto" = alleen van 1 december t/m 6 januari
// Bezoekers kunnen het zelf uitzetten met het knopje (onthouden in de browser).
(function () {
  'use strict';

  var STORAGE_KEY = 'sneeuwUit';

  function opgeslagenUit() {
    try { return localStorage.getItem(STORAGE_KEY) === '1'; } catch (e) { return false; }
  }
  function bewaarUit(waarde) {
    try { localStorage.setItem(STORAGE_KEY, waarde ? '1' : '0'); } catch (e) { /* negeren */ }
  }

  function inWinterperiode() {
    var d = new Date();
    var m = d.getMonth(); // 0 = januari
    return m === 11 || (m === 0 && d.getDate() <= 6);
  }

  function moetSneeuwen(modus) {
    if (modus === 'aan') return true;
    if (modus === 'uit') return false;
    return inWinterperiode(); // auto (standaard)
  }

  function start() {
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return; // toegankelijkheid: geen beweging als de bezoeker dat niet wil

    var canvas = document.createElement('canvas');
    canvas.id = 'sneeuwCanvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:50;';
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var knop = document.createElement('button');
    knop.type = 'button';
    knop.className = 'sneeuw-knop';
    knop.setAttribute('aria-pressed', 'true');
    knop.setAttribute('aria-label', 'Sneeuw uitzetten');
    knop.textContent = '❄';

    var breedte = 0, hoogte = 0, vlokken = [], actief = true, raf = null;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);

    function maatAanpassen() {
      breedte = window.innerWidth;
      hoogte = window.innerHeight;
      canvas.width = breedte * dpr;
      canvas.height = hoogte * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Aantal vlokken afhankelijk van schermbreedte (zuinig op mobiel)
      var aantal = Math.max(25, Math.min(90, Math.round(breedte / 18)));
      while (vlokken.length < aantal) vlokken.push(nieuweVlok(true));
      vlokken.length = aantal;
    }

    function nieuweVlok(overalOpScherm) {
      return {
        x: Math.random() * breedte,
        y: overalOpScherm ? Math.random() * hoogte : -10,
        r: 1 + Math.random() * 2.6,
        snelheid: 0.4 + Math.random() * 1.1,
        zwaai: Math.random() * Math.PI * 2,
        zwaaiSnelheid: 0.005 + Math.random() * 0.012
      };
    }

    function teken() {
      ctx.clearRect(0, 0, breedte, hoogte);
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      for (var i = 0; i < vlokken.length; i++) {
        var v = vlokken[i];
        v.zwaai += v.zwaaiSnelheid;
        v.y += v.snelheid;
        v.x += Math.sin(v.zwaai) * 0.5;
        if (v.y > hoogte + 10) { vlokken[i] = nieuweVlok(false); continue; }
        ctx.moveTo(v.x + v.r, v.y);
        ctx.arc(v.x, v.y, v.r, 0, Math.PI * 2);
      }
      ctx.fill();
      raf = requestAnimationFrame(teken);
    }

    function aanzetten() {
      actief = true;
      if (!canvas.parentNode) document.body.appendChild(canvas);
      maatAanpassen();
      if (!raf) raf = requestAnimationFrame(teken);
      knop.setAttribute('aria-pressed', 'true');
      knop.setAttribute('aria-label', 'Sneeuw uitzetten');
      knop.classList.remove('uit');
    }

    function uitzetten() {
      actief = false;
      if (raf) { cancelAnimationFrame(raf); raf = null; }
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      knop.setAttribute('aria-pressed', 'false');
      knop.setAttribute('aria-label', 'Sneeuw aanzetten');
      knop.classList.add('uit');
    }

    knop.addEventListener('click', function () {
      if (actief) { uitzetten(); bewaarUit(true); } else { aanzetten(); bewaarUit(false); }
    });

    // Pauzeer als het tabblad niet zichtbaar is (batterij en CPU)
    document.addEventListener('visibilitychange', function () {
      if (!actief) return;
      if (document.hidden) { if (raf) { cancelAnimationFrame(raf); raf = null; } }
      else if (!raf) { raf = requestAnimationFrame(teken); }
    });

    window.addEventListener('resize', function () { if (actief) maatAanpassen(); });

    document.body.appendChild(knop);
    if (opgeslagenUit()) { uitzetten(); } else { aanzetten(); }
  }

  function init() {
    fetch('/content/instellingen.json')
      .then(function (r) { return r.ok ? r.json() : {}; })
      .catch(function () { return {}; })
      .then(function (data) {
        if (moetSneeuwen(data && data.sneeuw)) start();
      });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
