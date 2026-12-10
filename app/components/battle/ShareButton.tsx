import { Button } from "~/components/ui/button";
import type { GameState } from "~/lib/game";
import { resultText, siteUrl, xIntentUrl } from "~/lib/share";

function XLogo() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-4 fill-current">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

/** 結果を X にポストする */
export function ShareButton({ game }: { game: GameState }) {
  return (
    <Button asChild className="rounded-full border-2 border-border bg-black px-5 font-dot text-white hover:bg-black/85">
      <a href={xIntentUrl(resultText(game), siteUrl())} target="_blank" rel="noopener noreferrer">
        <XLogo /> ポスト
      </a>
    </Button>
  );
}
