// Point d'entrée Cloudflare : sert les vidéos de /media/ par plages d'octets
// (réponse 206), indispensable pour la lecture sur iPhone (Safari), puis
// passe la main au Worker généré par OpenNext.
// Généré par `opennextjs-cloudflare build` (absent avant le premier build)
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import { default as handler } from "./.open-next/worker.js";

type Env = { ASSETS: { fetch: (r: Request) => Promise<Response> } };

const worker = {
  async fetch(req: Request, env: Env, ctx: unknown): Promise<Response> {
    const url = new URL(req.url);
    if (/\.(mp4|webm)$/.test(url.pathname)) return video(req, env);
    return handler.fetch(req, env, ctx);
  },
};
export default worker;

async function video(req: Request, env: Env) {
  const res = await env.ASSETS.fetch(new Request(req.url));
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") ?? "");
  const headers = new Headers(res.headers);
  headers.set("Accept-Ranges", "bytes");
  headers.set("Cache-Control", "public, max-age=604800");
  if (!res.ok || !range || req.method === "HEAD") return new Response(req.method === "HEAD" ? null : res.body, { status: res.status, headers });

  const buf = await res.arrayBuffer();
  const size = buf.byteLength;
  let start = range[1] ? Number(range[1]) : size - Number(range[2]);
  let end = range[1] && range[2] ? Number(range[2]) : size - 1;
  start = Math.max(0, start);
  end = Math.min(end, size - 1);
  if (start > end) {
    headers.set("Content-Range", `bytes */${size}`);
    return new Response(null, { status: 416, headers });
  }
  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  headers.set("Content-Length", String(end - start + 1));
  return new Response(buf.slice(start, end + 1), { status: 206, headers });
}
