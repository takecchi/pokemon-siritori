import { Link, Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";
import "./app.css";

const BASE = import.meta.env.BASE_URL;
/** 公開 URL (OGP は絶対 URL が必要)。ビルド時に VITE_SITE_URL で上書き */
const SITE_URL = (import.meta.env.VITE_SITE_URL ?? "https://takecchi.github.io/pokemon-siritori/").replace(/\/?$/, "/");
const TITLE = "ポケモンしりとりバトル";
const DESCRIPTION =
  "コンピュータとポケモンしりとりで対決！「ン」で終わったり、もう出た名前を言ったら負け。技名・どうぐ込みモード、メガシンカ、世代しばりも。";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{TITLE}</title>
        <meta name="description" content={DESCRIPTION} />
        <meta name="theme-color" content="#e04b3a" />
        <link rel="icon" href={`${BASE}favicon.svg`} type="image/svg+xml" />
        <link rel="canonical" href={SITE_URL} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content={TITLE} />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESCRIPTION} />
        <meta property="og:url" content={SITE_URL} />
        <meta property="og:image" content={`${SITE_URL}ogp.png`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="ポケモンしりとりバトル：ピカチュウ → ウパー → パチリス" />
        <meta property="og:locale" content="ja_JP" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={DESCRIPTION} />
        <meta name="twitter:image" content={`${SITE_URL}ogp.png`} />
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
