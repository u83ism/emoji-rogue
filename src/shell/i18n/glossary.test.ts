import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ENEMY_KIND_VALUES } from "../../game/events.ts";
import { buildGlossaryMarkdown } from "./glossary.ts";

describe("buildGlossaryMarkdown", () => {
	it("matches the committed docs/glossary.md — regenerate with `npm run docs:glossary` if this fails", () => {
		/* normalize CRLF so a checkout with autocrlf can't fail the comparison */
		const committed = readFileSync("docs/glossary.md", "utf8").replaceAll(
			"\r\n",
			"\n",
		);
		expect(committed).toBe(buildGlossaryMarkdown());
	});

	it("lists every monster with its names and where its English came from", () => {
		const markdown = buildGlossaryMarkdown();
		expect(markdown).toContain(
			"| `yeti` | クマ | bear | 熊 | 熊 | 日本語版の改名(絵文字に合わせた、本人決定)をAIが英訳 |",
		);
		expect(markdown).toContain(
			"| `zombie` | ゾンビ | zombie | 僵尸 | 殭屍 | 本家5.4の名前 |",
		);
		for (const kind of ENEMY_KIND_VALUES) {
			expect(markdown).toContain(`| \`${kind}\` |`);
		}
	});
});
