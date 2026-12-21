import { useState as use, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Volume2,
  LayoutDashboard,
  Route,
  BookOpen,
  Library,
  Layers,
  Headphones,
  Mic,
  MessagesSquare,
  Blocks,
  Cpu,
  History,
  ChartColumn,
  Settings as Gear,
  Menu,
  Moon,
  Sun,
  Flame,
  ArrowRight,
  ChevronRight,
  Target,
  Star,
  Check,
  AudioLines,
  GraduationCap,
  Play,
  X,
  BookMarked,
} from "lucide-react";
import Papa from "papaparse";
import {
  words,
  lessons,
  exampleFor,
  partOfSpeech,
  tips,
  terms,
  labs,
  extras,
  grammar,
  rule,
  tones,
  py,
  variants,
  zhuyin,
  type Line,
  type Word,
} from "./data";
import {
  db,
  profile,
  read,
  restore,
  stats,
  day,
  schedule,
  search,
  branch,
  preferred,
  backup,
  isWord,
  norm,
  type Settings,
} from "./core";
import { Transcript } from "./recognition";
import { Recorder, useVoice, stop } from "./audio";
import { menus, phases, labels } from "./labels";
import "@fontsource/noto-sans-thai/thai-400.css";
import "@fontsource/noto-sans-thai/thai-600.css";
import "./style.css";
const icons = [
  LayoutDashboard,
  Route,
  BookOpen,
  Library,
  Layers,
  Headphones,
  Mic,
  MessagesSquare,
  Blocks,
  Cpu,
  History,
  ChartColumn,
  Gear,
];
const slug =
  "home path lesson words cards listen speak chat grammar engineering review progress settings".split(
    " ",
  );
