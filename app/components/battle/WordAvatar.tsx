import { PokemonSprite } from "~/components/PokemonSprite";
import type { Word } from "~/lib/dictionary";
import { cn } from "~/lib/utils";

/** 発言の横に出す画像 (ポケモン) またはバッジ (技・どうぐ) */
export function WordAvatar({ word }: { word: Word }) {
  const frame = "grid size-16 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-border sm:size-20";

  if (word.kind !== "pokemon" || !word.spriteId) {
    return (
      <div
        aria-hidden
        className={cn(frame, "font-dot text-sm", word.kind === "move" ? "bg-highlight" : "bg-sky-200")}
      >
        {word.kind === "move" ? "わざ" : "どうぐ"}
      </div>
    );
  }
  return (
    <div
      className={cn(
        frame,
        word.mega
          ? "bg-[radial-gradient(circle_at_50%_40%,#fff_20%,#f3d6ff_60%,#c58cf0_100%)]"
          : "bg-[radial-gradient(circle_at_50%_40%,#fff_30%,#e3ede7_100%)]",
      )}
    >
      <PokemonSprite id={word.spriteId} alt={word.name} className="size-[92%]" />
    </div>
  );
}
