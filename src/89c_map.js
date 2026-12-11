// ================================================================ ワールドマップ — an original take on the classic "world map & waypoints" mod
// - every chunk you have seen is painted into a big map (kept per world; areas seen before are redrawn from the seed after a reload)
// - full-screen map: drag to move, wheel / pinch / buttons to zoom, double-tap to put a waypoint there
// - waypoints: shown on the map, on the minimap and as floating markers in the world with the distance; your last death is marked too
XMOD_LIST.push(['wmap','ワールドマップ','行った場所の全体地図と目印（ウェイポイント）。Mキー／[[map]]ボタン。目印は世界とミニマップにも表示']);
const WM={painted:new Set(),key:null,ex:new Set(),wp:[],death:null,regions:new Map(),pending:[],dirty:false,saveT:0,
  cx:0,cz:0,scale:2,cv:null,open:false,redraw:true,ptrs:new Map(),pinch:0,lastTap:0,beacon:null,list:false};
const WP_COLORS=['#ff5a5a','#ffd23a','#5adf6a','#4ab8ff','#c87bff','#ff9a3a','#ffffff'];
function wmKey(){return curWorldId?'arom-wmap-'+curWorldId:null;}
function wmLoad(){
  const k=wmKey();WM.key=k;WM.ex=new Set();WM.wp=[];WM.death=null;WM.regions=new Map();WM.pending=[];WM.painted=new Set();if(world)for(const c of world.chunks.values())c.wmT=-1;
  if(!k)return;try{const s=store(),j=s&&s.getItem(k);if(j){const d=JSON.parse(j);WM.ex=new Set(d.ex||[]);WM.wp=Array.isArray(d.wp)?d.wp:[];WM.death=d.death||null;}}catch(e){}
  for(const key of WM.ex)WM.pending.push(key);
}
function wmSave(){if(!WM.key)return;try{const s=store();if(s)s.setItem(WM.key,JSON.stringify({ex:[...WM.ex],wp:WM.wp,death:WM.death}));}catch(e){}WM.dirty=false;}
// ---- painting tiles
function wmRegion(dim,rx,rz,make){const k=dim+':'+rx+':'+rz;let r=WM.regions.get(k);
  if(!r&&make){const c=document.createElement('canvas');c.width=c.height=256;r={c,g:c.getContext('2d')};WM.regions.set(k,r);}return r;}
