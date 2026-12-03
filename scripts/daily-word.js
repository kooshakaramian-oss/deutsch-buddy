// Schickt jeden Morgen ein Wort des Tages per Telegram-Bot.
// Secrets: TELEGRAM_BOT_TOKEN (Pflicht), TELEGRAM_CHAT_ID (Pflicht zum Senden), APP_URL (optional)
const fs=require('fs');
const html=fs.readFileSync('index.html','utf8');
const m=html.match(/const KARTEN=(\[.*?\]);\n/s);
if(!m){console.error('KARTEN nicht gefunden');process.exit(1)}
const K=JSON.parse(m[1]);
const bx=(()=>{try{return JSON.parse(fs.readFileSync('beispiele-x.js','utf8').replace(/^window\.BEISP_X=/,'').replace(/;\s*$/,''))}catch(e){return {}}})();
const levels=(process.env.LEVELS||'A1/A2,B1').split(',');
const pool=K.filter(k=>levels.includes(k.level)&&bx[k.de]&&!/\s\/\s/.test(k.de));
const day=Math.floor((Date.now()+36e5)/864e5);
const k=pool[(day*7919)%pool.length];
const clean=s=>String(s).replace(/\s*[,~].*$/,'').trim();
const ex=bx[k.de];
const msg=`Wort des Tages\n\n${clean(k.de)}\n${k.fa}\n\n${ex[0]}\n${ex[1]}`;
console.log(msg);
const token=process.env.TELEGRAM_BOT_TOKEN,chat=process.env.TELEGRAM_CHAT_ID;
if(!token){console.log('\n(kein Token: Trockenlauf)');process.exit(0)}
const api=(method,body)=>fetch(`https://api.telegram.org/bot${token}/${method}`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body||{})}).then(r=>r.json());
(async()=>{
  if(!chat){const u=await api('getUpdates');const ids=[...new Set((u.result||[]).map(x=>x.message&&x.message.chat&&x.message.chat.id).filter(Boolean))];
    console.log(ids.length?'Deine Chat-ID: '+ids.join(', ')+' (als Secret TELEGRAM_CHAT_ID speichern)':'Keine Chat-ID gefunden. Schreibe dem Bot zuerst /start und starte den Workflow erneut.');return}
  const body={chat_id:chat,text:msg};
  if(process.env.APP_URL)body.reply_markup={inline_keyboard:[[{text:'Deutsch Buddy öffnen',web_app:{url:process.env.APP_URL}}]]};
  const r=await api('sendMessage',body);console.log(r.ok?'gesendet':'Fehler: '+(r.description||'unbekannt'));if(!r.ok)process.exit(1)
})();
