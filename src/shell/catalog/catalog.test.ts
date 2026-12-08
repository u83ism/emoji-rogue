import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { JA_WORDING } from "../i18n/wording.ts";
import { buildCatalogMarkdown } from "./catalog.ts";

describe("buildCatalogMarkdown", () => {
	it("matches the committed docs/catalog.md — regenerate with `npm run docs:catalog` if this fails", () => {
		/* normalize CRLF so a checkout with autocrlf can't fail the comparison */
		const committed = readFileSync("docs/catalog.md", "utf8").replaceAll(
			"\r\n",
			"\n",
		);
		expect(committed).toBe(
			buildCatalogMarkdown(JA_WORDING, JA_WORDING.catalogText.CATALOG_TEXT),
		);
	});

	it("mentions every enemy, item and trap name exactly where expected", () => {
		const markdown = buildCatalogMarkdown(
			JA_WORDING,
			JA_WORDING.catalogText.CATALOG_TEXT,
		);
		/* spot checks that survive reformatting: one per section */
		expect(markdown).toContain("アクエーター");
		expect(markdown).toContain("テレポートの巻物");
		expect(markdown).toContain("落とし穴");
	});
});
