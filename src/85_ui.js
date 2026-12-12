// ---------------------------------------------------------------- icons
const atlasCanvas=document.createElement('canvas');atlasCanvas.width=atlasCanvas.height=AT;
const ICON_CACHE=[];let iconG=null,iconCv=null;
// icons are drawn the first time something asks for them (there are well over a thousand)
const ICONS=new Proxy(ICON_CACHE,{get(t,k){if(typeof k==='string'){const c=k.charCodeAt(0);if(c>47&&c<58){let v=t[k];if(v===undefined&&iconG){drawIcon(+k);v=t[k];}return v;}}return t[k];},set(t,k,v){t[k]=v;return true;}});
const tileSrc=t=>[(t%TPR)*16,Math.floor(t/TPR)*16];
const ISO=(x,y,z)=>[4+x*20+(1-z)*20,14+x*10-(1-z)*10+(1-y)*22];
function drawIcon(id){
  const g=iconG,cv=iconCv;
  if(isBlockId(id)?!BLOCKS[id]:!ITEMS[id]){ICON_CACHE[id]='';return;}
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,48,48);g.imageSmoothingEnabled=false;
  if(!isBlockId(id)||CROSS[id]||(BLOCKS[id]&&BLOCKS[id].icon!==undefined)){const t=iconTile(id),[sx,sy]=tileSrc(t),n=BIG.has(t)?32:16;g.drawImage(atlasCanvas,sx,sy,n,n,4,4,40,40);}
  else{
    const b=BLOCKS[id];
    const quad=(t,u0,v0,w,h,m,dark)=>{if(w<=0.01||h<=0.01)return;const[sx,sy]=tileSrc(t);g.setTransform(...m);g.drawImage(atlasCanvas,sx+u0,sy+v0,w,h,0,0,w,h);
      if(dark){g.globalCompositeOperation='source-atop';g.fillStyle=`rgba(0,0,0,${dark})`;g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over';}};
    let boxes=[[0,0,0,1,1,1]];
    if(SHAPE[id])boxes=shapeBoxes(id,(dx,dy,dz)=>dx!==0&&!dy&&!dz?B.STONE:0,false).slice().sort((a,c)=>(a[0]+a[3]+a[2]+a[5]+a[1]+a[4])-(c[0]+c[3]+c[2]+c[5]+c[1]+c[4]));
    const tl=FT[id*6+(b.facing>=0?5:4)],tr=FT[id*6+0],tt=FT[id*6+2],dl=GLOW[id]?0:0.22,dr=GLOW[id]?0:0.4;
    for(const[x0,y0,z0,x1,y1,z1]of boxes){
      let P=ISO(x0,y1,z0);quad(tt,x0*16,z0*16,(x1-x0)*16,(z1-z0)*16,[1.25,0.625,-1.25,0.625,P[0],P[1]],0);
      P=ISO(x0,y1,z1);quad(tl,x0*16,(1-y1)*16,(x1-x0)*16,(y1-y0)*16,[1.25,0.625,0,1.375,P[0],P[1]],dl);
      P=ISO(x1,y1,z1);quad(tr,(1-z1)*16,(1-y1)*16,(z1-z0)*16,(y1-y0)*16,[1.25,-0.625,0,1.375,P[0],P[1]],dr);
    }
  }
  ICON_CACHE[id]=cv.toDataURL();
}
function buildIcons(){
  atlasCanvas.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(ATLAS),AT,AT),0,0);
  iconCv=document.createElement('canvas');iconCv.width=iconCv.height=48;iconG=iconCv.getContext('2d');ICON_CACHE.length=0;
}
// HUD stat icons (9x9 pixel art)
const STAT={};
function pix(rows,pal){const c=document.createElement('canvas');c.width=c.height=9;const g=c.getContext('2d'),im=g.createImageData(9,9);
  rows.forEach((r,y)=>[...r].forEach((ch,x)=>{const col=pal[ch];if(!col)return;const i=(y*9+x)*4;im.data[i]=col[0];im.data[i+1]=col[1];im.data[i+2]=col[2];im.data[i+3]=col[3]===undefined?255:col[3];}));
  g.putImageData(im,0,0);return c.toDataURL();}
function buildStatIcons(){
  const heart=['.XX...XX.','XRRX.XRRX','XRWRXRRRX','XRRRRRRRX','XRRRRRRRX','.XRRRRRX.','..XRRRX..','...XRX...','....X....'];
  const half=heart.map(r=>[...r].map((ch,x)=>ch==='R'||ch==='W'?(x<=4?ch:'E'):ch).join(''));
  const empty=heart.map(r=>r.replace(/[RW]/g,'E'));
  const hp={X:[40,0,0],R:[222,30,34],W:[255,170,170],E:[60,24,24,200]};
  STAT.hFull=pix(heart,hp);STAT.hHalf=pix(half,hp);STAT.hEmpty=pix(empty,hp);
  // 衝撃吸収 (absorption): golden hearts above the red ones; they are lost first
  const yp={X:[74,52,0],R:[238,196,36],W:[255,246,176]};STAT.yFull=pix(heart,yp);STAT.yHalf=pix(heart.map(r=>[...r].map((ch,x)=>(ch==='R'||ch==='W')&&x>4?'.':ch).join('')),yp);
  const oni=['....X....','...XWX...','..XWWWX..','.XWWWWWX.','.XWWWWWX.','XWNNNNNWX','XWNNNNNWX','XWNNNNNWX','.XXXXXXX.'];
  const op={X:[60,60,60],W:[246,246,240],N:[34,50,36],E:[70,70,70,170]};
  STAT.fFull=pix(oni,op);STAT.fHalf=pix(oni.map(r=>[...r].map((ch,x)=>(ch==='W'||ch==='N')&&x>4?'E':ch).join('')),op);STAT.fEmpty=pix(oni.map(r=>r.replace(/[WN]/g,'E')),op);
  STAT.bubble=pix(['..XXXXX..','.XWWBBBX.','XWWBBBBBX','XWBBBBBBX','XBBBBBBBX','XBBBBBBBX','XBBBBBBBX','.XBBBBBX.','..XXXXX..'],{X:[40,90,180],W:[240,250,255],B:[120,180,250,160]});
}
function renderStats(){
  const surv=mode==='survival'&&state!=='title';
  const hs=$('hearts'),fs=$('foods'),bs=$('bubbles');
  if(!surv){hs.innerHTML='';fs.innerHTML='';bs.innerHTML='';return;}
  const p=player;let h='',f='',b='';
  const ab=Math.ceil(p.absorb||0);
  if(ab>0){h+='<div class="abs">';for(let i=0;i*2<ab;i++){const v=ab-i*2;h+=`<span class="ic" style="background-image:url(${v>=2?STAT.yFull:STAT.yHalf})"></span>`;}h+='</div><div>';}
  for(let i=0;i<10;i++){const v=p.hp-i*2;h+=`<span class="ic" style="background-image:url(${v>=2?STAT.hFull:v>=1?STAT.hHalf:STAT.hEmpty})"></span>`;
    const w=p.food-i*2;f+=`<span class="ic" style="background-image:url(${w>=2?STAT.fFull:w>=1?STAT.fHalf:STAT.fEmpty})"></span>`;}
  if(ab>0)h+='</div>';
  if(p.air<15){const n=Math.ceil(p.air/1.5);for(let i=0;i<n;i++)b+=`<span class="ic" style="background-image:url(${STAT.bubble})"></span>`;}
  if(hs._v!==h){hs.innerHTML=h;hs._v=h;}if(fs._v!==f){fs.innerHTML=f;fs._v=f;}if(bs._v!==b){bs.innerHTML=b;bs._v=b;}
}

// ---------------------------------------------------------------- HUD bits
let toastTimer=0,msgTimer=0;
function toast(t){const el=$('toast');el.innerHTML=icoHTML(t);el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),1500);}
function message(t,ms){const el=$('msg');el.textContent=t;el.classList.add('show');clearTimeout(msgTimer);msgTimer=setTimeout(()=>el.classList.remove('show'),ms||2600);}
function slotHTML(s){
  if(!s||!ICONS[s.id])return'';let h=`<img alt="" src="${ICONS[s.id]}">`;
  if(s.n>1&&mode==='survival')h+=`<span class="cnt">${s.n}</span>`;
  const t=toolOf(s.id);if(t&&s.d){const f=clamp(1-s.d/t.dur,0,1);h+=`<span class="dur"><i style="width:${f*100}%;background:hsl(${f*120},80%,45%)"></i></span>`;}
  return h;
}
function renderHotbar(){
  const hb=$('hotbar');
  if(hb.children.length!==9){hb.innerHTML='';for(let i=0;i<9;i++){const d=document.createElement('div');d.className='slot';
    d.addEventListener('pointerdown',ev=>{ev.stopPropagation();if(state==='play'&&lookMode!=='lock')selectSlot(i);});hb.appendChild(d);}}
  for(let i=0;i<9;i++){const d=hb.children[i],h=slotHTML(inv[i])+`<span class="num">${i+1}</span>`;if(d._h!==h){d.innerHTML=h;d._h=h;}d.classList.toggle('sel',i===sel);}
}
function selectSlot(i){if((i+9)%9!==sel){sfx.tick();equipP=0;stopEating();stopCharge();}sel=(i+9)%9;mining.active=false;renderHotbar();const s=inv[sel];if(s)toast(itemName(s.id));if(typeof renderCreativeHot==='function')renderCreativeHot();}

