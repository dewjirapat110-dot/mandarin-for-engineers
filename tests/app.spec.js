import { test, expect } from "@playwright/test";
test("learn, review, listen, backup, restore and offline", async ({
  page: p,
  context,
}, info) => {
  p.setDefaultTimeout(8000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.addInitScript(() => {
    window.SpeechSynthesisUtterance = class {
      constructor(text) {
        this.text = text;
      }
    };
    Object.defineProperty(window, "speechSynthesis", {
      value: {
        getVoices: () => [{ lang: "zh-TW", voiceURI: "test", name: "test" }],
        addEventListener() {},
        cancel() {},
        speak(u) {
          window.lastVoice = u.lang;
          u.onend();
        },
      },
    });
  });
  await p.goto("./");
  const click = (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  const go = async (slug) => {
    if (info.project.name === "mobile") await click("Menu");
    await p.locator('nav a[href="#' + slug + '"]').click();
  };
  await p.locator(".hero").waitFor();
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: "docs/" + info.project.name + ".png" });
  await click("เริ่มเรียน");
  await click("ฟัง 媽");
  expect(await p.evaluate(() => window.lastVoice)).toBe("zh-TW");
  for (let i = 0; i < 3; i++) await click("ถัดไป");
  await click("Play exercise");
  await click("สวัสดี");
  await click("ถัดไป");
  await click("เปิดคำตอบ");
  await click("ถัดไป");
  await click("ถัดไป");
  await click("จบบทเรียน");
  await go("cards");
  await click("เปิดคำตอบ");
  await click("Good");
  await go("listen");
  await click("Play exercise");
  await click("สวัสดี");
  await p.getByText("ถูกต้อง", { exact: true }).waitFor();
  await go("settings");
  await p.evaluate(() => {
    const orig = URL.createObjectURL;
    URL.createObjectURL = (b) => {
      window.exported = b;
      return orig(b);
    };
  });
  await click("↓ Backup JSON");
  expect(errors).toEqual([]);
  const f = {
    name: "backup.json",
    mimeType: "application/json",
    buffer: Buffer.from(await p.evaluate(() => window.exported.text())),
  };
  p.on("dialog", (d) => d.accept());
  await click("Reset progress");
  await p.waitForTimeout(600);
  await p.getByLabel("Restore", { exact: true }).setInputFiles(f);
  await p.waitForTimeout(500);
  await p.reload();
  await go("progress");
  await expect(p.locator("h2")).toContainText("1 / 40");
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await context.setOffline(true);
  await p.reload();
  await expect(p.locator("h2")).toContainText("1 / 40");
  expect(errors).toEqual([]);
});
test("unsupported devices and all routes", async ({ page: p }) => {
  await p.addInitScript(() => {
    for (const k of ["speechSynthesis", "MediaRecorder"])
      Object.defineProperty(window, k, { value: undefined });
  });
  await p.goto("./#speak");
  await p.getByText("อัดเสียง", { exact: true }).click();
  await expect(p.getByText(/ใช้ไมค์ไม่ได้/)).toBeVisible();
  await p.locator(".sound").first().click();
  await expect(p.locator(".player")).toContainText("ไม่รองรับ");
  for (const slug of [
    "path",
    "lesson",
    "words",
    "cards",
    "listen",
    "chat",
    "grammar",
    "engineering",
    "review",
    "progress",
    "settings",
  ]) {
    await p.goto("./#" + slug);
    await expect(p.locator("a[aria-current]")).toHaveAttribute(
      "href",
      "#" + slug,
    );
    expect(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      slug,
    ).toBe(true);
  }
});

test("record and play synthetic microphone input", async ({ page: p }) => {
  p.setDefaultTimeout(8000);
  await p.goto("./#speak");
  await p.getByRole("button", { name: "อัดเสียง", exact: true }).click();
  await p.getByText("หยุดอัด", { exact: true }).waitFor();
  await p.waitForTimeout(650);
  await p.getByText("หยุดอัด", { exact: true }).click();
  const audio = p.locator("audio");
  await expect(audio).toHaveCount(1);
  await audio.evaluate((a) => a.play());
  await expect
    .poll(() => audio.evaluate((a) => a.currentTime))
    .toBeGreaterThan(0);
});
test("manual backup fallback", async ({ page: p }) => {
  p.setDefaultTimeout(7000);
  await p.goto("./#settings");
  const nickname = p.locator("input[type=text],input:not([type])").first();
  await nickname.fill("Example");
  await p.getByText("สำรองหรือกู้คืนด้วยข้อความ JSON").click();
  await p.getByText("แสดงข้อมูลสำรอง", { exact: true }).click();
  expect(
    JSON.parse(await p.locator("textarea").inputValue()).data.settings.name,
  ).toBe("Example");
  await nickname.fill("Changed");
  p.on("dialog", (d) => d.accept());
  await Promise.all([
    p.waitForEvent("load"),
    p.getByText("กู้คืนจากข้อความ", { exact: true }).click(),
  ]);
  await expect(nickname).toHaveValue("Example");
});
