const ROUTES = {
  "/api/me": () => import("../api/me.js"),
  "/api/reviews": () => import("../api/reviews.js"),
  "/api/photos": () => import("../api/photos.js"),
};

const MAX_BODY = 2_500_000;

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY) {
        reject(Object.assign(new Error("too_large"), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

async function toRequest(req) {
  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (value == null) continue;
    headers.set(key, Array.isArray(value) ? value.join(",") : value);
  }
  const method = req.method || "GET";
  const body = method === "GET" || method === "HEAD" ? undefined : await readBody(req);
  return new Request(`http://127.0.0.1${req.url}`, { method, headers, body });
}

async function writeResponse(res, response) {
  res.statusCode = response.status;
  response.headers.forEach((value, key) => res.setHeader(key, value));
  const buffer = Buffer.from(await response.arrayBuffer());
  res.end(buffer);
}

export function sabaiApiPlugin() {
  const mount = (server) => {
    server.middlewares.use(async (req, res, next) => {
      const path = (req.url || "").split("?")[0];
      const load = ROUTES[path];
      if (!load) return next();
      try {
        const mod = await load();
        const method = (req.method || "GET").toUpperCase();
        const handler = mod[method];
        if (typeof handler !== "function") {
          res.statusCode = 405;
          res.end("Method not allowed");
          return;
        }
        const request = await toRequest(req);
        const response = await handler(request);
        await writeResponse(res, response);
      } catch (error) {
        const status = error?.status === 413 ? 413 : 500;
        res.statusCode = status;
        res.setHeader("content-type", "application/json; charset=utf-8");
        res.end(JSON.stringify({ error: status === 413 ? "too_large" : "server_error" }));
      }
    });
  };
  return {
    name: "sabai-api",
    configureServer: mount,
    configurePreviewServer: mount,
  };
}