// ---------------------------------------------------------------- screens
const SCREENS=['title','newworld','worlds','multi','character','loading','pause','death','settings','help','inventory','container','keybinds','modlock','modscreen','cmdscreen'];
function showScreen(name){for(const s of SCREENS)$(s).classList.toggle('hidden',s!==name);}
let returnTo='title';
function openDialog(id,from){returnTo=from;if(id==='settings')syncSettingsUI();if(id==='character')buildChars();showScreen(id);}
function backFromDialog(){showScreen(returnTo);}
function applyButtonSize(){document.documentElement.style.setProperty('--tb',settings.btn+'px');}
function syncSettingsUI(){
  const map={rd:['s-rd','o-rd',v=>v],fov:['s-fov','o-fov',v=>v+'°'],sens:['s-sens','o-sens',v=>v],vol:['s-vol','o-vol',v=>v+'%'],music:['s-music','o-music',v=>v+'%'],amb:['s-amb','o-amb',v=>v+'%'],fx:['s-fx','o-fx',v=>v+'%'],ui:['s-ui','o-ui',v=>v+'%'],day:['s-day','o-day',v=>v+'分'],btn:['s-btn','o-btn',v=>v+'px']};
  for(const k in map){const[i,o,f]=map[k];$(i).value=settings[k];$(o).textContent=f(settings[k]);
    $(i).oninput=()=>{settings[k]=Number($(i).value);$(o).textContent=f(settings[k]);if(['vol','music','amb','fx','ui'].includes(k))applyVolumes();if(k==='btn')applyButtonSize();saveSettings();};}
  const seg=(on,off,key,after)=>{const sync=()=>{$(on).classList.toggle('on',!!settings[key]);$(off).classList.toggle('on',!settings[key]);};sync();
    $(on).onclick=()=>{settings[key]=true;saveSettings();sync();if(after)after();};$(off).onclick=()=>{settings[key]=false;saveSettings();sync();if(after)after();};};
  seg('s-dmg-on','s-dmg-off','damage',()=>{if(!settings.damage){player.hurtT=0;}});
  seg('s-auto-on','s-auto-off','autoSprint');
  seg('s-aj-on','s-aj-off','autoJump');seg('s-rt-on','s-rt-off','rapidTrigger');
  seg('s-adapt-on','s-adapt-off','nightAdapt');
  seg('s-clock-on','s-clock-off','showClock');
  seg('s-raw-on','s-raw-off','rawMouse',()=>{MLOOK.rawNo=false;});
  seg('s-lite-on','s-lite-off','lite',()=>{if(typeof liteApply==='function')liteApply();});
  seg('s-pclite-on','s-pclite-off','pcLite',()=>{if(typeof liteApply==='function')liteApply();});seg('s-fps-on','s-fps-off','showFps');seg('s-perfp-on','s-perfp-off','perfPanel');
  const mcSync=()=>{$('s-mc-dpad').classList.toggle('on',settings.moveCtl!=='stick');$('s-mc-stick').classList.toggle('on',settings.moveCtl==='stick');};mcSync();
  $('s-mc-dpad').onclick=()=>{settings.moveCtl='dpad';saveSettings();mcSync();applyMoveCtl();};
  $('s-mc-stick').onclick=()=>{settings.moveCtl='stick';saveSettings();mcSync();applyMoveCtl();};
  seg('s-peace-on','s-peace-off','peaceful',()=>{setDifficulty(settings.peaceful?0:Math.max(1,difficulty||2));});
  const bobSync=()=>{$('s-bob-on').classList.toggle('on',settings.bob);$('s-bob-off').classList.toggle('on',!settings.bob);};bobSync();
  $('s-bob-on').onclick=()=>{settings.bob=true;saveSettings();bobSync();};$('s-bob-off').onclick=()=>{settings.bob=false;saveSettings();bobSync();};
  const fsSync=()=>{$('s-fs-on').classList.toggle('on',settings.fs);$('s-fs-off').classList.toggle('on',!settings.fs);};fsSync();
  $('s-fs-on').onclick=()=>{settings.fs=true;fsBlocked=false;saveSettings();fsSync();};$('s-fs-off').onclick=()=>{settings.fs=false;saveSettings();fsSync();};
  $('s-name').value=settings.name;$('s-name').oninput=()=>{settings.name=cleanName($('s-name').value,true);saveSettings();};
}
function cleanName(s,allowEmpty){s=String(s||'').replace(/[\u0000-\u001f\u007f-\u009f<>​-‏‪-‮⁦-⁩]/g,'').trim().slice(0,16);return s||(allowEmpty?'':'プレイヤー');}
function myName(){if(!settings.name){settings.name='プレイヤー'+(100+Math.floor(Math.random()*900));saveSettings();}return settings.name;}
function buildChars(){
  const box=$('chars');box.innerHTML='';
  SKINS.slice(0,6).forEach((s,i)=>{
    const d=document.createElement('div');d.className='char'+(i===settings.skin?' sel':'');
    const c=document.createElement('canvas');c.width=16;c.height=32;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
    const st=SKIN_TILES[i],dr=(t,x,y,w,h)=>{const[sx,sy]=tileSrc(t);g.drawImage(atlasCanvas,sx,sy,16,16,x,y,w,h);};
    dr(st.headF,4,0,8,8);dr(st.bodyF,4,8,8,12);dr(st.armS,0,8,4,12);dr(st.armS,12,8,4,12);dr(st.legS,4,20,4,12);dr(st.legS,8,20,4,12);
    const n=document.createElement('div');n.textContent=s.name;n.style.marginTop='6px';
    d.appendChild(c);d.appendChild(n);
    d.onclick=()=>{settings.skin=i;saveSettings();buildChars();};
    box.appendChild(d);
  });
}

// ---------------------------------------------------------------- creative palette
const CR_TABS=[['build','建築'],['shape','形のブロック'],['color','色のブロック'],['deco','装飾'],['nature','自然'],['dims','ネザー・エンド'],['func','道具・機能'],['items','アイテム'],['eggs','スポーンエッグ']];let crTab='build';
function buildCreative(){
  const tabs=$('cr-tabs');tabs.innerHTML='';
  for(const[k,n]of CR_TABS){const b=document.createElement('button');b.textContent=n;b.className=k===crTab?'on':'';b.onclick=()=>{crTab=k;buildCreative();};tabs.appendChild(b);}
  const g=$('cr-grid');g.innerHTML='';
  const DIMB=b=>b.id>=130&&b.id<=166;
  const list=crTab==='items'?ITEMS.filter(i=>i&&!i.egg&&!i.tool).map(i=>i.id):crTab==='eggs'?ITEMS.filter(i=>i&&i.egg).map(i=>i.id):
    crTab==='dims'?BLOCKS.filter(b=>b&&b.inv&&b.id===b.base&&DIMB(b)).map(b=>b.id):BLOCKS.filter(b=>b&&b.inv&&b.id===b.base&&b.cat===crTab&&!DIMB(b)).map(b=>b.id);
  if(crTab==='dims')list.push(I.FLINT_STEEL,I.GUIDE_EYE,I.SHADOW_PEARL,I.FLAME_ROD,I.FLAME_POWDER,I.CRYSTAL_ITEM,I.QUARTZ_ITEM,I.GLOWSTONE_DUST,I.GOLD_NUGGET);
  if(crTab==='func'){const TY=['pick','axe','shovel','hoe','rod','sword','shield','armor','spear','mace','bow','crossbow','trident'];ITEMS.filter(it=>it&&it.tool).sort((a,b)=>TY.indexOf(a.tool.type)-TY.indexOf(b.tool.type)||(a.ord||0)-(b.ord||0)).forEach(it=>list.push(it.id));}
  for(const id of list){const d=document.createElement('div');d.className='islot';d.innerHTML=`<img alt="" src="${ICONS[id]}">`;
    d.onmouseenter=()=>{$('cr-name').textContent=itemName(id);};
    d.onclick=()=>{inv[sel]={id,n:mode==='survival'?maxStack(id):1,d:0};$('cr-name').textContent=itemName(id)+' をスロット '+(sel+1)+' に入れました';invChanged();renderCreativeHot();};
    g.appendChild(d);}
  renderCreativeHot();
}
function renderCreativeHot(){
  const hb=$('cr-hot');if(!hb)return;hb.innerHTML='';
  for(let i=0;i<9;i++){const d=document.createElement('div');d.className='islot'+(i===sel?' sel':'');d.innerHTML=slotHTML(inv[i]);
    d.onclick=()=>{sel=i;renderHotbar();renderCreativeHot();};d.oncontextmenu=e=>{e.preventDefault();inv[i]=null;invChanged();renderCreativeHot();};hb.appendChild(d);}
}

