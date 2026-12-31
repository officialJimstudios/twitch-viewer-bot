const fs = require('fs');
const path = require('path');

const ACCOUNTS_FILE = path.join(__dirname, 'accounts.json');
const TARGET = (process.argv[2] || 'crowloh').toLowerCase();
const COUNT = parseInt(process.argv[3] || '150', 10); // 100-200
const CLIENT_ID = process.env.TWITCH_CLIENT_ID || ''; // get free at https://dev.twitch.tv/console
const CLIENT_SECRET = process.env.TWITCH_CLIENT_SECRET || '';

async function getAppToken(){
  const r = await fetch('https://id.twitch.tv/oauth2/token', {
    method:'POST', headers:{'Content-Type':'application/x-www-form-urlencoded'},
    body: new URLSearchParams({ client_id: CLIENT_ID, client_secret: CLIENT_SECRET, grant_type:'client_credentials' })
  });
  return (await r.json()).access_token;
}

async function getUserId(appToken, login){
  const r = await fetch(`https://api.twitch.tv/helix/users?login=${login}`, { headers:{ 'Client-Id':CLIENT_ID, 'Authorization':`Bearer ${appToken}` } });
  const j = await r.json();
  return j.data?.[0]?.id;
}

async function follow(fromUserId, fromToken, toUserId){
  const r = await fetch(`https://api.twitch.tv/helix/users/follows?from_id=${fromUserId}&to_id=${toUserId}`, {
    method:'PUT', headers:{ 'Client-Id':CLIENT_ID, 'Authorization':`Bearer ${fromToken}` }
  });
  return r.status === 204;
}

async function main(){
  if(!CLIENT_ID || !CLIENT_SECRET){
    console.log('Set TWITCH_CLIENT_ID and TWITCH_CLIENT_SECRET (free app at https://dev.twitch.tv/console)');
    return;
  }
  const accounts = JSON.parse(fs.readFileSync(ACCOUNTS_FILE,'utf8')).slice(0, COUNT);
  const appToken = await getAppToken();
  const targetId = await getUserId(appToken, TARGET);
  console.log(`Following ${TARGET} (${targetId}) with ${accounts.length} accounts...`);
  let ok = 0;
  for(const a of accounts){
    try{
      const id = await getUserId(appToken, a.username);
      if(id && await follow(id, a.oauth.replace(/^oauth:/,''), targetId)) ok++;
    }catch(e){}
    await new Promise(r=>setTimeout(r,300));
  }
  console.log(`Done: ${ok}/${accounts.length} followed ${TARGET}`);
}
main();