const WM_IMG=new ImageData(16,16),WM_H=new Int16Array(256);
function wmShade(col,y,k){const s=k*(0.72+(y-SEA)/70);return[clamp(col[0]*s,0,255),clamp(col[1]*s,0,255),clamp(col[2]*s,0,255)];}
function wmPaintChunk(c){
  const d=WM_IMG.data,hs=WM_H;
  for(let z=0;z<16;z++)for(let x=0;x<16;x++){
    let y=Math.min(H-1,c.maxY+1),id=0;for(;y>0;y--){id=c.blocks[bidx(x,y,z)];if(id&&!INVIS[id])break;}
    if(curDim===1&&y>100){for(y=100;y>0;y--){id=c.blocks[bidx(x,y,z)];if(!id)break;}for(;y>0;y--){id=c.blocks[bidx(x,y,z)];if(id)break;}}
    let col;if(id===B.WATER){let dd=1;while(dd<12&&c.blocks[bidx(x,y-dd,z)]===B.WATER)dd++;col=[52-dd*2,92-dd*3,200-dd*4];}else col=mapColor(id);
    // a touch of relief: lighter where the ground rises toward the north
    hs[z*16+x]=y;const up=z>0?hs[(z-1)*16+x]:y;const k=id===B.WATER?1:(y>up?1.1:y<up?0.88:1);
    const sh=wmShade(col,y,k),i=(z*16+x)*4;d[i]=sh[0];d[i+1]=sh[1];d[i+2]=sh[2];d[i+3]=255;
  }
  wmPut(curDim,c.cx,c.cz);WM.painted.add(curDim+':'+c.cx+':'+c.cz);
}
function wmPut(dim,cx,cz){const r=wmRegion(dim,cx>>4,cz>>4,true);r.g.putImageData(WM_IMG,(cx&15)*16,(cz&15)*16);WM.redraw=true;}
// rough tile for an area seen in an earlier session (natural ground from the seed)
const BIOME_MAPCOL={0:[110,170,70],1:[219,206,150],2:[235,240,245],3:[130,130,130],4:[60,130,50],5:[90,150,70],6:[40,90,35],7:[60,110,80],8:[40,140,40],9:[170,160,80],10:[70,100,60],11:[190,100,50],12:[150,110,140],13:[200,220,240],14:[230,170,200],15:[240,245,250],19:[220,210,160],20:[120,180,90],23:[200,220,215]};
function wmPaintRough(dim,cx,cz){
  if(dim!==0||world.dim!==0)return;const d=WM_IMG.data;
  for(let z=0;z<16;z++)for(let x=0;x<16;x++){world.column(cx*16+x,cz*16+z);const h=world._h,b=world._b;
    const col=h<SEA?[52-(SEA-h)*2,92-(SEA-h)*3,200-(SEA-h)*4]:(BIOME_MAPCOL[b]||[110,160,80]);const sh=wmShade(col,Math.max(h,SEA-1),1),i=(z*16+x)*4;d[i]=sh[0];d[i+1]=sh[1];d[i+2]=sh[2];d[i+3]=255;}
  wmPut(dim,cx,cz);
}
// ---- the map screen
function wmBuild(){
  if(WM.cv)return;overlayCSS();
  const o=document.createElement('div');o.id='wmap';o.className='ovl';o.style.display='none';
  o.innerHTML=`<div class="pan" style="width:min(1100px,98vw);height:min(720px,96vh)"><div class="hd"><b>${ico('map')} ワールドマップ</b><span id="wm-pos" style="flex:1;color:#9ab;font-size:13px"></span>
    <button class="xb" id="wm-in" title="拡大">＋</button><button class="xb" id="wm-out" title="縮小">−</button><button class="xb" id="wm-me" title="現在地">${ico('target')}</button>
    <button class="xb" id="wm-add" title="ここに目印を追加">${ico('pin')}</button><button class="xb" id="wm-lst" title="目印の一覧">${ico('list')}</button><button class="xb" id="wm-x" title="とじる">${ico('x')}</button></div>
    <div style="flex:1;position:relative;min-height:0"><canvas id="wm-cv" style="position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab;background:#10161b"></canvas>
    <div id="wm-list" style="position:absolute;right:0;top:0;bottom:0;width:min(320px,80%);background:rgba(20,28,34,0.95);border-left:2px solid #3b4852;overflow-y:auto;padding:8px;display:none"></div>
    <div style="position:absolute;left:8px;bottom:6px;font-size:12px;color:#9ab;pointer-events:none">ドラッグで移動・ホイール／ピンチで拡大縮小・ダブルタップでそこに目印</div></div></div>`;
  document.body.appendChild(o);WM.cv=$('wm-cv');
  $('wm-x').onclick=closeOverlay;$('wm-in').onclick=()=>wmZoom(2);$('wm-out').onclick=()=>wmZoom(0.5);
  $('wm-me').onclick=()=>{WM.cx=player.pos[0];WM.cz=player.pos[2];WM.redraw=true;};
  $('wm-add').onclick=()=>wmAddWaypoint(Math.floor(player.pos[0]),Math.floor(player.pos[1]),Math.floor(player.pos[2]));
  $('wm-lst').onclick=()=>{WM.list=!WM.list;wmList();};
  const cv=WM.cv;
  cv.addEventListener('wheel',e=>{e.preventDefault();wmZoom(e.deltaY<0?1.25:0.8);},{passive:false});
  cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);WM.ptrs.set(e.pointerId,[e.clientX,e.clientY,e.clientX,e.clientY]);WM.pinch=0;});
  cv.addEventListener('pointermove',e=>{const p=WM.ptrs.get(e.pointerId);if(!p)return;
    if(WM.ptrs.size===2){const [a,b]=[...WM.ptrs.values()];const d0=Math.hypot(a[0]-b[0],a[1]-b[1]);p[0]=e.clientX;p[1]=e.clientY;const [a2,b2]=[...WM.ptrs.values()];const d1=Math.hypot(a2[0]-b2[0],a2[1]-b2[1]);if(d0>0)wmZoom(d1/d0,true);return;}
    const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;WM.cx-=dx/WM.scale*devicePixelRatio;WM.cz-=dy/WM.scale*devicePixelRatio;WM.redraw=true;});
  const up=e=>{const p=WM.ptrs.get(e.pointerId);WM.ptrs.delete(e.pointerId);if(!p)return;
    if(Math.hypot(p[0]-p[2],p[1]-p[3])<6){const now=performance.now();if(now-WM.lastTap<350){const w=wmToWorld(e.clientX,e.clientY);
        const wx=Math.floor(w[0]),wz=Math.floor(w[1]);let y=Math.floor(player.pos[1]);const c=world.getChunk(wx>>4,wz>>4);
        if(c){for(y=Math.min(H-1,c.maxY+1);y>0;y--){const id=c.blocks[bidx(wx&15,y,wz&15)];if(id&&!INVIS[id])break;}y++;}else if(curDim===0){world.column(wx,wz);y=Math.max(world._h+1,SEA);}
        wmAddWaypoint(wx,y,wz);WM.lastTap=0;}else WM.lastTap=now;}};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
}
function wmZoom(k,free){WM.scale=clamp(WM.scale*k,0.25,16);if(!free){const l=Math.log2(WM.scale);WM.scale=Math.pow(2,Math.round(l*2)/2);}WM.redraw=true;}
function wmToWorld(clX,clY){const r=WM.cv.getBoundingClientRect(),dpr=devicePixelRatio,x=(clX-r.left)*dpr,y=(clY-r.top)*dpr;
  return[WM.cx+(x-WM.cv.width/2)/WM.scale,WM.cz+(y-WM.cv.height/2)/WM.scale];}