// ---------------------------------------------------------------- survival containers (inventory / crafting / furnace / chest)
let ctKind=null,ctTile=null,cursor=null;
const craft2=new Array(4).fill(null),craft3=new Array(9).fill(null);
const ctGrid=()=>ctKind==='craft'?craft3:craft2,ctGW=()=>ctKind==='craft'?3:2;
const curRecipe=()=>findRecipe(ctGrid(),ctGW());
function openContainer(kind,tile){
  if(state!=='play')return;
  ctKind=kind;ctTile=tile||null;state='container';stopActions();rbPick=null;pkL='inv';pkR=kind==='craft'?'craft':'armor';
  if(isLocked())document.exitPointerLock();
  $('ct-title').textContent={inv:'持ち物',craft:'作業台',furnace:'かまど',chest:'チェスト',brew:'醸造台'}[kind];
  const tp=tile?[tile.x+0.5,tile.y+0.5,tile.z+0.5]:(target&&!target.ent?[target.x+0.5,target.y+0.5,target.z+0.5]:null);
  if(kind==='chest')sfx.chestOpen(tp);else if(kind==='furnace')sfx.furnaceOpen(tp);else if(kind==='craft')sfx.tableOpen(tp);else sfx.invOpen();
  showScreen('container');refreshContainer();
}
function giveOrDrop(s){if(!s)return;const left=addItem(s.id,s.n,s.d);if(left>0)spawnItem(player.pos[0],player.pos[1]+1.2,player.pos[2],s.id,left,s.d);}
function closeContainer(){
  if(state!=='container')return;
  const g=ctGrid();for(let i=0;i<g.length;i++){if(g[i]){giveOrDrop(g[i]);g[i]=null;}}
  if(cursor){giveOrDrop(cursor);cursor=null;}
  if(ctKind==='chest'&&ctTile)sfx.chestClose([ctTile.x+0.5,ctTile.y+0.5,ctTile.z+0.5]);else sfx.invClose();
  $('cursor-item').classList.add('hidden');$('tooltip').classList.add('hidden');
  ctKind=null;ctTile=null;showScreen(null);state='play';requestLock();invChanged();
}
function openCreative(){if(state!=='play')return;state='inventory';sfx.invOpen();stopActions();buildCreative();$('cr-name').textContent='';showScreen('inventory');if(isLocked())document.exitPointerLock();}
function closeCreative(){if(state!=='inventory')return;sfx.invClose();showScreen(null);state='play';requestLock();}
function moveInto(s,arr,idx){
  const ms=maxStack(s.id);
  for(const i of idx){if(s.n<=0)break;const t=arr[i];if(t&&t.id===s.id&&!t.d&&!s.d&&t.n<ms){const k=Math.min(s.n,ms-t.n);t.n+=k;s.n-=k;}}
  for(const i of idx){if(s.n<=0)break;if(!arr[i]){arr[i]={id:s.id,n:s.n,d:s.d};s.n=0;}}
  return s.n;
}
const range=(a,b)=>{const r=[];for(let i=a;i<b;i++)r.push(i);return r;};
function quickMove(arr,i){
  const s=arr[i];if(!s)return;
  if(arr===inv){
    if(ctKind==='chest'){moveInto(s,ctTile.slots,range(0,27));}
    else if(ctKind==='furnace'){const sl=ctTile.slots;if(SMELT[s.id]!==undefined)moveInto(s,sl,[0]);else if(FUEL[s.id])moveInto(s,sl,[1]);}
    else{moveInto(s,inv,i<9?range(9,36):range(0,9));}
  }else{moveInto(s,inv,range(0,36));}
  if(s.n<=0)arr[i]=null;
}
function clickSlot(ref,btn,shift){
  const{arr,i,kind}=ref;
  if(kind==='out'){
    const r=curRecipe();if(!r)return;
    const g=ctGrid(),consume=()=>{for(let k=0;k<g.length;k++)if(g[k]){g[k].n--;if(g[k].n<=0)g[k]=null;}};
    if(shift){let guard=64;while(guard--&&curRecipe()===r){const left=addItem(r.out,r.n);if(left>0)spawnItem(player.pos[0],player.pos[1]+1.2,player.pos[2],r.out,left);consume();}}
    else{if(cursor&&(cursor.id!==r.out||cursor.n+r.n>maxStack(r.out)))return;if(cursor)cursor.n+=r.n;else cursor={id:r.out,n:r.n,d:0};consume();}
    sfx.craft();return;
  }
  const s=arr[i];
  if(kind==='armor'&&cursor){const a=ITEMS[cursor.id]&&ITEMS[cursor.id].armor;if(i<4&&(!a||a.part!==i))return;if(cursor.n>1&&!s){arr[i]={id:cursor.id,n:1,d:cursor.d};cursor.n--;return;}}
  if(shift&&s){quickMove(arr,i);return;}
  if(kind==='take'){if(!s)return;if(!cursor){cursor=s;arr[i]=null;}else if(cursor.id===s.id&&cursor.n+s.n<=maxStack(s.id)){cursor.n+=s.n;arr[i]=null;}return;}
  const same=s&&cursor&&s.id===cursor.id&&!s.d&&!cursor.d&&maxStack(s.id)>1;
  if(btn===2){
    if(!cursor&&s){const h=Math.ceil(s.n/2);cursor={id:s.id,n:h,d:s.d};s.n-=h;if(s.n<=0)arr[i]=null;}
    else if(cursor&&(!s||(same&&s.n<maxStack(s.id)))){if(s)s.n++;else arr[i]={id:cursor.id,n:1,d:cursor.d};cursor.n--;if(cursor.n<=0)cursor=null;}
  }else{
    if(!cursor){if(s){cursor=s;arr[i]=null;}}
    else if(!s){arr[i]=cursor;cursor=null;}
    else if(same){const k=Math.min(cursor.n,maxStack(s.id)-s.n);s.n+=k;cursor.n-=k;if(cursor.n<=0)cursor=null;}
    else{arr[i]=cursor;cursor=s;}
  }
}
let lastPtr=[0,0];
function slotEl(ref,cls){
  const d=document.createElement('div');d.className='islot'+(cls?' '+cls:'');
  const s=ref.kind==='out'?(()=>{const r=curRecipe();return r?{id:r.out,n:r.n,d:0}:null;})():ref.arr[ref.i];
  d.innerHTML=slotHTML(s);if(s&&s.n>1&&mode!=='survival')d.innerHTML+=`<span class="cnt">${s.n}</span>`;
  d.addEventListener('pointerdown',e=>{e.preventDefault();clickSlot(ref,e.button,e.shiftKey);if(ref.kind!=='out')sfx.slot(!cursor);invChanged();updateCursorItem();});
  d.addEventListener('contextmenu',e=>e.preventDefault());
  d.addEventListener('pointerenter',()=>{if(s){$('ct-name').textContent=itemName(s.id)+(toolOf(s.id)&&s.d?`（耐久 ${toolOf(s.id).dur-s.d}/${toolOf(s.id).dur}）`:'');}});
  return d;
}
// ---- recipe book: craft straight from what you carry ----
let rbPick=null,rbOnlyCan=false;
const TAG_NAMES=new Map([[PLANKS_ANY,'木の板（種類は自由）'],[LOG_ANY,'原木（種類は自由）'],[LEAVES_ANY,'葉っぱ（種類は自由）']]);
function recipeReqs(r){
  if(r._req)return r._req;
  const list=r.shaped?r.cells.filter(Boolean):r.ins,req=[];
  for(const sp of list){let e=req.find(q=>q.spec===sp);if(!e){e={spec:sp,n:0};req.push(e);}e.n++;}
  req.sort((a,b)=>(Array.isArray(a.spec)?1:0)-(Array.isArray(b.spec)?1:0));
  return r._req=req;
}
function invCounts(){const m=new Map();for(const s of inv)if(s&&!s.d)m.set(s.id,(m.get(s.id)||0)+s.n);return m;}
function useReqs(r,counts){
  const c=new Map(counts),take=[];
  for(const q of recipeReqs(r)){let need=q.n;const ids=Array.isArray(q.spec)?q.spec:[q.spec];
    for(const id of ids){const have=c.get(id)||0,k=Math.min(have,need);if(k){c.set(id,have-k);need-=k;take.push([id,k]);}if(!need)break;}
    if(need>0)return null;}
  return{c,take};
}
const fitsGrid=(r,gw)=>r.shaped?(r.w<=gw&&r.h<=gw):r.ins.length<=gw*gw;
function craftTimes(r){let c=invCounts(),n=0;while(n<64){const u=useReqs(r,c);if(!u)break;c=u.c;n++;if((n+1)*r.n>maxStack(r.out)*2)break;}return n;}
function takeFromInv(id,n){for(const i of range(9,36).concat(range(0,9))){const s=inv[i];if(!s||s.id!==id||s.d)continue;const k=Math.min(s.n,n);s.n-=k;n-=k;if(s.n<=0)inv[i]=null;if(!n)break;}}
function craftFromBook(r,times){
  if(!fitsGrid(r,ctGW())){toast('作業台が必要です');return;}
  let done=0;
  for(let t=0;t<times;t++){const u=useReqs(r,invCounts());if(!u)break;for(const[id,k]of u.take)takeFromInv(id,k);
    const left=addItem(r.out,r.n);if(left>0)spawnItem(player.pos[0],player.pos[1]+1.2,player.pos[2],r.out,left);done++;}
  if(done){sfx.craft();toast(itemName(r.out)+' ×'+done*r.n+' を作りました');invChanged();}
}
function renderRecipeBook(){
  const book=$('rbook');const show=ctKind==='inv'||ctKind==='craft';book.classList.toggle('hidden',!show);if(!show)return;
  const gw=ctGW(),counts=invCounts(),rows=[];
  for(const r of RECIPES){const fits=fitsGrid(r,gw),can=fits&&!!useReqs(r,counts);if(rbOnlyCan&&!can)continue;rows.push({r,fits,can});}
  rows.sort((a,b)=>(b.can-a.can)||(b.fits-a.fits));
  const g=$('rb-grid');g.innerHTML='';
  if(!rows.length){g.innerHTML='<div style="grid-column:1/-1;font-size:13px;color:#444;padding:6px">今の持ち物で作れるものはありません。木を壊して原木を集めてみよう。</div>';}
  for(const{r,fits,can}of rows){
    const d=document.createElement('div');d.className='rslot '+(can?'can':'no')+(r===rbPick?' pick':'');
    d.innerHTML=`<img alt="" src="${ICONS[r.out]}">`+(r.n>1?`<span class="cnt">${r.n}</span>`:'')+(!fits?'<span class="tbl">作業台</span>':'');
    d.title=itemName(r.out);
    d.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();
      if(e.shiftKey&&can){craftFromBook(r,craftTimes(r));return;}
      if(rbPick===r&&can){craftFromBook(r,1);return;}
      rbPick=r;sfx.slot(true);renderRecipeBook();});
    g.appendChild(d);
  }
  const det=$('rb-detail');
  if(!rbPick){det.innerHTML='<span style="color:#555">レシピを押すと、必要な材料が表示されます。</span>';return;}
  const r=rbPick,fits=fitsGrid(r,gw),times=fits?craftTimes(r):0;
  let h=`<div><b style="font-weight:normal">${itemName(r.out)}</b>${r.n>1?' ×'+r.n:''}</div><div class="ing">`;
  const c=new Map(counts);
  for(const q of recipeReqs(r)){
    const ids=Array.isArray(q.spec)?q.spec:[q.spec];let have=0;for(const id of ids)have+=c.get(id)||0;
    const shown=ids.find(id=>(c.get(id)||0)>0)||ids[0],nm=TAG_NAMES.get(q.spec)||itemName(shown);
    h+=`<span class="${have>=q.n?'':'miss'}" title="${nm}"><img alt="" src="${ICONS[shown]}">×${q.n}</span>`;
  }
  h+='</div>';
  if(!fits)h+='<div style="color:#7a3a00">作業台で作れます</div>';
  else h+=`<div class="row"><button id="rb-one" ${times?'':'disabled'}>1回作る</button><button id="rb-max" ${times>1?'':'disabled'}>まとめて作る${times>1?'（'+times+'回）':''}</button></div>`;
  det.innerHTML=h;
  const b1=$('rb-one'),bm=$('rb-max');
  if(b1)b1.onclick=()=>craftFromBook(r,1);
  if(bm)bm.onclick=()=>craftFromBook(r,craftTimes(r));
}
$('rb-filter').onpointerdown=e=>{e.preventDefault();rbOnlyCan=!rbOnlyCan;$('rb-filter').textContent=rbOnlyCan?'すべて表示':'作れるものだけ';renderRecipeBook();};
function refreshContainer(){
  if(state!=='container')return;pkRender();return;
  renderRecipeBook();
  const top=$('ct-top');top.innerHTML='';
  if(ctKind==='inv'||ctKind==='craft'){
    const gw=ctGW(),g=ctGrid(),row=document.createElement('div');row.className='ct-row';
    const grid=document.createElement('div');grid.className='cgrid';grid.style.gridTemplateColumns=`repeat(${gw},48px)`;
    for(let i=0;i<g.length;i++)grid.appendChild(slotEl({arr:g,i}));
    const ar=document.createElement('div');ar.className='arrow';ar.innerHTML=ico('arrow');
    if(ctKind==='inv'){const ac=document.createElement('div');ac.className='cgrid';ac.style.gridTemplateColumns='48px';ac.style.marginRight='18px';for(let i=0;i<4;i++)ac.appendChild(slotEl({arr:ARMOR,i,kind:'armor'},'armor'));row.appendChild(ac);
      const oh=document.createElement('div');oh.style.cssText='display:flex;flex-direction:column;justify-content:flex-end;margin-right:18px';oh.appendChild(slotEl({arr:ARMOR,i:4,kind:'armor'},'armor'));row.appendChild(oh);}
    row.appendChild(grid);row.appendChild(ar);row.appendChild(slotEl({kind:'out'},'big'));top.appendChild(row);
  }else if(ctKind==='furnace'){
    const t=ctTile,row=document.createElement('div');row.className='ct-row';
    const col=document.createElement('div');col.className='furn';
    col.appendChild(slotEl({arr:t.slots,i:0}));
    const fire=document.createElement('div');fire.className='fire';fire.innerHTML=`<i style="height:${t.burnMax?clamp(t.burn/t.burnMax,0,1)*100:0}%"></i>`;col.appendChild(fire);
    col.appendChild(slotEl({arr:t.slots,i:1}));
    const pr=document.createElement('div');pr.className='prog';pr.innerHTML=`<i style="width:${clamp(t.cook/5,0,1)*100}%"></i>`;
    row.appendChild(col);row.appendChild(pr);row.appendChild(slotEl({arr:t.slots,i:2,kind:'take'},'big'));top.appendChild(row);
    const n=document.createElement('div');n.className='note';n.style.cssText='color:#444;text-shadow:none';n.textContent='上に焼きたいもの、下に燃料（石炭・木など）を入れます';top.appendChild(n);
  }else if(ctKind==='brew'){
    const t=ctTile,row=document.createElement('div');row.className='ct-row';while(t.slots.length<5)t.slots.push(null);
    const c1=document.createElement('div');c1.className='furn';c1.appendChild(slotEl({arr:t.slots,i:4}));const fu=document.createElement('div');fu.className='note';fu.style.cssText='color:#444;text-shadow:none;font-size:12px';fu.textContent='燃料 '+(t.fuel||0);c1.appendChild(fu);row.appendChild(c1);
    const c2=document.createElement('div');c2.className='furn';c2.appendChild(slotEl({arr:t.slots,i:0}));const pr=document.createElement('div');pr.className='prog';pr.style.width='60px';pr.innerHTML=`<i style="width:${clamp((t.t||0)/10,0,1)*100}%"></i>`;c2.appendChild(pr);row.appendChild(c2);
    const c3=document.createElement('div');c3.style.cssText='display:flex;gap:6px';for(const i of[1,2,3])c3.appendChild(slotEl({arr:t.slots,i}));row.appendChild(c3);top.appendChild(row);
    const n=document.createElement('div');n.className='note';n.style.cssText='color:#444;text-shadow:none';n.textContent='左上に炎の粉（燃料）、真ん中に材料、下の3つに水入り瓶やポーションを入れます';top.appendChild(n);
  }else if(ctKind==='chest'){
    const g=document.createElement('div');g.className='grid9';for(let i=0;i<27;i++)g.appendChild(slotEl({arr:ctTile.slots,i}));top.appendChild(g);
    const l=document.createElement('div');l.className='inv-label';l.textContent='持ち物';top.appendChild(l);
  }
  const main=$('ct-main'),hot=$('ct-hot');main.innerHTML='';hot.innerHTML='';
  for(let i=9;i<36;i++)main.appendChild(slotEl({arr:inv,i}));
  for(let i=0;i<9;i++)hot.appendChild(slotEl({arr:inv,i},i===sel?'sel':''));
  updateCursorItem();
}
function updateCursorItem(){
  const el=$('cursor-item');
  if(cursor&&state==='container'){el.innerHTML=slotHTML(cursor)+(cursor.n>1?`<span class="cnt">${cursor.n}</span>`:'');el.classList.remove('hidden');el.style.left=lastPtr[0]+'px';el.style.top=lastPtr[1]+'px';}
  else el.classList.add('hidden');
}
window.addEventListener('pointermove',e=>{lastPtr=[e.clientX,e.clientY];if(cursor&&state==='container'){const el=$('cursor-item');el.style.left=e.clientX+'px';el.style.top=e.clientY+'px';}},{passive:true});
$('container').addEventListener('pointerdown',e=>{if(e.target.id==='container'&&cursor){spawnItem(player.pos[0],player.pos[1]+1.4,player.pos[2],cursor.id,cursor.n,cursor.d);items[items.length-1].delay=1.5;cursor=null;updateCursorItem();}});

