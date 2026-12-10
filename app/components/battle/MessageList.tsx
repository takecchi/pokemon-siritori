import { useEffect, useRef } from "react";
import { nameOf, type GameState } from "~/lib/game";
import { MessageBubble } from "./MessageBubble";
import { SystemMessage } from "./SystemMessage";
import { TypingIndicator } from "./TypingIndicator";

export function MessageList({ game, cpuThinking }: { game: GameState; cpuThinking: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  // 最新メッセージへスクロール
  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight, behavior: "smooth" });
  }, [game.messages.length, cpuThinking]);

  return (
    <div ref={ref} aria-live="polite" className="flex flex-1 flex-col gap-2.5 overflow-y-auto p-3">
      {game.messages.map((m) =>
        m.from === "system" ? (
          <SystemMessage key={m.id}>{m.text}</SystemMessage>
        ) : (
          <MessageBubble key={m.id} from={m.from} speaker={nameOf(game.settings, m.from)} word={m.word}>
            {m.text}
          </MessageBubble>
        ),
      )}
      {cpuThinking && <TypingIndicator speaker={nameOf(game.settings, "cpu")} />}
    </div>
  );
}
