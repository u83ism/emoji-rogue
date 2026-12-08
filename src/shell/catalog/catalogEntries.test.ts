import { describe, expect, it } from "vitest";
import {
	ENEMY_KIND_VALUES,
	ITEM_KIND_VALUES,
	TRAP_KIND_VALUES,
} from "../../game/events.ts";
import { JA_WORDING, WORDINGS } from "../i18n/wording.ts";
import { buildCatalogMarkdown } from "./catalog.ts";
import {
	buildCatalogSections,
	parseCatalogSections,
} from "./catalogEntries.ts";

describe("parseCatalogSections", () => {
	it("splits a section into its paragraphs and one entry per table row", () => {
		const markdown = [
			"# title",
			"",
			"## 敵一覧",
			"",
			"intro",
			"",
			"| 絵文字 | 名前 | レベル | 備考 | 習性 |",
			"|---|---|---|---|---|",
			"| 🧟 | ゾンビ | 2 |  | 追ってくる |",
		].join("\n");
		expect(
			parseCatalogSections(
				markdown,
				JA_WORDING.catalogText.CATALOG_TEXT.reading,
			),
		).toEqual([
			{
				title: "敵",
				paragraphs: ["intro"],
				entries: [
					{
						glyph: "🧟",
						name: "ゾンビ",
						fields: ["レベル 2"],
						description: "追ってくる",
					},
				],
			},
		]);
	});

	it("leaves the glyph undefined for a table without an emoji column", () => {
		const markdown = [
			"## 罠一覧",
			"| 名前 | 出現 |",
			"|---|---|",
			"| 落とし穴 | 常に |",
		].join("\n");
		const [section] = parseCatalogSections(
			markdown,
			JA_WORDING.catalogText.CATALOG_TEXT.reading,
		);
		expect(section?.entries[0]).toEqual({
			glyph: undefined,
			name: "落とし穴",
			fields: ["出現 常に"],
			description: undefined,
		});
	});
});

describe("buildCatalogSections", () => {
	it("has every enemy, item and trap of the game, from docs/catalog.md's document", () => {
		const sections = buildCatalogSections(
			JA_WORDING,
			JA_WORDING.catalogText.CATALOG_TEXT,
		);
		const countOf = (title: string): number =>
			sections.find((section) => section.title === title)?.entries.length ?? 0;
		expect(sections.map((section) => section.title)).toEqual([
			"敵",
			"アイテム",
			"武器",
			"防具",
			"罠",
		]);
		expect(countOf("敵")).toBe(ENEMY_KIND_VALUES.length);
		expect(countOf("アイテム")).toBe(ITEM_KIND_VALUES.length);
		expect(countOf("罠")).toBe(TRAP_KIND_VALUES.length);
	});
});

describe("buildCatalogSections in another language", () => {
	it("reads the English document into the same sections and entries, all in English", () => {
		const { en } = WORDINGS;
		const sections = buildCatalogSections(en, en.catalogText.CATALOG_TEXT);
		expect(sections.map((section) => section.title)).toEqual([
			"Monsters",
			"Items",
			"Weapons",
			"Armor",
			"Traps",
		]);
		expect(sections[0]?.entries).toHaveLength(ENEMY_KIND_VALUES.length);
		expect(sections[1]?.entries[0]?.description).toMatch(/^[A-Z]/);
		expect(buildCatalogMarkdown(en, en.catalogText.CATALOG_TEXT)).not.toMatch(
			/[\u3040-\u30ff\u4e00-\u9fff]/,
		);
	});
});

describe("buildCatalogSections in Chinese", () => {
	it("reads both Chinese documents into the same sections and entries, with no kana", () => {
		for (const language of ["zh-Hans", "zh-Hant"] as const) {
			const wording = WORDINGS[language];
			const sections = buildCatalogSections(
				wording,
				wording.catalogText.CATALOG_TEXT,
			);
			expect(sections).toHaveLength(5);
			expect(sections[0]?.entries).toHaveLength(ENEMY_KIND_VALUES.length);
			expect(sections[1]?.entries).toHaveLength(ITEM_KIND_VALUES.length);
			expect(sections[4]?.entries).toHaveLength(TRAP_KIND_VALUES.length);
			expect(
				buildCatalogMarkdown(wording, wording.catalogText.CATALOG_TEXT),
			).not.toMatch(/[\u3040-\u30ff]/);
		}
	});
});
