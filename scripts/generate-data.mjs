// PokeAPI の CSV (https://github.com/PokeAPI/pokeapi/tree/master/data/v2/csv) から
// app/data/*.csv を生成する補助スクリプト。
// 使い方: node scripts/generate-data.mjs <PokeAPI csv ディレクトリ>
// 生成後の CSV は手で編集してかまいません（このスクリプトは初期データ作成用）。
import fs from "node:fs";
import path from "node:path";

const src = process.argv[2];
if (!src) {
  console.error("usage: node scripts/generate-data.mjs <pokeapi-csv-dir>");
  process.exit(1);
}
const outDir = path.resolve(import.meta.dirname, "../app/data");
fs.mkdirSync(outDir, { recursive: true });

function readCsv(name) {
  const text = fs.readFileSync(path.join(src, name + ".csv"), "utf8").trim();
  const [head, ...lines] = text.split(/\r?\n/);
  const keys = head.split(",");
  return lines.map((l) => {
    const cols = l.split(",");
    return Object.fromEntries(keys.map((k, i) => [k, cols[i] ?? ""]));
  });
}

const toZenkakuFixed = (s) =>
  s.replace(/[Ａ-Ｚａ-ｚ０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
const hira2kata = (s) => s.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));

// 数字・英字・記号の読み
const SPECIAL = [
  ["100まん", "ヒャクマン"], ["10まん", "ジュウマン"], ["1000", "セン"], ["100", "ヒャク"], ["10", "ジュウ"],
  ["♀", "メス"], ["♂", "オス"], ["Z", "ゼット"], ["X", "エックス"], ["Y", "ワイ"], ["2", "ツー"],
];
// 個別に読みを指定するもの
const MANUAL = { "Vジェネレート": "ブイジェネレート", "DDラリアット": "ディーディーラリアット", "Gのちから": "ジーノチカラ", "3ぼんのや": "サンボンノヤ" };
function reading(name) {
  if (MANUAL[name]) return MANUAL[name];
  let s = toZenkakuFixed(name);
  for (const [a, b] of SPECIAL) s = s.split(a).join(b);
  s = hira2kata(s).replace(/[・：:\s　.．'’]/g, "");
  return s;
}
const isKana = (s) => /^[ァ-ーー]+$/.test(s);

const csvLine = (cols) => cols.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : c)).join(",");
const skipped = [];

// ---- pokemon ----
const species = new Map(readCsv("pokemon_species").map((r) => [r.id, r]));
const pokemonRows = [["id", "name", "reading", "generation", "sprite_id", "mega"]];
for (const r of readCsv("pokemon_species_names")) {
  if (r.local_language_id !== "1") continue;
  const sp = species.get(r.pokemon_species_id);
  const name = toZenkakuFixed(r.name);
  const rd = reading(r.name);
  if (!isKana(rd)) { skipped.push(["pokemon", name, rd]); continue; }
  pokemonRows.push([r.pokemon_species_id, name, rd, sp.generation_id, r.pokemon_species_id, 0]);
}
const forms = new Map(readCsv("pokemon_forms").map((r) => [r.id, r]));
const pokemonById = new Map(readCsv("pokemon").map((r) => [r.id, r]));
for (const r of readCsv("pokemon_form_names")) {
  if (r.local_language_id !== "1") continue;
  const f = forms.get(r.pokemon_form_id);
  if (!f || f.is_mega !== "1") continue;
  const p = pokemonById.get(f.pokemon_id);
  const sp = species.get(p.species_id);
  const name = toZenkakuFixed(r.form_name);
  const rd = reading(r.form_name);
  if (!isKana(rd)) { skipped.push(["mega", name, rd]); continue; }
  if (pokemonRows.some((row) => row[1] === name)) continue;
  pokemonRows.push([p.species_id, name, rd, sp.generation_id, f.pokemon_id, 1]);
}

// ---- moves ----
const moves = new Map(readCsv("moves").map((r) => [r.id, r]));
const moveRows = [["name", "reading", "generation"]];
for (const r of readCsv("move_names")) {
  if (r.local_language_id !== "1") continue;
  const m = moves.get(r.move_id);
  if (!m || Number(r.move_id) >= 10000) continue; // shadow moves 等を除外
  const name = toZenkakuFixed(r.name);
  const rd = reading(r.name);
  if (!isKana(rd)) { skipped.push(["move", name, rd]); continue; }
  if (moveRows.some((row) => row[0] === name)) continue;
  moveRows.push([name, rd, m.generation_id]);
}

// ---- items ----
const items = new Map(readCsv("items").map((r) => [r.id, r]));
const cats = new Map(readCsv("item_categories").map((r) => [r.id, r.identifier]));
const EXCLUDE_CATS = new Set(["unused", "all-machines", "data-cards", "dynamax-crystals", "species-candies", "tera-shard", "picnic", "sandwich-ingredients", "curry-ingredients"]);
const itemRows = [["name", "reading"]];
const seenItem = new Set();
for (const r of readCsv("item_names")) {
  if (r.local_language_id !== "1") continue;
  const it = items.get(r.item_id);
  if (!it || EXCLUDE_CATS.has(cats.get(it.category_id))) continue;
  const name = toZenkakuFixed(r.name);
  const rd = reading(r.name);
  if (!isKana(rd)) { skipped.push(["item", name, rd]); continue; }
  if (seenItem.has(name)) continue;
  seenItem.add(name);
  itemRows.push([name, rd]);
}

for (const [file, rows] of [["pokemon.csv", pokemonRows], ["moves.csv", moveRows], ["items.csv", itemRows]]) {
  fs.writeFileSync(path.join(outDir, file), rows.map(csvLine).join("\n") + "\n");
  console.log(file, rows.length - 1);
}
console.log("skipped:", skipped.length);
for (const s of skipped) console.log("  ", s.join("\t"));
