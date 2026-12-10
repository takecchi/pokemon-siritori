import pokemonCsv from "../data/pokemon.csv?raw";
import movesCsv from "../data/moves.csv?raw";
import itemsCsv from "../data/items.csv?raw";
import { parseCsv } from "./csv";
import { normalizeInput } from "./kana";

export type WordKind = "pokemon" | "move" | "item";

export interface Word {
  /** 表示名 */
  name: string;
  /** 読み (カタカナ) */
  reading: string;
  kind: WordKind;
  /** 登場世代 (どうぐは無し) */
  generation?: number;
  /** 画像用 ID (PokeAPI の pokemon id) */
  spriteId?: number;
  mega?: boolean;
}

export type WordMode = "pokemon" | "pokemon-move" | "all";

export interface DictionaryOptions {
  mode: WordMode;
  includeMega: boolean;
  /** 対象の世代 (ポケモンと技に適用) */
  generations: number[];
}

function toNum(s: string | undefined): number | undefined {
  const n = Number(s);
  return s && Number.isFinite(n) ? n : undefined;
}

export function loadWords(csv: { pokemon: string; moves: string; items: string }): Word[] {
  const words: Word[] = [];
  for (const r of parseCsv(csv.pokemon)) {
    if (!r.name || !r.reading) continue;
    words.push({
      name: r.name,
      reading: r.reading,
      kind: "pokemon",
      generation: toNum(r.generation),
      spriteId: toNum(r.sprite_id),
      mega: r.mega === "1",
    });
  }
  for (const r of parseCsv(csv.moves)) {
    if (!r.name || !r.reading) continue;
    words.push({ name: r.name, reading: r.reading, kind: "move", generation: toNum(r.generation) });
  }
  for (const r of parseCsv(csv.items)) {
    if (!r.name || !r.reading) continue;
    words.push({ name: r.name, reading: r.reading, kind: "item" });
  }
  return words;
}

export const ALL_WORDS: Word[] = loadWords({ pokemon: pokemonCsv, moves: movesCsv, items: itemsCsv });

export const GENERATIONS: number[] = [
  ...new Set(ALL_WORDS.filter((w) => w.kind === "pokemon").map((w) => w.generation ?? 0)),
]
  .filter((g) => g > 0)
  .sort((a, b) => a - b);

/** 設定に該当するかどうか。該当しない場合は理由を返す */
export function excludeReason(w: Word, opt: DictionaryOptions): string | null {
  if (w.kind === "move" && opt.mode === "pokemon") return "「ポケモンのみ」モードでは技名は使えません";
  if (w.kind === "item" && opt.mode !== "all") return "どうぐの名前はこのモードでは使えません";
  if (w.mega && !opt.includeMega) return "メガシンカは今回は使えません";
  if (w.generation && !opt.generations.includes(w.generation))
    return `第${w.generation}世代は今回の対象外です`;
  return null;
}

export class Dictionary {
  readonly words: Word[];
  private readonly lookup = new Map<string, Word>();

  constructor(
    readonly options: DictionaryOptions,
    private readonly all: Word[] = ALL_WORDS,
  ) {
    this.words = all.filter((w) => excludeReason(w, options) === null);
    // 表示名・読みのどちらでも引けるように (ポケモン優先)
    for (const w of [...all].reverse()) {
      this.lookup.set(normalizeInput(w.reading), w);
      this.lookup.set(normalizeInput(w.name), w);
    }
  }

  /** 入力された文字列を検索 (対象外の単語も返す) */
  find(input: string): Word | undefined {
    return this.lookup.get(normalizeInput(input));
  }

  isActive(w: Word): boolean {
    return excludeReason(w, this.options) === null;
  }
}
