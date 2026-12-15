// Takes a screenshot of each project in projects.js and saves it as
// assets/shots/<name>.webp (640 x 400). Runs in the deploy workflow.
//   node scripts/shots.js --check   prints the projects that have no screenshot
//   node scripts/shots.js           takes the missing screenshots
//   node scripts/shots.js --all     retakes every screenshot
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const outDir = path.join(root, "assets", "shots");
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, "projects.js"), "utf8"), sandbox);

const slug = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
  .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const all = process.argv.includes("--all");
const projects = (sandbox.window.PROJECTS || [])
  .filter((p) => p && p.name && p.play && !p.hidden && p.shot === undefined)
  .map((p) => ({ ...p, file: path.join(outDir, slug(p.name) + ".webp") }))
  .filter((p) => all || !fs.existsSync(p.file));

if (process.argv.includes("--check")) {
  console.log(projects.length ? "missing=" + projects.map((p) => p.name).join(", ") : "none missing");
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, "needed=" + (projects.length ? "true" : "false") + "\n");
  process.exit(0);
}

(async () => {
  const { chromium } = require("playwright");
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  // Dark colour scheme, so apps that follow the system theme show their dark look.
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, colorScheme: "dark" });
  for (const p of projects) {
    try {
      await page.goto(p.play, { waitUntil: "load", timeout: 45000 });
      // Hide menus and intro panels that would cover the scene.
      if (p.shotHide) await page.addStyleTag({ content: [].concat(p.shotHide).join(",") + "{display:none!important}" });
      await page.waitForTimeout((p.shotWait || 6) * 1000); // let intros, loaders and first frames settle
      const png = await page.screenshot({ type: "png", timeout: 90000 });
      // Encode to WebP with the browser itself, so no image library is needed.
      const enc = await browser.newPage();
      const webp = await enc.evaluate(async (b64) => {
        const img = new Image();
        img.src = "data:image/png;base64," + b64;
        await img.decode();
        const c = document.createElement("canvas");
        c.width = 640; c.height = 400;
        const g = c.getContext("2d");
        g.imageSmoothingQuality = "high";
        g.drawImage(img, 0, 0, 640, 400);
        return c.toDataURL("image/webp", 0.72).split(",")[1];
      }, png.toString("base64"));
      await enc.close();
      fs.writeFileSync(p.file, Buffer.from(webp, "base64"));
      console.log("saved", path.relative(root, p.file), Math.round(Buffer.from(webp, "base64").length / 1024) + " KB");
    } catch (e) {
      console.log("skipped", p.name, "-", e.message.split("\n")[0]);
    }
  }
  await browser.close();
})();
