// Writes docs/catalog.md and its web page twin web/catalog.html from the
// game's own data tables (single source of truth). Run via
// `npm run docs:catalog`.
// catalog.test.ts / catalogHtml.test.ts enforce that the committed files
// match the generator's output, so a balance change without regeneration
// fails `npm test`.
import { writeFileSync } from "node:fs";
import { buildCatalogHtml, buildCatalogMarkdown } from "../src/game/index.js";

writeFileSync("docs/catalog.md", buildCatalogMarkdown(), "utf8");
writeFileSync("web/catalog.html", buildCatalogHtml(), "utf8");
console.log("docs/catalog.md and web/catalog.html regenerated");
