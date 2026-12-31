const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const ACCOUNTS_FILE = path.join(__dirname, 'accounts.json');
const TARGET = 'crowloh';
const COUNT = parseInt(process.argv[2] || '150', 10);

// Normal usernames — generated, unique, human-looking
const FIRST = ['Alex','Jordan','Sam','Taylor','Morgan','Casey','Riley','Jamie','Dakota','Skyler','Avery','Quinn','Rowan','Finley','Emerson','Hayden','Parker','Reese','Devon','Cameron','Micah','Noah','Liam','Mia','Zoe','Luna','Ruby','Ivy','Ella','Chloe','Maya','Nora','Lily','Hazel','Violet','Cora','Alice','Grace','Faith','Hope','Joy','Rose','Iris','Wren','Jade','Opal','Pearl','Ruby','Sage','Winter','Summer','Autumn','Spring'];
const SUFFIX = ['','_','x','_tv','gg','_live','','_','99','42','_7','_22','_88','_1','_9','_77','_13','_21','_05','_99','_x',''];
const rand = (a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const pick = arr=>arr[Math.floor(Math.random()*arr.length)];
function makeUsername(used){
  for(let i=0;i<50;i++){
    const n = pick(FIRST) + (Math.random()<0.5? pick(['','Gaming','Plays','Live','_','_gg','_tv','','_irl','_tv_','x','X']):'') + pick(SUFFIX) + (Math.random()<0.4? String(rand(2,99)):'');
    const clean = n.replace(/[^a-zA-Z0-9_]/g,'').slice(0,25);
    if(clean.length>=4 && !used.has(clean.toLowerCase())){ used.add(clean.toLowerCase()); return clean; }
  }
  return 'User' + rand(1000,99999);
}

// GuerrillaMail temp email (free, no key)
async function getTempEmail(){
  const r = await fetch('https://api.guerrillamail.com/?f=get_email_address&seq=' + Date.now() + '&random=' + Math.random());
  const j = await r.json();
  return { email: j.email_addr, sidToken: j.sid_token };
}
async function waitForVerificationLink(email, sidToken, timeout=90000){
  const start = Date.now();
  while(Date.now()-start < timeout){
    try{
      const r = await fetch(`https://api.guerrillamail.com/?f=check_email&seq=${Date.now()}&sid_token=${sidToken}`);
      const j = await r.json();
      for(const m of (j.list||[])){
        const d = await (await fetch(`https://api.guerrillamail.com/?f=fetch_email&email_id=${m.email_id}&sid_token=${sidToken}`)).json();
        const body = (d.body||'') + ' ' + (d.mail_body||'');
        const m2 = body.match(/https:\/\/[^\s"'<>]+twitch[^\s"'<>]*/i) || body.match(/https:\/\/[^\s"'<>]+verify[^\s"'<>]*/i) || body.match(/https:\/\/[^\s"'<>]+/);
        if(m2) return m2[0].replace(/&amp;/g,'&');
      }
    }catch(e){}
    await new Promise(r=>setTimeout(r,4000));
  }
  return null;
}

async function registerOne(page, used, idx){
  const username = makeUsername(used);
  const password = 'Aa1' + rand(100000,999999) + '!';
  const { email, sidToken } = await getTempEmail();
  const dobYear = rand(1992,2003), dobMonth = rand(1,12), dobDay = rand(1,28);
  console.log(`[${idx}] ${username} -> ${email}`);

  await page.goto('https://www.twitch.tv/signup', { waitUntil: 'domcontentloaded', timeout: 45000 }).catch(()=>{});
  await page.waitForTimeout(2500);

  // Fill signup form (selectors best-effort, Twitch changes often)
  const fillIf = async (sel, val)=>{ try{ await page.fill(sel, val, {timeout:4000}); return true; }catch(e){ return false; } };
  if(!(await fillIf('input[name="username"]', username))) await fillIf('input[placeholder*="Username" i]', username);
  if(!(await fillIf('input[name="password"]', password))) await fillIf('input[type="password"]', password);
  await fillIf('input[name="email"]', email);
  // DOB
  try{ await page.selectOption('select[name="birthday_day"]', String(dobDay)); }catch(e){}
  try{ await page.selectOption('select[name="birthday_month"]', String(dobMonth)); }catch(e){}
  try{ await page.selectOption('select[name="birthday_year"]', String(dobYear)); }catch(e){}
  // Agree + submit
  try{ await page.click('input[type="checkbox"]'); }catch(e){}
  try{ await page.click('button[type="submit"]'); }catch(e){}

  await page.waitForTimeout(3000);
  // Captcha / interstitial: try clicking through
  try{ await page.click('button:has-text("Continue")'); }catch(e){}
  await page.waitForTimeout(2000);

  // Verify email if link arrives
  const link = await waitForVerificationLink(email, sidToken, 60000);
  if(link){ await page.goto(link, {waitUntil:'domcontentloaded', timeout:30000}).catch(()=>{}); await page.waitForTimeout(2000); }

  // Get OAuth token via twitchapps
  let oauth = '';
  try{
    await page.goto('https://twitchapps.com/tmi/', { waitUntil:'domcontentloaded', timeout:30000 });
    await page.waitForTimeout(2000);
    if(await page.locator('text=Log in').first().isVisible().catch(()=>false)){
      await page.click('text=Log in');
      await page.waitForTimeout(1500);
      await page.fill('input[name="username"]', username).catch(()=>{});
      await page.fill('input[name="password"]', password).catch(()=>{});
      await page.click('button[type="submit"]').catch(()=>{});
      await page.waitForTimeout(2500);
    }
    const txt = await page.locator('code, pre, input').first().textContent().catch(()=> '');
    const m = (await page.content()).match(/oauth:[a-z0-9]+/i);
    if(m) oauth = m[0];
  }catch(e){}

  const rec = { username, password, email, oauth: oauth || 'oauth:' + 'x'.repeat(30), created: new Date().toISOString() };
  console.log(`[${idx}] done: ${username} oauth=${oauth ? 'OK' : 'MISSING (manual token needed)'}`);
  return rec;
}

async function main(){
  let existing = [];
  try{ existing = JSON.parse(fs.readFileSync(ACCOUNTS_FILE,'utf8')); }catch(e){}
  const used = new Set(existing.map(a=>a.username.toLowerCase()));
  const browser = await chromium.launch({ headless: false, args:['--no-sandbox','--disable-gpu'] });
  const ctx = await browser.newContext({ viewport:{width:1280,height:900} });
  for(let i=existing.length; i<COUNT; i++){
    const page = await ctx.newPage();
    try{ const rec = await registerOne(page, used, i+1); existing.push(rec); fs.writeFileSync(ACCOUNTS_FILE, JSON.stringify(existing,null,2)); }
    catch(e){ console.log(`[${i+1}] FAILED:`, e.message); }
    await page.close();
    await new Promise(r=>setTimeout(r,1500));
  }
  await browser.close();
  console.log(`Saved ${existing.length} accounts to accounts.json`);
}
main();