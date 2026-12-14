// Sitenin index.html dosyasından masaüstü uygulamasının sayfasını üretir:
// Google Fonts bağlantıları yerine uygulamanın içindeki yazı tiplerini kullanır.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const here = path.dirname(fileURLToPath(import.meta.url));
let html = fs.readFileSync(path.join(here, "..", "index.html"), "utf8");

const before = html.length;
html = html
  .replace(/<link rel="preconnect"[^>]*>\n?/g, "")
  .replace(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>/, '<link rel="stylesheet" href="fonts/fonts.css">')
  .replace(/<meta name="claude:viewport-fit-sides"[^>]*>\n?/, "");

if (!html.includes('href="fonts/fonts.css"') || html.includes("fonts.googleapis.com")) {
  console.error("Yazı tipi bağlantısı değiştirilemedi.");
  process.exit(1);
}

fs.writeFileSync(path.join(here, "app", "index.html"), html);
console.log("app/index.html yazıldı", before, "->", html.length);
