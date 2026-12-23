// Backend gratuito para Cloudflare Workers (cole este arquivo no painel do Cloudflare).
// Recebe o link do Instagram, acha o vídeo e devolve o .mp4 para a página baixar.

const UA =
  "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36";
const SHORTCODE_RE =
  /instagram\.com\/(?:[A-Za-z0-9_.]+\/)?(?:p|reel|reels|tv)\/([A-Za-z0-9_-]+)/;
const ALLOWED_CDN = /(^|\.)(cdninstagram\.com|fbcdn\.net)$/i;

function cors(env) {
  return {
    "Access-Control-Allow-Origin": (env && env.ALLOWED_ORIGIN) || "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Expose-Headers": "Content-Disposition",
  };
}

function json(env, status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...cors(env) },
  });
}

function unescapeUrl(s) {
  return s
    .replace(/\\u0026/g, "&")
    .replace(/\\\//g, "/")
    .replace(/\\\\/g, "")
    .replace(/&amp;/g, "&");
}

async function getText(url) {
  try {
    const r = await fetch(url, {
      headers: { "User-Agent": UA, "Accept-Language": "pt-BR,pt;q=0.9,en;q=0.8" },
      redirect: "follow",
    });
    return r.ok ? await r.text() : null;
  } catch {
    return null;
  }
}

async function findVideoUrl(code) {
  const embed = await getText(`https://www.instagram.com/p/${code}/embed/captioned/`);
  if (embed) {
    const m =
      embed.match(/"video_url"\s*:\s*"([^"]+)"/) ||
      embed.match(/video_url\\":\\"([^"]+?)\\"/);
    if (m) return unescapeUrl(m[1]);
  }
  const page = await getText(`https://www.instagram.com/reel/${code}/`);
  if (page) {
    const m = page.match(/<meta[^>]+property="og:video(?::secure_url)?"[^>]+content="([^"]+)"/);
    if (m) return unescapeUrl(m[1]);
  }
  return null;
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors(env) });
    }
    const { pathname, searchParams } = new URL(request.url);

    if (pathname === "/") {
      return json(env, 200, { status: "ok", service: "instagram-video-worker" });
    }
    if (pathname !== "/download") {
      return json(env, 404, { error: "Não encontrado." });
    }

    let link = searchParams.get("url") || "";
    if (request.method === "POST") {
      try {
        link = ((await request.json()).url || "").trim();
      } catch {
        link = "";
      }
    }
    const m = link.length <= 2000 ? link.match(SHORTCODE_RE) : null;
    if (!m) {
      return json(env, 400, { error: "Insira uma URL válida do Instagram." });
    }

    const videoUrl = await findVideoUrl(m[1]);
    let target;
    try {
      target = new URL(videoUrl || "");
    } catch {
      target = null;
    }
    if (!target || target.protocol !== "https:" || !ALLOWED_CDN.test(target.hostname)) {
      return json(env, 422, {
        error:
          "Não foi possível baixar. O vídeo pode ser privado, exigir login, " +
          "estar restrito ou a URL pode estar incorreta.",
      });
    }

    const upstream = await fetch(target, { headers: { "User-Agent": UA } });
    if (!upstream.ok || !upstream.body) {
      return json(env, 502, { error: "Falha ao obter o vídeo no Instagram." });
    }
    const headers = {
      "Content-Type": "video/mp4",
      "Content-Disposition": `attachment; filename="instagram_${m[1]}.mp4"`,
      ...cors(env),
    };
    const len = upstream.headers.get("content-length");
    if (len) headers["Content-Length"] = len;
    return new Response(upstream.body, { status: 200, headers });
  },
};
