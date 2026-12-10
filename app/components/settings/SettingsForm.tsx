import { Button } from "~/components/ui/button";
import { Checkbox } from "~/components/ui/checkbox";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "~/components/ui/toggle-group";
import { GENERATIONS, type WordMode } from "~/lib/dictionary";
import type { CpuLevel, FirstTurn, GameSettings } from "~/lib/game";
import { ChoiceGroup, type Choice } from "./ChoiceGroup";
import { SettingsSection } from "./SettingsSection";

const MODES: Choice<WordMode>[] = [
  { value: "pokemon", label: "ポケモンだけ", note: "ポケモンの名前のみ" },
  { value: "pokemon-move", label: "わざ こみ", note: "ポケモン＋技名" },
  { value: "all", label: "なんでも", note: "ポケモン＋技名＋どうぐ" },
];

const LIMITS: Choice<string>[] = [
  { value: "10", label: "10回" },
  { value: "20", label: "20回" },
  { value: "50", label: "50回" },
  { value: "inf", label: "∞ インフィニティ", note: "どちらかが詰むまで" },
];

const TIME_LIMITS: Choice<string>[] = [
  { value: "none", label: "なし" },
  { value: "30", label: "30びょう" },
  { value: "20", label: "20びょう" },
  { value: "10", label: "10びょう", note: "かなり きびしい" },
];

const FIRSTS: Choice<FirstTurn>[] = [
  { value: "random", label: "ランダム" },
  { value: "player", label: "じぶん" },
  { value: "cpu", label: "あいて" },
];

const LEVELS: Choice<CpuLevel>[] = [
  { value: "weak", label: "ふつう", note: "でたらめに選ぶ" },
  { value: "strong", label: "つよい", note: "続けにくい文字で終わらせてくる" },
];

function CheckOption({
  id,
  checked,
  onChange,
  children,
}: {
  id: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-2">
      <Checkbox id={id} checked={checked} onCheckedChange={(v) => onChange(v === true)} className="mt-0.5" />
      <Label htmlFor={id} className="leading-snug font-normal">
        {children}
      </Label>
    </div>
  );
}

export function SettingsForm({
  settings,
  onChange,
}: {
  settings: GameSettings;
  onChange: (s: GameSettings) => void;
}) {
  const set = <K extends keyof GameSettings>(k: K, v: GameSettings[K]) => onChange({ ...settings, [k]: v });

  return (
    <div className="flex flex-col gap-4">
      <SettingsSection title="なまえ">
        <div className="grid grid-cols-2 gap-3">
          {(
            [
              ["playerName", "じぶん"],
              ["cpuName", "あいて"],
            ] as const
          ).map(([key, label]) => (
            <div key={key} className="flex flex-col gap-1.5">
              <Label htmlFor={key} className="text-xs text-muted-foreground">
                {label}
              </Label>
              <Input
                id={key}
                value={settings[key]}
                maxLength={10}
                onChange={(e) => set(key, e.target.value)}
                className="border-2"
              />
            </div>
          ))}
        </div>
      </SettingsSection>

      <SettingsSection title="モード">
        <ChoiceGroup label="モード" options={MODES} value={settings.mode} onChange={(v) => set("mode", v)} />
        <CheckOption id="mega" checked={settings.includeMega} onChange={(v) => set("includeMega", v)}>
          メガシンカ（メガクチート など）もあり
        </CheckOption>
        <CheckOption id="dakuten" checked={settings.ignoreDakuten} onChange={(v) => set("ignoreDakuten", v)}>
          ゆるルール：濁点・半濁点を区別しない（サンダー →「タ」でもOK）
        </CheckOption>
      </SettingsSection>

      <SettingsSection title="なんかい続いたら あいての負け？">
        <ChoiceGroup
          label="回数"
          options={LIMITS}
          value={settings.turnLimit === null ? "inf" : String(settings.turnLimit)}
          onChange={(v) => set("turnLimit", v === "inf" ? null : Number(v))}
        />
      </SettingsSection>

      <SettingsSection title="せいげん じかん">
        <ChoiceGroup
          label="制限時間"
          options={TIME_LIMITS}
          value={settings.timeLimit === null ? "none" : String(settings.timeLimit)}
          onChange={(v) => set("timeLimit", v === "none" ? null : Number(v))}
        />
        <p className="text-xs text-muted-foreground">じぶんの ばんで じかんぎれに なったら まけ</p>
      </SettingsSection>

      <SettingsSection
        title="出てくる世代"
        action={
          <div className="flex gap-1">
            <Button variant="link" size="xs" onClick={() => set("generations", GENERATIONS)}>
              ぜんぶ
            </Button>
            <Button variant="link" size="xs" onClick={() => set("generations", [1])}>
              初代だけ
            </Button>
          </div>
        }
      >
        <ToggleGroup
          type="multiple"
          aria-label="世代"
          value={settings.generations.map(String)}
          onValueChange={(v) =>
            set(
              "generations",
              v.map(Number).sort((a, b) => a - b),
            )
          }
          className="grid w-full grid-cols-3 gap-2 sm:grid-cols-5"
        >
          {GENERATIONS.map((g) => (
            <ToggleGroupItem
              key={g}
              value={String(g)}
              className="rounded-lg border-2 border-border bg-card data-[state=on]:bg-highlight data-[state=on]:text-highlight-foreground"
            >
              第{g}世代
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        {settings.generations.length === 0 && (
          <p className="text-sm text-destructive">世代をひとつ以上えらんでください</p>
        )}
      </SettingsSection>

      <SettingsSection title="せんこう">
        <ChoiceGroup label="先攻" options={FIRSTS} value={settings.first} onChange={(v) => set("first", v)} />
      </SettingsSection>

      <SettingsSection title="あいての つよさ">
        <ChoiceGroup label="つよさ" options={LEVELS} value={settings.cpuLevel} onChange={(v) => set("cpuLevel", v)} />
      </SettingsSection>
    </div>
  );
}
