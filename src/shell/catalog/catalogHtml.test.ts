import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LANGUAGES } from "../i18n/language.ts";
import { buildCatalogHtml, CATALOG_PAGE_FILES } from "./catalogHtml.ts";

describe("buildCatalogHtml", () => {
	it.each(
		LANGUAGES,
	)("matches the committed page for %s — regenerate with `npm run docs:catalog` if this fails", (language) => {
		/* normalize CRLF so a checkout with autocrlf can't fail the comparison */
		const committed = readFileSync(
			`web/${CATALOG_PAGE_FILES[language]}`,
			"utf8",
		).replaceAll("\r\n", "\n");
		expect(committed).toBe(buildCatalogHtml(language));
	});

	it("turns every Markdown section into a linked heading and its tables into HTML tables", () => {
		const html = buildCatalogHtml("ja");
		expect(html).toContain('<a href="#敵一覧">敵一覧</a>');
		expect(html).toContain('<h2 id="罠一覧">罠一覧</h2>');
		expect(html).toContain("<th>絵文字</th>");
		expect(html).toContain("<td>アクエーター</td>");
		expect(html).toContain("<code>s</code>");
		expect(html).not.toContain("|---|");
		expect(html).not.toContain("**");
	});

	it("writes each page in its language, linking to the others", () => {
		const html = buildCatalogHtml("en");
		expect(html).toContain('<html lang="en">');
		expect(html).toContain("<title>Catalog — emoji-rogue</title>");
		expect(html).toContain(
			'<a href="./catalog.html" hreflang="ja" lang="ja">日本語</a>',
		);
		expect(html).toContain(
			'<a href="./catalog.en.html" aria-current="page">English</a>',
		);
	});
});
