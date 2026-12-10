import { GENERATIONS, type WordMode } from "../lib/dictionary";
import type { CpuLevel, FirstTurn, GameSettings } from "../lib/game";

interface Props {
  settings: GameSettings;
  onChange: (s: GameSettings) => void;
  onStart: () => void;
}

const MODES: { value: WordMode; label: string; note: string }[] = [
  { value: "pokemon", label: "ポケモンだけ", note: "ポケモンの名前のみ" },
  { value: "pokemon-move", label: "わざ こみ", note: "ポケモン＋技名" },
  { value: "all", label: "なんでも", note: "ポケモン＋技名＋どうぐ" },
];

const LIMITS: { value: number | null; label: string }[] = [
  { value: 10, label: "10回" },
  { value: 20, label: "20回" },
  { value: 50, label: "50回" },
  { value: null, label: "∞ インフィニティ" },
];

const FIRSTS: { value: FirstTurn; label: string }[] = [
  { value: "random", label: "ランダム" },
  { value: "player", label: "じぶん" },
  { value: "cpu", label: "あいて" },
];

const LEVELS: { value: CpuLevel; label: string; note: string }[] = [
  { value: "weak", label: "ふつう", note: "でたらめに選ぶ" },
  { value: "strong", label: "つよい", note: "続けにくい文字で終わらせてくる" },
];

function Choice<T>({
  name,
  options,
  value,
  onChange,
}: {
  name: string;
  options: { value: T; label: string; note?: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="choices" role="radiogroup">
      {options.map((o) => (
        <label key={String(o.value)} className={`choice${o.value === value ? " selected" : ""}`}>
          <input type="radio" name={name} checked={o.value === value} onChange={() => onChange(o.value)} />
          <span className="choice-label">{o.label}</span>
          {o.note && <span className="choice-note">{o.note}</span>}
        </label>
      ))}
    </div>
  );
}

export function SettingsForm({ settings, onChange, onStart }: Props) {
  const set = <K extends keyof GameSettings>(k: K, v: GameSettings[K]) => onChange({ ...settings, [k]: v });
  const toggleGen = (g: number) =>
    set(
      "generations",
      settings.generations.includes(g)
        ? settings.generations.filter((x) => x !== g)
        : [...settings.generations, g].sort((a, b) => a - b),
    );
  const canStart = settings.generations.length > 0;

  return (
    <form
      className="settings"
      onSubmit={(e) => {
        e.preventDefault();
        if (canStart) onStart();
      }}
    >
      <fieldset>
        <legend>なまえ</legend>
        <div className="names">
          <label>
            じぶん
            <input
              value={settings.playerName}
              maxLength={10}
              onChange={(e) => set("playerName", e.target.value)}
            />
          </label>
          <label>
            あいて
            <input value={settings.cpuName} maxLength={10} onChange={(e) => set("cpuName", e.target.value)} />
          </label>
        </div>
      </fieldset>

      <fieldset>
        <legend>モード</legend>
        <Choice name="mode" options={MODES} value={settings.mode} onChange={(v) => set("mode", v)} />
        <label className="check">
          <input
            type="checkbox"
            checked={settings.includeMega}
            onChange={(e) => set("includeMega", e.target.checked)}
          />
          メガシンカ（メガクチート など）もあり
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={settings.ignoreDakuten}
            onChange={(e) => set("ignoreDakuten", e.target.checked)}
          />
          ゆるルール：濁点・半濁点を区別しない（サンダー →「タ」でもOK）
        </label>
      </fieldset>

      <fieldset>
        <legend>なんかい続いたら あいての負け？</legend>
        <Choice name="limit" options={LIMITS} value={settings.turnLimit} onChange={(v) => set("turnLimit", v)} />
      </fieldset>

      <fieldset>
        <legend>
          出てくる世代
          <button type="button" className="link" onClick={() => set("generations", GENERATIONS)}>
            ぜんぶ
          </button>
          <button type="button" className="link" onClick={() => set("generations", [1])}>
            初代だけ
          </button>
        </legend>
        <div className="gens">
          {GENERATIONS.map((g) => (
            <label key={g} className={`gen${settings.generations.includes(g) ? " selected" : ""}`}>
              <input type="checkbox" checked={settings.generations.includes(g)} onChange={() => toggleGen(g)} />
              第{g}世代
            </label>
          ))}
        </div>
        {!canStart && <p className="warn">世代をひとつ以上えらんでください</p>}
      </fieldset>

      <fieldset>
        <legend>せんこう</legend>
        <Choice name="first" options={FIRSTS} value={settings.first} onChange={(v) => set("first", v)} />
      </fieldset>

      <fieldset>
        <legend>あいての つよさ</legend>
        <Choice name="level" options={LEVELS} value={settings.cpuLevel} onChange={(v) => set("cpuLevel", v)} />
      </fieldset>

      <button className="start" type="submit" disabled={!canStart}>
        しょうぶ する！
      </button>
    </form>
  );
}
