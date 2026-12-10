import type { Config } from "@react-router/dev/config";

// GitHub Pages のサブパス (例: /pokemon-siritori/) は BASE_PATH 環境変数で指定
const basename = process.env.BASE_PATH ?? "/";

export default {
  ssr: false, // 静的サイト (SPA) として出力
  basename,
} satisfies Config;
