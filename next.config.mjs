import { mkdirSync, writeFileSync } from "node:fs";

// `next dev` uses its own folder (.next-dev) so running `npm run build` while the
// dev server is open can never corrupt the dev server's files (that caused
// intermittent "Internal Server Error" pages).
const isDev = process.env.NODE_ENV === "development";

// Every production build gets a version id. It is baked into the page code and also
// written to /version.json; the site compares the two and reloads itself when a
// newer version has been deployed (see components/UpdateChecker.tsx).
// created once per build (the config may be loaded by several build workers)
if (!isDev && !process.env.PURI_BUILD_ID) process.env.PURI_BUILD_ID = String(Date.now());
const BUILD_ID = isDev ? "dev" : process.env.PURI_BUILD_ID;
if (!isDev) {
  mkdirSync("public", { recursive: true });
  writeFileSync("public/version.json", JSON.stringify({ version: BUILD_ID }));
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: isDev ? ".next-dev" : ".next",
  // Static export: `npm run build` produces a plain `out/` folder that can be
  // hosted anywhere (GitHub Pages, Netlify, any web server).
  output: "export",
  trailingSlash: true,
  env: { NEXT_PUBLIC_BUILD_ID: BUILD_ID },
};

export default nextConfig;
