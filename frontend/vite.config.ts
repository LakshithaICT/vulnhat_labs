import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Dev-only API proxy target. Defaults to the backend's host port for someone
// running `npm run dev` on the host; overridable (e.g. to a Docker service
// name) via VITE_PROXY_TARGET. Not used by the production image — nginx
// handles proxying there.
const proxyTarget = process.env.VITE_PROXY_TARGET ?? "http://localhost:18188";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: proxyTarget,
        changeOrigin: true,
        // Strip /api like nginx does in prod (proxy_pass with trailing slash).
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
      "/lab-proxy": {
        target: "http://localhost",
        changeOrigin: true,
        ws: true,
      },
    },
  },
});
