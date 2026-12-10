import { cn } from "~/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <h1 className={cn("text-center font-dot tracking-wide", className)}>
      ポケモン<span className="text-brand">しりとり</span>バトル
    </h1>
  );
}
