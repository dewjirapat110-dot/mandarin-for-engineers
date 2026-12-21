import pos from "./pos.txt?raw";
import tipsRaw from "./tips.txt?raw";
import termsRaw from "./terms.txt?raw";
import lab from "./lab.txt?raw";
import extra from "./extra.txt?raw";
import a from "./scenes.txt?raw";
import b from "./tech.txt?raw";
import g from "./grammar.txt?raw";
import w from "./words.txt?raw";
import { pinyin, customPinyin } from "pinyin-pro";
customPinyin({
  為什麼: "wèi shén me",
  題要求: "tí yào qiú",
  車: "chē",
  麼: "me",
  興: "xìng",
  幾: "jǐ",
  們: "men",
  時間: "shí jiān",
  房間: "fáng jiān",
  還: "hái",
  還書: "huán shū",
  袋子: "dài zi",
  只: "zhǐ",
  有空: "yǒu kòng",
  等於: "děng yú",
  行: "háng",
  向量: "xiàng liàng",
  特徵值: "tè zhēng zhí",
  閘極: "zhá jí",
  調整: "tiáo zhěng",
  調變: "tiáo biàn",
  頻率: "pín lǜ",
  嗎: "ma",
  呢: "ne",
  了: "le",
  的: "de",
  吧: "ba",
  著: "zhe",
  得懂: "de dǒng",
  過得: "guò de",
  多少: "duō shǎo",
  這: "zhè",
  誰: "shéi",
  座位: "zuò wèi",
  看法: "kàn fǎ",
  覺得: "jué de",
  睡覺: "shuì jiào",
  哪裡: "nǎ lǐ",
  這裡: "zhè lǐ",
  哪個: "nǎ ge",
  這個: "zhè ge",
  名額: "míng é",
  請問: "qǐng wèn",
  重: "zhòng",
  想先: "xiǎng xiān",
  當開關: "dāng kāi guān",
  量: "liàng",
  量測: "liáng cè",
  量什麼: "liáng shén me",
  量輸出: "liáng shū chū",
  電荷: "diàn hè",
  轉移: "zhuǎn yí",
  空: "kòng",
  風吹開: "fēng chuī kāi",
  謝謝: "xiè xie",
  名字: "míng zi",
  不用: "bú yòng",
  便宜: "pián yí",
  和: "hé",
  大學: "dà xué",
  學校: "xué xiào",
  學分: "xué fēn",
  教室: "jiào shì",
  比較: "bǐ jiào",
  方程: "fāng chéng",
  方陣: "fāng zhèn",
  三行: "sān háng",
  開關: "kāi guān",
  斜率: "xié lǜ",
  增益: "zēng yì",
  網路: "wǎng lù",
  論文: "lùn wén",
  時: "shí",
  上課: "shàng kè",
  課: "kè",
  方便: "fāng biàn",
  自己: "zì jǐ",
  主修: "zhǔ xiū",
  程式: "chéng shì",
  控制: "kòng zhì",
  臺北: "tái běi",
});
export const py = (s: string) => pinyin(s).replace(/ ([，。！？])/g, "$1");
export type Line = {
  zh: string;
  th: string;
  en: string;
  reading?: string;
  audio?: string;
};
export type Word = Line & { id: string; lesson: number };
const lines = (s: string) => s.trim().split(/\r?\n/);
const partsOfSpeech = new Map<string, string>();
for (const entry of lines(pos)) {
  const [tag, items] = entry.split("|");
  for (const zh of items.split(" ")) partsOfSpeech.set(zh, tag);
}
export const partOfSpeech = (zh: string) => partsOfSpeech.get(zh) || "Noun";
const line = (s: string) => {
  const [zh, th, en] = s.split("/");
  return { zh: zh.replaceAll(" ", ""), th, en };
};
export const lessons = lines(a.trim() + "\n" + b).map((s, i) => {
  const [title, en, zh, ...rest] = s.split("|");
  return {
    i,
    phase: Number(title[0]),
    names: [title.slice(2), en, zh],
    dialog: rest.map(line),
  };
});
export const words: Word[] = lines(w).flatMap((row, lesson) =>
  row.split("|").map((s) => {
    const [zh, th, ...en] = s.split(" ");
    return { zh, th, en: en.join(" "), lesson, id: "w-" + zh, reading: py(zh) };
  }),
);
export const grammar = lines(g).map((s) => {
  const [pattern, note, ...rest] = s.split("|");
  return {
    pattern,
    note,
    examples: rest.map(line),
    parts: rest.map((t) => t.split("/")[0].split(" ")),
  };
});
export const zhuyin: Record<string, string> = {
  你好: "ㄋㄧˇ ㄏㄠˇ",
  我: "ㄨㄛˇ",
  你: "ㄋㄧˇ",
  叫: "ㄐㄧㄠˋ",
  什麼: "ㄕㄣˊ ˙ㄇㄜ",
  名字: "ㄇㄧㄥˊ ˙ㄗ",
  認識: "ㄖㄣˋ ㄕˋ",
  高興: "ㄍㄠ ㄒㄧㄥˋ",
  也: "ㄧㄝˇ",
  很: "ㄏㄣˇ",
  電壓: "ㄉㄧㄢˋ ㄧㄚ",
  電流: "ㄉㄧㄢˋ ㄌㄧㄡˊ",
  回授: "ㄏㄨㄟˊ ㄕㄡˋ",
};
export const variants: Record<string, string> = {
  計程車: "出租车",
  影片: "视频",
  回授: "反饋",
  軟體: "软件",
  網路: "网络",
};
export const tones = ["媽", "麻", "馬", "罵", "嗎"].map((zh, i) => ({
  zh,
  th: ["แม่", "ป่าน", "ม้า", "ดุ", "คำถาม"][i],
  en: ["mother", "hemp", "horse", "scold", "question particle"][i],
  reading: ["mā", "má", "mǎ", "mà", "ma"][i],
}));
export const tips = lines(tipsRaw).map((x) => x.split("|"));
export const terms = new Set(termsRaw.trim().split(" "));
export const labs = lines(lab).map(line);
export const extras = lines(extra).map(line);
export const examples = [
  ...lessons.flatMap((x) => x.dialog),
  ...extras,
  ...grammar.flatMap((g) => g.examples),
];
export const exampleFor = (w: Word) =>
  lessons[w.lesson]?.dialog.find((x) => x.zh.includes(w.zh)) ||
  examples.find((x) => x.zh.includes(w.zh));
export const rule = [
  0, 1, 14, 20, 21, 8, 13, 9, 3, 22, 3, 14, 22, 2, 11, 1, 12, 14, 21, 10, 12,
  22, 21, 11, 14, 22, 13, 1, 3, 22, 1, 3, 6, 12, 22, 15, 13, 17, 14, 2,
];
export interface Tutor {
  reply(context: Line[], answer: string): Promise<Line>;
}
