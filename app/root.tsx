import { Link, Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";
import "./app.css";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>ポケモンしりとりバトル</title>
        <meta name="description" content="コンピュータとポケモンしりとりで対決しよう" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=DotGothic16&family=M+PLUS+Rounded+1c:wght@400;700&display=swap"
        />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-2xl flex-col px-4 pt-4 pb-6">
      <Outlet />
      <footer className="mt-auto pt-6 text-center text-xs text-muted-foreground">
        ポケモンの画像・名前データ:{" "}
        <a className="underline" href="https://pokeapi.co/">
          PokéAPI
        </a>
        （非公式ファンメイド） ・ <Link to="/" className="underline">トップ</Link>
      </footer>
    </div>
  );
}

export function HydrateFallback() {
  return <p className="mt-[40vh] text-center font-dot">よみこみちゅう…</p>;
}
