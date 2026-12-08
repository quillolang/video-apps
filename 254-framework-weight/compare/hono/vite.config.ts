import devServer from "@hono/vite-dev-server";
import { defineConfig } from "vite";

// Change the import to use your runtime specific build
import build from "@hono/vite-build/node";

export default defineConfig(({ mode }) => {
  if (mode === "client")
    return {
      esbuild: {
        jsxImportSource: "hono/jsx/dom", // Optimized for hono/jsx/dom
      },
      build: {
        rollupOptions: {
          input: "./src/client.tsx",
          output: {
            entryFileNames: "static/client.js",
          },
        },
      },
    };

  return {
    plugins: [
      build({
        entry: "src/index.tsx",
        staticRoot: "./dist",
        // The plugin's own ending is serve({ fetch, port: 3000 }): a fixed port, on every interface.
        // This ending reads PORT and listens on 127.0.0.1.
        entryContentAfterHooks: [
          (appName) =>
            `import { serve } from '@hono/node-server'\n` +
            `serve({ fetch: ${appName}.fetch, port: Number(process.env.PORT ?? 3000), hostname: '127.0.0.1' })`,
        ],
      }),
      devServer({
        entry: "src/index.tsx",
      }),
    ],
  };
});
