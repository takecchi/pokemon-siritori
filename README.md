# ポケモンしりとりバトル

**▶ あそぶ: https://takecchi.github.io/pokemon-siritori/**

コンピュータとポケモンしりとりで対決できる静的サイトです。

- TypeScript + React Router v7（SPA モード）
- Tailwind CSS v4 + shadcn/ui

## ページ

| パス | 内容 |
| --- | --- |
| `/` | トップ。名前を入れて「はじめる」 |
| `/settings` | ルール設定（localStorage に保存） |
| `/battle` | 対戦（チャット画面） |

## ディレクトリ

```
app/
  routes/            ページ (home / settings / battle)
  components/
    ui/              shadcn/ui のコンポーネント
    battle/          対戦画面 (BattleHeader, MessageList, MessageBubble, Composer, ResultPanel …)
    settings/        設定フォーム (SettingsForm, ChoiceGroup, SettingsSection)
  hooks/useBattle.ts 対戦の状態管理 (CPU の手番など)
  lib/game.ts        しりとりのルール・CPU ロジック (UI 非依存、テストあり)
  lib/kana.ts        かなの正規化・末尾文字の判定
  lib/dictionary.ts  CSV から辞書を作る
  data/*.csv         ポケモン・技・どうぐ
```

## ルール

- 「ン」で終わる名前を言ったら負け
- 自分・相手のどちらかが既に言った名前を言ったら負け
- 末尾の「ー」は無視、小さい文字は大きくして次へ（例: ミュウツー →「ツ」、ピカチュウ →「ウ」）
- 辞書にない名前・頭文字が違う名前・対象外の名前はやり直し（負けにはならない）
- 入力はひらがな・カタカナどちらでも OK（ポリゴンZ は「ぽりごんぜっと」でも可）

### 設定

| 項目 | 内容 |
| --- | --- |
| モード | ポケモンだけ / わざこみ / なんでも（どうぐも） |
| メガシンカ | メガクチートなどのメガシンカを含めるか |
| 回数 | 10 / 20 / 50 回続いたら相手（CPU）の負け、∞ はどちらかが詰むまで |
| 制限時間 | なし（初期値）/ 30 / 20 / 10 秒。自分の番で時間切れになったら負け |
| 世代 | 出てくるポケモン・技の世代を制限 |
| 先攻 | ランダム / じぶん / あいて |
| つよさ | ふつう（ランダム）/ つよい（続けにくい文字で終わる名前を選ぶ） |
| ゆるルール | 濁点・半濁点を区別しない |

CPU は「ン」で終わる名前と既出の名前を除いて答えます。「ン」で終わる名前しか残っていなければそれを言って負け、何も無ければ降参します。

## データ (CSV)

`app/data/` の CSV を編集するとそのまま反映されます（ビルド時に取り込み）。`#` で始まる行はコメント。

| ファイル | 列 |
| --- | --- |
| `pokemon.csv` | `id,name,reading,generation,sprite_id,mega` |
| `moves.csv` | `name,reading,generation` |
| `items.csv` | `name,reading` |

- `reading` はしりとり判定に使う読み（カタカナ）。`ポリゴン2` → `ポリゴンツー` のように記号や数字を含む名前に必須
- `sprite_id` は画像（[PokeAPI/sprites](https://github.com/PokeAPI/sprites)）の ID。メガシンカは 10000 番台
- `mega` はメガシンカなら `1`

初期データは [PokéAPI](https://github.com/PokeAPI/pokeapi/tree/master/data/v2/csv) から生成しています。新作が出たときなどは PokeAPI の CSV ディレクトリを用意して再生成できます:

```sh
npm run generate-data -- /path/to/pokeapi/data/v2/csv
```

## 開発

```sh
npm install
npm run dev        # http://localhost:5173
npm test
npm run typecheck
npm run build      # build/client に静的ファイルを出力
```

## OGP 画像

`public/ogp.png`（1200×630）は `scripts/ogp/ogp.html` から headless Chrome で生成しています。デザインを変えたら再生成:

```sh
sh scripts/ogp/render.sh
```

OGP の URL はビルド時の `VITE_SITE_URL`（workflow で自動設定）から作ります。

## GitHub Pages で公開

1. GitHub にリポジトリを作成して push（`main` ブランチ）
2. リポジトリの **Settings → Pages → Build and deployment → Source** を **GitHub Actions** にする
3. `.github/workflows/deploy.yml` が走り、`https://<user>.github.io/<repo>/` に公開されます

サブパスはリポジトリ名から自動で設定されます（`BASE_PATH` 環境変数）。`<user>.github.io` リポジトリやカスタムドメインで公開する場合は workflow の `BASE_PATH` を `/` にしてください。

---

ポケモンの名前・画像は株式会社ポケモン等の著作物です。本サイトは非公式のファンメイドです。
