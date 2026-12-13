<?php
/**
 * Üst menü düğmelerinin bağlantıları: Görünüm → Özelleştir → "Menü bağlantıları" bölümünden değiştirilir.
 * Boş bırakılan alan varsayılan bağlantıya döner.
 */
if (!defined('ABSPATH')) { exit; }

function rbarut33_menu_defaults() {
    return array(
        'destek'     => array('Destek Ol (ve "Destekle" düğmesi)', '/destek/'),
        'kurallar'   => array('Kurallar', '/kurallar/'),
        'kategoriler' => array('Kategoriler', '/kategoriler/'),
        'hakkimda'   => array('Hakkımda', '/hakkimda/'),
        'iletisim'   => array('İletişim', 'https://m.me/RBarut33Web'),
        'soru'       => array('Soru Sor', '/soru-sor/'),
    );
}
function rbarut33_menu_link($key) {
    $d = rbarut33_menu_defaults();
    if (!isset($d[$key])) { return home_url('/'); }
    $v = trim((string) get_theme_mod('rb_menu_' . $key, ''));
    if ($v === '') { $v = $d[$key][1]; }
    if ($v[0] === '/') { return esc_url(home_url($v)); }
    return esc_url($v);
}
add_action('customize_register', function ($wp_customize) {
    $wp_customize->add_section('rbarut33_menu', array('title' => 'Menü bağlantıları', 'priority' => 31,
        'description' => 'Üstteki menü düğmelerinin gideceği adres. "/destek/" gibi site içi yol ya da tam adres yazabilirsin. Boş bırakırsan varsayılan kullanılır.'));
    foreach (rbarut33_menu_defaults() as $k => $v) {
        $wp_customize->add_setting('rb_menu_' . $k, array('default' => '', 'sanitize_callback' => 'sanitize_text_field'));
        $wp_customize->add_control('rb_menu_' . $k, array('section' => 'rbarut33_menu', 'type' => 'text', 'label' => $v[0], 'input_attrs' => array('placeholder' => $v[1])));
    }
});
