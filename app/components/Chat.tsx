import { useEffect, useMemo, useRef, useState } from "react";
import { Dictionary } from "../lib/dictionary";
import { chainLength, cpuMove, hint, nameOf, playerSay, surrender, type GameState } from "../lib/game";
import { WordAvatar } from "./WordAvatar";

const CPU_DELAY_MS = 900;

interface Props {
  initial: GameState;
  onExit: () => void;
  onRematch: () => void;
}

export function Chat({ initial, onExit, onRematch }: Props) {
  const [game, setGame] = useState(initial);
  const [input, setInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const dict = useMemo(() => new Dictionary(initial.settings), [initial.settings]);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { settings } = game;
  const cpuThinking = game.turn === "cpu" && !game.winner;

  // CPU の手番
  useEffect(() => {
    if (!cpuThinking) return;
    const t = setTimeout(() => setGame((g) => cpuMove(g, dict)), CPU_DELAY_MS);
    return () => clearTimeout(t);
  }, [cpuThinking, dict]);

  // 最新メッセージへスクロール
  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
  }, [game.messages.length, cpuThinking, error]);

  useEffect(() => {
    if (game.turn === "player" && !game.winner) inputRef.current?.focus();
  }, [game.turn, game.winner]);

  const submit = () => {
    const r = playerSay(game, dict, input);
    if (!r.ok) {
      setError(r.error);
      return;
    }
    setError(null);
    setInput("");
    setGame(r.state);
  };

  const limitText = settings.turnLimit === null ? "∞" : String(settings.turnLimit);

  return (
    <div className="chat">
      <header className="chat-header">
        <button type="button" className="back" onClick={onExit}>
          ← せってい
        </button>
        <div className="status">
          <span className="count">
            {chainLength(game)} / {limitText}
          </span>
          {game.nextChar && !game.winner && (
            <span className="next">
              つぎは <strong>{game.nextChar}</strong>
            </span>
          )}
        </div>
      </header>

      <div className="log" ref={logRef} aria-live="polite">
        {game.messages.map((m) =>
          m.from === "system" ? (
            <div key={m.id} className="system">
              {m.text}
            </div>
          ) : (
            <div key={m.id} className={`row row-${m.from}`}>
              {m.word && <WordAvatar word={m.word} />}
              <div className="bubble-wrap">
                <span className="speaker">{nameOf(settings, m.from)}</span>
                <div className="bubble">
                  {m.text}
                  {m.word && m.word.reading !== m.word.name && <span className="reading">{m.word.reading}</span>}
                </div>
              </div>
            </div>
          ),
        )}
        {cpuThinking && (
          <div className="row row-cpu">
            <div className="bubble-wrap">
              <span className="speaker">{nameOf(settings, "cpu")}</span>
              <div className="bubble typing">
                <span />
                <span />
                <span />
              </div>
            </div>
          </div>
        )}
      </div>

      {game.winner ? (
        <div className="result">
          <p className={game.winner === "player" ? "win" : "lose"}>
            {game.winner === "player" ? "かった！" : "まけた…"}
          </p>
          <div className="result-actions">
            <button type="button" onClick={onRematch}>
              もういちど
            </button>
            <button type="button" className="secondary" onClick={onExit}>
              せっていを かえる
            </button>
          </div>
        </div>
      ) : (
        <form
          className="composer"
          onSubmit={(e) => {
            e.preventDefault();
            if (!cpuThinking) submit();
          }}
        >
          {error && <p className="error">{error}</p>}
          <div className="composer-row">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                // IME の変換確定 Enter では送信しない
                if (e.key === "Enter" && (e.nativeEvent.isComposing || e.keyCode === 229)) e.preventDefault();
              }}
              placeholder={game.nextChar ? `「${game.nextChar}」から はじまる なまえ` : "すきな なまえ"}
              disabled={cpuThinking}
              autoComplete="off"
              enterKeyHint="send"
              aria-label="名前を入力"
            />
            <button type="submit" disabled={cpuThinking || !input.trim()}>
              いう
            </button>
          </div>
          <div className="composer-tools">
            <button type="button" className="link" disabled={cpuThinking} onClick={() => setError(hint(game, dict))}>
              ヒント
            </button>
            <button type="button" className="link danger" onClick={() => setGame(surrender(game))}>
              こうさん
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
