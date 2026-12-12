import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Builds src/shell/i18n/zh-hant/ (Traditional Chinese, Taiwan usage) from
// src/shell/i18n/zh-hans/ (Simplified): every character through CHARACTERS,
// then the words Taiwan says differently through WORDS. A Simplified-only
// character left out of CHARACTERS stops the script, so a new word in the
// Simplified files can't slip through unconverted. Run with
// `npm run i18n:zh-hant` after changing zh-hans/, then
// read the diff: the result is Claude's translation, like zh-hans/ itself.

const SOURCE = join(import.meta.dirname, "../src/shell/i18n/zh-hans");
const TARGET = join(import.meta.dirname, "../src/shell/i18n/zh-hant");

/** Simplified → Traditional, as pairs of characters; a character not listed is the same in both. */
// biome-ignore format: a long run of pairs
const CHARACTER_PAIRS =
	"蓝藍红紅黄黃绿綠纹紋银銀罗羅兰蘭玛瑪变變钻鑽锗鍺岗崗缟縞榄欖宝寶锑銻钽鉭矿礦锆鋯鳄鱷轻輕桦樺樱櫻乌烏叶葉铁鐵枫楓杨楊云雲马馬铝鋁铍鈹铜銅铅鉛镁鎂镍鎳镴鑞铂鉑钢鋼硅矽锡錫钛鈦钨鎢锌鋅" +
	"药藥写寫着著卷捲轴軸鉴鑑气氣体體兽獸夹夾传傳镖鏢锈鏽蚀蝕这這里裡没沒楼樓无無挡擋护護觉覺处處个個颜顏侧側阵陣线線条條边邊转轉后後闪閃过過飞飛动動时時间間来來" +
	"点點伤傷发發现現随隨读讀远遠疯瘋声聲捡撿层層痒癢闻聞数數显顯减減袭襲围圍敌敵夺奪门門种種击擊对對带帶开開饿餓币幣么麼装裝备備御禦弹彈贯貫缕縷烟煙乱亂让讓龙龍复復" +
	"见見级級隐隱东東别別烧燒双雙虚虛视視头頭晕暈冻凍于於弃棄还還键鍵继繼续續险險阳陽从從运運宫宮归歸跻躋选選乡鄉战戰价價卖賣获獲会會计計记記录錄标標题題结結" +
	"尸屍盗盜贼賊宁寧蝎蠍鸸鴯鹋鶓驴驢狮獅鹫鷲蝇蠅拟擬疗療粮糧苹蘋图圖饱飽强強侦偵测測潜潛电電牵牽唤喚报報驱驅与與维維饰飾灵靈识識钉釘锤錘长長剑劍环環镶鑲鳞鱗锁鎖" +
	"饥飢难難余餘诅詛掷擲脚腳涌湧静靜锐銳经經满滿内內惨慘响響彻徹尽盡两兩须須脱脫挥揮样樣飘飄当當输輸请請换換连連启啟档檔将將删刪损損坏壞吗嗎暂暫进進调調择擇" +
	"浏瀏绘繪编編辑輯览覽决決几幾验驗础礎据據该該约約荡蕩状狀态態邻鄰仅僅阶階习習较較触觸离離达達贪貪纵縱横橫喷噴墙牆败敗坚堅尝嘗试試积積伪偽斗鬥张張费費听聽舍捨观觀扰擾实實际際叠疊们們冲衝携攜语語译譯丢丟关關闭閉旧舊盘盤确確说說许許证證页頁类類画畫并並断斷认認游遊戏戲则則机機项項汉漢为為终終缩縮号號够夠称稱设設";

const CHARACTERS: ReadonlyMap<string, string> = new Map(
	Array.from({ length: CHARACTER_PAIRS.length / 2 }, (_, index) => [
		CHARACTER_PAIRS.charAt(index * 2),
		CHARACTER_PAIRS.charAt(index * 2 + 1),
	]),
);

/**
 * The characters written the same in both, checked by hand once
 * (2026-12-09): a character in neither list stops the script, so a new one
 * gets looked at instead of passing through as Simplified.
 */
