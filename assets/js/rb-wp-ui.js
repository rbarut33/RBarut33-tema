(function () {
  'use strict';
  function paint(button, liked, count) {
    button.setAttribute('aria-pressed', liked ? 'true' : 'false');
    button.classList.toggle('is-liked', liked);
    var icon = button.querySelector('i'), label = button.querySelector('.rb-like-label'), counter = button.querySelector('.rb-like-count');
    if (icon) icon.className = liked ? 'fa-solid fa-heart' : 'fa-regular fa-heart';
    if (label) label.textContent = liked ? 'Beğenildi' : 'Beğen';
    if (counter && typeof count !== 'undefined') counter.textContent = count;
  }
  function like(button) {
    if (button.disabled) return;
    var id = button.getAttribute('data-post-id'), liked = button.getAttribute('aria-pressed') !== 'true';
    button.disabled = true;
    var body = new URLSearchParams({ action: 'rbarut33_like_post', nonce: (window.rbWpUi || {}).likeNonce || '', post_id: id, liked: liked ? '1' : '0' });
    fetch((window.rbWpUi || {}).ajaxUrl || '/wp-admin/admin-ajax.php', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' }, body: body.toString(), credentials: 'same-origin' })
      .then(function (r) { return r.json(); })
      .then(function (result) {
        if (!result.success || !result.data) throw new Error('like-failed');
        paint(button, result.data.liked === true, result.data.count);
      })
      .catch(function () { button.classList.add('rb-action-error'); setTimeout(function () { button.classList.remove('rb-action-error'); }, 1200); })
      .finally(function () { button.disabled = false; });
  }
  function init() {
    document.querySelectorAll('.rb-like').forEach(function (button) {
      paint(button, button.getAttribute('aria-pressed') === 'true');
    });
    document.addEventListener('click', function (event) {
      var likeButton = event.target.closest && event.target.closest('.rb-like');
      if (likeButton) { event.preventDefault(); like(likeButton); return; }
      var share = event.target.closest && event.target.closest('.rb-share-native');
      if (share) {
        if (navigator.share) navigator.share({ title: document.title, url: window.location.href }).catch(function () {});
        else if (navigator.clipboard) navigator.clipboard.writeText(window.location.href).then(function () { share.classList.add('is-copied'); setTimeout(function () { share.classList.remove('is-copied'); }, 1200); });
        return;
      }
      var follow = event.target.closest && event.target.closest('.rb-follow-action');
      if (follow) { var dock = document.getElementById('followFloatBtn'); if (dock) dock.click(); else follow.classList.add('is-copied'); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
}());

/* ===== Yazı sayfası: yorum paneli, kayan konu başlıkları, yükleme göstergesi ===== */
(function () {
  'use strict';

  /* ---- Yorum paneli (açılır / kapanır) ---- */
  var wrap, ov, drawer, trigger;
  function openDrawer(scrollTo) {
    if (!wrap) return;
    ov.classList.add('open'); wrap.classList.add('open'); wrap.setAttribute('aria-hidden', 'false');
    if (trigger) trigger.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(function () { drawer.classList.add('open'); });
    setTimeout(chipMarquee, 380);
    var body = document.getElementById('yorum-drawer-body');
    if (scrollTo) {
      setTimeout(function () {
        var el = document.querySelector(scrollTo);
        if (el && body) body.scrollTop = Math.max(0, el.offsetTop - 12);
      }, 340);
    } else if (body) body.scrollTop = 0;
  }
  function closeDrawer() {
    if (!wrap) return;
    ov.classList.remove('open'); drawer.classList.remove('open'); wrap.setAttribute('aria-hidden', 'true');
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
    setTimeout(function () { if (!drawer.classList.contains('open')) wrap.classList.remove('open'); }, 320);
  }
  function chipMarquee() {
    var box = wrap && wrap.querySelector('.rb-dtw'), dt = wrap && wrap.querySelector('.rb-dt');
    if (!box || !dt) return;
    dt.classList.remove('mq'); dt.style.removeProperty('--sh');
    var d = dt.offsetWidth - box.clientWidth;
    if (d > 2) { dt.style.setProperty('--sh', (-d) + 'px'); dt.style.setProperty('--d', Math.max(6, Math.round(d / 18)) + 's'); dt.classList.add('mq'); }
  }
  function copyText(text, btn) {
    function done() { btn.classList.add('copied'); var old = btn.innerHTML; btn.innerHTML = '<i class="fa-solid fa-check" aria-hidden="true"></i> Kopyalandı'; setTimeout(function () { btn.classList.remove('copied'); btn.innerHTML = old; }, 1400); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () {});
    else { var t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (e) {} t.remove(); }
  }
  function initDrawer() {
    wrap = document.getElementById('yorum-drawer-wrap');
    ov = document.getElementById('yorum-drawer-overlay');
    drawer = document.getElementById('yorum-drawer');
    if (!wrap || !ov || !drawer) return;
    /* panel, sayfanın en üst katmanında kalsın diye body'ye taşınır */
    document.body.appendChild(ov); document.body.appendChild(wrap);
    trigger = document.querySelector('.yorum-ac-hr .hr-link');
    if (trigger) {
      trigger.setAttribute('aria-expanded', 'false');
      document.querySelector('.yorum-ac-hr').addEventListener('click', function (e) {
        e.preventDefault();
        if (drawer.classList.contains('open')) closeDrawer(); else openDrawer();
      });
    }
    wrap.querySelector('.dh-close').addEventListener('click', closeDrawer);
    wrap.addEventListener('click', function (e) { if (e.target === wrap) closeDrawer(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && drawer.classList.contains('open')) closeDrawer(); });
    var bd = document.getElementById('yorum-drawer-body');
    if (bd) { bd.addEventListener('wheel', function (e) { e.stopPropagation(); }, { passive: true }); bd.addEventListener('touchmove', function (e) { e.stopPropagation(); }, { passive: true }); }
    /* yorum gönderildikten sonra (#comment-123) ya da #yorumlar bağlantısıyla gelinirse panel kendiliğinden açılır */
    function fromHash() {
      var h = location.hash;
      if (!h) return;
      if (/^#comment-\d+$/.test(h)) openDrawer(h);
      else if (/^#(yorumlar|rb-comments|comments|respond)$/.test(h)) openDrawer();
    }
    fromHash();
    window.addEventListener('hashchange', fromHash);
    window.addEventListener('resize', chipMarquee);
  }

  /* ---- Alt gezinme: uzun konu başlıkları tek satırda sola gider, bitince tekrar sağa döner ---- */
  function titleMarquee() {
    document.querySelectorAll('h3.nav-title').forEach(function (h) {
      var s = h.querySelector('span'); if (!s) return;
      s.classList.remove('mq'); s.style.removeProperty('--sh');
      var d = s.offsetWidth - h.clientWidth;
      if (d > 2) { s.style.setProperty('--sh', (-d) + 'px'); s.style.setProperty('--d', Math.max(6, Math.round(d / 18)) + 's'); s.classList.add('mq'); }
    });
  }

  /* ---- Yükleme göstergesi: WordPress bağlantıları tam adres olduğundan, aynı siteye giderken de gösterilir ---- */
  function initLoader() {
    var gl = document.getElementById('global-loader'); if (!gl) return;
    function show() {
      var l = gl.querySelector('.ring-left'), r = gl.querySelector('.ring-right');
      try {
        [l, r].forEach(function (p) { if (!p) return; var len = p.getTotalLength() || 220; p.style.transition = 'none'; p.style.strokeDasharray = len; p.style.strokeDashoffset = len; });
      } catch (e) {}
      gl.style.display = 'flex'; gl.classList.remove('hidden');
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        [l, r].forEach(function (p) { if (!p) return; p.style.transition = 'stroke-dashoffset 3s linear'; p.style.strokeDashoffset = '0'; });
      }); });
    }
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
      if (a.target && a.target !== '_self') return;
      var raw = a.getAttribute('href') || '';
      if (!raw || raw.charAt(0) === '#' || /^(javascript|mailto|tel):/i.test(raw) || a.hasAttribute('download')) return;
      if (a.origin !== location.origin) return;
      if (a.pathname === location.pathname && a.search === location.search) return; /* aynı sayfada bağlantı */
      if (a.closest('#yorum-drawer-wrap')) return;
      show();
    });
    window.addEventListener('pageshow', function (e) { if (e.persisted) { gl.classList.add('hidden'); gl.style.display = 'none'; } });
  }

  function init() {
    initDrawer(); titleMarquee(); initLoader();
    window.addEventListener('load', function () { titleMarquee(); setTimeout(titleMarquee, 600); });
    window.addEventListener('resize', titleMarquee);
    try { if (document.fonts && document.fonts.ready) document.fonts.ready.then(titleMarquee); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
}());

/* ===== Takip et: e-posta aboneliği + tarayıcı bildirimi, sağ kenar düğmelerinin gizle/göster şeridi ===== */
(function () {
  'use strict';
  var CFG = window.rbWpUi || window.rbarut33Ui || {};
  var root = document.documentElement;
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }

  /* çeviri ve bildirim düğmelerindeki gizle/göster şeridi */
  function strips() {
    [['translateFloatBtn', 'rb-hide-t', 'rbHideT'], ['notifToastBtn', 'rb-hide-n', 'rbHideN']].forEach(function (a) {
      var b = document.getElementById(a[0]); if (!b) return;
      var x = b.querySelector('.rb-x'); if (!x) return;
      root.classList.toggle(a[1], ls(a[2]) === '1');
      x.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); var h = !root.classList.contains(a[1]); root.classList.toggle(a[1], h); ls(a[2], h ? '1' : '0'); });
    });
  }

  /* tarayıcı bildirimi: site açıkken (ya da sekme arka plandayken) yeni yazıyı kontrol eder */
  var NK = 'rbPushOn', LK = 'rbLastPost';
  function pushSupported() { return 'Notification' in window; }
  function pushOn() { return pushSupported() && Notification.permission === 'granted' && ls(NK) === '1'; }
  function paintPush() {
    var t = document.getElementById('np-push-t'), l = document.getElementById('np-push');
    if (t) t.textContent = pushOn() ? 'Tarayıcı bildirimi açık (kapat)' : 'Tarayıcı bildirimini aç';
    if (l) l.classList.toggle('verified', pushOn());
    paintBell();
  }
  function paintBell() {
    var ok = pushOn() || ls('rbSubOk') === '1', b = document.querySelector('#notifToastBtn .rb-bell-ok');
    if (b) b.hidden = !ok;
  }
  function check(first) {
    if (!pushOn() || !CFG.restUrl) return;
    fetch(CFG.restUrl + (CFG.restUrl.indexOf('?') > -1 ? '&' : '?') + 'per_page=1&_fields=id,link,title', { cache: 'no-store' })
      .then(function (r) { return r.json(); }).then(function (a) {
        var p = a && a[0]; if (!p) return;
        var last = parseInt(ls(LK) || '0', 10);
        if (!last || first === 'init') { if (!last) ls(LK, String(p.id)); }
        if (last && p.id > last) {
          ls(LK, String(p.id));
          var baslik = 'Yeni yazı yayınlandı', govde = (p.title && p.title.rendered || '').replace(/<[^>]+>/g, '');
          var opt = { body: govde, icon: CFG.siteIcon || undefined, tag: 'rb-new-' + p.id, data: { url: p.link } };
          /* Android Chrome'da sayfadan new Notification çalışmaz; servis çalışanı üzerinden gösterilir */
          if (navigator.serviceWorker && navigator.serviceWorker.ready) {
            navigator.serviceWorker.ready.then(function (reg) { return reg.showNotification(baslik, opt); }).catch(function () {});
          } else {
            try { var n = new Notification(baslik, opt); n.onclick = function () { window.open(p.link, '_blank'); n.close(); }; } catch (e) {}
          }
        }
      }).catch(function () {});
  }
  function togglePush() {
    if (!pushSupported()) { alert('Bu tarayıcı bildirimleri desteklemiyor.'); return; }
    if (pushOn()) { ls(NK, '0'); paintPush(); return; }
    Notification.requestPermission().then(function (p) { if (p === 'granted') { ls(NK, '1'); check('init'); } paintPush(); });
  }

  /* e-posta takibi */
  function subForm() {
    var f = document.createElement('div'); f.className = 'ff-sub';
    f.innerHTML = '<b>Yazıları takip et</b><span>Yeni bir konu yayınlanınca e-postana haber verelim.</span>' +
      '<form class="ff-sub-f" novalidate><input type="email" name="email" placeholder="E-posta adresin" autocomplete="email" required aria-label="E-posta adresi">' +
      '<input type="text" name="website" tabindex="-1" autocomplete="off" class="ff-hp" aria-hidden="true"><button type="submit">Takip et</button></form>' +
      '<p class="ff-sub-m" role="status"></p>' +
      '<button type="button" class="ff-push">Tarayıcı bildirimi ile de haber ver</button>';
    var form = f.querySelector('form'), msg = f.querySelector('.ff-sub-m');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var em = form.email.value.trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { msg.textContent = 'Geçerli bir e-posta adresi yaz.'; msg.className = 'ff-sub-m err'; return; }
      var btn = form.querySelector('button'); btn.disabled = true; msg.className = 'ff-sub-m'; msg.textContent = 'Gönderiliyor…';
      var fd = new FormData(form); fd.append('action', 'rbarut33_subscribe');
      fetch(CFG.ajaxUrl || '/wp-admin/admin-ajax.php', { method: 'POST', body: fd, credentials: 'same-origin' })
        .then(function (r) { return r.json(); })
        .then(function (j) { var m = j && j.data && j.data.message; msg.textContent = m || (j.success ? 'Tamam.' : 'Bir sorun oluştu.'); msg.className = 'ff-sub-m ' + (j.success ? 'ok' : 'err'); if (j.success) { if (j.data && j.data.done) ls('rbSubOk', '1'); form.reset(); } })
        .catch(function () { msg.textContent = 'Bağlantı hatası. Tekrar dene.'; msg.className = 'ff-sub-m err'; })
        .then(function () { btn.disabled = false; });
    });
    f.querySelector('.ff-push').addEventListener('click', togglePush);
    return f;
  }
  function injectFollow() {
    var tries = 0, t = setInterval(function () {
      var body = document.querySelector('#followFloatPanel .ff-body');
      if (body || ++tries > 60) { clearInterval(t); if (body && !body.querySelector('.ff-sub')) body.insertBefore(subForm(), body.firstChild); }
    }, 150);
  }

  function init() {
    strips(); injectFollow(); paintPush();
    var np = document.getElementById('np-push'); if (np) np.addEventListener('click', function (e) { e.preventDefault(); togglePush(); });
    var nm = document.getElementById('np-mail');
    if (nm) nm.addEventListener('click', function (e) {
      e.preventDefault();
      var p = document.getElementById('notifPanel'); if (p) p.classList.remove('open');
      var fb = document.getElementById('followFloatBtn'); if (fb) fb.click();
      setTimeout(function () { var i = document.querySelector('#followFloatPanel input[name=email]'); if (i) i.focus(); }, 350);
    });
    check('init'); setInterval(check, 60 * 1000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
}());


