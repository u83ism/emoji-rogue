import { buildCatalogSections } from "../catalog/catalogEntries.js";
import {
	buildCatalogPages,
	type CatalogPage,
	findCatalogSectionStarts,
} from "./catalogPages.js";
import { buildLicensePages } from "./licensePages.js";
import { buildManualPages } from "./manualPages.js";
import type { PageLine } from "./pagination.js";

// Every text screen's pages, built once when the app starts: they don't
// change while it runs. The license text is the platform's to read (a
// file beside the CLI, bundled into the browser page).

export interface TextPages {
	readonly manual: readonly (readonly PageLine[])[];
	readonly catalog: readonly CatalogPage[];
	/** The first page of each catalog section, ascending. */
	readonly catalogSectionStarts: readonly number[];
	readonly license: readonly (readonly PageLine[])[];
}

export const buildTextPages = (licenseText: string): TextPages => {
	const catalog = buildCatalogPages(buildCatalogSections());
	return {
		manual: buildManualPages(),
		catalog,
		catalogSectionStarts: findCatalogSectionStarts(catalog),
		license: buildLicensePages(licenseText),
	};
};
