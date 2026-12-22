// Collects the subscriber count of every public Steam Workshop item on the
// profile below and writes them to steam-stats.js, which the page loads.
// Runs once a day in .github/workflows/steam.yml. No API key needed.
//   node scripts/steam.js
const fs = require("fs");
const path = require("path");

const PROFILE = "https://steamcommunity.com/id/Mancomb";
const DETAILS = "https://api.steampowered.com/ISteamRemoteStorage/GetPublishedFileDetails/v1/";
const OUT = path.join(__dirname, "..", "steam-stats.js");
const PER_PAGE = 30;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(url, options) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { ...options, signal: AbortSignal.timeout(30000) });
      if (!res.ok) throw new Error("HTTP " + res.status + " from " + url);
      return res;
    } catch (e) {
      if (attempt === 4) throw e;
      await sleep(attempt * 5000);
    }
  }
}

// The profile's workshop pages list the item ids, 30 at a time.
async function listIds() {
  const ids = new Set();
  for (let page = 1; page <= 50; page++) {
    const url = PROFILE + "/myworkshopfiles/?p=" + page + "&numperpage=" + PER_PAGE + "&l=english";
    const html = await (await get(url)).text();
    const before = ids.size;
    for (const m of html.matchAll(/filedetails\/\?id=(\d+)/g)) ids.add(m[1]);
    if (ids.size === before) break;
    await sleep(1000);
  }
  return [...ids];
}

async function details(ids) {
  const body = new URLSearchParams({ itemcount: String(ids.length) });
  ids.forEach((id, i) => body.set("publishedfileids[" + i + "]", id));
  const json = await (await get(DETAILS, { method: "POST", body })).json();
  return json.response.publishedfiledetails;
}

(async () => {
  const ids = await listIds();
  if (!ids.length) throw new Error("No workshop items found, keeping the old numbers");

  const found = [];
  for (let i = 0; i < ids.length; i += 50) found.push(...await details(ids.slice(i, i + 50)));

  // result 1 = found, visibility 0 = public
  const mods = found
    .filter((d) => d.result === 1 && d.visibility === 0)
    .map((d) => ({ id: d.publishedfileid, name: d.title.trim(), subs: Number(d.subscriptions) }))
    .sort((a, b) => b.subs - a.subs || a.name.localeCompare(b.name));
  if (!mods.length || mods.some((m) => !Number.isFinite(m.subs))) {
    throw new Error("Steam returned incomplete numbers, keeping the old ones");
  }

  const total = mods.reduce((sum, m) => sum + m.subs, 0);
  const stats = { profile: PROFILE + "/myworkshopfiles/", updated: new Date().toISOString().slice(0, 10), total, mods };
  fs.writeFileSync(OUT, "/* Written by scripts/steam.js. Changes made by hand are overwritten. */\n" +
    "window.STEAM = " + JSON.stringify(stats, null, 1) + ";\n");
  console.log(ids.length + " ids listed, " + mods.length + " public mods, " + total + " subscribers");
})().catch((e) => { console.error(e.message); process.exit(1); });
