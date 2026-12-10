import { GENERATIONS } from "./dictionary";
import { DEFAULT_SETTINGS, type GameSettings } from "./game";

const STORAGE_KEY = "pokemon-siritori:settings";
export const INITIAL_SETTINGS: GameSettings = { ...DEFAULT_SETTINGS, generations: GENERATIONS };

/** localStorage から設定を読む (クライアント専用) */
export function loadSettings(): GameSettings {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (!saved) return INITIAL_SETTINGS;
    const merged = { ...INITIAL_SETTINGS, ...saved } as GameSettings;
    merged.generations = merged.generations.filter((g) => GENERATIONS.includes(g));
    return merged.generations.length ? merged : { ...merged, generations: GENERATIONS };
  } catch {
    return INITIAL_SETTINGS;
  }
}

export function saveSettings(settings: GameSettings): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

const MODE_LABEL = { pokemon: "ポケモンだけ", "pokemon-move": "わざ こみ", all: "なんでも" } as const;

/** 設定の要約 (トップページ表示用) */
export function summarize(s: GameSettings): string[] {
  const gens =
    s.generations.length === GENERATIONS.length
      ? "全世代"
      : s.generations.length === 1
        ? `第${s.generations[0]}世代`
        : `第${s.generations.join("・")}世代`;
  return [
    MODE_LABEL[s.mode],
    s.includeMega ? "メガあり" : "メガなし",
    s.turnLimit === null ? "∞ インフィニティ" : `${s.turnLimit}回で勝ち`,
    ...(s.timeLimit !== null ? [`${s.timeLimit}びょう せいげん`] : []),
    gens,
    s.cpuLevel === "strong" ? "あいて：つよい" : "あいて：ふつう",
    ...(s.ignoreDakuten ? ["ゆるルール"] : []),
  ];
}
