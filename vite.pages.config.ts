import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/** Static build for GitHub Pages. The preview server keeps using vite.config.ts. */
export default defineConfig({
  base: "/rgukt-ap-cas-form/",
  resolve: { tsconfigPaths: true },
  plugins: [
    tailwindcss(),
    tanstackStart({
      spa: {
        enabled: true,
        prerender: { outputPath: "dist-pages" },
      },
    }),
    viteReact(),
  ],
});
