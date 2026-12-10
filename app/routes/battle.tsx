import type { Route } from "./+types/battle";
import { BattleHeader } from "~/components/battle/BattleHeader";
import { Composer } from "~/components/battle/Composer";
import { MessageList } from "~/components/battle/MessageList";
import { ResultPanel } from "~/components/battle/ResultPanel";
import { TimerBar } from "~/components/battle/TimerBar";
import { useBattle } from "~/hooks/useBattle";
import { loadSettings } from "~/lib/settings";

export function clientLoader() {
  return loadSettings();
}

export default function Battle({ loaderData: settings }: Route.ComponentProps) {
  const { game, cpuThinking, notice, remainingMs, say, showHint, giveUp, restart } = useBattle(settings);

  return (
    <main className="flex h-[calc(100dvh-5rem)] flex-col overflow-hidden rounded-xl border-2 border-border bg-card shadow-pop">
      <BattleHeader game={game} />
      <MessageList game={game} cpuThinking={cpuThinking} />
      {game.winner ? (
        <ResultPanel game={game} onRematch={restart} />
      ) : (
        <Composer
          nextChar={game.nextChar}
          disabled={cpuThinking}
          notice={notice}
          timer={
            remainingMs !== null && settings.timeLimit !== null ? (
              <TimerBar remainingMs={remainingMs} limitSec={settings.timeLimit} />
            ) : null
          }
          onSay={say}
          onHint={showHint}
          onGiveUp={giveUp}
        />
      )}
    </main>
  );
}