function wmAddWaypoint(x,y,z){
  // added straight away with a number; the name can be changed in the list (no pop-up dialogs, they are blocked in some pages)
  const name=`目印 ${WM.wp.length+1}`;
  WM.wp.push({n:name,x,y,z,dim:curDim,c:WP_COLORS[WM.wp.length%WP_COLORS.length],on:true});WM.dirty=true;WM.redraw=true;WM.list=true;WM.edit=WM.wp.length-1;wmList();toast('目印「'+name+'」を追加しました（一覧で名前を変えられます）');
}
function wmList(){
  const el=$('wm-list');if(!el)return;el.style.display=WM.list?'block':'none';if(!WM.list)return;
  const here=WM.wp.map((w,i)=>[w,i]).filter(([w])=>w.dim===curDim);
  let h='<div style="font-size:15px;margin-bottom:6px">目印の一覧</div>';
  if(WM.death&&WM.death.dim===curDim)h+=`<div style="margin:4px 0;color:#faa">${ico('x')} 最後に倒れた場所（${WM.death.x}, ${WM.death.y}, ${WM.death.z}）<button class="xb" data-g="d" style="margin-left:6px">見る</button></div>`;
  if(!here.length)h+='<div style="color:#9ab;font-size:13px">まだ目印がありません。'+ico('pin')+'で今いる場所に、ダブルタップで地図の場所に追加できます。</div>';
  for(const[w,i]of here){const d=Math.round(Math.hypot(w.x-player.pos[0],w.y-player.pos[1],w.z-player.pos[2]));
    h+=`<div style="display:flex;align-items:center;gap:6px;margin:6px 0;opacity:${w.on?1:0.5}"><span style="width:12px;height:12px;border-radius:2px;background:${w.c};transform:rotate(45deg);flex:0 0 auto"></span>
      <span style="flex:1;font-size:13px;min-width:0"><input data-n="${i}" value="${w.n.replace(/"/g,'&quot;').replace(/</g,'&lt;')}" maxlength="24" style="width:100%;box-sizing:border-box;font-size:13px;padding:2px 4px;background:#11181d;border:1px solid #456;color:#fff;border-radius:3px"><br><small style="color:#9ab">${w.x}, ${w.y}, ${w.z}・${d}m</small></span>
      <button class="xb" data-g="${i}" title="地図で見る">${ico('eye')}</button><button class="xb" data-v="${i}" title="表示／非表示">${ico(w.on?'dotOn':'dotOff')}</button>${mode==='creative'?`<button class="xb" data-t="${i}" title="テレポート">${ico('warp')}</button>`:''}<button class="xb" data-r="${i}" title="削除">${ico('trash')}</button></div>`;}
  el.innerHTML=h;
  el.querySelectorAll('input[data-n]').forEach(inp=>{inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')inp.blur();});
    inp.addEventListener('change',()=>{const w=WM.wp[+inp.dataset.n];w.n=(inp.value.trim()||'目印').slice(0,24);WM.dirty=true;WM.redraw=true;});});
  if(WM.edit!==undefined&&WM.edit!==null){const inp=el.querySelector(`input[data-n="${WM.edit}"]`);WM.edit=null;if(inp&&!isTouch){inp.focus();inp.select();}}
  el.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const t=b.dataset.g==='d'?WM.death:WM.wp[+b.dataset.g];WM.cx=t.x;WM.cz=t.z;WM.redraw=true;});
  el.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const w=WM.wp[+b.dataset.v];w.on=!w.on;WM.dirty=true;WM.redraw=true;wmList();});
  el.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const w=WM.wp[+b.dataset.r];if(confirm('「'+w.n+'」を削除しますか？')){WM.wp.splice(+b.dataset.r,1);WM.dirty=true;WM.redraw=true;wmList();}});
  el.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const w=WM.wp[+b.dataset.t];player.pos=[w.x+0.5,w.y,w.z+0.5];player.vel=[0,0,0];closeOverlay();toast('「'+w.n+'」へ移動しました');});
}
function wmDraw(){
  const cv=WM.cv,dpr=devicePixelRatio,W=Math.round(cv.clientWidth*dpr),Hh=Math.round(cv.clientHeight*dpr);
  if(cv.width!==W||cv.height!==Hh){cv.width=W;cv.height=Hh;}
  const g=cv.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#10161b';g.fillRect(0,0,W,Hh);
  const s=WM.scale,x0=WM.cx-W/2/s,z0=WM.cz-Hh/2/s,x1=WM.cx+W/2/s,z1=WM.cz+Hh/2/s;
  for(let rz=Math.floor(z0/256);rz<=Math.floor(z1/256);rz++)for(let rx=Math.floor(x0/256);rx<=Math.floor(x1/256);rx++){
    const r=wmRegion(curDim,rx,rz,false);if(!r)continue;g.drawImage(r.c,Math.floor((rx*256-x0)*s),Math.floor((rz*256-z0)*s),Math.ceil(256*s)+1,Math.ceil(256*s)+1);}
  // grid every 16 chunks when zoomed out, coordinates scale
  const sx=x=>(x-x0)*s,sz=z=>(z-z0)*s,F=Math.round(12*dpr);
  g.font=`${F}px sans-serif`;g.textAlign='center';g.textBaseline='middle';
  const marker=(x,z,col,label,shape)=>{const X=sx(x),Z=sz(z),r=6*dpr;g.save();g.translate(X,Z);
    if(shape==='x'){g.strokeStyle='#000';g.lineWidth=5*dpr;g.beginPath();g.moveTo(-r,-r);g.lineTo(r,r);g.moveTo(r,-r);g.lineTo(-r,r);g.stroke();g.strokeStyle=col;g.lineWidth=2.5*dpr;g.stroke();}
    else{g.rotate(Math.PI/4);g.fillStyle=col;g.strokeStyle='#000';g.lineWidth=1.5*dpr;g.fillRect(-r*0.75,-r*0.75,r*1.5,r*1.5);g.strokeRect(-r*0.75,-r*0.75,r*1.5,r*1.5);}
    g.restore();if(label){g.fillStyle='rgba(0,0,0,0.6)';const tw=g.measureText(label).width+8*dpr;g.fillRect(X-tw/2,Z-r-F-6*dpr,tw,F+4*dpr);g.fillStyle='#fff';g.fillText(label,X,Z-r-F/2-4*dpr);}};
  if(curDim===0)marker(spawnPoint[0],spawnPoint[2],'#9fd','スタート');
  if(WM.death&&WM.death.dim===curDim)marker(WM.death.x,WM.death.z,'#ff6060','倒れた場所','x');
  if(curDim===0&&typeof DUN!=='undefined')for(const d of DUN.list.values())marker(d.x,d.z,'#c8a0ff',DUN_JP[d.type]+(typeof BOSS!=='undefined'&&BOSS.defeated.has(d.key)?'（攻略ずみ）':''));
  for(const w of WM.wp)if(w.dim===curDim&&w.on)marker(w.x+0.5,w.z+0.5,w.c,w.n);
  if(typeof MP!=='undefined'&&MP.active&&MP.others)for(const o of Object.values(MP.others||{}))if(o&&o.p)marker(o.p[0],o.p[2],'#fff',o.name||'');
  // you
  g.save();g.translate(sx(player.pos[0]),sz(player.pos[2]));g.rotate(player.yaw);const a=9*dpr;
  g.fillStyle='#ffd23a';g.strokeStyle='#000';g.lineWidth=1.5*dpr;g.beginPath();g.moveTo(0,-a);g.lineTo(a*0.7,a*0.8);g.lineTo(0,a*0.4);g.lineTo(-a*0.7,a*0.8);g.closePath();g.fill();g.stroke();g.restore();
  g.fillStyle='rgba(255,255,255,0.8)';g.fillText('北',W-34*dpr,16*dpr);{const ax=W-18*dpr,ay=15.5*dpr,s=dpr;g.beginPath();g.moveTo(ax,ay-5*s);g.lineTo(ax+4*s,ay+1*s);g.lineTo(ax+1.4*s,ay+1*s);g.lineTo(ax+1.4*s,ay+6*s);g.lineTo(ax-1.4*s,ay+6*s);g.lineTo(ax-1.4*s,ay+1*s);g.lineTo(ax-4*s,ay+1*s);g.closePath();g.fill();}   /* a hand-drawn north arrow */
  $('wm-pos').textContent=`${DIM_NAMES[curDim]}・中心 ${Math.floor(WM.cx)}, ${Math.floor(WM.cz)}・あなた ${Math.floor(player.pos[0])}, ${Math.floor(player.pos[1])}, ${Math.floor(player.pos[2])}・×${WM.scale}`;
}
function openMap(){
  if(!xmodOn('wmap'))return;wmBuild();if(!openOverlay('wmap',()=>{WM.open=false;}))return;
  WM.open=true;WM.cx=player.pos[0];WM.cz=player.pos[2];WM.redraw=true;wmList();
}
window.addEventListener('keydown',e=>{if(state==='play'&&e.code==='KeyM'&&!e.repeat&&!(e.target&&e.target.tagName==='INPUT')){e.preventDefault();openMap();}});
// floating markers in the world
function wmBeacons(){
  const on=xmodOn('wmap')&&(state==='play'||state==='paused')&&world&&!document.body.classList.contains('nohud');
  if(!WM.beacon){if(!on)return;const c=document.createElement('canvas');c.id='wpfx';c.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:3';document.body.appendChild(c);WM.beacon=c;}
  const c=WM.beacon;c.style.display=on?'block':'none';if(!on)return;
  if(c.width!==innerWidth||c.height!==innerHeight){c.width=innerWidth;c.height=innerHeight;}
  const g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.font='12px sans-serif';g.textAlign='center';
  const list=WM.wp.filter(w=>w.on&&w.dim===curDim);if(WM.death&&WM.death.dim===curDim)list.push({n:'倒れた場所',x:WM.death.x,y:WM.death.y,z:WM.death.z,c:'#ff6060'});
  for(const w of list){const dx=w.x+0.5-player.pos[0],dy=w.y+1-player.pos[1],dz=w.z+0.5-player.pos[2],d=Math.hypot(dx,dy,dz);if(d<3)continue;
    // markers further than the view distance are pulled in so they stay on screen in the right direction
    const k=d>60?60/d:1,P=projectP(player.pos[0]+dx*k,player.pos[1]+1.6+(dy-1.6)*k,player.pos[2]+dz*k);if(!P)continue;
    const [X,Y]=P;g.save();g.translate(X,Y);g.rotate(Math.PI/4);g.fillStyle=w.c;g.strokeStyle='#000';g.lineWidth=1.5;g.fillRect(-5,-5,10,10);g.strokeRect(-5,-5,10,10);g.restore();
    const t=`${w.n} ${d<1000?Math.round(d)+'m':(d/1000).toFixed(1)+'km'}`,tw=g.measureText(t).width+8;
    g.fillStyle='rgba(0,0,0,0.5)';g.fillRect(X-tw/2,Y-26,tw,16);g.fillStyle='#fff';g.fillText(t,X,Y-14);}
}
// waypoints on the minimap
function wmMinimap(){
  if(typeof MINI==='undefined'||!MINI.cv||!xmodOn('minimap')||MINI.wrap.style.display==='none')return;
  const g=MINI.cv.getContext('2d'),S=MINI.size;g.save();g.beginPath();g.arc(S/2,S/2,S/2-1,0,6.2832);g.clip();
  const list=WM.wp.filter(w=>w.on&&w.dim===curDim);if(WM.death&&WM.death.dim===curDim)list.push({x:WM.death.x,z:WM.death.z,c:'#ff6060'});
  for(const w of list){let dx=w.x+0.5-player.pos[0],dz=w.z+0.5-player.pos[2];const d=Math.hypot(dx,dz),R=S/2-6;if(d>R){dx=dx/d*R;dz=dz/d*R;}
    g.save();g.translate(S/2+dx,S/2+dz);g.rotate(Math.PI/4);g.fillStyle=w.c;g.strokeStyle='#000';g.fillRect(-3,-3,6,6);g.strokeRect(-3,-3,6,6);g.restore();}
  g.restore();
}
// remember where you fell
if(typeof die==='function'){const _die=die;die=function(cause){try{if(xmodOn('wmap')&&world)WM.death={x:Math.floor(player.pos[0]),y:Math.floor(player.pos[1]),z:Math.floor(player.pos[2]),dim:curDim};WM.dirty=true;wmSave();}catch(e){}return _die.apply(this,arguments);};}
XMOD_TICK.push(dt=>{
  if(!world||state==='title'||state==='loading')return;
  const k=wmKey();if(k!==WM.key)wmLoad();
  const on=xmodOn('wmap');let b=document.getElementById('t-map');
  if(on&&!b)b=addTopButton('t-map','map','ワールドマップ',openMap);if(b)b.style.display=on?'':'none';
  if(!on){if(WM.beacon)WM.beacon.style.display='none';return;}
  // paint newly meshed chunks (a few per frame) and remember them as explored
  let n=0;for(const c of world.chunks.values()){if(n>=4)break;if(!c.meshed||c.wmT===c.meshN)continue;c.wmT=c.meshN;wmPaintChunk(c);n++;
    const key=curDim+':'+c.cx+':'+c.cz;if(!WM.ex.has(key)){WM.ex.add(key);WM.dirty=true;}}
  if(WM.open&&WM.pending.length){for(let i=0;i<2&&WM.pending.length;i++){const key=WM.pending.pop(),[d,cx,cz]=key.split(':').map(Number);
    if(!WM.painted.has(key)&&!world.getChunk(cx,cz))wmPaintRough(d,cx,cz);}}
  WM.saveT-=dt;if(WM.dirty&&WM.saveT<=0){WM.saveT=10;wmSave();}
  if(WM.open&&state==='overlay'&&(WM.redraw||WM.pending.length)){WM.redraw=false;wmDraw();}
  wmBeacons();wmMinimap();
});