// biome-ignore format: one long run of characters
const SAME_IN_BOTH = new Set(
	"呼占只版相同勿搬表骰越隔判基追概率置堆配家醒野限段直修拾旦碰徒比例否百注低何特殊朝倍它反及婪位且距遇抵抗功永久若期重硬累超耗亡探瓶算浪枚才站各糕愈幅延因靠制事旁像平承程言外均由勇光日回窗保琥珀色海黑棕透明深青米金灰品橙粉格子花紫褐橘玉松石朱白瑙水晶髓祖母岩榴翡翠氪月曜蛋珍珠橄虎眼塔菲梨木竹榕雪桃砂柏山茱萸浮榆桉落杉冬栗心熊果橡柿核檀柚胡斑骨的戒指魔杖未定陷坑箭矢阱催眠捕送毒神秘有向下梯上正在空中法使用去路被住了符忽然得自己身另一次元脖感到刺痛五六旋消失前道根尖擦耳火甲跳非常口渴加快流逝慢背包踩但射受害房亮起通即暗狂笑想要化成喝息瞬怪很就鼻食物味知那件值示麻吸走生命力少股量周人倒仍奇妙攻造打第德地面始不昏偷遭什也立刻防降投出穿之作再混焰偏躲照把拉恢速度漂效睛又能看等提升形西原掉似乎入手幻退停止行弱最大凝目眩性合是抓死巨竭而放握安吧按任意查排榜冒所持恭喜你迷活者列故利全部高准士公售返名分字局僵蝙蝠芙蛇血鬼隼精半犀牛炸冰草美杜莎影蛭某治武器增腹解咒除寒引睡召警守巧破搜索短弓匕首矛皮板耐剩卸步悄察容易更敏好吃糟已拿暖洋微叫音四筋疲都戴必先可以整清楚弄哪此真片漆景扭曲普荒角模式切附近休存接玩取其或支他束共每秒志新往方小斜象操翻封移待藏需左右本氏留墓碑和多端太完文奔跑拐岔",
);

/** Words Taiwan says differently, applied to the converted text. */
const WORDS: readonly (readonly [string, string])[] = [
	["光標", "游標"],
	["日志", "日誌"],
	["回放", "重播"],
	["許可證", "授權條款"],
	["終端", "終端機"],
	["窗口", "視窗"],
	["保存", "儲存"],
	["小鍵盤", "數字鍵盤"],
	["鱷梨木", "酪梨木"],
	["信息", "訊息"],
	["治愈", "治癒"],
	["僵屍", "殭屍"],
	/* one Simplified character, two Traditional ones: the other reading's words (review 2026-12-09) */
	["1只敵人", "1隻敵人"],
	["1只本層", "1隻本層"],
	["兩只手", "兩隻手"],
	["准備", "準備"],
	["合並", "合併"],
	["備注", "備註"],
	["重復", "重複"],
	/* Taiwan's own words (review 2026-12-09) */
	["概率", "機率"],
	["全角", "全形"],
	["半角", "半形"],
	["當前", "目前"],
	["不受支持", "不受支援"],
	["圖標", "圖示"],
	["搜索", "搜尋"],
	["空格", "空白鍵"],
	["品紅色", "洋紅色"],
	["粉色", "粉紅色"],
];

const HAN = /[一-鿿]/u;

const toTraditional = (text: string): string =>
	WORDS.reduce(
		(converted, [from, to]) => converted.split(from).join(to),
		Array.from(
			text,
			(character) => CHARACTERS.get(character) ?? character,
		).join(""),
	);

/** The Simplified files, folder and the catalog/ inside it, as paths relative to SOURCE. */
const files = readdirSync(SOURCE, { recursive: true })
	.map((name) => String(name).split("\\").join("/"))
	.filter((name) => name.endsWith(".ts"));
const converted = files.map((name) => {
	const text = readFileSync(join(SOURCE, name), "utf8");
	const leftover = Array.from(text).filter(
		(character) =>
			HAN.test(character) &&
			!CHARACTERS.has(character) &&
			!SAME_IN_BOTH.has(character),
	);
	if (leftover.length > 0) {
		throw new Error(`${name}: unmapped ${leftover.join("")}`);
	}
	return {
		name,
		text: toTraditional(text)
			.split("Simplified Chinese")
			.join("Traditional Chinese")
			.split("zh-hans")
			.join("zh-hant"),
	};
});
mkdirSync(join(TARGET, "catalog"), { recursive: true });
for (const { name, text } of converted) {
	writeFileSync(join(TARGET, name), text);
}
console.log(`zh-hant: ${converted.length} files`);
