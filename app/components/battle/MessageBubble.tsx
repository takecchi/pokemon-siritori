import type { Word } from "~/lib/dictionary";
import type { Player } from "~/lib/game";
import { cn } from "~/lib/utils";
import { WordAvatar } from "./WordAvatar";

export function MessageBubble({
  from,
  speaker,
  word,
  children,
}: {
  from: Player;
  speaker: string;
  word?: Word;
  children: React.ReactNode;
}) {
  const isPlayer = from === "player";
  return (
    <div className={cn("flex animate-pop-in items-end gap-2", isPlayer && "flex-row-reverse")}>
      {word && <WordAvatar word={word} />}
      <div className={cn("flex max-w-[72%] flex-col", isPlayer && "items-end")}>
        <span className="px-1.5 text-[0.7rem] text-muted-foreground">{speaker}</span>
        <div
          className={cn(
            "grid rounded-2xl border-2 border-border px-3.5 py-2 text-lg font-bold",
            isPlayer ? "rounded-br-sm bg-player text-player-foreground" : "rounded-bl-sm bg-card",
          )}
        >
          {children}
          {word && word.reading !== word.name && (
            <span className="text-[0.7rem] font-normal opacity-75">{word.reading}</span>
          )}
        </div>
      </div>
    </div>
  );
}
