import { defineConfig, loadEnv } from "vite";
import path from "node:path";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

function localApiPlugin() {
  return {
    name: "sieme-local-api",
    configureServer(server) {
      const env = loadEnv(server.config.mode, process.cwd(), "");
      for (const [k, v] of Object.entries(env)) {
        if (!process.env[k]) process.env[k] = v;
      }
      server.middlewares.use(async (req, res, next) => {
        if (req.url?.startsWith("/api/demo")) {
          const { default: handler } = await import("./api/demo.js");
          return handler(req, res);
        }
        if (req.url?.startsWith("/api/contact")) {
          const { default: handler } = await import("./api/contact.js");
          return handler(req, res);
        }
        if (req.url?.startsWith("/api/health")) {
          const { default: handler } = await import("./api/health.js");
          return handler(req, res);
        }
        return next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localApiPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(process.cwd(), "src"),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "react-vendor",
              test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/,
              priority: 30,
            },
            {
              name: "motion-vendor",
              test: /node_modules[\\/](framer-motion|motion|motion-dom|motion-utils)[\\/]/,
              priority: 20,
            },
            {
              name: "d3-vendor",
              test: /node_modules[\\/](d3|d3-.*|topojson-client|world-atlas)[\\/]/,
              priority: 20,
            },
          ],
        },
      },
    },
  },
});
