import { Dictionary, excludeReason, type DictionaryOptions, type Word } from "./dictionary";
import { endsWithN, headChar, tailChar, type KanaRule } from "./kana";

export type Player = "player" | "cpu";
export type FirstTurn = Player | "random";
export type CpuLevel = "weak" | "strong";

export interface GameSettings extends DictionaryOptions, KanaRule {
  /** この回数しりとりが続いたら CPU の負け (null = インフィニティ) */
  turnLimit: number | null;
  /** プレイヤーの 1 ターンの制限時間 (秒、null = なし) */
  timeLimit: number | null;
  first: FirstTurn;
  cpuLevel: CpuLevel;
  playerName: string;
  cpuName: string;
}

export const DEFAULT_SETTINGS: GameSettings = {
  mode: "pokemon",
  includeMega: true,
  generations: [],
  ignoreDakuten: false,
  turnLimit: 20,
  timeLimit: null,
  first: "random",
  cpuLevel: "weak",
  playerName: "あなた",
  cpuName: "コンピュータ",
};

export function nameOf(settings: GameSettings, p: Player): string {
  return (p === "player" ? settings.playerName : settings.cpuName).trim() || (p === "player" ? "あなた" : "コンピュータ");
}

export interface ChatMessage {
  id: number;
  from: Player | "system";
  text: string;
  word?: Word;
}

export interface GameState {
  settings: GameSettings;
  messages: ChatMessage[];
  /** これまでに出た単語 (表示名) */
  used: string[];
  /** 次の単語が始まるべき文字 (null = 何でも OK) */
  nextChar: string | null;
  turn: Player;
  /** 決着 (null = 対戦中) */
  winner: Player | null;
  /** プレイヤーが負けたとき、本当は言えた候補 */
  missed?: Word[];
}

const wordKey = (w: Word) => `${w.kind}:${w.name}`;

let messageId = 0;
function msg(from: ChatMessage["from"], text: string, word?: Word): ChatMessage {
  return { id: ++messageId, from, text, word };
}

function pick<T>(arr: T[], rand: () => number): T {
  return arr[Math.floor(rand() * arr.length)];
}

export function startGame(settings: GameSettings, rand: () => number = Math.random): GameState {
  const first: Player = settings.first === "random" ? (rand() < 0.5 ? "player" : "cpu") : settings.first;
  return {
    settings,
    messages: [msg("system", `${nameOf(settings, first)}が しょうぶを しかけてきた！`)],
    used: [],
    nextChar: null,
    turn: first,
    winner: null,
  };
}

/** 現在の chain の長さ (= 出た単語の数) */
export function chainLength(state: GameState): number {
  return state.used.length;
}

function accept(state: GameState, from: Player, word: Word): GameState {
  return {
    ...state,
    used: [...state.used, wordKey(word)],
    nextChar: tailChar(word.reading, state.settings),
    turn: from === "player" ? "cpu" : "player",
  };
}

export type PlayerResult =
  | { ok: true; state: GameState }
  | { ok: false; error: string };

/**
 * プレイヤーの発言を処理する。
 * 辞書に無い・頭文字が違う・対象外の単語はやり直し (ok: false)。
 * 既出・「ン」で終わる単語は負け。
 */
export function playerSay(state: GameState, dict: Dictionary, input: string): PlayerResult {
  if (state.winner || state.turn !== "player") return { ok: false, error: "今はあなたの番ではありません" };
  const text = input.trim();
  if (!text) return { ok: false, error: "名前を入力してください" };
  const word = dict.find(text);
  if (!word) return { ok: false, error: `「${text}」は見つかりませんでした` };
  const reason = excludeReason(word, dict.options);
  if (reason) return { ok: false, error: `「${word.name}」: ${reason}` };
  if (state.nextChar && headChar(word.reading, state.settings) !== state.nextChar) {
    return { ok: false, error: `「${state.nextChar}」から始まる名前を言ってください` };
  }

  const said: GameState = { ...state, messages: [...state.messages, msg("player", word.name, word)] };

  if (state.used.includes(wordKey(word))) {
    return {
      ok: true,
      state: withMissed(finish(said, "cpu", `「${word.name}」は もう でている！`), state, dict),
    };
  }
  if (endsWithN(word.reading)) {
    return {
      ok: true,
      state: withMissed(finish(accept(said, "player", word), "cpu", `「ン」で おわってしまった！`), state, dict),
    };
  }
  return { ok: true, state: accept(said, "player", word) };
}

