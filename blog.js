/* EuropeHotels.eu – novinky (náhled, 20. 12. 2026). Data: data/blog.json (texty po jazycích, pole preklady.<jazyk>).
   Seznam = blog.html, článek = blog.html#<slug>. Chybí-li překlad, ukáže se zdrojový jazyk s poznámkou.
   Texty se vkládají jen přes textContent (žádné HTML z dat). */
(function () {
  'use strict';
  var T = {
    cs: { videosTitle: 'Videa', preview: 'Náhled – ukázková verze, ne finální web', previewSrc: 'data z penzion-hotel.cz', navHome: 'úvod', navMap: 'mapa ubytování', navAbout: 'o katalogu', navHotels: 'pro hotely', navBlog: 'novinky', contact: 'kontakt',
      footPreviewTitle: 'Náhled, ne finální verze', blogFootText: 'Články jsou ukázkové. Skutečné novinky bude psát majitel katalogu v administraci, do dalších jazyků se budou překládat automaticky.',
      title: 'Novinky', lead: 'Co je nového v katalogu EuropeHotels.eu: nové státy, oblasti a tipy na cesty.', sample: 'Ukázkový článek', read: 'Číst článek', back: '‹ Všechny novinky',
      onMap: 'Zobrazit na mapě', notTranslated: 'Tento článek zatím není přeložen, zobrazujeme původní verzi.', machine: 'Přeloženo automaticky.', notFound: 'Článek jsme nenašli.', error: 'Novinky se nepodařilo načíst.', author: 'Redakce EuropeHotels.eu' },
    sk: { videosTitle: 'Videá', preview: 'Náhľad – ukážková verzia, nie finálny web', previewSrc: 'dáta z penzion-hotel.cz', navHome: 'úvod', navMap: 'mapa ubytovania', navAbout: 'o katalógu', navHotels: 'pre hotely', navBlog: 'novinky', contact: 'kontakt',
      footPreviewTitle: 'Náhľad, nie finálna verzia', blogFootText: 'Články sú ukážkové. Skutočné novinky bude písať majiteľ katalógu v administrácii, do ďalších jazykov sa budú prekladať automaticky.',
      title: 'Novinky', lead: 'Čo je nové v katalógu EuropeHotels.eu: nové krajiny, oblasti a tipy na cesty.', sample: 'Ukážkový článok', read: 'Čítať článok', back: '‹ Všetky novinky',
      onMap: 'Zobraziť na mape', notTranslated: 'Tento článok zatiaľ nie je preložený, zobrazujeme pôvodnú verziu.', machine: 'Preložené automaticky.', notFound: 'Článok sme nenašli.', error: 'Novinky sa nepodarilo načítať.', author: 'Redakcia EuropeHotels.eu' },
    en: { videosTitle: 'Videos', preview: 'Preview – demo version, not the final website', previewSrc: 'data from penzion-hotel.cz', navHome: 'home', navMap: 'accommodation map', navAbout: 'about', navHotels: 'for hotels', navBlog: 'news', contact: 'contact',
      footPreviewTitle: 'Preview, not the final version', blogFootText: 'These articles are samples. Real news will be written by the catalogue owner in the admin and translated into other languages automatically.',
      title: 'News', lead: 'What is new at EuropeHotels.eu: new countries, areas and travel tips.', sample: 'Sample article', read: 'Read article', back: '‹ All news',
      onMap: 'Show on map', notTranslated: 'This article has not been translated yet; showing the original version.', machine: 'Translated automatically.', notFound: 'Article not found.', error: 'News could not be loaded.', author: 'EuropeHotels.eu editors' },
    de: { videosTitle: 'Videos', preview: 'Vorschau – Demoversion, nicht die endgültige Website', previewSrc: 'Daten von penzion-hotel.cz', navHome: 'Start', navMap: 'Unterkunftskarte', navAbout: 'über uns', navHotels: 'für Hotels', navBlog: 'News', contact: 'Kontakt',
      footPreviewTitle: 'Vorschau, nicht die endgültige Version', blogFootText: 'Die Artikel sind Beispiele. Echte News schreibt der Katalogbetreiber in der Verwaltung, in weitere Sprachen werden sie automatisch übersetzt.',
      title: 'News', lead: 'Neues bei EuropeHotels.eu: neue Länder, Regionen und Reisetipps.', sample: 'Beispielartikel', read: 'Artikel lesen', back: '‹ Alle News',
      onMap: 'Auf der Karte zeigen', notTranslated: 'Dieser Artikel ist noch nicht übersetzt, wir zeigen die Originalfassung.', machine: 'Automatisch übersetzt.', notFound: 'Artikel nicht gefunden.', error: 'Die News konnten nicht geladen werden.', author: 'Redaktion EuropeHotels.eu' },
    pl: { videosTitle: 'Filmy', preview: 'Podgląd – wersja demonstracyjna, nie ostateczna strona', previewSrc: 'dane z penzion-hotel.cz', navHome: 'start', navMap: 'mapa noclegów', navAbout: 'o katalogu', navHotels: 'dla hoteli', navBlog: 'aktualności', contact: 'kontakt',
      footPreviewTitle: 'Podgląd, nie wersja ostateczna', blogFootText: 'Artykuły są przykładowe. Prawdziwe aktualności będzie pisał właściciel katalogu w panelu administracyjnym, a na inne języki będą tłumaczone automatycznie.',
      title: 'Aktualności', lead: 'Co nowego w katalogu EuropeHotels.eu: nowe kraje, regiony i pomysły na podróże.', sample: 'Przykładowy artykuł', read: 'Czytaj artykuł', back: '‹ Wszystkie aktualności',
      onMap: 'Pokaż na mapie', notTranslated: 'Ten artykuł nie został jeszcze przetłumaczony, wyświetlamy wersję oryginalną.', machine: 'Przetłumaczono automatycznie.', notFound: 'Nie znaleźliśmy tego artykułu.', error: 'Nie udało się wczytać aktualności.', author: 'Redakcja EuropeHotels.eu' },
    hu: { videosTitle: 'Videók', preview: 'Előnézet – bemutató verzió, nem a végleges oldal', previewSrc: 'adatok: penzion-hotel.cz', navHome: 'kezdőlap', navMap: 'szállástérkép', navAbout: 'a katalógusról', navHotels: 'szállásadóknak', navBlog: 'hírek', contact: 'kapcsolat',
      footPreviewTitle: 'Előnézet, nem a végleges változat', blogFootText: 'A cikkek mintaként szolgálnak. A valódi híreket a katalógus tulajdonosa írja majd az adminisztrációs felületen, a többi nyelvre pedig automatikusan lefordítjuk őket.',
      title: 'Hírek', lead: 'Újdonságok az EuropeHotels.eu katalógusban: új országok, régiók és utazási tippek.', sample: 'Mintacikk', read: 'Tovább a cikkre', back: '‹ Összes hír',
      onMap: 'Megjelenítés a térképen', notTranslated: 'Ezt a cikket még nem fordítottuk le, az eredeti változatot mutatjuk.', machine: 'Automatikus fordítás.', notFound: 'A cikk nem található.', error: 'A híreket nem sikerült betölteni.', author: 'Az EuropeHotels.eu szerkesztősége' },
    it: { videosTitle: 'Video', preview: 'Anteprima – versione dimostrativa, non il sito definitivo', previewSrc: 'dati da penzion-hotel.cz', navHome: 'home', navMap: 'mappa degli alloggi', navAbout: 'il catalogo', navHotels: 'per gli hotel', navBlog: 'novità', contact: 'contatti',
      footPreviewTitle: 'Anteprima, non la versione definitiva', blogFootText: 'Gli articoli sono esempi. Le vere novità le scriverà il titolare del catalogo dal pannello di amministrazione e verranno tradotte automaticamente nelle altre lingue.',
      title: 'Novità', lead: 'Le novità di EuropeHotels.eu: nuovi paesi, nuove zone e idee di viaggio.', sample: 'Articolo di esempio', read: 'Leggi l’articolo', back: '‹ Tutte le novità',
      onMap: 'Mostra sulla mappa', notTranslated: 'Questo articolo non è ancora stato tradotto, mostriamo la versione originale.', machine: 'Tradotto automaticamente.', notFound: 'Articolo non trovato.', error: 'Impossibile caricare le novità.', author: 'Redazione EuropeHotels.eu' }
  };
  // na ostré doméně europehotels.eu (GitHub Pages, od 22. 12. 2026) jiný text horního pruhu; na pages.dev zůstává „Náhled“
  if (/(^|\.)europehotels\.eu$/.test(location.hostname)) {
    T.cs.preview = 'Web ve výstavbě – ukázková verze'; T.sk.preview = 'Web vo výstavbe – ukážková verzia';
    T.en.preview = 'Website under construction – preview version'; T.de.preview = 'Website im Aufbau – Vorschauversion';
    T.pl.preview = 'Strona w budowie – wersja demonstracyjna'; T.hu.preview = 'Az oldal fejlesztés alatt – bemutató verzió';
    T.it.preview = 'Sito in costruzione – versione di anteprima';
  }
  var STATY = {
    cs: { at: 'Rakousko', pl: 'Polsko', hu: 'Maďarsko' }, sk: { at: 'Rakúsko', pl: 'Poľsko', hu: 'Maďarsko' },
    en: { at: 'Austria', pl: 'Poland', hu: 'Hungary' }, de: { at: 'Österreich', pl: 'Polen', hu: 'Ungarn' },
    pl: { at: 'Austria', pl: 'Polska', hu: 'Węgry' }, hu: { at: 'Ausztria', pl: 'Lengyelország', hu: 'Magyarország' },
    it: { at: 'Austria', pl: 'Polonia', hu: 'Ungheria' }
  };
  var LOKALE = { cs: 'cs-CZ', sk: 'sk-SK', en: 'en-GB', de: 'de-DE', pl: 'pl-PL', hu: 'hu-HU', it: 'it-IT' };
  var lang = window.EHJazyk ? EHJazyk.ulozeny() : 'cs';
  if (!T[lang]) lang = 'cs';
  var DATA = null;
  function t(k) { return T[lang][k] || T.cs[k] || k; }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function datum(d) { return new Date(d + 'T12:00:00').toLocaleDateString(LOKALE[lang], { day: 'numeric', month: 'long', year: 'numeric' }); }
  // text článku v jazyce, jinak zdrojový jazyk (s příznakem)
  function text(c) {
    var p = c.preklady || {};
    if (p[lang]) return { x: p[lang], puvodni: false };
    return { x: p[DATA.zdrojovyJazyk] || p[Object.keys(p)[0]], puvodni: true };
  }
  function stitky(c) {
    var box = el('div', 'clanek__stitky');
    if (c.ukazka) box.appendChild(el('span', 'stitek stitek--ukazka', t('sample')));
    (c.staty || []).forEach(function (s) { if (STATY[lang][s]) box.appendChild(el('span', 'stitek', STATY[lang][s])); });
    return box;
  }
  function bezpecnyHash(h) { return /^#[a-z]{2}(\/[A-Z0-9-]+){0,2}$/.test(h || '') ? h : ''; }

  function seznam(box) {
    box.appendChild(el('h1', 'blog__nadpis', t('title')));
    box.appendChild(el('p', 'blog__lead', t('lead')));
    var ul = el('ul', 'blog__seznam');
    DATA.clanky.slice().sort(function (a, b) { return a.datum < b.datum ? 1 : a.datum > b.datum ? -1 : 0; }).forEach(function (c) {
      var x = text(c).x, li = el('li', 'karta-clanku');
      li.appendChild(stitky(c));
      var h2 = el('h2'), a = el('a', null, x.titulek); a.href = '#' + c.slug; h2.appendChild(a); li.appendChild(h2);
      li.appendChild(el('p', 'karta-clanku__datum', datum(c.datum)));
      li.appendChild(el('p', 'karta-clanku__perex', x.perex));
      var dal = el('a', 'karta-clanku__dal', t('read')); dal.href = '#' + c.slug; dal.setAttribute('aria-hidden', 'true'); dal.tabIndex = -1; li.appendChild(dal);
      ul.appendChild(li);
    });
    box.appendChild(ul);
  }

  function clanek(box, c) {
    var tx = text(c), x = tx.x;
    var zpet = el('a', 'blog__zpet', t('back')); zpet.href = 'blog.html'; box.appendChild(zpet);
    var art = el('article', 'clanek'); art.lang = tx.puvodni ? DATA.zdrojovyJazyk : lang;
    art.appendChild(stitky(c));
    art.appendChild(el('h1', 'blog__nadpis', x.titulek));
    art.appendChild(el('p', 'clanek__meta', datum(c.datum) + ' · ' + t('author')));
    if (tx.puvodni) art.appendChild(el('p', 'clanek__pozn', t('notTranslated')));
    else if (x.stav === 'strojovy') art.appendChild(el('p', 'clanek__pozn', t('machine')));
    art.appendChild(el('p', 'clanek__perex', x.perex));
    (x.telo || []).forEach(function (o) { art.appendChild(el('p', null, o)); });
    var h = bezpecnyHash(c.mapa);
    if (h) { var m = el('a', 'clanek__mapa', t('onMap')); m.href = 'index.html' + h; art.appendChild(m); }
    box.appendChild(art);
  }

  function vykresli() {
    var box = document.getElementById('blog-obsah'); box.textContent = '';
    if (!DATA) return;
    var slug = decodeURIComponent(location.hash.replace(/^#/, ''));
    var c = slug ? DATA.clanky.filter(function (x) { return x.slug === slug; })[0] : null;
    if (slug && !c) { box.appendChild(el('p', 'clanek__pozn', t('notFound'))); seznam(box); return; }
    if (c) { clanek(box, c); document.title = text(c).x.titulek + ' – EuropeHotels.eu (náhled)'; }
    else { seznam(box); document.title = t('title') + ' – EuropeHotels.eu (náhled)'; }
  }

  function nastavJazyk(l) {
    lang = T[l] ? l : 'cs';
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(function (n) { n.textContent = t(n.getAttribute('data-i18n')); });
    vykresli();
    if (window.EHVidea) EHVidea.vykresli(document.getElementById('videa-seznam'), lang, 'index.html');
  }

  var vyber = window.EHJazyk ? EHJazyk.init(document.getElementById('jazyk'), nastavJazyk) : null;
  window.addEventListener('hashchange', function () { vykresli(); window.scrollTo(0, 0); });
  fetch('data/blog.json').then(function (r) { return r.json(); }).then(function (d) {
    DATA = d; nastavJazyk(lang); if (vyber) vyber.oznac(lang);
  }).catch(function () { document.getElementById('blog-obsah').textContent = t('error'); });
  nastavJazyk(lang);
})();
