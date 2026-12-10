import { useEffect, useRef, useState } from "react";
import { Lightbulb, Flag, Send } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";

export function Composer({
  nextChar,
  disabled,
  notice,
  timer,
  onSay,
  onHint,
  onGiveUp,
}: {
  nextChar: string | null;
  disabled: boolean;
  notice: string | null;
  /** 制限時間バー (制限時間ありのときだけ) */
  timer?: React.ReactNode;
  /** 受理されたら true を返す */
  onSay: (text: string) => boolean;
  onHint: () => void;
  onGiveUp: () => void;
}) {
  const [text, setText] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!disabled) inputRef.current?.focus();
  }, [disabled]);

  return (
    <form
      className="flex flex-col gap-1.5 border-t-2 border-border bg-white p-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!disabled && onSay(text)) setText("");
      }}
    >
      {timer}
      {notice && <p className="text-sm text-destructive">{notice}</p>}
      <div className="flex gap-2">
        <Input
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            // IME の変換確定 Enter では送信しない
            if (e.key === "Enter" && (e.nativeEvent.isComposing || e.keyCode === 229)) e.preventDefault();
          }}
          placeholder={nextChar ? `「${nextChar}」から はじまる なまえ` : "すきな なまえ"}
          disabled={disabled}
          autoComplete="off"
          enterKeyHint="send"
          aria-label="名前を入力"
          className="h-11 border-2 text-lg"
        />
        <Button
          type="submit"
          disabled={disabled || !text.trim()}
          className="h-11 rounded-full border-2 border-border px-5 font-dot text-base shadow-press active:translate-y-0.5 active:shadow-none"
        >
          <Send /> いう
        </Button>
      </div>
      <div className="flex justify-end gap-1">
        <Button type="button" variant="ghost" size="xs" disabled={disabled} onClick={onHint}>
          <Lightbulb /> ヒント
        </Button>
        <Button type="button" variant="ghost" size="xs" className="text-destructive" onClick={onGiveUp}>
          <Flag /> こうさん
        </Button>
      </div>
    </form>
  );
}
