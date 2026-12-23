import { defineConfig } from "vite";
import { sabaiApiPlugin } from "./server/vite-api.js";

export default defineConfig({
  plugins: [sabaiApiPlugin()],
  server: {
    host: "127.0.0.1",
    port: 4173,
  },
  preview: {
    host: "127.0.0.1",
    port: 4173,
  },
  ssr: {
    external: ["@electric-sql/pglite", "pg"],
  },
});
