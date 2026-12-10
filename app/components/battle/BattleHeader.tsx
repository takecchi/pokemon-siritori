import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { chainLength, type GameState } from "~/lib/game";

export function BattleHeader({ game }: { game: GameState }) {
  const limit = game.settings.turnLimit === null ? "∞" : game.settings.turnLimit;
  return (
    <header className="flex items-center justify-between border-b-2 border-border bg-brand px-2 py-1.5 text-brand-foreground">
      <Button asChild variant="ghost" size="sm" className="text-brand-foreground hover:bg-white/15 hover:text-brand-foreground">
        <Link to="/">
          <ArrowLeft /> トップ
        </Link>
      </Button>
      <div className="flex items-center gap-3 font-dot">
        <Badge className="bg-black/20 font-dot text-sm">
          {chainLength(game)} / {limit}
        </Badge>
        {game.nextChar && !game.winner && (
          <span className="flex items-center gap-1">
            つぎは
            <strong className="grid size-9 place-items-center rounded-full border-2 border-border bg-white text-lg font-normal text-foreground">
              {game.nextChar}
            </strong>
          </span>
        )}
      </div>
    </header>
  );
}