/* ===== Üye girişi düğmesi: konuşma balonu, sekmeler, gizle/göster şeridi ===== */
(function () {
  'use strict';
  var btn = document.getElementById('memberDockBtn'), panel = document.getElementById('memberPanel');
  if (!btn || !panel) return;
  var root = document.documentElement;
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
  function setTop() {
    var r = btn.getBoundingClientRect(), h = panel.offsetHeight || 260, vh = window.innerHeight;
    var top = Math.max(8, Math.min(r.top, vh - h - 8));
    panel.style.setProperty('--rb-panel-top', Math.round(top) + 'px');
    panel.style.setProperty('--rb-arrow-top', Math.max(8, Math.min(Math.round(r.top - top + r.height / 2 - 12), Math.max(8, h - 32))) + 'px');
  }
  function open() { setTop(); panel.classList.add('open'); }
  function close() { panel.classList.remove('open'); }
  var x = btn.querySelector('.rb-x');
  root.classList.toggle('rb-hide-m', ls('rbHideM') === '1');
  if (x) x.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); var h = !root.classList.contains('rb-hide-m'); root.classList.toggle('rb-hide-m', h); ls('rbHideM', h ? '1' : '0'); close(); });
  btn.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.rb-x')) return; panel.classList.contains('open') ? close() : open(); });
  btn.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); btn.click(); } });
  var c = document.getElementById('memberPanelClose'); if (c) c.addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  document.addEventListener('click', function (e) { if (panel.classList.contains('open') && !panel.contains(e.target) && !btn.contains(e.target)) close(); });
  window.addEventListener('resize', function () { if (panel.classList.contains('open')) setTop(); });
  /* giriş / kayıt sekmeleri */
  var tabs = panel.querySelectorAll('.mp-tabs button');
  Array.prototype.forEach.call(tabs, function (t) {
    t.addEventListener('click', function () {
      Array.prototype.forEach.call(tabs, function (o) { o.classList.toggle('on', o === t); });
      Array.prototype.forEach.call(panel.querySelectorAll('.mp-form'), function (f) { f.hidden = f.getAttribute('data-mp-f') !== t.getAttribute('data-mp'); });
      setTop();
    });
  });
  /* giriş sonrası aynı sayfaya dön */
  Array.prototype.forEach.call(panel.querySelectorAll('input[name=redirect_to]'), function (i) { i.value = location.href; });
}());