const route = () => Math.max(0, slug.indexOf(location.hash.slice(1)));
const root = createRoot(document.getElementById("root")!);
const data = await read().catch(() => {
  document.body.textContent =
    "IndexedDB unavailable · กรุณาเปิดพื้นที่จัดเก็บในเบราว์เซอร์";
  throw Error();
});
function saveError() {
  alert("Save failed · โปรดสำรองข้อมูล");
}
function download(name: string, value: unknown) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(value, null, 2)], { type: "application/json" }),
  );
  a.download = name + ".json";
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
function TextBackup({ lang }: { lang: number }) {
  const [value, write] = use("");
  const [error, fail] = use(false);
  return (
    <details>
      <summary>
        {
          [
            "สำรองหรือกู้คืนด้วยข้อความ JSON",
            "Backup or restore as text",
            "備份或還原文字",
          ][lang]
        }
      </summary>
      <button
        onClick={() => {
          write(JSON.stringify({ version: 2, data }));
          fail(false);
        }}
      >
        {["แสดงข้อมูลสำรอง", "Show backup", "顯示備份"][lang]}
      </button>
      <p>
        {
          [
            "คัดลอกไปเก็บในไฟล์ส่วนตัว หรือวางข้อมูลสำรองเพื่อกู้คืน",
            "Copy to a private file or paste a backup here.",
            "請複製到私人檔案或貼上備份。",
          ][lang]
        }
      </p>
      <textarea
        aria-label="JSON"
        rows={5}
        style={{ width: "100%" }}
        value={value}
        onFocus={(e) => e.target.select()}
        onChange={(e) => write(e.target.value)}
      />
      <button
        disabled={!value}
        onClick={async () => {
          try {
            const state = backup(value);
            if (
              confirm(
                ["แทนที่ข้อมูลทั้งหมด?", "Replace all data?", "取代全部資料？"][lang],
              )
            ) {
              await restore(state);
              location.reload();
            }
          } catch {
            fail(true);
          }
        }}
      >
        {["กู้คืนจากข้อความ", "Restore text", "還原文字"][lang]}
      </button>
      {error && <p role="alert">Invalid JSON · ข้อมูลไม่ถูกต้อง</p>}
    </details>
  );
}
function App() {
  const [, refresh] = use(0),
    [page, P] = use(route),
    [open, O] = use(false);
  const { events, settings: s, mine, notes, fav } = data,
    l = s.lang,
    m = menus[l],
    t = (th: string, en: string, zh: string) => [th, en, zh][l];
  const { play, sound, voices, voice, active, err, dismiss } = useVoice(s, t);
  function update() {
    refresh((x) => x + 1);
    profile(data).catch(saveError);
  }
  function change<K extends keyof Settings>(k: K, v: Settings[K]) {
    s[k] = v;
    update();
  }
  function log(kind: string, id: string | number, value = 1) {
    const row = { kind, id: String(id), value, day: day(), time: Date.now() };
    events.push(row);
    db.table("history").add(row).catch(saveError);
    refresh((x) => x + 1);
  }
  const { done, seconds, streak } = stats(events),
    cards = schedule(events),
    all = [...words, ...mine],
    due = all
      .filter((w) => (cards.get(w.id)?.due ?? Infinity) <= Date.now())
      .sort((a, b) => cards.get(a.id)!.due - cards.get(b.id)!.due);
  const next = lessons.find((x) => !done.has(x.i))?.i ?? 0;
  const [idx, I] = use(next),
    [gi, G] = use(0),
    [step, S] = use(0),
    [answer, A] = use(""),
    [show, H] = use(false),
    [mode, M] = use(0),
    [number, N] = use(0),
    [choice, B] = use(-1),
    [built, U] = use<number[]>([]),
    [q, Q] = use(""),
    [cat, C] = use(-2),
    [star, F] = use(false),
    [hide, D] = use(false),
    [hint, J] = use(false),
    [trans, T] = use(false),
    [pin, Y] = use(s.pin),
    [month, Z] = use(false);
  const lesson = lessons[idx],
    dialog = lesson.dialog,
    title = lesson.names[l],
    deck = words.filter((w) => w.lesson === idx),
    now = seconds[day()] || 0,
    minutes = Math.floor(now / 60),
    min = t("นาที", "min", "分鐘"),
    num = (n: number) => String(n + 1).padStart(2, "0");
  function clear() {
    A("");
    H(false);
    U([]);
    J(false);
    stop();
  }
  function reset() {
    clear();
    S(0);
    M(0);
    N(0);
    B(-1);
    D(false);
    T(false);
  }
  function go(n: number, i = idx) {
    I(i);
    reset();
    setCard("");
    R([]);
    O(false);
    P(n);
    location.hash = slug[n];
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    const hash = () => {
        P(route());
        reset();
        window.scrollTo(0, 0);
      },
      key = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          stop();
          O(false);
        }
      };
    window.addEventListener("hashchange", hash);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("hashchange", hash);
      window.removeEventListener("keydown", key);
    };
  }, []);
  useEffect(() => {
    let last = Date.now();
    const touch = () => {
      last = Date.now();
    };
    window.addEventListener("pointerdown", touch);
    window.addEventListener("keydown", touch);
    const timer = setInterval(() => {
      if (
        page > 0 &&
        page < 11 &&
        !document.hidden &&
        Date.now() - last < 120000
      )
        log("time", page, 5);
    }, 5000);
    return () => {
      clearInterval(timer);
      window.removeEventListener("pointerdown", touch);
      window.removeEventListener("keydown", touch);
    };
  }, [page]);
  document.documentElement.lang = ["th", "en", "zh-TW"][l];
  document.body.className = [
    s.dark ? "dark" : "",
    s.motion ? "still" : "",
    s.large ? "large" : "",
  ].join(" ");
  const reveal = t("เปิดคำตอบ", "Reveal", "顯示答案"),
    forward = t("ถัดไป", "Next", "下一個"),
    correct = t("ถูกต้อง", "Correct", "正確"),
    again = t("ลองอีกครั้ง", "Try again", "再試一次"),
    submit = t("ตรวจคำตอบ", "Check", "檢查"),
    begin = t("เริ่มเรียน", "Start lesson", "開始學習");
  function select(
    name: string,
    list: string[],
    v: number,
    set: (x: number) => void,
  ) {
    return (
      <label>
        {name}{" "}
        <select
          aria-label={name || list[0]}
          value={v}
          onChange={(e) => set(+e.target.value)}
        >
          {list.map((x, i) => (
            <option key={i} value={i}>
              {x}
            </option>
          ))}
        </select>
      </label>
    );
  }
  const picker = select(
    m[2],
    lessons.map((x) => x.names[l]),
    idx,
    (i) => {
      reset();
      I(i);
    },
  );
  function line(x: Line, force = false, chat = false) {
    const meanings = (
      <>
        {(s.thai || force) && <div>{x.th}</div>}
        {(s.english || force) && <small>{x.en}</small>}
      </>
    );
    return (
      <div className="line" key={x.zh}>
        <div>
          <b lang="zh-TW">{x.zh}</b>
          {(chat ? pin : s.pin) && (
            <div className="py">{x.reading || py(x.zh)}</div>
          )}
          {s.bopo && zhuyin[x.zh]}
          {chat && !trans ? null : s.immersion && !force ? (
            <details>
              <summary>TH / EN</summary>
              {meanings}
            </details>
          ) : (
            meanings
          )}
        </div>
        {sound(x.zh)}
      </div>
    );
  }
  const bar = (x: number) => (
    <div className="bar">
      <div style={{ width: Math.min(100, x * 100) + "%" }} />
    </div>
  );
  function chart(days: number) {
    return (
      <div className="chart">
        {Array.from({ length: days }, (_, i) => {
          const d = i - days + 1,
            sec = seconds[day(d)] || 0,
            date = new Date();
          date.setDate(date.getDate() + d);
          return (
            <div key={d} title={day(d) + " · " + sec + " s"}>
              <div className="track">
                <div
                  style={{
                    height: Math.min(100, (sec / (s.goal * 60)) * 100) + "%",
                  }}
                />
              </div>
              {days === 7 && (
                <small className={!d ? "today" : ""}>
                  {l === 0
                    ? ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"][date.getDay()]
                    : date.toLocaleDateString(["th-TH", "en", "zh-TW"][l], {
                        weekday: "short",
                      })}
                </small>
              )}
            </div>
          );
        })}
      </div>
    );
  }
  const lastListen = events.filter((x) => x.kind === "listen").at(-1),
    focus = lastListen && !lastListen.value ? Number(lastListen.id) : next;
  const seq = [10, 2, 5, 6, 4, 7],
    times = [0.15, 0.25, 0.15, 0.15, 0.1, 0.2];
  const recent = [
    ...new Set(
      events
        .filter((e) => e.kind === "review")
        .map((e) => e.id)
        .reverse(),
    ),
  ]
    .map((id) => all.find((x) => x.id === id))
    .filter(Boolean) as Word[];
  function home() {
    return (
      <>
        <div className="welcome">
          <div>
            <h1>
              {t("สวัสดี", "Hello", "你好")}
              {s.name ? ", " + s.name : ""}!
            </h1>
            <span>
              {t(
                "วันนี้มาฝึกภาษาจีนไปอีกขั้นกันเถอะ",
                "Ready for today’s Mandarin practice?",
                "今天一起練習華語吧",
              )}
            </span>
          </div>
          <div className="streak">
            <Flame />
            {streak} {t("วันต่อเนื่อง", "day streak", "天連續學習")}
          </div>
        </div>
        <div className="grid">
          <section className="hero">
            <div className="tag">
              <BookOpen />
              {t("บทเรียนแนะนำ", "Recommended", "推薦課程")}
            </div>
            <small>
              PHASE 0{lessons[next].phase}　 /　 LESSON {num(next)}
            </small>
            <h2>{lessons[next].names[l]}</h2>
            <div>
              {lessons[next].names[l === 2 ? 1 : 2]}　 ·　 10{" "}
              {t("คำศัพท์", "words", "個詞")}
            </div>
            <button className="primary" onClick={() => go(2, next)}>
              {done.size ? t("เรียนต่อ", "Continue", "繼續") : begin}
              <ArrowRight />
            </button>
          </section>
          <section className="goal">
            <h3>
              <Target />
              {t("เป้าหมายวันนี้", "Daily goal", "今日目標")}
            </h3>
            <div
              className="ring"
              style={{
                background:
                  "conic-gradient(var(--green) " +
                  Math.min(100, (now / s.goal / 60) * 100) +
                  "%,var(--track) 0)",
              }}
            >
              <div>
                <strong>
                  {minutes}
                  <small> / {s.goal}</small>
                </strong>
                {min}
              </div>
            </div>
            <button className="link" onClick={() => go(12)}>
              {t("ปรับเป้าหมาย", "Edit goal", "編輯目標")}
              <ChevronRight />
            </button>
          </section>
          <section>
            <div className="between">
              <h3>{t("ฝึกด่วน", "Quick practice", "快速練習")}</h3>
              <small>
                {s.goal} {min} / {t("วัน", "day", "天")}
              </small>
            </div>
            <div className="quick">
              {[10, 5, 6].map((n, i) => {
                const Icon = icons[n];
                return (
                  <button key={n} onClick={() => go(n, n === 5 ? focus : next)}>
                    <i>
                      <Icon />
                    </i>
                    <b>{m[n]}</b>
                    <small>
                      {
                        [
                          due.length + " " + t("คำถึงกำหนด", "due", "待複習"),
                          t("ฟังจับใจความ", "Listen for meaning", "聽懂意思"),
                          t("พูดตามวันนี้", "Daily shadowing", "今天跟讀"),
                        ][i]
                      }
                    </small>
                  </button>
                );
              })}
            </div>
          </section>
          <section>
            <h3>
              <ChartColumn />
              {t("กิจกรรม 7 วัน", "Last 7 days", "最近七天")}
            </h3>
            {chart(7)}
          </section>
          <section>
            <h3>{t("แผนการเรียนวันนี้", "Daily sequence", "今日安排")}</h3>
            {seq.map((n, i) => (
              <button
                className="row"
                key={n}
                onClick={() => go(n, n === 5 ? focus : next)}
              >
                <small>{num(i)}</small>
                {m[n]}
                <span>
                  {Math.round(
                    s.goal * times.slice(0, i + 1).reduce((a, b) => a + b),
                  ) -
                    Math.round(
                      s.goal * times.slice(0, i).reduce((a, b) => a + b, 0),
                    )}{" "}
                  {min}
                </span>
                <ChevronRight />
              </button>
            ))}
          </section>
          <div>
            <section>
              <h3>
                <GraduationCap />
                {m[1]}
              </h3>
              <p>
                {done.size} / {lessons.length} {m[2]}
              </p>
              {bar(done.size / lessons.length)}
            </section>
            <section>
              <h3>{t("คำศัพท์ล่าสุด", "Recent reviews", "最近複習")}</h3>
              {recent.length ? (
                recent.slice(0, 3).map((w) => line(w))
              ) : (
                <button className="link" onClick={() => go(4, next)}>
                  {m[4]}
                  <ArrowRight />
                </button>
              )}
            </section>
          </div>
        </div>
      </>
    );
  }
  function path(eng: boolean) {
    return (
      <>
        {eng && (
          <section>
            <h2>Digital Boost Converter</h2>
            <p>
              {t(
                "แนะนำให้เรียนบท 01–06 ก่อน แล้วฝึกอธิบายจากอินพุตไปถึงผลทดลอง",
                "Start with 01–06, then explain inputs through results.",
                "建議先學第 01–06 課，再練習說明實驗結果。",
              )}
            </p>
            {[29, 34, 36, 35, 33, 31, 37].map((i) => (
              <button key={i} onClick={() => go(2, i)}>
                {lessons[i].names[l]}
                <ChevronRight />
              </button>
            ))}
            <details>
              <summary>Vout · D · PWM · MCU</summary>
              {[29, 34, 36, 35, 33, 31, 37].flatMap((i) =>
                lessons[i].dialog.map((x) => line(x)),
              )}
              {extras.slice(-3).map((x) => line(x))}
            </details>
            <details>
              <summary>2 + 3 = 5 · 3² · 3.3 V · 100 kHz</summary>
              {[
                lessons[25].dialog[0],
                lessons[25].dialog[1],
                extras[30],
                lessons[29].dialog[4],
                lessons[36].dialog[4],
              ].map((x) => line(x))}
            </details>
            <details>
              <summary>ADC · PWM · UART · SPI · I²C · LTspice · PCB</summary>
              {labs.map((x, i) => (
                <div key={i}>
                  <h3>{["UART", "SPI", "I²C", "LTspice", "PCB"][i]}</h3>
                  {line(x)}
                </div>
              ))}
              {extras.slice(38, -3).map((x) => line(x))}
            </details>
          </section>
        )}
        {phases[l].map((phase, p) =>
          eng && p < 4 ? null : (
            <section key={p}>
              <h3>
                0{p + 1}　{phase}
              </h3>
              {lessons
                .filter((x) => x.phase === p + 1)
                .map((x) => (
                  <button className="row" key={x.i} onClick={() => go(2, x.i)}>
                    <small>{num(x.i)}</small>
                    {x.names[l]}
                    <span>
                      {done.has(x.i) ? <Check /> : x.names[l === 2 ? 1 : 2]}
                    </span>
                    <ChevronRight />
                  </button>
                ))}
            </section>
          ),
        )}
      </>
    );
  }
  function vocab() {
    const filtered = all.filter(
      (w) =>
        (cat === -2 || cat === w.lesson || (cat === 40 && terms.has(w.zh))) &&
        (!star || fav.includes(w.id)) &&
        search(w, q),
    );
    function edit(w?: Word) {
      const zh = prompt("繁體中文", w?.zh)?.trim(),
        th = zh && prompt("ภาษาไทย", w?.th)?.trim(),
        en = th && prompt("English", w?.en)?.trim();
      if (!zh || !th || !en) return;
      const reading = prompt("Pinyin", w?.reading || py(zh)) || py(zh);
      if (w) Object.assign(w, { zh, th, en, reading });
      else
        mine.push({
          id: "u-" + crypto.randomUUID(),
          zh,
          th,
          en,
          reading,
          lesson: -1,
        });
      C(-1);
      Q("");
      F(false);
      update();
    }
    return (
      <section>
        <div className="flex">
          <input
            placeholder="搜尋 · Pinyin · ไทย · English"
            aria-label="Search"
            value={q}
            onChange={(e) => Q(e.target.value)}
          />
          {select(
            "",
            [
              t("ทั้งหมด", "All", "全部"),
              t("ของฉัน", "Personal", "個人"),
              ...lessons.map((x) => x.names[l]),
              m[9],
            ],
            cat + 2,
            (i) => C(i - 2),
          )}
          <button aria-label="Favorites" onClick={() => F(!star)}>
            <Star fill={star ? "orange" : "none"} />
          </button>
          <button onClick={() => edit()}>+ {m[3]}</button>
          <button onClick={() => download("vocabulary", filtered)}>
            ↓ JSON
          </button>
          {upload(false)}
        </div>
        <p>
          {filtered.length} / {all.length}
        </p>
        {filtered.map((w) => {
          const is = fav.includes(w.id),
            ex = exampleFor(w);
          return (
            <article key={w.id}>
              <button
                aria-label={"★ " + w.zh}
                onClick={() => {
                  data.fav = is
                    ? fav.filter((id) => id !== w.id)
                    : [...fav, w.id];
                  update();
                }}
              >
                <Star fill={is ? "orange" : "none"} />
              </button>
              {line(w)}
              <details>
                <summary>
                  {lessons[w.lesson]?.names[l] || "Personal"} ·{" "}
                  {cards.get(w.id)?.state || "new"} {notes[w.id] ? "✎" : ""}
                </summary>
                {ex && line(ex)}
                {w.lesson >= 0 && (
                  <>
                    <p>
                      {partOfSpeech(w.zh)} · Phase {lessons[w.lesson].phase} ·{" "}
                      {tips[w.lesson][0]}
                    </p>
                    <p>⚠ {tips[w.lesson][1]}</p>
                    {words
                      .filter((r) => r.lesson === w.lesson && r.id !== w.id)
                      .slice(0, 3)
                      .map((r) => (
                        <span key={r.id}>
                          {r.zh}
                          {sound(r.zh)}{" "}
                        </span>
                      ))}
                  </>
                )}
                {variants[w.zh] && (
                  <p>
                    TW {w.zh} · Alternative {variants[w.zh]}{" "}
                    {sound(variants[w.zh])}
                  </p>
                )}
                <p>{notes[w.id]}</p>
                <button
                  onClick={() => {
                    notes[w.id] =
                      prompt("Note", notes[w.id]) ?? notes[w.id] ?? "";
                    update();
                  }}
                >
                  ✎ Note
                </button>
                {w.lesson < 0 && <button onClick={() => edit(w)}>Edit</button>}
                <button
                  onClick={() => {
                    go(4, Math.max(0, w.lesson));
                    Q("");
                    setCard(w.id);
                  }}
                >
                  {m[4]}
                </button>
              </details>
            </article>
          );
        })}
      </section>
    );
  }
  const [card, setCard] = use(""),
    [rated, R] = use<string[]>([]);
  function flash() {
    const list =
      page === 10 ? due : [...deck, ...all.filter((w) => w.lesson !== idx)];
    const w =
      (page === 4 && all.find((x) => x.id === card)) ||
      list.find((x) => !rated.includes(x.id)) ||
      list[0];
    if (!w)
      return (
        <section>
          {t("ยังไม่มีคำที่ถึงกำหนด", "No cards due", "尚無待複習字卡")}{" "}
          <button onClick={() => go(4)}>{m[4]}</button>
        </section>
      );
    const example = exampleFor(w);
    const prompt = [
      w.zh,
      w.th,
      w.zh,
      w.en,
      "♪",
      l === 1 ? w.en : w.th,
      w.reading || py(w.zh),
      example?.zh.replace(w.zh, "____") || w.th,
    ][mode];
    return (
      <section className="center">
        {select(
          "",
          [
            "中文 → ไทย",
            "ไทย → 中文",
            "中文 → EN",
            "EN → 中文",
            "♪ → TH / EN",
            "Meaning → 中文",
            "Pinyin → 中文",
            "填空 · Cloze",
          ],
          mode,
          (i) => {
            M(i);
            clear();
          },
        )}
        <h1>{prompt}</h1>
        {mode === 4 && (
          <button aria-label="Play card" onClick={() => play([w.zh])}>
            <Volume2 />
          </button>
        )}
        {s.pin && [0, 2].includes(mode) && <p>{w.reading || py(w.zh)}</p>}
        <p>
          <label>
            <input
              type="checkbox"
              checked={s.pin}
              onChange={() => change("pin", !s.pin)}
            />{" "}
            Pinyin
          </label>
        </p>
        {!show ? (
          <button className="primary" onClick={() => H(true)}>
            {reveal}
          </button>
        ) : (
          <>
            {line(w, true)}
            {example && line(example, true)}
            {["Again", "Hard", "Good", "Easy"].map((x, i) => (
              <button
                key={x}
                onClick={() => {
                  log("review", w.id, i);
                  R([...rated, w.id]);
                  setCard("");
                  clear();
                }}
              >
                {x}
              </button>
            ))}
          </>
        )}
      </section>
    );
  }
  function build(parts: string[], check: () => void) {
    return (
      <>
        <div className="tray">
          {built.map((k, i) => (
            <button key={k} onClick={() => U(built.filter((_, j) => j !== i))}>
              {parts[k]}
            </button>
          ))}
        </div>
        {parts.map((_, i) => {
          const k = (i + 1) % parts.length;
          return (
            <button
              key={k}
              disabled={built.includes(k) || show}
              onClick={() => U([...built, k])}
            >
              {parts[k]}
            </button>
          );
        })}
        <p>
          <button
            disabled={!built.length || show}
            className="primary"
            onClick={check}
          >
            {submit}
          </button>
        </p>
      </>
    );
  }
  function grammarLab(i: number) {
    const topic = grammar[i],
      n = number % 2,
      x = topic.examples[n],
      parts = topic.parts[n],
      ok = built.map((k) => parts[k]).join("") === x.zh;
    return (
      <section>
        {select(
          m[8],
          grammar.map((y) => y.pattern),
          i,
          (k) => {
            G(k);
            clear();
            N(0);
          },
        )}
        <h2>
          {topic.pattern} {sound(topic.examples[1 - n].zh)}
        </h2>
        <p>{topic.note}</p>
        {line(topic.examples[1 - n])}
        <h3>
          {x.th} · {x.en}
        </h3>
        {build(parts, () => {
          log("grammar", i, +ok);
          H(true);
        })}
        {show && (
          <>
            <b>{ok ? correct : again}</b>
            {line(x, true)}
            <button
              onClick={() => {
                clear();
                if (ok) N(number + 1);
              }}
            >
              {ok ? forward : again}
            </button>
          </>
        )}
      </section>
    );
  }
  const [speedUp, V] = use(false);
  function listen(embedded = false) {
    const type = embedded ? 0 : mode,
      round = number,
      unit =
        type === 6
          ? tones
          : type === 1 || type === 0
            ? !embedded && recent.length
              ? [
                  ...recent.filter((w) => w.lesson === idx),
                  ...deck.filter((w) => !recent.includes(w)),
                ]
              : deck
            : dialog;
    const n =
        type === 6
          ? (round * 3 + 2) % 5
          : type === 5
            ? 1 + (round % 2)
            : round % unit.length,
      x = unit[n],
      text = x.zh;
    const prompt = [
      "♪ → TH / EN",
      "♪ → 中文",
      "♪ → ⌨ 中文",
      "♪ → 排序",
      "♪ → ____",
      "Dialogue · B → TH / EN",
      "Tone 1–5",
      "0.65× → 1×",
    ][type];
    const parts = Array.from(norm(text)),
      blank = Math.floor(parts.length / 2);
    const expected = type === 4 ? parts[blank] : norm(text);
    const options =
      type === 6
        ? ["1", "2", "3", "4", "5"]
        : [0, 1, 2]
            .map((j) => unit[(n + j + (round % 3)) % unit.length])
            .sort((a, b) => a.zh.localeCompare(b.zh));
    const chosen = type === 3 ? built.map((k) => parts[k]).join("") : answer;
    function check(v: string) {
      if (show) return;
      A(v);
      H(true);
      log("listen", idx, Number(norm(v) === expected));
    }
    const ok = norm(chosen) === expected;
    return (
      <section className="center">
        {!embedded &&
          select(
            m[5],
            [
              "Meaning",
              "Identify",
              "Dictation",
              "Arrange",
              "Missing",
              "Dialogue",
              "Tone",
              "Slow → Normal",
            ],
            type,
            (i) => {
              M(i);
              clear();
              N(0);
              V(false);
            },
          )}
        <h3>{prompt}</h3>
        <button
          className="primary"
          aria-label="Play exercise"
          onClick={() => {
            play(
              type === 5 ? [dialog[0].zh, text] : [text],
              type === 7 ? (speedUp ? 1 : 0.65) : s.speed,
            );
            V(true);
          }}
        >
          <AudioLines />
          {type === 7
            ? speedUp
              ? "1×"
              : "0.65×"
            : t("ฟังเสียง", "Listen", "播放")}
        </button>
        <p />
        {type === 4 && <h2>{parts.map((c, i) => (i === blank ? "＿" : c))}</h2>}
        {type === 3 ? (
          build(parts, () => check(chosen))
        ) : [2, 4, 7].includes(type) ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              check(answer);
            }}
          >
            <input
              aria-label="中文"
              required
              disabled={show}
              value={answer}
              onChange={(e) => A(e.target.value)}
            />
            <button disabled={show}>{submit}</button>
          </form>
        ) : (
          options.map((v, i) => (
            <button
              className="option"
              key={i}
              disabled={show}
              onClick={() => check(typeof v === "string" ? tones[i].zh : v.zh)}
            >
              {typeof v === "string"
                ? v
                : type === 1
                  ? v.zh
                  : l === 1
                    ? v.en
                    : v.th}
            </button>
          ))
        )}
        {show && (
          <div role="status">
            <h3>{ok ? correct : again}</h3>
            {line(x, true)}
            {type === 6 ? (
              <p>
                {n + 1} · {["สูงราบ", "ไต่ขึ้น", "ต่ำแล้วขึ้น", "ตกเร็ว", "เบา"][n]}
              </p>
            ) : (
              <p>
                {type === 4 ? expected + " · " : ""}
                {dialog.find((y) => y.zh.includes(text))?.th || title}
              </p>
            )}
            {!embedded && (
              <button
                onClick={() => {
                  clear();
                  N(number + 1);
                  V(false);
                }}
              >
                {forward}
              </button>
            )}
          </div>
        )}
      </section>
    );
  }
  function speak() {
    const x =
      mode === 2
        ? tones[number % 5]
        : mode === 3
          ? words[[0, 6, 7, 12, 14][number % 5]]
          : dialog[(number + 1) % 5];
    return (
      <section>
        {select(
          m[6],
          [
            "Listen & repeat",
            "Shadowing",
            "Pinyin · mā má mǎ mà ma",
            "Tone pairs",
          ],
          mode,
          (i) => {
            M(i);
            N(0);
            clear();
          },
        )}
        {line(x)}
        <button
          onClick={() =>
            play(
              mode === 1 ? dialog.map((y) => y.zh) : [x.zh, x.zh],
              s.speed,
              mode === 1 ? 400 : 2700,
            )
          }
        >
          <Play />
          {mode === 1 ? "Shadowing" : "× 2"}
        </button>
        <button
          onClick={() => {
            clear();
            N(number + 1);
          }}
        >
          {forward}
        </button>
        <p>
          {t(
            "ไฟล์เสียงอยู่ในหน้านี้เท่านั้น ฟังเทียบแล้วประเมินตนเอง",
            "Recordings last only on this screen. Compare by ear and self-assess.",
            "錄音只留在此頁，請自行比較。",
          )}
        </p>
        <Recorder
          key={idx + "-" + mode + "-" + number}
          t={t}
          onAttempt={() => log("speak", idx)}
        />
        <Transcript t={t} key={x.zh} target={x.zh} />
        <button
          onClick={() => {
            log("self", idx, 0);
            J(true);
          }}
        >
          {again}
        </button>
        <button
          onClick={() => {
            log("self", idx);
            J(true);
          }}
        >
          {t("มั่นใจ", "Confident", "有信心")}
        </button>
        {hint && <Check />}
      </section>
    );
  }
  function chat() {
    const valid = step === 0 ? dialog.slice(1, 3) : [dialog[4]],
      other = dialog[step === 0 ? 0 : 3],
      script = [
        dialog[0],
        dialog[choice < 0 ? 1 : choice],
        dialog[3],
        dialog[4],
      ];
    function send(v: string) {
      const k = branch(v, valid);
      if (k === -1) {
        H(true);
        return;
      }
      clear();
      if (!step) {
        B(k + 1);
        play([dialog[3].zh]);
      } else log("chat", idx);
      S(step + 1);
    }
    return (
      <section>
        {[
          ["Audio only", hide, () => D(!hide)],
          ["Pinyin", pin, () => Y(!pin)],
          ["TH / EN", trans, () => T(!trans)],
        ].map(([name, on, fn]) => (
          <label key={String(name)}>
            <input
              type="checkbox"
              checked={Boolean(on)}
              onChange={fn as () => void}
            />
            {String(name)}{" "}
          </label>
        ))}
        {step === 2 ? (
          <>
            <h2>{correct}</h2>
            {script.map((v) => line(v, true))}
            <p>{grammar[rule[idx]].note}</p>
            <button onClick={() => play(script.map((v) => v.zh))}>
              <Play /> Replay
            </button>
            <button onClick={reset}>{again}</button>
          </>
        ) : (
          <>
            {step === 1 && !hide && line(dialog[choice], false, true)}
            {hide ? (
              <p>
                <button onClick={() => play([other.zh])}>
                  <Volume2 />
                </button>
              </p>
            ) : (
              line(other, false, true)
            )}
            {!hide &&
              s.beginner &&
              [...valid, lessons[(idx + 3) % 40].dialog[1]]
                .sort((a, b) => a.zh.localeCompare(b.zh))
                .map((v) => (
                  <div key={v.zh} className="flex">
                    <button onClick={() => send(v.zh)}>
                      {v.zh} {pin && py(v.zh)} {trans && v.th}
                    </button>
                    {sound(v.zh)}
                  </div>
                ))}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(answer);
              }}
            >
              <input
                required
                placeholder="中文"
                aria-label="Reply"
                value={answer}
                onChange={(e) => A(e.target.value)}
              />
              <button>{submit}</button>
            </form>
            <Transcript t={t} key={other.zh} target={other.zh} reply={A} />
            <button onClick={() => J(!hint)}>Hint</button>
            {hint && valid.map((y) => line(y, true))}
            {show && (
              <p>
                {t(
                  "คำตอบไม่ตรงกับบทฝึก ดูตัวอย่างใน Hint",
                  "Outside this script. Check Hint.",
                  "不在練習範圍內，請看提示。",
                )}
              </p>
            )}
          </>
        )}
      </section>
    );
  }
  function daily() {
    const stages = [m[7], m[3], m[8], m[5], m[4], m[6], m[7]];
    return (
      <>
        <section>
          <small>
            LESSON {num(idx)}　 /　 {step + 1} OF 7
          </small>
          <h2>
            {title} · {stages[step]}
          </h2>
          {bar((step + 1) / 7)}
          {step === 0 && (
            <>
              {idx === 0 && (
                <details open>
                  <summary>mā · má · mǎ · mà · ma</summary>เสียง 1 สูงราบ 2 ไต่ขึ้น 3
                  ต่ำแล้วขึ้นเมื่ออ่านเดี่ยว 4 ตกเร็ว 5 เบาสั้น
                  พินอินใช้ตัวอักษรโรมันและเครื่องหมายบอกเสียง ลองฟังแล้วพูดตาม
                  เมื่อเสียงสามติดกันอย่าง 你好 พยางค์แรกออกใกล้เสียงสอง
                  {tones.map((x) => line(x))}
                </details>
              )}
              <p>
                {t(
                  "รับบท B แล้วตอบคู่สนทนา",
                  "Take role B and answer aloud.",
                  "請扮演 B 回答。",
                )}
              </p>
              <button
                onClick={() => play([0, 1, 3, 4].map((i) => dialog[i].zh))}
              >
                <Play /> A ↔ B
              </button>
              {[0, 1, 3, 4].map((i, j) => (
                <div key={i}>
                  <small>{j % 2 ? "B" : "A"}</small>
                  {line(dialog[i])}
                </div>
              ))}
            </>
          )}
          {step === 1 && (
            <>
              <p>{tips[idx].join(" · ")}</p>
              {deck.map((w) => line(w))}
            </>
          )}
          {step === 2 && (
            <>
              <h2>{grammar[rule[idx]].pattern}</h2>
              <p>{grammar[rule[idx]].note}</p>
              {grammar[rule[idx]].examples.map((v) => line(v))}
            </>
          )}
          {step === 4 && (
            <>
              <h2>
                {dialog[1].th} · {dialog[1].en}
              </h2>
              {show ? (
                line(dialog[1], true)
              ) : (
                <button onClick={() => H(true)}>{reveal}</button>
              )}
            </>
          )}
          {step === 5 && (
            <>
              {line(dialog[1])}
              <Recorder t={t} onAttempt={() => log("speak", idx)} />
            </>
          )}
          {step === 6 && (
            <>
              <p>
                {t(
                  "ตอบเองโดยไม่อ่านคำแปล แล้วเปิดบทสนทนาเพื่อฝึกต่อ",
                  "Respond without translation, then practice in Conversation.",
                  "先自行回答，再練習對話。",
                )}
              </p>
              {sound(dialog[0].zh)}
              <button onClick={() => go(7)}>{m[7]}</button>
            </>
          )}
        </section>
        {step === 3 && listen(true)}
        <div className="between">
          <button
            disabled={!step}
            onClick={() => {
              S(step - 1);
              clear();
            }}
          >
            ←
          </button>
          <button
            className="primary"
            disabled={[3, 4].includes(step) && !show}
            onClick={() => {
              if (step === 6) {
                log("lesson", idx);
                go(0);
                return;
              }
              if (!step) log("read", idx);
              clear();
              S(step + 1);
              window.scrollTo(0, 0);
            }}
          >
            {step === 6
              ? t("จบบทเรียน", "Complete lesson", "完成課程")
              : forward}
            <ArrowRight />
          </button>
        </div>
      </>
    );
  }
  function upload(full: boolean) {
    return (
      <label className="upload">
        ↑ {full ? "Restore JSON" : "CSV / JSON"}
        <input
          aria-label={full ? "Restore" : "Import words"}
          type="file"
          accept={full ? ".json" : ".json,.csv"}
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (!f) return;
            try {
              const raw = await f.text();
              if (full) {
                const st = backup(raw);
                if (
                  confirm(
                    t(
                      "แทนที่ข้อมูลทั้งหมด?",
                      "Replace local data?",
                      "取代全部資料？",
                    ),
                  )
                ) {
                  await restore(st);
                  location.reload();
                }
              } else {
                const csv = Papa.parse<Word>(raw, {
                    header: true,
                    skipEmptyLines: true,
                  }),
                  items: Word[] = f.name.toLowerCase().endsWith(".csv")
                    ? csv.errors.length
                      ? []
                      : csv.data
                    : JSON.parse(raw);
                if (
                  !Array.isArray(items) ||
                  !items.length ||
                  !items.every(isWord)
                )
                  throw Error();
                for (const { zh, en, th, reading } of items)
                  if (![...words, ...mine].some((x) => x.zh === zh))
                    mine.push({
                      id: "u-" + crypto.randomUUID(),
                      zh,
                      en,
                      th,
                      reading: reading || py(zh),
                      lesson: -1,
                    });
                C(-1);
                Q("");
                F(false);
                update();
              }
            } catch {
              alert("Invalid file · ไฟล์ไม่ถูกต้อง");
            }
          }}
        />
      </label>
    );
  }
  function settings() {
    return (
      <>
        <section>
          <h3>{m[12]}</h3>
          <label>
            {t("ชื่อเล่น", "Nickname", "暱稱")}{" "}
            <input
              value={s.name}
              onChange={(e) => change("name", e.target.value)}
            />
          </label>
          {select("Language", ["ไทย", "English", "繁體中文"], l, (i) =>
            change("lang", i),
          )}
          {select(
            t("เป้าหมาย", "Goal", "目標"),
            [10, 15, 30, 45, 60].map((x) => x + " " + min),
            [10, 15, 30, 45, 60].indexOf(s.goal),
            (i) => change("goal", [10, 15, 30, 45, 60][i]),
          )}
          {(
            [
              "pin",
              "bopo",
              "thai",
              "english",
              "beginner",
              "immersion",
              "large",
              "dark",
              "motion",
            ] as const
          ).map((k, i) => (
            <label className="row" key={k}>
              {labels[l][i]}
              <input
                type="checkbox"
                checked={s[k]}
                onChange={() => change(k, !s[k])}
              />
            </label>
          ))}
        </section>
        <section>
          <h3>
            <Volume2 /> zh-TW
          </h3>
          {select(
            "Voice",
            [
              "Auto · zh-TW",
              ...voices.map(
                (v) =>
                  v.name + " · " + v.lang + (v.localService ? " · Local" : ""),
              ),
            ],
            voices.findIndex((v) => v.voiceURI === s.voice) + 1,
            (i) => change("voice", voices[i - 1]?.voiceURI || ""),
          )}
          {select(
            "Speed",
            ["0.65×", "0.8×", "1×", "1.2×"],
            [0.65, 0.8, 1, 1.2].indexOf(s.speed),
            (i) => change("speed", [0.65, 0.8, 1, 1.2][i]),
          )}
          {select("Repeat", ["1", "2", "3"], s.repeat - 1, (i) =>
            change("repeat", i + 1),
          )}
          {line(words[0])}
          <p>
            {t(
              "เพิ่มเสียงจีนตัวเต็ม (ไต้หวัน) ในการตั้งค่าภาษาและเสียงพูดของระบบ แล้วเปิดเบราว์เซอร์ใหม่ เสียงออฟไลน์ขึ้นอยู่กับอุปกรณ์",
              "Install Chinese (Taiwan) in system speech settings and restart the browser. Offline voice support varies.",
              "請在系統語音設定安裝臺灣華語並重開瀏覽器。離線語音依裝置而定。",
            )}
          </p>
        </section>
        <section>
          <h3>IndexedDB</h3>
          <p>
            {t(
              "เก็บเฉพาะเบราว์เซอร์นี้ ไม่มีซิงก์อัตโนมัติ ไฟล์สำรองไม่รวมเสียงอัด",
              "Local to this browser. No automatic sync. Recordings excluded.",
              "僅儲存在本機，無自動同步。備份不含錄音。",
            )}
          </p>
          <button
            onClick={() => download("mandarin-backup", { version: 2, data })}
          >
            ↓ Backup JSON
          </button>
          {upload(true)}
          <TextBackup lang={l} />
          <button
            onClick={async () => {
              if (
                confirm(
                  t(
                    "ลบประวัติการเรียนทั้งหมด?",
                    "Delete all progress?",
                    "刪除所有學習紀錄？",
                  ),
                )
              ) {
                await restore({ ...data, events: [] });
                location.reload();
              }
            }}
          >
            Reset progress
          </button>
        </section>
      </>
    );
  }
  function progress() {
    return (
      <>
        <section>
          <h2>
            {Math.floor(Object.values(seconds).reduce((a, b) => a + b, 0) / 60)}{" "}
            {min} · {done.size} / 40
          </h2>
          <button onClick={() => Z(!month)}>
            {month ? 7 : 30} {t("วัน", "days", "天")}
          </button>
          {chart(month ? 30 : 7)}
          <p>
            {t(
              "นับทุก 5 วินาทีในหน้าเรียนที่เปิดอยู่ หยุดเมื่อไม่โต้ตอบ 2 นาที การจำคิดจาก Hard ขึ้นไป การฟังคิดจากคำตอบถูก",
              "Study ticks every 5 s until idle for 2 min. Recall counts Hard or better. Listening counts correct answers.",
              "學習每五秒計時，閒置兩分鐘暫停。字卡以 Hard 以上計，聽力以答對計。",
            )}
          </p>
          {[
            "review",
            "read",
            "listen",
            "speak",
            "grammar",
            "chat",
            "lesson",
          ].map((k, i) => {
            const rows = events.filter(
                (e) => e.kind === k && (i !== 6 || +e.id >= 25),
              ),
              hits = rows.filter((e) => e.value > 0).length;
            return (
              <div className="row" key={k}>
                {
                  [
                    m[4],
                    t("อ่าน", "Reading", "閱讀"),
                    m[5],
                    m[6],
                    m[8],
                    m[7],
                    m[9],
                  ][i]
                }
                <span>
                  {[0, 2, 4].includes(i) && rows.length
                    ? hits +
                      " / " +
                      rows.length +
                      " · " +
                      Math.round((100 * hits) / rows.length) +
                      "%"
                    : rows.length}
                </span>
              </div>
            );
          })}
        </section>
        <section>
          <h3>
            {m[10]} · {cards.size}
          </h3>
          {recent.map((w) => (
            <details key={w.id}>
              <summary>
                {w.zh} · {cards.get(w.id)?.reps} →{" "}
                {new Date(cards.get(w.id)!.due).toLocaleString()}
              </summary>
              {line(w)}
              {events
                .filter((e) => e.kind === "review" && e.id === w.id)
                .map((e, i) => (
                  <p key={i}>
                    {new Date(e.time).toLocaleString()} ·{" "}
                    {["Again", "Hard", "Good", "Easy"][e.value]}
                  </p>
                ))}
            </details>
          ))}
        </section>
      </>
    );
  }
  const Icon = icons[page];
  return (
    <>
      {open && (
        <button
          className="overlay"
          aria-label="Close"
          onClick={() => O(false)}
        />
      )}
      <aside className={open ? "open" : ""}>
        <div className="brand">
          <img src="./icon192.png" alt="" />
          Mandarin<span>FOR ENGINEERS</span>
        </div>
        <nav>
          {m.map((label, i) => {
            const Mark = icons[i];
            return (
              <div key={i}>
                {[0, 4, 10].includes(i) && (
                  <small>
                    {i === 0
                      ? t("การเรียน", "Study", "學習")
                      : i === 4
                        ? t("ฝึกทักษะ", "Practice", "練習")
                        : t("ส่วนตัว", "Personal", "個人")}
                  </small>
                )}
                <a
                  aria-current={page === i ? "page" : undefined}
                  href={"#" + slug[i]}
                  onClick={(e) => {
                    e.preventDefault();
                    go(i);
                  }}
                >
                  <Mark />
                  {label}
                  {i === 10 && due.length > 0 && <span>{due.length}</span>}
                </a>
              </div>
            );
          })}
        </nav>
        <footer>TAIWAN EDITION</footer>
      </aside>
      <main>
        <header>
          <button className="mobile" aria-label="Menu" onClick={() => O(!open)}>
            <Menu />
          </button>
          <Icon />
          {m[page]}
          <div />
          <button aria-label="Theme" onClick={() => change("dark", !s.dark)}>
            {s.dark ? <Sun /> : <Moon />}
          </button>
          {select("", ["ไทย", "EN", "繁中"], l, (i) => change("lang", i))}
          <button
            className="avatar"
            aria-label="Profile"
            onClick={() => go(12)}
          >
            {s.name.slice(0, 1) || <BookMarked />}
          </button>
        </header>
        <div className="body" key={page}>
          {page !== 0 && (
            <div className="between">
              <h1>{m[page]}</h1>
              {[2, 5, 6, 7].includes(page) && picker}
            </div>
          )}
          {page !== 0 && preferred(voices) < 0 && (
            <p className="notice">
              {t(
                "ไม่พบเสียงไต้หวัน",
                "No Taiwan voice detected",
                "未偵測到臺灣語音",
              )}{" "}
              · {voice?.lang || "zh-TW"}{" "}
              <button onClick={() => go(12)}>{m[12]}</button>
            </p>
          )}
          {[
            home,
            () => path(false),
            daily,
            vocab,
            flash,
            () => listen(),
            speak,
            chat,
            () => grammarLab(gi),
            () => path(true),
            flash,
            progress,
            settings,
          ][page]()}
        </div>
      </main>
      {(active || err) && (
        <div role="status" className="player">
          <AudioLines />
          {err || voice?.lang || "zh-TW"}
          <button
            aria-label="Stop"
            onClick={() => {
              stop();
              dismiss();
            }}
          >
            <X />
          </button>
        </div>
      )}
    </>
  );
}
root.render(<App />);
if (
  location.protocol !== "file:" &&
  import.meta.env.PROD &&
  "serviceWorker" in navigator
)
  navigator.serviceWorker.register("./sw.js");
