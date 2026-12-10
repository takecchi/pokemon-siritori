import { useEffect, useState } from "react";
import { Chat } from "../components/Chat";
import { SettingsForm } from "../components/SettingsForm";
import { GENERATIONS } from "../lib/dictionary";
import { DEFAULT_SETTINGS, startGame, type GameSettings, type GameState } from "../lib/game";

const STORAGE_KEY = "pokemon-siritori:settings";
const INITIAL: GameSettings = { ...DEFAULT_SETTINGS, generations: GENERATIONS };

function loadSettings(): GameSettings {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (!saved) return INITIAL;
    const merged = { ...INITIAL, ...saved } as GameSettings;
    merged.generations = merged.generations.filter((g) => GENERATIONS.includes(g));
    return merged.generations.length ? merged : { ...merged, generations: GENERATIONS };
  } catch {
    return INITIAL;
  }
}

export default function Home() {
  const [settings, setSettings] = useState<GameSettings>(INITIAL);
  const [game, setGame] = useState<{ key: number; state: GameState } | null>(null);

  useEffect(() => setSettings(loadSettings()), []);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  const start = () => setGame((g) => ({ key: (g?.key ?? 0) + 1, state: startGame(settings) }));

  return (
    <main className="app">
      <h1 className="title">
        ポケモン<span>しりとり</span>バトル
      </h1>
      {game ? (
        <Chat key={game.key} initial={game.state} onExit={() => setGame(null)} onRematch={start} />
      ) : (
        <>
          <p className="lead">
            コンピュータと ポケモンしりとりで しょうぶ！「ン」で おわったり、もう でた なまえを いったら まけ。
          </p>
          <SettingsForm settings={settings} onChange={setSettings} onStart={start} />
        </>
      )}
      <footer className="footer">
        ポケモンの画像・名前データ: <a href="https://pokeapi.co/">PokéAPI</a>（非公式ファンメイド）
      </footer>
    </main>
  );
}
