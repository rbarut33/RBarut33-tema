<?php
/**
 * Bulunamayan adres: ziyaretçi ana sayfaya yönlenir ve ana sayfada hangi adresin bulunamadığı yazılır.
 * Eski Blogger adresleri önce inc/legacy-redirect.php ile doğru yazıya çevrilir; orada da bulunamazsa bu dosya çalışır.
 */
if (!defined('ABSPATH')) { exit; }

/** Bulunamayan sayfanın adı: yönlendirme sayfasının gönderdiği başlık (?baslik=) ya da adresin son parçası */
function rbarut33_nf_name() {
    if (!empty($_GET['baslik']) && is_string($_GET['baslik'])) {
        return mb_substr(sanitize_text_field(wp_unslash($_GET['baslik'])), 0, 120, 'UTF-8');
    }
    $path  = (string) parse_url(isset($_SERVER['REQUEST_URI']) ? $_SERVER['REQUEST_URI'] : '/', PHP_URL_PATH);
    $parts = array_values(array_filter(explode('/', trim(rawurldecode($path), '/')), 'strlen'));
    $last  = $parts ? (string) end($parts) : '';
    $last  = preg_replace('~\.html?$~i', '', $last);
    $name  = trim(preg_replace('~[-_]+~u', ' ', $last));
    if ($name === '' || preg_match('~^\d+$~', $name)) { return ''; }
    $words = preg_split('~\s+~u', $name);
    foreach ($words as $i => $w) {
        $first = mb_substr($w, 0, 1, 'UTF-8');
        $rest  = mb_substr($w, 1, null, 'UTF-8');
        $first = ($first === 'i') ? 'İ' : mb_strtoupper($first, 'UTF-8');
        $words[$i] = $first . $rest;
    }
    return mb_substr(implode(' ', $words), 0, 120, 'UTF-8');
}

/* Bulunamayan adres → ana sayfaya 302 yönlendirme (404 sayfası gösterilmez) */
add_action('template_redirect', function () {
    if (is_admin() || (function_exists('wp_doing_ajax') && wp_doing_ajax()) || (defined('REST_REQUEST') && REST_REQUEST)) { return; }
    if (!is_404() || isset($_GET['rb_nf'])) { return; }
    $path = (string) parse_url(isset($_SERVER['REQUEST_URI']) ? $_SERVER['REQUEST_URI'] : '/', PHP_URL_PATH);
    $path = trim(rawurldecode($path), '/');
    /* Sistem adresleri ve dosyalar (wp-json, feed, .png, .js, .xml…) olduğu gibi kalır; yalnızca sayfa adresleri yönlenir */
    if (preg_match('~^(wp-|feed|xmlrpc|sitemap|robots\.txt|sw\.js|manifest)~i', $path)) { return; }
    if (preg_match('~\.[a-z0-9]{2,5}$~i', $path) && !preg_match('~\.html?$~i', $path)) { return; }
    $name = rbarut33_nf_name();
    if ($name === '') { return; }
    wp_safe_redirect(add_query_arg('rb_nf', $name, home_url('/')), 302);
    exit;
}, 2);

/* Ana sayfada uyarı: "Aradığınız "…" bulunamadığı için Ana sayfaya yönlendirildiniz." */
add_action('wp_footer', function () {
    if (!isset($_GET['rb_nf']) || !is_string($_GET['rb_nf']) || !(is_front_page() || is_home())) { return; }
    $name = sanitize_text_field(wp_unslash($_GET['rb_nf']));
    if ($name === '') { return; }
    ?>
<div id="rb-nf-notice" role="status" aria-live="polite">
  <span>Aradığınız <b>&ldquo;<?php echo esc_html($name); ?>&rdquo;</b> bulunamadığı için Ana sayfaya yönlendirildiniz.</span>
  <button type="button" aria-label="Uyarıyı kapat">&times;</button>
</div>
<style>
#rb-nf-notice{position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:10010;display:flex;align-items:center;gap:12px;max-width:min(560px,calc(100vw - 24px));box-sizing:border-box;padding:10px 14px;background:#FAF3E0;color:#800020;border:2px solid #800020;border-left:6px solid #006400;border-radius:10px;box-shadow:0 4px 14px rgba(0,0,0,.2);font:500 16px/1.4 "Times New Roman",Times,serif}
#rb-nf-notice b{color:#1f1f1f}
#rb-nf-notice button{flex:0 0 auto;background:none;border:0;color:#800020;font-size:22px;line-height:1;cursor:pointer;padding:0 4px}
</style>
<script>
(function () {
  var n = document.getElementById('rb-nf-notice'); if (!n) return;
  try { var u = new URL(location.href); u.searchParams.delete('rb_nf'); history.replaceState(null, '', u.pathname + u.search + u.hash); } catch (e) {}
  n.querySelector('button').addEventListener('click', function () { n.remove(); });
  setTimeout(function () { if (n.parentNode) n.remove(); }, 15000);
})();
</script>
    <?php
}, 1);
