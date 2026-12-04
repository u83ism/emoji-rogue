// Writes docs/function-inventory.md: every named function under src/, classified
// pure / effect by its body, grouped by leading verb, with its declared return type.
// Run by the review-function-names skill (`npm run docs:functions`).

import { execSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import {
	collectFunctionInventory,
	type FunctionEntry,
} from "./function-inventory/classify.ts";

const OUTPUT = "docs/function-inventory.md";
/** .claude/rules/functional-style.md's effect verbs. */
const EFFECT_VERBS = [
	"fetch",
	"load",
	"read",
	"query",
	"save",
	"create",
	"update",
	"delete",
	"write",
	"send",
	"emit",
	"perform",
	"leave",
];
/** Verbs retired on 2026-12-04 (functional-style.md): they say nothing about what comes back. */
const RETIRED_VERBS = ["apply", "resolve"];
const EFFECT_VERDICTS = new Set(["副作用", "副作用(間接)"]);

const verbOf = (name: string): string =>
	/^[A-Z]/.test(name)
		? "(コンポーネント名)"
		: (name.match(/^[a-z]+/)?.[0] ?? name);

/** Why a name disagrees with .claude/rules/functional-style.md, or "" when it agrees. */
const findMismatch = (entry: FunctionEntry): string => {
	const verb = verbOf(entry.name);
	if (RETIRED_VERBS.includes(verb))
		return `${verb}は使わない(戻り値が分からない)`;
	/* React requires hooks to be named use*, whatever they touch */
	if (verb === "use") return "";
	const effectVerb = EFFECT_VERBS.includes(verb);
	if (effectVerb && entry.verdict === "純粋") return "副作用の動詞なのに純粋";
	if (!effectVerb && EFFECT_VERDICTS.has(entry.verdict))
		return "副作用なのに副作用の動詞でない";
	if (
		entry.returnType === "GameState" &&
		!/^derive.*State|^build.*GameState$/.test(entry.name)
	) {
		return "GameStateを返すのにderive…State/build…GameStateでない";
	}
	return "";
};

const countVerdicts = (entries: readonly FunctionEntry[]): string => {
	const counts = new Map<string, number>();
	for (const entry of entries)
		counts.set(entry.verdict, (counts.get(entry.verdict) ?? 0) + 1);
	return [...counts].map(([verdict, count]) => `${verdict}${count}`).join("・");
};

const formatDocument = (
	entries: readonly FunctionEntry[],
	commit: string,
): string => {
	/* a lookup table's entry is keyed by a kind's name (`vampire`), not named as a function */
	const isTableEntry = (entry: FunctionEntry): boolean =>
		entry.scope.startsWith("表の項目");
	const named = entries.filter((entry) => !isTableEntry(entry));
	const tableEntries = entries.filter(isTableEntry);
	const mismatches = named.filter((entry) => findMismatch(entry) !== "");
	const byVerb = new Map<string, FunctionEntry[]>();
	for (const entry of named)
		byVerb.set(verbOf(entry.name), [
			...(byVerb.get(verbOf(entry.name)) ?? []),
			entry,
		]);
	const verbs = [...byVerb].sort(
		(verbA, verbB) =>
			verbB[1].length - verbA[1].length || verbA[0].localeCompare(verbB[0]),
	);
	/** A return type inside a table cell: `|` would end the cell. */
	const typeCell = (entry: FunctionEntry): string =>
		`\`${(entry.returnType || "-").replaceAll("|", "\\|")}\``;
	const link = (entry: FunctionEntry): string =>
		`[${entry.file}:${entry.line}](../${entry.file}#L${entry.line})`;
	const row = (entry: FunctionEntry): string =>
		`| \`${entry.name}\` | ${entry.verdict} | ${entry.evidence} | ${typeCell(entry)} | ${entry.scope} | ${link(entry)} |`;
	return [
		"# 関数名の棚卸し",
		"",
		`\`src/\`のテスト以外の、名前の付いた関数を全部集め、名前ではなく本体の中身で「純粋/副作用あり」に分けた一覧。命名の規約(\`.claude/rules/functional-style.md\`)を見直す材料。**生成物なので手で直さない**(\`npm run docs:functions\`、\`review-function-names\`スキル)。コミット ${commit} 時点。`,
		"",
		"## 判定の仕方",
		"",
		"| 判定 | 意味 |",
		"|---|---|",
		"| 副作用 | 本体で外の世界に触れる: `Math.random`・`Date.now`・`new Date()`・引数なしの`createRng()`・`node:fs`など・`process`・`console`・タイマー・`window`など |",
		"| 副作用(間接) | 自分では触れないが、副作用の関数を名前で呼んでいる |",
		"| フック | Reactのフック(`use*`)を呼ぶ。画面の状態を持つ |",
		"| 画面の状態 | Reactの状態を更新する(`setX`)だけ。外の世界には触れないので、副作用の動詞は要らない(2026-12-04本人決定) |",
		"| 外側を書き換え | 自分の外で宣言された変数・オブジェクトに代入している(閉包の中の状態など) |",
		"| 純粋 | 上のどれも無い |",
		"",
		"- 「名前」は`const x = () => …`・`function`・オブジェクトのメソッドの名前。無名のコールバックは含まない。関数の中の関数は「内側(外の関数名)」",
		"- 動詞は名前の先頭の小文字の並び(`deriveLevelUpState`→`derive`)。大文字で始まるものはコンポーネント名",
		"- 戻り値の型は、書かれているときだけ(`-`は推論任せ)",
		"- 型が`Record<…>`の対照表(`ON_HIT_EFFECTS`など)の中の関数は「表の項目」。名前は種類の名前(`vampire`)で関数の名前ではないので、規約との照合と動詞の集計から外し、別の節に載せる",
		"",
		"**限界**: 引数で渡された物のメソッド越しの副作用(`platform.saveGame(…)`)は追えない(名前で呼ぶ関数だけをたどる)。ただし型が`NodeJS.`の引数(`stdout: NodeJS.WriteStream`)は外の資源として、中身を読むだけで副作用と見る。引数の中身の書き換えは代入の形でしか見ない(`push`などは見ない)。同じ名前の関数が複数あるときは、どれか1つが副作用なら「間接」にする",
		"",
		"## 全体",
		"",
		`全${entries.length}個。${countVerdicts(entries)}。`,
		"",
		`## 規約との食い違い(${mismatches.length})`,
		"",
		"| 名前 | 食い違い | 判定 | 戻り値 | 場所 |",
		"|---|---|---|---|---|",
		...mismatches.map(
			(entry) =>
				`| \`${entry.name}\` | ${findMismatch(entry)} | ${entry.verdict} | ${typeCell(entry)} | ${link(entry)} |`,
		),
		"",
		"## 動詞ごとの数",
		"",
		"| 動詞 | 個数 | 内訳 |",
		"|---|---|---|",
		...verbs.map(
			([verb, list]) =>
				`| \`${verb}\` | ${list.length} | ${countVerdicts(list)} |`,
		),
		"",
		`## 表の項目(${tableEntries.length})`,
		"",
		"| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |",
		"|---|---|---|---|---|---|",
		...tableEntries.map(row),
		"",
		"## 一覧(動詞ごと)",
		...verbs.flatMap(([verb, list]) => [
			"",
			`### \`${verb}\` (${list.length})`,
			"",
			"| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |",
			"|---|---|---|---|---|---|",
			...[...list]
				.sort(
					(entryA, entryB) =>
						entryA.verdict.localeCompare(entryB.verdict) ||
						entryA.name.localeCompare(entryB.name),
				)
				.map(row),
		]),
		"",
	].join("\n");
};

const commit = execSync("git rev-parse --short HEAD", {
	encoding: "utf8",
}).trim();
const entries = collectFunctionInventory(".");
writeFileSync(OUTPUT, formatDocument(entries, commit));
console.log(
	`inventory-functions: ${entries.length} functions → ${OUTPUT} (${countVerdicts(entries)})`,
);
