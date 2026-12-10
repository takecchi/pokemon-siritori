import { describe, expect, it } from "vitest";
import { Dictionary, GENERATIONS, loadWords } from "./dictionary";
import { DEFAULT_SETTINGS, cpuMove, playerSay, startGame, surrender, timeUp, type GameSettings, type GameState } from "./game";
import { tailChar, headChar } from "./kana";

const rule = { ignoreDakuten: false };

describe("kana", () => {
  it("末尾の長音を無視し小文字を大きくする", () => {
    expect(tailChar("ピカチュウ", rule)).toBe("ウ");
    expect(tailChar("ミュウツー", rule)).toBe("ツ");
    expect(tailChar("サンダー", rule)).toBe("ダ");
    expect(tailChar("サンダー", { ignoreDakuten: true })).toBe("タ");
    expect(tailChar("ハッサム", rule)).toBe("ム");
    expect(tailChar("チャーレム", rule)).toBe("ム");
    expect(tailChar("ドレディア", rule)).toBe("ア");
    expect(headChar("ァ", rule)).toBe("ア");
  });
});

const small = loadWords({
  pokemon:
    "id,name,reading,generation,sprite_id,mega\n" +
    "25,ピカチュウ,ピカチュウ,1,25,0\n" +
    "1,フシギダネ,フシギダネ,1,1,0\n" +
    "303,クチート,クチート,3,303,0\n" +
    "303,メガクチート,メガクチート,3,10052,1\n" +
    "54,コダック,コダック,1,54,0\n" +
    "201,アンノーン,アンノーン,2,201,0\n" +
    "474,ポリゴンZ,ポリゴンゼット,4,474,0\n",
  moves: "name,reading,generation\nうたう,ウタウ,1\n",
  items: "name,reading\n",
});

const settings = (s: Partial<GameSettings> = {}): GameSettings => ({
  ...DEFAULT_SETTINGS,
  generations: [1, 2, 3, 4],
  turnLimit: null,
  first: "player",
  ...s,
});

