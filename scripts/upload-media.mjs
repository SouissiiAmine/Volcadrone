// Envoie vers le bucket Cloudflare R2 (servi sur https://media.volcadrone-auvergne.fr)
// les fichiers du dossier r2/ qui n'y sont pas encore. Un fichier déjà présent
// n'est jamais remplacé : le client peut changer video-principale.mp4 lui-même
// depuis Cloudflare. Pour remplacer quand même : npm run media -- --force
// Identifiants lus dans le fichier indiqué par VOLCADRONE_DETAILS
// (par défaut ~/Desktop/volcadrone_details), lignes CF_R2_*=…
import { HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join, relative } from "node:path";

const file = process.env.VOLCADRONE_DETAILS ?? join(homedir(), "Desktop/volcadrone_details");
const env = Object.fromEntries(readFileSync(file, "utf8").split("\n").map((l) => l.match(/^\s*(CF_R2_\w+)\s*=\s*(.+?)\s*$/)).filter(Boolean).map((m) => [m[1], m[2]]));
const s3 = new S3Client({
  region: "auto",
  endpoint: env.CF_R2_ENDPOINT_URL,
  credentials: { accessKeyId: env.CF_R2_ACCESS_KEY_ID, secretAccessKey: env.CF_R2_SECRET_ACCESS_KEY },
});
const Bucket = env.CF_R2_BUCKET_NAME;
const force = process.argv.includes("--force");
const types = { mp4: "video/mp4", webm: "video/webm", webp: "image/webp", jpg: "image/jpeg" };

const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
for (const path of walk("r2")) {
  const Key = relative("r2", path).replaceAll("\\", "/");
  const exists = await s3.send(new HeadObjectCommand({ Bucket, Key })).then(() => true, () => false);
  if (exists && !force) { console.log(`= ${Key} (déjà sur R2, conservé)`); continue; }
  await s3.send(new PutObjectCommand({
    Bucket, Key, Body: readFileSync(path),
    ContentType: types[path.split(".").pop()],
    // Vidéo principale : cache d'une heure, pour que les remplacements se voient vite
    CacheControl: Key.startsWith("video-principale") ? "public, max-age=3600" : "public, max-age=2592000",
  }));
  console.log(`↑ ${Key} (${(statSync(path).size / 1e6).toFixed(1)} Mo)`);
}
