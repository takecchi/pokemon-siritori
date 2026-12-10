import { chainLength, nameOf, type GameState } from "./game";

/** サイトのトップ URL (実行中の origin + base) */
export function siteUrl(): string {
  return new URL(import.meta.env.BASE_URL, window.location.origin).toString();
}

/** 対戦結果のポスト文 */
export function resultText(game: GameState): string {
  const n = chainLength(game);
  const cpu = nameOf(game.settings, "cpu");
  const lastWord = [...game.messages].reverse().find((m) => m.word)?.word;
  if (game.winner === "player") {
    return `ポケモンしりとりで ${cpu}に かった！（${n}かい つづいた）`;
  }
  return `ポケモンしりとりで ${cpu}に まけた…（${n}かい つづいた）` + (lastWord ? `\nさいごは「${lastWord.name}」` : "");
}

/** X (旧 Twitter) の投稿画面 URL */
export function xIntentUrl(text: string, url: string, hashtags: string[] = ["ポケモンしりとりバトル"]): string {
  const params = new URLSearchParams({ text, url, hashtags: hashtags.join(",") });
  return `https://x.com/intent/post?${params}`;
}
