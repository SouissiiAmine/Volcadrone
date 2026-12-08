<?php
// Formulaire de contact (hébergement OVH).
// Réponse JSON pour le site (fetch), redirection sans JavaScript.
// Envoi par Resend si une clé est renseignée dans ../volcadrone-config.php
// (hors du dossier public), sinon par la fonction mail() d'OVH.

declare(strict_types=1);

const SITE_EMAIL = 'volcadrone@gmail.com';
const SITE_DOMAIN = 'volcadrone-auvergne.fr';

$config = is_file(__DIR__ . '/../volcadrone-config.php') ? (require __DIR__ . '/../volcadrone-config.php') : [];
$to = $config['contact_to'] ?? SITE_EMAIL;
$from = $config['contact_from'] ?? 'Volcadrone <no-reply@' . SITE_DOMAIN . '>';
$json = str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json');

function reply(array $res, bool $json): never
{
    if ($json) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($res, JSON_UNESCAPED_UNICODE);
    } else {
        header('Location: ' . ($res['status'] === 'ok' ? '/merci' : '/?envoi=erreur#contact'), true, 303);
    }
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    http_response_code(405);
    header('Allow: POST');
    exit;
}

$str = fn(string $k, int $max) => mb_substr(trim((string) ($_POST[$k] ?? '')), 0, $max);
$v = [
    'name' => $str('name', 120),
    'phone' => $str('phone', 40),
    'company' => $str('company', 160),
    'formule' => $str('formule', 200),
    'city' => $str('city', 80),
    'price' => $str('price', 80),
    'message' => $str('message', 5000),
];

// Champ piège : rempli uniquement par les robots.
if ($str('website', 200) !== '') reply(['status' => 'ok', 'message' => ''], $json);

$errors = [];
if (mb_strlen($v['name']) < 2) $errors['name'] = 'Indiquez votre nom.';
if (strlen(preg_replace('/\D/', '', $v['phone'])) < 9) $errors['phone'] = 'Numéro de téléphone invalide.';
if (mb_strlen($v['company']) < 2) $errors['company'] = 'Indiquez le nom de votre entreprise.';
if (($_POST['consent'] ?? '') !== 'on') $errors['consent'] = 'Votre accord est nécessaire pour vous recontacter.';
if ($errors) reply(['status' => 'error', 'message' => 'Vérifiez les champs signalés.', 'errors' => $errors], $json);

$fallback = "L'envoi n'a pas abouti. Écrivez-nous directement à " . SITE_EMAIL . '.';

// Limite : 5 demandes par adresse IP toutes les 10 minutes.
$ip = $_SERVER['HTTP_CF_CONNECTING_IP'] ?? $_SERVER['REMOTE_ADDR'] ?? '';
$log = sys_get_temp_dir() . '/vd-contact-' . hash('sha256', $ip . SITE_DOMAIN);
$hits = array_filter(is_file($log) ? (array) json_decode((string) file_get_contents($log)) : [], fn($t) => $t > time() - 600);
if (count($hits) >= 5) reply(['status' => 'error', 'message' => $fallback], $json);
$hits[] = time();
@file_put_contents($log, json_encode(array_values($hits)));

$clean = fn(string $s) => preg_replace('/[\r\n]+/', ' ', $s);
$subject = 'Nouvelle demande · ' . ($v['formule'] !== '' ? $clean($v['formule']) : 'Formule à définir') . ' · ' . $clean($v['company']);
$body = implode("\n", array_filter([
    'Nom : ' . $v['name'],
    'Téléphone : ' . $v['phone'],
    'Entreprise : ' . $v['company'],
    'Formule : ' . ($v['formule'] !== '' ? $v['formule'] : 'non précisée'),
    $v['city'] !== '' ? 'Ville : ' . $v['city'] : null,
    $v['price'] !== '' ? 'Estimation : ' . $v['price'] : null,
    '',
    $v['message'] !== '' ? $v['message'] : '(pas de message)',
], fn($l) => $l !== null));

$sent = false;
if (!empty($config['resend_key'])) {
    $ch = curl_init('https://api.resend.com/emails');
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 8,
        CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $config['resend_key'], 'Content-Type: application/json'],
        CURLOPT_POSTFIELDS => json_encode(['from' => $from, 'to' => $to, 'subject' => $subject, 'text' => $body], JSON_UNESCAPED_UNICODE),
    ]);
    curl_exec($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    $sent = $code >= 200 && $code < 300;
    if (!$sent) error_log("[contact] Resend $code");
} else {
    $headers = implode("\r\n", [
        'From: ' . $from,
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'Content-Transfer-Encoding: 8bit',
    ]);
    $sent = mail($to, mb_encode_mimeheader($subject, 'UTF-8'), $body, $headers);
    if (!$sent) error_log('[contact] mail() a échoué');
}

reply($sent ? ['status' => 'ok', 'message' => ''] : ['status' => 'error', 'message' => $fallback], $json);
