import { Hono } from "hono";
import { serveStatic } from "@hono/node-server/serve-static";

export function createHttpApp() {
  const app = new Hono();

  app.use("*", async (context, next) => {
    context.header("X-Content-Type-Options", "nosniff");
    context.header("Cache-Control", "no-store");
    await next();
  });

  app.use("/*", serveStatic({ root: "./public" }));

  return app;
}
