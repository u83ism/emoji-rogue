import { writeFileSync } from "node:fs";
import { buildGlossaryMarkdown } from "../src/shell/i18n/glossary.ts";

// Writes docs/glossary.md from the languages' name tables (`npm run
// docs:glossary`). glossary.test.ts fails while the committed file is stale.

writeFileSync("docs/glossary.md", buildGlossaryMarkdown(), "utf8");
console.log("docs/glossary.md regenerated");
