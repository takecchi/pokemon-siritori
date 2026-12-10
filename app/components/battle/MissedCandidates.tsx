import { useMemo, useState } from "react";
import { PokemonSprite } from "~/components/PokemonSprite";
import { Button } from "~/components/ui/button";
import type { Word } from "~/lib/dictionary";

const PREVIEW = 8;

function CandidateChip({ word }: { word: Word }) {
  return (
    <li className="flex items-center gap-1 rounded-full border border-border/40 bg-card py-0.5 pr-2.5 pl-0.5 text-sm">
      {word.kind === "pokemon" && word.spriteId ? (
        <PokemonSprite id={word.spriteId} alt="" className="size-7" />
      ) : (
        <span className="grid size-7 place-items-center rounded-full bg-highlight font-dot text-[0.6rem]">
          {word.kind === "move" ? "わざ" : "どうぐ"}
        </span>
      )}
      {word.name}
    </li>
  );
}

/** 負けたときに「本当は言えた」候補を出す */
export function MissedCandidates({ words }: { words: Word[] }) {
  const [showAll, setShowAll] = useState(false);
  // 表示順はランダムに (毎回同じポケモンばかりにならないように)
  const shuffled = useMemo(() => [...words].sort(() => Math.random() - 0.5), [words]);
  const shown = showAll ? shuffled : shuffled.slice(0, PREVIEW);

  if (words.length === 0) {
    return <p className="text-center text-sm text-muted-foreground">ほかに いえる なまえは なかった…</p>;
  }

  return (
    <div className="flex w-full flex-col gap-1.5">
      <p className="text-center text-sm">
        ほかにも <strong>{words.length}</strong>こ いえたよ！
      </p>
      <ul className="flex max-h-36 flex-wrap justify-center gap-1.5 overflow-y-auto">
        {shown.map((w) => (
          <CandidateChip key={`${w.kind}:${w.name}`} word={w} />
        ))}
      </ul>
      {words.length > PREVIEW && (
        <Button variant="link" size="xs" className="self-center" onClick={() => setShowAll((v) => !v)}>
          {showAll ? "とじる" : `ぜんぶ みる（${words.length}こ）`}
        </Button>
      )}
    </div>
  );
}
