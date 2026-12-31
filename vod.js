const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const CHANNEL = (process.argv[2] && !process.argv[2].startsWith('-') ? process.argv[2] : 'crowloh').toLowerCase();
const LIST_ONLY = process.argv.includes('--list');
const CLOUD = process.argv.includes('--cloud'); // run one 6h chunk (GitHub Actions), then exit & save state
const CLOUD_MS = parseFloat(process.env.VOD_CLOUD_HOURS || '5.5') * 3600 * 1000;
const MIN_VIEWS = parseInt(process.env.VOD_MIN || '1000', 10);
const MAX_VIEWS = parseInt(process.env.VOD_MAX || '5000', 10);
const DURATION_MS = parseFloat(process.env.VOD_HOURS || '48') * 3600 * 1000;
const PER_BROWSER = parseInt(process.env.VOD_PER_BROWSER || '3', 10); // max concurrent tabs (RAM)
const NUM_BROWSERS = parseInt(process.env.VOD_BROWSERS || '1', 10);
const STATE_FILE = path.join(__dirname, 'vod-state.json');
const rand = (a, b) => a + Math.random() * (b - a);
const randInt = (a, b) => Math.floor(rand(a, b + 1));
const sleep = ms => new Promise(r => setTimeout(r, ms));

function loadState() {
  try { return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')); } catch { return null; }
}
function saveState(s) { fs.writeFileSync(STATE_FILE, JSON.stringify(s, null, 2)); }

// ─── DISCOVER VODs (no API key needed) ───────────────────────────────────────
async function discoverVods() {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--disable-gpu', '--mute-audio'] });
  try {
    const ctx = await browser.newContext({ userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/125.0 Safari/537.36' });
    const page = await ctx.newPage();
    await page.goto(`https://www.twitch.tv/${CHANNEL}/videos`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(6000);
    const ids = new Set();
    for (let i = 0; i < 15; i++) {
      const html = await page.content().catch(() => '');
      for (const m of html.matchAll(/\/videos\/(\d{8,})/g)) ids.add(m[1]);
      const hrefs = await page.$$eval('a', els => els.map(e => e.getAttribute('href') || '')).catch(() => []);
      for (const h of hrefs) { const m = h.match(/\/videos\/(\d{8,})/); if (m) ids.add(m[1]); }
      await page.evaluate(() => window.scrollBy(0, 5000)).catch(() => {});
      await page.waitForTimeout(2500);
    }
    if (ids.size) { await browser.close(); return [...ids]; }
  } catch (e) { console.log('[VOD] scrape failed:', e.message); }
  await browser.close();
  // Fallback: public Twitch GQL (web client-id, no setup)
  try {
    const gql = async (query, variables) => {
      const r = await fetch('https://gql.twitch.tv/gql', {
        method: 'POST', headers: { 'Client-Id': 'kimne78kx3bhprb0i17g6g4ieju3gv', 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, variables })
      });
      return (await r.json()).data;
    };
    const u = await gql('query($l:String!){user(login:$l){id}}', { l: CHANNEL });
    const id = u?.user?.id; if (!id) return [];
    const v = await gql('query($id:ID!){user(id:$id){videos(first:100,sort:"TIME"){edges{node{id}}}}}', { id });
    return (v?.user?.videos?.edges || []).map(e => e.node.id).filter(Boolean);
  } catch { return []; }
}

// ─── ONE VIEW ────────────────────────────────────────────────────────────────
async function watchOne(browser, vodId) {
  const ctx = await browser.newContext({
    userAgent: `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/${randInt(110, 130)}.0 Safari/537.36`,
    viewport: { width: 320, height: 180 }, // tiny — RAM is mostly viewport
    locale: 'en-US',
    javaScriptEnabled: true
  });
  await ctx.route('**/*', route => {
    const t = route.request().resourceType();
    if (['image', 'font', 'stylesheet'].includes(t)) return route.abort();
    return route.continue();
  });
  const page = await ctx.newPage();
  try {
    await page.goto(`https://www.twitch.tv/videos/${vodId}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2500);
    await page.evaluate(() => document.querySelector('video')?.play().catch(() => {})).catch(() => {});
    await page.click('button[aria-label="Play"], .ScCoreButton-Primary, button:has-text("Play")').catch(() => {});
    await page.waitForTimeout(rand(12000, 20000)); // watch long enough for Twitch to count it
  } catch {} finally { await ctx.close().catch(() => {}); }
}

async function main() {
  const ids = await discoverVods();
  console.log(`[VOD] Found ${ids.length} VODs for ${CHANNEL}`);
  if (LIST_ONLY) { ids.forEach(id => console.log(`  https://www.twitch.tv/videos/${id}`)); return; }
  if (!ids.length) { console.log('[VOD] No VODs found — is the channel live/offline or name wrong?'); return; }

  let state = loadState();
  if (!state || !state.vods) state = { channel: CHANNEL, vods: {} }; // each VOD gets its own 48h timer
  // Migrate old format: global startedAt -> per-VOD startedAt (keep original 48h deadline)
  if (state.startedAt) for (const v of Object.values(state.vods)) if (!v.startedAt) v.startedAt = state.startedAt;
  if (!state.channel) state.channel = CHANNEL;
  const now0 = Date.now();
  for (const id of ids) if (!state.vods[id]) {
    state.vods[id] = { target: randInt(MIN_VIEWS, MAX_VIEWS), done: 0, startedAt: now0 };
    console.log(`[VOD] New VOD ${id} — target ${state.vods[id].target}, own ${DURATION_MS / 3600000}h timer starts now`);
  }
  saveState(state);

  const browsers = [];
  for (let i = 0; i < NUM_BROWSERS; i++)
    browsers.push(await chromium.launch({ headless: true, args: ['--no-sandbox', '--disable-gpu', '--mute-audio', '--disable-dev-shm-usage', '--disable-features=Translate,MediaRouter', '--js-flags=--max-old-space-size=256'] }));
  let active = 0, bi = 0, lastSave = 0, lastDiscover = Date.now();
  const cloudStart = Date.now();

  while (true) {
    const now = Date.now();
    if (CLOUD && now - cloudStart >= CLOUD_MS) break;
    // Re-scan for NEW VODs every 10 min — each gets its own fresh 48h
    if (now - lastDiscover > 600000) {
      lastDiscover = now;
      const fresh = await discoverVods().catch(() => []);
      for (const id of fresh) if (!state.vods[id]) {
        state.vods[id] = { target: randInt(MIN_VIEWS, MAX_VIEWS), done: 0, startedAt: Date.now() };
        console.log(`[VOD] New VOD discovered ${id} — target ${state.vods[id].target}, own ${DURATION_MS / 3600000}h timer`);
      }
    }
    const TAPER_MS = 5 * 3600 * 1000;
    const free = PER_BROWSER * NUM_BROWSERS - active;
    let toLaunch = free;
    for (const [id, v] of Object.entries(state.vods)) {
      if (toLaunch <= 0) break;
      const remainingMs = (v.startedAt || now) + DURATION_MS - now;
      const left = v.target - v.done;
      if (remainingMs <= 0 || left <= 0) continue; // this VOD's 48h over or target hit
      const taper = remainingMs <= TAPER_MS ? Math.pow(remainingMs / TAPER_MS, 2) : 1; // last 5h of THIS vod: quadratic slowdown → 0
      const want = Math.max(0, Math.round(((left / (remainingMs / 1000)) * 5) * taper) + randInt(-1, 2));
      for (let k = 0; k < want && toLaunch > 0 && (v.done + k) < v.target; k++, toLaunch--) {
        active++; const b = browsers[bi++ % browsers.length];
        watchOne(b, id).then(() => { active--; v.done++; if (Date.now() - lastSave > 10000) { lastSave = Date.now(); saveState(state); } });
      }
    }
    const pending = Object.values(state.vods).some(v => v.target - v.done > 0 && (v.startedAt || 0) + DURATION_MS > now);
    if (!pending && !CLOUD) break; // locally: everything done/expired → stop
    if (!pending && CLOUD) { console.log('[VOD] All VODs done/expired — waiting for next new VOD…'); await sleep(60000); continue; }
    if (now - lastSave > 10000) { lastSave = now; saveState(state); }
    console.log(`[VOD] ${new Date(now).toLocaleTimeString()} | ${Object.entries(state.vods).map(([id, v]) => `${id}: ${v.done}/${v.target}`).join('  ')} | active ${active}`);
    await sleep(5000);
  }
  while (active > 0) await sleep(2000);
  saveState(state);
  for (const b of browsers) await b.close().catch(() => {});
  console.log('[VOD] DONE — cloud chunk finished (or all VODs complete).');
}
main();