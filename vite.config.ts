import path from "node:path";
import { pathToFileURL } from "node:url";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

function localApiPlugin(env: Record<string, string>) {
  return {
    name: "local-api-chat",
    configureServer(server: any) {
      Object.assign(process.env, env);

      server.middlewares.use("/api/chat", async (req: any, res: any, next: any) => {
        if (req.method !== "POST") {
          next();
          return;
        }

        try {
          const bodyText = await new Promise<string>((resolve, reject) => {
            let raw = "";

            req.on("data", (chunk: string | Uint8Array) => {
              raw += chunk.toString();
            });
            req.on("end", () => resolve(raw));
            req.on("error", reject);
          });

          req.body = bodyText ? JSON.parse(bodyText) : {};

          const handlerModule = await import(
            `${pathToFileURL(path.resolve("api/chat.js")).href}?t=${Date.now()}`
          );
          const handler = handlerModule.default;

          res.status = (code: number) => {
            res.statusCode = code;
            return res;
          };
          res.json = (payload: unknown) => {
            if (!res.headersSent) {
              res.setHeader("Content-Type", "application/json");
            }
            res.end(JSON.stringify(payload));
            return res;
          };

          await handler(req, res);
        } catch (error) {
          const message = error instanceof Error ? error.message : "Unknown error";

          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader("Content-Type", "application/json");
          }

          res.end(
            JSON.stringify({
              error: "Local API middleware error",
              details: message,
            })
          );
        }
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "");

  return {
    plugins: [react(), localApiPlugin(env)],
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            'three': ['three', 'three-stdlib'],
            'react-three': ['@react-three/fiber', '@react-three/drei'],
            'gsap': ['gsap'],
            'vendor': ['react', 'react-dom', 'react-router-dom']
          }
        }
      },
      chunkSizeWarningLimit: 1000,
      minify: 'terser',
      terserOptions: {
        compress: {
          drop_console: true,
          drop_debugger: true
        }
      }
    },
    optimizeDeps: {
      include: ['three', 'gsap', 'lenis']
    }
  };
});
