import { Box } from "ink";
import { render } from "ink-testing-library";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { formatSeedNotice } from "../../i18n/ja/systemMessages.ts";
import { JA_WORDING } from "../../i18n/wording.ts";
import type { Screen } from "../screenTypes.ts";
import { buildTextPages } from "./textPages.ts";
import { type PageFrame, renderTextPage } from "./textPageView.tsx";

const pages = buildTextPages("Copyright (c) 2026 someone", JA_WORDING);
const frame: PageFrame = { width: 80, height: 24, terminalProfile: "standard" };

const frameOf = (node: ReactNode): string => {
	// render() takes an element, and renderTextPage gives back any node.
	const view = render(<Box>{node}</Box>);
	const text = view.lastFrame() ?? "";
	view.unmount();
	return text;
};
const show = (screen: Screen, seed?: number): string =>
	frameOf(renderTextPage(screen, pages, frame, seed, JA_WORDING));

describe("renderTextPage", () => {
	it("draws nothing for a screen that is not a text page", () => {
		expect(
			renderTextPage({ kind: "playing" }, pages, frame, 1, JA_WORDING),
		).toBeUndefined();
	});

	it("titles the manual, the license and the catalog cover", () => {
		expect(show({ kind: "manual", page: 0, returnTo: "title" })).toContain(
			"操作方法",
		);
		expect(show({ kind: "license", page: 0 })).toContain("ライセンス");
		expect(
			show({ kind: "catalog-cover", cursor: 0, returnTo: "title" }),
		).toContain("図鑑");
	});

	it("ends the manual's last page with the seed only when opened mid-run", () => {
		const lastPage = pages.manual.length - 1;
		const seedLine = formatSeedNotice(4242);
		expect(
			show({ kind: "manual", page: lastPage, returnTo: "playing" }, 4242),
		).toContain(seedLine);
		expect(
			show({ kind: "manual", page: lastPage, returnTo: "title" }, 4242),
		).not.toContain(seedLine);
	});

	it("names a catalog page's section in its title", () => {
		const firstPage = pages.catalog[0];
		expect(show({ kind: "catalog", page: 0, returnTo: "title" })).toContain(
			`図鑑: ${firstPage?.sectionTitle}`,
		);
	});
});
