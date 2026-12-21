import { useState, useRef, useEffect } from "react";
import { norm } from "./core";
import { type T } from "./audio";
type Recognition = {
  lang: string;
  start(): void;
  abort(): void;
  onresult: (e: { results: { transcript: string }[][] }) => void;
  onend: () => void;
  onerror: () => void;
};
type Engine = new () => Recognition;
export function Transcript({
  target,
  t,
  reply,
}: {
  target: string;
  t: T;
  reply?: (s: string) => void;
}) {
  const engine = window as Window & {
    SpeechRecognition?: Engine;
    webkitSpeechRecognition?: Engine;
  };
  const Constructor =
    engine.SpeechRecognition || engine.webkitSpeechRecognition;
  const current = useRef<Recognition | null>(null);
  const [texts, set] = useState<string[]>([]),
    [running, R] = useState(false),
    [error, E] = useState(false);
  useEffect(
    () => () => {
      current.current?.abort();
    },
    [],
  );
  if (!Constructor) return null;
  const warning = t(
    "เบราว์เซอร์อาจส่งเสียงไมค์ไปยังบริการภายนอกเพื่อถอดข้อความ นี่ไม่ใช่การวัดการออกเสียงหรือวรรณยุกต์ ยินยอมสำหรับครั้งนี้หรือไม่?",
    "Your browser may send microphone audio to an external transcription service. This cannot grade pronunciation or tone. Allow once?",
    "瀏覽器可能將麥克風錄音傳給外部辨識服務。這無法評估發音或聲調。允許這一次嗎？",
  );
  function start() {
    if (running) {
      current.current?.abort();
      return;
    }
    if (!Constructor || !confirm(warning)) return;
    try {
      const r = (current.current = new Constructor());
      r.lang = "zh-TW";
      r.onresult = (e) => {
        const x = e.results[0][0].transcript;
        set((old) => [x, ...old]);
        reply?.(x);
      };
      r.onend = () => R(false);
      r.onerror = () => {
        E(true);
        R(false);
      };
      E(false);
      R(true);
      r.start();
    } catch {
      R(false);
      E(true);
    }
  }
  return (
    <details>
      <summary>
        {t(
          "ถอดข้อความด้วยเสียง (เลือกใช้)",
          "Optional transcription",
          "選用語音辨識",
        )}
      </summary>
      <p>{warning}</p>
      <button onClick={start}>{running ? "Stop" : "zh-TW · Mic"}</button>
      {error && " Unavailable"}
      {texts.map((x, i) => (
        <p key={i}>
          {x}{" "}
          {!reply && (
            <>
              <br />
              {t("อักษรที่ตำแหน่งต่างกัน", "Position differences", "位置差異")} ·{" "}
              {Array.from(norm(target)).map((c, j) =>
                norm(x)[j] === c ? c : <mark key={j}>{c}</mark>,
              )}
              <br />
              {t("อาจขาด", "Possibly missing", "可能缺少")} ·{" "}
              {Array.from(norm(target))
                .filter((c) => !norm(x).includes(c))
                .join(" ") || "—"}
            </>
          )}
        </p>
      ))}
    </details>
  );
}
