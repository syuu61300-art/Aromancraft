// ================================================================ マイワールド: several saved worlds, each with a picture
// index:  aromancraft.worlds.v1  → [{id,name,seed,mode,created,played,online,friend,code,kind}]
// data:   aromancraft.world.<id> → the same save format as before (serializeSave)
// picture aromancraft.thumb.<id> → a small JPEG of the last view
const WL_KEY='aromancraft.worlds.v1',WD_KEY='aromancraft.world.',WT_KEY='aromancraft.thumb.';
let curWorldId=null,lastThumbT=0;
function worldsList(){const l=readJSON(WL_KEY);return Array.isArray(l)?l.filter(w=>w&&typeof w.id==='string').sort((a,b)=>(b.played||0)-(a.played||0)):[];}
function saveWorldsList(l){try{const s=store();if(s)s.setItem(WL_KEY,JSON.stringify(l));}catch(e){}}
function worldEntry(id){return worldsList().find(w=>w.id===id)||null;}
function curWorld(){return curWorldId?worldEntry(curWorldId):null;}
function patchWorld(id,patch){const l=worldsList(),w=l.find(v=>v.id===id);if(!w)return null;Object.assign(w,patch);saveWorldsList(l);return w;}
function cleanWorldName(s){s=String(s||'').replace(/[\u0000-\u001f\u007f-\u009f<>​-‏‪-‮⁦-⁩]/g,'').trim().slice(0,24);return s;}
function nextWorldName(){const names=new Set(worldsList().map(w=>w.name));for(let i=1;;i++){const n='ワールド'+i;if(!names.has(n))return n;}}
function newWorldId(){return 'w'+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36);}
function createWorldEntry(name,seed,mode){
  const id=newWorldId(),now=Date.now(),l=worldsList();
  l.push({id,name:cleanWorldName(name)||nextWorldName(),seed,mode,created:now,played:now,online:false,friend:false,code:null});
  saveWorldsList(l);curWorldId=id;return id;
}
// the old single save becomes the first world in the list
(function migrateOldSave(){
  if(readJSON(WL_KEY))return;
  const old=readJSON(SAVE_KEY)||readJSON(SAVE_V1);if(!old){saveWorldsList([]);return;}
  const id=newWorldId(),now=Date.now();
  try{const s=store();s.setItem(WD_KEY+id,JSON.stringify(old));
    saveWorldsList([{id,name:'ワールド1',seed:old.seed|0,mode:old.mode==='survival'?'survival':'creative',created:now,played:now,online:false,friend:false,code:null}]);
    s.removeItem(SAVE_KEY);s.removeItem(SAVE_V1);
  }catch(e){}
})();
function saveCurrentWorld(){
  const s=store();if(!s)return;
  if(!curWorldId||!worldEntry(curWorldId))createWorldEntry(nextWorldName(),world.seed,mode);
  try{s.setItem(WD_KEY+curWorldId,JSON.stringify(serializeSave()));}
  catch(e){if(!saveCurrentWorld.warned){saveCurrentWorld.warned=true;toast('保存できる容量がいっぱいです。使わないワールドを消してください');}return;}
  patchWorld(curWorldId,{played:Date.now(),mode,seed:world.seed});
}
function touchFriendWorld(){if(curWorldId&&worldEntry(curWorldId))patchWorld(curWorldId,{played:Date.now()});}
// a small picture of what you see, taken right after a frame is drawn
function captureThumb(){
  if(!curWorldId)return;lastThumbT=performance.now();
  try{const c=document.createElement('canvas');c.width=256;c.height=144;const g=c.getContext('2d');
    const sw=canvas.width,sh=canvas.height,r=Math.min(sw/16,sh/9),w=r*16,h=r*9;
    g.drawImage(canvas,(sw-w)/2,(sh-h)/2,w,h,0,0,256,144);
    store().setItem(WT_KEY+curWorldId,c.toDataURL('image/jpeg',0.72));
  }catch(e){}
}
function thumbWanted(){return state==='play'&&curWorldId&&performance.now()-lastThumbT>(lastThumbT?120000:4000);}
function deleteWorld(id){
  const s=store();try{s.removeItem(WD_KEY+id);s.removeItem(WT_KEY+id);}catch(e){}
  saveWorldsList(worldsList().filter(w=>w.id!==id));if(curWorldId===id)curWorldId=null;
}
function playWorld(id){
  const w=worldEntry(id);if(!w)return;initAudio();
  if(w.friend){joinFriendWorld(w);return;}
  const data=readJSON(WD_KEY+id);curWorldId=id;
  if(data)loadSaveInto(data);
  else{newWorld(w.seed|0);mode=w.mode==='survival'?'survival':'creative';resetPlayer();player.pos=spawnPoint.slice();dayTime=0.03;mobs.length=0;items.length=0;}
  patchWorld(id,{played:Date.now()});lastThumbT=0;
  beginLoading('「'+w.name+'」を読み込み中…');enterFullscreen();
}
function joinFriendWorld(w){
  if(typeof openMulti!=='function')return;
  openMulti();if(w.kind)setKind(w.kind);
  $('mp-code').value=w.code||'';$('mp-status').textContent='「'+w.name+'」に参加しています…';
  setTimeout(()=>$('mp-join').click(),60);
}
// called by the multiplayer code
function rememberFriendWorld(info){
  if(!MP.code)return;const id='f_'+MP.code,l=worldsList(),now=Date.now();let w=l.find(v=>v.id===id);
  const name=cleanWorldName(info&&info.wn)||((info&&info.hn)?cleanName(info.hn)+' のワールド':'フレンドのワールド');
  if(!w){w={id,created:now};l.push(w);}
  Object.assign(w,{name,seed:(info&&info.seed)|0,mode:info&&info.mode==='survival'?'survival':'creative',played:now,online:true,friend:true,code:MP.code,kind:MP.kind});
  saveWorldsList(l);curWorldId=id;lastThumbT=0;
}
function markWorldOnline(code){
  if(!curWorldId||!worldEntry(curWorldId))createWorldEntry(nextWorldName(),world.seed,mode);
  patchWorld(curWorldId,{online:true,code,kind:MP.kind});
}
function fmtPlayed(t){if(!t)return'';const d=new Date(t),n=new Date(),p=v=>String(v).padStart(2,'0');
  const hm=p(d.getHours())+':'+p(d.getMinutes());
  if(d.toDateString()===n.toDateString())return'今日 '+hm;
  return (d.getFullYear()!==n.getFullYear()?d.getFullYear()+'/':'')+(d.getMonth()+1)+'/'+d.getDate()+' '+hm;}
