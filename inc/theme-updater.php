<?php
if (!defined('ABSPATH')) { exit; }

/**
 * RBarut33 Modern Defter Tema Güncelleyicisi.
 * Kaynak: GitHub ana dalı. Görünüm menüsünde ayrı bir güncelleme sayfası sunar.
 */
define('RBARUT33_THEME_REPO', 'rbarut33/RBarut33-tema');

function rbarut33_theme_remote_commit($force = false) {
    $cached = get_transient('rbarut33_theme_remote_commit');
    if (!$force && is_array($cached) && !empty($cached['sha'])) return $cached;
    $response = wp_remote_get('https://api.github.com/repos/' . RBARUT33_THEME_REPO . '/commits/main', array(
        'timeout' => 15,
        'headers' => array('Accept' => 'application/vnd.github+json', 'User-Agent' => 'RBarut33-Theme-Updater')
    ));
    if (is_wp_error($response)) return $response;
    $code = wp_remote_retrieve_response_code($response);
    $data = json_decode(wp_remote_retrieve_body($response), true);
    if ($code !== 200 || empty($data['sha'])) return new WP_Error('rb_theme_remote', 'GitHub deposundan sürüm bilgisi alınamadı.');
    $result = array('sha' => sanitize_text_field($data['sha']), 'date' => sanitize_text_field($data['commit']['committer']['date'] ?? ''));
    set_transient('rbarut33_theme_remote_commit', $result, 10 * MINUTE_IN_SECONDS);
    return $result;
}

function rbarut33_theme_update_menu() {
    add_theme_page('Tema Güncellemeleri', 'Tema Güncellemeleri', 'update_themes', 'rbarut33-theme-updates', 'rbarut33_theme_update_page');
}
add_action('admin_menu', 'rbarut33_theme_update_menu');

function rbarut33_theme_update_page() {
    if (!current_user_can('update_themes')) return;
    if (!empty($_GET['rb_check'])) {
        check_admin_referer('rb_theme_check');
        delete_transient('rbarut33_theme_remote_commit');
    }
    $remote = rbarut33_theme_remote_commit();
    if (!empty($_GET['rb_update'])) {
        $state = sanitize_key(wp_unslash($_GET['rb_update']));
        $messages = array(
            'success' => array('success', 'Tema GitHub deposundan güncellendi.'),
            'failed' => array('error', 'Güncelleme tamamlanamadı. Sunucunun ZIP indirme ve dosya yazma izinlerini kontrol edin.'),
            'check-error' => array('error', 'GitHub sürüm bilgisi alınamadı; bağlantıyı kontrol edip yeniden deneyin.')
        );
        if (isset($messages[$state])) {
            echo '<div class="notice notice-' . esc_attr($messages[$state][0]) . '"><p>' . esc_html($messages[$state][1]) . '</p></div>';
        }
    }
    $installed = (string) get_option('rbarut33_theme_installed_commit', '');
    $theme = wp_get_theme();
    echo '<div class="wrap"><h1>Modern Defter Tema Güncellemeleri</h1>';
    echo '<p>Güncelleme kaynağı: <code>github.com/' . esc_html(RBARUT33_THEME_REPO) . '</code> · <code>main</code> dalı</p>';
    echo '<p>Yüklü tema sürümü: <strong>' . esc_html($theme->get('Version')) . '</strong></p>';
    if (is_wp_error($remote)) {
        echo '<div class="notice notice-error"><p>' . esc_html($remote->get_error_message()) . '</p></div>';
    } else {
        echo '<p>Depodaki son kayıt: <code>' . esc_html(substr($remote['sha'], 0, 12)) . '</code></p>';
        if ($installed && hash_equals($installed, $remote['sha'])) {
            echo '<div class="notice notice-success"><p>Tema, güncelleme kaynağındaki son kayıtla eşleşiyor.</p></div>';
        } else {
            echo '<div class="notice notice-info"><p>Depoda yeni veya henüz eşleştirilmemiş bir tema kaydı var. Güncelleme öncesinde WordPress yedek alınması önerilir.</p></div>';
        }
        echo '<form method="post" action="' . esc_url(admin_url('admin-post.php')) . '">';
        echo '<input type="hidden" name="action" value="rbarut33_theme_update">';
        wp_nonce_field('rbarut33_theme_update');
        submit_button('GitHub deposundan şimdi güncelle', 'primary', 'submit', false);
        echo '</form>';
        if ($remote['date']) echo '<p><small>Son kayıt tarihi: ' . esc_html($remote['date']) . ' (UTC)</small></p>';
    }
    echo '<p><a href="' . esc_url(wp_nonce_url(admin_url('themes.php?page=rbarut33-theme-updates&rb_check=1'), 'rb_theme_check')) . '">Durumu yenile</a></p></div>';
}
add_action('admin_post_rbarut33_theme_update', 'rbarut33_theme_update_now');

function rbarut33_theme_update_now() {
    if (!current_user_can('update_themes')) wp_die('Bu işlem için yetkiniz yok.');
    check_admin_referer('rbarut33_theme_update');
    require_once ABSPATH . 'wp-admin/includes/class-wp-upgrader.php';
    require_once ABSPATH . 'wp-admin/includes/file.php';
    $remote = rbarut33_theme_remote_commit(true);
    if (is_wp_error($remote)) {
        wp_safe_redirect(add_query_arg('rb_update', 'check-error', admin_url('themes.php?page=rbarut33-theme-updates')));
        exit;
    }
    $skin = new Automatic_Upgrader_Skin();
    $upgrader = new Theme_Upgrader($skin);
    $package = 'https://github.com/' . RBARUT33_THEME_REPO . '/archive/refs/heads/main.zip';
    $result = $upgrader->run(array(
        'package' => $package,
        'destination' => trailingslashit(get_theme_root()) . get_stylesheet(),
        'clear_destination' => true,
        'clear_working' => true,
        'hook_extra' => array('type' => 'theme', 'action' => 'update', 'theme' => get_stylesheet())
    ));
    if (is_wp_error($result) || !$result) {
        wp_safe_redirect(add_query_arg('rb_update', 'failed', admin_url('themes.php?page=rbarut33-theme-updates')));
        exit;
    }
    update_option('rbarut33_theme_installed_commit', $remote['sha']);
    delete_transient('rbarut33_theme_remote_commit');
    wp_safe_redirect(add_query_arg('rb_update', 'success', admin_url('themes.php?page=rbarut33-theme-updates')));
    exit;
}