// ---------------------------------------------------------------- chat
function addChat(name,text,sys){
  const log=$('chat-log'),d=document.createElement('div');
  if(sys){d.style.color='#ffe27a';d.textContent=text;}else{const b=document.createElement('b');b.textContent='<'+name+'> ';b.style.fontWeight='normal';b.style.color='#bfe3ff';d.appendChild(b);d.appendChild(document.createTextNode(text));}
  log.appendChild(d);while(log.children.length>40)log.removeChild(log.firstChild);
  setTimeout(()=>d.classList.add('old'),9000);
}
function openChat(prefix){
  if(state!=='play')return;state='chat';stopActions();document.body.classList.add('chatting');
  $('chat-form').classList.remove('hidden');const inp=$('chat-input');inp.value=prefix||'';
  if(isLocked())document.exitPointerLock();setTimeout(()=>inp.focus(),0);
}
function closeChat(){if(state!=='chat')return;$('chat-form').classList.add('hidden');$('chat-suggest').classList.add('hidden');document.body.classList.remove('chatting');$('chat-input').blur();state='play';requestLock();}
$('chat-form').addEventListener('submit',e=>{e.preventDefault();const raw=$('chat-input').value;const t=raw.trim()[0]==='/'?String(raw).replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,600):cleanChat(raw);
  $('chat-suggest').classList.add('hidden');
  if(t){chatHist.unshift(t);if(chatHist.length>40)chatHist.pop();histI=-1;if(t[0]==='/')runCommand(t);else{addChat(myName(),t);if(typeof mpChat==='function')mpChat(t);}}closeChat();});
const chatHist=[];let histI=-1;
$('chat-input').addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();$('chat-suggest').classList.add('hidden');closeChat();}
  else if(e.key==='Tab'){e.preventDefault();const inp=$('chat-input');if(inp.value[0]==='/'){const r=completeCommand(inp.value);if(r){if(r.rep)inp.value=r.rep;showSuggest(r.list);}}}
  else if(e.key==='ArrowUp'&&chatHist.length){e.preventDefault();histI=Math.min(chatHist.length-1,histI+1);$('chat-input').value=chatHist[histI];}
  else if(e.key==='ArrowDown'){e.preventDefault();histI=Math.max(-1,histI-1);$('chat-input').value=histI<0?'':chatHist[histI];}
  e.stopPropagation();});
$('chat-input').addEventListener('input',()=>{const v=$('chat-input').value;if(v[0]!=='/'){$('chat-suggest').classList.add('hidden');return;}const r=completeCommand(v);if(r&&r.list.length&&!/\s$/.test(v)||r&&/\s$/.test(v))showSuggest(r.list);else{const c=CMDS[(tokenize(v.slice(1))[0]||'').toLowerCase()];if(c)showSuggest([c.usage]);else $('chat-suggest').classList.add('hidden');}});
function showSuggest(list){const el=$('chat-suggest');if(!list||!list.length){el.classList.add('hidden');return;}el.innerHTML=list.slice(0,30).map(x=>'<div>'+escapeHtml(x)+'</div>').join('');el.classList.remove('hidden');}
const cleanChat=s=>String(s||'').replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,120);
function setMode(m){applyMode(m);addChat('','ゲームモードを'+MODE_JP[m]+'にしました',true);}

// ---------------------------------------------------------------- pointer lock
let lookMode=isTouch?'touch':'lock',lockEverWorked=false,lockPending=0;
function isLocked(){return document.pointerLockElement===canvas;}
// ---- fullscreen (PC: clicking the game screen goes fullscreen) ----
let fsBlocked=false;
const isFull=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
function wantFullscreen(){return!isTouch&&settings.fs&&!fsBlocked&&!isFull();}
function enterFullscreen(){
  if(!wantFullscreen())return;
  const el=document.documentElement,f=el.requestFullscreen||el.webkitRequestFullscreen;
  if(!f){fsBlocked=true;return;}
  try{const r=f.call(el,{navigationUI:'hide'});if(r&&r.catch)r.catch(()=>{fsBlocked=true;});}catch(e){fsBlocked=true;}
}
const LOCK_KEYS=['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','KeyF','KeyT','KeyC','KeyR','KeyN','Space','ControlLeft','ControlRight','ShiftLeft','ShiftRight','Tab'];
function onFullscreenChange(){
  if(isFull()){
    try{if(navigator.keyboard&&navigator.keyboard.lock)navigator.keyboard.lock(LOCK_KEYS).catch(()=>{});}catch(e){}
    if(state==='play'&&lookMode==='lock'&&!isLocked()){try{lockCanvas();}catch(e){}}
  }else{try{if(navigator.keyboard&&navigator.keyboard.unlock)navigator.keyboard.unlock();}catch(e){}}
}
document.addEventListener('fullscreenchange',onFullscreenChange);document.addEventListener('webkitfullscreenchange',onFullscreenChange);
function requestLock(){
  if(lookMode!=='lock')return;
  if(navigator.userActivation&&!navigator.userActivation.isActive)return;
  lockPending=performance.now();
  try{lockCanvas();}catch(e){onLockError();}
}
// ---- the mouse. Locked with raw movement where the browser can (no acceleration from the system: the view follows the
// hand directly, with less delay, and without the stray jumps some browsers add to accelerated movement); if that
// isn't supported it locks the ordinary way. A failed raw attempt must not count as "locking doesn't work here".
const MLOOK={lockT:0,avg:0,rawNo:false,retrying:false,acc:[0,0],hist:[],typ:0,dropT:-1e9,fixed:0};
function lockCanvas(){
  const raw=settings.rawMouse!==false&&!MLOOK.rawNo;
  let r;
  if(raw){try{r=canvas.requestPointerLock({unadjustedMovement:true});}catch(e){MLOOK.rawNo=true;r=canvas.requestPointerLock();}}
  else r=canvas.requestPointerLock();
  if(r&&r.catch)r.catch(err=>{if(raw&&!isLocked()&&err&&(err.name==='NotSupportedError'||err.name==='NotSupported')){MLOOK.rawNo=true;MLOOK.retrying=true;
    try{const r2=canvas.requestPointerLock();if(r2&&r2.catch)r2.catch(()=>{});}catch(e){}}});
}
function onLockError(){
  lockPending=0;
  if(!lockEverWorked){lookMode='drag';message('マウスを固定できない環境のため、ドラッグで視点を動かします',5000);if(state==='paused')resumeGame();}
  else if(state==='play')pauseGame('もう一度「ゲームに戻る」を押してください');
}
document.addEventListener('pointerlockchange',()=>{if(isLocked()){lockEverWorked=true;lockPending=0;MLOOK.lockT=performance.now();MLOOK.avg=0;MLOOK.retrying=false;MLOOK.hist.length=0;MLOOK.typ=0;return;}if(state==='play')pauseGame();});
document.addEventListener('pointerlockerror',()=>{setTimeout(()=>{if(MLOOK.retrying){MLOOK.retrying=false;return;}if(!isLocked())onLockError();},80);});