describe("game", () => {
  it("プレイヤーの入力を検証する", () => {
    const st = settings();
    const dict = new Dictionary(st, small);
    const g = startGame(st);
    expect(playerSay(g, dict, "ミュウ")).toMatchObject({ ok: false });
    expect(playerSay(g, dict, "うたう")).toMatchObject({ ok: false }); // ポケモンのみモード
    const r = playerSay(g, dict, "ぴかちゅう");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.state.nextChar).toBe("ウ");
    expect(r.state.turn).toBe("cpu");
  });

  it("ポリゴンZ は読みでも表記でも言える", () => {
    const st = settings();
    const dict = new Dictionary(st, small);
    expect(dict.find("ポリゴンZ")?.name).toBe("ポリゴンZ");
    expect(dict.find("ぽりごんぜっと")?.name).toBe("ポリゴンZ");
  });

  it("ンで終わるとプレイヤーの負け", () => {
    const st = settings();
    const dict = new Dictionary(st, small);
    const r = playerSay(startGame(st), dict, "アンノーン");
    expect(r.ok && r.state.winner).toBe("cpu");
  });

  it("既出の単語を言うと負け", () => {
    const st = settings();
    const dict = new Dictionary(st, small);
    let g = startGame(st);
    g = { ...g, used: ["pokemon:クチート"], nextChar: "ク", turn: "player" };
    const r = playerSay(g, dict, "クチート");
    expect(r.ok && r.state.winner).toBe("cpu");
  });

  it("CPU はンで終わる単語と既出を避ける。無ければンの単語を言って負け", () => {
    const st = settings();
    const dict = new Dictionary(st, small);
    let g: GameState = { ...startGame(st), turn: "cpu", nextChar: "ア" };
    g = cpuMove(g, dict);
    expect(g.winner).toBe("player");
    expect(g.messages.find((m) => m.from === "cpu")?.word?.name).toBe("アンノーン");

    let g2: GameState = { ...startGame(st), turn: "cpu", nextChar: "ク" };
    g2 = cpuMove(g2, dict);
    expect(g2.winner).toBeNull();
    expect(g2.messages.at(-1)?.word?.name).toBe("クチート");
    g2 = { ...g2, turn: "cpu", nextChar: "ク" };
    g2 = cpuMove(g2, dict);
    expect(g2.winner).toBe("player"); // クチートは既出で候補なし
  });

  it("メガ無効ならメガクチートは使えない", () => {
    const st = settings({ includeMega: false });
    const dict = new Dictionary(st, small);
    const g = { ...startGame(st), nextChar: "メ" };
    expect(playerSay(g, dict, "メガクチート")).toMatchObject({ ok: false });
  });

  it("世代制限", () => {
    const st = settings({ generations: [1] });
    const dict = new Dictionary(st, small);
    expect(playerSay(startGame(st), dict, "クチート")).toMatchObject({ ok: false });
  });

  it("回数制限に達すると CPU の負け", () => {
    const st = settings({ turnLimit: 1 });
    const dict = new Dictionary(st, small);
    const r = playerSay(startGame(st), dict, "コダック");
    if (!r.ok) throw new Error();
    expect(cpuMove(r.state, dict).winner).toBe("player");
  });

  it("CPU 先攻は「ン」以外のポケモン", () => {
    const st = settings({ first: "cpu" });
    const dict = new Dictionary(st, small);
    for (let i = 0; i < 30; i++) {
      const g = cpuMove(startGame(st), dict);
      expect(g.messages.at(-1)?.word?.name).not.toBe("アンノーン");
    }
  });

  it("実データが読み込める", () => {
    expect(GENERATIONS.length).toBeGreaterThanOrEqual(9);
    const dict = new Dictionary({ mode: "all", includeMega: true, generations: GENERATIONS });
    expect(dict.find("メガクチート")?.mega).toBe(true);
    expect(dict.find("10まんボルト")?.kind).toBe("move");
    expect(dict.find("じゅうまんぼると")?.kind).toBe("move");
    expect(dict.find("マスターボール")?.kind).toBe("item");
    for (const w of dict.words) expect(w.reading).toMatch(/^[ァ-ヴー]+$/);
  });
});

describe("messages", () => {
  it("開始と敗北のメッセージ", () => {
    const st = settings({ playerName: "サトシ", cpuName: "シゲル" });
    const dict = new Dictionary(st, small);
    const g = startGame(st);
    expect(g.messages[0].text).toBe("サトシが しょうぶを しかけてきた！");
    const r = playerSay(g, dict, "アンノーン");
    if (!r.ok) throw new Error();
    expect(r.state.messages.slice(-2).map((m) => m.text)).toEqual([
      "サトシの きおくには いえる ポケモンが いない！",
      "サトシは めのまえが まっくらに なった！",
    ]);
  });

  it("負けたときに言えた候補を記録する", () => {
    const st = settings();
    const dict = new Dictionary(st, small);
    const g: GameState = { ...startGame(st), nextChar: "ア" };
    // アで始まるのはアンノーンだけ → 候補なし
    const r = playerSay(g, dict, "アンノーン");
    expect(r.ok && r.state.missed).toEqual([]);
    const g2: GameState = { ...startGame(st), nextChar: "ク" };
    expect(surrender(g2, dict).missed?.map((w) => w.name)).toEqual(["クチート"]);
  });

  it("時間切れはプレイヤーの負け", () => {
    const st = settings({ timeLimit: 10 });
    const dict = new Dictionary(st, small);
    const g: GameState = { ...startGame(st), nextChar: "ク" };
    const r = timeUp(g, dict);
    expect(r.winner).toBe("cpu");
    expect(r.messages.at(-3)?.text).toBe("じかんぎれ！");
    expect(r.missed?.map((w) => w.name)).toEqual(["クチート"]);
    // CPU の手番では何もしない
    expect(timeUp({ ...g, turn: "cpu" }, dict)).toEqual({ ...g, turn: "cpu" });
  });
});
