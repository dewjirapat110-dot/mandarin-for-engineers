import fs from "node:fs";
const read = (f) => fs.readFileSync("dist/" + f, "utf8");
const uri = (f) =>
  "data:" +
  {
    svg: "image/svg+xml",
    png: "image/png",
    woff2: "font/woff2",
    woff: "font/woff",
  }[f.split(".").pop()] +
  ";base64," +
  fs.readFileSync("dist/" + f).toString("base64");
const html = read("index.html")
  .replace(/<link rel="manifest"[^>]+>/, "")
  .replace(
    /<script[^>]+src="([^"]+)"><\/script>/,
    (_, f) =>
      '<script type="module">' +
      read(f)
        .replaceAll("./icon192.png", uri("icon192.png"))
        .replace(/<\/script/gi, "<\\/script") +
      "</script>",
  )
  .replace(
    /<link rel="stylesheet"[^>]+href="([^"]+)">/,
    (_, f) =>
      "<style>" +
      read(f).replace(/url\(["']?([^"')]+)["']?\)/g, (_, v) =>
        v.startsWith("data:")
          ? "url(" + v + ")"
          : "url(" +
            uri(v.startsWith("../") ? v.slice(3) : "assets/" + v) +
            ")",
      ) +
      "</style>",
  );
fs.writeFileSync("../Mandarin.html", html);
