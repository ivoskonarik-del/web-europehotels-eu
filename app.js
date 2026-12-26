/* EuropeHotels.eu – náhled mapového vyhledávání.
   Stav v URL (#cz/CZ052/CZ0525 nebo #hledat=Krkonoše), mapa d3-geo nad TopoJSON, data jen lokální snapshot. */
(function () {
  'use strict';

  // ---------- Státy (pořadí podle zadání) a jejich úrovně ----------
  var STATY = ['cz', 'sk', 'pl', 'hu', 'si', 'hr', 'it', 'de', 'at', 'ch', 'fr'];
  var ISO = { cz: 'CZ', sk: 'SK', pl: 'PL', hu: 'HU', si: 'SI', hr: 'HR', it: 'IT', de: 'DE', at: 'AT', ch: 'CH', fr: 'FR' };
  var NAZVY = {
    cs: { cz: 'Česko', sk: 'Slovensko', pl: 'Polsko', hu: 'Maďarsko', si: 'Slovinsko', hr: 'Chorvatsko', it: 'Itálie', de: 'Německo', at: 'Rakousko', ch: 'Švýcarsko', fr: 'Francie' },
    en: { cz: 'Czechia', sk: 'Slovakia', pl: 'Poland', hu: 'Hungary', si: 'Slovenia', hr: 'Croatia', it: 'Italy', de: 'Germany', at: 'Austria', ch: 'Switzerland', fr: 'France' },
    sk: { cz: 'Česko', sk: 'Slovensko', pl: 'Poľsko', hu: 'Maďarsko', si: 'Slovinsko', hr: 'Chorvátsko', it: 'Taliansko', de: 'Nemecko', at: 'Rakúsko', ch: 'Švajčiarsko', fr: 'Francúzsko' },
    de: { cz: 'Tschechien', sk: 'Slowakei', pl: 'Polen', hu: 'Ungarn', si: 'Slowenien', hr: 'Kroatien', it: 'Italien', de: 'Deutschland', at: 'Österreich', ch: 'Schweiz', fr: 'Frankreich' },
    pl: { cz: 'Czechy', sk: 'Słowacja', pl: 'Polska', hu: 'Węgry', si: 'Słowenia', hr: 'Chorwacja', it: 'Włochy', de: 'Niemcy', at: 'Austria', ch: 'Szwajcaria', fr: 'Francja' },
    hu: { cz: 'Csehország', sk: 'Szlovákia', pl: 'Lengyelország', hu: 'Magyarország', si: 'Szlovénia', hr: 'Horvátország', it: 'Olaszország', de: 'Németország', at: 'Ausztria', ch: 'Svájc', fr: 'Franciaország' },
    it: { cz: 'Cechia', sk: 'Slovacchia', pl: 'Polonia', hu: 'Ungheria', si: 'Slovenia', hr: 'Croazia', it: 'Italia', de: 'Germania', at: 'Austria', ch: 'Svizzera', fr: 'Francia' }
  };
  // názvy úrovní [regiony, podregiony] podle státu
  var UROVNE = {
    cs: { cz: ['Kraje', 'Okresy'], sk: ['Kraje', 'Okresy'], de: ['Spolkové země', 'Okresy'], at: ['Spolkové země', 'Oblasti'], pl: ['Vojvodství', 'Podregiony'],
          hu: ['Regiony', 'Župy'], si: ['Regiony', 'Statistické regiony'], hr: ['Regiony', 'Župy'], it: ['Regiony', 'Provincie'] },
    sk: { cz: ['Kraje', 'Okresy'], sk: ['Kraje', 'Okresy'], de: ['Spolkové krajiny', 'Okresy'], at: ['Spolkové krajiny', 'Oblasti'], pl: ['Vojvodstvá', 'Podregióny'],
          hu: ['Regióny', 'Župy'], si: ['Regióny', 'Štatistické regióny'], hr: ['Regióny', 'Župy'], it: ['Regióny', 'Provincie'] },
    en: { _: ['Regions', 'Districts'], de: ['Federal states', 'Districts'], it: ['Regions', 'Provinces'], hr: ['Regions', 'Counties'], hu: ['Regions', 'Counties'] },
    de: { _: ['Regionen', 'Bezirke'], de: ['Bundesländer', 'Kreise'], at: ['Bundesländer', 'Bezirke'], cz: ['Regionen (Kraje)', 'Bezirke'], sk: ['Regionen (Kraje)', 'Bezirke'], it: ['Regionen', 'Provinzen'], hr: ['Regionen', 'Gespanschaften'],
          hu: ['Komitate', 'Kreise (járások)'], pl: ['Woiwodschaften', 'Kreise (powiaty)'] },
    // 22. 12. 2026: PL, HU, IT
    pl: { _: ['Regiony', 'Powiaty'], cz: ['Kraje', 'Powiaty'], sk: ['Kraje', 'Powiaty'], pl: ['Województwa', 'Powiaty'], hu: ['Komitaty', 'Powiaty (járások)'],
          de: ['Kraje związkowe', 'Powiaty'], at: ['Kraje związkowe', 'Powiaty'], it: ['Regiony', 'Prowincje'], hr: ['Regiony', 'Żupanie'], si: ['Regiony', 'Regiony statystyczne'] },
    hu: { _: ['Régiók', 'Járások'], cz: ['Kerületek (kraje)', 'Járások'], sk: ['Kerületek (kraje)', 'Járások'], pl: ['Vajdaságok', 'Járások (powiatok)'], hu: ['Vármegyék', 'Járások'],
          de: ['Tartományok', 'Járások'], at: ['Tartományok', 'Járások'], it: ['Régiók', 'Megyék'], hr: ['Régiók', 'Megyék'], si: ['Régiók', 'Statisztikai régiók'] },
    it: { _: ['Regioni', 'Distretti'], cz: ['Regioni (kraje)', 'Distretti'], sk: ['Regioni (kraje)', 'Distretti'], pl: ['Voivodati', 'Distretti (powiat)'], hu: ['Contee', 'Distretti (járás)'],
          de: ['Länder', 'Circondari'], at: ['Länder', 'Distretti'], it: ['Regioni', 'Province'], hr: ['Regioni', 'Contee'], si: ['Regioni', 'Regioni statistiche'] }
  };
  // AT, PL, HU (20. 12. 2026): mapa hotová až po okresy, ubytování zatím nejsou -> „nově na mapě“, ne šrafa „připravujeme“
  var HOTOVE = { at: 1, pl: 1, hu: 1, ch: 1, fr: 1, si: 1 };   // CH, FR, SI 26. 12. 2026
  UROVNE.cs.at = ['Spolkové země', 'Okresy']; UROVNE.cs.pl = ['Vojvodství', 'Okresy (powiaty)']; UROVNE.cs.hu = ['Župy', 'Okresy (járások)'];
  UROVNE.sk.at = ['Spolkové krajiny', 'Okresy']; UROVNE.sk.pl = ['Vojvodstvá', 'Okresy (powiaty)']; UROVNE.sk.hu = ['Župy', 'Okresy (járások)'];
  UROVNE.en.at = ['Federal states', 'Districts']; UROVNE.en.pl = ['Voivodeships', 'Counties (powiaty)']; UROVNE.en.hu = ['Counties', 'Districts (járások)'];
  UROVNE.cs.ch = ["Kantony", "Okresy"]; UROVNE.cs.fr = ["Regiony", "Departementy"]; UROVNE.cs.si = ["Regiony", "Občiny"];
  UROVNE.sk.ch = ["Kantóny", "Okresy"]; UROVNE.sk.fr = ["Regióny", "Departementy"]; UROVNE.sk.si = ["Regióny", "Občiny"];
  UROVNE.en.ch = ["Cantons", "Districts"]; UROVNE.en.fr = ["Regions", "Departments"]; UROVNE.en.si = ["Regions", "Municipalities"];
  UROVNE.de.ch = ["Kantone", "Bezirke"]; UROVNE.de.fr = ["Regionen", "Départements"]; UROVNE.de.si = ["Regionen", "Gemeinden"];
  UROVNE.pl.ch = ["Kantony", "Okręgi"]; UROVNE.pl.fr = ["Regiony", "Departamenty"]; UROVNE.pl.si = ["Regiony", "Gminy"];
  UROVNE.hu.ch = ["Kantonok", "Járások"]; UROVNE.hu.fr = ["Régiók", "Megyék"]; UROVNE.hu.si = ["Régiók", "Községek"];
  UROVNE.it.ch = ["Cantoni", "Distretti"]; UROVNE.it.fr = ["Regioni", "Dipartimenti"]; UROVNE.it.si = ["Regioni", "Comuni"];
  // názvy regionů podle jazyka (okresy zůstávají v místním jazyce, jak je píší mapy i místní)
  var REGIONY = {
    AT11: ['Burgenland', 'Burgenland', 'Burgenland', 'Burgenland', 'Burgenland', 'Burgenland', 'Burgenland'], AT12: ['Dolní Rakousy', 'Dolné Rakúsko', 'Lower Austria', 'Niederösterreich', 'Dolna Austria', 'Alsó-Ausztria', 'Bassa Austria'],
    AT13: ['Vídeň', 'Viedeň', 'Vienna', 'Wien', 'Wiedeń', 'Bécs', 'Vienna'], AT21: ['Korutany', 'Korutánsko', 'Carinthia', 'Kärnten', 'Karyntia', 'Karintia', 'Carinzia'], AT22: ['Štýrsko', 'Štajersko', 'Styria', 'Steiermark', 'Styria', 'Stájerország', 'Stiria'],
    AT31: ['Horní Rakousy', 'Horné Rakúsko', 'Upper Austria', 'Oberösterreich', 'Górna Austria', 'Felső-Ausztria', 'Alta Austria'], AT32: ['Salcbursko', 'Salzbursko', 'Salzburg', 'Salzburg', 'Salzburg', 'Salzburg', 'Salisburghese'],
    AT33: ['Tyrolsko', 'Tirolsko', 'Tyrol', 'Tirol', 'Tyrol', 'Tirol', 'Tirolo'], AT34: ['Vorarlbersko', 'Vorarlbersko', 'Vorarlberg', 'Vorarlberg', 'Vorarlberg', 'Vorarlberg', 'Vorarlberg'],
    'PL-DS': ['Dolnoslezské', 'Dolnosliezske', 'Lower Silesia', 'Niederschlesien', 'Dolnośląskie', 'Alsó-Szilézia', 'Bassa Slesia'], 'PL-KP': ['Kujavsko-pomořské', 'Kujavsko-pomoranské', 'Kuyavia-Pomerania', 'Kujawien-Pommern', 'Kujawsko-Pomorskie', 'Kujávia-Pomeránia', 'Cuiavia-Pomerania'],
    'PL-LB': ['Lubušské', 'Lubušské', 'Lubusz', 'Lebus', 'Lubuskie', 'Lubusz', 'Lubusz'], 'PL-LD': ['Lodžské', 'Lodžské', 'Łódź', 'Łódź', 'Łódzkie', 'Łódź', 'Łódź'], 'PL-LU': ['Lublinské', 'Lublinské', 'Lublin', 'Lublin', 'Lubelskie', 'Lublin', 'Lublino'],
    'PL-MA': ['Malopolské', 'Malopoľské', 'Lesser Poland', 'Kleinpolen', 'Małopolskie', 'Kis-Lengyelország', 'Piccola Polonia'], 'PL-MZ': ['Mazovské', 'Mazovské', 'Masovia', 'Masowien', 'Mazowieckie', 'Mazóvia', 'Masovia'],
    'PL-OP': ['Opolské', 'Opolské', 'Opole', 'Oppeln', 'Opolskie', 'Opole', 'Opole'], 'PL-PD': ['Podleské', 'Podlaské', 'Podlaskie', 'Podlachien', 'Podlaskie', 'Podlasie', 'Podlachia'], 'PL-PK': ['Podkarpatské', 'Podkarpatské', 'Subcarpathia', 'Karpatenvorland', 'Podkarpackie', 'Podkarpacie', 'Precarpazia'],
    'PL-PM': ['Pomořské', 'Pomoranské', 'Pomerania', 'Pommern', 'Pomorskie', 'Pomeránia', 'Pomerania'], 'PL-SK': ['Svatokřížské', 'Svätokrížske', 'Holy Cross', 'Heiligkreuz', 'Świętokrzyskie', 'Szentkereszt', 'Santa Croce'],
    'PL-SL': ['Slezské', 'Sliezske', 'Silesia', 'Schlesien', 'Śląskie', 'Szilézia', 'Slesia'], 'PL-WN': ['Varmijsko-mazurské', 'Varmsko-mazurské', 'Warmia-Masuria', 'Ermland-Masuren', 'Warmińsko-Mazurskie', 'Varmia-Mazúria', 'Varmia-Masuria'],
    'PL-WP': ['Velkopolské', 'Veľkopoľské', 'Greater Poland', 'Großpolen', 'Wielkopolskie', 'Nagy-Lengyelország', 'Grande Polonia'], 'PL-ZP': ['Západopomořské', 'Západopomoranské', 'West Pomerania', 'Westpommern', 'Zachodniopomorskie', 'Nyugat-Pomeránia', 'Pomerania Occidentale'],
    HU110: ['Budapešť', 'Budapešť', 'Budapest', 'Budapest', 'Budapeszt', 'Budapest', 'Budapest'],
    // CH, FR, SI (26. 12. 2026)
    CH011: ["Vaud", "Vaud", "Vaud", "Waadt", "Vaud", "Vaud", "Vaud"],
    CH012: ["Valais", "Valais", "Valais", "Wallis", "Valais", "Valais", "Vallese"],
    CH013: ["Ženeva", "Ženeva", "Geneva", "Genf", "Genewa", "Genf", "Ginevra"],
    CH021: ["Bern", "Bern", "Bern", "Bern", "Berno", "Bern", "Berna"],
    CH022: ["Fribourg", "Fribourg", "Fribourg", "Freiburg", "Fryburg", "Fribourg", "Friburgo"],
    CH023: ["Solothurn", "Solothurn", "Solothurn", "Solothurn", "Solura", "Solothurn", "Soletta"],
    CH024: ["Neuchâtel", "Neuchâtel", "Neuchâtel", "Neuenburg", "Neuchâtel", "Neuchâtel", "Neuchâtel"],
    CH025: ["Jura", "Jura", "Jura", "Jura", "Jura", "Jura", "Giura"],
    CH031: ["Basilej-město", "Bazilej-mesto", "Basel-Stadt", "Basel-Stadt", "Bazylea-Miasto", "Bázel-Város", "Basilea Città"],
    CH032: ["Basilej-venkov", "Bazilej-vidiek", "Basel-Landschaft", "Basel-Landschaft", "Bazylea-Okręg", "Bázel-Vidék", "Basilea Campagna"],
    CH033: ["Aargau", "Aargau", "Aargau", "Aargau", "Argowia", "Aargau", "Argovia"],
    CH040: ["Curych", "Zürich", "Zurich", "Zürich", "Zurych", "Zürich", "Zurigo"],
    CH051: ["Glarus", "Glarus", "Glarus", "Glarus", "Glarus", "Glarus", "Glarona"],
    CH052: ["Schaffhausen", "Schaffhausen", "Schaffhausen", "Schaffhausen", "Szafuza", "Schaffhausen", "Sciaffusa"],
    CH053: ["Appenzell Ausserrhoden", "Appenzell Ausserrhoden", "Appenzell Ausserrhoden", "Appenzell Ausserrhoden", "Appenzell Ausserrhoden", "Appenzell Ausserrhoden", "Appenzello Esterno"],
    CH054: ["Appenzell Innerrhoden", "Appenzell Innerrhoden", "Appenzell Innerrhoden", "Appenzell Innerrhoden", "Appenzell Innerrhoden", "Appenzell Innerrhoden", "Appenzello Interno"],
    CH055: ["St. Gallen", "St. Gallen", "St. Gallen", "St. Gallen", "Sankt Gallen", "St. Gallen", "San Gallo"],
    CH056: ["Graubünden", "Graubünden", "Graubünden", "Graubünden", "Gryzonia", "Graubünden", "Grigioni"],
    CH057: ["Thurgau", "Thurgau", "Thurgau", "Thurgau", "Turgowia", "Thurgau", "Turgovia"],
    CH061: ["Lucern", "Luzern", "Lucerne", "Luzern", "Lucerna", "Luzern", "Lucerna"],
    CH062: ["Uri", "Uri", "Uri", "Uri", "Uri", "Uri", "Uri"],
    CH063: ["Schwyz", "Schwyz", "Schwyz", "Schwyz", "Schwyz", "Schwyz", "Svitto"],
    CH064: ["Obwalden", "Obwalden", "Obwalden", "Obwalden", "Obwalden", "Obwalden", "Obvaldo"],
    CH065: ["Nidwalden", "Nidwalden", "Nidwalden", "Nidwalden", "Nidwalden", "Nidwalden", "Nidvaldo"],
    CH066: ["Zug", "Zug", "Zug", "Zug", "Zug", "Zug", "Zugo"],
    CH070: ["Ticino", "Ticino", "Ticino", "Tessin", "Ticino", "Ticino", "Ticino"],
    FR1: ["Île-de-France (Paříž)", "Île-de-France (Paríž)", "Île-de-France (Paris)", "Île-de-France (Paris)", "Île-de-France (Paryż)", "Île-de-France (Párizs)", "Île-de-France (Parigi)"],
    FRB: ["Centre-Val de Loire", "Centre-Val de Loire", "Centre-Val de Loire", "Centre-Val de Loire", "Centre-Val de Loire", "Centre-Val de Loire", "Centro-Valle della Loira"],
    FRC: ["Burgundsko-Franche-Comté", "Burgundsko-Franche-Comté", "Burgundy-Franche-Comté", "Burgund-Franche-Comté", "Burgundia-Franche-Comté", "Burgundia-Franche-Comté", "Borgogna-Franca Contea"],
    FRD: ["Normandie", "Normandia", "Normandy", "Normandie", "Normandia", "Normandia", "Normandia"],
    FRE: ["Hauts-de-France", "Hauts-de-France", "Hauts-de-France", "Hauts-de-France", "Hauts-de-France", "Hauts-de-France", "Hauts-de-France"],
    FRF: ["Grand Est", "Grand Est", "Grand Est", "Grand Est", "Grand Est", "Grand Est", "Grand Est"],
    FRG: ["Pays de la Loire", "Pays de la Loire", "Pays de la Loire", "Pays de la Loire", "Pays de la Loire", "Pays de la Loire", "Paesi della Loira"],
    FRH: ["Bretaň", "Bretónsko", "Brittany", "Bretagne", "Bretania", "Bretagne", "Bretagna"],
    FRI: ["Nová Akvitánie", "Nové Akvitánsko", "Nouvelle-Aquitaine", "Nouvelle-Aquitaine", "Nowa Akwitania", "Új-Akvitánia", "Nuova Aquitania"],
    FRJ: ["Okcitánie", "Okcitánsko", "Occitania", "Okzitanien", "Oksytania", "Okcitánia", "Occitania"],
    FRK: ["Auvergne-Rhône-Alpes", "Auvergne-Rhône-Alpes", "Auvergne-Rhône-Alpes", "Auvergne-Rhône-Alpes", "Owernia-Rodan-Alpy", "Auvergne-Rhône-Alpes", "Alvernia-Rodano-Alpi"],
    FRL: ["Provence a Azurové pobřeží", "Provence a Azúrové pobrežie", "Provence & French Riviera", "Provence & Côte d’Azur", "Prowansja-Lazurowe Wyb.", "Provence és Côte d’Azur", "Provenza-Costa Azzurra"],
    FRM: ["Korsika", "Korzika", "Corsica", "Korsika", "Korsyka", "Korzika", "Corsica"],
    SI031: ["Pomurska", "Pomurska", "Mura", "Mur-Region", "Pomurska", "Mura-vidék", "Pomurska"],
    SI032: ["Podravska", "Podravska", "Drava", "Drau-Region", "Podravska", "Dráva-vidék", "Podravska"],
    SI033: ["Koroška", "Koroška", "Carinthia", "Kärnten", "Koroška", "Karintia", "Carinzia"],
    SI034: ["Savinjska", "Savinjska", "Savinja", "Savinjska", "Savinjska", "Savinjska", "Savinjska"],
    SI035: ["Zasavska", "Zasavska", "Central Sava", "Zasavska", "Zasavska", "Zasavska", "Zasavska"],
    SI036: ["Posavska", "Posavska", "Lower Sava", "Posavska", "Posavska", "Posavska", "Posavska"],
    SI037: ["Jihovýchodní Slovinsko", "Juhovýchodné Slovinsko", "Southeast Slovenia", "Südostslowenien", "Słowenia Płd.-Wschodnia", "Délkelet-Szlovénia", "Slovenia sudorientale"],
    SI038: ["Primorsko-notranjska", "Primorsko-notranjska", "Littoral-Inner Carniola", "Primorsko-notranjska", "Primorsko-notranjska", "Primorsko-notranjska", "Primorsko-notranjska"],
    SI041: ["Střední Slovinsko", "Stredné Slovinsko", "Central Slovenia", "Zentralslowenien", "Słowenia Środkowa", "Közép-Szlovénia", "Slovenia centrale"],
    SI042: ["Gorenjska", "Gorenjska", "Upper Carniola", "Oberkrain", "Gorenjska", "Gorenjska", "Alta Carniola"],
    SI043: ["Goriška", "Goriška", "Gorizia", "Goriška", "Goriška", "Goriška", "Goriziano"],
    SI044: ["Pobřeží a Kras", "Pobrežie a Kras", "Coastal-Karst", "Küste und Karst", "Wybrzeże i Kras", "Tengerpart és Karszt", "Litorale-Carso"],
    CZ010: ['Hlavní město Praha', 'Hlavné mesto Praha', 'Prague', 'Prag', 'Praga', 'Prága', 'Praga']
  };
  var JIDX = { cs: 0, sk: 1, en: 2, de: 3, pl: 4, hu: 5, it: 6 };
  function jmeno(f) {
    var p = f.properties, r = REGIONY[p.id];
    if (p.pseudo) return jmeno(oblastIndex[p.parent]) + ' – ' + t('unassigned');   // „Praha – nezařazeno“
    return r ? r[JIDX[lang]] : p.name;
  }

  var T = {
    cs: {
      preview: 'Náhled – ukázková verze, ne finální web', previewSrc: 'data z penzion-hotel.cz', navHome: 'úvod', navMap: 'mapa ubytování', navAbout: 'o katalogu', navHotels: 'pro hotely',
      heroTitle: 'Najděte ubytování v celé Evropě', heroSub: [' v katalogu, mapa pokrývá ', ' států. Rezervujete přímo u ubytovatele.'], searchBtn: 'Vyhledat', srcPhoto: 'fotografie', noPhoto: 'bez fotky', detail: 'Detail',
      searchLabel: 'Hledat ubytování', searchPh: 'Obec, město nebo hotel',
      europe: 'Evropa', states: 'Státy', back: '‹ Zpět', results: 'Výsledky hledání',
      nStates: '11 států', acc: ['ubytování', 'ubytování', 'ubytování'], soon: 'připravujeme', zeroSoon: '0 ubytování, připravujeme',
      soonNote: 'V tomto státě katalog teprve plníme. Regiony jsou připravené, ubytování přibudou.',
      allIn: 'Ubytování', all: 'Vše', sort: 'Řadit', sortStars: 'hvězdičky', sortName: 'název', sortPrice: 'cena', more: 'Zobrazit další',
      web: 'Web a rezervace', direct: 'rezervace přímo u ubytovatele', from: 'od', night: 'noc', beds: 'lůžek',
      hint: 'Vyberte stát na mapě, nebo hledejte podle názvu hotelu, obce či oblasti.',
      grpHotel: 'Ubytování', grpPlace: 'Obce a města', grpArea: 'Turistické oblasti', grpMap: 'Kraje a okresy', grpType: 'Typy ubytování', grpState: 'Státy',
      noMatch: 'Nic nenalezeno. Zkuste jiný název obce nebo hotelu.', searchAll: 'Hledat všude:', legendLow: 'méně', legendHigh: 'více ubytování', legendZero: 'zatím 0',
      notActive: 'zatím není v katalogu',
      aboutTitle: 'Katalog, ne cestovní kancelář', aboutText: 'U každého ubytování vede odkaz přímo na jeho web nebo rezervační formulář. Platí se hotelu, ne nám. Ceny a dostupnost vždy ověřte u ubytovatele.',
      hotelsTitle: 'Hosté rezervují přímo u vás', hotelsText: 'EuropeHotels.eu je katalog, ne cestovní kancelář. Hosté si u nás vyberou a pokračují rovnou na váš web nebo rezervační formulář.',
      tipsTitle: 'Oblasti s největší nabídkou', tipsSub: 'Turistické oblasti seřazené podle počtu ubytování v katalogu', hotelsKicker: 'Pro hotely a penziony', hotelsBtn: 'Kontaktovat nás', contact: 'kontakt', srcVideo: 'video', place: ['ubytování','ubytování'],
      hp1t: 'Roční poplatek', hp1: 'Zápis platíte jednou ročně. Z rezervací si nebereme provizi.', hp2t: 'Odkaz přímo na váš web', hp2: 'U ubytování vede tlačítko na váš web nebo rezervační formulář.', hp3t: 'Měsíční statistika', hp3: 'Jednou měsíčně uvidíte, kolik lidí si váš zápis prohlédlo a kolik jich přešlo na váš web.',
      footPreview: 'ukázková verze katalogu, údaje o ubytování převzaty z penzion-hotel.cz', srcBounds: 'Administrativní hranice', srcCz: 'okresy ČR', srcSk: 'okresy SR', srcFont: 'písmo',
      snapshot: 'stav k', mapTitle: 'Mapa Evropy s počty ubytování',
      footPreviewTitle: 'Náhled, ne finální verze', footPreviewText: 'Ukázka pro majitele katalogu. Vzhled, texty i funkce se ještě budou upravovat. Ubytování jsou převzatá z katalogu penzion-hotel.cz, ceny a dostupnost vždy ověřte u ubytovatele.'
    },
    sk: {
      preview: 'Náhľad – ukážková verzia, nie finálny web', previewSrc: 'dáta z penzion-hotel.cz', navHome: 'úvod', navMap: 'mapa ubytovania', navAbout: 'o katalógu', navHotels: 'pre hotely',
      heroTitle: 'Nájdite ubytovanie v celej Európe', heroSub: [' v katalógu, mapa pokrýva ', ' krajín. Rezervujete priamo u ubytovateľa.'], searchBtn: 'Hľadať', srcPhoto: 'fotografie', noPhoto: 'bez fotky', detail: 'Detail',
      searchLabel: 'Hľadať ubytovanie', searchPh: 'Obec, mesto alebo hotel',
      europe: 'Európa', states: 'Krajiny', back: '‹ Späť', results: 'Výsledky hľadania',
      nStates: '11 krajín', acc: ['ubytovanie', 'ubytovania', 'ubytovaní'], soon: 'pripravujeme', zeroSoon: '0 ubytovaní, pripravujeme',
      soonNote: 'V tejto krajine katalóg ešte len plníme. Regióny sú pripravené, ubytovanie pribudne.',
      allIn: 'Ubytovanie', all: 'Všetko', sort: 'Zoradiť', sortStars: 'hviezdičky', sortName: 'názov', sortPrice: 'cena', more: 'Zobraziť ďalšie',
      web: 'Web a rezervácia', direct: 'rezervácia priamo u ubytovateľa', from: 'od', night: 'noc', beds: 'lôžok',
      hint: 'Vyberte krajinu na mape alebo hľadajte podľa názvu hotela, obce či oblasti.',
      grpHotel: 'Ubytovanie', grpPlace: 'Obce a mestá', grpArea: 'Turistické oblasti', grpMap: 'Kraje a okresy', grpType: 'Typy ubytovania', grpState: 'Krajiny',
      noMatch: 'Nič sme nenašli. Skúste iný názov obce alebo hotela.', searchAll: 'Hľadať všade:', legendLow: 'menej', legendHigh: 'viac ubytovaní', legendZero: 'zatiaľ 0',
      notActive: 'zatiaľ nie je v katalógu',
      aboutTitle: 'Katalóg, nie cestovná kancelária', aboutText: 'Pri každom ubytovaní vedie odkaz priamo na jeho web alebo rezervačný formulár. Platí sa hotelu, nie nám. Ceny a dostupnosť si vždy overte u ubytovateľa.',
      hotelsTitle: 'Hostia rezervujú priamo u vás', hotelsText: 'EuropeHotels.eu je katalóg, nie cestovná kancelária. Hostia si u nás vyberú a pokračujú rovno na váš web alebo rezervačný formulár.',
      tipsTitle: 'Oblasti s najväčšou ponukou', tipsSub: 'Turistické oblasti zoradené podľa počtu ubytovaní v katalógu', hotelsKicker: 'Pre hotely a penzióny', hotelsBtn: 'Kontaktovať nás', contact: 'kontakt', srcVideo: 'video',
      hp1t: 'Ročný poplatok', hp1: 'Zápis platíte raz ročne. Z rezervácií si neberieme províziu.', hp2t: 'Odkaz priamo na váš web', hp2: 'Pri ubytovaní vedie tlačidlo na váš web alebo rezervačný formulár.', hp3t: 'Mesačná štatistika', hp3: 'Raz mesačne uvidíte, koľko ľudí si váš zápis pozrelo a koľko z nich prešlo na váš web.',
      footPreview: 'ukážková verzia katalógu, údaje o ubytovaní prevzaté z penzion-hotel.cz', srcBounds: 'Administratívne hranice', srcCz: 'okresy ČR', srcSk: 'okresy SR', srcFont: 'písmo',
      snapshot: 'stav k', mapTitle: 'Mapa Európy s počtami ubytovaní',
      footPreviewTitle: 'Náhľad, nie finálna verzia', footPreviewText: 'Ukážka pre majiteľa katalógu. Vzhľad, texty aj funkcie sa ešte budú upravovať. Ubytovanie je prevzaté z katalógu penzion-hotel.cz, ceny a dostupnosť si vždy overte u ubytovateľa.'
    },
    en: {
      preview: 'Preview – demo version, not the final website', previewSrc: 'data from penzion-hotel.cz', navHome: 'home', navMap: 'accommodation map', navAbout: 'about', navHotels: 'for hotels',
      heroTitle: 'Find a place to stay anywhere in Europe', heroSub: [' in the catalogue, the map covers ', ' countries. Book directly with the host.'], searchBtn: 'Search', srcPhoto: 'photos', noPhoto: 'no photo', detail: 'Details',
      searchLabel: 'Search accommodation', searchPh: 'Hotel, town or area',
      europe: 'Europe', states: 'Countries', back: '‹ Back', results: 'Search results',
      nStates: '11 countries', acc: ['place to stay', 'places to stay', 'places to stay'], soon: 'coming soon', zeroSoon: '0 places, coming soon',
      soonNote: 'We are still filling the catalogue for this country. Regions are ready, places to stay will follow.',
      allIn: 'Places to stay', all: 'All', sort: 'Sort', sortStars: 'stars', sortName: 'name', sortPrice: 'price', more: 'Show more',
      web: 'Website & booking', direct: 'book directly with the host', from: 'from', night: 'night', beds: 'beds',
      hint: 'Pick a country on the map, or search by hotel, town or area.',
      grpHotel: 'Places to stay', grpPlace: 'Towns', grpArea: 'Tourist areas', grpMap: 'Regions and districts', grpType: 'Types', grpState: 'Countries',
      noMatch: 'Nothing found. Try another town or hotel name.', searchAll: 'Search everywhere:', legendLow: 'fewer', legendHigh: 'more places', legendZero: 'none yet',
      notActive: 'not in the catalogue yet',
      aboutTitle: 'A catalogue, not a travel agency', aboutText: 'Every listing links straight to the property’s own website or booking form. You pay the hotel, not us. Always check prices and availability with the host.',
      hotelsTitle: 'Guests book directly with you', hotelsText: 'EuropeHotels.eu is a catalogue, not a travel agency. Guests choose here and continue straight to your website or booking form.',
      tipsTitle: 'Areas with the most listings', tipsSub: 'Tourist areas ranked by the number of places to stay in the catalogue', hotelsKicker: 'For hotels and guesthouses', hotelsBtn: 'Contact us', contact: 'contact', srcVideo: 'video',
      hp1t: 'Annual fee', hp1: 'You pay for the listing once a year. We take no booking commission.', hp2t: 'A link straight to your website', hp2: 'Each listing has a button to your own website or booking form.', hp3t: 'Monthly statistics', hp3: 'Once a month you see how many people viewed your listing and how many went on to your website.',
      footPreview: 'demo version of the catalogue, accommodation data from penzion-hotel.cz', srcBounds: 'Administrative boundaries', srcCz: 'Czech districts', srcSk: 'Slovak districts', srcFont: 'typeface',
      snapshot: 'as of', mapTitle: 'Map of Europe with numbers of places to stay',
      footPreviewTitle: 'Preview, not the final version', footPreviewText: 'A demo for the catalogue owner. Design, texts and features will still change. Listings are taken from the penzion-hotel.cz catalogue; always check prices and availability with the host.'
    },
    de: {
      preview: 'Vorschau – Demoversion, nicht die endgültige Website', previewSrc: 'Daten von penzion-hotel.cz', navHome: 'Start', navMap: 'Unterkunftskarte', navAbout: 'über uns', navHotels: 'für Hotels',
      heroTitle: 'Unterkunft in ganz Europa finden', heroSub: [' im Katalog, die Karte umfasst ', ' Länder. Direkt beim Gastgeber buchen.'], searchBtn: 'Suchen', srcPhoto: 'Fotos', noPhoto: 'ohne Foto', detail: 'Details',
      searchLabel: 'Unterkunft suchen', searchPh: 'Hotel, Ort oder Region',
      europe: 'Europa', states: 'Länder', back: '‹ Zurück', results: 'Suchergebnisse',
      nStates: '11 Länder', acc: ['Unterkunft', 'Unterkünfte', 'Unterkünfte'], soon: 'in Vorbereitung', zeroSoon: '0 Unterkünfte, in Vorbereitung',
      soonNote: 'Für dieses Land füllen wir den Katalog gerade erst. Die Regionen sind bereit, Unterkünfte folgen.',
      allIn: 'Unterkünfte', all: 'Alle', sort: 'Sortieren', sortStars: 'Sterne', sortName: 'Name', sortPrice: 'Preis', more: 'Mehr anzeigen',
      web: 'Website & Buchung', direct: 'direkt beim Gastgeber buchen', from: 'ab', night: 'Nacht', beds: 'Betten',
      hint: 'Wählen Sie ein Land auf der Karte oder suchen Sie nach Hotel, Ort oder Region.',
      grpHotel: 'Unterkünfte', grpPlace: 'Orte', grpArea: 'Urlaubsregionen', grpMap: 'Regionen und Bezirke', grpType: 'Unterkunftsarten', grpState: 'Länder',
      noMatch: 'Nichts gefunden. Versuchen Sie einen anderen Ort oder Hotelnamen.', searchAll: 'Überall suchen:', legendLow: 'weniger', legendHigh: 'mehr Unterkünfte', legendZero: 'noch keine',
      notActive: 'noch nicht im Katalog',
      aboutTitle: 'Ein Katalog, kein Reisebüro', aboutText: 'Jeder Eintrag führt direkt zur Website oder zum Buchungsformular der Unterkunft. Sie zahlen dem Hotel, nicht uns. Preise und Verfügbarkeit bitte beim Gastgeber prüfen.',
      hotelsTitle: 'Gäste buchen direkt bei Ihnen', hotelsText: 'EuropeHotels.eu ist ein Katalog, kein Reisebüro. Gäste wählen hier und gehen direkt auf Ihre Website oder Ihr Buchungsformular.',
      tipsTitle: 'Regionen mit dem größten Angebot', tipsSub: 'Urlaubsregionen nach Anzahl der Unterkünfte im Katalog', hotelsKicker: 'Für Hotels und Pensionen', hotelsBtn: 'Kontakt aufnehmen', contact: 'Kontakt', srcVideo: 'Video',
      hp1t: 'Jahresgebühr', hp1: 'Sie zahlen den Eintrag einmal im Jahr. Wir nehmen keine Buchungsprovision.', hp2t: 'Link direkt auf Ihre Website', hp2: 'Jeder Eintrag führt mit einem Button auf Ihre Website oder Ihr Buchungsformular.', hp3t: 'Monatliche Statistik', hp3: 'Einmal im Monat sehen Sie, wie viele Ihren Eintrag angesehen haben und wie viele auf Ihre Website gewechselt sind.',
      footPreview: 'Demoversion des Katalogs, Unterkunftsdaten von penzion-hotel.cz', srcBounds: 'Verwaltungsgrenzen', srcCz: 'Bezirke CZ', srcSk: 'Bezirke SK', srcFont: 'Schrift',
      snapshot: 'Stand', mapTitle: 'Europakarte mit Anzahl der Unterkünfte',
      footPreviewTitle: 'Vorschau, nicht die endgültige Version', footPreviewText: 'Eine Demo für den Katalogbetreiber. Design, Texte und Funktionen werden noch angepasst. Die Unterkünfte stammen aus dem Katalog von penzion-hotel.cz; Preise und Verfügbarkeit bitte immer beim Gastgeber prüfen.'
    }
  };
  // doplňky 20. 12. 2026: jazykový výběr, novinky, AT/PL/HU („nově na mapě“), oblasti podle státu
  Object.assign(T.cs, {
    pragueParts: 'Městské obvody', srcCz: 'okresy ČR a obvody Prahy',
    unassigned: 'nezařazeno',
    videosTitle: 'Videa', videosSub: 'Videa z oblastí v katalogu. Přehrají se až po kliknutí.', navVideos: 'videa',
    otherNote: 'Tento stát zatím v katalogu není. Ubytování v něm připravujeme, mapu si můžete prohlédnout, přiblížit a posunout.', allEurope: 'Celá Evropa', zoomHintWheel: 'Přiblížení: Ctrl + kolečko, nebo tlačítka +/−', zoomIn: 'Přiblížit', zoomOut: 'Oddálit', zoomTouch: 'Dvěma prsty přiblížíte a posunete',
    srcAtPlHu: 'okresy AT, PL, HU, CH, SI',
    navBlog: 'novinky', lang: 'Jazyk', newOnMap: 'nově na mapě', soonHere: 'brzy ubytování', legendReady: 'nově na mapě, ubytování brzy',
    readyTitle: 'Zde brzy najdete ubytování', readyText: 'Mapa je hotová až po okresy: {r} a {s}. Ubytování sem přidáváme postupně.',
    readyTextR: 'Region je na mapě hotový: {s}. Ubytování sem přidáváme postupně.', readyTextS: 'Okres je na mapě připravený. Ubytování sem přidáváme postupně.',
    tipsTitleC: 'Oblasti s největší nabídkou', tipsTitleR: 'Oblíbené oblasti', tipsSubC: 'Turistické oblasti v zemi {c} podle počtu ubytování v katalogu',
    tipsAll: 'Celá nabídka', tipsSoonNote: 'Ubytování zatím přidáváme, karta ukáže oblast na mapě.', tipsMapA: 'Zobrazit na mapě', regions: ['region', 'regiony', 'regionů'], districts: ['okres', 'okresy', 'okresů']
  });
  Object.assign(T.sk, {
    pragueParts: 'Mestské obvody', srcCz: 'okresy ČR a obvody Prahy',
    unassigned: 'nezaradené',
    videosTitle: 'Videá', videosSub: 'Videá z oblastí v katalógu. Prehrajú sa až po kliknutí.', navVideos: 'videá',
    otherNote: 'Táto krajina zatiaľ v katalógu nie je. Ubytovanie v nej pripravujeme, mapu si môžete pozrieť, priblížiť a posunúť.', allEurope: 'Celá Európa', zoomHintWheel: 'Priblíženie: Ctrl + koliesko alebo tlačidlá +/−', zoomIn: 'Priblížiť', zoomOut: 'Oddialiť', zoomTouch: 'Dvoma prstami priblížite a posuniete',
    srcAtPlHu: 'okresy AT, PL, HU, CH, SI',
    navBlog: 'novinky', lang: 'Jazyk', newOnMap: 'nové na mape', soonHere: 'čoskoro ubytovanie', legendReady: 'nové na mape, ubytovanie čoskoro',
    readyTitle: 'Tu čoskoro nájdete ubytovanie', readyText: 'Mapa je hotová až po okresy: {r} a {s}. Ubytovanie sem pridávame postupne.',
    readyTextR: 'Región je na mape hotový: {s}. Ubytovanie sem pridávame postupne.', readyTextS: 'Okres je na mape pripravený. Ubytovanie sem pridávame postupne.',
    tipsTitleC: 'Oblasti s najväčšou ponukou', tipsTitleR: 'Obľúbené oblasti', tipsSubC: 'Turistické oblasti v krajine {c} podľa počtu ubytovaní v katalógu',
    tipsAll: 'Celá ponuka', tipsSoonNote: 'Ubytovanie zatiaľ pridávame, karta ukáže oblasť na mape.', tipsMapA: 'Zobraziť na mape', regions: ['región', 'regióny', 'regiónov'], districts: ['okres', 'okresy', 'okresov']
  });
  Object.assign(T.en, {
    pragueParts: 'City districts', srcCz: 'Czech districts and Prague city districts',
    unassigned: 'unassigned',
    videosTitle: 'Videos', videosSub: 'Videos from areas in the catalogue. They play only after you click.', navVideos: 'videos',
    otherNote: 'This country is not in the catalogue yet. Places to stay are coming; you can already explore, zoom and pan the map.', allEurope: 'All of Europe', zoomHintWheel: 'Zoom: Ctrl + scroll, or the +/− buttons', zoomIn: 'Zoom in', zoomOut: 'Zoom out', zoomTouch: 'Use two fingers to zoom and move',
    srcAtPlHu: 'districts AT, PL, HU, CH, SI',
    navBlog: 'news', lang: 'Language', newOnMap: 'new on the map', soonHere: 'places to stay soon', legendReady: 'new on the map, listings soon',
    readyTitle: 'Places to stay coming soon', readyText: 'The map is complete down to districts: {r} and {s}. We are adding places to stay step by step.',
    readyTextR: 'This region is complete on the map: {s}. We are adding places to stay step by step.', readyTextS: 'This district is ready on the map. We are adding places to stay step by step.',
    tipsTitleC: 'Areas with the most listings', tipsTitleR: 'Popular areas', tipsSubC: 'Tourist areas in {c} ranked by the number of places to stay',
    tipsAll: 'All listings', tipsSoonNote: 'Listings are on their way; each card shows the area on the map.', tipsMapA: 'Show on map', regions: ['region', 'regions', 'regions'], districts: ['district', 'districts', 'districts']
  });
  Object.assign(T.de, {
    pragueParts: 'Stadtbezirke', srcCz: 'Bezirke CZ und Prager Stadtbezirke',
    unassigned: 'nicht zugeordnet',
    videosTitle: 'Videos', videosSub: 'Videos aus den Regionen im Katalog. Sie laden erst nach dem Klick.', navVideos: 'Videos',
    otherNote: 'Dieses Land ist noch nicht im Katalog. Unterkünfte sind in Vorbereitung; die Karte können Sie schon ansehen, zoomen und verschieben.', allEurope: 'Ganz Europa', zoomHintWheel: 'Zoomen: Strg + Mausrad oder die Tasten +/−', zoomIn: 'Vergrößern', zoomOut: 'Verkleinern', zoomTouch: 'Mit zwei Fingern zoomen und verschieben',
    srcAtPlHu: 'Bezirke AT, PL, HU, CH, SI',
    navBlog: 'News', lang: 'Sprache', newOnMap: 'neu auf der Karte', soonHere: 'bald Unterkünfte', legendReady: 'neu auf der Karte, Unterkünfte bald',
    readyTitle: 'Hier finden Sie bald Unterkünfte', readyText: 'Die Karte ist bis auf Bezirksebene fertig: {r} und {s}. Unterkünfte kommen nach und nach dazu.',
    readyTextR: 'Diese Region ist auf der Karte fertig: {s}. Unterkünfte kommen nach und nach dazu.', readyTextS: 'Dieser Bezirk ist auf der Karte bereit. Unterkünfte kommen nach und nach dazu.',
    tipsTitleC: 'Regionen mit dem größten Angebot', tipsTitleR: 'Beliebte Regionen', tipsSubC: 'Urlaubsregionen in {c} nach Anzahl der Unterkünfte',
    tipsAll: 'Gesamtangebot', tipsSoonNote: 'Unterkünfte folgen; jede Karte zeigt die Region auf der Karte.', tipsMapA: 'Auf der Karte zeigen', regions: ['Region', 'Regionen', 'Regionen'], districts: ['Bezirk', 'Bezirke', 'Bezirke']
  });

  // PL, HU, IT (22. 12. 2026): stejné klíče jako cs/en (texty i doplňky z 20.–22. 12.)
  T.pl = {
    preview: 'Podgląd – wersja demonstracyjna, nie ostateczna strona', previewSrc: 'dane z penzion-hotel.cz', navHome: 'start', navMap: 'mapa noclegów', navAbout: 'o katalogu', navHotels: 'dla hoteli',
    heroTitle: 'Znajdź nocleg w całej Europie', heroSub: [' w katalogu, mapa obejmuje ', ' krajów. Rezerwujesz bezpośrednio w obiekcie.'], searchBtn: 'Szukaj', srcPhoto: 'zdjęcia', noPhoto: 'brak zdjęcia', detail: 'Szczegóły',
    searchLabel: 'Szukaj noclegu', searchPh: 'Miejscowość, miasto lub hotel',
    europe: 'Europa', states: 'Kraje', back: '‹ Wstecz', results: 'Wyniki wyszukiwania',
    nStates: '11 krajów', acc: ['nocleg', 'noclegi', 'noclegów'], soon: 'wkrótce', zeroSoon: '0 noclegów, wkrótce',
    soonNote: 'Katalog dla tego kraju dopiero uzupełniamy. Regiony są gotowe, noclegi wkrótce się pojawią.',
    allIn: 'Noclegi', all: 'Wszystkie', sort: 'Sortuj', sortStars: 'gwiazdki', sortName: 'nazwa', sortPrice: 'cena', more: 'Pokaż więcej',
    web: 'Strona i rezerwacja', direct: 'rezerwacja bezpośrednio w obiekcie', from: 'od', night: 'noc', beds: ['łóżko', 'łóżka', 'łóżek'],
    hint: 'Wybierz kraj na mapie albo wyszukaj hotel, miejscowość lub region.',
    grpHotel: 'Noclegi', grpPlace: 'Miejscowości', grpArea: 'Regiony turystyczne', grpMap: 'Regiony i powiaty', grpType: 'Rodzaje noclegów', grpState: 'Kraje',
    noMatch: 'Nic nie znaleziono. Spróbuj innej nazwy miejscowości lub hotelu.', searchAll: 'Szukaj wszędzie:', legendLow: 'mniej', legendHigh: 'więcej noclegów', legendZero: 'na razie 0',
    notActive: 'jeszcze nie ma w katalogu',
    aboutTitle: 'Katalog, a nie biuro podróży', aboutText: 'Przy każdym obiekcie jest link prosto do jego strony lub formularza rezerwacji. Płacisz hotelowi, nie nam. Ceny i dostępność zawsze sprawdzaj bezpośrednio w obiekcie.',
    hotelsTitle: 'Goście rezerwują bezpośrednio u Państwa', hotelsText: 'EuropeHotels.eu to katalog, a nie biuro podróży. Goście wybierają u nas obiekt i przechodzą prosto na Państwa stronę lub do formularza rezerwacji.',
    tipsTitle: 'Regiony z największą ofertą', tipsSub: 'Regiony turystyczne według liczby noclegów w katalogu', hotelsKicker: 'Dla hoteli i pensjonatów', hotelsBtn: 'Skontaktuj się z nami', contact: 'kontakt', srcVideo: 'wideo',
    hp1t: 'Opłata roczna', hp1: 'Za wpis płacą Państwo raz w roku. Nie pobieramy prowizji od rezerwacji.', hp2t: 'Link prosto na Państwa stronę', hp2: 'Przy obiekcie jest przycisk prowadzący na Państwa stronę lub do formularza rezerwacji.', hp3t: 'Miesięczne statystyki', hp3: 'Raz w miesiącu zobaczą Państwo, ile osób obejrzało wpis i ile z nich przeszło na Państwa stronę.',
    footPreview: 'wersja demonstracyjna katalogu, dane o noclegach z penzion-hotel.cz', srcBounds: 'Granice administracyjne', srcCz: 'powiaty Czech i dzielnice Pragi', srcSk: 'powiaty Słowacji', srcFont: 'krój pisma',
    snapshot: 'stan na', mapTitle: 'Mapa Europy z liczbą noclegów',
    footPreviewTitle: 'Podgląd, nie wersja ostateczna', footPreviewText: 'Wersja demonstracyjna dla właściciela katalogu. Wygląd, teksty i funkcje będą jeszcze zmieniane. Obiekty pochodzą z katalogu penzion-hotel.cz; ceny i dostępność zawsze sprawdzaj bezpośrednio w obiekcie.',
    pragueParts: 'Dzielnice', unassigned: 'bez przypisania',
    videosTitle: 'Filmy', videosSub: 'Filmy z regionów w katalogu. Odtwarzają się dopiero po kliknięciu.', navVideos: 'filmy',
    otherNote: 'Tego kraju nie ma jeszcze w katalogu. Noclegi przygotowujemy, a mapę możesz już oglądać, przybliżać i przesuwać.', allEurope: 'Cała Europa', zoomHintWheel: 'Przybliżanie: Ctrl + kółko myszy lub przyciski +/−', zoomIn: 'Przybliż', zoomOut: 'Oddal', zoomTouch: 'Dwoma palcami przybliżysz i przesuniesz mapę',
    srcAtPlHu: 'powiaty AT, PL, HU, CH, SI',
    navBlog: 'aktualności', lang: 'Język', newOnMap: 'nowość na mapie', soonHere: 'noclegi wkrótce', legendReady: 'nowość na mapie, noclegi wkrótce',
    readyTitle: 'Wkrótce znajdziesz tu noclegi', readyText: 'Mapa jest gotowa aż do poziomu powiatów: {r} i {s}. Noclegi dodajemy stopniowo.',
    readyTextR: 'Ten region jest już gotowy na mapie: {s}. Noclegi dodajemy stopniowo.', readyTextS: 'Ten powiat jest już gotowy na mapie. Noclegi dodajemy stopniowo.',
    tipsTitleC: 'Regiony z największą ofertą', tipsTitleR: 'Popularne regiony', tipsSubC: '{c}: regiony turystyczne według liczby noclegów w katalogu',
    tipsAll: 'Cała oferta', tipsSoonNote: 'Noclegi dopiero dodajemy, karta pokaże region na mapie.', tipsMapA: 'Pokaż na mapie', regions: ['region', 'regiony', 'regionów'], districts: ['powiat', 'powiaty', 'powiatów']
  };
  T.hu = {
    preview: 'Előnézet – bemutató verzió, nem a végleges oldal', previewSrc: 'adatok: penzion-hotel.cz', navHome: 'kezdőlap', navMap: 'szállástérkép', navAbout: 'a katalógusról', navHotels: 'szállásadóknak',
    heroTitle: 'Találjon szállást egész Európában', heroSub: [' a katalógusban, a térkép ', ' országot fed le. Közvetlenül a szállásadónál foglalhat.'], searchBtn: 'Keresés', srcPhoto: 'fotók', noPhoto: 'nincs fotó', detail: 'Részletek',
    searchLabel: 'Szállás keresése', searchPh: 'Település, város vagy szálloda',
    europe: 'Európa', states: 'Országok', back: '‹ Vissza', results: 'Találatok',
    nStates: '11 ország', acc: ['szállás', 'szállás', 'szállás'], soon: 'hamarosan', zeroSoon: '0 szállás, hamarosan',
    soonNote: 'Ennek az országnak a katalógusát még most töltjük fel. A régiók elkészültek, a szállások hamarosan érkeznek.',
    allIn: 'Szállások', all: 'Összes', sort: 'Rendezés', sortStars: 'csillag', sortName: 'név', sortPrice: 'ár', more: 'Továbbiak',
    web: 'Weboldal és foglalás', direct: 'foglalás közvetlenül a szállásadónál', from: 'már', night: 'éj', beds: 'férőhely',
    hint: 'Válasszon országot a térképen, vagy keressen szállodára, településre vagy régióra.',
    grpHotel: 'Szállások', grpPlace: 'Települések', grpArea: 'Turisztikai régiók', grpMap: 'Régiók és járások', grpType: 'Szállástípusok', grpState: 'Országok',
    noMatch: 'Nincs találat. Próbáljon másik település- vagy szállodanevet.', searchAll: 'Keresés mindenhol:', legendLow: 'kevesebb', legendHigh: 'több szállás', legendZero: 'még nincs',
    notActive: 'még nincs a katalógusban',
    aboutTitle: 'Katalógus, nem utazási iroda', aboutText: 'Minden szállásnál a link egyenesen a szállás saját weboldalára vagy foglalási űrlapjára vezet. A szállodának fizet, nem nekünk. Az árakat és a szabad helyeket mindig a szállásadónál ellenőrizze.',
    hotelsTitle: 'A vendégek közvetlenül Önnél foglalnak', hotelsText: 'Az EuropeHotels.eu katalógus, nem utazási iroda. A vendégek nálunk választanak, majd egyenesen az Ön weboldalára vagy foglalási űrlapjára lépnek tovább.',
    tipsTitle: 'A legnagyobb kínálatú régiók', tipsSub: 'Turisztikai régiók a katalógusban szereplő szállások száma szerint', hotelsKicker: 'Szállodáknak és panzióknak', hotelsBtn: 'Kapcsolatfelvétel', contact: 'kapcsolat', srcVideo: 'videó',
    hp1t: 'Éves díj', hp1: 'A megjelenésért évente egyszer fizet. A foglalások után nem kérünk jutalékot.', hp2t: 'Link egyenesen az Ön weboldalára', hp2: 'A szállás adatlapján egy gomb az Ön weboldalára vagy foglalási űrlapjára visz.', hp3t: 'Havi statisztika', hp3: 'Havonta egyszer láthatja, hányan nézték meg az adatlapját, és közülük hányan léptek tovább a weboldalára.',
    footPreview: 'a katalógus bemutató verziója, a szállások adatai a penzion-hotel.cz oldalról', srcBounds: 'Közigazgatási határok', srcCz: 'csehországi járások és prágai kerületek', srcSk: 'szlovákiai járások', srcFont: 'betűtípus',
    snapshot: 'állapot:', mapTitle: 'Európa térképe a szállások számával',
    footPreviewTitle: 'Előnézet, nem a végleges változat', footPreviewText: 'Bemutató a katalógus tulajdonosának. A megjelenés, a szövegek és a funkciók még változnak. A szállások a penzion-hotel.cz katalógusából származnak; az árakat és a szabad helyeket mindig a szállásadónál ellenőrizze.',
    pragueParts: 'Kerületek', unassigned: 'besorolás nélkül',
    videosTitle: 'Videók', videosSub: 'Videók a katalógus régióiból. Csak kattintás után indulnak.', navVideos: 'videók',
    otherNote: 'Ez az ország még nem szerepel a katalógusban. A szállásokat előkészítjük, a térképet viszont már most böngészheti, nagyíthatja és mozgathatja.', allEurope: 'Egész Európa', zoomHintWheel: 'Nagyítás: Ctrl + egérgörgő vagy a +/− gombok', zoomIn: 'Nagyítás', zoomOut: 'Kicsinyítés', zoomTouch: 'Két ujjal nagyíthat és mozgathat',
    srcAtPlHu: 'AT, PL, HU, CH, SI járások',
    navBlog: 'hírek', lang: 'Nyelv', newOnMap: 'új a térképen', soonHere: 'szállások hamarosan', legendReady: 'új a térképen, szállások hamarosan',
    readyTitle: 'Itt hamarosan szállásokat talál', readyText: 'A térkép járásszintig elkészült: {r} és {s}. A szállásokat folyamatosan töltjük fel.',
    readyTextR: 'Ez a régió elkészült a térképen: {s}. A szállásokat folyamatosan töltjük fel.', readyTextS: 'Ez a járás már elkészült a térképen. A szállásokat folyamatosan töltjük fel.',
    tipsTitleC: 'A legnagyobb kínálatú régiók', tipsTitleR: 'Népszerű régiók', tipsSubC: '{c}: turisztikai régiók a katalógusban szereplő szállások száma szerint',
    tipsAll: 'Teljes kínálat', tipsSoonNote: 'A szállásokat most töltjük fel, a kártya megmutatja a régiót a térképen.', tipsMapA: 'Megjelenítés a térképen', regions: ['régió', 'régió', 'régió'], districts: ['járás', 'járás', 'járás']
  };
  T.it = {
    preview: 'Anteprima – versione dimostrativa, non il sito definitivo', previewSrc: 'dati da penzion-hotel.cz', navHome: 'home', navMap: 'mappa degli alloggi', navAbout: 'il catalogo', navHotels: 'per gli hotel',
    heroTitle: 'Trova un alloggio in tutta Europa', heroSub: [' nel catalogo, la mappa copre ', ' paesi. Prenoti direttamente con la struttura.'], searchBtn: 'Cerca', srcPhoto: 'foto', noPhoto: 'senza foto', detail: 'Dettagli',
    searchLabel: 'Cerca un alloggio', searchPh: 'Località, città o hotel',
    europe: 'Europa', states: 'Paesi', back: '‹ Indietro', results: 'Risultati della ricerca',
    nStates: '11 paesi', acc: ['struttura', 'strutture', 'strutture'], soon: 'in arrivo', zeroSoon: '0 strutture, in arrivo',
    soonNote: 'Stiamo ancora completando il catalogo per questo paese. Le regioni sono pronte, gli alloggi arriveranno a breve.',
    allIn: 'Alloggi', all: 'Tutti', sort: 'Ordina per', sortStars: 'stelle', sortName: 'nome', sortPrice: 'prezzo', more: 'Mostra altri',
    web: 'Sito e prenotazione', direct: 'prenotazione diretta con la struttura', from: 'da', night: 'notte', beds: ['posto letto', 'posti letto', 'posti letto'],
    hint: 'Scegli un paese sulla mappa oppure cerca per hotel, località o zona.',
    grpHotel: 'Alloggi', grpPlace: 'Località', grpArea: 'Zone turistiche', grpMap: 'Regioni e distretti', grpType: 'Tipologie', grpState: 'Paesi',
    noMatch: 'Nessun risultato. Prova con un’altra località o un altro nome di hotel.', searchAll: 'Cerca ovunque:', legendLow: 'meno', legendHigh: 'più strutture', legendZero: 'ancora nessuna',
    notActive: 'non ancora nel catalogo',
    aboutTitle: 'Un catalogo, non un’agenzia di viaggi', aboutText: 'Ogni struttura rimanda direttamente al proprio sito o modulo di prenotazione. Paghi l’hotel, non noi. Verifica sempre prezzi e disponibilità con la struttura.',
    hotelsTitle: 'Gli ospiti prenotano direttamente da voi', hotelsText: 'EuropeHotels.eu è un catalogo, non un’agenzia di viaggi. Gli ospiti scelgono da noi e proseguono direttamente sul vostro sito o modulo di prenotazione.',
    tipsTitle: 'Le zone con più offerta', tipsSub: 'Zone turistiche ordinate per numero di strutture nel catalogo', hotelsKicker: 'Per hotel e pensioni', hotelsBtn: 'Contattaci', contact: 'contatti', srcVideo: 'video',
    hp1t: 'Quota annuale', hp1: 'L’inserimento si paga una volta l’anno. Non prendiamo commissioni sulle prenotazioni.', hp2t: 'Un link diretto al vostro sito', hp2: 'Ogni scheda ha un pulsante che porta al vostro sito o modulo di prenotazione.', hp3t: 'Statistiche mensili', hp3: 'Una volta al mese vedete quante persone hanno guardato la vostra scheda e quante sono passate al vostro sito.',
    footPreview: 'versione dimostrativa del catalogo, dati sugli alloggi da penzion-hotel.cz', srcBounds: 'Confini amministrativi', srcCz: 'distretti cechi e circoscrizioni di Praga', srcSk: 'distretti slovacchi', srcFont: 'carattere',
    snapshot: 'aggiornato al', mapTitle: 'Mappa d’Europa con il numero di strutture',
    footPreviewTitle: 'Anteprima, non la versione definitiva', footPreviewText: 'Una demo per il titolare del catalogo. Grafica, testi e funzioni cambieranno ancora. Le strutture provengono dal catalogo penzion-hotel.cz; verifica sempre prezzi e disponibilità con la struttura.',
    pragueParts: 'Circoscrizioni', unassigned: 'non assegnate',
    videosTitle: 'Video', videosSub: 'Video dalle zone del catalogo. Partono solo dopo il clic.', navVideos: 'video',
    otherNote: 'Questo paese non è ancora nel catalogo. Gli alloggi sono in arrivo; intanto puoi esplorare la mappa, ingrandirla e spostarla.', allEurope: 'Tutta l’Europa', zoomHintWheel: 'Zoom: Ctrl + rotellina oppure i pulsanti +/−', zoomIn: 'Ingrandisci', zoomOut: 'Riduci', zoomTouch: 'Usa due dita per ingrandire e spostare la mappa',
    srcAtPlHu: 'distretti AT, PL, HU, CH, SI',
    navBlog: 'novità', lang: 'Lingua', newOnMap: 'novità sulla mappa', soonHere: 'alloggi in arrivo', legendReady: 'novità sulla mappa, alloggi in arrivo',
    readyTitle: 'Presto qui troverai alloggi', readyText: 'La mappa è completa fino ai distretti: {r} e {s}. Aggiungiamo gli alloggi un po’ alla volta.',
    readyTextR: 'Questa regione è completa sulla mappa: {s}. Aggiungiamo gli alloggi un po’ alla volta.', readyTextS: 'Questo distretto è già pronto sulla mappa. Aggiungiamo gli alloggi un po’ alla volta.',
    tipsTitleC: 'Le zone con più offerta', tipsTitleR: 'Zone più amate', tipsSubC: '{c}: zone turistiche per numero di strutture nel catalogo',
    tipsAll: 'Tutta l’offerta', tipsSoonNote: 'Stiamo aggiungendo gli alloggi; ogni scheda mostra la zona sulla mappa.', tipsMapA: 'Mostra sulla mappa', regions: ['regione', 'regioni', 'regioni'], districts: ['distretto', 'distretti', 'distretti']
  };

  // na ostré doméně europehotels.eu (GitHub Pages, od 22. 12. 2026) jiný text horního pruhu; na pages.dev zůstává „Náhled“
  if (/(^|\.)europehotels\.eu$/.test(location.hostname)) {
    T.cs.preview = 'Web ve výstavbě – ukázková verze'; T.sk.preview = 'Web vo výstavbe – ukážková verzia';
    T.en.preview = 'Website under construction – preview version'; T.de.preview = 'Website im Aufbau – Vorschauversion';
    T.pl.preview = 'Strona w budowie – wersja demonstracyjna'; T.hu.preview = 'Az oldal fejlesztés alatt – bemutató verzió';
    T.it.preview = 'Sito in costruzione – versione di anteprima';
  }
  // typy ubytování (ze zdroje česky) – překlad pro SK/EN/DE/PL/HU/IT
  var TYPY = {
    en: { 'Hotel': 'Hotel', 'Penzion': 'Guesthouse', 'Lázeňský hotel': 'Spa hotel', 'Apartmány': 'Apartments', 'Horský hotel': 'Mountain hotel', 'Chata': 'Cottage', 'Horská chata': 'Mountain hut',
          'Lázeňské sanatorium': 'Spa sanatorium', 'Villa': 'Villa', 'Wellness hotel': 'Wellness hotel', 'Zámek': 'Château', 'Hotel Garni': 'Hotel garni', 'Ubytování v soukromí': 'Private rooms',
          'Apartmánový dům': 'Apartment house', 'Vinařský penzion': 'Winery guesthouse', 'Ubytovna': 'Budget lodging', 'Hostel': 'Hostel', 'Botel': 'Boatel', 'Kemp': 'Campsite',
          'Rekreační středisko': 'Holiday resort', 'Bungalov': 'Bungalow', 'Studentská kolej': 'Student residence', 'Vinařství': 'Winery', 'Srub': 'Log cabin' },
    sk: { 'Hotel': 'Hotel', 'Penzion': 'Penzión', 'Lázeňský hotel': 'Kúpeľný hotel', 'Apartmány': 'Apartmány', 'Horský hotel': 'Horský hotel', 'Chata': 'Chata', 'Horská chata': 'Horská chata',
          'Lázeňské sanatorium': 'Kúpeľné sanatórium', 'Villa': 'Vila', 'Wellness hotel': 'Wellness hotel', 'Zámek': 'Zámok', 'Hotel Garni': 'Hotel garni', 'Ubytování v soukromí': 'Ubytovanie v súkromí',
          'Apartmánový dům': 'Apartmánový dom', 'Vinařský penzion': 'Vinársky penzión', 'Ubytovna': 'Ubytovňa', 'Hostel': 'Hostel', 'Botel': 'Botel', 'Kemp': 'Kemp',
          'Rekreační středisko': 'Rekreačné stredisko', 'Bungalov': 'Bungalov', 'Studentská kolej': 'Študentský domov', 'Vinařství': 'Vinárstvo', 'Srub': 'Zrub' },
    de: { 'Hotel': 'Hotel', 'Penzion': 'Pension', 'Lázeňský hotel': 'Kurhotel', 'Apartmány': 'Apartments', 'Horský hotel': 'Berghotel', 'Chata': 'Hütte', 'Horská chata': 'Berghütte',
          'Lázeňské sanatorium': 'Kursanatorium', 'Villa': 'Villa', 'Wellness hotel': 'Wellnesshotel', 'Zámek': 'Schloss', 'Hotel Garni': 'Hotel garni', 'Ubytování v soukromí': 'Privatzimmer',
          'Apartmánový dům': 'Apartmenthaus', 'Vinařský penzion': 'Winzerpension', 'Ubytovna': 'Einfache Unterkunft', 'Hostel': 'Hostel', 'Botel': 'Botel', 'Kemp': 'Campingplatz',
          'Rekreační středisko': 'Ferienanlage', 'Bungalov': 'Bungalow', 'Studentská kolej': 'Studentenwohnheim', 'Vinařství': 'Weingut', 'Srub': 'Blockhütte' },
    pl: { 'Hotel': 'Hotel', 'Penzion': 'Pensjonat', 'Lázeňský hotel': 'Hotel uzdrowiskowy', 'Apartmány': 'Apartamenty', 'Horský hotel': 'Hotel górski', 'Chata': 'Domek', 'Horská chata': 'Schronisko górskie',
          'Lázeňské sanatorium': 'Sanatorium uzdrowiskowe', 'Villa': 'Willa', 'Wellness hotel': 'Hotel wellness', 'Zámek': 'Zamek', 'Hotel Garni': 'Hotel garni', 'Ubytování v soukromí': 'Kwatery prywatne',
          'Apartmánový dům': 'Dom apartamentowy', 'Vinařský penzion': 'Pensjonat przy winnicy', 'Ubytovna': 'Tanie noclegi', 'Hostel': 'Hostel', 'Botel': 'Botel', 'Kemp': 'Kemping',
          'Rekreační středisko': 'Ośrodek wypoczynkowy', 'Bungalov': 'Bungalow', 'Studentská kolej': 'Dom studencki', 'Vinařství': 'Winnica', 'Srub': 'Dom z bali' },
    hu: { 'Hotel': 'Szálloda', 'Penzion': 'Panzió', 'Lázeňský hotel': 'Gyógyszálló', 'Apartmány': 'Apartmanok', 'Horský hotel': 'Hegyi szálloda', 'Chata': 'Nyaraló', 'Horská chata': 'Menedékház',
          'Lázeňské sanatorium': 'Gyógyszanatórium', 'Villa': 'Villa', 'Wellness hotel': 'Wellnessszálloda', 'Zámek': 'Kastélyszálló', 'Hotel Garni': 'Garniszálló', 'Ubytování v soukromí': 'Magánszállás',
          'Apartmánový dům': 'Apartmanház', 'Vinařský penzion': 'Borászati panzió', 'Ubytovna': 'Turistaszálló', 'Hostel': 'Hostel', 'Botel': 'Hajószálló', 'Kemp': 'Kemping',
          'Rekreační středisko': 'Üdülőközpont', 'Bungalov': 'Bungaló', 'Studentská kolej': 'Kollégium', 'Vinařství': 'Borászat', 'Srub': 'Gerendaház' },
    it: { 'Hotel': 'Hotel', 'Penzion': 'Pensione', 'Lázeňský hotel': 'Hotel termale', 'Apartmány': 'Appartamenti', 'Horský hotel': 'Hotel di montagna', 'Chata': 'Casa vacanze', 'Horská chata': 'Rifugio',
          'Lázeňské sanatorium': 'Sanatorio termale', 'Villa': 'Villa', 'Wellness hotel': 'Hotel benessere', 'Zámek': 'Castello', 'Hotel Garni': 'Hotel garni', 'Ubytování v soukromí': 'Camere private',
          'Apartmánový dům': 'Residence', 'Vinařský penzion': 'Pensione in cantina', 'Ubytovna': 'Alloggio economico', 'Hostel': 'Ostello', 'Botel': 'Hotel galleggiante', 'Kemp': 'Campeggio',
          'Rekreační středisko': 'Villaggio turistico', 'Bungalov': 'Bungalow', 'Studentská kolej': 'Residenza universitaria', 'Vinařství': 'Cantina', 'Srub': 'Chalet in legno' }
  };

  var LOKALE = { cs: 'cs-CZ', sk: 'sk-SK', en: 'en-GB', de: 'de-DE', pl: 'pl-PL', hu: 'hu-HU', it: 'it-IT' };
  var lang = 'cs';
  try { var ul = localStorage.getItem('eh-lang'); if (ul && T[ul]) lang = ul; } catch (e) {}
  function t(k) { return T[lang][k] || T.cs[k] || k; }
  function stat(c) { return NAZVY[lang][c]; }
  function urovne(c) { var u = UROVNE[lang]; return u[c] || u._ || UROVNE.cs[c]; }
  function typ(x) { return (TYPY[lang] && TYPY[lang][x]) || x || ''; }
  var nf = function (n) { return new Intl.NumberFormat(LOKALE[lang]).format(n).replace(/ /g, ' '); };
  // tvar slova podle čísla: [1, 2–4, 5+]; PL 22–24 jako 2–4, 12–14 jako 5+; HU vždy jednotné číslo
  function tvar(n, a) {
    if (typeof a === 'string') return a;
    if (lang === 'hu' || n === 1) return a[0];
    if (lang === 'cs' || lang === 'sk') return n >= 2 && n <= 4 ? a[1] : a[2];
    if (lang === 'pl') { var d = n % 10, st = n % 100; return d >= 2 && d <= 4 && (st < 12 || st > 14) ? a[1] : a[2]; }
    return a[a.length - 1];
  }
  function pocet(n) { return nf(n) + ' ' + tvar(n, t('acc')); }
  function norm(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s*-\s*/g, '-').trim(); }

  // ---------- Data ----------
  var CAS = null, HOTELY = [], GEO = { staty: {} }, EUROPA = null;
  var podleZeme = {}, podleRegionu = {}, podleOkresu = {};
  var oblastIndex = {}; // id -> {id, name, zeme, uroven, parent}
  var state = { c: null, r: null, s: null, q: null, typ: null, razeni: 'stars', limit: 30, hotel: null };

  var svg = d3.select('#mapa');
  // šrafa pro státy, kde katalog teprve plníme
  var vzor = svg.append('defs').append('pattern').attr('id', 'pripravujeme').attr('patternUnits', 'userSpaceOnUse')
    .attr('width', 7).attr('height', 7).attr('patternTransform', 'rotate(45)');
  vzor.append('rect').attr('width', 7).attr('height', 7).attr('fill', '#f1f4f6');
  vzor.append('rect').attr('width', 2).attr('height', 7).attr('fill', '#d3dde4');
  var root = svg.append('g').attr('class', 'koren');
  var gZeme = root.append('g'), gOblasti = root.append('g'), gObrys = root.append('g'), gPopisky = root.append('g').attr('class', 'popisky');
  var tooltip = document.getElementById('tooltip');
  var W = 1000, H = 700, projekce, cesta, k = 1, aktTransform = d3.zoomIdentity;

  // decentní choropleth: kvantily nenulových počtů v aktuálním výřezu, 5 odstínů zelená -> modrá (Láďa 20. 12.: modrá/zelená)
  var BARVY = ['#dcefe6', '#a9d9c6', '#6dbcb8', '#2a78a8', '#155a96'];
  var NULA = '#eceff1', OKOLI = '#e3e8eb', PRIPRAV = '#eef2f4', HOTOVO = '#d8e6f2';
  function prazdnyStat() { return !!state.c && !state.q && !(podleZeme[state.c] || []).length; }
  function hotovy(c) { return !!HOTOVE[c] && !(podleZeme[c] || []).length; }
  var skala = function () { return BARVY[0]; };
  function nastavSkalu(hodnoty) {
    var nz = hodnoty.filter(function (n) { return n > 0; });
    if (nz.length < 2) { skala = function () { return BARVY[2]; }; return; }
    var q = d3.scaleQuantile().domain(nz).range(BARVY);
    skala = function (n) { return q(n); };
  }
  function barva(n) { return n ? skala(n) : NULA; }
  function tmava(fill) { return fill === BARVY[4] || fill === BARVY[3]; }

  // ---------- Celá Evropa (Láďa 20. 12. 22:41): všechny evropské státy, posun a přiblížení ----------
  // klikací státy mimo katalog („připravujeme“): Evropa + od 21. 12. okolí (Turecko, Kavkaz, Blízký východ, Střední Asie po Pákistán, sev. Afrika)
  var EVROPSKE = {}; ('AD AL AT BA BE BG BY CH CY CZ DE DK EE EL ES FI FR HR HU IE IS IT LI LT LU LV MC MD ME MK MT NL NO PL PT RO RS RU SE SI SK SM UA UK VA ' +
    'TR GE AM AZ KZ UZ TM KG TJ AF PK IR IQ SY LB IL PS JO SA KW AE QA BH OM YE MA DZ TN LY EG')
    .split(' ').forEach(function (x) { EVROPSKE[x] = 1; });
  // výchozí pohled: krajní body Evropy (Island, Nordkapp, východ Ukrajiny, Kypr, Kréta, Sicílie, Malta, Gibraltar, Portugalsko, Irsko)
  // 22. 12.: těsněji (sever Skandinávie a východ Ukrajiny se uříznou, ať je střední Evropa větší; dostupné posunem a oddálením)
  var KRAJNI_BODY = [[-24.5, 64.2], [-16, 66.4], [5, 64], [25, 65.5], [30.5, 52], [30.5, 46.5], [24.8, 34.8], [15.1, 36.6],
    [-5.6, 36], [-9.5, 38.7], [-10.5, 52]];
  // pevné umístění popisků států katalogu na mapě Evropy [kotva popisku, bod ve státě]; mimo stát (SI, HR) s krátkou čarou
  var KOTVY = {
    DE: [[10.2, 51.3]], PL: [[19.3, 52.3]], CZ: [[15.4, 49.8]], SK: [[19.55, 48.72]], AT: [[13.9, 47.55]], HU: [[19.3, 47.05]],
    SI: [[12.4, 45.55], [14.6, 46.1]], HR: [[16.9, 43.9], [16.1, 45.35]], IT: [[12.4, 42.6]], FR: [[2.2, 46.9]], CH: [[8.2, 46.8]]
  };
  // když se název do státu nevejde (Slovensko na menší mapě), jde vedle na východ s krátkou čarou
  var KOTVY_VEN = { SK: [[24.6, 49.05], [21.2, 48.75]], CZ: [[15.4, 51.15], [15.4, 50.1]], AT: [[11.6, 46.75], [13.6, 47.3]], HU: [[21.4, 46.25], [19.6, 46.9]], CH: [[4.6, 41.9], [7.6, 46.4]] };
  // celé území, kam jde mapu posunout (data jsou oříznutá na -32..95 / 12..78, viz build_geo.sh)
  var SVET = { x0: -50, x1: 95, y0: 12, y1: 82 }, ramec = null;
  var zemeIndex = {};
  // výřez Evropy (Island až Ukrajina, Kréta až Nordkapp) jako body podél okraje, ať sedí i zakřivení projekce
  var RAM = (function () {
    var b = [], x0 = -24.5, x1 = 41, y0 = 34.5, y1 = 71.2, i;
    for (i = 0; i <= 10; i++) { var x = x0 + (x1 - x0) * i / 10, y = y0 + (y1 - y0) * i / 10; b.push([x, y0], [x, y1], [x0, y], [x1, y]); }
    return { type: 'Feature', properties: { id: '_ram' }, geometry: { type: 'MultiPoint', coordinates: b } };
  })();
  var _dn = {};
  // 23. 12. (Láďa): Holandsko, Rusko a Velká Británie mají na mapě Evropy popisek vždy; vlastní názvy (cs, sk, en, de, pl, hu, it),
  // prohlížeč by dal „Nizozemsko“ a „Spojené království“
  var NAZVY_OSTATNI = {
    NL: ['Holandsko', 'Holandsko', 'Netherlands', 'Niederlande', 'Holandia', 'Hollandia', 'Paesi Bassi'],
    UK: ['Velká Británie', 'Veľká Británia', 'United Kingdom', 'Großbritannien', 'Wielka Brytania', 'Egyesült Királyság', 'Regno Unito'],
    RU: ['Rusko', 'Rusko', 'Russia', 'Russland', 'Rosja', 'Oroszország', 'Russia']
  };
  // [lon, lat] kde má popisek nejradši být (hledá se nejbližší volné místo ve viditelné části státu)
  var DULEZITE = { NL: [5.6, 52.3], UK: [-1.7, 52.7], RU: [40, 55.5] };
  // když se název do státu nevejde: místo v moři, odkud vede krátká čára
  var DULEZITE_VEN = { NL: [3.4, 53.5] };
  function nazevZeme(d) {
    var c = kodZeme(d); if (c) return stat(c);
    if (NAZVY_OSTATNI[d.properties.id]) return NAZVY_OSTATNI[d.properties.id][JIDX[lang]];
    var id = d.properties.id, iso = { EL: 'GR', UK: 'GB' }[id] || id;
    try { _dn[lang] = _dn[lang] || new Intl.DisplayNames([LOKALE[lang]], { type: 'region' }); return _dn[lang].of(iso) || d.properties.name; }
    catch (e) { return d.properties.name; }
  }
  function evropska(d) { return !!EVROPSKE[d.properties.id] && !kodZeme(d); }

  Promise.all([
    fetch('data/hotely.json').then(function (r) { return r.json(); }),
    fetch('data/geo/europe.json').then(function (r) { return r.json(); })
  ]).then(function (res) {
    var data = res[0];
    HOTELY = (data.hotely || []).filter(function (h) { return h && h.z && STATY.indexOf(h.z) >= 0; });
    CAS = data.cas || null;
    HOTELY.forEach(function (h) {
      h._n = norm(h.n); h._m = norm(h.m); h._h = norm(h.h); h._t = norm(h.typ);
      (podleZeme[h.z] = podleZeme[h.z] || []).push(h);
      if (h.r) (podleRegionu[h.r] = podleRegionu[h.r] || []).push(h);
      if (h.s) (podleOkresu[h.s] = podleOkresu[h.s] || []).push(h);
    });
    EUROPA = topojson.feature(res[1], res[1].objects.countries);
    EUROPA.features.forEach(function (f) { zemeIndex[f.properties.id] = f; });
    return Promise.all(STATY.map(nactiStat));
  }).then(function () {
    // ubytování s krajem, ale bez okresu/obvodu (Praha: adresa mimo obvody 1–10) -> pseudo-okres „<kraj> – nezařazeno“ bez tvaru,
    // aby součet v panelu seděl s výsledky a nic se nedomýšlelo
    HOTELY.forEach(function (h) {
      if (!h.r || h.s || !oblastIndex[h.r]) return;
      var id = h.r + '-NZ', reg = oblastIndex[h.r];
      if (!oblastIndex[id]) oblastIndex[id] = { type: 'Feature', geometry: null, properties: { id: id, name: id, parent: h.r, zeme: reg.properties.zeme, uroven: 2, pseudo: true } };
      h.s = id; h._nz = 1; (podleOkresu[id] = podleOkresu[id] || []).push(h);
    });
    nastavJazyk(lang, true);
    priprav();
    rychleOdkazy(); tipy(); video();
    window.addEventListener('hashchange', zHashe);
    zHashe();
    if (location.hash.length > 1) document.getElementById('mapa-sekce').scrollIntoView(); // přímý odkaz na stát/okres
  }).catch(function (e) { console.error(e); document.getElementById('panel').textContent = 'Data se nepodařilo načíst.'; });

  function nactiStat(c) {
    return fetch('data/geo/' + c + '.json').then(function (r) { return r.json(); }).then(function (topo) {
      var reg = topojson.feature(topo, topo.objects.regions).features;
      var sub = topojson.feature(topo, topo.objects.sub).features;
      reg.forEach(function (f) { f.properties.zeme = c; f.properties.uroven = 1; oblastIndex[f.properties.id] = f; });
      sub.forEach(function (f) { f.properties.zeme = c; f.properties.uroven = 2; oblastIndex[f.properties.id] = f; });
      // hranice okresů uvnitř regionů (vidět už po otevření státu, Láďa: „zobrazit okresy“)
      var mesh = topojson.mesh(topo, topo.objects.sub, function (a, b) { return a !== b && a.properties.parent === b.properties.parent; });
      GEO.staty[c] = { regions: reg, sub: sub, mesh: mesh };
    });
  }

  // ---------- Mapa ----------
  function priprav() {
    var box = svg.node().getBoundingClientRect();
    W = Math.max(320, box.width); H = Math.max(280, box.height);
    svg.attr('viewBox', '0 0 ' + W + ' ' + H);
    // výchozí pohled: Evropa vycentrovaná mezi tlačítky nahoře a legendou dole (Láďa 21. 12.: Sicílie a Kréta byly schované)
    RAM.geometry.coordinates = KRAJNI_BODY;
    var dole = W < 600 ? 64 : 44, nahore = W < 600 ? 52 : 56;
    // Mercator (21. 12.): výřez dat (zeměpisný obdélník) je v něm přesně obdélník, takže okraj mapy je čistý, bez šikmých řezů
    projekce = d3.geoMercator().fitExtent([[10, nahore], [W - 10, H - dole]], RAM);
    vycentrujNaCesko(10, nahore, W - 10, H - dole, 4);
    var b =d3.geoPath(projekce).bounds({ type: 'MultiPoint', coordinates: [[SVET.x0 + 0.5, SVET.y0 + 0.5], [SVET.x1 - 0.5, SVET.y1 - 0.5]] });
    ramec = b;
    projekce.clipExtent(b);
    zb.translateExtent(b).scaleExtent([Math.max(W / (b[1][0] - b[0][0]), H / (b[1][1] - b[0][1])), 160]);
    cesta = d3.geoPath(projekce);
    kresliZeme();
  }

  // 23. 12. (Láďa: „Česko zhruba uprostřed“ + podle jeho předlohy nahoře Island, dole celý Egypt s popiskem, bude tam mít
  // ubytování): střed mapy = Česko, přiblížení nejvýš jako dřív; mapa se oddálí, aby se vešly Sicílie, Kréta, Gibraltar,
  // Portugalsko, Irsko, celý Egypt a (na PC vždy, na mobilu jen při oddálení nejvýš o 15 %) Island.
  // Mobil (užší a vyšší mapa): oddálení nejvýš na 75 %, Egypt jen sever s popiskem, Island ne.
  var STRED_CZ = [15.4, 49.8];
  var NUTNE_BODY = [[15.1, 36.6], [12.4, 37.9], [24.8, 34.8], [26.3, 35.2], [-5.6, 36], [-9.5, 38.7], [-8.8, 42.1], [-10.5, 52]];
  var EGYPT_BODY = [[24.7, 21.9], [36.9, 21.9], [25, 31.7], [32.3, 31.4], [34.3, 31.3]];
  var ISLAND_BODY = [[-24.5, 64.2], [-16, 66.5], [-13.5, 65.1]];
  // y0 = spodek tlačítek (vpravo nahoře); Island vlevo nahoře smí až k hornímu okraji mapy (hore)
  function vycentrujNaCesko(x0, y0, x1, y1, hore) {
    var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, okraj = W < 600 ? 6 : 12;
    projekce.translate([0, 0]);
    var c = projekce(STRED_CZ);
    function pomer(body, top) {
      return d3.min(body, function (p) {
        var q = projekce(p), dx = Math.abs(q[0] - c[0]), dy = Math.abs(q[1] - c[1]);
        return Math.min(dx ? (cx - x0 - okraj) / dx : Infinity, dy ? ((q[1] < c[1] ? cy - top : y1 - cy) - okraj) / dy : Infinity);
      });
    }
    var r = Math.min(1, pomer(NUTNE_BODY, y0), pomer(EGYPT_BODY, y0)), rIs = pomer(ISLAND_BODY, hore);
    if (W >= 600 || rIs >= 0.85 * r) r = Math.min(r, rIs);
    // mobil: oddálit nejvýš na 75 % (celý Egypt by chtěl ~67 % a Česko by bylo drobné); vejde se sever Egypta s popiskem
    if (W < 600) r = Math.max(r, Math.min(1, pomer(NUTNE_BODY, y0)) * 0.75);
    // jižní okraj dat (12° s. š.) musí zůstat pod spodkem mapy, jinak by zoom.constrain Česko posunul ze středu
    var qj = projekce([STRED_CZ[0], SVET.y0 + 0.5]);
    r = Math.max(r, (H - cy) / (qj[1] - c[1]));
    projekce.scale(projekce.scale() * r).translate([0, 0]);
    c = projekce(STRED_CZ);
    projekce.translate([cx - c[0], cy - c[1]]);
  }

  function kresliZeme() {
    nastavSkalu(STATY.map(function (c) { return (podleZeme[c] || []).length; }));
    gZeme.selectAll('path').data(EUROPA.features, function (d) { return d.properties.id; }).join('path')
      .attr('d', cesta)
      .attr('class', function (d) { return 'zeme' + (kodZeme(d) ? ' aktivni' : evropska(d) ? ' evropa' : ' mimo') + (state.o === d.properties.id ? ' vybrana-zeme' : ''); })
      .style('fill', function (d) { var c = kodZeme(d); if (!c) return null; var n = (podleZeme[c] || []).length; return n ? barva(n) : hotovy(c) ? HOTOVO : PRIPRAV; })
      .attr('tabindex', function (d) { return kodZeme(d) || evropska(d) ? 0 : null; })
      .attr('role', function (d) { return kodZeme(d) || evropska(d) ? 'button' : null; })
      .attr('aria-label', function (d) {
        var c = kodZeme(d);
        if (c) return stat(c) + ', ' + (hotovy(c) ? t('newOnMap') : (podleZeme[c] || []).length ? pocet(podleZeme[c].length) : t('soon'));
        return evropska(d) ? nazevZeme(d) + ', ' + t('soon') : null;
      })
      .on('click', function (ev, d) { var c = kodZeme(d); if (c) jdi({ c: c }); else if (evropska(d)) jdi({ o: d.properties.id }); })
      .on('keydown', function (ev, d) {
        if (ev.key !== 'Enter' && ev.key !== ' ') return;
        var c = kodZeme(d); if (!c && !evropska(d)) return;
        ev.preventDefault(); jdi(c ? { c: c } : { o: d.properties.id });
      })
      .on('pointermove', function (ev, d) {
        var c = kodZeme(d);
        if (c) ukazTip(ev, stat(c), (podleZeme[c] || []).length ? pocet(podleZeme[c].length) : hotovy(c) ? t('legendReady') : t('zeroSoon'));
        else if (evropska(d)) ukazTip(ev, nazevZeme(d), t('soon'));
        else skryjTip();
      })
      .on('pointerleave', skryjTip);
  }
  function kodZeme(d) { var id = d.properties.id; for (var i = 0; i < STATY.length; i++) if (ISO[STATY[i]] === id) return STATY[i]; return null; }

  function ukazTip(ev, nazev, info) {
    if (ev.pointerType === 'touch') return;
    var box = svg.node().parentNode.getBoundingClientRect();
    tooltip.textContent = '';
    var b = document.createElement('b'); b.textContent = nazev; tooltip.appendChild(b);
    var s = document.createElement('span'); s.textContent = info; tooltip.appendChild(s);
    tooltip.hidden = false;
    var x = ev.clientX - box.left, y = ev.clientY - box.top;
    tooltip.style.left = Math.min(Math.max(x, 90), box.width - 90) + 'px';
    tooltip.style.top = Math.max(y, 50) + 'px';
  }
  function skryjTip() { tooltip.hidden = true; }

  function oblastiProMapu() {
    // co se kreslí: stát -> regiony; region -> podregiony daného regionu + ostatní regiony ztlumeně; hledání -> všechny podregiony
    if (!state.c) return { list: [], dalsi: [] };
    var g = GEO.staty[state.c];
    if (state.q) return { list: g.sub, dalsi: [] };
    if (!state.r) return { list: g.regions, dalsi: [] };
    return {
      list: g.sub.filter(function (f) { return f.properties.parent === state.r; }),
      dalsi: g.regions.filter(function (f) { return f.properties.id !== state.r; })
    };
  }

  function kresliOblasti(sada) {
    var vse = sada.dalsi.concat(sada.list);
    var pocty = {};
    vse.forEach(function (f) { pocty[f.properties.id] = pocetOblasti(f); });
    var max = d3.max(sada.list, function (f) { return pocty[f.properties.id]; }) || 0;
    nastavSkalu(sada.list.map(function (f) { return pocty[f.properties.id]; }));
    var hlavni = {}; sada.list.forEach(function (f) { hlavni[f.properties.id] = 1; });
    gOblasti.selectAll('path').data(vse, function (d) { return d.properties.id; }).join('path')
      .attr('d', cesta)
      .attr('class', function (d) { return 'oblast' + (hlavni[d.properties.id] ? '' : ' ztlumena'); })
      .attr('fill', function (d) {
        if (!hlavni[d.properties.id]) return OKOLI;
        var n = pocty[d.properties.id];
        return n ? barva(n) : (hotovy(state.c) && !state.q ? HOTOVO : prazdnyStat() ? PRIPRAV : NULA);
      })
      .attr('tabindex', 0).attr('role', 'button')
      .attr('aria-label', function (d) { return jmeno(d) + ', ' + (hotovy(state.c) ? t('soonHere') : pocet(pocty[d.properties.id])); })
      .on('click', function (ev, d) { klikOblast(d); })
      .on('keydown', function (ev, d) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); klikOblast(d); } })
      .on('pointermove', function (ev, d) { var n = pocty[d.properties.id]; ukazTip(ev, jmeno(d), n ? pocet(n) : hotovy(state.c) ? t('soonHere') : t('zeroSoon')); })
      .on('pointerleave', skryjTip);
    legenda(max);
    return pocty;
  }

  function pocetOblasti(f) {
    var id = f.properties.id;
    var seznam = f.properties.uroven === 1 ? (podleRegionu[id] || []) : (podleOkresu[id] || []);
    if (state.q) seznam = seznam.filter(odpovidaDotazu);
    return seznam.length;
  }

  function klikOblast(d) {
    var p = d.properties;
    if (p.uroven === 1) {
      var subs = GEO.staty[p.zeme].sub.filter(function (f) { return f.properties.parent === p.id; });
      jdi({ c: p.zeme, r: p.id, s: subs.length === 1 ? subs[0].properties.id : null });
    } else {
      jdi({ c: p.zeme, r: p.parent, s: p.id });
    }
  }

  function legenda(max) {
    var el = document.getElementById('legenda'); el.textContent = '';
    function vzorek(bg, txt, srafa) {
      var z = document.createElement('i'); z.style.border = '1px solid #d3dbe1'; if (srafa) z.className = 'srafa'; else z.style.background = bg; el.appendChild(z);
      var zt = document.createElement('span'); zt.textContent = txt; el.appendChild(zt);
    }
    if (!state.c) { vzorek('#e3e8ec', t('soon')); vzorek(HOTOVO, t('newOnMap')); }
    else if (hotovy(state.c) && !state.q) vzorek(HOTOVO, t('readyTitle'));
    else vzorek(prazdnyStat() ? PRIPRAV : NULA, state.c && !prazdnyStat() ? t('legendZero') : t('soon'));
    if (max > 0) {
      var lo = document.createElement('span'); lo.textContent = t('legendLow'); lo.style.marginLeft = '8px'; el.appendChild(lo);
      var sk = document.createElement('span'); sk.className = 'skala';
      BARVY.forEach(function (b) { var i = document.createElement('i'); i.style.background = b; sk.appendChild(i); });
      el.appendChild(sk);
      var hi = document.createElement('span'); hi.textContent = t('legendHigh'); el.appendChild(hi);
    }
  }

  function bezPohybu() { return matchMedia('(prefers-reduced-motion: reduce)').matches; }
  var kCil = 1, cilTransform = null;
  // posun a přiblížení: myš táhnutím, kolečko jen s Ctrl/⌘ (trackpad gesto ano), dotyk dvěma prsty, tlačítka +/−/Celá Evropa.
  // Jedním prstem a samotným kolečkem se dál roluje stránka, mapa ji neuvězní.
  var zb = d3.zoom().scaleExtent([0.8, 160])
    .filter(function (ev) {
      if (ev.type === 'wheel') { if (ev.ctrlKey || ev.metaKey) return true; napoveda(t('zoomHintWheel')); return false; }
      if (ev.type === 'dblclick' || ev.type.indexOf('touch') === 0) return false;
      return !ev.button;
    })
    .on('zoom', function (ev) {
      aktTransform = ev.transform; k = ev.transform.k; root.attr('transform', ev.transform);
      gPopisky.selectAll('g').attr('transform', function (d) { return 'translate(' + d._lbl[0] + ',' + d._lbl[1] + ') scale(' + (this.__k0 || k) / k + ')'; });
    })
    .on('end', function (ev) { if (ev.sourceEvent) obnovPopisky(); });
  svg.call(zb);
  svg.style('touch-action', 'pan-y');
  function obnovPopisky() { if (popisky._f) { kCil = k; popisky(popisky._f, popisky._p, true); } }
  var _napTimer;
  function napoveda(txt) {
    var n = document.getElementById('mapa-napoveda'); if (!n) return;
    n.textContent = txt; n.hidden = false; clearTimeout(_napTimer);
    _napTimer = setTimeout(function () { n.hidden = true; }, 1600);
  }
  (function dotyk() {
    var st = null, node = svg.node();
    function zDotyku(e) {
      var r = node.getBoundingClientRect(), a = e.touches[0], b = e.touches[1], sx = W / r.width, sy = H / r.height;
      return { m: [((a.clientX + b.clientX) / 2 - r.left) * sx, ((a.clientY + b.clientY) / 2 - r.top) * sy], d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1, t: aktTransform };
    }
    node.addEventListener('touchstart', function (e) { if (e.touches.length === 2) { e.preventDefault(); svg.interrupt(); st = zDotyku(e); skryjTip(); } }, { passive: false });
    node.addEventListener('touchmove', function (e) {
      if (e.touches.length !== 2 || !st) return;
      e.preventDefault();
      var se = zb.scaleExtent(), n = zDotyku(e), kk = Math.max(se[0], Math.min(se[1], st.t.k * n.d / st.d)), pt = st.t.invert(st.m);
      var tr = d3.zoomIdentity.translate(n.m[0] - pt[0] * kk, n.m[1] - pt[1] * kk).scale(kk);
      svg.call(zb.transform, zb.constrain()(tr, [[0, 0], [W, H]], zb.translateExtent()));
    }, { passive: false });
    node.addEventListener('touchend', function (e) { if (st && e.touches.length < 2) { st = null; obnovPopisky(); } });
  })();
  function zoomTlacitkem(f) {
    var sel = bezPohybu() ? svg : svg.transition().duration(250);
    sel.call(zb.scaleBy, f);
    if (sel === svg) obnovPopisky(); else sel.on('end', obnovPopisky);
  }
  document.getElementById('zoom-plus').addEventListener('click', function () { zoomTlacitkem(1.6); });
  document.getElementById('zoom-minus').addEventListener('click', function () { zoomTlacitkem(1 / 1.6); });
  document.getElementById('zoom-evropa').addEventListener('click', function () { jdi({}, true); });

  function priblizNa(features, okamzite) {
    var b;
    if (!features || !features.length) { b = [[0, 0], [W, H]]; }
    else b = cesta.bounds({ type: 'FeatureCollection', features: features });
    var dx = b[1][0] - b[0][0], dy = b[1][1] - b[0][1];
    var pad = W < 600 ? 0.9 : 0.86;
    kCil = Math.min(150, pad / Math.max(dx / W, dy / H));
    var x = (b[0][0] + b[1][0]) / 2, y = (b[0][1] + b[1][1]) / 2;
    var tr = d3.zoomIdentity.translate(W / 2, H / 2).scale(kCil).translate(-x, -y);
    if (features && features.length === 1 && features[0] === RAM) { kCil = 1; tr = d3.zoomIdentity; }   // projekce je na Evropu nastavená přímo
    // nikdy neukázat kraj dat: stejné omezení jako při ručním posunu
    var kmin = zb.scaleExtent()[0];
    if (tr.k < kmin) { kCil = kmin; tr = d3.zoomIdentity.translate(W / 2, H / 2).scale(kmin).translate(-x, -y); }
    tr = zb.constrain()(tr, [[0, 0], [W, H]], zb.translateExtent());
    cilTransform = tr;
    if (okamzite || bezPohybu()) svg.interrupt().call(zb.transform, tr);
    else svg.transition().duration(600).ease(d3.easeCubicOut).call(zb.transform, tr);
  }

  // popisky jen s názvem (Láďa 21. 12.: bez čísel, přehlednější). Na mapě Evropy mají státy katalogu popisek vždy:
  // menší písmo a posun nad / pod / vedle, když se nevejde do středu; ostatní státy jen když je místo.
  function popisky(features, pocty, bezAnimace) {
    popisky._f = features; popisky._p = pocty;
    var kk = kCil, maly = W < 600, fs = (maly ? 11 : 13) / kk;
    function ostatni(f) { return !state.c && !kodZeme(f); }
    function povinny(f) { return !state.c && !!kodZeme(f); }
    function dulezity(f) { return !state.c && !!DULEZITE[f.properties.id]; }
    var data = features.filter(function (f) {
      if (state.q && pocty && !pocty[f.properties.id]) return false;
      if (povinny(f) || dulezity(f)) return true;
      var b = cesta.bounds(f); var w = (b[1][0] - b[0][0]) * kk, h = (b[1][1] - b[0][1]) * kk;
      var nazev = f.properties.nazevPopisku || jmeno(f);
      return w > Math.min(nazev.length * (maly ? 5.6 : 6.6), 130) && h > (ostatni(f) ? 16 : 22);
    });
    var plochy = data.map(function (f) { return { f: f, a: d3.geoArea(f), p: povinny(f) ? 2 : dulezity(f) ? 1.5 : ostatni(f) ? 0 : 1 }; })
      // státy katalogu a Holandsko, Británie, Rusko od nejmenšího (mají nejmíň místa), ostatní od největšího
      .sort(function (a, b) { return (b.p - a.p) || (a.p >= 1.5 ? a.a - b.a : b.a - a.a); });
    var umistene = [], ok = [];
    var katalog = data.filter(povinny);
    function kdeJe(pt) { var ll = projekce.invert(pt); if (!ll) return null; for (var i = 0; i < katalog.length; i++) if (d3.geoContains(katalog[i], ll)) return katalog[i]; return null; }
    // 23. 12.: popisky ostatních států jen celé uvnitř mapy (po vycentrování na Česko se jinak ořezávaly na okraji)
    var tCil = bezAnimace ? aktTransform : (cilTransform || aktTransform);
    function mimoObraz(r) { return tCil.applyX(r[0]) < 2 || tCil.applyX(r[2]) > W - 2 || tCil.applyY(r[1]) < 2 || tCil.applyY(r[3]) > H - 2; }
    function koliduje(r) { return umistene.some(function (u) { return r[0] < u[2] && r[2] > u[0] && r[1] < u[3] && r[3] > u[1]; }); }
    var vychozi = !state.c && tCil.k < 1.01;
    // 23. 12.: Holandsko, Velká Británie, Rusko: nejbližší volné místo k DULEZITE ve viditelné části státu (celé uvnitř mapy),
    // když nic, menší písmo, pak vedle státu s čarou; na výchozím pohledu vždy (krajně i přes jiný popisek)
    function umistiDulezity(f, nazev) {
      var uzel = gZeme.selectAll('path').filter(function (d) { return d === f; }).node();
      function uvnitr(pt) {
        if (uzel && uzel.isPointInFill && window.DOMPoint) { try { return uzel.isPointInFill(new DOMPoint(pt[0], pt[1])); } catch (e) {} }
        var ll = projekce.invert(pt); return !!ll && d3.geoContains(f, ll);
      }
      var vx0 = tCil.invertX(0), vx1 = tCil.invertX(W), vy0 = tCil.invertY(0), vy1 = tCil.invertY(H), bb = cesta.bounds(f);
      var X0 = Math.max(vx0, bb[0][0]), X1 = Math.min(vx1, bb[1][0]), Y0 = Math.max(vy0, bb[0][1]), Y1 = Math.min(vy1, bb[1][1]);
      if (!(X0 < X1 && Y0 < Y1)) return null;
      var cil = projekce(DULEZITE[f.properties.id]) || [(X0 + X1) / 2, (Y0 + Y1) / 2];
      cil = [Math.max(X0, Math.min(X1, cil[0])), Math.max(Y0, Math.min(Y1, cil[1]))];
      var meritka = [1, 0.9, 0.8, 0.7, 0.62], i, j, m;
      var base = fs * (maly ? 0.9 : 0.88);
      function rozmery(mm) { var f0 = base * mm; return { f0: f0, w: nazev.length * f0 * 0.56 + 4 / kk, h: f0 * 1.25 }; }
      function obd(pt, z) { return [pt[0] - z.w / 2, pt[1] - z.h / 2, pt[0] + z.w / 2, pt[1] + z.h / 2]; }
      // 1) střed popisku ve státě, co nejblíž k preferovanému bodu a co největší část textu uvnitř;
      // 2) když se to nevejde (Holandsko), radši vedle státu (moře, DULEZITE_VEN) s krátkou čarou než drobné písmo
      var ven = DULEZITE_VEN[f.properties.id] && projekce(DULEZITE_VEN[f.properties.id]);
      function vedle(z) {
        var s = ven || cil;
        for (i = 0; i <= 6; i++) for (j = 0; j < (i ? 16 : 1); j++) {
          var an = (j / 16 + 0.5) * 2 * Math.PI, p2 = [s[0] + Math.cos(an) * i * 0.3 * z.w, s[1] + Math.sin(an) * i * 0.9 * z.h], r2 = obd(p2, z);
          if (!mimoObraz(r2) && !koliduje(r2) && !uvnitr(p2)) return { pt: p2, r: r2, f0: z.f0, cara: [cil[0] - p2[0], cil[1] - p2[1]] };
        }
        return null;
      }
      var posledni = null;
      for (m = 0; m < meritka.length; m++) {
        var z = rozmery(meritka[m]), krok = Math.max(z.h * 0.6, 3 / kk), best = null;
        for (var y = Y0 + krok / 2; y < Y1; y += krok) for (var x = X0 + krok / 4; x < X1; x += krok) {
          var pt = [x, y], r = obd(pt, z);
          if (mimoObraz(r) || koliduje(r) || !uvnitr(pt)) continue;
          var vzorky = [[r[0], r[1]], [r[2], r[1]], [r[0], r[3]], [r[2], r[3]], [r[0], pt[1]], [r[2], pt[1]]], n = 0;
          for (j = 0; j < vzorky.length; j++) if (uvnitr(vzorky[j])) n++;
          var sk = n / vzorky.length - Math.hypot(x - cil[0], y - cil[1]) / z.w * 0.6;
          if (!best || sk > best.sk) best = { sk: sk, pt: pt, r: r, z: z, n: n };
        }
        if (best && best.n >= 2) return { pt: best.pt, r: best.r, f0: best.z.f0, cara: null };
        if (best) posledni = best;
        if (meritka[m] >= 0.8) { var v = vedle(z); if (v) return v; }
      }
      if (posledni) return { pt: posledni.pt, r: posledni.r, f0: posledni.z.f0, cara: null };
      for (m = 0; m < meritka.length; m++) { var v2 = vedle(rozmery(meritka[m])); if (v2) return v2; }
      if (!vychozi) return null;
      var z3 = rozmery(meritka[meritka.length - 1]);
      return { pt: cil, r: obd(cil, z3), f0: z3.f0, cara: null };
    }
    plochy.forEach(function (x) {
      var c = stredPopisku(x.f), nazev = zkrat(x.f.properties.nazevPopisku || jmeno(x.f));
      if (x.p === 1.5) {
        var u = umistiDulezity(x.f, nazev); if (!u) return;
        umistene.push(u.r); x.f._lbl = u.pt; x.f._fs = u.f0; x.f._posun = true; x.f._cara = u.cara; ok.push(x.f);
        return;
      }
      // státy katalogu: zkouší se střed, pak posuny dál a dál od středu, a když nic, menší písmo (bez čar k popisku)
      var meritka = x.p === 2 ? [[1, 2], [0.86, 2], [0.74, 3], [0.74, 6]] : [[1, 0]], volba = null, f0, w, h;
      var kotva = x.p === 2 && KOTVY[x.f.properties.id], kotvaCara = null, kotvaOk = false;
      if (kotva) {
        // malé státy menším písmem; kotva musí být volná, jinak běžné hledání místa
        var malyStat = { CZ: 1, SK: 1, AT: 1, HU: 1, SI: 1, HR: 1, CH: 1 }[x.f.properties.id];
        [1, 0.88, 0.78].some(function (m) {
          f0 = fs * (maly ? 0.86 : 0.92) * (malyStat ? 0.9 : 1) * m;
          w = nazev.length * f0 * 0.56 + 4 / kk; h = f0 * 1.25;
          var kt = kotva, bb = cesta.bounds(x.f);
          if (!kt[1] && KOTVY_VEN[x.f.properties.id] && w > (bb[1][0] - bb[0][0]) * 0.86) kt = KOTVY_VEN[x.f.properties.id];
          var pt = projekce(kt[0]); if (!pt) return false;
          var r = [pt[0] - w / 2, pt[1] - h / 2, pt[0] + w / 2, pt[1] + h / 2];
          if (koliduje(r)) return false;
          volba = [[pt[0] - c[0], pt[1] - c[1]], r];
          kotvaCara = null;
          if (kt[1]) { var cil = projekce(kt[1]); kotvaCara = [cil[0] - pt[0], cil[1] - pt[1]]; }
          kotvaOk = true; return true;
        });
      }
      if (!volba) meritka.some(function (mm) {
        var m = mm[0];
        f0 = (x.p === 2 ? fs * (maly ? 0.86 : 0.9) : x.p === 0 ? fs * 0.85 : fs) * m;
        w = nazev.length * f0 * 0.56 + 4 / kk; h = f0 * 1.25;
        var kandidati = [[0, 0]];
        if (x.p === 0 && !state.c) for (var oi = 0; oi < 8; oi++) { var ao = oi / 8 * 2 * Math.PI; kandidati.push([Math.cos(ao) * 0.5 * w, Math.sin(ao) * 1.1 * h]); }
        if (x.p === 2) {
          var ring = [];
          for (var ri = 1; ri <= mm[1]; ri++) for (var ai = 0; ai < 16; ai++) { var an = ai / 16 * 2 * Math.PI; ring.push([Math.cos(an) * ri * 0.45 * w, Math.sin(an) * ri * 0.9 * h]); }
          ring.sort(function (p, q) { return Math.hypot(p[0] / w, p[1] / h) - Math.hypot(q[0] / w, q[1] / h); });
          kandidati = kandidati.concat(ring);
        }
        // nejdřív varianty uvnitř vlastního státu, jinak nejbližší volné místo s tenkou čarou ke státu
        [function (pt) { return kdeJe(pt) === x.f; }, function () { return true; }].some(function (podminka) {
          return kandidati.some(function (o) {
            var pt = [c[0] + o[0], c[1] + o[1]], r = [pt[0] - w / 2, pt[1] - h / 2, pt[0] + w / 2, pt[1] + h / 2];
            if (x.p === 2 && !podminka(pt)) return false;
            if (x.p === 0 && (o[0] || o[1])) { var llo = projekce.invert(pt); if (!llo || !d3.geoContains(x.f, llo)) return false; }
            if (x.p !== 2 && mimoObraz(r)) return false;
            if (!koliduje(r)) { volba = [o, r]; return true; } return false;
          });
        });
        return !!volba;
      });
      if (!volba) { if (x.p !== 2) return; volba = [[0, 0], [c[0] - w / 2, c[1] - h / 2, c[0] + w / 2, c[1] + h / 2]]; }
      umistene.push(volba[1]); x.f._lbl = [c[0] + volba[0][0], c[1] + volba[0][1]]; x.f._fs = f0;
      x.f._posun = volba[0][0] !== 0 || volba[0][1] !== 0;
      x.f._cara = kotvaOk ? kotvaCara : x.p === 2 && x.f._posun && kdeJe(x.f._lbl) !== x.f ? [-volba[0][0], -volba[0][1]] : null;
      if (kotvaOk && !kotvaCara) x.f._posun = false;   // pevná kotva uvnitř státu: světlý text na tmavé výplni smí
      ok.push(x.f);
    });
    var g = gPopisky.selectAll('g').data(ok, function (d) { return d.properties.id; }).join('g')
      .each(function () { this.__k0 = kk; })
      .attr('transform', function (d) { return 'translate(' + d._lbl[0] + ',' + d._lbl[1] + ') scale(' + kk / (k || kk) + ')'; });
    g.selectAll('text, line').remove();
    g.filter(function (d) { return !!d._cara; }).append('line').attr('class', 'cara')
      .attr('x1', 0).attr('y1', 0).attr('x2', function (d) { return d._cara[0]; }).attr('y2', function (d) { return d._cara[1]; }).attr('stroke-width', 1 / kk);
    g.classed('svetly', function (d) { return !d._posun && pocty && !!pocty[d.properties.id] && tmava(barva(pocty[d.properties.id])); });
    g.classed('hotove', function (d) { var kc = kodZeme(d); return !state.c && !!kc && hotovy(kc); });
    g.classed('ostatni', ostatni);
    g.append('text').attr('font-size', function (d) { return d._fs; }).attr('stroke-width', 3 / kk).attr('dy', function (d) { return 0.35 * d._fs; })
      .text(function (d) { return zkrat(d.properties.nazevPopisku || jmeno(d)); });
    if (bezAnimace) gPopisky.interrupt().attr('opacity', 1);
    else gPopisky.attr('opacity', 0).transition().delay(400).duration(250).attr('opacity', 1);
  }
  function zkrat(s) { s = String(s); return s.length > 26 ? s.slice(0, 24) + '…' : s; }
  var _stredy = {};
  function stredPopisku(f) {
    // bod uvnitř oblasti nejdál od hranice (zjednodušený „pole of inaccessibility“), u multipolygonů největší část
    var key = f.properties.id + '@' + W + 'x' + H;
    if (_stredy[key]) return _stredy[key];
    var g = f.geometry, poly = g;
    if (g && g.type === 'MultiPolygon') {
      var a = -1;
      g.coordinates.forEach(function (p) { var ff = { type: 'Polygon', coordinates: p }; var ar = d3.geoArea(ff); if (ar > a) { a = ar; poly = ff; } });
    }
    var body = [];
    poly.coordinates.forEach(function (ring) { ring.forEach(function (pt) { var q = projekce(pt); if (q) body.push(q); }); });
    var b = cesta.bounds(poly), best = cesta.centroid(poly), bestD = -1, N = 14;
    var ff = { type: 'Feature', geometry: poly };
    for (var i = 1; i < N; i++) for (var j = 1; j < N; j++) {
      var x = b[0][0] + (b[1][0] - b[0][0]) * i / N, y = b[0][1] + (b[1][1] - b[0][1]) * j / N;
      var ll = projekce.invert([x, y]);
      if (!ll || !d3.geoContains(ff, ll)) continue;
      var dmin = Infinity;
      for (var m = 0; m < body.length; m += 1) { var dx = body[m][0] - x, dy = body[m][1] - y, d = dx * dx + dy * dy; if (d < dmin) dmin = d; }
      // mírná preference středu, ať popisky nesedí u okraje
      var cx = cesta.centroid(poly), dc = Math.hypot(cx[0] - x, cx[1] - y);
      var sc = Math.sqrt(dmin) - dc * 0.15;
      if (sc > bestD) { bestD = sc; best = [x, y]; }
    }
    _stredy[key] = best;
    return best;
  }

  function obrys(features, trida) {
    gObrys.selectAll('path.' + trida).data(features, function (d) { return d.properties.id; }).join('path').attr('class', trida).attr('d', cesta);
  }

  // ---------- Stav a navigace ----------
  function hash(st) {
    if (st.q) return '#hledat=' + encodeURIComponent(st.q) + (st.c ? '&stat=' + st.c : '');
    if (st.o) return '#o/' + st.o;
    var p = [st.c, st.r, st.s].filter(Boolean);
    if (st.hotel) p.push('h' + st.hotel);
    return p.length ? '#' + p.join('/') : '#';
  }
  function jdi(st, bezPosunu) {
    if (vykresli._hotovo && !bezPosunu) setTimeout(kMape, 0);
    var h = hash(st);
    if (location.hash === h || (h === '#' && !location.hash)) { nastav(st); return; }
    location.hash = h;
  }
  function zHashe() {
    var h = decodeURIComponent(location.hash.replace(/^#/, ''));
    var st = { c: null, r: null, s: null, q: null, hotel: null };
    if (h.indexOf('hledat=') === 0) {
      var parts = h.slice(7).split('&stat=');
      st.q = parts[0]; st.c = parts[1] && GEO.staty[parts[1]] ? parts[1] : null;
    } else if (h) {
      var p = h.split('/');
      if (p[0] === 'o' && zemeIndex[p[1]] && evropska(zemeIndex[p[1]])) st.o = p[1];
      if (GEO.staty[p[0]]) st.c = p[0];
      if (p[1] && oblastIndex[p[1]] && oblastIndex[p[1]].properties.zeme === st.c) st.r = p[1];
      if (p[2] && oblastIndex[p[2]] && oblastIndex[p[2]].properties.parent === st.r) st.s = p[2];
      var hp = p.filter(function (x) { return /^h\d+$/.test(x); })[0];
      if (hp) st.hotel = +hp.slice(1);
    }
    nastav(st);
  }

  function nastav(st) {
    var zmenaFiltru = st.c !== state.c || st.r !== state.r || st.s !== state.s || st.q !== state.q;
    state.o = st.o || null;
    state.c = st.c; state.r = st.r; state.s = st.s; state.q = st.q || null; state.hotel = st.hotel || null;
    if (zmenaFiltru) { state.typ = null; state.limit = 30; }
    if (state.q && !state.c) {
      // hledání: stát s nejvíce výsledky
      var cnt = {}; HOTELY.filter(odpovidaDotazu).forEach(function (h) { cnt[h.z] = (cnt[h.z] || 0) + 1; });
      var best = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; })[0];
      state.c = best || null;
    }
    document.getElementById('q').value = state.q || '';
    vykresli();
  }

  function vykresli() {
    skryjTip();
    var c = state.c;
    gZeme.selectAll('path.zeme').classed('ztlumena', function (d) { return !!c && kodZeme(d) !== c; })
      .style('display', function (d) { return c && kodZeme(d) === c ? 'none' : null; });
    var sada = oblastiProMapu();
    var pocty = c ? kresliOblasti(sada) : null;
    if (!c) { gOblasti.selectAll('path').remove(); kresliZeme(); legenda(d3.max(STATY, function (x) { return (podleZeme[x] || []).length; })); }
    else gZeme.selectAll('path.zeme').classed('vybrana-zeme', false);

    // přiblížení
    var cil;
    if (!c) cil = state.o ? [zemeIndex[state.o]] : [RAM];
    else if (state.q) {
      cil = sada.list.filter(function (f) { return pocty[f.properties.id] > 0; });
      if (!cil.length) cil = GEO.staty[c].regions;
    }
    else if (state.s && sada.list.length > 1) cil = [oblastIndex[state.r]];
    else if (state.r) cil = [oblastIndex[state.r]];
    else cil = GEO.staty[c].regions;
    priblizNa(cil, !vykresli._hotovo);
    vykresli._hotovo = true;

    // obrysy: vybraný region (navy), vybraný okres (oranžová)
    obrys(state.r ? [oblastIndex[state.r]] : [], 'obrys');
    obrys(state.s ? [oblastIndex[state.s]] : [], 'vybrana');
    gObrys.selectAll('path.okresy-hranice').data(c && !state.r && !state.q ? [GEO.staty[c].mesh] : []).join('path').attr('class', 'okresy-hranice').attr('d', cesta);

    // popisky
    if (!c) {
      var zemePocty = {};
      var f = EUROPA.features.filter(function (x) { return kodZeme(x) || evropska(x); }).map(function (x) {
        var kc = kodZeme(x); zemePocty[x.properties.id] = kc ? (podleZeme[kc] || []).length : 0;
        x.properties.nazevPopisku = nazevZeme(x); return x;
      });
      popisky(f, zemePocty);
    } else popisky(sada.list, pocty);

    var zp = document.getElementById('zpet');
    zp.hidden = !c && !state.o; zp.textContent = t('back');
    drobecky();
    panel(pocty);
    tipy();
  }

  document.getElementById('zpet').addEventListener('click', function () {
    if (state.q || state.o) jdi({});
    else if (state.s && GEO.staty[state.c].sub.filter(function (f) { return f.properties.parent === state.r; }).length > 1) jdi({ c: state.c, r: state.r });
    else if (state.r) jdi({ c: state.c });
    else jdi({});
  });

  function drobecky() {
    var ol = document.getElementById('drobecky'); ol.textContent = '';
    var kroky = [{ txt: t('europe'), st: {} }];
    if (state.c) kroky.push({ txt: stat(state.c), st: { c: state.c } });
    if (state.o) kroky.push({ txt: nazevZeme(zemeIndex[state.o]), st: null });
    if (state.q) kroky.push({ txt: '„' + state.q + '“', st: null });
    else {
      if (state.r) kroky.push({ txt: jmeno(oblastIndex[state.r]), st: { c: state.c, r: state.r } });
      if (state.s && state.s !== state.r && !(GEO.staty[state.c].sub.filter(function (f) { return f.properties.parent === state.r; }).length === 1))
        kroky.push({ txt: jmeno(oblastIndex[state.s]), st: { c: state.c, r: state.r, s: state.s } });
    }
    kroky.forEach(function (kr, i) {
      var li = document.createElement('li');
      if (i === kroky.length - 1 || !kr.st) { var s = document.createElement('span'); s.textContent = kr.txt; if (i === kroky.length - 1) s.setAttribute('aria-current', 'page'); li.appendChild(s); }
      else { var a = document.createElement('a'); a.href = hash(kr.st); a.textContent = kr.txt; li.appendChild(a); }
      ol.appendChild(li);
    });
  }

  // ---------- Panel se seznamem ----------
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  function seznamOblasti(nadpis, polozky, dve) {
    var frag = document.createDocumentFragment();
    frag.appendChild(el('h2', null, nadpis));
    var ul = el('ul', 'oblasti' + (dve ? ' dve' : ''));
    polozky.forEach(function (p) {
      var li = el('li'), b = el('button');
      b.type = 'button';
      b.appendChild(el('span', null, p.nazev));
      if (p.n === null) b.appendChild(el('span', 'n sipka', '›'));
      else if (p.n === 'nove') b.appendChild(el('span', 'n nove', t('newOnMap')));
      else b.appendChild(el('span', 'n' + (p.n ? '' : ' nula'), p.n ? nf(p.n) : (dve ? '0' : t('soon'))));
      b.addEventListener('click', p.akce);
      li.appendChild(b); ul.appendChild(li);
    });
    frag.appendChild(ul);
    return frag;
  }

  // CH, FR, SI (26. 12. 2026): vlastní slova pro kantony, departementy a občiny (jinde regiony a okresy)
  var READY2 = {
    cs: {"chR": ["kanton", "kantony", "kantonů"], "chS": ["okres", "okresy", "okresů"], "frS": ["departement", "departementy", "departementů"], "siS": ["občina", "občiny", "občin"], "stat": "Mapa je hotová: {r} a {s}. Ubytování sem přidáváme postupně.", "okres": "Oblast je na mapě připravená. Ubytování sem přidáváme postupně."},
    sk: {"chR": ["kantón", "kantóny", "kantónov"], "chS": ["okres", "okresy", "okresov"], "frS": ["departement", "departementy", "departementov"], "siS": ["občina", "občiny", "občín"], "stat": "Mapa je hotová: {r} a {s}. Ubytovanie sem pridávame postupne.", "okres": "Oblasť je na mape pripravená. Ubytovanie sem pridávame postupne."},
    en: {"chR": ["canton", "cantons", "cantons"], "chS": ["district", "districts", "districts"], "frS": ["department", "departments", "departments"], "siS": ["municipality", "municipalities", "municipalities"], "stat": "The map is complete: {r} and {s}. We are adding places to stay step by step.", "okres": "This area is ready on the map. We are adding places to stay step by step."},
    de: {"chR": ["Kanton", "Kantone", "Kantone"], "chS": ["Bezirk", "Bezirke", "Bezirke"], "frS": ["Département", "Départements", "Départements"], "siS": ["Gemeinde", "Gemeinden", "Gemeinden"], "stat": "Die Karte ist fertig: {r} und {s}. Unterkünfte kommen nach und nach dazu.", "okres": "Dieses Gebiet ist auf der Karte bereit. Unterkünfte kommen nach und nach dazu."},
    pl: {"chR": ["kanton", "kantony", "kantonów"], "chS": ["okręg", "okręgi", "okręgów"], "frS": ["departament", "departamenty", "departamentów"], "siS": ["gmina", "gminy", "gmin"], "stat": "Mapa jest gotowa: {r} i {s}. Noclegi dodajemy stopniowo.", "okres": "Ten obszar jest już gotowy na mapie. Noclegi dodajemy stopniowo."},
    hu: {"chR": ["kanton", "kanton", "kanton"], "chS": ["járás", "járás", "járás"], "frS": ["megye", "megye", "megye"], "siS": ["község", "község", "község"], "stat": "A térkép elkészült: {r} és {s}. A szállásokat folyamatosan töltjük fel.", "okres": "Ez a terület már elkészült a térképen. A szállásokat folyamatosan töltjük fel."},
    it: {"chR": ["cantone", "cantoni", "cantoni"], "chS": ["distretto", "distretti", "distretti"], "frS": ["dipartimento", "dipartimenti", "dipartimenti"], "siS": ["comune", "comuni", "comuni"], "stat": "La mappa è completa: {r} e {s}. Aggiungiamo gli alloggi un po’ alla volta.", "okres": "Questa zona è già pronta sulla mappa. Aggiungiamo gli alloggi un po’ alla volta."}
  };
  function prazdnyStav() {
    var box = el('div', 'brzy');
    box.appendChild(el('p', 'brzy__titul', t('readyTitle')));
    var g = GEO.staty[state.c], txt, c = state.c, w = READY2[lang], jiny = c === 'ch' || c === 'fr' || c === 'si';
    function mnoz(n, key) { return tvar(n, (jiny && w[c + (key === 'regions' ? 'R' : 'S')]) || t(key)); }
    if (state.s) txt = jiny ? w.okres : t('readyTextS');
    else if (state.r) { var n = g.sub.filter(function (f) { return f.properties.parent === state.r; }).length; txt = t('readyTextR').replace('{s}', nf(n) + ' ' + mnoz(n, 'districts')); }
    else txt = (jiny ? w.stat : t('readyText')).replace('{r}', nf(g.regions.length) + ' ' + mnoz(g.regions.length, 'regions')).replace('{s}', nf(g.sub.length) + ' ' + mnoz(g.sub.length, 'districts'));
    box.appendChild(el('p', null, txt));
    return box;
  }

  function aktualniHotely() {
    if (state.q) return HOTELY.filter(odpovidaDotazu).filter(function (h) { return !state.c || h.z === state.c; });
    if (state.s) return podleOkresu[state.s] || [];
    if (state.r) return podleRegionu[state.r] || [];
    if (state.c) return podleZeme[state.c] || [];
    return [];
  }

  function panel(pocty) {
    var p = document.getElementById('panel'); p.textContent = '';
    var hotely = aktualniHotely();
    var nadpis, souhrn;
    if (state.o) {
      p.appendChild(el('h1', null, nazevZeme(zemeIndex[state.o])));
      p.appendChild(el('p', 'souhrn', t('europe') + ' · ' + t('soon')));
      p.appendChild(el('p', 'poznamka', t('otherNote')));
      var zb2 = el('button', 'dalsi', t('allEurope')); zb2.type = 'button';
      zb2.addEventListener('click', function () { jdi({}, true); });
      p.appendChild(zb2);
      return;
    }
    if (!state.c && !state.q) {
      p.appendChild(el('h1', null, t('europe')));
      p.appendChild(el('p', 'souhrn', t('nStates') + ' · ' + pocet(HOTELY.length)));
      p.appendChild(el('p', null, t('hint')));
      var serazene = STATY.slice().sort(function (a, b) {
        return (podleZeme[b] || []).length - (podleZeme[a] || []).length || (hotovy(b) ? 1 : 0) - (hotovy(a) ? 1 : 0) || stat(a).localeCompare(stat(b), LOKALE[lang]);
      });
      p.appendChild(seznamOblasti(t('states'), serazene.map(function (c) { return { nazev: stat(c), n: hotovy(c) ? 'nove' : (podleZeme[c] || []).length, akce: function () { jdi({ c: c }); } }; }), false));
      return;
    }
    if (state.q) {
      nadpis = '„' + state.q + '“';
      souhrn = t('results') + ' · ' + pocet(hotely.length) + (state.c ? ' · ' + stat(state.c) : '');
    } else if (state.s) {
      nadpis = jmeno(oblastIndex[state.s]);
      souhrn = pocet(hotely.length) + ' · ' + jmeno(oblastIndex[state.r]);
    } else if (state.r) {
      nadpis = jmeno(oblastIndex[state.r]);
      souhrn = pocet(hotely.length) + ' · ' + stat(state.c);
    } else {
      nadpis = stat(state.c);
      souhrn = pocet(hotely.length);
    }
    var pripraveny = !state.q && hotovy(state.c);
    if (pripraveny) souhrn = state.s ? jmeno(oblastIndex[state.r]) + ' · ' + stat(state.c) : state.r ? stat(state.c) : '';
    p.appendChild(el('h1', null, nadpis));
    if (souhrn) p.appendChild(el('p', 'souhrn', souhrn));

    if (pripraveny) p.appendChild(prazdnyStav());
    else if (!state.q && !hotely.length) p.appendChild(el('p', 'poznamka', t('soonNote')));

    // seznam podoblastí jako druhá cesta (hlavně pro mobil)
    if (!state.q && !state.s && state.c) {
      var sada = oblastiProMapu();
      var lvl = state.r === 'CZ010' ? t('pragueParts') : urovne(state.c)[state.r ? 1 : 0];
      var pol = sada.list.map(function (f) { return { nazev: jmeno(f), n: pripraveny ? null : (pocty[f.properties.id] || 0), akce: function () { klikOblast(f); } }; })
        .sort(function (a, b) { return ((b.n || 0) - (a.n || 0)) || a.nazev.localeCompare(b.nazev, LOKALE[lang]); });
      // nezařazená ubytování kraje jako poslední položka (bez tvaru na mapě)
      var nz = state.r && oblastIndex[state.r + '-NZ'];
      if (nz && !pripraveny) pol.push({ nazev: jmeno(nz), n: (podleOkresu[nz.properties.id] || []).length, akce: function () { jdi({ c: state.c, r: state.r, s: nz.properties.id }); } });
      if (pol.length > 1) p.appendChild(seznamOblasti(lvl, pol, pol.length > 8));
    }
    if (!hotely.length) return;

    // filtry typů a řazení
    p.appendChild(el('h2', null, t('allIn')));
    var ovl = el('div', 'ovladani');
    var typy = el('div', 'typy');
    var cnt = {}; hotely.forEach(function (h) { cnt[h.typ] = (cnt[h.typ] || 0) + 1; });
    var top = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; }).slice(0, 4);
    if (state.typ && top.indexOf(state.typ) < 0) top.push(state.typ);
    if (top.length > 1) {
      [null].concat(top).forEach(function (ty) {
        var b = el('button', null, ty ? typ(ty) : t('all')); b.type = 'button';
        b.setAttribute('aria-pressed', String(state.typ === ty));
        b.addEventListener('click', function () { state.typ = ty; state.limit = 30; panel(pocty); });
        typy.appendChild(b);
      });
    }
    ovl.appendChild(typy);
    var raz = el('label', 'razeni'); raz.appendChild(el('span', null, t('sort')));
    var sel = el('select');
    [['stars', t('sortStars')], ['name', t('sortName')], ['price', t('sortPrice')]].forEach(function (o) { var op = el('option', null, o[1]); op.value = o[0]; if (state.razeni === o[0]) op.selected = true; sel.appendChild(op); });
    sel.addEventListener('change', function () { state.razeni = sel.value; panel(pocty); });
    raz.appendChild(sel); ovl.appendChild(raz);
    p.appendChild(ovl);

    var vyber = hotely.filter(function (h) { return !state.typ || h.typ === state.typ; }).slice();
    var coll = new Intl.Collator('cs');
    vyber.sort(function (a, b) {
      if (state.hotel) { if (a.id === state.hotel) return -1; if (b.id === state.hotel) return 1; }
      if (state.razeni === 'name') return coll.compare(a.n, b.n);
      if (state.razeni === 'price') return (cenaCzk(a) || 1e9) - (cenaCzk(b) || 1e9) || coll.compare(a.n, b.n);
      return (b.t || 0) - (a.t || 0) || (b.kap || 0) - (a.kap || 0) || coll.compare(a.n, b.n);
    });
    p.appendChild(el('p', 'prima', t('direct')));
    var ul = el('ul', 'hotely');
    var od = panel._najezdOd || 0; panel._najezdOd = 0;
    vyber.slice(0, state.limit).forEach(function (h, i) {
      var li = kartaHotelu(h);
      if (i >= od && i < od + 12) { li.classList.add('najezd'); li.style.setProperty('--i', i - od); }
      ul.appendChild(li);
    });
    p.appendChild(ul);
    if (vyber.length > state.limit) {
      var d = el('button', 'dalsi', t('more') + ' (' + nf(vyber.length - state.limit) + ')'); d.type = 'button';
      d.addEventListener('click', function () { panel._najezdOd = state.limit; state.limit += 30; var y = window.scrollY; panel(pocty); window.scrollTo(0, y); });
      p.appendChild(d);
    }
  }
  // Měna ve zdroji je nejednotná (CZK, Czk, Kč, EUR, Eur, €, SKK, čísla). Cenu ukážeme jen u rozpoznané měny
  // a věrohodné výše (EUR do 500, CZK od 150), jinak ji vynecháme: nic nepřepočítáváme ani nedomýšlíme.
  function cena(h) {
    if (!h.c || h.c <= 0) return null;
    var m = String(h.mena || '').trim().toLowerCase();
    if ((m === 'eur' || m === '€') && h.c <= 500) return { c: h.c, m: '€', czk: h.c * 25 };
    if ((m === 'czk' || m === 'kč') && h.c >= 150) return { c: h.c, m: 'Kč', czk: h.c };
    return null;
  }
  function cenaCzk(h) { var c = cena(h); return c ? c.czk : 0; }

  function bezpecnyOdkaz(u) { return /^https:\/\/www\.penzion-hotel\.cz\/cz\/detail-ubytovani\/[^\s"'<>]+\.html$/.test(u || '') ? u : null; }

  function kartaHotelu(h) {
    var li = el('li', 'hotel' + (state.hotel === h.id ? ' zvyrazneny' : ''));
    li.id = 'hotel-' + h.id;
    var u = bezpecnyOdkaz(h.u);
    var foto = el(u ? 'a' : 'div', 'hotel__foto' + (h.f ? '' : ' hotel__foto--bez'));
    if (u) { foto.href = u; foto.target = '_blank'; foto.rel = 'noopener'; foto.setAttribute('aria-label', h.n); foto.tabIndex = -1; }
    if (h.f) {
      var img = el('img'); img.src = 'foto/' + (+h.id) + '.webp'; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async'; img.width = 480; img.height = 360;
      img.addEventListener('error', function () { foto.classList.add('hotel__foto--bez'); img.remove(); foto.appendChild(el('span', null, t('noPhoto'))); });
      foto.appendChild(img);
    } else foto.appendChild(el('span', null, t('noPhoto')));
    if (h.typ) foto.appendChild(el('span', 'hotel__typ', typ(h.typ)));
    li.appendChild(foto);

    var telo = el('div', 'hotel__telo');
    var h3 = el('h3');
    if (u) { var a = el('a', null, h.n); a.href = u; a.target = '_blank'; a.rel = 'noopener'; h3.appendChild(a); } else h3.textContent = h.n;
    telo.appendChild(h3);
    if (h.t && h.t > 0 && h.t <= 5) { var s = el('span', 'hv', '★'.repeat(h.t)); s.setAttribute('aria-label', h.t + ' ★'); telo.appendChild(s); }
    var okres = h.s && oblastIndex[h.s] && !h._nz ? oblastIndex[h.s].properties.name : '';
    telo.appendChild(el('div', 'misto', [h.m, (okres && norm(okres) !== norm(h.m) ? okres : null)].filter(Boolean).join(', ')));
    var meta = [typ(h.typ), h.h, h.kap ? nf(h.kap) + ' ' + tvar(h.kap, t('beds')) : null].filter(Boolean).join(' · ');
    telo.appendChild(el('div', 'meta', meta));
    li.appendChild(telo);

    var spodek = el('div', 'spodek');
    var cenaEl = el('div', 'cena');
    var cc = cena(h);
    if (cc) {
      cenaEl.appendChild(document.createTextNode(t('from') + ' '));
      cenaEl.appendChild(el('b', null, nf(cc.c) + ' ' + cc.m));
      cenaEl.appendChild(document.createTextNode(' / ' + t('night')));
    }
    spodek.appendChild(cenaEl);
    if (u) { var b = el('a', 'tl', t('web')); b.href = u; b.target = '_blank'; b.rel = 'noopener'; spodek.appendChild(b); }
    li.appendChild(spodek);
    return li;
  }

  // ---------- Vyhledávání a našeptávač ----------
  function odpovidaDotazu(h) {
    var q = norm(state.q);
    if (!q) return true;
    var slova = q.split(/\s+/);
    var text = h._n + ' ' + h._m + ' ' + h._h + ' ' + h._t + ' ' + norm(h.s && !h._nz && oblastIndex[h.s] ? oblastIndex[h.s].properties.name : '') + ' ' + norm(h.r && oblastIndex[h.r] ? oblastIndex[h.r].properties.name : '');
    return slova.every(function (w) { return text.indexOf(w) >= 0; });
  }

  var input = document.getElementById('q'), nas = document.getElementById('naseptavac'), volby = [], aktivniVolba = -1;
  function skore(txt, q) { var i = txt.indexOf(q); if (i < 0) return -1; return i === 0 ? 3 : (/[\s\-(/]/.test(txt.charAt(i - 1)) ? 2 : 1); }

  function navrhy(qRaw) {
    var q = norm(qRaw); if (q.length < 2) return [];
    var out = [];
    // státy
    STATY.forEach(function (c) { if (skore(norm(stat(c)), q) > 1) out.push({ g: 'grpState', txt: stat(c), info: hotovy(c) ? t('newOnMap') : pocet((podleZeme[c] || []).length), sk: 4, akce: function () { jdi({ c: c }); } }); });
    EUROPA.features.forEach(function (f) {
      if (evropska(f) && skore(norm(nazevZeme(f)), q) > 1) out.push({ g: 'grpState', txt: nazevZeme(f), info: t('soon'), sk: 3, akce: function () { jdi({ o: f.properties.id }); } });
    });
    // kraje a okresy (jen podle mapy)
    var mapa = [];
    Object.keys(oblastIndex).forEach(function (id) {
      var f = oblastIndex[id], p = f.properties, s = Math.max(skore(norm(p.name), q), skore(norm(jmeno(f)), q));
      if (s < 2 || p.pseudo) return;
      if (p.uroven === 2 && GEO.staty[p.zeme].sub.filter(function (x) { return x.properties.parent === p.parent; }).length === 1) return;
      var n = p.uroven === 1 ? (podleRegionu[id] || []).length : (podleOkresu[id] || []).length;
      mapa.push({ g: 'grpMap', txt: jmeno(f), info: stat(p.zeme) + ' · ' + (n ? nf(n) : hotovy(p.zeme) ? t('soonHere') : t('soon')), sk: s + (n ? 1 : 0) + n / 1e4, akce: function () { klikOblast(f); } });
    });
    out = out.concat(mapa.sort(function (a, b) { return b.sk - a.sk; }).slice(0, 4));
    // turistické oblasti
    var obl = {};
    HOTELY.forEach(function (h) { if (h.h && skore(h._h, q) > 1) obl[h.h] = (obl[h.h] || 0) + 1; });
    Object.keys(obl).sort(function (a, b) { return obl[b] - obl[a]; }).slice(0, 3).forEach(function (o) { out.push({ g: 'grpArea', txt: o, info: pocet(obl[o]), akce: function () { jdi({ q: o }); } }); });
    // obce
    var obce = {};
    HOTELY.forEach(function (h) { if (h.m && skore(h._m, q) > 1) { var key = h.m; obce[key] = obce[key] || { n: 0, z: h.z }; obce[key].n++; } });
    Object.keys(obce).sort(function (a, b) { return obce[b].n - obce[a].n; }).slice(0, 4).forEach(function (o) { out.push({ g: 'grpPlace', txt: o, info: stat(obce[o].z) + ' · ' + nf(obce[o].n), akce: function () { jdi({ q: o }); } }); });
    // typy
    var typy = {};
    HOTELY.forEach(function (h) { if (h.typ && (skore(h._t, q) > 1 || skore(norm(typ(h.typ)), q) > 1)) typy[h.typ] = (typy[h.typ] || 0) + 1; });
    Object.keys(typy).slice(0, 2).forEach(function (o) { out.push({ g: 'grpType', txt: typ(o), info: pocet(typy[o]), akce: function () { jdi({ q: o }); } }); });
    // ubytování
    HOTELY.map(function (h) { return { h: h, s: skore(h._n, q) }; }).filter(function (x) { return x.s > 0; })
      .sort(function (a, b) { return b.s - a.s || (b.h.t || 0) - (a.h.t || 0); }).slice(0, 6)
      .forEach(function (x) {
        var h = x.h;
        out.push({ g: 'grpHotel', txt: h.n, info: h.m || '', akce: function () {
          if (h.s && oblastIndex[h.s]) jdi({ c: h.z, r: h.r, s: h.s, hotel: h.id }); else jdi({ q: h.n });
        } });
      });
    return out;
  }

  function zvyrazni(txt, q) {
    var frag = document.createDocumentFragment(), n = norm(txt), i = n.indexOf(norm(q));
    // norm zachovává délku jen bez kombinovaných znaků; NFC vstup -> po NFD odstranění délka sedí
    if (i < 0 || n.length !== txt.length) { frag.appendChild(document.createTextNode(txt)); return frag; }
    frag.appendChild(document.createTextNode(txt.slice(0, i)));
    frag.appendChild(el('mark', null, txt.slice(i, i + norm(q).length)));
    frag.appendChild(document.createTextNode(txt.slice(i + norm(q).length)));
    return frag;
  }

  function ukazNavrhy() {
    var q = input.value.trim();
    volby = navrhy(q); aktivniVolba = -1; nas.textContent = '';
    if (q.length < 2) { zavri(); return; }
    var skup = null, idx = 0;
    volby.forEach(function (v) {
      if (v.g !== skup) { skup = v.g; var gl = el('li', 'skupina', t(v.g)); gl.setAttribute('role', 'presentation'); nas.appendChild(gl); }
      var li = el('li'); li.setAttribute('role', 'option'); li.id = 'volba-' + idx; li.dataset.i = idx++;
      var s = el('span'); s.appendChild(zvyrazni(v.txt, q)); li.appendChild(s);
      li.appendChild(el('small', null, v.info));
      li.addEventListener('mousedown', function (e) { e.preventDefault(); vyber(+li.dataset.i); });
      nas.appendChild(li);
    });
    if (!volby.length) nas.appendChild(el('li', 'prazdne', t('noMatch')));
    nas.hidden = false; input.setAttribute('aria-expanded', 'true');
  }
  function zavri() { nas.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); }
  function vyber(i) { var v = volby[i]; if (!v) return; zavri(); input.blur(); v.akce(); kMape(); }
  function kMape() {
    // posun k mapě jen když je mimo obraz (na mobilu k samotné mapě, na PC k celé sekci)
    var mobil = window.innerWidth <= 1100;
    var s = document.getElementById(mobil ? 'drobecky' : 'mapa-sekce'), r = s.getBoundingClientRect();
    if (r.top > 40 || r.top < -20) s.scrollIntoView({ block: 'start' });
  }
  document.getElementById('hledat-form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (aktivniVolba >= 0) { vyber(aktivniVolba); return; }
    var q = input.value.trim(); if (q.length < 2) { input.focus(); return; }
    zavri(); input.blur(); jdi({ q: q }); kMape();
  });
  function oznac(i) {
    var opts = nas.querySelectorAll('[role="option"]');
    opts.forEach(function (o) { o.setAttribute('aria-selected', 'false'); });
    if (opts[i]) { opts[i].setAttribute('aria-selected', 'true'); opts[i].scrollIntoView({ block: 'nearest' }); input.setAttribute('aria-activedescendant', opts[i].id); }
    aktivniVolba = i;
  }
  input.addEventListener('input', ukazNavrhy);
  input.addEventListener('focus', function () { if (input.value.trim().length >= 2) ukazNavrhy(); });
  input.addEventListener('blur', function () { setTimeout(zavri, 120); });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); oznac(Math.min(volby.length - 1, aktivniVolba + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); oznac(Math.max(0, aktivniVolba - 1)); }
    else if (e.key === 'Escape') zavri();

  });

  // ---------- Rychlé odkazy v hero (počty z dat) ----------
  // počet přesně jako ve výsledcích po kliknutí: hledání ukáže stát s nejvíce shodami
  function pocetHledani(q, c) {
    var ulozeny = state.q; state.q = q; var poZemi = {};
    HOTELY.filter(odpovidaDotazu).forEach(function (h) { poZemi[h.z] = (poZemi[h.z] || 0) + 1; }); state.q = ulozeny;
    return c ? (poZemi[c] || 0) : (d3.max(Object.values(poZemi)) || 0);
  }
  var RYCHLE = ['Krkonoše', 'Praha', 'Vysoké Tatry', 'Lázně'];
  function rychleOdkazy() {
    var box = document.getElementById('rychle'); box.textContent = '';
    RYCHLE.forEach(function (q) {
      var n = pocetHledani(q);
      if (!n) return;
      var b = el('button'); b.type = 'button'; b.appendChild(document.createTextNode(q)); b.appendChild(el('span', null, nf(n)));
      b.addEventListener('click', function () { jdi({ q: q }); kMape(); });
      box.appendChild(b);
    });
  }

  // ---------- Oblasti nad mapou: podle vybraného státu ----------
  // CZ, SK: skutečné počty z katalogu (číslo = počet výsledků po kliknutí). AT, PL, HU: ubytování zatím nejsou, proto
  // vybrané oblasti s tématem (bez čísel), karta přiblíží mapu na region / okres. Pořadí jazyků: cs, sk, en, de, pl, hu, it.
  var TIPY_ZEME = {
    hu: {
      sub: ['Budapešť a lázně, které jsou otevřené celý rok.', 'Budapešť a kúpele, ktoré sú otvorené celý rok.', 'Budapest and spas that are open all year round.', 'Budapest und Thermen, die das ganze Jahr geöffnet sind.', 'Budapeszt i całoroczne kąpieliska termalne.', 'Budapest és az egész évben nyitva tartó gyógyfürdők.', 'Budapest e terme aperte tutto l’anno.'],
      karty: [
        { r: 'HU110', n: ['Budapešť', 'Budapešť', 'Budapest', 'Budapest', 'Budapeszt', 'Budapest', 'Budapest'], t: ['Město a termální lázně', 'Mesto a termálne kúpele', 'City and thermal baths', 'Stadt und Thermalbäder', 'Miasto i łaźnie termalne', 'Város és gyógyfürdők', 'Città e bagni termali'] },
        { r: 'HU223', s: 'Keszthely', n: ['Hévíz a Keszthely', 'Hévíz a Keszthely', 'Hévíz and Keszthely', 'Hévíz und Keszthely', 'Hévíz i Keszthely', 'Hévíz és Keszthely', 'Hévíz e Keszthely'], t: ['Lázně celý rok', 'Kúpele celý rok', 'Spas all year round', 'Thermen das ganze Jahr', 'Termy przez cały rok', 'Fürdők egész évben', 'Terme tutto l’anno'] },
        { r: 'HU321', s: 'Hajdúszoboszló', n: ['Hajdúszoboszló', 'Hajdúszoboszló', 'Hajdúszoboszló', 'Hajdúszoboszló', 'Hajdúszoboszló', 'Hajdúszoboszló', 'Hajdúszoboszló'], t: ['Lázně celý rok', 'Kúpele celý rok', 'Spas all year round', 'Thermen das ganze Jahr', 'Termy przez cały rok', 'Fürdők egész évben', 'Terme tutto l’anno'] },
        { r: 'HU222', n: ['Bük a Sárvár', 'Bük a Sárvár', 'Bük and Sárvár', 'Bük und Sárvár', 'Bük i Sárvár', 'Bük és Sárvár', 'Bük e Sárvár'], t: ['Lázně celý rok', 'Kúpele celý rok', 'Spas all year round', 'Thermen das ganze Jahr', 'Termy przez cały rok', 'Fürdők egész évben', 'Terme tutto l’anno'] },
        { r: 'HU213', s: 'Balatonfüred', n: ['Balaton – Balatonfüred', 'Balaton – Balatonfüred', 'Lake Balaton – Balatonfüred', 'Balaton – Balatonfüred', 'Balaton – Balatonfüred', 'Balaton – Balatonfüred', 'Lago Balaton – Balatonfüred'], t: ['Jezero a vinice', 'Jazero a vinice', 'Lake and vineyards', 'See und Weinberge', 'Jezioro i winnice', 'Tó és szőlőhegyek', 'Lago e vigneti'] },
        { r: 'HU312', s: 'Eger', n: ['Eger a Egerszalók', 'Eger a Egerszalók', 'Eger and Egerszalók', 'Eger und Egerszalók', 'Eger i Egerszalók', 'Eger és Egerszalók', 'Eger ed Egerszalók'], t: ['Termály a víno', 'Termály a víno', 'Thermal spas and wine', 'Thermen und Wein', 'Termy i wino', 'Termálvíz és bor', 'Terme e vino'] }
      ]
    },
    at: {
      sub: ['Zimní hory: Tyrolsko, Salcbursko a Štýrsko.', 'Zimné hory: Tirolsko, Salzbursko a Štajersko.', 'Winter mountains: Tyrol, Salzburg and Styria.', 'Winterberge: Tirol, Salzburg und Steiermark.', 'Zimowe góry: Tyrol, Salzburg i Styria.', 'Téli hegyek: Tirol, Salzburg és Stájerország.', 'Montagne d’inverno: Tirolo, Salisburghese e Stiria.'],
      karty: [
        { r: 'AT33', s: 'Schwaz', n: ['Zillertal', 'Zillertal', 'Zillertal', 'Zillertal', 'Zillertal', 'Zillertal', 'Zillertal'], t: ['Zimní hory', 'Zimné hory', 'Winter mountains', 'Winterberge', 'Zimowe góry', 'Téli hegyek', 'Montagne d’inverno'] },
        { r: 'AT33', s: 'Landeck', n: ['Arlberg a Ischgl', 'Arlberg a Ischgl', 'Arlberg and Ischgl', 'Arlberg und Ischgl', 'Arlberg i Ischgl', 'Arlberg és Ischgl', 'Arlberg e Ischgl'], t: ['Lyžování', 'Lyžovanie', 'Skiing', 'Skifahren', 'Narty', 'Síelés', 'Sci'] },
        { r: 'AT32', s: 'Sankt Johann im Pongau', n: ['Pongau, Ski amadé', 'Pongau, Ski amadé', 'Pongau, Ski amadé', 'Pongau, Ski amadé', 'Pongau, Ski amadé', 'Pongau, Ski amadé', 'Pongau, Ski amadé'], t: ['Lyžování', 'Lyžovanie', 'Skiing', 'Skifahren', 'Narty', 'Síelés', 'Sci'] },
        { r: 'AT32', s: 'Zell am See', n: ['Zell am See a Kaprun', 'Zell am See a Kaprun', 'Zell am See and Kaprun', 'Zell am See und Kaprun', 'Zell am See i Kaprun', 'Zell am See és Kaprun', 'Zell am See e Kaprun'], t: ['Ledovec a jezero', 'Ľadovec a jazero', 'Glacier and lake', 'Gletscher und See', 'Lodowiec i jezioro', 'Gleccser és tó', 'Ghiacciaio e lago'] },
        { r: 'AT22', s: 'Liezen', n: ['Schladming a Dachstein', 'Schladming a Dachstein', 'Schladming and Dachstein', 'Schladming und Dachstein', 'Schladming i Dachstein', 'Schladming és Dachstein', 'Schladming e Dachstein'], t: ['Zimní hory', 'Zimné hory', 'Winter mountains', 'Winterberge', 'Zimowe góry', 'Téli hegyek', 'Montagne d’inverno'] },
        { r: 'AT13', n: ['Vídeň', 'Viedeň', 'Vienna', 'Wien', 'Wiedeń', 'Bécs', 'Vienna'], t: ['Město a kultura', 'Mesto a kultúra', 'City and culture', 'Stadt und Kultur', 'Miasto i kultura', 'Város és kultúra', 'Città e cultura'] }
      ]
    },
    pl: {
      sub: ['Tatry, Krakov a pobřeží Baltu.', 'Tatry, Krakov a pobrežie Baltu.', 'The Tatras, Kraków and the Baltic coast.', 'Die Tatra, Krakau und die Ostseeküste.', 'Tatry, Kraków i wybrzeże Bałtyku.', 'A Tátra, Krakkó és a Balti-tenger partja.', 'I Tatra, Cracovia e la costa baltica.'],
      karty: [
        { r: 'PL-MA', s: 'powiat tatrzański', n: ['Zakopane a Tatry', 'Zakopané a Tatry', 'Zakopane and the Tatras', 'Zakopane und die Tatra', 'Zakopane i Tatry', 'Zakopane és a Tátra', 'Zakopane e i Tatra'], t: ['Hory celý rok', 'Hory celý rok', 'Mountains all year', 'Berge das ganze Jahr', 'Góry przez cały rok', 'Hegyek egész évben', 'Montagna tutto l’anno'] },
        { r: 'PL-MA', s: 'Kraków', n: ['Krakov', 'Krakov', 'Kraków', 'Krakau', 'Kraków', 'Krakkó', 'Cracovia'], t: ['Historické město', 'Historické mesto', 'Historic city', 'Historische Stadt', 'Zabytkowe miasto', 'Történelmi város', 'Città storica'] },
        { r: 'PL-PM', s: 'Gdańsk', n: ['Gdaňsk a Sopoty', 'Gdansk a Sopoty', 'Gdańsk and Sopot', 'Danzig und Zoppot', 'Gdańsk i Sopot', 'Gdańsk és Sopot', 'Danzica e Sopot'], t: ['Baltské moře', 'Baltské more', 'Baltic Sea', 'Ostsee', 'Morze Bałtyckie', 'Balti-tenger', 'Mar Baltico'] },
        { r: 'PL-WN', s: 'powiat giżycki', n: ['Mazurská jezera', 'Mazurské jazerá', 'Masurian Lakes', 'Masurische Seen', 'Mazury', 'Mazúri-tóvidék', 'Laghi Masuri'], t: ['Jezera', 'Jazerá', 'Lakes', 'Seen', 'Jeziora', 'Tavak', 'Laghi'] },
        { r: 'PL-DS', s: 'powiat jeleniogórski', n: ['Karpacz a Krkonoše', 'Karpacz a Krkonoše', 'Karpacz and the Giant Mts.', 'Karpacz und Riesengebirge', 'Karpacz i Karkonosze', 'Karpacz és az Óriás-hegység', 'Karpacz e i Monti dei Giganti'], t: ['Hory', 'Hory', 'Mountains', 'Berge', 'Góry', 'Hegyek', 'Montagna'] },
        { r: 'PL-DS', s: 'Wrocław', n: ['Vratislav', 'Vroclav', 'Wrocław', 'Breslau', 'Wrocław', 'Wrocław', 'Breslavia'], t: ['Historické město', 'Historické mesto', 'Historic city', 'Historische Stadt', 'Zabytkowe miasto', 'Történelmi város', 'Città storica'] }
      ]
    },
    // 26. 12. 2026 (Láďa: Švýcarsko, Francie, Slovinsko)
    ch: {
      sub: ["Alpy, jezera a lyžařská střediska.", "Alpy, jazerá a lyžiarske strediská.", "The Alps, lakes and ski resorts.", "Alpen, Seen und Skigebiete.", "Alpy, jeziora i ośrodki narciarskie.", "Alpok, tavak és síközpontok.", "Alpi, laghi e stazioni sciistiche."],
      karty: [
        { r: 'CH021', s: "Interlaken-Oberhasli", n: ["Interlaken a Jungfrau", "Interlaken a Jungfrau", "Interlaken and Jungfrau", "Interlaken und Jungfrau", "Interlaken i Jungfrau", "Interlaken és Jungfrau", "Interlaken e Jungfrau"], t: ["Jezera a hory", "Jazerá a hory", "Lakes and mountains", "Seen und Berge", "Jeziora i góry", "Tavak és hegyek", "Laghi e montagne"] },
        { r: 'CH012', s: "Visp", n: ["Zermatt a Matterhorn", "Zermatt a Matterhorn", "Zermatt and Matterhorn", "Zermatt und Matterhorn", "Zermatt i Matterhorn", "Zermatt és Matterhorn", "Zermatt e Matterhorn"], t: ["Hory celý rok", "Hory celý rok", "Mountains all year", "Berge das ganze Jahr", "Góry przez cały rok", "Hegyek egész évben", "Montagna tutto l’anno"] },
        { r: 'CH056', s: "Prättigau / Davos", n: ["Davos a Klosters", "Davos a Klosters", "Davos and Klosters", "Davos und Klosters", "Davos i Klosters", "Davos és Klosters", "Davos e Klosters"], t: ["Lyžování", "Lyžovanie", "Skiing", "Skifahren", "Narty", "Síelés", "Sci"] },
        { r: 'CH056', s: "Maloja", n: ["Svatý Mořic a Engadin", "Svätý Moric a Engadin", "St. Moritz and Engadin", "St. Moritz und Engadin", "St. Moritz i Engadyna", "St. Moritz és Engadin", "St. Moritz ed Engadina"], t: ["Lyžování", "Lyžovanie", "Skiing", "Skifahren", "Narty", "Síelés", "Sci"] },
        { r: 'CH061', s: "Luzern-Stadt", n: ["Lucern", "Luzern", "Lucerne", "Luzern", "Lucerna", "Luzern", "Lucerna"], t: ["Jezera a hory", "Jazerá a hory", "Lakes and mountains", "Seen und Berge", "Jeziora i góry", "Tavak és hegyek", "Laghi e montagne"] },
        { r: 'CH070', s: "Lugano", n: ["Lugano", "Lugano", "Lugano", "Lugano", "Lugano", "Lugano", "Lugano"], t: ["Jezera a hory", "Jazerá a hory", "Lakes and mountains", "Seen und Berge", "Jeziora i góry", "Tavak és hegyek", "Laghi e montagne"] }
      ]
    },
    fr: {
      sub: ["Alpy, Azurové pobřeží, Paříž i Alsasko.", "Alpy, Azúrové pobrežie, Paríž aj Alsasko.", "The Alps, the French Riviera, Paris and Alsace.", "Alpen, Côte d’Azur, Paris und Elsass.", "Alpy, Lazurowe Wybrzeże, Paryż i Alzacja.", "Alpok, Côte d’Azur, Párizs és Elzász.", "Alpi, Costa Azzurra, Parigi e Alsazia."],
      karty: [
        { r: 'FR1', s: "Paris", n: ["Paříž", "Paríž", "Paris", "Paris", "Paryż", "Párizs", "Parigi"], t: ["Město a kultura", "Mesto a kultúra", "City and culture", "Stadt und Kultur", "Miasto i kultura", "Város és kultúra", "Città e cultura"] },
        { r: 'FRL', s: "Alpes-Maritimes", n: ["Nice a Azurové pobřeží", "Nice a Azúrové pobrežie", "Nice and the Riviera", "Nizza und Côte d’Azur", "Nicea i Lazurowe Wybrzeże", "Nizza és a Côte d’Azur", "Nizza e Costa Azzurra"], t: ["Moře a pláže", "More a pláže", "Sea and beaches", "Meer und Strände", "Morze i plaże", "Tenger és strandok", "Mare e spiagge"] },
        { r: 'FRK', s: "Haute-Savoie", n: ["Chamonix a Mont Blanc", "Chamonix a Mont Blanc", "Chamonix and Mont Blanc", "Chamonix und Mont Blanc", "Chamonix i Mont Blanc", "Chamonix és Mont Blanc", "Chamonix e Monte Bianco"], t: ["Hory celý rok", "Hory celý rok", "Mountains all year", "Berge das ganze Jahr", "Góry przez cały rok", "Hegyek egész évben", "Montagna tutto l’anno"] },
        { r: 'FRK', s: "Savoie", n: ["Val Thorens a Tignes", "Val Thorens a Tignes", "Val Thorens and Tignes", "Val Thorens und Tignes", "Val Thorens i Tignes", "Val Thorens és Tignes", "Val Thorens e Tignes"], t: ["Lyžování", "Lyžovanie", "Skiing", "Skifahren", "Narty", "Síelés", "Sci"] },
        { r: 'FRF', s: "Haut-Rhin", n: ["Alsasko a Colmar", "Alsasko a Colmar", "Alsace and Colmar", "Elsass und Colmar", "Alzacja i Colmar", "Elzász és Colmar", "Alsazia e Colmar"], t: ["Víno a městečka", "Víno a mestečká", "Wine and villages", "Wein und Dörfer", "Wino i miasteczka", "Bor és kisvárosok", "Vino e borghi"] },
        { r: 'FRM', n: ["Korsika", "Korzika", "Corsica", "Korsika", "Korsyka", "Korzika", "Corsica"], t: ["Moře a pláže", "More a pláže", "Sea and beaches", "Meer und Strände", "Morze i plaże", "Tenger és strandok", "Mare e spiagge"] }
      ]
    },
    si: {
      sub: ["Julské Alpy, jezera, lázně a Jadran.", "Júlske Alpy, jazerá, kúpele a Jadran.", "The Julian Alps, lakes, spas and the Adriatic.", "Julische Alpen, Seen, Thermen und Adria.", "Alpy Julijskie, jeziora, termy i Adriatyk.", "Júliai-Alpok, tavak, fürdők és az Adria.", "Alpi Giulie, laghi, terme e Adriatico."],
      karty: [
        { r: 'SI042', s: "Bled", n: ["Bled", "Bled", "Bled", "Bled", "Bled", "Bled", "Bled"], t: ["Jezera a hory", "Jazerá a hory", "Lakes and mountains", "Seen und Berge", "Jeziora i góry", "Tavak és hegyek", "Laghi e montagne"] },
        { r: 'SI042', s: "Kranjska Gora", n: ["Kranjska Gora", "Kranjska Gora", "Kranjska Gora", "Kranjska Gora", "Kranjska Gora", "Kranjska Gora", "Kranjska Gora"], t: ["Lyžování", "Lyžovanie", "Skiing", "Skifahren", "Narty", "Síelés", "Sci"] },
        { r: 'SI042', s: "Bohinj", n: ["Bohinj", "Bohinj", "Bohinj", "Bohinj", "Bohinj", "Bohinj", "Bohinj"], t: ["Jezera a hory", "Jazerá a hory", "Lakes and mountains", "Seen und Berge", "Jeziora i góry", "Tavak és hegyek", "Laghi e montagne"] },
        { r: 'SI044', s: "Piran", n: ["Piran a Portorož", "Piran a Portorož", "Piran and Portorož", "Piran und Portorož", "Piran i Portorož", "Piran és Portorož", "Piran e Portorož"], t: ["Moře a pláže", "More a pláže", "Sea and beaches", "Meer und Strände", "Morze i plaże", "Tenger és strandok", "Mare e spiagge"] },
        { r: 'SI034', s: "Rogaška Slatina", n: ["Rogaška Slatina", "Rogaška Slatina", "Rogaška Slatina", "Rogaška Slatina", "Rogaška Slatina", "Rogaška Slatina", "Rogaška Slatina"], t: ["Termální lázně", "Termálne kúpele", "Thermal spas", "Thermalbäder", "Termy", "Termálfürdők", "Terme"] },
        { r: 'SI041', s: "Ljubljana", n: ["Lublaň", "Ľubľana", "Ljubljana", "Ljubljana", "Lublana", "Ljubljana", "Lubiana"], t: ["Město a kultura", "Mesto a kultúra", "City and culture", "Stadt und Kultur", "Miasto i kultura", "Város és kultúra", "Città e cultura"] }
      ]
    }
  };
  function jl(arr) { return arr[JIDX[lang]]; }
  function mnoz(n, key) { return tvar(n, t(key)); }
  function najdiOkres(c, r, nazev) {
    var x = GEO.staty[c].sub.filter(function (f) { return f.properties.parent === r && f.properties.name === nazev; })[0];
    return x ? x.properties.id : null;
  }
  var STAT_TIPU = { cz: 1, sk: 1 };
  function tipyZeme() { var c = state.c; return TIPY_ZEME[c] ? c : (STAT_TIPU[c] ? c : null); }

  function prepinacTipu(akt) {
    var box = document.getElementById('tipy-staty'); box.textContent = '';
    [[null, t('tipsAll')], ['cz'], ['sk'], ['at'], ['pl'], ['hu'], ['ch'], ['fr'], ['si']].forEach(function (x) {
      var b = el('button', null, x[1] || stat(x[0])); b.type = 'button';
      b.setAttribute('aria-pressed', String(akt === x[0]));
      b.addEventListener('click', function () { if (akt !== x[0]) jdi(x[0] ? { c: x[0] } : {}, true); });
      box.appendChild(b);
    });
  }

  // karty oblastí pro stát c (null = celá nabídka): skutečné počty (CZ, SK, celá nabídka) nebo vybrané oblasti (AT, PL, HU)
  function kartyOblasti(c, n) {
    var out = [];
    if (TIPY_ZEME[c]) {
      TIPY_ZEME[c].karty.slice(0, n).forEach(function (k) {
        var sId = k.s ? najdiOkres(c, k.r, k.s) : null;
        var li = el('li'), b = el('button', 'tip tip--mapa'); b.type = 'button';
        b.appendChild(miniMapa(c, k.r, sId));
        var tx = el('span', 'tip__text'); tx.appendChild(el('small', 'tip__tema', jl(k.t))); tx.appendChild(el('b', null, jl(k.n)));
        tx.appendChild(el('span', null, jmeno(oblastIndex[k.r]) + (sId ? ' · ' + oblastIndex[sId].properties.name : '')));
        b.appendChild(tx);
        b.setAttribute('aria-label', jl(k.n) + ', ' + jl(k.t) + ', ' + t('tipsMapA'));
        b.addEventListener('click', function () { jdi({ c: c, r: k.r, s: sId }); });
        li.appendChild(b); out.push(li);
      });
      return out;
    }
    var obl = {};
    HOTELY.forEach(function (h) { if (h.h && (!c || h.z === c)) (obl[h.h] = obl[h.h] || []).push(h); });
    // číslo na kartě = počet výsledků po kliknutí (hledání oblasti najde i hotely s názvem oblasti v okrese či jménu)
    Object.keys(obl).sort(function (a, b) { return obl[b].length - obl[a].length; }).slice(0, 10)
      .map(function (o) { return { o: o, n: pocetHledani(o, c) }; })
      .sort(function (a, b) { return b.n - a.n; }).slice(0, n).forEach(function (x, i) {
      var o = x.o, pn = pocet(x.n);
      // fotka z nejlépe hodnoceného hotelu oblasti (hvězdy, pak kapacita), jen s fotkou
      var nej = obl[o].filter(function (h) { return h.f; }).sort(function (a, b) { return (b.t || 0) - (a.t || 0) || (b.kap || 0) - (a.kap || 0); })[0];
      var li = el('li'), b = el('button', 'tip'); b.type = 'button';
      if (nej) { var img = el('img'); img.src = 'foto/' + (+nej.id) + '.webp'; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async'; b.appendChild(img); }
      b.appendChild(el('span', 'tip__poradi', String(i + 1)));
      var tx = el('span', 'tip__text'); tx.appendChild(el('b', null, o)); tx.appendChild(el('span', null, pn));
      b.appendChild(tx);
      b.setAttribute('aria-label', o + ', ' + pn);
      b.addEventListener('click', function () { jdi(c ? { q: o, c: c } : { q: o }); });
      li.appendChild(b); out.push(li);
    });
    return out;
  }

  function tipy() {
    var c = tipyZeme(), klic = c + '|' + lang;
    if (tipy._klic === klic) return;
    tipy._klic = klic;
    var ul = document.getElementById('tipy'); ul.textContent = '';
    var h2 = document.getElementById('tipy-nadpis'), sub = document.getElementById('tipy-pod');
    prepinacTipu(c);
    if (TIPY_ZEME[c]) {
      h2.textContent = t('tipsTitleR') + ' · ' + stat(c);
      sub.textContent = jl(TIPY_ZEME[c].sub) + ' ' + t('tipsSoonNote');
    } else {
      h2.textContent = c ? t('tipsTitleC') + ' · ' + stat(c) : t('tipsTitle');
      sub.textContent = c ? t('tipsSubC').replace('{c}', stat(c)) : t('tipsSub');
    }
    kartyOblasti(c, 6).forEach(function (li) { ul.appendChild(li); });
    // 3 bloky pod mapou (Láďa 21. 12.: „mezera pod mapou na 3 bloky regionů“)
    var pod = document.getElementById('pod-mapou');
    if (pod) {
      pod.textContent = '';
      pod.appendChild(el('h2', 'pod-mapou__nadpis', TIPY_ZEME[c] ? t('tipsTitleR') + ' · ' + stat(c) : c ? t('tipsTitleC') + ' · ' + stat(c) : t('tipsTitle')));
      var u = el('ul', 'pod-mapou__karty');
      kartyOblasti(c, 3).forEach(function (li) { u.appendChild(li); });
      pod.appendChild(u);
    }
  }

  // malá mapa státu s vyznačeným regionem / okresem (místo fotky, žádné cizí obrázky)
  function miniMapa(c, r, sId) {
    var NS = 'http://www.w3.org/2000/svg', w = 300, h = 220;
    var s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 ' + w + ' ' + h); s.setAttribute('class', 'tip__mapa'); s.setAttribute('aria-hidden', 'true');
    var g = GEO.staty[c], fc = { type: 'FeatureCollection', features: g.regions };
    var pr = d3.geoMercator().fitExtent([[22, 18], [w - 22, h - 64]], fc), pa = d3.geoPath(pr);
    g.regions.forEach(function (f) {
      var p = document.createElementNS(NS, 'path'); p.setAttribute('d', pa(f));
      p.setAttribute('class', f.properties.id === r ? (sId ? 'mm-reg' : 'mm-cil') : 'mm-zem'); s.appendChild(p);
    });
    if (sId) { var p = document.createElementNS(NS, 'path'); p.setAttribute('d', pa(oblastIndex[sId])); p.setAttribute('class', 'mm-cil'); s.appendChild(p); }
    return s;
  }

  // ---------- Hero video: zdroj podle šířky, pauza mimo obraz a ve skryté kartě ----------
  function video() {
    var v = document.getElementById('hero-video');
    if (!v || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var mobil = matchMedia('(max-width: 899px)').matches;
    var zdroje = mobil ? [['video/hero-720x1280.mp4', 'video/mp4']]
      : [['video/hero-1920.webm', 'video/webm; codecs="av01.0.08M.08"'], ['video/hero-1600.mp4', 'video/mp4']];
    zdroje.forEach(function (z) { var s = document.createElement('source'); s.src = z[0]; s.type = z[1]; v.appendChild(s); });
    v.muted = true;
    v.addEventListener('playing', function () { v.classList.add('hraje'); });
    // hero je od 20. 12. pod mapou: video se stáhne, až když se k němu návštěvník doroluje (ne hned po načtení)
    var viditelne = false, spusteno = false;
    function hraj() { if (spusteno && viditelne && !document.hidden) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } }
    function start() { if (spusteno) return; spusteno = true; v.load(); hraj(); }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (z) { viditelne = z[0].isIntersecting; if (viditelne) { start(); hraj(); } else v.pause(); }, { threshold: 0.05, rootMargin: '200px 0px' }).observe(v);
    } else { viditelne = true; start(); }
    document.addEventListener('visibilitychange', function () { if (document.hidden) v.pause(); else hraj(); });
  }

  // ---------- Jazyk ----------
  function nastavJazyk(l, init) {
    lang = l;
    try { localStorage.setItem('eh-lang', l); } catch (e) {}
    document.documentElement.lang = l === 'cs' ? 'cs' : l;
    document.querySelectorAll('[data-i18n]').forEach(function (n) { n.textContent = t(n.getAttribute('data-i18n')); });
    if (vyberJazyka) vyberJazyka.oznac(l);
    document.getElementById('zoom-plus').setAttribute('aria-label', t('zoomIn'));
    document.getElementById('zoom-minus').setAttribute('aria-label', t('zoomOut'));
    _dn = {};
    input.placeholder = t('searchPh');
    var hp = document.getElementById('hero-pod'), sub = t('heroSub'); hp.textContent = '';
    var slovo = pocet(HOTELY.length).slice(nf(HOTELY.length).length);
    hp.appendChild(el('em', null, nf(HOTELY.length))); hp.appendChild(document.createTextNode(slovo + sub[0] + STATY.length + '\u00a0' + sub[1].replace(/^ /, '')));
    if (CAS) document.getElementById('snapshot').textContent = t('snapshot') + ' ' + new Date(CAS).toLocaleDateString(LOKALE[lang]);
    document.getElementById('mapa-popis').textContent = t('mapTitle');
    if (window.EHVidea) EHVidea.vykresli(document.getElementById('videa-seznam'), l, '');
    if (!init && EUROPA && vykresli._hotovo) { kresliZeme(); vykresli(); rychleOdkazy(); tipy(); }
  }
  var vyberJazyka = window.EHJazyk ? EHJazyk.init(document.getElementById('jazyk'), function (l) { nastavJazyk(l); }) : null;

  var rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () {
      var box = svg.node().getBoundingClientRect();
      if (Math.abs(box.width - W) < 2 && Math.abs(box.height - H) < 2) return;
      priprav(); vykresli._hotovo = false; vykresli();
    }, 150);
  });
})();
