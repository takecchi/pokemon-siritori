import { Link } from "react-router";
import { Button } from "~/components/ui/button";
import type { Player } from "~/lib/game";
import { cn } from "~/lib/utils";

export function ResultPanel({ winner, onRematch }: { winner: Player; onRematch: () => void }) {
  const won = winner === "player";
  return (
    <div className="flex flex-col items-center gap-2 border-t-2 border-border bg-white p-3">
      <p className={cn("font-dot text-3xl", won ? "text-success" : "text-destructive")}>
        {won ? "かった！" : "まけた…"}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button
          onClick={onRematch}
          className="rounded-full border-2 border-border px-6 font-dot shadow-press active:translate-y-0.5 active:shadow-none"
        >
          もういちど
        </Button>
        <Button asChild variant="outline" className="rounded-full border-2 border-border px-6 font-dot">
          <Link to="/settings">ルールを かえる</Link>
        </Button>
      </div>
    </div>
  );
}
