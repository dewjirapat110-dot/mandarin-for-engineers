import { useEffect, useState, useRef } from "react";
import { Mic, Square, Volume2 } from "lucide-react";
import { preferred, type Settings } from "./core";
export type T = (th: string, en: string, zh: string) => string;
let ticket = 0;
export function stop() {
  ticket++;
  window.speechSynthesis?.cancel();
  document.querySelectorAll("audio").forEach((a) => a.pause());
  window.dispatchEvent(new CustomEvent("sound", { detail: "" }));
}
export function useVoice(s: Settings, t: T) {
  const [voices, set] = useState<SpeechSynthesisVoice[]>([]),
    [active, A] = useState(""),
    [err, E] = useState("");
  useEffect(() => {
    const syn = window.speechSynthesis,
      load = () =>
        set(
          syn
            ?.getVoices()
            .filter(
              (v) =>
                /^(zh|cmn)(-|_|$)/i.test(v.lang) && !/HK|yue/i.test(v.lang),
            ) || [],
        ),
      clear = (e: Event) => A((e as CustomEvent).detail);
    load();
    syn?.addEventListener("voiceschanged", load);
    window.addEventListener("sound", clear);
    return () => {
      syn?.removeEventListener("voiceschanged", load);
      window.removeEventListener("sound", clear);
    };
  }, []);
  const voice =
    voices.find((v) => v.voiceURI === s.voice) || voices[preferred(voices)];
  function play(lines: string[], rate = s.speed, gap = 300) {
    stop();
    E("");
    const token = ticket;
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance)
      return E(t("เบราว์เซอร์นี้ไม่รองรับเสียง", "Speech unavailable", "不支援語音"));
    if (!voice && voices.length)
      return E(
        t(
          "เลือกเสียงภาษาจีนในการตั้งค่า",
          "Select a Mandarin voice in settings",
          "請在設定選擇中文語音",
        ),
      );
    const queue = Array.from({ length: s.repeat }, () => lines).flat();
    function next() {
      if (token !== ticket) return;
      const text = queue.shift();
      if (!text) return A("");
      A(text);
      const u = new SpeechSynthesisUtterance(text);
      u.lang = voice?.lang || "zh-TW";
      if (voice) u.voice = voice;
      u.rate = rate;
      u.onend = () => setTimeout(next, gap);
      u.onerror = (e) => {
        if (token === ticket) {
          A("");
          E("Audio · " + e.error);
        }
      };
      speechSynthesis.speak(u);
    }
    next();
  }
  function sound(text: string) {
    return (
      <button
        className="sound"
        aria-label={t("ฟัง ", "Play ", "播放 ") + text}
        onClick={() => (active === text ? stop() : play([text]))}
      >
        {active === text ? <Square /> : <Volume2 />}
      </button>
    );
  }
  return { play, sound, voices, voice, active, err, dismiss: () => E("") };
}
export function Recorder({ t, onAttempt }: { t: T; onAttempt: () => void }) {
  const rec = useRef<MediaRecorder | null>(null),
    urls = useRef<string[]>([]),
    alive = useRef(true);
  const [status, set] = useState(""),
    [clips, C] = useState<string[]>([]);
  useEffect(
    () => () => {
      alive.current = false;
      rec.current?.stream.getTracks().forEach((x) => x.stop());
      urls.current.forEach((u) => URL.revokeObjectURL(u));
    },
    [],
  );
  async function record() {
    stop();
    if (rec.current?.state === "recording") {
      rec.current.stop();
      return;
    }
    set("…");
    let stream: MediaStream | undefined;
    try {
      if (!window.MediaRecorder) throw Error();
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!alive.current) {
        stream.getTracks().forEach((x) => x.stop());
        return;
      }
      const r = (rec.current = new MediaRecorder(stream)),
        parts: Blob[] = [];
      r.ondataavailable = (e) => parts.push(e.data);
      r.onstop = () => {
        r.stream.getTracks().forEach((x) => x.stop());
        if (!alive.current) return;
        const url = URL.createObjectURL(new Blob(parts, { type: r.mimeType }));
        urls.current.push(url);
        C([...urls.current]);
        set("");
        onAttempt();
      };
      r.start();
      set("rec");
    } catch {
      stream?.getTracks().forEach((x) => x.stop());
      set(
        t(
          "ใช้ไมค์ไม่ได้ ตรวจสิทธิ์และ HTTPS",
          "Microphone unavailable. Check permission and HTTPS.",
          "請檢查麥克風權限及 HTTPS",
        ),
      );
    }
  }
  return (
    <>
      <button className="primary" disabled={status === "…"} onClick={record}>
        {status === "rec" ? (
          <>
            <Square />
            {t("หยุดอัด", "Stop recording", "停止錄音")}
          </>
        ) : (
          <>
            <Mic />
            {t("อัดเสียง", "Record", "錄音")}
          </>
        )}
      </button>
      <p role="status">{status === "rec" ? "🔴 Recording" : status}</p>
      {clips.map((u, i) => (
        <div key={u}>
          #{i + 1}{" "}
          <audio
            controls
            src={u}
            onPlay={(e) => {
              speechSynthesisSafe();
              document.querySelectorAll("audio").forEach((a) => {
                if (a !== e.currentTarget) a.pause();
              });
            }}
          />
        </div>
      ))}
    </>
  );
}
function speechSynthesisSafe() {
  ticket++;
  window.speechSynthesis?.cancel();
  window.dispatchEvent(new CustomEvent("sound", { detail: "" }));
}
