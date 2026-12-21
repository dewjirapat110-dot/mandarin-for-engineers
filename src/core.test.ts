import "fake-indexeddb/auto";
import { expect, it } from "vitest";
import {
  database,
  db,
  profile,
  read,
  restore,
  stats,
  empty,
  day,
  schedule,
  branch,
  search,
  backup,
  preferred,
  isWord,
} from "./core";
import {
  words,
  lessons,
  exampleFor,
  tips,
  terms,
  extras,
  grammar,
  py,
} from "./data";
const row = { kind: "review", day: day(), id: "0", time: 100, value: 2 };
it("validates words, lessons and lines", () => {
  const lines = lessons.flatMap((x) => x.dialog);
  console.log(
    words.length,
    words.filter((w) => w.lesson >= 25).length,
    lessons.length,
    new Set(lines.map((x) => x.zh)).size,
    grammar.length,
  );
  expect(tips).toHaveLength(40);
  expect([...terms].filter((t) => !words.some((w) => w.zh === t))).toEqual([]);
  expect(words.filter((w) => !exampleFor(w)).map((x) => x.zh)).toEqual([]);
  expect(new Set([...lines, ...extras].map((x) => x.zh)).size).toBe(
    200 + extras.length,
  );
  expect(new Set(words.map((x) => x.id)).size).toBe(400);
  expect(
    words.filter((x) => !isWord(x) || !x.reading || !lessons[x.lesson]),
  ).toEqual([]);
  expect(
    lessons.every((x) => x.dialog.length === 5 && x.names.every(Boolean)),
  ).toBe(true);
  expect(lines.every((x) => x.zh && x.th && x.en && py(x.zh))).toBe(true);
  for (const g of grammar)
    g.parts.forEach((p, i) => expect(p.join("")).toBe(g.examples[i].zh));
  expect(py("公車")).toBe("gōng chē");
  expect(py("頻率")).toBe("pín lǜ");
});
it("schedules deterministic lapses", () => {
  expect(schedule([row]).get("0")?.due).toBe(172800100);
  expect(schedule([row, { ...row, value: 0 }]).get("0")).toMatchObject({
    errors: 1,
    reps: 2,
    due: 600100,
  });
});
it("searches four scripts", () => {
  for (const q of ["你好", "nihao", "สวัสดี", "Hello"])
    expect(search(words[0], q)).toBe(true);
});
it("deduplicates completion and totals active time", () => {
  const a = { ...row, kind: "lesson" };
  const st = stats([a, a, { ...row, kind: "time" }]);
  expect(st.done.size).toBe(1);
  expect(st.streak).toBe(1);
  expect(st.seconds[day()]).toBe(2);
});
it("round trips backup and rejects malformed data", () => {
  expect(backup(JSON.stringify({ version: 2, data: empty() }))).toEqual(
    empty(),
  );
  expect(() => backup("{}")).toThrow();
});
it("persists settings and restores events", async () => {
  const s = empty();
  s.settings.goal = 45;
  await profile(s);
  expect((await read()).settings.goal).toBe(45);
  s.events.push(row);
  await restore(s);
  expect((await read()).events).toHaveLength(1);
  db.close();
});
it("migrates legacy history", async () => {
  const old = database("legacy-old");
  old.close();
  const { default: Dexie } = await import("dexie");
  const first = new Dexie("legacy");
  first.version(1).stores({ profile: "id" });
  await first.table("profile").put({ id: 1, events: [row] });
  first.close();
  const second = database("legacy");
  expect(await second.table("history").count()).toBe(1);
  second.close();
});
it("checks both branches and rejects unrelated answers", () => {
  for (const l of lessons) {
    const v = l.dialog.slice(1, 3);
    expect(branch(v[0].zh, v)).toBe(0);
    expect(branch(v[1].zh, v)).toBe(1);
    expect(branch("?", v)).toBe(-1);
  }
});
it("never prefers mainland voices", () => {
  expect(preferred([{ lang: "zh-CN" }])).toBe(-1);
  expect(preferred([{ lang: "zh-CN" }, { lang: "zh-TW" }])).toBe(1);
});
