<?php
// À copier sur l'hébergement OVH, à la racine (à côté du dossier www/,
// jamais dedans), sous le nom volcadrone-config.php.
// Sans ce fichier, contact.php envoie les demandes avec mail() d'OVH.
return [
    'contact_to' => 'volcadrone@gmail.com',
    'contact_from' => 'Volcadrone <contact@volcadrone-auvergne.fr>',
    // Clé API Resend (https://resend.com), une fois le domaine vérifié chez Resend
    'resend_key' => '',
];
