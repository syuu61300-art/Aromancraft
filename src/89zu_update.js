// ================================================================ 自動アップデート (the game side; the starter is src/boot_update.html)
// In the downloaded copy and on GitHub Pages: a minute after opening, then every 20 minutes, ask GitHub for the
// newest version (version.json). If it is newer than this one, fetch it, keep it in the browser (IndexedDB), and
// switch to it — at once if you are on the title screen, otherwise the next time you come back to the title.
// The page on claude.ai doesn't do this (it is replaced there by each publish).
const UPD={base:'https://raw.githubusercontent.com/syuu61300-art/Aromancraft/main/',got:'',busy:false,noDb:false};
function updStore(ver,html){return new Promise((res,rej)=>{try{const rq=indexedDB.open('aroman-update',1);
  rq.onupgradeneeded=()=>{try{rq.result.createObjectStore('page');}catch(e){}};rq.onerror=()=>rej(rq.error);
  rq.onsuccess=()=>{try{const tx=rq.result.transaction('page','readwrite');tx.objectStore('page').put({ver,html,at:Date.now()},'latest');tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error);}catch(e){rej(e);}};}catch(e){rej(e);}});}
async function updCheck(){if(!window.AROMAN_UPD_ON||UPD.busy)return;UPD.busy=true;
  try{const r=await fetch(UPD.base+'version.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const j=await r.json(),v=String(j&&j.ver||'');
    if(!/^\d{12}$/.test(v)||v<=String(window.AROMAN_VER||'')||v===UPD.got)return;
    const h=await(await fetch(UPD.base+'index.html?t='+Date.now(),{cache:'no-store'})).text();
    if(h.indexOf("var VER='"+v+"'")<0)return;   // not a whole page of that version: leave it
    try{await updStore(v,h);}catch(e){UPD.noDb=true;}
    UPD.got=v;updReady();}
  catch(e){}finally{UPD.busy=false;}}
function updVerText(v){v=String(v||'');return v.length===12?`${v.slice(0,4)}.${v.slice(4,6)}.${v.slice(6,8)} ${v.slice(8,10)}:${v.slice(10)}`:v;}
function updReady(){if(!UPD.got)return;
  if(UPD.noDb){message('新しいバージョン（'+updVerText(UPD.got)+'）があります：https://syuu61300-art.github.io/Aromancraft/ で開けます',6000);return;}
  if(state==='title'){toast('新しいバージョン（'+updVerText(UPD.got)+'）に更新します…');setTimeout(()=>{if(state==='title')location.reload();},1200);}
  else message('新しいバージョン（'+updVerText(UPD.got)+'）があります。タイトルに戻ると更新されます',4000);}
{const _q=quitToTitle;quitToTitle=function(){const r=_q.apply(this,arguments);if(UPD.got&&!UPD.noDb)setTimeout(updReady,600);return r;};}
if(window.AROMAN_UPD_ON){setTimeout(updCheck,4000);setInterval(updCheck,20*60e3);}
// after switching: say so; and the version at the bottom of the title screen
setTimeout(()=>{let from='';try{from=sessionStorage.getItem('aroman-upd-from')||'';sessionStorage.removeItem('aroman-upd-from');}catch(e){}
  if(from)toast('最新版（'+updVerText(window.AROMAN_VER)+'）に自動アップデートしました');
  const t=document.getElementById('title');if(t&&window.AROMAN_VER){const v=document.createElement('div');v.id='ver-tag';v.textContent='ver '+updVerText(window.AROMAN_VER)+(window.AROMAN_UPD_ON?'（自動アップデート）':'');
    v.style.cssText='position:absolute;left:50%;transform:translateX(-50%);bottom:24px;font-size:11px;color:rgba(255,255,255,.55);pointer-events:none;text-shadow:1px 1px 0 #000';t.appendChild(v);}},300);