// ---------------------------------------------------------------- game flow
function stopActions(){breakHeld=placeHeld=false;mining.active=false;for(const k in keys)keys[k]=false;resetMove();touchIn.mx=touchIn.my=0;touchIn.jump=touchIn.down=false;touchAim=null;}
function enterPlay(){
  state='play';showScreen(null);$('hud').classList.remove('hidden');
  if(isTouch)$('touch').classList.remove('hidden');
  renderHotbar();renderStats();setTimeout(()=>{$('hint').style.opacity='0';},9000);
}
function pauseGame(note){
  if(state!=='play')return;state='paused';stopActions();showScreen('pause');$('pause-note').textContent=note||'';
  $('touch').classList.add('hidden');updatePauseMP();saveGame();
}
function resumeGame(){showScreen(null);state='play';if(isTouch)$('touch').classList.remove('hidden');requestLock();enterFullscreen();}
function showDeath(msg){state='dead';stopActions();$('death-msg').textContent=msg;showScreen('death');$('touch').classList.add('hidden');if(isLocked())document.exitPointerLock();}
let nwMode='survival',nwPeaceful=false;
function syncNewWorldUI(){
  $('nw-surv').classList.toggle('on',nwMode==='survival');$('nw-crea').classList.toggle('on',nwMode==='creative');
  $('nw-mob-on').classList.toggle('on',!nwPeaceful);$('nw-mob-off').classList.toggle('on',nwPeaceful);
  $('nw-note').textContent=nwMode==='survival'?'体力と空腹があり、素材を集めて道具を作ります。':'すべてのブロックが使い放題。ダメージを受けず、空を飛べます。';
}
const DEFAULT_CREATIVE=[B.GRASS,B.DIRT,B.STONE,B.COBBLE,B.PLANKS,B.LOG,B.GLASS,B.BRICK,B.TORCH];
function resetPlayer(){
  const p=player;Object.assign(p,{vel:[0,0,0],flying:false,hp:20,food:20,sat:5,exh:0,air:15,fall:0,invuln:0,dead:false,sneak:false,fx:{},absorb:0,riding:null});if(typeof renderEffects==='function')renderEffects();
  inv.fill(null);ARMOR.fill(null);sel=0;craft2.fill(null);craft3.fill(null);cursor=null;
  if(mode==='creative')DEFAULT_CREATIVE.forEach((id,i)=>inv[i]={id,n:1,d:0});
}
function startNewWorld(){
  initAudio();
  const seed=seedFromString($('seed').value);
  if(typeof createWorldEntry==='function')createWorldEntry($('nw-name').value,seed,nwMode);
  if(!world||world.seed!==seed||world.edits.size||world.tiles.size||curDim!==0)newWorld(seed);
  world.edits.clear();world.tiles.clear();
  mode=nwMode;settings.peaceful=nwPeaceful;saveSettings();resetWorldExtras();
  resetPlayer();player.pos=spawnPoint.slice();player.yaw=titleCam.yaw;player.pitch=0;dayTime=0.03;
  mobs.length=0;items.length=0;lastSave=performance.now()-12000;
  beginLoading();enterFullscreen();
}
function loadSaveInto(s){
  newWorld(s.seed|0);
  for(const[k,arr]of s.edits||[]){const m=new Map();for(let i=0;i+1<arr.length;i+=2)m.set(arr[i],arr[i+1]);world.edits.set(k,m);}
  for(const[k,t]of s.tiles||[]){const o=tileLoad(t);if(o)world.tiles.set(k,o);}
  if(Array.isArray(s.flow)){world.flow=new Map(s.flow);for(const[k]of s.flow)flowQ(world).add(k);}
  mode=s.mode==='survival'?'survival':'creative';
  if(Array.isArray(s.dims))for(const d of[1,2])if(s.dims[d]){const w=dimWorld(d);loadDimData(w,s.dims[d]);}
  if(s.rules&&typeof s.rules==='object')for(const k in GAMERULE_DEFAULTS)if(typeof s.rules[k]===typeof GAMERULE_DEFAULTS[k])gameRules[k]=s.rules[k];
  if(s.diff>=0&&s.diff<=3)difficulty=s.diff|0;if(s.weather&&['clear','rain','thunder'].includes(s.weather.kind)){weather.kind=s.weather.kind;weather.t=+s.weather.t||600;weather.rain=s.weather.kind==='clear'?0:1;weather.thunder=s.weather.kind==='thunder'?1:0;}
  if(Array.isArray(s.score))for(const o of s.score)if(o&&o.name)scoreboard.obj.set(String(o.name),{name:String(o.name),dn:String(o.dn||o.name),s:new Map(Array.isArray(o.s)?o.s.filter(e=>Array.isArray(e)).map(e=>[String(e[0]),e[1]|0]):[])});
  scoreboard.side=typeof s.side==='string'?s.side:null;renderSidebar();updateCoordHud();
  resetPlayer();
  if(Array.isArray(s.inv))s.inv.forEach((v,i)=>{if(i<36&&v&&validItem(v[0])){inv[i]={id:v[0],n:Math.max(1,v[1]|0),d:v[2]|0};if(v[3]===1&&v[0]===I.CROSSBOW)inv[i].ld=1;}});
  else if(Array.isArray(s.hotbar))s.hotbar.forEach((id,i)=>{if(validItem(id))inv[i]={id,n:1,d:0};});
  if(Array.isArray(s.armor))s.armor.forEach((v,i)=>{if(i<5&&v&&validItem(v[0]))ARMOR[i]={id:v[0],n:Math.max(1,v[1]|0),d:v[2]|0};});
  const p=player;p.pos=Array.isArray(s.pos)?s.pos.slice(0,3).map(Number):spawnPoint.slice();p.yaw=+s.yaw||0;p.pitch=+s.pitch||0;p.flying=!!s.flying&&mode==='creative';
  p.hp=s.hp>0?Math.min(20,s.hp):20;p.food=isFinite(s.food)?clamp(s.food,0,20):20;p.sat=+s.sat||0;
  if(Array.isArray(s.spawn))spawnPoint=s.spawn.slice(0,3).map(Number);
  sel=clamp(s.sel|0,0,8);dayTime=typeof s.time==='number'?s.time:0.1;
  if(s.gm&&MODE_JP[s.gm])applyMode(s.gm);
  if(s.fx&&typeof s.fx==='object')for(const k in s.fx){const f=s.fx[k];if(EFFECTS[k]&&f&&f.t>0)addEffect(player,k,f.lvl|0,+f.t);}
  if(Array.isArray(s.mobs))world.keepMobs=s.mobs.slice(0,200);
  const d=s.dim|0;if(d===1||d===2){worlds[0]=world;world=dimWorld(d);curDim=d;}
  for(const o of world.keepMobs||[])mobLoad(o);world.keepMobs=null;
}
function startContinue(){const w=worldsList()[0];if(w)playWorld(w.id);else openNewWorld();}
let loadingTargets=[];
function beginLoading(text){
  state='loading';showScreen('loading');$('lbar').style.width='0%';$('ltext').textContent=text||'ワールドを生成中…';
  const pcx=Math.floor(player.pos[0]/16),pcz=Math.floor(player.pos[2]/16);
  loadingTargets=OFFSETS.filter(o=>o[2]<=2.5).map(o=>[pcx+o[0],pcz+o[1]]);
  requestLock();
}
function serializeSave(){
  const W0=worlds[0]||world,base=dimData(W0);
  return{v:2,seed:world.seed,mode,pos:player.pos.map(v=>Math.round(v*100)/100),yaw:player.yaw,pitch:player.pitch,flying:player.flying,time:dayTime,
    inv:inv.map(s=>s?(s.ld?[s.id,s.n,s.d||0,1]:[s.id,s.n,s.d||0]):null),armor:ARMOR.map(s=>s?[s.id,s.n,s.d||0]:null),sel,hp:player.hp,food:player.food,sat:player.sat,spawn:spawnPoint,edits:base.edits,tiles:base.tiles,flow:W0.flow&&W0.flow.size?[...W0.flow]:undefined,
    mobs:base.mobs,dim:curDim,dims:[null,worlds[1]?dimData(worlds[1]):null,worlds[2]?dimData(worlds[2]):null],rules:gameRules,diff:difficulty,gm:curModeName(),
    fx:player.fx||{},weather:{kind:weather.kind,t:Math.round(weather.t)},score:[...scoreboard.obj.values()].map(o=>({name:o.name,dn:o.dn,s:[...o.s.entries()]})),side:scoreboard.side||null};
}
function saveGame(){
  if(!world||state==='title'||state==='loading')return;
  if(typeof MP!=='undefined'&&MP.active&&!MP.isHost){touchFriendWorld();return;}
  const s=store();if(!s)return;
  if(player.dead)return;saveCurrentWorld();
}
function quitToTitle(){
  if(isLocked())document.exitPointerLock();
  try{if(state!=='dead'){render();captureThumb();}}catch(e){}
  saveGame();if(typeof mpLeave==='function')mpLeave(true);
  state='title';showScreen('title');$('hud').classList.add('hidden');$('touch').classList.add('hidden');
  if(player.riding)dismount();
  const wasDim=curDim;if(curDim!==0)swapWorld(0);
  primed.length=0;particles.length=0;items.length=0;mobs.length=0;camMode=0;mprojs.length=0;
  const cp=wasDim?spawnPoint:player.pos;titleCam={x:cp[0],y:Math.max(cp[1]+18,SEA+30),z:cp[2],yaw:player.yaw};
  updateTitleButtons();
}
function updateTitleButtons(){}
function openNewWorld(){$('nw-name').value=nextWorldName();syncNewWorldUI();showScreen('newworld');}