/* ===== Üye balonu: bölümler (profil, yazı gönder), AJAX kaydetme, kalıcı bildirimler ===== */
(function () {
  'use strict';
  var CFG = window.rbWpUi || {};
  var panel = document.getElementById('memberPanel'), dock = document.getElementById('memberDockBtn');
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  /* --- bölümler --- */
  if (panel) {
    var views = $all('.mp-view', panel);
    function show(v) {
      views.forEach(function (el) { el.hidden = el.getAttribute('data-v') !== v; });
      var inb = document.getElementById('mp-inbox'); if (inb) inb.style.display = v === 'menu' ? '' : 'none';
      if (dock && panel.classList.contains('open')) { var r = dock.getBoundingClientRect(), h = panel.offsetHeight, vh = window.innerHeight; var top = Math.max(8, Math.min(r.top, vh - h - 8)); panel.style.setProperty('--rb-panel-top', Math.round(top) + 'px'); panel.style.setProperty('--rb-arrow-top', Math.max(8, Math.min(Math.round(r.top - top + r.height / 2 - 12), Math.max(8, h - 32))) + 'px'); }
    }
    panel.addEventListener('click', function (e) {
      var g = e.target.closest && e.target.closest('[data-go]');
      if (g) { e.preventDefault(); show(g.getAttribute('data-go')); }
    });
    /* telefon fotoğrafları büyük olur: yüklemeden önce tarayıcıda küçültülür (en fazla 600 px, JPEG) */
    function kucult(file) {
      return new Promise(function (res) {
        if (!file || !/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 150 * 1024) return res(file);
        var img = new Image(), u = URL.createObjectURL(file);
        img.onload = function () {
          try {
            var m = 600, w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, m / Math.max(w, h));
            var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            c.toBlob(function (bl) { URL.revokeObjectURL(u); res(bl || file); }, 'image/jpeg', 0.86);
          } catch (e) { res(file); }
        };
        img.onerror = function () { URL.revokeObjectURL(u); res(file); };
        img.src = u;
      });
    }
    function send(form, action, okFn) {
      var msg = form.querySelector('.mp-msg'), btn = form.querySelector('.mp-btn');
      var fd = new FormData(form); fd.append('action', action); fd.append('n', CFG.memberNonce || '');
      if (btn) btn.disabled = true; if (msg) { msg.className = 'mp-msg'; msg.textContent = 'Gönderiliyor…'; }
      var ph = fd.get('photo');
      var hazir = (ph && ph.name) ? kucult(ph).then(function (bl) { if (bl && bl !== ph) fd.set('photo', bl, 'profil.jpg'); }) : Promise.resolve();
      function hata(t) { if (btn) btn.disabled = false; if (msg) { msg.className = 'mp-msg err'; msg.textContent = t; } }
      hazir.then(function () { return fetch(CFG.ajaxUrl, { method: 'POST', body: fd, credentials: 'same-origin' }); })
        .then(function (r) { return r.text().then(function (t) { return { st: r.status, t: t }; }); })
        .then(function (o) {
          var j = null; try { j = JSON.parse(o.t); } catch (e) {}
          if (!j) {
            if (o.t.trim() === '-1' || o.st === 403) return hata('Oturum süresi dolmuş olabilir. Sayfayı yenileyip tekrar dene. (' + o.st + ')');
            return hata('Sunucu beklenmeyen yanıt verdi (HTTP ' + o.st + '). Güvenlik eklentisi veya dosya boyutu sınırı engelliyor olabilir.');
          }
          if (btn) btn.disabled = false;
          var m = (j.data && j.data.m) || (j.success ? 'Tamam.' : 'Bir sorun oluştu.');
          if (msg) { msg.className = 'mp-msg ' + (j.success ? 'ok' : 'err'); msg.textContent = m; }
          if (j.success && okFn) okFn(j.data);
        })
        .catch(function () { hata('Sunucuya ulaşılamadı. İnternetini kontrol edip tekrar dene.'); });
    }
    var pf = document.getElementById('mp-pf'), sb = document.getElementById('mp-sb');
    if (pf) pf.addEventListener('submit', function (e) { e.preventDefault(); send(pf, 'rbarut33_profile', function () { setTimeout(function () { location.reload(); }, 900); }); });
    var psil = document.getElementById('mp-pf-sil');
    if (pf && psil) psil.addEventListener('click', function (e) {
      e.preventDefault();
      if (!confirm('Profil fotoğrafın silinecek. Emin misin?')) return;
      var f = pf.querySelector('input[name="photo"]'), u = pf.querySelector('input[name="photo_url"]'), r = pf.querySelector('input[name="remove_photo"]');
      if (f) f.value = ''; if (u) u.value = ''; if (r) r.value = '1';
      send(pf, 'rbarut33_profile', function () { setTimeout(function () { location.reload(); }, 900); });
    });
    if (sb) sb.addEventListener('submit', function (e) { e.preventDefault(); send(sb, 'rbarut33_submit', function (d) { sb.reset(); if (d && d.url) setTimeout(function () { location.href = d.url; }, 900); }); });
    var lg = document.querySelector('form[data-mp-f="in"]');
    if (lg) lg.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = lg.querySelector('.mp-msg'), btn = lg.querySelector('.mp-btn');
      var fd = new FormData(lg); fd.append('action', 'rbarut33_login');
      if (btn) btn.disabled = true; if (msg) { msg.className = 'mp-msg'; msg.textContent = 'Giriş yapılıyor…'; }
      fetch(CFG.ajaxUrl || '/wp-admin/admin-ajax.php', { method: 'POST', body: fd, credentials: 'same-origin' })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (j && j.success) { if (msg) { msg.className = 'mp-msg ok'; msg.textContent = j.data.m; } location.href = j.data.to; return; }
          if (btn) btn.disabled = false;
          if (msg) { msg.className = 'mp-msg err'; msg.textContent = (j && j.data && j.data.m) || 'Giriş yapılamadı. Tekrar dene.'; }
        })
        .catch(function () { if (btn) btn.disabled = false; if (msg) { msg.className = 'mp-msg err'; msg.textContent = 'Sunucuya ulaşılamadı. Sayfayı yenileyip tekrar dene.'; } });
    });

    /* v1.192: kayıt formu panelin içinde çalışır, sonucu panelde gösterir (ana sayfaya atmaz) */
    var rg = document.querySelector('form[data-mp-f="up"]');
    if (rg) rg.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = rg.querySelector('.mp-msg'), btn = rg.querySelector('.mp-btn');
      var fd = new FormData(rg); fd.append('action', 'rbarut33_register');
      if (btn) btn.disabled = true; if (msg) { msg.className = 'mp-msg'; msg.textContent = 'Kayıt yapılıyor…'; }
      fetch(CFG.ajaxUrl || '/wp-admin/admin-ajax.php', { method: 'POST', body: fd, credentials: 'same-origin' })
        .then(function (r) { return r.text(); })
        .then(function (t) {
          var j = null; try { j = JSON.parse(t); } catch (x) {}
          if (btn) btn.disabled = false;
          if (!j) { if (msg) { msg.className = 'mp-msg err'; msg.textContent = 'Sunucu beklenmeyen yanıt verdi. Sayfayı yenileyip tekrar dene.'; } return; }
          if (msg) { msg.className = 'mp-msg ' + (j.success ? 'ok' : 'err'); msg.textContent = (j.data && j.data.m) || (j.success ? 'Tamam.' : 'Kayıt yapılamadı.'); }
          if (j.success) { var inp = rg.querySelectorAll('input[type=text],input[type=email]'); Array.prototype.forEach.call(inp, function (i) { i.value = ''; }); }
          if (typeof setTop === 'function') { try { setTop(); } catch (x) {} }
        })
        .catch(function () { if (btn) btn.disabled = false; if (msg) { msg.className = 'mp-msg err'; msg.textContent = 'Sunucuya ulaşılamadı. İnternetini kontrol edip tekrar dene.'; } });
    });
  }

  /* --- kalıcı kişisel bildirimler (sunucuda saklanır; okununca işaretlenir) --- */
  var notes = window.rbNotes || [];
  var logged = document.body.classList.contains('logged-in');
  var list = document.getElementById('np-list');
  function unread() { return notes.filter(function (n) { return !n.r; }).length; }
  function paint() {
    var c = unread(), t = c ? String(c) : '';
    $all('.mp-cnt').forEach(function (el) { el.textContent = t; });
    var dn = document.querySelector('#memberDockBtn .mp-n'); if (dn) dn.textContent = t;
    var bell = document.getElementById('notifToastBtn');
    if (bell) {
      var bb = bell.querySelector('.rb-bell-n');
      if (!bb) { bb = document.createElement('span'); bb.className = 'rb-bell-n'; bb.setAttribute('aria-hidden', 'true'); bell.appendChild(bb); }
      bb.textContent = t; bb.style.display = c ? '' : 'none';
    }
  }
  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; }
  function render() {
    if (!list) return;
    if (!logged) { list.innerHTML = ''; return; }
    if (!notes.length) { list.innerHTML = '<div class="np-empty">Henüz bildirimin yok.</div>'; return; }
    list.innerHTML = notes.map(function (n) {
      var d = new Date(n.ts * 1000), ds = d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }) + ' ' + d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
      var inner = '<i class="fa-solid ' + esc(n.ic) + '"></i> ' + esc(n.lb) + (n.ti ? '<small class="np-t">' + esc(n.ti) + '</small>' : '') + (n.tx ? '<span class="np-tx">' + esc(n.tx) + '</span>' : '') + '<small>' + esc(ds) + '</small>';
      if (n.cid && CFG.mod) {
        var bt = function (a, t) { return '<button type="button" class="rb-mod" data-a="' + a + '" data-cid="' + n.cid + '">' + t + '</button>'; };
        var cs = n.cs || 'hold', ans = '<a class="np-ans" href="' + esc(n.url) + '">Yanıtla</a>';
        var acts = cs === 'hold' ? bt('approve', 'Onayla') + bt('spam', 'Spam') + bt('trash', 'Sil') + ans
          : cs === 'approved' ? '<span class="np-st ok"><i class="fa-solid fa-check"></i> Onaylandı</span>' + ans
          : cs === 'spam' ? '<span class="np-st"><i class="fa-solid fa-ban"></i> Spam’e taşındı</span>'
          : cs === 'trash' ? '<span class="np-st"><i class="fa-solid fa-trash"></i> Çöpe taşındı</span>'
          : '<span class="np-st"><i class="fa-solid fa-circle-xmark"></i> Yorum artık yok</span>';
        return '<div class="np-w"><a href="' + esc(n.url) + '" class="' + (n.r ? '' : 'new') + '">' + inner + '</a><span class="np-acts">' + acts + '</span></div>';
      }
      return n.url ? '<a href="' + esc(n.url) + '" class="' + (n.r ? '' : 'new') + '">' + inner + '</a>' : '<div class="np-it ' + (n.r ? '' : 'new') + '">' + inner + '</div>';
    }).join('') + '<button type="button" class="np-clear">Bildirimleri temizle</button>';
    var cl = list.querySelector('.np-clear');
    if (cl) cl.addEventListener('click', function () { if (!confirm('Tüm bildirimler silinsin mi?')) return; post({ clear: 1 }); notes = []; render(); paint(); });
  }
  function post(extra) {
    if (!logged) return;
    var fd = new FormData(); fd.append('action', 'rbarut33_notes'); fd.append('n', CFG.memberNonce || '');
    for (var k in extra) fd.append(k, extra[k]);
    try { fetch(CFG.ajaxUrl, { method: 'POST', body: fd, credentials: 'same-origin' }); } catch (e) {}
  }
  function markSeen() { if (!unread()) return; post({}); setTimeout(function () { notes.forEach(function (n) { n.r = 1; }); paint(); }, 2500); }
  function openList() { if (!list) return; render(); list.hidden = false; markSeen(); }
  var npIn = document.getElementById('np-inbox');
  if (npIn) npIn.addEventListener('click', function (e) { e.preventDefault(); if (list.hidden) openList(); else list.hidden = true; });
  var mpIn = document.getElementById('mp-inbox');
  if (mpIn) mpIn.addEventListener('click', function (e) {
    e.preventDefault(); e.stopPropagation();
    if (panel) panel.classList.remove('open');
    var np = document.getElementById('notifPanel'), tb = document.getElementById('notifToastBtn');
    setTimeout(function () { if (np && !np.classList.contains('open') && tb) tb.click(); setTimeout(openList, 60); }, 40);
  });
  paint();
  document.addEventListener('rb-note-cs', function (e) { var d = e.detail || {}; notes.forEach(function (n) { if (String(n.cid) === String(d.cid)) n.cs = d.cs; }); if (list && !list.hidden) render(); });
  document.addEventListener('rb-notes', function (e) { notes = (e.detail || []); paint(); if (list && !list.hidden) render(); });

  /* --- yeni bildirim: sayı güncellenir, kısa zil sesi çalar (site açıkken) --- */
  if (logged && CFG.ajaxUrl) {
    var lastC = null, actx = null;
    var zil = function () {
      try {
        actx = actx || new (window.AudioContext || window.webkitAudioContext)();
        var t0 = actx.currentTime;
        [[1318.5, 0], [987.8, 0.14]].forEach(function (p) {
          var o = actx.createOscillator(), g = actx.createGain();
          o.type = 'sine'; o.frequency.value = p[0];
          g.gain.setValueAtTime(0.0001, t0 + p[1]);
          g.gain.exponentialRampToValueAtTime(0.22, t0 + p[1] + 0.012);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + p[1] + 1.1);
          o.connect(g); g.connect(actx.destination); o.start(t0 + p[1]); o.stop(t0 + p[1] + 1.2);
        });
      } catch (e) {}
    };
    var sesAcik = function () { try { return localStorage.getItem('rbSesKapali') !== '1'; } catch (e) { return true; } };
    var sesCb = document.getElementById('np-ses-cb');
    if (sesCb) {
      sesCb.checked = sesAcik();
      sesCb.addEventListener('change', function () { try { localStorage.setItem('rbSesKapali', sesCb.checked ? '0' : '1'); } catch (e) {} });
    }
    var kontrol = function () {
      var fd = new FormData(); fd.append('action', 'rbarut33_notes_poll'); fd.append('n', CFG.memberNonce || '');
      fetch(CFG.ajaxUrl, { method: 'POST', body: fd, credentials: 'same-origin' })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j || !j.success || !Array.isArray(j.data)) return;
          var c = j.data.filter(function (n) { return !n.r; }).length;
          if (lastC !== null && c > lastC && sesAcik()) zil();
          lastC = c;
          document.dispatchEvent(new CustomEvent('rb-notes', { detail: j.data }));
        })
        .catch(function () {});
    };
    setTimeout(kontrol, 3000);
    setInterval(kontrol, 60000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) kontrol(); });
  }

  /* --- fotoğraf seçilirken boyut / tür denetimi --- */
  var fi = document.querySelector('#mp-pf input[type=file]');
  if (fi) fi.addEventListener('change', function () {
    var f = fi.files && fi.files[0], m = document.querySelector('#mp-pf .mp-msg');
    if (!f) return;
    var bad = '';
    if (!/^image\/(jpeg|png|webp|gif)$/.test(f.type)) bad = 'Yalnızca JPG, PNG, WEBP veya GIF seçebilirsin.';
    else if (f.size > 5 * 1024 * 1024) bad = 'Dosya çok büyük (' + (f.size / 1048576).toFixed(1).replace('.', ',') + ' MB). En fazla 5 MB olabilir.';
    if (bad) { fi.value = ''; if (m) { m.className = 'mp-msg err'; m.textContent = bad; } }
    else if (m) { m.className = 'mp-msg'; m.textContent = ''; }
  });

  /* --- Hakkımda kodları rehberi: çalışan kodlar, tablolardan otomatik üretilir --- */
  var cb = document.getElementById('mp-codes-body'), built = false;
  function ol(t) { var o = []; for (var k in t) o.push([k, t[k]]); return o; }
  function chips(t, max) {
    var seenN = {}, h = '';
    ol(t).forEach(function (e) { var n = e[1][0]; if (seenN[n]) return; seenN[n] = 1; });
    var keys = []; ol(t).forEach(function (e) { var n = e[1][0]; if (seenN[n] === 1) { seenN[n] = 2; keys.push(e[0]); } });
    keys.slice(0, max || 999).forEach(function (k) { h += '<code>' + esc(k) + '</code>'; });
    return h + (max && keys.length > max ? ' <em>…ve ' + (keys.length - max) + ' tane daha</em>' : '');
  }
  function buildCodes() {
    if (built || !cb) return;
    var K = window.rbKodlar;
    if (!K) { cb.innerHTML = '<p class="mp-note">Kod listesi bu sayfada yüklenemedi. Sayfayı yenileyip tekrar dene.</p>'; return; }
    built = true;
    var soc = ol(K.SOS).filter(function (e) { return ['li', 'tr', 'pi', 'tw'].indexOf(e[0]) < 0; });
    var h = '<h4 class="cd-h">Hakkımda kodları nasıl çalışır?</h4>' +
      '<p class="mp-note">Profilindeki <b>Hakkımda</b> alanına <code>kod#değer</code> yazarsın; yazar kutusunda simgeye, etikete veya bağlantıya dönüşür. Kodlar boşlukla, virgülle ya da alt alta ayrılabilir. Kodların dışında yazdığın normal yazı "hakkında" metni olarak görünür. Listede olmayan bir kod ya da yazım, normal yazı gibi "hakkında" metninde kalır.</p>' +
      '<p class="mp-note"><b>Örnek:</b><br><code>cn#erkek br#ikizler tk#bjk ms#gamer hb#oyun il#teknoloji<br>ul#tr ky#2026 fb#RBarut33 yt#RBarut33 dn#paypal.me/kullanici</code></p>';
    function bolum(baslik, kod, aciklama, ornek, icerik) {
      h += '<div class="cd-b"><div class="cd-t"><code>' + kod + '</code> ' + baslik + '</div><div class="cd-a">' + aciklama + '</div>' + (ornek ? '<div class="cd-e">Örnek: <code>' + ornek + '</code></div>' : '') + (icerik ? '<div class="cd-l">' + icerik + '</div>' : '') + '</div>';
    }
    bolum('Cinsiyet', 'cn#', 'Cinsiyet simgesi gösterir. Listede olmayan bir değer yazarsan hiçbir simge çıkmaz.', 'cn#erkek', '<code>erkek</code><code>e</code><code>bay</code><code>kadin</code><code>kiz</code><code>k</code><code>bayan</code><code>diger</code><code>belirtilmemis</code>');
    bolum('Burç', 'br#', 'Burç simgesi ve adı.', 'br#ikizler', chips(K.ZOD));
    bolum('Tuttuğu takım', 'tk#', 'Takım rozeti. Kısaltmalar da çalışır (bjk, gs, fb gibi); küçük yazım hataları düzeltilir.', 'tk#bjk', chips(K.TAK, 40) + ' <code>bjk</code><code>gs</code><code>fb</code>');
    bolum('Meslek', 'ms#', 'Meslek rozeti. Listede olmayan bir meslek yazarsan yazdığın ad genel bir etiket olur.', 'ms#gamer', chips(K.ROZ, 60));
    bolum('Hobi', 'hb#', 'Hobi etiketi. Bilinen bir konuysa simgesi de gelir.', 'hb#oyun', chips(K.KONU, 60));
    bolum('İlgi alanı', 'il#', 'İlgi alanı etiketi. Hobi ile aynı konu listesini kullanır.', 'il#teknoloji', '');
    bolum('Siyasi görüş', 'sp#', 'Parti veya görüş etiketi.', 'sp#bagimsiz', chips(K.PARTI));
    bolum('Ülke', 'ul#', 'İki harfli ülke kodunun bayrağını gösterir.', 'ul#tr', '');
    bolum('Katılım yılı', 'ky#', 'Yıl ya da tarih yazılır.', 'ky#2026 veya ky#05.03.2026', '');
    bolum('Bağış bağlantısı', 'dn#', 'Bağış düğmesi ekler. <code>bagis#</code> ve <code>donate#</code> da aynı işi görür.', 'dn#paypal.me/kullanici', '');
    var sh = '';
    soc.forEach(function (e) { sh += '<div class="cd-r"><code>' + esc(e[0]) + '#</code><span>' + esc(e[1][0]) + '</span></div>'; });
    h += '<div class="cd-b"><div class="cd-t">Sosyal medya ve iletişim</div><div class="cd-a">Kullanıcı adını yaz, bağlantıyı biz oluştururuz. Tam adres (https://…) yazarsan o kullanılır. <br>Örnek: <code>fb#RBarut33</code> <code>ig#kullanici</code> <code>em#ornek@mail.com</code> <code>web#site.com</code></div><div class="cd-l cd-soc">' + sh + '</div></div>';
    cb.innerHTML = h;
  }
  if (panel) panel.addEventListener('click', function (e) { var g = e.target.closest && e.target.closest('[data-go="codes"]'); if (g) buildCodes(); });
}());

