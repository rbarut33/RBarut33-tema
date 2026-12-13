<?php
if (!defined('ABSPATH')) {
    exit;
}

/**
 * Yorumlara GIF: yalnızca dış bağlantı (https://…gif). Dosya yüklenmez, sunucuya kopyalanmaz;
 * görsel doğrudan kaynak adresinden gösterilir. Yalnızca giriş yapmış üyeler ekleyebilir.
 * Veri: yorum meta 'rb_gif' = https adresi
 */
function rbarut33_gif_clean($u) {
    $u = trim((string) $u);
    if ($u === '' || strlen($u) > 500 || !preg_match('~^https://~i', $u)) {
        return '';
    }
    return esc_url_raw($u);
}

/* Yorum formuna isteğe bağlı GIF alanı (yalnızca üyeler) */
add_filter('comment_form_defaults', function ($d) {
    if (is_user_logged_in()) {
        /* Yorum formu araçları: altta tek sıra simge; GIF / görsel ayrıntıları simgeye basınca konuşma balonunda açılır */
        $d['comment_notes_after'] = '<div class="comment-form-gif">'
            . '<div class="rb-gif-tools">'
            . '<button type="button" class="rb-gif-open" data-type="gif" title="GIF ekle" aria-label="GIF ekle"><i class="fa-solid fa-film" aria-hidden="true"></i></button>'
            . '<button type="button" class="rb-gif-open" data-type="image" title="Görsel ekle" aria-label="Görsel ekle"><i class="fa-solid fa-image" aria-hidden="true"></i></button>'
            . '<button type="button" class="rb-gif-clear" title="Bağlantıyı kaldır" aria-label="Bağlantıyı kaldır" hidden><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>'
            . '</div>'
            . '<div class="rb-gif-pop" hidden role="dialog" aria-label="GIF veya görsel ekle">'
            . '<label for="rb-gif">GIF veya görsel (isteğe bağlı)</label>'
            . '<input type="url" id="rb-gif" name="rb_gif" placeholder="https://… bağlantı yapıştır" maxlength="500" inputmode="url">'
            . '<input type="hidden" class="rb-gif-n" value="' . esc_attr(wp_create_nonce('rb_media')) . '">'
            . '<div class="rb-gif-row"><input type="hidden" class="rb-gif-type" value="gif">'
            . '<input type="search" class="rb-gif-q" placeholder="Ara…" maxlength="80" aria-label="Ara">'
            . '<button type="button" class="rb-gif-go" title="Ara" aria-label="Ara"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i></button></div>'
            . '<div class="rb-gif-msg" role="status"></div><div class="rb-gif-grid"></div>'
            . '</div><img class="rb-gif-prev" alt="" hidden></div>';
    }
    return $d;
});