// ---------------------------------------------------------------- keyboard & mouse
let breakHeld=false,placeHeld=false,repeatT=0,lastSpace=0,lastW=0;
function doAction(btn){
  if(player.dead)return;
  if(btn===0){
    if(target&&target.ent){attack(target.ent);breakHeld=true;return;}
    if(!target){startSwing();sfx.swing();}
    if(mode==='creative'){creativeBreak();repeatT=0.28;}
    breakHeld=true;
  }else if(btn===2){useAction();placeHeld=true;repeatT=0.24;}
  else if(btn===1)pickBlock();
}
function toggleFly(){if(mode!=='creative')return;player.flying=!player.flying;sfx.fly(player.flying);player.vel[1]=0;toast(player.flying?'飛行モード オン':'飛行モード オフ');}
function cycleCam(){camMode=(camMode+1)%3;sfx.cam();toast(['一人称視点','三人称（後ろ）','三人称（前）'][camMode]);}
window.addEventListener('keydown',e=>{
  if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'))return;
  if(state==='cmdblock'&&e.code==='Escape'){closeCmdBlock(false);return;}
  const c=e.code||(e.key===' '?'Space':''),act=actionOf(c);
  if(state==='play'&&(act||c==='Tab'||(/^F\d+$/.test(c)&&c!=='F11'&&c!=='F12')))e.preventDefault();
  if(state==='inventory'&&(act==='inventory'||c==='Escape')){closeCreative();return;}
  if(state==='container'&&(act==='inventory'||c==='Escape')){closeContainer();return;}
  if(state==='paused'&&c==='Escape'&&lookMode!=='lock'){resumeGame();return;}
  if(state==='play'&&(e.ctrlKey||e.metaKey)&&/^(Key[A-Z]|Digit\d|Space)$/.test(c))e.preventDefault();
  if(state!=='play')return;
  if(e.repeat&&act!=='jump'){keys[c]=true;return;}
  keys[c]=true;const now=performance.now();if(!e.repeat){keyT[c]=now;tapped[c]=FR.n;if(act==='jump')JB.t=now;}
  if(!act&&c.startsWith('Digit')){const n=Number(c.slice(5));if(n>=1&&n<=9)selectSlot(n-1);}
  else if(act==='inventory')openContainer('inv');
  else if(act==='fly')toggleFly();
  else if(act==='drop')dropHeld(e.ctrlKey);
  else if(act==='chat'){keys[c]=false;openChat('');}
  else if(act==='command'){keys[c]=false;openChat('/');}
  else if(act==='debug')$('debug').classList.toggle('hidden');
  else if(act==='camera'){if(!(c==='KeyV'&&typeof vcOn==='function'&&vcOn()))cycleCam();}   // in voice chat V is for talking (F5 still switches the view)
  else if(act==='hud')$('hud').classList.toggle('hidden');
  else if(act==='pick')pickBlock();
  else if(c==='Escape'&&lookMode!=='lock')pauseGame();
  if(act==='jump'&&!e.repeat&&mode==='creative'&&!(world&&world.parkour)){if(now-lastSpace<280){toggleFly();lastSpace=0;}else lastSpace=now;}
  if(act==='forward'&&!e.repeat){if(now-lastW<280)player.sprint=true;lastW=now;}
});
// ---- key binding editor ----
function keyLabel(code){
  if(!code)return'—';
  const m={Space:'Space',ShiftLeft:'左Shift',ShiftRight:'右Shift',ControlLeft:'左Ctrl',ControlRight:'右Ctrl',AltLeft:'左Alt',AltRight:'右Alt',MetaLeft:'左Win/Cmd',MetaRight:'右Win/Cmd',
    ArrowUp:'上キー',ArrowDown:'下キー',ArrowLeft:'左キー',ArrowRight:'右キー',Enter:'Enter',Tab:'Tab',Backquote:'`',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Backslash:'\\',
    Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',CapsLock:'CapsLock',IntlRo:'ろ',IntlYen:'¥',Convert:'変換',NonConvert:'無変換',KanaMode:'かな',Lang1:'かな',Lang2:'英数',
    Insert:'Ins',Home:'Home',End:'End',PageUp:'PgUp',PageDown:'PgDn',ContextMenu:'メニュー'};
  if(m[code])return m[code];if(code.startsWith('Key'))return code.slice(3);if(code.startsWith('Digit'))return code.slice(5);if(code.startsWith('Numpad'))return'テンキー'+code.slice(6);
  return code;
}
const kLab=a=>{const k=settings.keys[a];return keyLabel(k[0]||k[1]);};
let kbCapture=null;
function renderKeybinds(){
  const box=$('kb-list');box.innerHTML='';
  for(const[a,label]of KEY_ACTIONS){
    const l=document.createElement('div');l.textContent=label;box.appendChild(l);
    for(let i=0;i<2;i++){const b=document.createElement('button');const w=kbCapture&&kbCapture.a===a&&kbCapture.i===i;
      b.textContent=w?'キーを押す…':keyLabel(settings.keys[a][i]);b.className='small'+(w?' wait':'');
      b.onclick=ev=>{ev.stopPropagation();kbCapture={a,i};$('kb-note').textContent='';renderKeybinds();};box.appendChild(b);}
  }
}
window.addEventListener('keydown',e=>{
  if(!kbCapture)return;e.preventDefault();e.stopImmediatePropagation();
  const{a,i}=kbCapture;kbCapture=null;const c=e.code;
  if(c==='Escape'){renderKeybinds();return;}
  if(c==='Backspace'||c==='Delete'){settings.keys[a][i]='';}
  else{
    const moved=[];
    for(const b in settings.keys){const k=settings.keys[b];for(let j=0;j<2;j++)if(k[j]===c&&!(b===a&&j===i)){k[j]='';moved.push(KEY_ACTIONS.find(x=>x[0]===b)[1]);}}
    settings.keys[a][i]=c;
    $('kb-note').textContent=moved.length?`「${keyLabel(c)}」は「${moved.join('・')}」から外しました`:'';
  }
  saveSettings();renderKeybinds();renderHelpKeys();
},true);
function renderHelpKeys(){
  const K=a=>{const k=settings.keys[a];return[k[0],k[1]].filter(Boolean).map(c=>`<kbd>${keyLabel(c)}</kbd>`).join(' / ')||'<kbd>—</kbd>';};
  const rows=[['<kbd>画面をクリック</kbd>','全画面にしてマウスを固定（Esc で解除）'],
    [`${K('forward')} ${K('left')} ${K('back')} ${K('right')}`,'移動'],[`${K('forward')}＋${K('sprint')}`,'ダッシュ（飛行中は速く飛ぶ）'],
    ['<kbd>左クリック</kbd>','壊す（長押し）・攻撃'],['<kbd>右クリック</kbd>','置く・食べる・作業台やかまどを開く'],['<kbd>中クリック</kbd> / '+K('pick'),'見ているブロックを手に取る'],
    [K('jump'),'ジャンプ・泳ぐ（クリエイティブは 2 回押しで飛行）'],[K('sneak'),'しゃがむ（端から落ちない）・飛行中は下降'],[K('inventory'),'持ち物・クラフト'],
    ['<kbd>1</kbd>〜<kbd>9</kbd> / <kbd>ホイール</kbd>','ホットバーの選択'],[K('drop'),'持っているアイテムを捨てる'],[K('chat')+' / '+K('command'),'チャット・コマンド'],
    [K('camera'),'視点の切り替え（一人称・後ろ・前）'],[K('fly'),'飛行の切り替え（クリエイティブ）'],[K('debug'),'座標などの表示'],[K('hud'),'画面表示を隠す']];
  $('help-keys').innerHTML=rows.map(r=>`<span>${r[0]}</span><span>${r[1]}</span>`).join('');
  $('hint').textContent=`画面クリックで全画面 ／ ${kLab('forward')}＋${kLab('sprint')} でダッシュ ／ ${kLab('sneak')} でしゃがむ ／ ${kLab('inventory')} で持ち物 ／ Esc でメニュー`;
  $('ct-close').title=`閉じる（${kLab('inventory')}）`;$('cr-close').textContent=`閉じる（${kLab('inventory')}）`;
}
$('btn-keys').onclick=()=>{kbCapture=null;$('kb-note').textContent='';renderKeybinds();showScreen('keybinds');};
$('kb-done').onclick=()=>{kbCapture=null;showScreen('settings');};
$('kb-reset').onclick=()=>{for(const a in DEFAULT_KEYS)settings.keys[a]=DEFAULT_KEYS[a].slice();saveSettings();renderKeybinds();renderHelpKeys();$('kb-note').textContent='初期設定に戻しました';};
renderHelpKeys();
window.addEventListener('keyup',e=>{keys[e.code||(e.key===' '?'Space':'')]=false;});
window.addEventListener('blur',()=>stopActions());
let dragging=null;
canvas.addEventListener('mousedown',e=>{
  if(state!=='play'||lookMode==='touch')return;
  if(lookMode==='lock'){
    if(!isLocked()){requestLock();enterFullscreen();return;}
    if(wantFullscreen()){enterFullscreen();return;}
    doAction(e.button);
  }else{if(wantFullscreen()){enterFullscreen();return;}dragging={x:e.clientX,y:e.clientY,btn:e.button,moved:0,t:performance.now()};MLOOK.acc[0]=MLOOK.acc[1]=0;}
});
window.addEventListener('mouseup',e=>{
  if(e.button===0)breakHeld=false;if(e.button===2)placeHeld=false;
  if(dragging&&state==='play'){if(dragging.moved<6&&performance.now()-dragging.t<250)doAction(e.button);if(e.button===0)setTimeout(()=>{breakHeld=false;},mode==='survival'?0:0);breakHeld=placeHeld=false;}dragging=null;
});
// ---- the view snapping back. While the mouse is locked, the browser keeps the hidden pointer from reaching the edge of
// the screen by quietly moving it back to the middle now and then. Some browsers (on some systems, in some frames)
// report that move as if the hand had moved: one movement that undoes everything moved since the last time — about a
// second of turning — so the view jumps back to where it was a second ago, and turning sideways (which reaches the edge
// first) hardly gets anywhere. Such a movement is recognised and dropped: it is big, many times the usual step, points
// back against the recent movement, and lands almost exactly where the view was some time (0.15–3 s) before. A real
// hand never does that within a single step: a fast flick back builds up over several steps, and even if its first
// step is taken for a jump, the next ones (within 0.12 s) always get through.
function mlookAccept(dx,dy,now){
  const m=Math.hypot(dx,dy),H=MLOOK.hist;
  if(m>=100&&m>10*MLOOK.typ+20&&now-MLOOK.dropT>120){let sx=0,sy=0;
    for(let i=H.length-1;i>=0;i--){const h=H[i];sx+=h[1];sy+=h[2];const span=now-h[0];if(span>3000)break;
      if(span>=150&&dx*sx+dy*sy<0&&Math.hypot(dx+sx,dy+sy)<=0.35*m+2*MLOOK.typ+4){MLOOK.dropT=now;MLOOK.fixed++;H.length=0;return false;}}}
  MLOOK.typ+=(m-MLOOK.typ)*0.1;H.push([now,dx,dy]);
  while(H.length&&(H.length>400||now-H[0][0]>3000))H.shift();
  return true;}
