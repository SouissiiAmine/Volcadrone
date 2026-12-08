// Envoie les vidéos de public/media/ vers le bucket Cloudflare R2, servi
// sur https://media.volcadrone-auvergne.fr (lecture par plages d'octets).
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
const types = { mp4: "video/mp4", webm: "video/webm" };

const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
for (const path of walk("public/media").filter((p) => /\.(mp4|webm)$/.test(p))) {
  const Key = relative("public", path).replaceAll("\\", "/");
  const size = statSync(path).size;
  const head = await s3.send(new HeadObjectCommand({ Bucket, Key })).catch(() => null);
  if (head?.ContentLength === size) { console.log(`= ${Key}`); continue; }
  await s3.send(new PutObjectCommand({
    Bucket, Key, Body: readFileSync(path),
    ContentType: types[path.split(".").pop()],
    CacheControl: "public, max-age=2592000",
  }));
  console.log(`↑ ${Key} (${(size / 1e6).toFixed(1)} Mo)`);
}
