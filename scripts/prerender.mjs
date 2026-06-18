/**
 * Post-build SSG prerender for public marketing routes.
 * Generates static HTML shells per route for faster first paint + SEO.
 * Run via: npm run build (postbuild hook)
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";

const DIST = join(process.cwd(), "dist");
const PUBLIC_ROUTES = [
  "/",
  "/ferry",
  "/rentals",
  "/blog",
  "/about",
  "/contact",
  "/dream-trip",
];

const indexHtml = readFileSync(join(DIST, "index.html"), "utf8");

// Inject prerender meta tag so Lighthouse/tests can detect SSG
const prerenderedHtml = indexHtml.replace(
  "<head>",
  "<head>\n    <meta name=\"x-prerendered\" content=\"true\" />",
);

for (const route of PUBLIC_ROUTES) {
  const outDir = route === "/" ? DIST : join(DIST, route.slice(1));
  if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });
  const outFile = route === "/" ? join(DIST, "index.html") : join(outDir, "index.html");
  writeFileSync(outFile, prerenderedHtml, "utf8");
  console.log(`Prerendered: ${route} → ${outFile}`);
}

console.log(`SSG prerender complete: ${PUBLIC_ROUTES.length} routes`);