/** 決着。reason を出したあと、負けた側の定型メッセージで終わる */
function finish(state: GameState, winner: Player, reason: string | null): GameState {
  const loser = nameOf(state.settings, winner === "player" ? "cpu" : "player");
  const lines = [
    ...(reason ? [reason] : []),
    `${loser}の きおくには いえる ポケモンが いない！`,
    `${loser}は めのまえが まっくらに なった！`,
  ];
  return { ...state, winner, messages: [...state.messages, ...lines.map((t) => msg("system", t))] };
}

export function surrender(state: GameState, dict: Dictionary): GameState {
  if (state.winner) return state;
  return withMissed(finish(state, "cpu", `${nameOf(state.settings, "player")}は こうさんした！`), state, dict);
}

/** プレイヤーの制限時間切れ */
export function timeUp(state: GameState, dict: Dictionary): GameState {
  if (state.winner || state.turn !== "player") return state;
  return withMissed(finish(state, "cpu", "じかんぎれ！"), state, dict);
}

/** そのターンに出せる候補 (既出を除く) */
export function candidates(state: GameState, dict: Dictionary): Word[] {
  const used = new Set(state.used);
  return dict.words.filter(
    (w) =>
      !used.has(wordKey(w)) &&
      (state.nextChar === null || headChar(w.reading, state.settings) === state.nextChar),
  );
}

/** 「ン」で終わらず、まだ出ていない候補 */
export function safeCandidates(state: GameState, dict: Dictionary): Word[] {
  return candidates(state, dict).filter((w) => !endsWithN(w.reading));
}

/** before (負ける直前の状態) で言えた候補を after に記録する */
function withMissed(after: GameState, before: GameState, dict: Dictionary): GameState {
  return { ...after, missed: safeCandidates(before, dict) };
}

/** 強い CPU: 相手が続けにくい (候補が少ない) 文字で終わる単語を選ぶ */
function chooseStrong(state: GameState, dict: Dictionary, list: Word[], rand: () => number): Word {
  const used = new Set(state.used);
  const remainByHead = new Map<string, number>();
  for (const w of dict.words) {
    if (used.has(wordKey(w)) || endsWithN(w.reading)) continue;
    const h = headChar(w.reading, state.settings);
    remainByHead.set(h, (remainByHead.get(h) ?? 0) + 1);
  }
  let best: Word[] = [];
  let bestScore = Infinity;
  for (const w of list) {
    const tail = tailChar(w.reading, state.settings);
    let score = remainByHead.get(tail) ?? 0;
    if (headChar(w.reading, state.settings) === tail) score -= 1; // 自分自身は使えなくなる
    if (score < bestScore) {
      bestScore = score;
      best = [w];
    } else if (score === bestScore) {
      best.push(w);
    }
  }
  return pick(best, rand);
}

/**
 * CPU の手番。
 * 「ン」で終わる単語と既出の単語を除いて返す。
 * 「ン」で終わる単語しか残っていなければそれを言って負けを宣言、
 * 何も無ければ降参する。
 */
export function cpuMove(state: GameState, dict: Dictionary, rand: () => number = Math.random): GameState {
  if (state.winner || state.turn !== "cpu") return state;

  const limit = state.settings.turnLimit;
  if (limit !== null && chainLength(state) >= limit) {
    return finish(state, "player", `しりとりが ${limit}かい つづいた！`);
  }

  const list = candidates(state, dict);
  const safe = list.filter((w) => !endsWithN(w.reading));

  if (safe.length > 0) {
    const word =
      state.settings.cpuLevel === "strong" && state.nextChar !== null
        ? chooseStrong(state, dict, safe, rand)
        : pick(safe, rand);
    const said = { ...state, messages: [...state.messages, msg("cpu", word.name, word)] };
    return accept(said, "cpu", word);
  }

  if (list.length > 0) {
    const word = pick(list, rand);
    const said = { ...state, messages: [...state.messages, msg("cpu", word.name, word)] };
    return finish(accept(said, "cpu", word), "player", `「ン」で おわるものしか のこっていなかった！`);
  }

  return finish(
    { ...state, messages: [...state.messages, msg("cpu", `「${state.nextChar}」から はじまるもの… もう おもいつかない！`)] },
    "player",
    null,
  );
}

/** ヒント: 候補の数と、ひとつ目の頭 2 文字 */
export function hint(state: GameState, dict: Dictionary): string {
  const list = safeCandidates(state, dict);
  if (list.length === 0) return "もう「ン」で終わらない候補はありません…";
  const w = list[Math.floor(Math.random() * list.length)];
  return `候補はあと ${list.length} 個。たとえば「${w.reading.slice(0, 2)}…」`;
}