/* Medya araması (dış servis, anahtar Özelleştir > RBarut33 Medya bölümünden girilir) */
function rbarut33_media_search_ajax() {
    if (!is_user_logged_in()) {
        wp_send_json_error(array('m' => 'Arama için giriş yapmalısın.'), 403);
    }
    check_ajax_referer('rb_media', 'n');
    $q = isset($_POST['q']) ? sanitize_text_field(wp_unslash($_POST['q'])) : '';
    $type = (isset($_POST['type']) && $_POST['type'] === 'image') ? 'image' : 'gif';
    if (mb_strlen($q, 'UTF-8') < 2) {
        wp_send_json_error(array('m' => 'En az 2 harf yaz.'));
    }
    $provider = get_theme_mod('rb_media_provider', 'none');
    $key = trim((string) get_theme_mod('rb_media_key', ''));
    $cx = trim((string) get_theme_mod('rb_media_cx', ''));
    if ($provider === 'none' || $key === '') {
        wp_send_json_error(array('m' => 'Arama henüz ayarlanmadı. Yönetici Özelleştir > RBarut33 Medya bölümünden servis ve anahtar girmeli.'));
    }
    $ck = 'rb_ms_' . md5($provider . '|' . $type . '|' . mb_strtolower($q, 'UTF-8'));
    $cached = get_transient($ck);
    if (is_array($cached)) {
        wp_send_json_success(array('items' => $cached));
    }
    $items = array();
    if ($provider === 'giphy') {
        $u = add_query_arg(array('api_key' => $key, 'q' => $q, 'limit' => 24, 'rating' => 'pg'), 'https://api.giphy.com/v1/' . ($type === 'gif' ? 'gifs' : 'stickers') . '/search');
        $r = wp_remote_get($u, array('timeout' => 8));
        $j = (!is_wp_error($r)) ? json_decode(wp_remote_retrieve_body($r), true) : null;
        foreach ((array) ($j['data'] ?? array()) as $g) {
            $items[] = array('p' => $g['images']['fixed_height_small']['url'] ?? '', 'u' => $g['images']['original']['url'] ?? '');
        }
    } elseif ($provider === 'tenor') {
        $u = add_query_arg(array('key' => $key, 'q' => $q, 'limit' => 24, 'media_filter' => 'gif,tinygif'), 'https://tenor.googleapis.com/v2/search');
        $r = wp_remote_get($u, array('timeout' => 8));
        $j = (!is_wp_error($r)) ? json_decode(wp_remote_retrieve_body($r), true) : null;
        foreach ((array) ($j['results'] ?? array()) as $g) {
            $items[] = array('p' => $g['media_formats']['tinygif']['url'] ?? '', 'u' => $g['media_formats']['gif']['url'] ?? '');
        }
    } elseif ($provider === 'google' && $cx !== '') {
        $args = array('key' => $key, 'cx' => $cx, 'q' => $q, 'searchType' => 'image', 'num' => 10, 'safe' => 'active');
        if ($type === 'gif') { $args['fileType'] = 'gif'; }
        $r = wp_remote_get(add_query_arg($args, 'https://www.googleapis.com/customsearch/v1'), array('timeout' => 8));
        $j = (!is_wp_error($r)) ? json_decode(wp_remote_retrieve_body($r), true) : null;
        foreach ((array) ($j['items'] ?? array()) as $g) {
            $items[] = array('p' => $g['image']['thumbnailLink'] ?? ($g['link'] ?? ''), 'u' => $g['link'] ?? '');
        }
    }
    $items = array_values(array_filter($items, function ($it) {
        return preg_match('~^https://~i', (string) $it['p']) && preg_match('~^https://~i', (string) $it['u']);
    }));
    if (!$items) {
        wp_send_json_error(array('m' => 'Sonuç bulunamadı ya da arama servisine ulaşılamadı.'));
    }
    set_transient($ck, $items, 10 * MINUTE_IN_SECONDS);
    wp_send_json_success(array('items' => $items));
}
add_action('wp_ajax_rbarut33_media_search', 'rbarut33_media_search_ajax');

/* Özelleştir: medya arama servisi ve anahtarı */
add_action('customize_register', function ($wp_customize) {
    $wp_customize->add_section('rbarut33_medya', array('title' => 'RBarut33 Medya (GIF ve görsel arama)', 'priority' => 180));
    $wp_customize->add_setting('rb_media_provider', array('default' => 'none', 'sanitize_callback' => 'sanitize_key'));
    $wp_customize->add_control('rb_media_provider', array('section' => 'rbarut33_medya', 'type' => 'select', 'label' => 'Arama servisi',
        'choices' => array('none' => 'Kapalı', 'giphy' => 'Giphy', 'tenor' => 'Tenor', 'google' => 'Google Görseller (Özel Arama)')));
    $wp_customize->add_setting('rb_media_key', array('default' => '', 'sanitize_callback' => 'sanitize_text_field'));
    $wp_customize->add_control('rb_media_key', array('section' => 'rbarut33_medya', 'type' => 'text', 'label' => 'API anahtarı'));
    $wp_customize->add_setting('rb_media_cx', array('default' => '', 'sanitize_callback' => 'sanitize_text_field'));
    $wp_customize->add_control('rb_media_cx', array('section' => 'rbarut33_medya', 'type' => 'text', 'label' => 'Google arama kimliği (cx) — yalnızca Google için'));
});

/* Kaydedilen yorumun GIF bağlantısını sakla */
add_action('comment_post', function ($id) {
    if (!is_user_logged_in() || empty($_POST['rb_gif'])) {
        return;
    }
    $g = rbarut33_gif_clean(wp_unslash($_POST['rb_gif']));
    if ($g) {
        update_comment_meta($id, 'rb_gif', $g);
    }
});

/* Yorumda GIF: dış bağlantıdan gösterilir */
function rbarut33_gif_html($cid) {
    $g = get_comment_meta((int) $cid, 'rb_gif', true);
    if (!$g) {
        return '';
    }
    $g = rbarut33_gif_clean($g);
    if (!$g) {
        return '';
    }
    return '<div class="rb-gif"><img src="' . esc_url($g) . '" alt="GIF" loading="lazy" decoding="async" referrerpolicy="no-referrer">'
        . '<small>Dış bağlantı: <a href="' . esc_url($g) . '" target="_blank" rel="nofollow noopener">' . esc_html(wp_parse_url($g, PHP_URL_HOST)) . '</a></small></div>';
}
