import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeft } from "lucide-react";
import type { Route } from "./+types/settings";
import { SettingsForm } from "~/components/settings/SettingsForm";
import { Button } from "~/components/ui/button";
import { loadSettings, saveSettings } from "~/lib/settings";

export function clientLoader() {
  return loadSettings();
}

export default function Settings({ loaderData }: Route.ComponentProps) {
  const [settings, setSettings] = useState(loaderData);
  const navigate = useNavigate();
  const valid = settings.generations.length > 0;

  const update = (s: typeof settings) => {
    setSettings(s);
    if (s.generations.length > 0) saveSettings(s);
  };

  return (
    <main className="flex flex-col gap-4">
      <header className="flex items-center gap-2">
        <Button asChild variant="ghost" size="icon" aria-label="トップへ">
          <Link to="/">
            <ArrowLeft />
          </Link>
        </Button>
        <h1 className="font-dot text-2xl">ルール せってい</h1>
      </header>

      <SettingsForm settings={settings} onChange={update} />

      <Button
        size="lg"
        disabled={!valid}
        onClick={() => navigate("/battle")}
        className="h-14 rounded-full border-2 border-border font-dot text-xl shadow-press active:translate-y-0.5 active:shadow-none"
      >
        この ルールで はじめる
      </Button>
    </main>
  );
}