function openWorlds(){renderWorldList();showScreen('worlds');}
function renderWorldList(){
  const box=$('world-list');box.innerHTML='';const l=worldsList();
  if(!l.length){const e=document.createElement('div');e.className='wempty';e.textContent='まだワールドがありません。「新しいワールド」から作りましょう。';box.appendChild(e);return;}
  for(const w of l){
    const card=document.createElement('div');card.className='wcard clicky';card.dataset.id=w.id;
    const th=document.createElement('div');th.className='wthumb';
    let img=null;try{img=store().getItem(WT_KEY+w.id);}catch(e){}
    if(img&&/^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(img))th.style.backgroundImage='url("'+img+'")';
    const md=document.createElement('span');md.className='wmode';md.textContent=w.mode==='survival'?'サバイバル':'クリエイティブ';th.appendChild(md);
    if(w.online||w.friend){const f=document.createElement('span');f.className='wfriend';f.textContent='フレンド';th.appendChild(f);}
    card.appendChild(th);
    const info=document.createElement('div');info.className='winfo';
    const nm=document.createElement('div');nm.className='wname';nm.textContent=w.name;
    const mt=document.createElement('div');mt.className='wmeta';mt.textContent=(w.friend?'参加したワールド ・ ':'')+fmtPlayed(w.played);
    info.appendChild(nm);info.appendChild(mt);card.appendChild(info);
    const del=document.createElement('button');del.className='wdel small';del.title=w.friend?'一覧から外す':'削除';del.innerHTML=ico('trash');card.appendChild(del);
    del.onclick=e=>{e.stopPropagation();
      const cf=document.createElement('div');cf.className='wconfirm';
      const q=document.createElement('div');q.textContent=w.friend?'「'+w.name+'」を一覧から外しますか？':'「'+w.name+'」を削除しますか？（元に戻せません）';
      const row=document.createElement('div');row.className='row';
      const yes=document.createElement('button');yes.className='small';yes.textContent=w.friend?'外す':'削除する';
      const no=document.createElement('button');no.className='small';no.textContent='やめる';
      yes.onclick=ev=>{ev.stopPropagation();deleteWorld(w.id);renderWorldList();};
      no.onclick=ev=>{ev.stopPropagation();cf.remove();};
      row.appendChild(yes);row.appendChild(no);cf.appendChild(q);cf.appendChild(row);cf.onclick=ev=>ev.stopPropagation();card.appendChild(cf);
    };
    card.onclick=()=>playWorld(w.id);
    box.appendChild(card);
  }
}
$('wl-back').onclick=()=>showScreen('title');
$('wl-new').onclick=()=>openNewWorld();
