# Volcadrone Auvergne

Site vitrine de [volcadrone-auvergne.fr](https://volcadrone-auvergne.fr) : Next.js en export statique.

## Développement

```bash
npm install
npm run dev
```

## Hébergement

| Élément | Où |
| --- | --- |
| Site (HTML, JS, images, `contact.php`) | Hébergement OVH `volcadn`, dossier `www/` |
| Vidéos (copies locales dans `r2/`) | Cloudflare R2, bucket `volcadrone`, servi sur `media.volcadrone-auvergne.fr` |
| DNS | Cloudflare (domaine acheté chez OVH) |

- `public/.htaccess` : HTTPS, domaine sans www, adresses sans `.html`, en-têtes de sécurité (CSP), cache.
- `public/contact.php` : formulaire de contact. Envoi par `mail()` d'OVH, ou par Resend si
  `volcadrone-config.php` existe à la racine de l'hébergement (modèle : `deploy/volcadrone-config.example.php`).

## Changer la vidéo principale

Dans Cloudflare : R2 → bucket `volcadrone` → Objects, remplacer (même nom) :

- `video-principale.mp4` : vidéo verticale 9:16, MP4 (H.264), 30 Mo maximum conseillé ;
- `video-principale.webp` : image affichée avant la lecture (facultatif, mais à changer avec la vidéo).

Le site affiche la nouvelle vidéo en quelques heures au plus. Pour tout de suite :
Caching → Configuration → Purge Cache → Custom Purge, avec
`https://media.volcadrone-auvergne.fr/video-principale.mp4` (et `.webp`).

## Mise en ligne

```bash
npm run media    # envoie vers R2 les fichiers de r2/ absents du bucket (jamais de remplacement)
npm run deploy   # build puis envoi du dossier out/ sur OVH par SFTP (mot de passe demandé)
```

`npm run media` lit les identifiants R2 dans `~/Desktop/volcadrone_details`
(ou le fichier indiqué par `VOLCADRONE_DETAILS`).
