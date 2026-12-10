import { useCallback, useEffect, useMemo, useState } from "react";
import { Dictionary } from "~/lib/dictionary";
import { cpuMove, hint, playerSay, startGame, surrender, timeUp, type GameSettings } from "~/lib/game";

const CPU_DELAY_MS = 900;
const TICK_MS = 100;

/** 対戦の状態管理。CPU の手番は少し待ってから自動で進める */
export function useBattle(settings: GameSettings) {
  const dict = useMemo(() => new Dictionary(settings), [settings]);
  const [game, setGame] = useState(() => startGame(settings));
  const [notice, setNotice] = useState<string | null>(null);
  /** 残り時間 (ミリ秒)。制限時間なし・プレイヤーの番以外は null */
  const [remainingMs, setRemainingMs] = useState<number | null>(null);
  const cpuThinking = game.turn === "cpu" && !game.winner;
  const playerTurn = game.turn === "player" && !game.winner;

  useEffect(() => {
    if (!cpuThinking) return;
    const t = setTimeout(() => setGame((g) => cpuMove(g, dict)), CPU_DELAY_MS);
    return () => clearTimeout(t);
  }, [cpuThinking, dict]);

  // 制限時間: プレイヤーの番が来るたびにリセット (言い直しではリセットしない)
  const turnNumber = game.used.length;
  useEffect(() => {
    const limit = settings.timeLimit;
    if (!playerTurn || limit === null) {
      setRemainingMs(null);
      return;
    }
    const deadline = Date.now() + limit * 1000;
    setRemainingMs(limit * 1000);
    const id = setInterval(() => {
      const left = Math.max(0, deadline - Date.now());
      setRemainingMs(left);
      if (left === 0) {
        clearInterval(id);
        setGame((g) => timeUp(g, dict));
      }
    }, TICK_MS);
    return () => clearInterval(id);
  }, [playerTurn, turnNumber, settings.timeLimit, dict]);

  /** 成功したら true */
  const say = useCallback(
    (input: string): boolean => {
      const r = playerSay(game, dict, input);
      if (!r.ok) {
        setNotice(r.error);
        return false;
      }
      setNotice(null);
      setGame(r.state);
      return true;
    },
    [game, dict],
  );

  return {
    game,
    cpuThinking,
    notice,
    remainingMs,
    say,
    showHint: () => setNotice(hint(game, dict)),
    giveUp: () => setGame((g) => surrender(g, dict)),
    restart: () => {
      setNotice(null);
      setGame(startGame(settings));
    },
  };
}
