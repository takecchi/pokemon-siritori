export function TypingIndicator({ speaker }: { speaker: string }) {
  return (
    <div className="flex flex-col items-start" aria-label={`${speaker}が考え中`}>
      <span className="px-1.5 text-[0.7rem] text-muted-foreground">{speaker}</span>
      <div className="flex gap-1 rounded-2xl rounded-bl-sm border-2 border-border bg-card px-4 py-3.5">
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            className="size-1.5 animate-pulse rounded-full bg-muted-foreground"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </div>
    </div>
  );
}
