import { Link } from "react-router";
import { Button } from "~/components/ui/button";
import type { GameState } from "~/lib/game";
import { cn } from "~/lib/utils";
import { MissedCandidates } from "./MissedCandidates";
import { ShareButton } from "./ShareButton";

export function ResultPanel({ game, onRematch }: { game: GameState; onRematch: () => void }) {
  const won = game.winner === "player";
  return (
    <div className="flex flex-col items-center gap-2 border-t-2 border-border bg-white p-3">
      <p className={cn("font-dot text-3xl", won ? "text-success" : "text-destructive")}>
        {won ? "かった！" : "まけた…"}
      </p>
      {!won && game.missed && <MissedCandidates words={game.missed} />}
      <div className="flex flex-wrap justify-center gap-2">
        <Button
          onClick={onRematch}
          className="rounded-full border-2 border-border px-6 font-dot shadow-press active:translate-y-0.5 active:shadow-none"
        >
          もういちど
        </Button>
        <ShareButton game={game} />
        <Button asChild variant="outline" className="rounded-full border-2 border-border px-6 font-dot">
          <Link to="/settings">ルールを かえる</Link>
        </Button>
      </div>
    </div>
  );
}
