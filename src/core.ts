import Dexie from "dexie";
import type { Word } from "./data";
export const defaults = {
  lang: 0,
  goal: 15,
  speed: 1,
  repeat: 1,
  voice: "",
  pin: true,
  bopo: false,
  thai: true,
  english: true,
  dark: false,
  motion: false,
  immersion: false,
  large: false,
  beginner: true,
  name: "",
};
export type Settings = typeof defaults;
export type EventRow = {
  time: number;
  day: string;
  kind: string;
  id: string;
  value: number;
};
export const empty = () => ({
  settings: { ...defaults },
  events: [] as EventRow[],
  notes: {} as Record<string, string>,
  fav: [] as string[],
  mine: [] as Word[],
});
export type State = ReturnType<typeof empty>;
export function database(name = "MandarinTW") {
  const db = new Dexie(name);
  db.version(1).stores({ profile: "id" });
  db.version(2)
    .stores({ profile: "id", history: "++key,day,kind" })
    .upgrade(async (t) => {
      const p = await t.table("profile").get(1);
      if (p?.events?.length) {
        await t.table("history").bulkAdd(p.events);
        await t.table("profile").update(1, { events: [] });
      }
    });
  return db;
}
export const db = database();
export async function restore(s: State) {
  await db.transaction("rw", db.tables, async () => {
    await db.table("history").clear();
    await db.table("history").bulkAdd(s.events);
    await profile(s);
  });
}
export function profile(s: State) {
  return db.table("profile").put({ ...s, id: 1, events: [] });
}
export async function read() {
  return {
    ...empty(),
    ...(await db.table("profile").get(1)),
    events: await db.table("history").toArray(),
  } as State;
}
export function day(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join("-");
}
export function schedule(events: EventRow[]) {
  const map = new Map<
    string,
    {
      last: number;
      due: number;
      reps: number;
      errors: number;
      interval: number;
      difficulty: number;
      state: string;
    }
  >();
  for (const { kind, time, id, value: r } of events) {
    if (kind !== "review") continue;
    const old = map.get(id),
      n = old?.interval || 0;
    const interval = [
      1 / 144,
      Math.max(1, n * 1.25),
      Math.max(2, n * 2),
      Math.max(4, n * 3),
    ][r];
    map.set(id, {
      last: time,
      due: time + Math.round(interval * 86400000),
      reps: (old?.reps || 0) + 1,
      errors: (old?.errors || 0) + Number(!r),
      interval,
      difficulty: Math.max(
        1,
        Math.min(10, (old?.difficulty ?? 5) + [2, 1, -1, -2][r]),
      ),
      state: r === 0 ? "relearn" : interval >= 14 ? "long" : "learning",
    });
  }
  return map;
}
export const norm = (s: string) =>
  s
    .normalize("NFD")
    .toLowerCase()
    .replace(/[\p{M}\p{P}\s]/gu, "");
export const search = (w: Word, q: string) =>
  [w.zh, w.reading || "", w.th, w.en].some((v) => norm(v).includes(norm(q)));
export const branch = (s: string, valid: { zh: string }[]) =>
  valid.findIndex((v) => norm(v.zh) === norm(s));
export const preferred = (vs: { lang: string }[]) =>
  vs.findIndex((v) => /^zh[-_]tw$/i.test(v.lang));
export function stats(events: EventRow[]) {
  const done = new Set(
      events.filter((e) => e.kind === "lesson").map((e) => +e.id),
    ),
    seconds: Record<string, number> = {};
  for (const e of events)
    if (e.kind === "time") seconds[e.day] = (seconds[e.day] || 0) + e.value;
  let streak = 0;
  const start = seconds[day()] ? 0 : -1;
  while (seconds[day(start - streak)]) streak++;
  return { done, seconds, streak };
}
export const isWord = (x: Word) =>
  x &&
  [x.zh, x.en, x.th].every((t) => typeof t === "string" && t.trim()) &&
  (!x.reading || typeof x.reading === "string");
export function backup(raw: string): State {
  const { version, data: s } = JSON.parse(raw);
  if (
    version !== 2 ||
    !s ||
    !Array.isArray(s.mine) ||
    !s.mine.every(
      (x: Word) =>
        isWord(x) &&
        typeof x.id === "string" &&
        x.id.startsWith("u-") &&
        x.lesson === -1,
    ) ||
    new Set(s.mine.map((x: Word) => x.id)).size !== s.mine.length ||
    !Array.isArray(s.events) ||
    !s.events.every(
      (e: EventRow) =>
        e &&
        typeof e.id === "string" &&
        typeof e.kind === "string" &&
        (e.kind !== "listen" || (/^\d+$/.test(e.id) && +e.id < 40)) &&
        typeof e.day === "string" &&
        Number.isFinite(e.time) &&
        Number.isFinite(e.value) &&
        (e.kind !== "review" || [0, 1, 2, 3].includes(e.value)),
    ) ||
    !Array.isArray(s.fav) ||
    !s.fav.every((x: unknown) => typeof x === "string") ||
    !s.notes ||
    !Object.values(s.notes).every((x) => typeof x === "string") ||
    !s.settings ||
    !Object.entries(defaults).every(
      ([k, v]) => typeof s.settings[k] === typeof v,
    ) ||
    ![0, 1, 2].includes(s.settings.lang) ||
    ![0.65, 0.8, 1, 1.2].includes(s.settings.speed) ||
    ![1, 2, 3].includes(s.settings.repeat) ||
    ![10, 15, 30, 45, 60].includes(s.settings.goal)
  )
    throw Error("Invalid backup");
  return s;
}
