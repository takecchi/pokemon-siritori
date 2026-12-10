/** ひらがな → カタカナ */
export function hiraToKata(s: string): string {
  return s.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));
}

/** 全角英数 → 半角英数 */
export function zenkakuToHankaku(s: string): string {
  return s.replace(/[Ａ-Ｚａ-ｚ０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
}

/** 入力文字列を辞書検索用のキーに正規化する */
export function normalizeInput(s: string): string {
  return hiraToKata(zenkakuToHankaku(s.normalize("NFKC")))
    .toUpperCase()
    .replace(/[\s・：:.'’!！?？]/g, "");
}

const SMALL_TO_LARGE: Record<string, string> = {
  ァ: "ア", ィ: "イ", ゥ: "ウ", ェ: "エ", ォ: "オ",
  ッ: "ツ", ャ: "ヤ", ュ: "ユ", ョ: "ヨ", ヮ: "ワ", ヵ: "カ", ヶ: "ケ",
};

/** 濁点・半濁点を取り除く (ガ → カ, パ → ハ, ヴ → ウ) */
export function stripDakuten(c: string): string {
  return c.normalize("NFD").replace(/[゙゚]/g, "").normalize("NFC");
}

export interface KanaRule {
  /** 濁点・半濁点を区別しない */
  ignoreDakuten: boolean;
}

function normalizeChar(c: string, rule: KanaRule): string {
  const large = SMALL_TO_LARGE[c] ?? c;
  return rule.ignoreDakuten ? stripDakuten(large) : large;
}

/** しりとりで次の人が始める文字 (末尾の「ー」は無視、小さい文字は大きく) */
export function tailChar(reading: string, rule: KanaRule): string {
  const s = reading.replace(/ー+$/, "");
  return normalizeChar(s.slice(-1), rule);
}

/** 単語の先頭文字 */
export function headChar(reading: string, rule: KanaRule): string {
  return normalizeChar(reading.slice(0, 1), rule);
}

/** 「ン」で終わるか */
export function endsWithN(reading: string): boolean {
  return reading.replace(/ー+$/, "").endsWith("ン");
}
