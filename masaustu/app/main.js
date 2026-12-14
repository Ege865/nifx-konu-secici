// NİFX Konu Seçici: siteyi kendi penceresinde açan masaüstü uygulaması.
const { app, BrowserWindow, Menu, shell } = require("electron");
const path = require("path");

// Okul bilgisayarlarında Chromium kum havuzu ayarı çoğu zaman yapılmamış olur.
// Uygulama yalnızca kendi yerel sayfasını açtığı için kapatmak güvenli.
app.commandLine.appendSwitch("no-sandbox");

const smokeTest = process.argv.includes("--smoke-test");

function createWindow() {
  Menu.setApplicationMenu(null);

  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 360,
    minHeight: 480,
    title: "NİFX Konu Seçici",
    backgroundColor: "#0c0d0f",
    autoHideMenuBar: true,
    show: false,
    icon: path.join(__dirname, "icon.png"),
    webPreferences: { contextIsolation: true, sandbox: true }
  });

  // Kaynak bağlantıları uygulamanın içinde değil, sistemin varsayılan programında açılır.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (event, url) => {
    if (!url.startsWith("file:")) {
      event.preventDefault();
      if (/^https?:\/\//.test(url)) shell.openExternal(url);
    }
  });

  win.once("ready-to-show", () => {
    if (smokeTest) return;
    win.maximize();
    win.show();
  });

  win.loadFile(path.join(__dirname, "index.html"));

  if (smokeTest) {
    win.webContents.once("did-finish-load", async () => {
      try {
        const result = await win.webContents.executeJavaScript(`
          (async () => {
            const faces = await document.fonts.load('16px "Bricolage Grotesque"');
            document.getElementById("drawBtn").click();
            await new Promise(r => setTimeout(r, 1500));
            return {
              topic: document.getElementById("topic").textContent,
              links: document.querySelectorAll("#sources a").length,
              fontLoaded: faces.length > 0,
              history: document.querySelectorAll("#history li").length
            };
          })()
        `);
        console.log("SMOKE " + JSON.stringify(result));
        const ok = result.links === 2 && result.fontLoaded && result.history === 1 && !/hazır/.test(result.topic);
        app.exit(ok ? 0 : 1);
      } catch (err) {
        console.error("SMOKE hata", err);
        app.exit(1);
      }
    });
  }
}

app.whenReady().then(createWindow);
app.on("window-all-closed", () => app.quit());
