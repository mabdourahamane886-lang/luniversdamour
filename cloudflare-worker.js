import chat from "./api/chat.js";
import analyzeMessage from "./api/analyze-message.js";
import conversations from "./api/conversations.js";
import generate from "./api/generate.js";
import health from "./api/health.js";
import image from "./api/image.js";
import me from "./api/me.js";
import quiz from "./api/quiz.js";
import usage from "./api/usage.js";
import adminSettings from "./api/admin/settings.js";
import adminStats from "./api/admin/stats.js";
import adminUsers from "./api/admin/users.js";

const handlers = {
  "/api/chat": chat,
  "/api/chat.js": chat,
  "/api/analyze-message": analyzeMessage,
  "/api/analyze-message.js": analyzeMessage,
  "/api/conversations": conversations,
  "/api/conversations.js": conversations,
  "/api/generate": generate,
  "/api/generate.js": generate,
  "/api/health": health,
  "/api/health.js": health,
  "/api/image": image,
  "/api/image.js": image,
  "/api/me": me,
  "/api/me.js": me,
  "/api/quiz": quiz,
  "/api/quiz.js": quiz,
  "/api/usage": usage,
  "/api/usage.js": usage,
  "/api/admin/settings": adminSettings,
  "/api/admin/settings.js": adminSettings,
  "/api/admin/stats": adminStats,
  "/api/admin/stats.js": adminStats,
  "/api/admin/users": adminUsers,
  "/api/admin/users.js": adminUsers
};

const redirects = {
  "/experience": "/mon-espace",
  "/experience.html": "/mon-espace",
  "/app": "/amour-ai",
  "/app/": "/amour-ai",
  "/app/index.html": "/amour-ai",
  "/amour-ai-dashboard": "/amour-ai",
  "/amour-ai-dashboard.html": "/amour-ai"
};

// Mêmes en-têtes que vercel.json : garder les deux fichiers identiques.
const securityHeaders = {
  "Content-Security-Policy": "default-src 'self'; script-src 'self'; style-src 'self'; style-src-attr 'unsafe-inline'; img-src 'self' data: https:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "SAMEORIGIN",
  "Permissions-Policy": "microphone=(self), camera=(), geolocation=()"
};

// Seul dist/ est publié. Les pages y sont rangées sous la forme /messages.html.
function assetPath(pathname) {
  if (pathname === "/") return "/index.html";
  return /\.[a-z0-9]+$/i.test(pathname) ? pathname : `${pathname}.html`;
}

function cleanPath(pathname) {
  if (redirects[pathname]) return redirects[pathname];
  let clean = pathname.replace(/\/{2,}/g, "/");
  if (clean.length > 1) clean = clean.replace(/\/+$/, "") || "/";
  if (clean.endsWith(".html")) clean = clean.slice(0, -5).replace(/\/index$/, "/") || "/";
  return clean;
}

function requestHeaders(request) {
  const headers = {};
  for (const [key, value] of request.headers.entries()) {
    headers[key.toLowerCase()] = value;
  }
  const forwarded = request.headers.get("x-forwarded-for") || request.headers.get("cf-connecting-ip");
  if (forwarded) headers["x-forwarded-for"] = forwarded;
  return headers;
}

function createNodeLikeRequest(request, bodyText) {
  const headers = requestHeaders(request);
  const url = new URL(request.url);
  return {
    method: request.method,
    headers,
    body: bodyText,
    query: Object.fromEntries(url.searchParams.entries()),
    socket: {
      remoteAddress: request.headers.get("cf-connecting-ip") || ""
    },
    url: request.url
  };
}

function createNodeLikeResponse() {
  let statusCode = 200;
  let finishedBody = null;
  const headers = new Headers();

  const response = {
    setHeader(name, value) {
      headers.set(name, Array.isArray(value) ? value.join(", ") : String(value));
      return response;
    },
    status(code) {
      statusCode = Number(code) || 200;
      return response;
    },
    json(body) {
      headers.set("Content-Type", "application/json; charset=utf-8");
      finishedBody = JSON.stringify(body);
      return response;
    },
    end(body = "") {
      finishedBody = body == null ? "" : body;
      return response;
    },
    getResponse() {
      let body = finishedBody;
      if (body && typeof body !== "string" && !(body instanceof Uint8Array)) {
        body = String(body);
      }
      return new Response(body ?? "", { status: statusCode, headers });
    }
  };

  return response;
}

async function handleApi(request, handler) {
  const bodyText =
    request.method === "GET" || request.method === "HEAD"
      ? ""
      : await request.clone().text();

  const nodeRequest = createNodeLikeRequest(request, bodyText);
  const nodeResponse = createNodeLikeResponse();

  await handler(nodeRequest, nodeResponse);
  return nodeResponse.getResponse();
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const apiPath = url.pathname.replace(/\/+$/, "") || "/";

    const handler = handlers[apiPath];
    if (handler) {
      try {
        return await handleApi(request, handler);
      } catch (error) {
        console.error("worker_api_error", apiPath, error);
        return new Response(
          JSON.stringify({
            error: {
              code: "INTERNAL_ERROR",
              message: "Une erreur interne est survenue."
            }
          }),
          {
            status: 500,
            headers: { "Content-Type": "application/json; charset=utf-8" }
          }
        );
      }
    }

    const clean = cleanPath(url.pathname);
    if (clean !== url.pathname) {
      // Adresse construite à partir du site lui-même : jamais de redirection vers un autre domaine.
      return new Response(null, { status: 308, headers: { Location: clean + url.search } });
    }

    const load = (pathname) => env.ASSETS.fetch(new Request(new URL(pathname, url.origin), {
      method: request.method === "HEAD" ? "HEAD" : "GET",
      headers: request.headers
    }));

    let asset = url.pathname.startsWith("/api/") ? null : await load(assetPath(url.pathname));
    let status = asset?.status;
    if (!asset || status === 404) {
      asset = await load("/404.html");
      status = 404;
    }

    const headers = new Headers(asset.headers);
    for (const [name, value] of Object.entries(securityHeaders)) headers.set(name, value);
    if (url.pathname.startsWith("/assets/") && status === 200) {
      headers.set("Cache-Control", "public, max-age=31536000, immutable");
    }
    return new Response(asset.body, { status, headers });
  }
};
