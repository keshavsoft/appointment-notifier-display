import { Hono } from "hono";
import { serveStatic } from "@hono/node-server/serve-static";

const routeAliases = new Map([

  ["/", "/index.html"],
  ["/v1", "/v1/index.html"], ["/v1/", "/v1/index.html"],
  ["/v2", "/v2/index.html"], ["/v2/", "/v2/index.html"],
  ["/v3", "/v3/index.html"], ["/v3/", "/v3/index.html"],
  ["/v3/dr", "/v3/dr/index.html"], ["/v3/dr/", "/v3/dr/index.html"],
  ["/v3/display", "/v3/display/index.html"], ["/v3/display/", "/v3/display/index.html"],
  ["/v4", "/v4/index.html"], ["/v4/", "/v4/index.html"],
  ["/v4/dr", "/v4/dr/index.html"], ["/v4/dr/", "/v4/dr/index.html"],
  ["/v4/display", "/v4/display/index.html"], ["/v4/display/", "/v4/display/index.html"],
  ["/v4/mobile", "/v4/mobile/index.html"], ["/v4/mobile/", "/v4/mobile/index.html"],
  ["/v5", "/v5/index.html"], ["/v5/", "/v5/index.html"],
  ["/v5/dr", "/v5/dr/index.html"], ["/v5/dr/", "/v5/dr/index.html"],
  ["/v5/display", "/v5/display/index.html"], ["/v5/display/", "/v5/display/index.html"],
  ["/v5/mobile", "/v5/mobile/index.html"], ["/v5/mobile/", "/v5/mobile/index.html"],
  ["/v6", "/v6/index.html"], ["/v6/", "/v6/index.html"],
  ["/v6/dr", "/v6/dr/index.html"], ["/v6/dr/", "/v6/dr/index.html"],
  ["/v6/display", "/v6/display/index.html"], ["/v6/display/", "/v6/display/index.html"],
  ["/v6/mobile", "/v6/mobile/index.html"], ["/v6/mobile/", "/v6/mobile/index.html"],
  ["/ws-lab", "/ws-lab/index.html"], ["/ws-lab/", "/ws-lab/index.html"],
  ["/ws-lab/v4", "/ws-lab/v4/index.html"], ["/ws-lab/v4/", "/ws-lab/v4/index.html"],
  ["/ws-lab/v5", "/ws-lab/v5/index.html"], ["/ws-lab/v5/", "/ws-lab/v5/index.html"],
  ["/ws-lab/v6", "/ws-lab/v6/index.html"], ["/ws-lab/v6/", "/ws-lab/v6/index.html"],
  ["/tv", "/tv/index.html"], ["/tv/", "/tv/index.html"],
  ["/mobile", "/mobile/index.html"], ["/mobile/", "/mobile/index.html"],
  ["/desktop", "/desktop/index.html"], ["/desktop/", "/desktop/index.html"]
]);

export function createHttpApp() {
  const app = new Hono();

  app.use("*", async (context, next) => {
    context.header("X-Content-Type-Options", "nosniff");
    context.header("Cache-Control", "no-store");
    await next();
  });

  app.get("*", serveStatic({
    root: "./public",
    rewriteRequestPath: (path) => routeAliases.get(path) || path
  }));

  return app;
}
