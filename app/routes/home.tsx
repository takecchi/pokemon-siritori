import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Settings2 } from "lucide-react";
import type { Route } from "./+types/home";
import { Logo } from "~/components/Logo";
import { PokemonSprite } from "~/components/PokemonSprite";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { loadSettings, saveSettings, summarize } from "~/lib/settings";

// トップに飾るポケモン (御三家などからランダム)
const MASCOTS = [1, 4, 7, 25, 133, 152, 155, 158, 252, 255, 258, 387, 390, 393, 495, 498, 501, 650, 653, 656, 722, 725, 728, 810, 813, 816, 906, 909, 912];

export function clientLoader() {
  const shuffled = [...MASCOTS].sort(() => Math.random() - 0.5);
  return { settings: loadSettings(), mascots: shuffled.slice(0, 3) };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { settings, mascots } = loaderData;
  const [name, setName] = useState(settings.playerName);
  const navigate = useNavigate();

  const start = (e: React.FormEvent) => {
    e.preventDefault();
    saveSettings({ ...settings, playerName: name.trim() || "あなた" });
    navigate("/battle");
  };

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 py-6">
      <div className="flex items-end justify-center gap-2">
        {mascots.map((id, i) => (
          <PokemonSprite
            key={id}
            id={id}
            alt=""
            className={i === 1 ? "size-28 sm:size-32" : "size-20 sm:size-24"}
          />
        ))}
      </div>

      <Logo className="text-4xl sm:text-5xl" />
      <p className="max-w-md text-center text-sm text-muted-foreground">
        コンピュータと ポケモンしりとりで しょうぶ！
        <br />「ン」で おわったり、もう でた なまえを いったら まけ。
      </p>

      <Card className="w-full max-w-sm border-2 shadow-pop">
        <CardContent>
          <form onSubmit={start} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="player-name" className="font-dot text-base">
                なまえ
              </Label>
              <Input
                id="player-name"
                value={name}
                maxLength={10}
                placeholder="あなた"
                onChange={(e) => setName(e.target.value)}
                className="h-12 border-2 text-lg"
                autoComplete="nickname"
              />
            </div>
            <Button type="submit" size="lg" className="h-14 rounded-full border-2 border-border font-dot text-xl shadow-press active:translate-y-0.5 active:shadow-none">
              はじめる
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="flex max-w-sm flex-col items-center gap-2">
        <div className="flex flex-wrap justify-center gap-1.5">
          {summarize(settings).map((s) => (
            <Badge key={s} variant="secondary" className="border border-border/30">
              {s}
            </Badge>
          ))}
        </div>
        <Button asChild variant="link" size="sm">
          <Link to="/settings">
            <Settings2 /> ルールを かえる
          </Link>
        </Button>
      </div>
    </main>
  );
}
