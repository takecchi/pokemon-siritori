import { Timer } from "lucide-react";
import { cn } from "~/lib/utils";

/** プレイヤーの残り時間バー */
export function TimerBar({ remainingMs, limitSec }: { remainingMs: number; limitSec: number }) {
  const ratio = remainingMs / (limitSec * 1000);
  const sec = Math.ceil(remainingMs / 1000);
  const danger = sec <= 3;
  return (
    <div className="flex items-center gap-2" role="timer" aria-label={`のこり ${sec} びょう`}>
      <Timer className={cn("size-4 shrink-0", danger && "animate-pulse text-destructive")} />
      <div className="h-2.5 flex-1 overflow-hidden rounded-full border border-border bg-muted">
        <div
          className={cn("h-full rounded-full transition-[width] duration-100 ease-linear", danger ? "bg-destructive" : ratio < 0.5 ? "bg-highlight" : "bg-success")}
          style={{ width: `${ratio * 100}%` }}
        />
      </div>
      <span className={cn("w-8 text-right font-dot tabular-nums", danger && "text-destructive")}>{sec}</span>
    </div>
  );
}
