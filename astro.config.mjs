import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

const site = process.env.SITE_URL || "https://fadinammour.github.io";
const base = process.env.BASE_PATH || "/yoga-website";

export default defineConfig({
  site,
  base,
  output: "static",
  trailingSlash: "always",
  vite: {
    plugins: [tailwindcss()],
  },
});
