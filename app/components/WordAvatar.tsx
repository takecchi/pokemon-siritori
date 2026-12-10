import { useState } from "react";
import type { Word } from "../lib/dictionary";

const BASE = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon";

function spriteUrls(id: number): string[] {
  return [`${BASE}/other/official-artwork/${id}.png`, `${BASE}/other/home/${id}.png`, `${BASE}/${id}.png`];
}

/** 発言した単語の横に出す画像 (ポケモン) またはバッジ (技・どうぐ) */
export function WordAvatar({ word }: { word: Word }) {
  const [index, setIndex] = useState(0);

  if (word.kind !== "pokemon" || !word.spriteId) {
    return (
      <div className={`avatar avatar-badge avatar-${word.kind}`} aria-hidden>
        {word.kind === "move" ? "わざ" : "どうぐ"}
      </div>
    );
  }
  const urls = spriteUrls(word.spriteId);
  if (index >= urls.length) {
    return (
      <div className="avatar avatar-badge" aria-hidden>
        ？
      </div>
    );
  }
  return (
    <div className={`avatar${word.mega ? " avatar-mega" : ""}`}>
      <img
        src={urls[index]}
        alt={word.name}
        loading="lazy"
        width={96}
        height={96}
        onError={() => setIndex((i) => i + 1)}
      />
    </div>
  );
}
