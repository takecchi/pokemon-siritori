import { useState } from "react";
import { cn } from "~/lib/utils";

const BASE = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon";

export function spriteUrls(id: number): string[] {
  return [`${BASE}/other/official-artwork/${id}.png`, `${BASE}/other/home/${id}.png`, `${BASE}/${id}.png`];
}

/** PokeAPI の画像。読み込めなければ順に代替画像を試し、最後は「？」 */
export function PokemonSprite({ id, alt, className }: { id: number; alt: string; className?: string }) {
  const [index, setIndex] = useState(0);
  const urls = spriteUrls(id);
  if (index >= urls.length) {
    return <span className={cn("grid place-items-center font-dot text-muted-foreground", className)}>？</span>;
  }
  return (
    <img
      src={urls[index]}
      alt={alt}
      loading="lazy"
      className={cn("object-contain", className)}
      onError={() => setIndex((i) => i + 1)}
    />
  );
}
