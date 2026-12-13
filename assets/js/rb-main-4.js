//<![CDATA[
(function () {
  'use strict';
  var bar = document.getElementById('rb-topbar');
  if (!bar) return;

  var COUNTRIES = [
    { c: 'TR', name: 'Türkiye', city: 'İstanbul', lat: 41.0082, lon: 28.9784, tz: 'Europe/Istanbul',
      kw: /(türkiye|türk|osmanlı|atatürk|ankara|istanbul|izmir|tbmm|anadolu|cumhuriyet|selçuklu|bursa|trabzon|konya|adana|antalya|çanakkale|erzurum|sivas)/,
      svg: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#E30A17"/><circle cx="12.5" cy="10" r="5" fill="#fff"/><circle cx="13.8" cy="10" r="4" fill="#E30A17"/><polygon points="17.2,10 19.3,10.7 18,8.9 18,11.1 19.3,9.3" fill="#fff"/></svg>' },
    { c: 'CY', name: 'KKTC', city: 'Lefkoşa', lat: 35.1856, lon: 33.3823, tz: 'Asia/Nicosia',
      kw: /(kıbrıs|kktc|lefkoşa|girne|gazimağusa|mağusa|denktaş|güzelyurt|limasol|larnaka)/,
      svg: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#fff"/><rect y="2" width="30" height="2" fill="#E30A17"/><rect y="16" width="30" height="2" fill="#E30A17"/><circle cx="13" cy="10" r="3.4" fill="#E30A17"/><circle cx="14" cy="10" r="2.7" fill="#fff"/><circle cx="17.8" cy="10" r="1.2" fill="#E30A17"/></svg>' },
    { c: 'AZ', name: 'Azerbaycan', city: 'Bakü', lat: 40.4093, lon: 49.8671, tz: 'Asia/Baku',
      kw: /(azerbaycan|bakü|karabağ|gence|nahçıvan|sumgayıt|şuşa|aliyev|elçibey|resulzade|kafkas)/,
      svg: '<svg viewBox="0 0 30 20"><rect width="30" height="6.67" fill="#0092BC"/><rect y="6.67" width="30" height="6.67" fill="#E4002B"/><rect y="13.33" width="30" height="6.67" fill="#00AF66"/><circle cx="14.2" cy="10" r="2.4" fill="#fff"/><circle cx="15" cy="10" r="1.9" fill="#E4002B"/><circle cx="17.3" cy="10" r="0.9" fill="#fff"/></svg>' },
    { c: 'DE', name: 'Almanya', city: 'Berlin', lat: 52.52, lon: 13.405, tz: 'Europe/Berlin',
      kw: /(almanya|alman|berlin|münih|hamburg|frankfurt|köln|prusya|weimar|bavyera|stuttgart|dresden|nazi|hitler|bismarck)/,
      svg: '<svg viewBox="0 0 30 20"><rect width="30" height="6.67" fill="#000"/><rect y="6.67" width="30" height="6.67" fill="#DD0000"/><rect y="13.33" width="30" height="6.67" fill="#FFCE00"/></svg>' },
    { c: 'GB', name: 'Birleşik Krallık', city: 'Londra', lat: 51.5074, lon: -0.1278, tz: 'Europe/London',
      kw: /(ingiltere|ingiliz|birleşik krallık|britanya|londra|iskoçya|galler|manchester|liverpool|oxford|cambridge|kraliçe|westminster)/,
      svg: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#012169"/><path d="M0,0 30,20 M30,0 0,20" stroke="#fff" stroke-width="4"/><path d="M0,0 30,20 M30,0 0,20" stroke="#C8102E" stroke-width="2"/><path d="M15,0 V20 M0,10 H30" stroke="#fff" stroke-width="6"/><path d="M15,0 V20 M0,10 H30" stroke="#C8102E" stroke-width="3.6"/></svg>' },
    { c: 'FR', name: 'Fransa', city: 'Paris', lat: 48.8566, lon: 2.3522, tz: 'Europe/Paris',
      kw: /(fransa|fransız|paris|lyon|marsilya|napolyon|versay|normandiya|bordeaux|strasbourg|bastille)/,
      svg: '<svg viewBox="0 0 30 20"><rect width="10" height="20" fill="#002395"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ED2939"/></svg>' },
    { c: 'NL', name: 'Hollanda', city: 'Amsterdam', lat: 52.3676, lon: 4.9041, tz: 'Europe/Amsterdam',
      kw: /(hollanda|amsterdam|rotterdam|lahey|utrecht|felemenk|eindhoven)/,
      svg: '<svg viewBox="0 0 30 20"><rect width="30" height="6.67" fill="#AE1C28"/><rect y="6.67" width="30" height="6.67" fill="#fff"/><rect y="13.33" width="30" height="6.67" fill="#21468B"/></svg>' },
    { c: 'IT', name: 'İtalya', city: 'Roma', lat: 41.9028, lon: 12.4964, tz: 'Europe/Rome',
      kw: /(italya|italyan|roma|milano|venedik|floransa|napoli|torino|sicilya|vatikan|cenova|mussolini)/,
      svg: '<svg viewBox="0 0 30 20"><rect width="10" height="20" fill="#009246"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#CE2B37"/></svg>' },
    { c: 'ES', name: 'İspanya', city: 'Madrid', lat: 40.4168, lon: -3.7038, tz: 'Europe/Madrid',
      kw: /(ispanya|ispanyol|madrid|barselona|katalonya|endülüs|valensiya|sevilla|bask bölge|kastilya|franco)/,
      svg: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#AA151B"/><rect y="5" width="30" height="10" fill="#F1BF00"/></svg>' },
    { c: 'US', name: 'ABD', city: 'New York', lat: 40.7128, lon: -74.006, tz: 'America/New_York',
      kw: /(\babd\b|amerika birleşik|amerikalı|amerikan|washington|new york|kaliforniya|los angeles|chicago|texas|nasa|beyaz saray|hollywood|boston|florida)/,
      svg: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#fff"/><path d="M0,1.5H30M0,4.5H30M0,7.5H30M0,10.5H30M0,13.5H30M0,16.5H30M0,19.5H30" stroke="#B22234" stroke-width="1.6"/><rect width="13" height="10.8" fill="#3C3B6E"/></svg>' },
    { c: 'CA', name: 'Kanada', city: 'Toronto', lat: 43.6532, lon: -79.3832, tz: 'America/Toronto',
      kw: /(kanada|ottawa|toronto|montreal|quebec|vancouver|ontario|alberta)/,
      svg: '<svg viewBox="0 0 30 20"><rect width="7.5" height="20" fill="#D80621"/><rect x="7.5" width="15" height="20" fill="#fff"/><rect x="22.5" width="7.5" height="20" fill="#D80621"/><polygon points="15,4.5 16.5,8.5 19,8 17,11 18,13 15.6,12.5 15.6,15.5 14.4,15.5 14.4,12.5 12,13 13,11 11,8 13.5,8.5" fill="#D80621"/></svg>' },
    { c: 'JP', name: 'Japonya', city: 'Tokyo', lat: 35.6762, lon: 139.6503, tz: 'Asia/Tokyo',
      kw: /(japonya|japon|tokyo|osaka|kyoto|hiroşima|nagazaki|okinawa|yokohama|meiji|edo|samuray)/,
      svg: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="5.5" fill="#BC002D"/></svg>' },
    { c: 'KR', name: 'Güney Kore', city: 'Seul', lat: 37.5665, lon: 126.978, tz: 'Asia/Seoul',
      kw: /(güney kore|kore|seul|busan|incheon|samsung|hyundai|joseon)/,
      svg: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="4.8" fill="#0047A0"/><path d="M10.2,10 A4.8,4.8 0 0,1 19.8,10 A2.4,2.4 0 0,1 15,10 A2.4,2.4 0 0,0 10.2,10Z" fill="#CD2E3A"/></svg>' },
    { c: 'RU', name: 'Rusya', city: 'Moskova', lat: 55.7558, lon: 37.6173, tz: 'Europe/Moscow',
      kw: /(rusya|rus|sovyet|sscb|moskova|leningrad|petersburg|sibirya|kremlin|stalin|lenin|çarlık|çar ii|bolşevik)/,
      svg: '<svg viewBox="0 0 30 20"><rect width="30" height="6.67" fill="#fff"/><rect y="6.67" width="30" height="6.67" fill="#0039A6"/><rect y="13.33" width="30" height="6.67" fill="#D52B1E"/></svg>' },
    { c: 'AU', name: 'Avustralya', city: 'Sidney', lat: -33.8688, lon: 151.2093, tz: 'Australia/Sydney',
      kw: /(avustralya|sidney|melbourne|canberra|brisbane|perth|tazmanya|anzak)/,
      svg: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#00008B"/><rect width="13" height="8" fill="#012169"/><path d="M6.5,0V8M0,4H13" stroke="#fff" stroke-width="2.2"/><path d="M6.5,0V8M0,4H13" stroke="#C8102E" stroke-width="1.1"/><circle cx="22" cy="6" r="1.1" fill="#fff"/><circle cx="25" cy="10" r="1.1" fill="#fff"/><circle cx="22" cy="14" r="1.2" fill="#fff"/><circle cx="19" cy="10.5" r="1" fill="#fff"/></svg>' }
  ];

  var COUNTRY_DAYS = {
    TR: {
      '01-01': 'Yeni Yıl',
      '03-18': '1915 – Çanakkale Deniz Zaferi ve Şehitleri Anma Günü',
      '04-23': '1920 – TBMM açıldı; Ulusal Egemenlik ve Çocuk Bayramı',
      '05-01': 'Emek ve Dayanışma Günü',
      '05-19': '1919 – Mustafa Kemal Samsun\'a çıktı; Atatürk\'ü Anma, Gençlik ve Spor Bayramı',
      '07-15': '2016 – Demokrasi ve Millî Birlik Günü',
      '08-30': '1922 – Başkomutanlık Meydan Muharebesi ve Zafer Bayramı',
      '10-29': '1923 – Türkiye Cumhuriyeti ilan edildi',
      '11-10': '1938 – Gazi Mustafa Kemal Atatürk\'ü Anma Günü',
      '11-24': '1928 – Atatürk\'e Başöğretmenlik unvanı verildi; Öğretmenler Günü'
    },
    CY: {
      '07-20': '1974 – Kıbrıs Barış Harekâtı; Barış ve Özgürlük Bayramı',
      '08-01': '1958 – Türk Mukavemet Teşkilatı kuruldu; Toplumsal Direniş Bayramı',
      '11-15': '1983 – Kuzey Kıbrıs Türk Cumhuriyeti (KKTC) ilan edildi'
    },
    AZ: {
      '01-20': '1990 – Kara Ocak Şehitlerini Anma Günü',
      '05-28': '1918 – Azerbaycan Demokratik Cumhuriyeti kuruldu; Bağımsızlık Günü',
      '10-18': '1991 – Azerbaycan\'ın Bağımsızlığının Yeniden Tesisi Günü',
      '11-08': '2020 – Şuşa\'nın kurtuluşu; Azerbaycan Zafer Günü',
      '11-09': 'Azerbaycan Devlet Bayrağı Günü'
    },
    DE: {
      '10-03': '1990 – Doğu ve Batı Almanya birleşti; Alman Birliği Günü',
      '11-09': '1989 – Berlin Duvarı yıkıldı'
    },
    GB: {
      '05-08': '1945 – Avrupa\'da Zafer Günü (VE Day)',
      '11-05': '1605 – Barut Komplosu engellendi (Guy Fawkes Gecesi)',
      '11-11': '1918 – I. Dünya Savaşı Ateşkes ve Anma Günü'
    },
    FR: {
      '05-08': '1945 – II. Dünya Savaşı Avrupa Zafer Günü',
      '07-14': '1789 – Bastille Baskını; Fransa Ulusal Bayramı',
      '11-11': '1918 – I. Dünya Savaşı Ateşkes Günü'
    },
    NL: {
      '04-27': 'Hollanda Kral Günü (Koningsdag)',
      '05-05': '1945 – Hollanda Kurtuluş Günü (Bevrijdingsdag)'
    },
    IT: {
      '04-25': '1945 – İtalya Kurtuluş Günü',
      '06-02': '1946 – İtalya Cumhuriyet Bayramı (Festa della Repubblica)'
    },
    ES: {
      '10-12': 'İspanya Ulusal Günü (Fiesta Nacional de España)',
      '12-06': '1978 – İspanya Anayasa Günü'
    },
    US: {
      '07-04': '1776 – ABD Bağımsızlık Bildirgesi ilan edildi',
      '07-20': '1969 – Apollo 11 ile Ay\'a ilk insanlı iniş gerçekleşti',
      '09-11': '2001 – 11 Eylül saldırıları'
    },
    CA: {
      '07-01': '1867 – Kanada Konfederasyonu kuruldu; Kanada Günü',
      '11-11': 'Kanada Anma Günü (Remembrance Day)'
    },
    JP: {
      '02-11': 'Japonya Ulusal Kuruluş Günü (Kenkoku Kinen no Hi)',
      '05-03': '1947 – Japonya Anayasa Günü',
      '08-06': '1945 – Hiroşima\'ya atom bombası atıldı',
      '08-15': '1945 – Japonya\'da II. Dünya Savaşı\'nın sona erişi'
    },
    KR: {
      '03-01': '1919 – 1 Mart Bağımsızlık Hareketi Günü',
      '08-15': '1945 – Kore Kurtuluş Günü (Gwangbokjeol)',
      '10-03': 'Kore Ulusal Kuruluş Günü (Gaecheonjeol)',
      '10-09': '1446 – Hangıl Alfabesi Günü'
    },
    RU: {
      '04-12': '1961 – Yuri Gagarin uzaya çıkan ilk insan oldu',
      '05-09': '1945 – Rusya Zafer Günü',
      '06-12': '1990 – Rusya Günü',
      '11-04': 'Rusya Ulusal Birlik Günü'
    },
    AU: {
      '01-26': '1788 – Avustralya Günü (Australia Day)',
      '04-25': '1915 – Anzak Günü (ANZAC Day)'
    }
  };

  /* Ülkeye bağlı önemli tarihî / bilimsel günler: 'ay-gün': [[ülke kodu, bilgi], ...]
     Her bilgi yalnızca kendi ülkesi seçiliyken görünür. İstediğin kadar ekleyebilirsin. */
  var TAGGED_DAYS = {
    '02-12': [['GB', '1809 – Charles Darwin doğdu; evrim kuramının mimarı']],
    '03-14': [['US', 'Pi Günü (3/14) – matematikteki π sabiti anılır'], ['DE', '1879 – Albert Einstein Ulm\'da doğdu']],
    '05-23': [['TR', '1040 – Dandanakan Savaşı: Selçuklular Gazneliler\'i yenerek Büyük Selçuklu Devleti\'nin yolunu açtı']],
    '05-29': [['TR', '1453 – II. Mehmed İstanbul\'u fethetti'], ['GB', '1919 – Eddington\'ın Güneş tutulması gözlemi Genel Görelilik kuramını doğruladı']],
    '06-23': [['GB', '1912 – Alan Turing doğdu; bilgisayar biliminin kurucularından']],
    '06-26': [['TR', '1243 – Kösedağ Savaşı: Moğollar Anadolu Selçuklu ordusunu yendi']],
    '07-22': [['GB', 'Pi Yaklaşım Günü (22/7) – π sayısının 22/7 ile yaklaşık değeri anılır']],
    '07-28': [['TR', '1402 – Ankara Savaşı: Timur, Yıldırım Bayezid\'i yendi']],
    '08-06': [['GB', '1991 – Tim Berners-Lee ilk web sitesini herkesin erişimine açtı']],
    '08-23': [['TR', '1514 – Çaldıran Savaşı: Yavuz Sultan Selim Safevi ordusunu yendi']],
    '08-26': [['TR', '1071 – Malazgirt Zaferi: Alp Arslan Bizans ordusunu yendi, Anadolu\'nun kapıları Türklere açıldı']],
    '08-29': [['TR', '1526 – Mohaç Meydan Muharebesi: Kanuni Sultan Süleyman Macar ordusunu yendi']],
    '09-17': [['TR', '1176 – Myriokefalon Savaşı: Anadolu Selçukluları Bizans\'a karşı büyük zafer kazandı']],
    '09-28': [['GB', '1928 – Alexander Fleming penisilini keşfetti'], ['TR', '1538 – Preveze Deniz Zaferi: Barbaros Hayreddin Paşa Haçlı donanmasını yendi']],
    '10-04': [['RU', '1957 – İlk yapay uydu Sputnik 1 fırlatıldı']],
    '10-29': [['US', '1969 – ARPANET üzerinden ilk mesaj gönderildi; internetin temeli atıldı']],
    '11-08': [['DE', '1895 – Wilhelm Röntgen Würzburg\'da X ışınlarını keşfetti']],
    '12-10': [['GB', '1815 – Ada Lovelace doğdu; ilk bilgisayar programcısı sayılır']],
    '12-17': [['US', '1903 – Wright kardeşler ilk motorlu uçuşu gerçekleştirdi']]
  };

  /* Ziyaretçinin ülkesini saat diliminden tahmin eder (konum izni gerekmez). */
  var TZ_CC = {
    'Europe/Istanbul': 'TR', 'Asia/Nicosia': 'CY', 'Europe/Nicosia': 'CY', 'Asia/Famagusta': 'CY', 'Asia/Baku': 'AZ',
    'Europe/Berlin': 'DE', 'Europe/Busingen': 'DE', 'Europe/London': 'GB', 'Europe/Paris': 'FR', 'Europe/Amsterdam': 'NL',
    'Europe/Rome': 'IT', 'Europe/Madrid': 'ES', 'Africa/Ceuta': 'ES', 'Atlantic/Canary': 'ES',
    'America/New_York': 'US', 'America/Chicago': 'US', 'America/Denver': 'US', 'America/Los_Angeles': 'US', 'America/Phoenix': 'US',
    'America/Anchorage': 'US', 'America/Detroit': 'US', 'America/Boise': 'US', 'America/Indiana/Indianapolis': 'US', 'Pacific/Honolulu': 'US',
    'America/Toronto': 'CA', 'America/Vancouver': 'CA', 'America/Edmonton': 'CA', 'America/Winnipeg': 'CA', 'America/Halifax': 'CA',
    'America/St_Johns': 'CA', 'America/Regina': 'CA', 'America/Montreal': 'CA',
    'Asia/Tokyo': 'JP', 'Asia/Seoul': 'KR',
    'Europe/Moscow': 'RU', 'Europe/Kaliningrad': 'RU', 'Europe/Samara': 'RU', 'Asia/Yekaterinburg': 'RU', 'Asia/Omsk': 'RU',
    'Asia/Novosibirsk': 'RU', 'Asia/Krasnoyarsk': 'RU', 'Asia/Irkutsk': 'RU', 'Asia/Yakutsk': 'RU', 'Asia/Vladivostok': 'RU',
    'Asia/Magadan': 'RU', 'Asia/Kamchatka': 'RU'
  };
  function guessCountryCode() {
    try {
      var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      if (TZ_CC[tz]) return TZ_CC[tz];
      if (/^Australia\//.test(tz)) return 'AU';
    } catch (e) {}
    return 'TR';
  }

  var flagBtn = document.getElementById('rb-tb-flag-btn');
  var flagIc = document.getElementById('rb-tb-flag-ic');
  var menu = document.getElementById('rb-tb-menu');
  var cityEl = document.getElementById('rb-tb-city');
  var citySep = document.getElementById('rb-tb-citysep');
  var tiTime = document.getElementById('rb-tb-ti-time');
  var tiDate = document.getElementById('rb-tb-ti-date');
  var timeEl = document.getElementById('rb-tb-time');
  var dateEl = document.getElementById('rb-tb-date');
  var yearEl = document.getElementById('rb-tb-year');
  var weatherEl = document.getElementById('rb-tb-weather');
  var histScroll = document.getElementById('rb-tb-hist-scroll');
  var histTrack = document.getElementById('rb-tb-hist-track');
  var histTxt = document.getElementById('rb-tb-hist-txt');

  var state = { country: COUNTRIES[0], city: COUNTRIES[0].city, lat: COUNTRIES[0].lat, lon: COUNTRIES[0].lon, geo: null, local: false, manual: false, dateKey: '' };
  var wSeq = 0, hSeq = 0, lTimer = 0, layoutTries = 0, otdCache = {};

  /* Anahtar kelimeler kelime başında eşleşir ('rus' → 'prusya' içinde eşleşmesin) */
  COUNTRIES.forEach(function (c) { c.kwb = new RegExp('(^|[^a-zçğıöşüâîû0-9])(?:' + c.kw.source + ')'); });

  function byCode(code) {
    for (var i = 0; i < COUNTRIES.length; i++) if (COUNTRIES[i].c === code) return COUNTRIES[i];
    return COUNTRIES[0];
  }

  function normTr(s) {
    return String(s || '').replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase();
  }

  function partsForTz(tz, off) {
    var now = new Date(Date.now() + (off || 0));
    try {
      var arr = new Intl.DateTimeFormat('en-GB', {
        timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', hour12: false
      }).formatToParts(now);
      var m = {};
      for (var i = 0; i < arr.length; i++) m[arr[i].type] = arr[i].value;
      return { y: m.year, mo: m.month, d: m.day, hh: m.hour === '24' ? '00' : m.hour, mi: m.minute };
    } catch (e) {
      return {
        y: String(now.getFullYear()),
        mo: String(now.getMonth() + 1).padStart(2, '0'),
        d: String(now.getDate()).padStart(2, '0'),
        hh: String(now.getHours()).padStart(2, '0'),
        mi: String(now.getMinutes()).padStart(2, '0')
      };
    }
  }

  function updateClock() {
    var p = partsForTz(state.country.tz);
    var tStr = p.hh + ':' + p.mi;
    var dStr = p.d + '.' + p.mo;
    tiTime.title = 'Saat: ' + tStr;
    tiDate.title = 'Tarih: ' + p.d + '.' + p.mo + '.' + p.y;
    tiDate.setAttribute('aria-label', 'Tarih: ' + p.d + '.' + p.mo + '.' + p.y);
    tiTime.setAttribute('aria-label', 'Saat: ' + tStr);
    var changed = timeEl.textContent !== tStr || dateEl.textContent !== dStr;
    timeEl.textContent = tStr;
    dateEl.textContent = dStr;
    yearEl.textContent = p.y;
    var dk = p.mo + '-' + p.d;
    if (dk !== state.dateKey) {
      state.dateKey = dk;
      loadHistory(state.country, p.mo, p.d);
    }
    if (changed) schedLayout();
  }

  var WX = {
    0:  ['Açık', 'fa-sun', 'fa-moon'],
    1:  ['Çoğunlukla açık', 'fa-cloud-sun', 'fa-cloud-moon'],
    2:  ['Parçalı bulutlu', 'fa-cloud-sun', 'fa-cloud-moon'],
    3:  ['Kapalı', 'fa-cloud', 'fa-cloud'],
    45: ['Sisli', 'fa-smog', 'fa-smog'],
    48: ['Kırağılı sis', 'fa-smog', 'fa-smog'],
    51: ['Hafif çisenti', 'fa-cloud-sun-rain', 'fa-cloud-moon-rain'],
    53: ['Çisenti', 'fa-cloud-rain', 'fa-cloud-rain'],
    55: ['Yoğun çisenti', 'fa-cloud-rain', 'fa-cloud-rain'],
    56: ['Donan çisenti', 'fa-icicles', 'fa-icicles'],
    57: ['Yoğun donan çisenti', 'fa-icicles', 'fa-icicles'],
    61: ['Hafif yağmur', 'fa-cloud-sun-rain', 'fa-cloud-moon-rain'],
    63: ['Yağmurlu', 'fa-cloud-rain', 'fa-cloud-rain'],
    65: ['Şiddetli yağmur', 'fa-cloud-showers-heavy', 'fa-cloud-showers-heavy'],
    66: ['Donan yağmur', 'fa-icicles', 'fa-icicles'],
    67: ['Şiddetli donan yağmur', 'fa-icicles', 'fa-icicles'],
    71: ['Hafif kar', 'fa-snowflake', 'fa-snowflake'],
    73: ['Karlı', 'fa-snowflake', 'fa-snowflake'],
    75: ['Yoğun kar', 'fa-snowflake', 'fa-snowflake'],
    77: ['Kar taneleri', 'fa-snowflake', 'fa-snowflake'],
    80: ['Hafif sağanak', 'fa-cloud-sun-rain', 'fa-cloud-moon-rain'],
    81: ['Sağanak', 'fa-cloud-showers-heavy', 'fa-cloud-showers-heavy'],
    82: ['Şiddetli sağanak', 'fa-cloud-showers-heavy', 'fa-cloud-showers-heavy'],
    85: ['Kar sağanağı', 'fa-snowflake', 'fa-snowflake'],
    86: ['Yoğun kar sağanağı', 'fa-snowflake', 'fa-snowflake'],
    95: ['Gök gürültülü fırtına', 'fa-cloud-bolt', 'fa-cloud-bolt'],
    96: ['Dolu ve fırtına', 'fa-cloud-bolt', 'fa-cloud-bolt'],
    99: ['Şiddetli dolu ve fırtına', 'fa-cloud-bolt', 'fa-cloud-bolt']
  };
  var WX_COLOR = { 'fa-sun': '#e8a100', 'fa-moon': '#6b6fa8', 'fa-cloud-sun': '#d99a1c', 'fa-cloud-moon': '#6b6fa8',
    'fa-cloud': '#7d8590', 'fa-smog': '#8a8f98', 'fa-cloud-sun-rain': '#3d78b8', 'fa-cloud-moon-rain': '#3d78b8',
    'fa-cloud-rain': '#2f6fb3', 'fa-cloud-showers-heavy': '#245a99', 'fa-icicles': '#4aa3d4', 'fa-snowflake': '#4aa3d4', 'fa-cloud-bolt': '#c98a00' };

  function weatherInfo(code, isDay) {
    var w = WX[code];
    if (!w) {
      // bilinmeyen kod: en yakın aralığa göre
      if (code >= 95) w = WX[95]; else if (code >= 80) w = WX[81]; else if (code >= 71) w = WX[73];
      else if (code >= 61) w = WX[63]; else if (code >= 51) w = WX[53]; else if (code >= 45) w = WX[45]; else w = WX[3];
    }
    var ic = isDay ? w[1] : w[2];
    return { icon: ic, text: w[0], color: WX_COLOR[ic] || '' };
  }

  function paintWeather(temp, code, isDay) {
    var deg = Math.round(temp) + '°C';
    var wi = weatherInfo(code, isDay);
    weatherEl.innerHTML = '<i class="fa-solid ' + wi.icon + '" aria-hidden="true"' + (wi.color ? ' style="color:' + wi.color + '"' : '') + '></i><span>' + deg + '</span>';
    weatherEl.setAttribute('aria-label', 'Hava durumu: ' + wi.text + ', ' + deg);
    weatherEl.title = state.city + ': ' + wi.text + ', ' + deg;
    schedLayout();
  }

  function loadWeather(lat, lon) {
    var seq = ++wSeq;
    var ck = 'rbTopW_' + Number(lat).toFixed(2) + '_' + Number(lon).toFixed(2);
    try {
      var c = JSON.parse(sessionStorage.getItem(ck) || 'null');
      if (c && Date.now() - c.at < 15 * 60 * 1000) { paintWeather(c.t, c.w, c.d); return; }
    } catch (e) {}
    fetch('https://api.open-meteo.com/v1/forecast?latitude=' + encodeURIComponent(lat) + '&longitude=' + encodeURIComponent(lon) + '&current=temperature_2m,weather_code,is_day&timezone=auto')
      .then(function (r) { if (!r.ok) throw new Error('w'); return r.json(); })
      .then(function (j) {
        if (seq !== wSeq || !j.current) return;
        var t = j.current.temperature_2m, w = j.current.weather_code, d = j.current.is_day;
        paintWeather(t, w, d);
        try { sessionStorage.setItem(ck, JSON.stringify({ at: Date.now(), t: t, w: w, d: d })); } catch (e) {}
      })
      .catch(function () { if (seq === wSeq) weatherEl.innerHTML = '<i class="fa-solid fa-cloud" aria-hidden="true"></i><span>--°C</span>'; });
  }

  function itemHaystack(it) {
    var s = (it.text || '') + ' ';
    var ps = it.pages || [];
    for (var i = 0; i < ps.length; i++) {
      if (ps[i].titles && ps[i].titles.normalized) s += ps[i].titles.normalized + ' ';
      if (ps[i].description) s += ps[i].description + ' ';
    }
    return normTr(s);
  }

  function formatItem(it, suffix) {
    var tx = String(it.text || '').replace(/\s+/g, ' ').trim();
    if (!tx) return '';
    return (it.year ? it.year + ' – ' : '') + tx + (suffix || '');
  }

  var SCI_RE = /(bilim|matematik|fizik|kimya|keşfedil|keşfetti|icat|uzay|uydu|astronom|teleskop|elektrik|bilgisayar|internet|aşı|tıp|nobel|roket|uçak|gezegen|atom|dna|kuram|buluş)/;

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* Elle yazılmış günler: ülkeye özel + tüm ülkeler için ortak (birden fazla olabilir) */
  function curatedList(country, mm, dd) {
    var key = mm + '-' + dd, out = [], seen = {};
    function add(t) { var k = normTr(t); if (t && !seen[k]) { seen[k] = 1; out.push(t); } }
    var c = COUNTRY_DAYS[country.c] && COUNTRY_DAYS[country.c][key];
    if (c) add(c);
    var g = TAGGED_DAYS[key] || [];
    for (var i = 0; i < g.length; i++) if (g[i][0] === country.c) add(g[i][1]);
    return out;
  }

  /* O güne ait bilgiler: yalnızca SEÇİLİ ülkeyle ilgili olanlar (özel günler + ülkeyle eşleşen olaylar/kişiler).
     Başka ülkelerin olayları karıştırılmaz. */
  function pickForCountry(data, country, mm, dd) {
    var out = curatedList(country, mm, dd), seen = {}, MAX = 6, shownMine = 0;
    for (var q = 0; q < out.length; q++) seen[normTr(out[q])] = 1;
    state.hmore = false;
    function push(it, suffix, pool) {
      if (!it || !it.text) return;
      var line = formatItem(it, suffix);
      var lk = normTr(line);
      if (!line || line.length < 22 || line.length > 190 || seen[lk]) return;
      var hay = itemHaystack(it);
      if (!country.kwb.test(hay)) return;
      seen[lk] = 1;
      pool.push({ line: line, year: parseInt(it.year, 10) });
    }
    if (data) {
      var mine = [], srcs = [data.holidays, data.selected, data.events];
      for (var s1 = 0; s1 < srcs.length; s1++) {
        var arr = srcs[s1] || [];
        for (var i = 0; i < arr.length; i++) push(arr[i], '', mine);
      }
      if (mine.length < 4) {
        var bs = data.births || [], ds = data.deaths || [];
        for (var b1 = 0; b1 < bs.length; b1++) push(bs[b1], ' (Doğum)', mine);
        for (var d1 = 0; d1 < ds.length; d1++) push(ds[d1], ' (Vefat)', mine);
      }
      var room = Math.max(0, MAX - out.length);
      state.hmore = mine.length > room;
      shuffle(mine);
      var chosen = mine.slice(0, room);
      chosen.sort(function (a, b) { return (isNaN(a.year) ? 9999 : a.year) - (isNaN(b.year) ? 9999 : b.year); });
      for (var r = 0; r < chosen.length; r++) out.push(chosen[r].line);
    }
    if (!out.length) return country.name + ' · ' + dd + '.' + mm + ' – bu tarih için ' + country.name + '\'a ait kayıtlı bir olay bulunamadı';
    return out.join('  •  ');
  }

  /* zaman aşımı (10 sn) + en fazla 3 kez yeniden deneme: yavaş/kopuk bağlantıda "Yükleniyor" takılı kalmasın */
  function getJsonRetry(url, n) {
    n = n || 0;
    var ctl = window.AbortController ? new AbortController() : null;
    var t = ctl ? setTimeout(function () { ctl.abort(); }, 10000) : 0;
    return fetch(url, ctl ? { signal: ctl.signal } : {})
      .then(function (r) { clearTimeout(t); if (!r.ok) throw new Error('h'); return r.json(); })
      .catch(function (e) {
        clearTimeout(t);
        if (n >= 3) throw e;
        return new Promise(function (ok) { setTimeout(ok, 1500 * (n + 1)); }).then(function () { return getJsonRetry(url, n + 1); });
      });
  }

  function fetchOtdAll(mm, dd) {
    var key = mm + '-' + dd;
    if (otdCache[key]) return Promise.resolve(otdCache[key]);
    var ck = 'rbTopOtdAll_' + key;
    try {
      var raw = null;
      try { raw = localStorage.getItem(ck); } catch (e1) {}
      if (!raw) { try { raw = sessionStorage.getItem(ck); } catch (e2) {} }
      var c = JSON.parse(raw || 'null');
      if (c) { otdCache[key] = c; return Promise.resolve(c); }
    } catch (e) {}
    return getJsonRetry('https://tr.wikipedia.org/api/rest_v1/feed/onthisday/all/' + mm + '/' + dd)
      .then(function (j) {
        var slim = {
          holidays: (j.holidays || []).slice(0, 15).map(function (x) { return { text: x.text, year: x.year, pages: (x.pages || []).slice(0, 3).map(function (p) { return { titles: p.titles, description: p.description }; }) }; }),
          selected: (j.selected || []).slice(0, 20).map(function (x) { return { text: x.text, year: x.year, pages: (x.pages || []).slice(0, 3).map(function (p) { return { titles: p.titles, description: p.description }; }) }; }),
          events: (j.events || []).slice(0, 60).map(function (x) { return { text: x.text, year: x.year, pages: (x.pages || []).slice(0, 3).map(function (p) { return { titles: p.titles, description: p.description }; }) }; }),
          births: (j.births || []).slice(0, 40).map(function (x) { return { text: x.text, year: x.year, pages: (x.pages || []).slice(0, 2).map(function (p) { return { titles: p.titles, description: p.description }; }) }; }),
          deaths: (j.deaths || []).slice(0, 40).map(function (x) { return { text: x.text, year: x.year, pages: (x.pages || []).slice(0, 2).map(function (p) { return { titles: p.titles, description: p.description }; }) }; })
        };
        otdCache[key] = slim;
        try { sessionStorage.setItem(ck, JSON.stringify(slim)); } catch (e) {}
        try { localStorage.setItem(ck, JSON.stringify(slim)); } catch (e) {}
        return slim;
      });
  }

  function loadHistory(country, mm, dd) {
    var seq = ++hSeq;
    state.hdata = null; state.hmore = false;
    var base = curatedList(country, mm, dd);
    if (base.length) { histTxt.textContent = base.join('  •  '); } else { histTxt.innerHTML = '<span class="rb-mini-load" role="status" aria-label="Yükleniyor"><i></i><i></i><i></i></span>'; }
    schedLayout();
    state.hbusy = true;
    fetchOtdAll(mm, dd)
      .then(function (data) {
        if (seq !== hSeq) return;
        state.hbusy = false;
        state.hdata = data; state.hargs = [country, mm, dd];
        histTxt.textContent = pickForCountry(data, country, mm, dd);
        schedLayout();
        /* ertesi günün bilgisini şimdiden hazırla: gece yarısı geçişinde anında gelsin */
        setTimeout(function () {
          try { var q = partsForTz(country.tz, 86400000); fetchOtdAll(q.mo, q.d).catch(function () {}); } catch (e) {}
        }, 4000);
      })
      .catch(function () {
        if (seq !== hSeq) return;
        state.hbusy = false;
        histTxt.textContent = base.length ? base.join('  •  ') : (country.name + ' · ' + dd + '.' + mm + ' – bilgi şu an alınamadı, yeniden deneniyor…');
        schedLayout();
        /* başarısız olduysa 30 sn sonra kendiliğinden tekrar dene */
        setTimeout(function () { if (seq === hSeq && !state.hdata && !document.hidden) loadHistory(country, mm, dd); }, 30000);
      });
  }

  function layout() {
    histScroll.classList.remove('is-mq');
    var oldClone = histTrack.querySelector('.rb-tb-clone');
    if (oldClone) oldClone.remove();
    histTxt.style.paddingRight = '0px';

    var boxW = histScroll.clientWidth;
    var txtW = histTxt.scrollWidth;
    if (!boxW || !txtW) {
      /* şerit o an gizli/ölçülemiyor (sayfa geçişi, sekme arka planı): kısa süre sonra tekrar dene */
      if (layoutTries++ < 40) { clearTimeout(lTimer); lTimer = setTimeout(layout, 300); }
      return;
    }
    layoutTries = 0;

    var gap = Math.max(48, Math.round(boxW - txtW + 48));
    histTxt.style.paddingRight = gap + 'px';

    var clone = histTxt.cloneNode(true);
    clone.removeAttribute('id');
    clone.setAttribute('aria-hidden', 'true');
    clone.classList.add('rb-tb-clone');
    histTrack.appendChild(clone);

    var cycleW = txtW + gap;
    histScroll.style.setProperty('--rb-tb-hdur', Math.max(10, Math.round(cycleW / 45)) + 's');
    void histTrack.offsetWidth;
    histScroll.classList.add('is-mq');
  }

  function schedLayout() {
    layoutTries = 0;
    clearTimeout(lTimer);
    lTimer = setTimeout(layout, 40);
  }

  function normCc(cc) {
    cc = String(cc || '').toUpperCase();
    return cc === 'XC' ? 'CY' : cc;
  }

  /* Seçili ülke cihaz konumunun ülkesiyle aynıysa şehir + o şehrin havası;
     değilse (ya da konum kapalıysa) şehir gizlenir, ülkenin havası gösterilir. */
  function applyPlace() {
    var c = state.country, g = state.geo;
    var local = !!(g && g.city && g.cc === c.c);
    state.local = local;
    state.city = local ? g.city : c.city;
    state.lat = local ? g.lat : c.lat;
    state.lon = local ? g.lon : c.lon;
    cityEl.textContent = local ? g.city : '';
    cityEl.classList.toggle('rb-tb-off', !local);
    citySep.classList.toggle('rb-tb-off', !local);
        loadWeather(state.lat, state.lon);
    schedLayout();
  }

  function applyCountry(country, _a, _b, _c, save) {
    state.country = country;
    flagIc.innerHTML = country.svg;
    flagBtn.setAttribute('aria-label', 'Ülke: ' + country.name);

    var p = partsForTz(country.tz);
    state.dateKey = p.mo + '-' + p.d;
    updateClock();
    applyPlace();
    loadHistory(country, p.mo, p.d);

    var opts = menu.querySelectorAll('.rb-tb-opt');
    for (var i = 0; i < opts.length; i++) {
      opts[i].setAttribute('aria-selected', opts[i].getAttribute('data-c') === country.c ? 'true' : 'false');
    }
    if (save) {
      try { localStorage.setItem('rbTopCountry', country.c); } catch (e) {}
    }
    schedLayout();
  }

  function findCountry(code) {
    for (var i = 0; i < COUNTRIES.length; i++) if (COUNTRIES[i].c === code) return COUNTRIES[i];
    return null;
  }

  function setGeo(info) {
    state.geo = info;
    // kullanıcı elle ülke seçmediyse, bulunduğu ülke (listede varsa) otomatik açılır
    var mine = findCountry(info.cc);
    if (!state.manual && mine && mine.c !== state.country.c) applyCountry(mine, null, null, null, false);
    else applyPlace();
  }

  function pickPlace(cc, a) {
    var n;
    if (cc === 'TR') n = a.county || a.city_district || a.town || a.suburb || a.municipality || a.city || a.village || a.province || a.state;
    else n = a.city_district || a.town || a.city || a.village || a.suburb || a.municipality || a.county || a.state;
    return String(n || '').replace(/\s+(İlçesi|Ilcesi|District|Belediyesi)$/i, '').trim();
  }

  function reverseGeo(lat, lon) {
    return fetch('https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&zoom=12&accept-language=tr&lat=' + encodeURIComponent(lat) + '&lon=' + encodeURIComponent(lon))
      .then(function (r) { if (!r.ok) throw new Error('n'); return r.json(); })
      .then(function (j) {
        var a = j.address || {};
        var cc = normCc(a.country_code);
        var city = pickPlace(cc, a);
        if (!cc || !city) throw new Error('n');
        return { cc: cc, city: city };
      })
      .catch(function () {
        return fetch('https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=' + encodeURIComponent(lat) + '&longitude=' + encodeURIComponent(lon) + '&localityLanguage=tr')
          .then(function (r) { if (!r.ok) throw new Error('g'); return r.json(); })
          .then(function (j) {
            var cc = normCc(j.countryCode);
            var city = String(j.locality || j.city || j.principalSubdivision || '').replace(/\s+(Province|İli|Ili)$/i, '');
            if (!cc || !city) throw new Error('g');
            return { cc: cc, city: city };
          });
      });
  }

  function detectCity() {
    try {
      var c = JSON.parse(sessionStorage.getItem('rbTopGeo3') || 'null');
      if (c && c.city && Date.now() - c.at < 30 * 60 * 1000) { setGeo(c); return; }
    } catch (e) {}
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(function (pos) {
      var lat = Math.round(pos.coords.latitude * 1000) / 1000, lon = Math.round(pos.coords.longitude * 1000) / 1000;
      reverseGeo(lat, lon).then(function (r) {
        var info = { at: Date.now(), cc: r.cc, city: r.city, lat: lat, lon: lon };
        try { sessionStorage.setItem('rbTopGeo3', JSON.stringify(info)); } catch (e) {}
        setGeo(info);
      }).catch(function () {});
    }, function () { /* konum kapalı/reddedildi: şehir gizli, ülke havası kalır */ },
    { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 });
  }

  menu.innerHTML = COUNTRIES.map(function (item) {
    return '<li role="none"><button type="button" class="rb-tb-opt" role="option" data-c="' + item.c + '" aria-selected="false">' +
      item.svg + '<span>' + item.name + '</span></button></li>';
  }).join('');

  function setMenu(open) {
    menu.classList.toggle('open', open);
    flagBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  flagBtn.addEventListener('click', function (e) { e.stopPropagation(); setMenu(!menu.classList.contains('open')); });
  menu.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('.rb-tb-opt');
    if (!btn) return;
    state.manual = true;
    applyCountry(byCode(btn.getAttribute('data-c')), null, null, null, true);
    setMenu(false);
  });
  document.addEventListener('click', function (e) { if (menu.classList.contains('open') && !bar.contains(e.target)) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); flagBtn.focus(); } });

  var saved = '';
  try { saved = localStorage.getItem('rbTopCountry') || ''; } catch (e) {}
  state.manual = !!(saved && findCountry(saved));
  applyCountry(byCode(state.manual ? saved : guessCountryCode()), null, null, null, false);
  detectCity();
  setInterval(updateClock, 15000);
  window.addEventListener('resize', function () { updateClock(); schedLayout(); });
  /* sekmeye/sayfaya dönünce (geri-ileri, arka plan, geçiş) saat, bilgi ve kayan yazı yeniden canlansın */
  function revive() {
    updateClock(); schedLayout();
    if (!state.hdata && !state.hbusy) { var p = partsForTz(state.country.tz); loadHistory(state.country, p.mo, p.d); }
  }
  window.addEventListener('online', function () { setTimeout(revive, 500); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) revive(); });
  window.addEventListener('pageshow', revive);
  window.addEventListener('focus', revive);
  window.addEventListener('popstate', function () { setTimeout(revive, 60); });
  try { if (window.ResizeObserver) new ResizeObserver(function () { schedLayout(); }).observe(histScroll); } catch (e) {}
  /* her tur bittiğinde (aynı gün için bilgi havuzu genişse) yeni bir seçki gelir */
  histTrack.addEventListener('animationiteration', function () {
    if (!state.hmore || !state.hdata || !state.hargs || document.hidden) return;
    var a = state.hargs;
    histTxt.textContent = pickForCountry(state.hdata, a[0], a[1], a[2]);
    layout();
  });
  try { if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedLayout); } catch (e) {}
})();
//]]>
