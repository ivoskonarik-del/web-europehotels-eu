/* EuropeHotels.eu – výběr jazyka (rozbalovací seznam, Láďa 20. 12. 2026: „jazyky dát na rolování“).
   Další jazyk = jeden řádek v JAZYKY + texty v app.js / blog.js. Tlačítko ukazuje jen kód, seznam plné názvy,
   ovládání myší, dotykem i klávesnicí (šipky, Home/End, Escape). Volba se pamatuje v localStorage „eh-lang“. */
(function () {
  'use strict';
  var JAZYKY = [
    { kod: 'cs', zkratka: 'CZ', nazev: 'Čeština' },
    { kod: 'sk', zkratka: 'SK', nazev: 'Slovenčina' },
    { kod: 'en', zkratka: 'EN', nazev: 'English' },
    { kod: 'de', zkratka: 'DE', nazev: 'Deutsch' },
    { kod: 'pl', zkratka: 'PL', nazev: 'Polski' },
    { kod: 'hu', zkratka: 'HU', nazev: 'Magyar' },
    { kod: 'it', zkratka: 'IT', nazev: 'Italiano' }
  ];
  var POPIS = { cs: 'Jazyk', sk: 'Jazyk', en: 'Language', de: 'Sprache', pl: 'Język', hu: 'Nyelv', it: 'Lingua' };

  function ulozeny(povolene) {
    try { var l = localStorage.getItem('eh-lang'); if (l && povolene.indexOf(l) >= 0) return l; } catch (e) {}
    return 'cs';
  }

  // box = <div class="jazyk">, pri změně volá onZmena(kod)
  function init(box, onZmena) {
    var tl = box.querySelector('.jazyk__tl'), seznam = box.querySelector('.jazyk__seznam'), kod = box.querySelector('.jazyk__kod');
    seznam.textContent = '';
    JAZYKY.forEach(function (j) {
      var li = document.createElement('li'); li.setAttribute('role', 'none');
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'menuitemradio'); b.dataset.lang = j.kod; b.lang = j.kod;
      var z = document.createElement('b'); z.textContent = j.zkratka; b.appendChild(z);
      var n = document.createElement('span'); n.textContent = j.nazev; b.appendChild(n);
      b.addEventListener('click', function () { zavri(true); vyber(j.kod); });
      li.appendChild(b); seznam.appendChild(li);
    });
    var polozky = Array.prototype.slice.call(seznam.querySelectorAll('button'));

    function oznac(l) {
      var j = JAZYKY.filter(function (x) { return x.kod === l; })[0] || JAZYKY[0];
      kod.textContent = j.zkratka;
      tl.setAttribute('aria-label', (POPIS[l] || POPIS.en) + ': ' + j.nazev);
      polozky.forEach(function (b) { b.setAttribute('aria-checked', String(b.dataset.lang === l)); });
    }
    function vyber(l) {
      try { localStorage.setItem('eh-lang', l); } catch (e) {}
      oznac(l); onZmena(l);
    }
    function otevri() {
      seznam.hidden = false; tl.setAttribute('aria-expanded', 'true');
      var akt = polozky.filter(function (b) { return b.getAttribute('aria-checked') === 'true'; })[0] || polozky[0];
      akt.focus();
    }
    function zavri(fokus) {
      if (seznam.hidden) return;
      seznam.hidden = true; tl.setAttribute('aria-expanded', 'false');
      if (fokus) tl.focus();
    }
    tl.addEventListener('click', function () { if (seznam.hidden) otevri(); else zavri(); });
    tl.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); otevri(); } });
    seznam.addEventListener('keydown', function (e) {
      var i = polozky.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); polozky[(i + 1) % polozky.length].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); polozky[(i - 1 + polozky.length) % polozky.length].focus(); }
      else if (e.key === 'Home') { e.preventDefault(); polozky[0].focus(); }
      else if (e.key === 'End') { e.preventDefault(); polozky[polozky.length - 1].focus(); }
      else if (e.key === 'Escape') { e.preventDefault(); zavri(true); }
      else if (e.key === 'Tab') zavri();
    });
    document.addEventListener('click', function (e) { if (!box.contains(e.target)) zavri(); });
    oznac(ulozeny(JAZYKY.map(function (j) { return j.kod; })));
    return { oznac: oznac };
  }

  window.EHJazyk = { JAZYKY: JAZYKY, ulozeny: function () { return ulozeny(JAZYKY.map(function (j) { return j.kod; })); }, init: init };
})();
