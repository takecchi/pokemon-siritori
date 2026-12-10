import { ToggleGroup, ToggleGroupItem } from "~/components/ui/toggle-group";

export interface Choice<T extends string> {
  value: T;
  label: string;
  note?: string;
}

/** ひとつだけ選べるボタン群 */
export function ChoiceGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Choice<T>[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <ToggleGroup
      type="single"
      aria-label={label}
      value={value}
      onValueChange={(v) => v && onChange(v as T)}
      className="grid w-full grid-cols-[repeat(auto-fit,minmax(8rem,1fr))] gap-2"
    >
      {options.map((o) => (
        <ToggleGroupItem
          key={o.value}
          value={o.value}
          className="h-auto flex-col items-start gap-0 rounded-lg border-2 border-border bg-card px-3 py-2 text-left data-[state=on]:bg-highlight data-[state=on]:text-highlight-foreground"
        >
          <span className="font-bold">{o.label}</span>
          {o.note && <span className="text-xs font-normal whitespace-normal opacity-70">{o.note}</span>}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
