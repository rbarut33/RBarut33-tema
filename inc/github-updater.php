<?php
/**
 * RBarut33 GitHub tema güncelleyicisi.
 * Herkese açık GitHub Releases API'sindeki en son yayımlanmış sürümü denetler.
 */
if (!defined('ABSPATH')) {
    exit;
}

function rbarut33_github_latest_release() {
    $cache_key = 'rbarut33_github_latest_release';
    $cached = get_transient($cache_key);
    if (is_array($cached) && !empty($cached['tag_name'])) {
        return $cached;
    }

    $response = wp_remote_get(
        'https://api.github.com/repos/rbarut33/rbarut33-theme/releases/latest',
        array(
            'timeout' => 12,
            'redirection' => 3,
            'headers' => array(
                'Accept' => 'application/vnd.github+json',
                'X-GitHub-Api-Version' => '2022-11-28',
                'User-Agent' => 'RBarut33-WordPress-Theme-Updater',
            ),
        )
    );

    if (is_wp_error($response) || 200 !== (int) wp_remote_retrieve_response_code($response)) {
        return false;
    }

    $release = json_decode(wp_remote_retrieve_body($response), true);
    if (!is_array($release) || empty($release['tag_name']) || !empty($release['draft']) || !empty($release['prerelease'])) {
        return false;
    }

    $package = '';
    if (!empty($release['assets']) && is_array($release['assets'])) {
        foreach ($release['assets'] as $asset) {
            if (!empty($asset['name']) && 'rbarut33.zip' === $asset['name'] && !empty($asset['browser_download_url'])) {
                $package = esc_url_raw($asset['browser_download_url']);
                break;
            }
        }
    }

    // Sadece tema klasör yapısını koruyan, açıkça adlandırılmış ZIP varlığı kabul edilir.
    if (!$package) {
        return false;
    }

    $data = array(
        'tag_name' => sanitize_text_field($release['tag_name']),
        'version' => ltrim(sanitize_text_field($release['tag_name']), "vV"),
        'package' => $package,
        'html_url' => !empty($release['html_url']) ? esc_url_raw($release['html_url']) : 'https://github.com/rbarut33/rbarut33-theme/releases',
    );
    set_transient($cache_key, $data, 6 * HOUR_IN_SECONDS);
    return $data;
}

function rbarut33_github_theme_update($transient) {
    if (!is_object($transient) || empty($transient->checked) || !is_array($transient->checked)) {
        return $transient;
    }

    $stylesheet = get_stylesheet();
    if ('rbarut33' !== $stylesheet || !isset($transient->checked[$stylesheet])) {
        return $transient;
    }

    $release = rbarut33_github_latest_release();
    if (!$release || empty($release['version']) || empty($release['package'])) {
        return $transient;
    }

    $installed_version = (string) $transient->checked[$stylesheet];
    if (version_compare($release['version'], $installed_version, '>')) {
        $transient->response[$stylesheet] = array(
            'theme' => $stylesheet,
            'new_version' => $release['version'],
            'url' => $release['html_url'],
            'package' => $release['package'],
        );
    } else {
        unset($transient->response[$stylesheet]);
    }

    return $transient;
}
add_filter('pre_set_site_transient_update_themes', 'rbarut33_github_theme_update');
