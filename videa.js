/* EuropeHotels.eu – videa (Láďa 21. 12. 2026: „videa, možnost je přidávat a odkazovat např. na YouTube“).
   Data: data/videa.json. YouTube se načte až po kliknutí (youtube-nocookie.com), do té doby žádný požadavek na Google:
   náhled je vlastní (barevná plocha s tlačítkem), ne miniatura z YouTube. Vlastní video (mp4) přes <video preload="none">.
   Použití: EHVidea.vykresli(ul, jazyk, odkazNaMapu) – odkazNaMapu = předpona odkazu na mapu ('' na úvodu, 'index.html' jinde). */
(function () {
  'use strict';
  var T = {
    cs: { play: 'Přehrát video', sample: 'Ukázkové video', note: 'Video se načte z YouTube až po kliknutí.', map: 'Zobrazit na mapě', src: 'Zdroj', error: 'Videa se nepodařilo načíst.' },
    sk: { play: 'Prehrať video', sample: 'Ukážkové video', note: 'Video sa načíta z YouTube až po kliknutí.', map: 'Zobraziť na mape', src: 'Zdroj', error: 'Videá sa nepodarilo načítať.' },
    en: { play: 'Play video', sample: 'Sample video', note: 'The video loads from YouTube only after you click.', map: 'Show on map', src: 'Source', error: 'Videos could not be loaded.' },
    de: { play: 'Video abspielen', sample: 'Beispielvideo', note: 'Das Video wird erst nach dem Klick von YouTube geladen.', map: 'Auf der Karte zeigen', src: 'Quelle', error: 'Videos konnten nicht geladen werden.' },
    pl: { play: 'Odtwórz film', sample: 'Przykładowy film', note: 'Film załaduje się z YouTube dopiero po kliknięciu.', map: 'Pokaż na mapie', src: 'Źródło', error: 'Nie udało się wczytać filmów.' },
    hu: { play: 'Videó lejátszása', sample: 'Mintavideó', note: 'A videó csak kattintás után töltődik be a YouTube-ról.', map: 'Megjelenítés a térképen', src: 'Forrás', error: 'A videókat nem sikerült betölteni.' },
    it: { play: 'Riproduci il video', sample: 'Video di esempio', note: 'Il video si carica da YouTube solo dopo il clic.', map: 'Mostra sulla mappa', src: 'Fonte', error: 'Impossibile caricare i video.' }
  };
  var DATA = null, cekani = null;
  function nacti() {
    if (!cekani) cekani = fetch('data/videa.json').then(function (r) { return r.json(); }).then(function (d) { DATA = d; return d; });
    return cekani;
  }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function tx(o, l) { return (o && (o[l] || o.cs)) || ''; }
  function bezpecneId(id) { return /^[A-Za-z0-9_-]{11}$/.test(id || '') ? id : null; }
  function bezpecnyMp4(u) { return /^video\/[A-Za-z0-9._\/-]+\.mp4$/.test(u || '') ? u : null; }
  function bezpecnyHash(h) { return /^#[a-z]{2}(\/[A-Z0-9-]+){0,2}$/.test(h || '') ? h : ''; }
  function bezpecnaUrl(u) { return /^https:\/\/(www\.)?youtube\.com\/watch\?v=[A-Za-z0-9_-]{11}$/.test(u || '') ? u : null; }

  function karta(v, l, predpona) {
    var t = T[l] || T.cs, li = el('li', 'video'), nazev = tx(v.titulek, l);
    var plocha = el('div', 'video__plocha');
    var yt = v.typ === 'youtube' && bezpecneId(v.youtube), mp4 = v.typ === 'mp4' && bezpecnyMp4(v.mp4);
    if (yt) {
      var b = el('button', 'video__start'); b.type = 'button'; b.setAttribute('aria-label', t.play + ': ' + nazev);
      b.appendChild(el('span', 'video__ikona'));
      b.appendChild(el('span', 'video__nazev', nazev));
      b.appendChild(el('span', 'video__pozn', t.note));
      b.addEventListener('click', function () {
        var f = document.createElement('iframe');
        f.src = 'https://www.youtube-nocookie.com/embed/' + yt + '?autoplay=1&rel=0&modestbranding=1';
        f.title = nazev; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        f.referrerPolicy = 'strict-origin-when-cross-origin'; f.loading = 'lazy';
        plocha.textContent = ''; plocha.appendChild(f); plocha.classList.add('hraje');
      });
      plocha.appendChild(b);
    } else if (mp4) {
      var vid = document.createElement('video'); vid.controls = true; vid.preload = 'none'; vid.src = mp4; vid.setAttribute('playsinline', '');
      if (v.poster && /^video\/[A-Za-z0-9._\/-]+\.(webp|jpg)$/.test(v.poster)) vid.poster = v.poster;
      vid.setAttribute('aria-label', nazev); plocha.appendChild(vid);
    } else return null;
    li.appendChild(plocha);
    var telo = el('div', 'video__telo');
    if (v.ukazka) telo.appendChild(el('span', 'stitek stitek--ukazka', t.sample));
    telo.appendChild(el('h3', null, nazev));
    if (v.popis) telo.appendChild(el('p', null, tx(v.popis, l)));
    var meta = el('p', 'video__meta');
    var u = v.zdroj && bezpecnaUrl(v.zdroj.url);
    if (v.zdroj && v.zdroj.nazev) {
      meta.appendChild(document.createTextNode(t.src + ': '));
      if (u) { var a = el('a', null, v.zdroj.nazev); a.href = u; a.target = '_blank'; a.rel = 'noopener'; meta.appendChild(a); }
      else meta.appendChild(document.createTextNode(v.zdroj.nazev));
    }
    var h = bezpecnyHash(v.mapa);
    if (h) { if (meta.childNodes.length) meta.appendChild(document.createTextNode(' · ')); var m = el('a', null, t.map); m.href = (predpona || '') + h; meta.appendChild(m); }
    telo.appendChild(meta);
    li.appendChild(telo);
    return li;
  }

  function vykresli(ul, l, predpona) {
    if (!ul) return;
    nacti().then(function (d) {
      ul.textContent = '';
      (d.videa || []).forEach(function (v) { var li = karta(v, l, predpona); if (li) ul.appendChild(li); });
    }).catch(function () { ul.textContent = (T[l] || T.cs).error; });
  }
  window.EHVidea = { vykresli: vykresli };
})();