/* yan dock'lar başlık+menünün altında başlar; yalnızca aşağı kaydırınca yukarı çıkar */
(function () {
  var raf = 0, last = -1;
  function upd() {
    raf = 0;
    var hs = document.querySelectorAll('.header-container, .header-buttons, .header-buttons > *, #logo-container');
    if (!hs.length) return;
    var b = 0;
    for (var i = 0; i < hs.length; i++) { var bb = hs[i].getBoundingClientRect().bottom; if (bb > b) b = bb; }
    var top = Math.max(70, Math.round(b + 8));
    if (top === last) return; last = top;
    document.documentElement.style.setProperty('--rb-dock-top', top + 'px');
    try { window.dispatchEvent(new Event('rbdockmove')); } catch (e) {}
  }
  function q() { if (!raf) raf = requestAnimationFrame(upd); }
  window.addEventListener('scroll', q, true); window.addEventListener('resize', q); window.addEventListener('load', q);
  if (document.readyState !== 'loading') q(); else document.addEventListener('DOMContentLoaded', q);
  setTimeout(q, 600);
})();

/* özel gün: ?rbtest=yd|ny|off ile test; yeni yıl 31 Aralık–2 Ocak, yaş günü 9 Ocak (site 2018) otomatik */
(function () {
  var mode = '', d = new Date(), BY = 2018, isBd = d.getMonth() === 0 && d.getDate() === 9;
  var AGE = d.getFullYear() - BY - (d.getMonth() === 0 && d.getDate() < 9 ? 1 : 0);
  try { var m = /[?&]rbtest=(yd|ny|off)/.exec(location.search); if (m) { if (m[1] === 'off') sessionStorage.removeItem('rbSg'); else sessionStorage.setItem('rbSg', m[1]); } mode = sessionStorage.getItem('rbSg') || ''; } catch (e) {}
  if (!mode && ((d.getMonth() === 11 && d.getDate() === 31) || (d.getMonth() === 0 && d.getDate() <= 2))) mode = 'ny';
  if (!mode && isBd) mode = 'yd';
  if (!mode) return;
  var CAKE = '<svg class="rb-cake" viewBox="0 0 40 44" aria-hidden="true"><g fill="#fff3b0" stroke="#800020" stroke-width="1.5"><rect x="12" y="8" width="4" height="11" rx="1"/><rect x="24" y="8" width="4" height="11" rx="1"/></g><path d="M14 2c2 2 2 4 0 5-2-1-2-3 0-5zM26 2c2 2 2 4 0 5-2-1-2-3 0-5z" fill="#ff9a1f" stroke="#c2410c" stroke-width="1"/><rect x="5" y="19" width="30" height="9" rx="3" fill="#f6c4d4" stroke="#800020" stroke-width="1.5"/><rect x="3" y="28" width="34" height="13" rx="3" fill="#e8b93f" stroke="#800020" stroke-width="1.5"/><path d="M5 19c3 4 6 4 8 0 2 4 5 4 7 0 2 4 5 4 7 0 2 4 5 4 6 0" fill="none" stroke="#fff" stroke-width="2"/></svg>';
  function go() {
    var lg = document.getElementById('logo-container'); if (!lg || document.getElementById('rb-sg')) return;
    var yr = d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear();
    var el = document.createElement('div'); el.id = 'rb-sg'; el.className = mode;
    el.innerHTML = mode === 'yd' ? '<small>yaşında</small><span class="rb-sg-r">'+CAKE+'<b>' + AGE + '</b></span>' : '<small>Mutlu yıllar</small><b>' + yr + '</b>';
    lg.insertBefore(el, lg.firstChild);
    document.documentElement.classList.add('rb-sg-' + mode);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

/* yanıtla / başvuru / okunan yazı sayacı */
(function () {
  var cfg = window.rbWpUi || {};
  var logged = function () { return document.body.classList.contains('logged-in'); };
  function findForm() {
    var fs = document.querySelectorAll('#yorum-drawer form, #yorum-drawer-yazma form, #respond form');
    for (var i = 0; i < fs.length; i++) { if (fs[i].querySelector('textarea[name=comment]')) return fs[i]; }
    return null;
  }
  function closeInline() { document.querySelectorAll('.rb-inreply').forEach(function (x) { x.remove(); }); }
  function reloadList(pid, holder) {
    return fetch((cfg.ajaxUrl || '/wp-admin/admin-ajax.php') + '?action=rbarut33_cm&id=' + encodeURIComponent(pid), { credentials: 'same-origin' })
      .then(function (r) { return r.json(); }).then(function (j) {
        if (j && j.success && holder) { holder.innerHTML = j.data.list; window.dispatchEvent(new CustomEvent('rbcmreload', { detail: j.data })); }
      });
  }
  /* ---------- cevap balonu: sol alttaki "Cevap" düğmesi, altında konuşma balonu açar ---------- */
  function balClose() {
    document.querySelectorAll('.rb-bal:not([hidden])').forEach(function (b) {
      b.hidden = true; var c = b.parentNode && b.parentNode.querySelector('.rb-cv[aria-expanded="true"]'); if (c) c.setAttribute('aria-expanded', 'false');
    });
  }
  function balPlace(bal, btn) {
    var li = bal.parentNode, lr = li.getBoundingClientRect(), br = btn.getBoundingClientRect();
    var ac = li.querySelector(':scope > .comment-block .comment-actions'), bb = ac ? ac.getBoundingClientRect().bottom : br.bottom;
    bal.style.top = Math.round(bb - lr.top + 11) + 'px';
    var p = bal.querySelector('.rb-bal-ptr'), x = br.left + br.width / 2 - lr.left - 10;
    if (p) p.style.left = Math.max(10, Math.min(x, lr.width - 32)) + 'px';
  }
  function balTarget(bal, id, name) {
    var f = bal.querySelector('form.rb-inreply'); if (!f) return;
    f.querySelector('input[name=comment_parent]').value = id;
    var chip = f.querySelector('.rb-chip'), top = bal.getAttribute('data-for');
    if (String(id) === String(top) || !name) { chip.hidden = true; }
    else { chip.hidden = false; chip.querySelector('span').textContent = name + ' yorumuna cevap'; }
    var ta = f.querySelector('textarea'); try { ta.focus({ preventScroll: true }); } catch (er) { ta.focus(); }
    f.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function balForm(bal) {
    var holder = bal.querySelector('.rb-bal-form'), top = bal.getAttribute('data-for');
    var f = findForm(), box = f && f.closest('#yorum-form-container, #yorum-drawer-yazma, #respond');
    if (holder.querySelector('form')) return;
    holder.textContent = '';
    if (!logged()) {
      holder.innerHTML = '<button type="button" class="rb-bal-login">Cevap yazmak için giriş yap</button>'; return;
    }
    if (!f || (box && box.offsetParent === null)) {
      holder.innerHTML = '<span class="rb-reply-hint">Cevap yazabilmek için konuyu sonuna kadar okumalısın.</span>'; return;
    }
    var li = bal.parentNode, blk = li.querySelector('.comment-block');
    var pid = (blk && blk.getAttribute('data-pid')) || cfg.postId || (f.querySelector('input[name=comment_post_ID]') || {}).value;
    var w = document.createElement('form'); w.className = 'rb-inreply'; w.method = 'post'; w.action = cfg.commentUrl || '/wp-comments-post.php';
    w.innerHTML = '<div class="rb-chip" hidden><span></span><button type="button" class="rb-chip-x" aria-label="Kaldır">×</button></div><textarea name="comment" required placeholder="Cevap yaz..."></textarea>' +
      '<div class="ri-row"><button type="submit" class="ri-go">Gönder</button><span class="ri-msg"></span></div>';
    [['comment_post_ID', pid], ['comment_parent', top]].forEach(function (x) {
      var h = document.createElement('input'); h.type = 'hidden'; h.name = x[0]; h.value = x[1]; w.appendChild(h);
    });
    var hs = f.querySelectorAll('input[type=hidden]');
    for (var i = 0; i < hs.length; i++) { if (!/^(comment_post_ID|comment_parent)$/.test(hs[i].name)) w.appendChild(hs[i].cloneNode()); }
    w.querySelector('.rb-chip-x').addEventListener('click', function () { balTarget(bal, top, ''); });
    w.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var go = w.querySelector('.ri-go'), msg = w.querySelector('.ri-msg'); go.disabled = true; msg.textContent = '';
      fetch(w.action, { method: 'POST', body: new FormData(w), credentials: 'same-origin' })
        .then(function (r) { return r.text().then(function (t) { return { ok: r.ok, t: t }; }); })
        .then(function (x) {
          go.disabled = false;
          if (!x.ok) { var mm = /<p>([\s\S]*?)<\/p>/i.exec(x.t); msg.textContent = mm ? mm[1].replace(/<[^>]+>/g, '') : 'Cevap gönderilemedi.'; return; }
          reloadList(pid, document.getElementById('comment-holder')).then(function () {
            var nb = document.querySelector('#comment-' + top + ' .rb-cv'); if (nb) { nb.click(); var l = document.querySelector('#comment-' + top + ' .rb-bal ol.thread-chrome'); if (l) l.scrollTop = l.scrollHeight; }
          }).catch(function () { location.reload(); });
        }).catch(function () { go.disabled = false; msg.textContent = 'Bağlantı hatası.'; });
    });
    holder.appendChild(w);
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    var x = t.closest && t.closest('.rb-bal-x'); if (x) { e.preventDefault(); balClose(); return; }
    var lg = t.closest && t.closest('.rb-bal-login'); if (lg) { var d = document.getElementById('memberDockBtn'); if (d) d.click(); return; }
    var cv = t.closest && t.closest('.rb-cv');
    if (cv) {
      e.preventDefault();
      var li = cv.closest('li.comment'), bal = li && li.querySelector(':scope > .rb-bal'); if (!bal) return;
      var was = !bal.hidden; balClose(); if (was) return;
      bal.hidden = false; cv.setAttribute('aria-expanded', 'true');
      balForm(bal); balPlace(bal, cv);
      bal.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      return;
    }
    var rp = t.closest && t.closest('.rb-reply');
    if (rp) {
      e.preventDefault();
      var bl = rp.closest('.rb-bal'); if (!bl) return;
      balForm(bl); balTarget(bl, rp.getAttribute('data-id'), rp.getAttribute('data-name'));
      return;
    }
    if (!(t.closest && t.closest('.rb-bal'))) balClose();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') balClose(); });
  window.addEventListener('resize', function () {
    document.querySelectorAll('.rb-bal:not([hidden])').forEach(function (b) { var c = b.parentNode.querySelector('.rb-cv'); if (c) balPlace(b, c); });
  });
  /* yanıtın yanındaki ok: yanıtlanan yoruma git */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.rb-to'); if (!a) return;
    e.preventDefault();
    var t = document.getElementById('comment-' + a.getAttribute('data-to')); if (!t) return;
    t.scrollIntoView({ block: 'center', behavior: 'smooth' });
    t.classList.add('rb-flash'); setTimeout(function () { t.classList.remove('rb-flash'); }, 1700);
  });
  /* yorum bağlantısını kopyala (ana sayfa paneli ve yazı paneli) */
  document.addEventListener('click', function (e) {
    var c = e.target.closest && e.target.closest('.cmt-copy-link'); if (!c) return;
    e.preventDefault();
    var u = c.getAttribute('data-url') || location.href;
    function ok() { var o = c.innerHTML; c.classList.add('copied'); c.innerHTML = '<i class="fa-solid fa-check" aria-hidden="true"></i> Kopyalandı'; setTimeout(function () { c.classList.remove('copied'); c.innerHTML = o; }, 1500); }
    function eski() { var t = document.createElement('textarea'); t.value = u; t.style.cssText = 'position:fixed;opacity:0;top:0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); ok(); } catch (x) {} t.remove(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(ok, eski); else eski();
  }, true);
  /* başvuru */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#mp-apply-btn'); if (!b) return;
    var msg = document.getElementById('mp-apply-msg'), fd = new FormData();
    fd.append('action', 'rbarut33_apply'); fd.append('n', cfg.memberNonce || ''); fd.append('note', (document.getElementById('mp-apply-note') || {}).value || '');
    b.disabled = true;
    fetch(cfg.ajaxUrl, { method: 'POST', body: fd, credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (j) {
      if (msg) msg.textContent = (j && j.data && j.data.m) || (j.success ? 'Gönderildi.' : 'Gönderilemedi.');
      if (!j.success) b.disabled = false; else b.hidden = true;
    }).catch(function () { b.disabled = false; if (msg) msg.textContent = 'Bağlantı hatası.'; });
  });
  /* yazı sonuna kadar okununca sayaç */
  window.addEventListener('rbpctdone', function () {
    if (!cfg.postId || !logged()) return;
    var fd = new FormData(); fd.append('action', 'rbarut33_read'); fd.append('n', cfg.memberNonce || ''); fd.append('id', cfg.postId);
    fetch(cfg.ajaxUrl, { method: 'POST', body: fd, credentials: 'same-origin' }).catch(function () {});
  });
})();

/* bakım aşaması tik kutusu (üye paneli, yöneticiler) */
(function () {
  document.addEventListener('change', function (e) {
    var t = e.target; if (!t || t.id !== 'rb-bk-tik') return;
    var cfg = window.rbWpUi || {}, on = t.checked;
    if (!confirm(on ? 'Bakım aşaması açılsın mı? Ziyaretçiler bakım sayfasını görecek.' : 'Bakım aşaması kapatılsın mı?')) { t.checked = !on; return; }
    var fd = new FormData(); fd.append('action', 'rbarut33_bakim'); fd.append('n', t.getAttribute('data-n')); fd.append('on', on ? '1' : '0');
    t.disabled = true;
    fetch(cfg.ajaxUrl, { method: 'POST', body: fd, credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (j) {
      t.disabled = false; if (!j || !j.success) { t.checked = !on; alert('Kaydedilemedi.'); }
    }).catch(function () { t.disabled = false; t.checked = !on; alert('Bağlantı hatası.'); });
  });
})();

/* yorum tepkileri */
(function () {
  var cfg = window.rbWpUi || {};
  function closeAll(except) { document.querySelectorAll('.rb-rx-pick:not([hidden])').forEach(function (p) { if (p !== except) { p.hidden = true; var a = p.parentNode.querySelector('.rb-rx-add'); if (a) a.setAttribute('aria-expanded', 'false'); } }); }
  function send(box, e) {
    if (!document.body.classList.contains('logged-in')) { var d = document.getElementById('memberDockBtn'); if (d) d.click(); return; }
    var fd = new FormData(), pid = box.getAttribute('data-pid'); fd.append('action', pid ? 'rbarut33_post_react' : 'rbarut33_react'); fd.append('n', cfg.reactNonce || ''); if (pid) { fd.append('pid', pid); } else { fd.append('cid', box.getAttribute('data-cid')); } fd.append('e', e);
    fetch(cfg.ajaxUrl, { method: 'POST', body: fd, credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (j) {
      if (j && j.success) { var t = document.createElement('div'); t.innerHTML = j.data.html; box.replaceWith(t.firstChild); }
    }).catch(function () {});
  }
  document.addEventListener('click', function (ev) {
    var t = ev.target, add = t.closest && t.closest('.rb-rx-add');
    if (add) {
      ev.preventDefault(); var pk = add.parentNode.querySelector('.rb-rx-pick'), open = pk.hidden;
      closeAll(pk); pk.hidden = !open; add.setAttribute('aria-expanded', open ? 'true' : 'false'); return;
    }
    var b = t.closest && t.closest('.rb-rx, .rb-rx-opt');
    if (b) { ev.preventDefault(); var box = b.closest('.rb-react'); closeAll(); send(box, b.getAttribute('data-e')); return; }
    closeAll();
  });
})();

/* ===== Sağ dock akışı: yüklenmeyen ya da kapanan düğme tamamen yok olur, altındakiler yukarı kayıp boşluğu kapatır.
   Gizlenen düğme (ok) kendi yerinde daralır; yerinden kaymaz. ===== */
(function () {
  'use strict';
  var root = document.documentElement;
  var ITEMS = [
    { sel: '#translateFloatBtn',          panel: '#translateFloatPanel' },
    { sel: '#notifToastBtn',              panel: '#notifPanel' },
    { sel: '#memberDockBtn',              panel: '#memberPanel' },
    { sel: '#membersDockBtn',             panel: '#membersPanel' },
    { sel: '#followFloatBtn',             panel: '#followFloatPanel' },
    { sel: '#fbDockBtn',                  panel: '#fbPanel' },
    { sel: '.rb-pf[data-pf="facebook"]',  panel: '#pfPanel-facebook' },
    { sel: '.rb-pf[data-pf="youtube"]',   panel: '#pfPanel-youtube' },
    { sel: '.rb-pf[data-pf="twitch"]',    panel: '#pfPanel-twitch' },
    { sel: '.rb-pf[data-pf="kick"]',      panel: '#pfPanel-kick' }
  ];

  /* CSS'teki dock başlangıç konumu (--rb-dock-top) piksel olarak okunur */
  function baseTop() {
    var p = document.createElement('div');
    p.style.cssText = 'position:fixed;visibility:hidden;left:0;width:0;height:0;top:var(--rb-dock-top)';
    document.body.appendChild(p);
    var y = p.getBoundingClientRect().top;
    p.parentNode.removeChild(p);
    return y;
  }
  function gap() {
    var g = parseFloat(getComputedStyle(root).getPropertyValue('--rb-dock-gap'));
    return isNaN(g) ? 3 : g;
  }
  function shown(el) {
    return !!el && getComputedStyle(el).display !== 'none';
  }
  function place(el, y) {
    el.style.setProperty('top', y + 'px', 'important');
  }


  /* Balon: başlık (ilk öğe) sabit kalır; geri kalan her şey .rb-pbody içine alınır ve orada kayar.
     Yükseklik içeriğe göre uzar, ekran yüksekliğini (dvh) aşınca gövde kaydırılır.
     Konum: düğmenin hizası; ekrandan taşacaksa yukarı çıkar, uzun içerikte tam ekran yüksekliğine kadar açılır. */
  var M = 12;
  var PANELS = '#translateFloatPanel, #notifPanel, #memberPanel, #membersPanel, #followFloatPanel, #fbPanel, .rb-pf-panel';
  function wrapBody(p) {
    if (!p || p.getAttribute('data-rb-wrap') === '1') return;
    var head = p.firstElementChild;
    if (!head) return;
    var kids = [];
    for (var n = head.nextElementSibling; n; n = n.nextElementSibling) kids.push(n);
    if (!kids.length) return;
    var w = document.createElement('div');
    w.className = 'rb-pbody';
    p.insertBefore(w, head.nextSibling);
    kids.forEach(function (k) { w.appendChild(k); });
    p.setAttribute('data-rb-wrap', '1');
  }
  function wrapAll() {
    var list = document.querySelectorAll(PANELS);
    for (var i = 0; i < list.length; i++) wrapBody(list[i]);
  }
  function fitPanel(p, el) {
    if (!p || !el || !p.classList.contains('open')) return;
    wrapBody(p);
    var vv = window.visualViewport, vh = vv ? vv.height : window.innerHeight, vt = vv ? vv.offsetTop : 0, r = el.getBoundingClientRect();
    var h = p.offsetHeight, cy = r.top + r.height / 2;
    /* düğmeye göre ortala; klavye açıksa yalnızca görünen alana sığdır; içerik uzunsa top = M (tam yükseklik) */
    var top = Math.min(Math.max(M + vt, cy - h / 2), Math.max(M + vt, vt + vh - h - M));
    p.style.setProperty('top', top + 'px', 'important');
    /* ok düğmenin hizasına gelir */
    var arrow = Math.min(Math.max(12, cy - top - 12), Math.max(12, h - 36));
    p.style.setProperty('--rb-arrow-top', arrow + 'px');
  }

  var queued = false;
  function layout() {
    queued = false;
    if (!document.body) return;
    wrapAll();
    var y = baseTop(), g = gap();
    /* konu sayfasında: sağdaki düğmeler başlık düğmelerinin (ok) üstüne binmez, bir tık altından başlar */
    var tt = document.querySelector('.post-title-container');
    if (tt) { var tr = tt.getBoundingClientRect(); if (tr.bottom > 0 && tr.top < window.innerHeight) y = Math.max(y, Math.round(tr.bottom + g + 4)); }
    var done = [];
    ITEMS.forEach(function (it) {
      var el = document.querySelector(it.sel);
      if (!shown(el)) return;
      done.push(el);
      place(el, y);
      if (it.panel) {
        var p = document.querySelector(it.panel);
        if (p) { place(p, y); fitPanel(p, el); }
      }
      y += el.offsetHeight + g;
    });
    /* listede olmayan sosyal düğmeler de sırayla dizilir; hiçbiri başkasının üstüne binmez */
    document.querySelectorAll('.rb-pf').forEach(function (el) {
      if (done.indexOf(el) > -1 || !shown(el)) return;
      place(el, y);
      var pn = document.getElementById(String(el.getAttribute('aria-controls') || ''));
      if (pn) { place(pn, y); fitPanel(pn, el); }
      y += el.offsetHeight + g;
    });
  }
  function schedule() {
    if (queued) return;
    queued = true;
    (window.requestAnimationFrame || setTimeout)(layout);
  }

  /* Her balon (sonradan oluşturulanlar dahil) açılınca sığdırılır, boyu değişince yeniden sığdırılır */
  function watchPanel(it, p) {
    if (!p || p._rbWatch) return;
    p._rbWatch = 1;
    function btn() { return document.querySelector(it.sel); }
    new MutationObserver(function () { if (p.classList.contains('open')) { fitPanel(p, btn()); } else { schedule(); } })
      .observe(p, { attributes: true, attributeFilter: ['class'] });
    if (window.ResizeObserver) {
      var lastH = 0;
      new ResizeObserver(function () { if (p.classList.contains('open') && p.offsetHeight !== lastH) { lastH = p.offsetHeight; fitPanel(p, btn()); } }).observe(p);
    }
  }
  function watchAll() {
    ITEMS.forEach(function (it) { if (it.panel) watchPanel(it, document.querySelector(it.panel)); });
  }

  window.addEventListener('resize', function () { schedule(); });
  window.addEventListener('orientationchange', function () { schedule(); });
  if (window.visualViewport) window.visualViewport.addEventListener('resize', schedule);
  window.addEventListener('load', schedule);
  window.addEventListener('scroll', schedule, { passive: true });
  new MutationObserver(function () { wrapAll(); watchAll(); schedule(); }).observe(root, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(function () { wrapAll(); watchAll(); schedule(); }).observe(document.body, { childList: true, subtree: false });
  watchAll();
  wrapAll();
  schedule();
})();


/* ===== Yorum GIF / görsel arama: sonuçlar dış adreslerdir, dosya yüklenmez ===== */
(function () {
  'use strict';
  var AJAX = function () { return (window.rbWpUi && window.rbWpUi.ajaxUrl) || '/wp-admin/admin-ajax.php'; };
  function wrapOf(el) { return el.closest('.comment-form-gif'); }
  function setUrl(w, url) {
    var inp = w.querySelector('#rb-gif'), pv = w.querySelector('.rb-gif-prev'), cl = w.querySelector('.rb-gif-clear');
    if (inp) inp.value = url || '';
    if (pv) { if (url) { pv.src = url; pv.hidden = false; } else { pv.removeAttribute('src'); pv.hidden = true; } }
    if (cl) cl.hidden = !url; /* kaldır düğmesi yalnızca bir bağlantı varken görünür */
  }
  /* konuşma balonları (GIF / görsel / e-posta bildirimi): bir seferde biri açık, dışına basınca ya da Esc ile kapanır */
  var POPS = '.rb-gif-pop';
  function closePops(except) {
    document.querySelectorAll(POPS).forEach(function (p) {
      if (p === except || p.hidden) return;
      p.hidden = true;
      var w = p.closest('.comment-form-gif');
      if (w) w.querySelectorAll('.rb-gif-open.open').forEach(function (b) { b.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); });
    });
  }
  function placePop(w, pop, btn) {
    pop.classList.remove('down');
    var wr = w.getBoundingClientRect(), br = btn.getBoundingClientRect();
    pop.style.setProperty('--tx', Math.max(18, Math.round(br.left + br.width / 2 - wr.left)) + 'px'); /* balonun ucu düğmeyi gösterir */
    var sc = w.closest('#yorum-drawer-body'), lim = sc ? sc.getBoundingClientRect().top : 0;
    if (pop.getBoundingClientRect().top < lim + 6) pop.classList.add('down'); /* üstte yer yoksa aşağı açılır */
    try { pop.scrollIntoView({ block: 'nearest' }); } catch (x) {}
  }
  /* Jetpack'in "e-posta ile bilgilendir" kutuları yalnızca giriş yapmamış ziyaretçiye gösterilir;
     üyeler bu izni profil ayarlarından verir */
  function tidySub() {
    if (!document.body.classList.contains('logged-in')) return;
    document.querySelectorAll('input[name="subscribe_comments"], input[name="subscribe_blog"]').forEach(function (c) {
      var p = c.closest('p'); if (p && p.parentNode) p.parentNode.removeChild(p);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tidySub); else tidySub();
  window.addEventListener('load', function () { tidySub(); setTimeout(tidySub, 1200); });
  function search(w) {
    var q = w.querySelector('.rb-gif-q'), type = w.querySelector('.rb-gif-type'), grid = w.querySelector('.rb-gif-grid'), msg = w.querySelector('.rb-gif-msg'), n = w.querySelector('.rb-gif-n');
    var term = (q && q.value || '').trim();
    if (term.length < 2) { msg.textContent = 'En az 2 harf yaz.'; return; }
    msg.textContent = 'Aranıyor…'; grid.innerHTML = '';
    var body = new URLSearchParams({ action: 'rbarut33_media_search', q: term, type: type ? type.value : 'gif', n: n ? n.value : '' });
    fetch(AJAX(), { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' }, body: body.toString() })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || !j.success) { msg.textContent = (j && j.data && j.data.m) || 'Arama yapılamadı.'; return; }
        msg.textContent = 'Birini seç.';
        j.data.items.forEach(function (it) {
          var b = document.createElement('button');
          b.type = 'button'; b.className = 'rb-gif-res'; b.setAttribute('data-u', it.u);
          var im = document.createElement('img'); im.src = it.p; im.alt = ''; im.loading = 'lazy'; im.referrerPolicy = 'no-referrer';
          b.appendChild(im); grid.appendChild(b);
        });
      })
      .catch(function () { msg.textContent = 'Sunucuya ulaşılamadı.'; });
  }
  document.addEventListener('click', function (e) {
    var t = e.target, el;
    if ((el = t.closest && t.closest('.rb-gif-open'))) {
      e.preventDefault(); var w = wrapOf(el), pop = w.querySelector('.rb-gif-pop'), ty = w.querySelector('.rb-gif-type');
      var want = el.getAttribute('data-type') || 'gif';
      if (!pop.hidden && ty && ty.value === want) { closePops(); return; }
      closePops(pop);
      w.querySelectorAll('.rb-gif-open.open').forEach(function (b) { b.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); });
      el.classList.add('open'); el.setAttribute('aria-expanded', 'true');
      if (ty) ty.value = want; pop.hidden = false; placePop(w, pop, el); var q = w.querySelector('.rb-gif-q'); if (q) q.focus({ preventScroll: true }); return;
    }
    if (!(t.closest && t.closest('.comment-form-gif'))) closePops();
    if ((el = t.closest && t.closest('.rb-gif-go'))) { e.preventDefault(); search(wrapOf(el)); return; }
    if ((el = t.closest && t.closest('.rb-gif-res'))) {
      e.preventDefault(); var w2 = wrapOf(el); setUrl(w2, el.getAttribute('data-u')); closePops(); return;
    }
    if ((el = t.closest && t.closest('.rb-gif-clear'))) { e.preventDefault(); setUrl(wrapOf(el), ''); return; }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closePops();
    if (e.key === 'Enter' && e.target && e.target.classList && e.target.classList.contains('rb-gif-q')) { e.preventDefault(); search(wrapOf(e.target)); }
  });
  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'rb-gif') { var w = wrapOf(e.target); setUrl(w, /^https:\/\//i.test(e.target.value) ? e.target.value : ''); }
  });
})();


/* ===== Üye balonu: "Yönetim paneli" WordPress'in sol menüsünden otomatik çekilir (alt başlıklarla) ===== */
(function () {
  'use strict';
  var box = document.getElementById('rb-adm-dyn');
  if (!box) return;
  var base = box.getAttribute('data-admin') || '/wp-admin/';
  var KEY = 'rbAdmMenu1';
  var SKIP = /^(collapse-menu)$/;

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function url(h) {
    try { var u = new URL(h, base); return /^https?:$/.test(u.protocol) ? u.href : ''; } catch (e) { return ''; }
  }
  function cleanLabel(node) {
    var c = node.cloneNode(true), n = 0, b = c.querySelector('.update-plugins, .awaiting-mod, .plugin-count');
    if (b) { n = parseInt(b.textContent, 10) || 0; }
    [].forEach.call(c.querySelectorAll('.update-plugins, .awaiting-mod, .plugin-count, .screen-reader-text'), function (x) { x.remove(); });
    return { t: c.textContent.replace(/\s+/g, ' ').trim(), n: n };
  }
  function parse(html) {
    var d = new DOMParser().parseFromString(html, 'text/html'), out = [];
    [].forEach.call(d.querySelectorAll('#adminmenu > li.menu-top'), function (li) {
      if (SKIP.test(li.id) || li.classList.contains('wp-menu-separator')) return;
      var a = li.querySelector(':scope > a'); if (!a) return;
      var nm = li.querySelector('.wp-menu-name'); if (!nm) return;
      var lb = cleanLabel(nm);
      var ic = li.querySelector('.wp-menu-image'), icon = { k: 'fa', v: 'fa-puzzle-piece' };
      if (ic) {
        var m = (ic.className.match(/dashicons-(?!before)[a-z0-9-]+/) || [])[0];
        var im = ic.querySelector('img'), bg = (ic.getAttribute('style') || '').match(/url\(['"]?([^'")]+)/);
        if (m) icon = { k: 'dash', v: m };
        else if (bg) icon = { k: 'mask', v: bg[1] };
        else if (im) icon = { k: 'img', v: im.getAttribute('src') };
      }
      var subs = [];
      [].forEach.call(li.querySelectorAll('.wp-submenu li:not(.wp-submenu-head) a'), function (s) {
        var l = cleanLabel(s); var h = url(s.getAttribute('href'));
        if (l.t && h) subs.push({ t: l.t, h: h, n: l.n });
      });
      var h = url(a.getAttribute('href'));
      if ((!h || /#$/.test(a.getAttribute('href') || '')) && subs.length) h = subs[0].h;
      if (!lb.t || !h) return;
      out.push({ t: lb.t, h: h, n: lb.n, i: icon, s: subs });
    });
    return out;
  }
  function icoEl(i) {
    var s = el('span', 'mp-ic');
    if (i.k === 'dash') { s.className += ' dashicons ' + i.v; }
    else if (i.k === 'mask' && /^(data:image\/|https?:|\/)/.test(i.v)) { s.className += ' mp-ic-m'; s.style.setProperty('--ic', 'url("' + i.v.replace(/"/g, '%22') + '")'); }
    else if (i.k === 'img' && /^(data:image\/|https?:|\/)/.test(i.v)) { var im = el('img'); im.src = i.v; im.alt = ''; s.appendChild(im); }
    else { s.className += ' fa-solid ' + i.v; }
    s.setAttribute('aria-hidden', 'true');
    return s;
  }
  function badge(n) { return n ? el('span', 'mp-bdg', String(n)) : null; }
  function link(it, cls) {
    var a = el('a', 'mp-link' + (cls ? ' ' + cls : '')); a.href = it.h; a.target = '_blank'; a.rel = 'noopener';
    if (it.i) a.appendChild(icoEl(it.i));
    a.appendChild(document.createTextNode(' ' + it.t));
    var b = badge(it.n); if (b) a.appendChild(b);
    return a;
  }
  function render(list) {
    if (!list.length) return;
    var open = {};
    [].forEach.call(box.querySelectorAll('details[data-h]'), function (d) { if (d.open) open[d.getAttribute('data-h')] = 1; });
    var f = document.createDocumentFragment();
    list.forEach(function (it) {
      if (it.s.length > 1) {
        var d = el('details', 'mp-acc mp-sub-acc'); d.setAttribute('data-h', it.h);
        if (open[it.h]) d.open = true;
        var sm = el('summary'); sm.appendChild(icoEl(it.i)); sm.appendChild(document.createTextNode(' ' + it.t));
        var bb = badge(it.n); if (bb) sm.appendChild(bb);
        var ch = el('i', 'fa-solid fa-chevron-down mp-chv'); ch.setAttribute('aria-hidden', 'true'); sm.appendChild(ch);
        d.appendChild(sm);
        var l = el('div', 'mp-acc-l mp-sub-l');
        it.s.forEach(function (s) { l.appendChild(link({ t: s.t, h: s.h, n: s.n, i: null }, 'mp-sublink')); });
        d.appendChild(l); f.appendChild(d);
      } else { f.appendChild(link(it)); }
    });
    box.textContent = ''; box.appendChild(f);
  }
  var cached = null;
  try { cached = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  if (cached && cached.length) render(cached);
  function load() {
    if (!window.fetch) return;
    fetch(base + 'index.php', { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
      if (!t || t.indexOf('id="adminmenu"') < 0) return;
      var list = parse(t); if (!list.length) return;
      try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
      render(list);
    }).catch(function () {});
  }
  var det = box.closest('details');
  var done = false;
  function once() { if (done) return; done = true; load(); }
  if (det) det.addEventListener('toggle', function () { if (det.open) once(); });
  setTimeout(once, 2500);
})();


/* ===== v1.192: yorum alt sayfası: klavye uyumu, sürükleyerek kapatma, konu/yanıt şeridi ===== */
(function () {
  'use strict';
  var root = document.documentElement, vv = window.visualViewport;
  function upd() {
    var ih = window.innerHeight, h = vv ? vv.height : ih;
    var kb = vv ? Math.max(0, ih - vv.height - vv.offsetTop) : 0;
    root.style.setProperty('--rb-vvh', Math.round(h) + 'px');
    root.style.setProperty('--rb-kb', Math.round(kb) + 'px');
    root.classList.toggle('rb-kb-open', kb > 80);
  }
  upd();
  window.addEventListener('resize', upd);
  window.addEventListener('orientationchange', function () { setTimeout(upd, 200); });
  if (vv) { vv.addEventListener('resize', upd); vv.addEventListener('scroll', upd); }
  document.addEventListener('focusin', function (e) {
    if (e.target && e.target.closest && e.target.closest('#yorum-drawer-yazma')) {
      setTimeout(function () { upd(); try { e.target.scrollIntoView({ block: 'nearest' }); } catch (x) {} }, 300);
    }
  });

  /* konu başlığı / yanıt verilen kişi şeridi (yazma alanının üstünde) */
  function ctxBar() {
    var y = document.getElementById('yorum-drawer-yazma'); if (!y) return;
    var bar = document.getElementById('rb-ctx');
    if (!bar) {
      bar = document.createElement('div'); bar.id = 'rb-ctx'; bar.className = 'rb-ctx';
      bar.innerHTML = '<i class="fa-solid fa-book-bookmark" aria-hidden="true"></i><span></span><button type="button" aria-label="Yanıtı iptal et" hidden>&times;</button>';
      y.insertBefore(bar, y.firstChild);
      bar.querySelector('button').addEventListener('click', function () {
        var pi = y.querySelector('input[name=comment_parent]'); if (pi) pi.value = '0'; ctxBar();
      });
    }
    var topic = ((document.querySelector('#yorum-drawer .rb-dt') || {}).textContent || document.title || '').trim();
    var pi = y.querySelector('input[name=comment_parent]'), pid = pi ? parseInt(pi.value, 10) : 0;
    var sp = bar.querySelector('span'), x = bar.querySelector('button'), ic = bar.querySelector('i');
    sp.textContent = '';
    if (pid > 0) {
      var c = document.getElementById('comment-' + pid), n = c && c.querySelector('.user a, .user, .fn, cite, .comment-author');
      sp.appendChild(document.createTextNode(((n && n.textContent.trim()) || 'Bir yorum') + ' kişisine yanıt yazıyorsun'));
      ic.className = 'fa-solid fa-reply'; x.hidden = false;
    } else {
      sp.appendChild(document.createTextNode('Konu: '));
      var b = document.createElement('b'); b.textContent = topic; sp.appendChild(b);
      ic.className = 'fa-solid fa-book-bookmark'; x.hidden = true;
    }
  }
  var mo = new MutationObserver(function () { var d = document.getElementById('yorum-drawer'); if (d && d.classList.contains('open')) ctxBar(); });
  function watch() {
    var d = document.getElementById('yorum-drawer');
    if (d && !d._rbCtx) { d._rbCtx = 1; mo.observe(d, { attributes: true, attributeFilter: ['class'] }); }
  }
  watch(); document.addEventListener('DOMContentLoaded', watch); window.addEventListener('load', watch);
  new MutationObserver(watch).observe(document.body, { childList: true });

  /* üst şeritten aşağı sürükleyince kapanır */
  var sy = null, dy = 0, dr = null;
  document.addEventListener('touchstart', function (e) {
    var h = e.target.closest && e.target.closest('#yorum-drawer-handle');
    if (!h || e.target.closest('.dh-close')) return;
    dr = document.getElementById('yorum-drawer'); if (!dr) return;
    sy = e.touches[0].clientY; dy = 0; dr.style.transition = 'none';
  }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    if (sy === null || !dr) return;
    dy = Math.max(0, e.touches[0].clientY - sy);
    dr.style.setProperty('transform', 'translateY(' + dy + 'px)', 'important');
  }, { passive: true });
  function end() {
    if (sy === null || !dr) return;
    dr.style.removeProperty('transition'); dr.style.removeProperty('transform');
    var close = dy > 90; sy = null; var d = dr; dr = null; dy = 0;
    if (close) { var b = document.querySelector('#yorum-drawer-wrap .dh-close'); if (b) b.click(); }
  }
  document.addEventListener('touchend', end); document.addEventListener('touchcancel', end);
}());


/* ===== v1.192b: Jetpack "Beğen" düğmesini kalp simgesinin yanına (yorum düğmesinin üst satırına) taşır ===== */
(function () {
  'use strict';
  var done = false;
  function move() {
    if (done) return true;
    var l = document.querySelector('.rb-yr-top .rb-yr-l'); if (!l) return true;
    var w = document.querySelector('article .jetpack-likes-widget-wrapper') || document.querySelector('article .sd-like');
    if (!w) return false;
    if (l.contains(w)) { done = true; return true; }
    var old = w.parentNode;
    l.appendChild(w);
    var art = document.querySelector('article');
    while (old && old !== art && old.parentNode && !old.querySelector('iframe,img,input,button,a') && !old.textContent.trim()) { var up = old.parentNode; up.removeChild(old); old = up; }
    done = true; return true;
  }
  function go() {
    if (move()) return;
    var n = 0, iv = setInterval(function () { if (move() || ++n > 30) clearInterval(iv); }, 250);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
}());
