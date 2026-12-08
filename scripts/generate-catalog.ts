// Writes docs/catalog.md and its web page twin web/catalog.html from the
// game's own data tables (single source of truth). Run via
// `npm run docs:catalog`.
// catalog.test.ts / catalogHtml.test.ts enforce that the committed files
// match the generator's output, so a balance change without regeneration
// fails `npm test`.
import { writeFileSync } from "node:fs";
import {
	buildCatalogHtml,
	buildCatalogMarkdown,
	CATALOG_PAGE_FILES,
	JA_WORDING,
	LANGUAGES,
} from "../src/game/index.ts";

/* docs/catalog.md is the Japanese catalog; the in-game 図鑑 is in every language */
writeFileSync(
	"docs/catalog.md",
	buildCatalogMarkdown(JA_WORDING, JA_WORDING.catalogText.CATALOG_TEXT),
	"utf8",
);
for (const language of LANGUAGES) {
	writeFileSync(
		`web/${CATALOG_PAGE_FILES[language]}`,
		buildCatalogHtml(language),
		"utf8",
	);
}
console.log("docs/catalog.md and web/catalog*.html regenerated");