function mlookMove(e){
  if(state!=='play'||lookMode!=='lock'||!isLocked())return;const s=settings.sens*0.00042,now=performance.now();
  // the first moves after locking can carry the jump from where the pointer was
  if(now-MLOOK.lockT<60)return;
  // the separate steps that went into this one (a fast mouse reports many per frame); used when they add up to it
  let list=null;if(e.getCoalescedEvents){try{const L=e.getCoalescedEvents();if(L&&L.length>1){let sx=0,sy=0;for(const c of L){sx+=c.movementX||0;sy+=c.movementY||0;}
    if(Math.abs(sx-(e.movementX||0))<=1&&Math.abs(sy-(e.movementY||0))<=1)list=L;}}catch(err){}}
  let ax=0,ay=0;
  for(const c of list||[e]){const dx=c.movementX||0,dy=c.movementY||0,ts=list&&c.timeStamp,t=ts&&ts<=now+50&&ts>now-2000?ts:now,m=Math.abs(dx)+Math.abs(dy);
    // one absurd jump among normal moves is a glitch too (a real fast flick gets through from its second step on)
    if(m>MLOOK.avg*6+500){MLOOK.avg+=(m-MLOOK.avg)*0.5;continue;}
    MLOOK.avg+=(m-MLOOK.avg)*0.25;
    if(!mlookAccept(dx,dy,t))continue;
    ax+=dx;ay+=dy;}
  if(ax||ay)look(ax*s,ay*s);}
if(window.PointerEvent)window.addEventListener('pointermove',e=>{if(e.pointerType&&e.pointerType!=='mouse')return;mlookMove(e);},{passive:true});
window.addEventListener('mousemove',e=>{
  if(state!=='play')return;const s=settings.sens*0.00042;
  if(lookMode==='lock'&&isLocked()){if(!window.PointerEvent)mlookMove(e);}
  else if(lookMode==='drag'&&dragging){const dx=e.clientX-dragging.x,dy=e.clientY-dragging.y;dragging.moved+=Math.abs(dx)+Math.abs(dy);dragging.x=e.clientX;dragging.y=e.clientY;
    // the little movement before a drag counts as a drag is kept, and the view catches up with it at once
    if(dragging.moved>6){look((dx+MLOOK.acc[0])*s*2.2,(dy+MLOOK.acc[1])*s*2.2);MLOOK.acc[0]=MLOOK.acc[1]=0;}
    else{MLOOK.acc[0]+=dx;MLOOK.acc[1]+=dy;if(performance.now()-dragging.t>250&&dragging.btn===0&&!breakHeld)doAction(0);}}
},{passive:true});
// drag-look mode: a still press held for a moment acts like holding the button (break / eat)
function dragHoldTick(){if(!dragging||dragging.moved>6||performance.now()-dragging.t<250)return;
  if(dragging.btn===0&&!breakHeld)doAction(0);else if(dragging.btn===2&&!placeHeld)doAction(2);}
function look(dx,dy){player.yaw+=dx;player.pitch=clamp(player.pitch-dy,-1.55,1.55);}
canvas.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('contextmenu',e=>{if(state==='container')e.preventDefault();});
window.addEventListener('wheel',e=>{if(state!=='play')return;selectSlot(sel+(e.deltaY>0?1:-1));},{passive:true});

// ---------------------------------------------------------------- touch controls
let touchAim=null;const looks=new Map();
function touchUseHeld(){for(const L of looks.values())if(L.eat)return true;return false;}
// movement control: 'dpad' (buttons) or 'stick' (analog); both write touchIn.mx/my
let resetMove=()=>{};
function applyMoveCtl(){
  const st=settings.moveCtl==='stick';$('dpad').classList.toggle('hidden',st);$('stick').classList.toggle('hidden',!st);resetMove();
}
function syncSneakButtons(){const c=document.querySelector('#dpad .dp[data-d=c]');if(c)c.classList.toggle('on',touchIn.sneak);$('t-sneak').classList.toggle('on',touchIn.sneak);}
function screenRay(x,y,o,d){
  M4.invert(tmpM,vp);const nx=x/cssW*2-1,ny=1-y/cssH*2;
  const un=(z)=>{const m=tmpM,X=m[0]*nx+m[4]*ny+m[8]*z+m[12],Y=m[1]*nx+m[5]*ny+m[9]*z+m[13],Z=m[2]*nx+m[6]*ny+m[10]*z+m[14],W=m[3]*nx+m[7]*ny+m[11]*z+m[15];return[X/W,Y/W,Z/W];};
  const a=un(-1),b=un(1);o[0]=eye[0];o[1]=eye[1];o[2]=eye[2];const l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);d[0]=(b[0]-a[0])/l;d[1]=(b[1]-a[1])/l;d[2]=(b[2]-a[2])/l;
}
// pixel-style button icons (drawn here, no image files): jump = arrow up off a ground line, fly = arrow up / down
function pxIcon(rows,flip){
  const h=rows.length,w=rows[0].length;let a='',b='';
  rows.forEach((r,y)=>{for(let x=0;x<w;x++)if(r[x]==='#'){const yy=flip?h-1-y:y;a+=`<rect x="${x+0.6}" y="${yy+0.7}" width="1" height="1"/>`;b+=`<rect x="${x}" y="${yy}" width="1" height="1"/>`;}});
  return `<svg class="pxicon" viewBox="-0.5 -0.5 ${w+1.2} ${h+1.2}"><g fill="rgba(0,0,0,.55)">${a}</g><g fill="#ffffff">${b}</g></svg>`;
}
const ICON_ARROW=['.....#.....','....###....','...#####...','..#######..','.#########.','....###....','....###....','....###....'];
function setupTouchIcons(){
  $('t-jump').innerHTML=pxIcon([...ICON_ARROW,'...........','.#########.']);
  $('t-fly-up').innerHTML=pxIcon(ICON_ARROW);$('t-fly-down').innerHTML=pxIcon(ICON_ARROW,true);
}
function setupTouch(){
  setupTouchIcons();
  document.body.classList.add('touch');$('t-more').classList.remove('hidden');
  const dpad=$('dpad'),cells=[...dpad.querySelectorAll('.dp[data-d]')];let dpadId=null,lastF=0;
  const cellAt=(x,y)=>{for(const c of cells){if(c.dataset.d==='c')continue;if((c.dataset.d==='fl'||c.dataset.d==='fr')&&!dpad.classList.contains('fwd'))continue;
    const r=c.getBoundingClientRect();if(x>=r.left-2&&x<=r.right+2&&y>=r.top-2&&y<=r.bottom+2)return c;}return null;};
  const setDir=c=>{cells.forEach(e=>{if(e.dataset.d!=='c')e.classList.toggle('press',e===c);});const d=c?c.dataset.d:null;
    let mx=(d==='l'||d==='fl')?-1:(d==='r'||d==='fr')?1:0,my=(d==='f'||d==='fl'||d==='fr')?-1:d==='b'?1:0;if(mx&&my){mx*=0.7071;my*=0.7071;}
    touchIn.mx=mx;touchIn.my=my;dpad.classList.toggle('fwd',d==='f'||d==='fl'||d==='fr');};
  dpad.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();if(state!=='play')return;
    for(const t of e.changedTouches){const el=document.elementFromPoint(t.clientX,t.clientY);
      if(el&&el.dataset&&el.dataset.d==='c'){touchIn.sneak=!touchIn.sneak;syncSneakButtons();continue;}
      if(dpadId===null){dpadId=t.identifier;const c=cellAt(t.clientX,t.clientY);
        if(c&&c.dataset.d==='f'){const now=performance.now();if(now-lastF<300)player.sprint=true;lastF=now;}setDir(c);}}},{passive:false});
  const dpMove=e=>{for(const t of e.changedTouches)if(t.identifier===dpadId){const c=cellAt(t.clientX,t.clientY);if(c)setDir(c);}};
  const dpEnd=e=>{for(const t of e.changedTouches)if(t.identifier===dpadId){dpadId=null;setDir(null);}};
  document.addEventListener('touchmove',dpMove,{passive:true});document.addEventListener('touchend',dpEnd);document.addEventListener('touchcancel',dpEnd);
  // analog stick: speed follows how far it is pushed; pushing forward past the rim sprints
  const stick=$('stick'),knob=$('stick-knob');let stickId=null;
  const stickSet=t=>{const r=stick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,R=r.width*0.4;
    const dx=t.clientX-cx,dy=t.clientY-cy,d=Math.hypot(dx,dy),k=d>R?R/d:1;
    knob.style.transform='translate('+(dx*k).toFixed(1)+'px,'+(dy*k).toFixed(1)+'px)';
    const dead=0.15;let m=Math.min(1,d/R);m=m<dead?0:(m-dead)/(1-dead);
    touchIn.mx=d?dx/d*m:0;touchIn.my=d?dy/d*m:0;
    const run=d>R*1.2&&-dy>Math.abs(dx)*1.4;if(run&&!touchIn.stickRun)sfx.tick();touchIn.stickRun=run;stick.classList.toggle('run',run);};
  resetMove=()=>{stickId=null;dpadId=null;knob.style.transform='';stick.classList.remove('active','run');touchIn.stickRun=false;touchIn.mx=touchIn.my=0;cells.forEach(e=>{if(e.dataset.d!=='c')e.classList.remove('press');});dpad.classList.remove('fwd');};
  stick.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();if(state!=='play')return;
    for(const t of e.changedTouches)if(stickId===null){stickId=t.identifier;stick.classList.add('active');stickSet(t);}},{passive:false});
  document.addEventListener('touchmove',e=>{for(const t of e.changedTouches)if(t.identifier===stickId)stickSet(t);},{passive:true});
  const stEnd=e=>{for(const t of e.changedTouches)if(t.identifier===stickId)resetMove();};
  document.addEventListener('touchend',stEnd);document.addEventListener('touchcancel',stEnd);
  $('t-sneak').addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();if(state!=='play')return;touchIn.sneak=!touchIn.sneak;syncSneakButtons();sfx.tick();},{passive:false});
  applyMoveCtl();
  const hold=(id,down,up)=>{const el=$(id);el.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();el.classList.add('press');if(state==='play'||id==='t-pause')down();},{passive:false});
    const u=e=>{e.preventDefault();el.classList.remove('press');if(up)up();};el.addEventListener('touchend',u,{passive:false});el.addEventListener('touchcancel',u,{passive:false});};
  let lastJump=0;
  hold('t-jump',()=>{const now=performance.now();JB.t=now;if(now-lastJump<300&&mode==='creative'&&!(world&&world.parkour)){toggleFly();lastJump=0;}else lastJump=now;touchIn.jump=true;},()=>{touchIn.jump=false;});
  hold('t-fly-up',()=>{touchIn.jump=true;},()=>{touchIn.jump=false;});
  hold('t-fly-down',()=>{touchIn.down=true;},()=>{touchIn.down=false;});
  $('t-sprint').addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();if(state!=='play')return;touchIn.sprint=!touchIn.sprint;$('t-sprint').classList.toggle('on',touchIn.sprint);if(!touchIn.sprint)player.sprint=false;sfx.tick();},{passive:false});
  hold('t-chat',()=>openChat(''));
  hold('t-cam',()=>cycleCam());
  hold('t-pause',()=>{if(state==='play')pauseGame();});
  $('t-more').addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();if(state==='play')openContainer('inv');},{passive:false});
  $('hotbar').addEventListener('touchstart',e=>{e.stopPropagation();},{passive:true});
  // look / tap / hold on the open screen
  canvas.addEventListener('touchstart',e=>{
    if(state!=='play')return;e.preventDefault();
    for(const t of e.changedTouches){if(looks.size>=2)break;looks.set(t.identifier,{x:t.clientX,y:t.clientY,sx:t.clientX,sy:t.clientY,t0:e.timeStamp||performance.now(),th:performance.now(),f0:frameCount,moved:false,hold:false});touchAim=[t.clientX,t.clientY];}
  },{passive:false});
  canvas.addEventListener('touchmove',e=>{
    if(state!=='play')return;e.preventDefault();const s=settings.sens*0.0011;
    for(const t of e.changedTouches){const L=looks.get(t.identifier);if(!L)continue;
      if(!L.moved&&Math.hypot(t.clientX-L.sx,t.clientY-L.sy)>10)L.moved=true;
      if(L.moved)look((t.clientX-L.x)*s,(t.clientY-L.y)*s);L.x=t.clientX;L.y=t.clientY;if(L.hold)touchAim=[t.clientX,t.clientY];}
  },{passive:false});
  const tend=e=>{for(const t of e.changedTouches){const L=looks.get(t.identifier);if(!L)continue;looks.delete(t.identifier);
    if(state==='play'&&!L.moved&&!L.hold&&(e.timeStamp||performance.now())-L.t0<300){touchAim=[L.sx,L.sy];updateTarget();
      if(target&&target.ent){if(wantsInteract(target.ent))useAction();else attack(target.ent);}
      else if(!target){const h=heldId();if(isTapUse(h))useAction();else if(!isFood(h)&&!isChargeItem(h)){startSwing();sfx.swing();}}
      else useAction();}
    if(L.hold){breakHeld=false;mining.active=false;}
    if(L.eat)stopEating();
    if(!looks.size)touchAim=null;}};
  canvas.addEventListener('touchend',tend);canvas.addEventListener('touchcancel',tend);
}
function touchTick(){
  if(!isTouch)return;
  const fly=player.flying;$('t-jump').classList.toggle('hidden',fly);$('t-sneak').classList.toggle('hidden',settings.moveCtl!=='stick'||fly);$('t-fly-up').classList.toggle('hidden',!fly);$('t-fly-down').classList.toggle('hidden',!fly);
  const now=performance.now();
  for(const L of looks.values()){if(!L.moved&&!L.hold&&now-L.th>300&&frameCount-L.f0>=2){L.hold=true;touchAim=[L.x,L.y];updateTarget();
    {const hid=heldId();if(isThrowItem(hid)&&!player.dead&&!specMode){throwItem(hid);continue;}   // the shadow pearl, snowballs, eggs, splash potions: thrown where the finger is
      if(isHoldUse(hid)&&(isChargeItem(hid)||!(target&&target.ent))){L.eat=true;startHoldUse();continue;}}
    if(target&&target.ent){if(!wantsInteract(target.ent))attack(target.ent);}else{if(!target)startSwing();if(mode==='creative'){creativeBreak();repeatT=0.3;}}breakHeld=true;}}
}
const rayO=[0,0,0],rayD=[0,0,0];
function updateTarget(){
  if(lookMode==='touch'){if(!touchAim){target=null;return;}screenRay(touchAim[0],touchAim[1],rayO,rayD);target=pickTarget(rayO,rayD);return;}
  eyePos(pEye);dirVectors(player.yaw,player.pitch,pFw,tmpA,tmpB);target=pickTarget(pEye,pFw);
}

