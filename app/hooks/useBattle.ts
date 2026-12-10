import { useCallback, useEffect, useMemo, useState } from "react";
import { Dictionary } from "~/lib/dictionary";
import { cpuMove, hint, playerSay, startGame, surrender, type GameSettings } from "~/lib/game";

const CPU_DELAY_MS = 900;

/** 対戦の状態管理。CPU の手番は少し待ってから自動で進める */
export function useBattle(settings: GameSettings) {
  const dict = useMemo(() => new Dictionary(settings), [settings]);
  const [game, setGame] = useState(() => startGame(settings));
  const [notice, setNotice] = useState<string | null>(null);
  const cpuThinking = game.turn === "cpu" && !game.winner;

  useEffect(() => {
    if (!cpuThinking) return;
    const t = setTimeout(() => setGame((g) => cpuMove(g, dict)), CPU_DELAY_MS);
    return () => clearTimeout(t);
  }, [cpuThinking, dict]);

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
    say,
    showHint: () => setNotice(hint(game, dict)),
    giveUp: () => setGame((g) => surrender(g, dict)),
    restart: () => {
      setNotice(null);
      setGame(startGame(settings));
    },
  };
}