// ---------------------------------------------------------------- リアルMod (title: small "mod" button → code word → mod screen)
const MOD_WORD='arman';let modFrom='title';
function syncModUI(){
  const M=settings.mod,on=realOn();
  $('mod-badge').classList.toggle('hidden',!on);
  $('btn-pause-mod').classList.toggle('hidden',!M.unlocked);
  const seg=(a,b,v)=>{$(a).classList.toggle('on',!!v);$(b).classList.toggle('on',!v);};
  seg('m-on','m-off',M.on);seg('m-shadow-on','m-shadow-off',M.shadow);seg('m-wave-on','m-wave-off',M.wave);seg('m-water-on','m-water-off',M.water);
  seg('m-bump-on','m-bump-off',M.bump);seg('m-ocean-on','m-ocean-off',M.ocean!==false);for(let i=0;i<3;i++)$('m-oh'+i).classList.toggle('on',(M.oh===undefined?1:M.oh|0)===i);seg('m-bloom-on','m-bloom-off',M.bloom);seg('m-rays-on','m-rays-off',M.rays);
  for(let i=0;i<MOD_Q.length;i++)$('m-q'+i).classList.toggle('on',(M.q|0)===i);
  for(let i=0;i<SHADER_PACKS.length;i++)$('m-pk'+i).classList.toggle('on',(M.pack|0)===i);
  $('pack-desc').textContent=SHADER_PACKS[clamp(M.pack|0,0,SHADER_PACKS.length-1)].desc+(xmodOn('shaderpack')?'':'（追加Modの「シェーダーパック」がオフです）');
  let info='';
  if(REAL.failed)info='この端末ではリアルModのシェーダーを動かせなかったため、ふつうの表示に戻しています。';
  else if(REAL.ready&&!REAL.hdr)info='この端末は HDR に対応していないため、明るさの幅をしぼって表示しています。';
  else if(on)info=(M.q|0)>=3?'「最高」「最大」はとてもきれいですが重い設定です（新しいスマホやパソコン向け）。重いときは自動で少し解像度を下げます。カクカクする場合は「きれい」以下にしてください。':'重く感じたら「画質」を「軽い」にするか、影を切ってください。';
  $('mod-info').textContent=info;if(typeof syncXmod==='function')syncXmod();
  $('mod-done').textContent=modFrom==='pause'?'戻る':'タイトルへ';
}
function openModScreen(from){modFrom=from||'title';syncModUI();showScreen('modscreen');}
function openModLock(){
  if(settings.mod.unlocked){openModScreen('title');return;}
  $('mod-pass').value='';$('mod-err').textContent='';showScreen('modlock');setTimeout(()=>{try{$('mod-pass').focus();}catch(e){}},60);
}
function tryModWord(){
  const v=$('mod-pass').value.trim().toLowerCase();
  if(v===MOD_WORD){
    settings.mod.unlocked=true;settings.mod.on=true;if(isTouch&&settings.mod.q===1&&!settings.mod.touchSet){settings.mod.q=0;settings.mod.touchSet=true;}
    REAL.failed=false;saveSettings();sfx.modOn();
    const f=$('modflash');f.classList.remove('go');void f.offsetWidth;f.classList.add('go');
    $('mod-pass').blur();setTimeout(()=>openModScreen('title'),260);
  }else{
    sfx.deny();$('mod-err').textContent=v?'暗号が違います':'暗号を入力してください';
    const d=document.querySelector('.modlock');d.classList.remove('shake');void d.offsetWidth;d.classList.add('shake');
  }
}
$('mod-link').onclick=openModLock;
$('mod-back').onclick=()=>showScreen('title');
$('mod-ok').onclick=tryModWord;
$('mod-pass').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();tryModWord();}e.stopPropagation();});
{const bind=(id,fn)=>{$(id).onclick=()=>{fn();saveSettings();syncModUI();};};const M=()=>settings.mod;
  bind('m-on',()=>{M().on=true;REAL.failed=false;});bind('m-off',()=>{M().on=false;});
  for(let i=0;i<MOD_Q.length;i++)bind('m-q'+i,()=>{M().q=i;});
  for(let i=0;i<SHADER_PACKS.length;i++)bind('m-pk'+i,()=>{M().pack=i;});
  for(let i=0;i<3;i++)bind('m-oh'+i,()=>{M().oh=i;});
  for(const k of['shadow','wave','water','bump','bloom','rays','ocean']){bind('m-'+k+'-on',()=>{M()[k]=true;});bind('m-'+k+'-off',()=>{M()[k]=false;});}
  bind('mod-lock',()=>{M().unlocked=false;M().on=false;toast('リアルMod をロックしました');showScreen(modFrom==='pause'?'pause':'title');});
}
$('mod-done').onclick=()=>showScreen(modFrom==='pause'?'pause':'title');
$('btn-pause-mod').onclick=()=>openModScreen('pause');
syncModUI();

// ---------------------------------------------------------------- buttons
$('btn-new').onclick=openNewWorld;
$('btn-worlds').onclick=()=>openWorlds();
$('nw-surv').onclick=()=>{nwMode='survival';syncNewWorldUI();};$('nw-crea').onclick=()=>{nwMode='creative';syncNewWorldUI();};
$('nw-mob-on').onclick=()=>{nwPeaceful=false;syncNewWorldUI();};$('nw-mob-off').onclick=()=>{nwPeaceful=true;syncNewWorldUI();};
$('nw-back').onclick=()=>showScreen('title');$('nw-go').onclick=startNewWorld;
$('seed').addEventListener('keydown',e=>{if(e.key==='Enter')startNewWorld();});
$('btn-multi').onclick=()=>{if(typeof openMulti==='function')openMulti();};
$('btn-char').onclick=()=>openDialog('character','title');
$('btn-settings').onclick=()=>openDialog('settings','title');
$('btn-help').onclick=()=>openDialog('help','title');
$('btn-settings2').onclick=()=>openDialog('settings','pause');
$('btn-help2').onclick=()=>openDialog('help','pause');
$('btn-set-done').onclick=backFromDialog;$('btn-help-done').onclick=backFromDialog;$('char-done').onclick=backFromDialog;
$('btn-resume').onclick=resumeGame;
$('btn-quit').onclick=quitToTitle;
$('cr-close').onclick=closeCreative;$('ct-close').onclick=closeContainer;
$('btn-respawn').onclick=()=>{respawn();showScreen(null);state='play';if(isTouch)$('touch').classList.remove('hidden');requestLock();};
$('btn-death-quit').onclick=()=>{respawn();quitToTitle();};
$('btn-open-mp').onclick=()=>{if(typeof pauseMPButton==='function')pauseMPButton();};

// ---- command block screen
$('cb-done').addEventListener('click',()=>closeCmdBlock(true));$('cb-cancel').addEventListener('click',()=>closeCmdBlock(false));
$('cb-mode').addEventListener('click',()=>cmdBlockMode());
$('cb-cond').addEventListener('click',()=>{if(cmdEdit){cmdEdit.cond=!cmdEdit.cond;renderCmdOpts();}});
$('cb-auto').addEventListener('click',()=>{if(cmdEdit){cmdEdit.auto=!cmdEdit.auto;renderCmdOpts();}});
$('cb-cmd').addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();closeCmdBlock(false);}else if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();closeCmdBlock(true);}e.stopPropagation();});
