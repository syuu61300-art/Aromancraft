const XMOD_PANELS=['settings','help','inventory','container','keybinds','modlock','modscreen','cmdscreen','death','character'];
function xmodPanelOpen(){for(const id of XMOD_PANELS){const e=document.getElementById(id);if(e&&!e.classList.contains('hidden'))return true;}return false;}
// ================================================================ extra Mods (unlocked together with the Real Mod): minimap, timber & vein mining, dynamic light, health bars, zoom
const XMOD_LIST=[['perf','軽量化（描画）','見えない洞窟や画面の外を描かずにFPSを上げる。重いと解像度を自動調整'],['shaderpack','シェーダーパック','リアルModの見た目をパックで切り替え（幻想的・シネマ・レトロ・鮮やか・トゥーン・モノクロ）。選ぶのは上の「シェーダーパック」'],['minimap','ミニマップ','画面の左上に周りの地図・座標・向きを表示'],['timber','木こり・一括採掘','原木を切ると木が丸ごと倒れ、鉱石は鉱脈ごと掘れる（しゃがむと1つずつ）'],
  ['dynlight','動的ライト','たいまつやランタンを手に持つだけで周りが明るくなる'],['hpbar','体力バー','モブの頭上に体力を表示し、与えたダメージの数字が飛ぶ'],['zoom','ズーム','Zキー（スマホは[[search]]ボタン）を押している間だけ望遠']];
function xmodOn(k){const M=settings.mod;return!!(M&&M.unlocked&&M.x&&M.x[k]!==false);}
if(settings.mod&&!settings.mod.x)settings.mod.x={};
// ---------------------------------------------------------------- 1. minimap
const MINI={cv:null,t:0,img:null,size:112};
function tickMinimap(dt){
  const show=xmodOn('minimap')&&state!=='title'&&state!=='loading'&&world&&!document.body.classList.contains('nohud')&&!xmodPanelOpen();
  if(!MINI.cv){if(!show)return;const w=document.createElement('div');w.id='minimap';w.style.cssText='position:absolute;left:10px;top:10px;pointer-events:none;z-index:3;font-size:12px;color:#fff;text-shadow:0 1px 0 #000;text-align:center';
    const c=document.createElement('canvas');c.width=c.height=MINI.size;c.style.cssText='display:block;width:112px;height:112px;border-radius:50%;border:3px solid rgba(20,30,34,0.75);box-shadow:0 2px 8px rgba(0,0,0,0.4);image-rendering:pixelated;background:#223';
    const tx=document.createElement('div');tx.id='minimap-xyz';tx.style.cssText='margin-top:3px;font-variant-numeric:tabular-nums';w.appendChild(c);w.appendChild(tx);document.body.appendChild(w);MINI.cv=c;MINI.wrap=w;MINI.txt=tx;MINI.base=document.createElement('canvas');MINI.base.width=MINI.base.height=MINI.size;}
  MINI.wrap.style.display=show?'block':'none';if(!show)return;
  MINI.t-=dt;const S=MINI.size,px=Math.floor(player.pos[0]),pz=Math.floor(player.pos[2]);
  if(MINI.t<=0){MINI.t=0.5;const g=MINI.base.getContext('2d'),im=g.createImageData(S,S),d=im.data,half=S>>1;
    for(let z=0;z<S;z++)for(let x=0;x<S;x++){const wx=px+x-half,wz=pz+z-half,c=world.getChunk(wx>>4,wz>>4),i=(z*S+x)*4;
      if(!c){d[i]=24;d[i+1]=30;d[i+2]=36;d[i+3]=255;continue;}
      let y=Math.min(H-1,c.maxY+1),id=0;for(;y>0;y--){id=c.blocks[bidx(wx&15,y,wz&15)];if(id&&!INVIS[id])break;}
      if(curDim===1&&y>100){for(y=100;y>0;y--){id=c.blocks[bidx(wx&15,y,wz&15)];if(!id)break;}for(;y>0;y--){id=c.blocks[bidx(wx&15,y,wz&15)];if(id)break;}}
      const col=id===B.WATER?[52,92,190]:mapColor(id),k=0.72+(y-SEA)/70;d[i]=clamp(col[0]*k,0,255);d[i+1]=clamp(col[1]*k,0,255);d[i+2]=clamp(col[2]*k,0,255);d[i+3]=255;}
    g.putImageData(im,0,0);MINI.bx=px;MINI.bz=pz;}
  const g=MINI.cv.getContext('2d');g.clearRect(0,0,S,S);g.save();g.beginPath();g.arc(S/2,S/2,S/2,0,6.2832);g.clip();
  g.drawImage(MINI.base,(MINI.bx||px)-px,(MINI.bz||pz)-pz);
  // creatures: red for monsters, white for animals
  for(const m of mobs){const dx=m.pos[0]-player.pos[0],dz=m.pos[2]-player.pos[2];if(Math.abs(dx)>S/2||Math.abs(dz)>S/2||m.deathT>0)continue;
    g.fillStyle=m.def.kind==='hostile'?'#ff4a4a':'#f4f4f4';g.fillRect(S/2+dx-1.5,S/2+dz-1.5,3,3);}
  g.restore();
  g.save();g.translate(S/2,S/2);g.rotate(player.yaw);g.fillStyle='#ffd23a';g.strokeStyle='#000';g.lineWidth=1;g.beginPath();g.moveTo(0,-6);g.lineTo(4.5,5);g.lineTo(0,2.5);g.lineTo(-4.5,5);g.closePath();g.fill();g.stroke();g.restore();
  g.fillStyle='rgba(255,255,255,0.85)';g.font='bold 11px sans-serif';g.textAlign='center';g.fillText('北',S/2,12);
  const txt=`${Math.floor(player.pos[0])}, ${Math.floor(player.pos[1])}, ${Math.floor(player.pos[2])}`;if(MINI.txt._v!==txt){MINI.txt.textContent=txt;MINI.txt._v=txt;}
}
// ---------------------------------------------------------------- 2. timber & vein mining
let ORE_SET=null,LOG_SET=null;
function veinSets(){if(ORE_SET)return;ORE_SET=new Set();LOG_SET=new Set();
  for(const b of BLOCKS){if(!b)continue;if(/鉱石$/.test(b.name)||b.id===B.ANCIENT_DEBRIS||b.id===B.REDSTONE_ORE)ORE_SET.add(b.id);
    if(LOG_ANY.includes(b.id)||/^樹皮を剥いだ/.test(b.name)||/の(木|菌糸|原木|幹)$/.test(b.name))LOG_SET.add(b.id);}}
function veinBreak(x,y,z,id,tool){
  if(!xmodOn('timber')||player.sneak||!tool)return;veinSets();
  const isLog=LOG_SET.has(id)&&tool.type==='axe',isOre=ORE_SET.has(id)&&tool.type==='pick';if(!isLog&&!isOre)return;
  const limit=isLog?160:48,seen=new Set([x+','+y+','+z]),q=[[x,y,z]],found=[];let leaves=0;
  const dirs=isLog?(()=>{const d=[];for(let a=-1;a<=1;a++)for(let b=0;b<=1;b++)for(let c=-1;c<=1;c++)if(a||b||c)d.push([a,b,c]);return d;})():[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  while(q.length&&found.length<limit){const[cx,cy,cz]=q.shift();
    for(const[dx,dy,dz]of dirs){const X=cx+dx,Y=cy+dy,Z=cz+dz,k=X+','+Y+','+Z;if(seen.has(k))continue;seen.add(k);const b=world.getBlock(X,Y,Z);
      if(isLog&&LEAFY[b])leaves++;
      if(isLog?LOG_SET.has(b):b===id){found.push([X,Y,Z,b]);q.push([X,Y,Z]);}}}
  if(isLog&&leaves<3)return;   // no leaves around it: probably part of a building, leave it alone
  found.sort((a,b)=>a[1]-b[1]);let i=0;
  const step=()=>{for(let n=0;n<4&&i<found.length;n++,i++){const[X,Y,Z,b]=found[i];if(world.getBlock(X,Y,Z)!==b)continue;
      world.setBlock(X,Y,Z,0);spawnBreakParticles(X,Y,Z,b,4);if(i%3===0)sfx.dig(b,[X+0.5,Y+0.5,Z+0.5]);
      if(mode==='survival'&&gameRules.doTileDrops){for(const[did,nn]of dropsFor(b,tool))spawnItem(X+0.5,Y+0.4,Z+0.5,did,nn);const s=inv[sel];if(s&&toolOf(s.id))damageTool();else{i=found.length;break;}}}
    if(i<found.length)setTimeout(step,45);};
  setTimeout(step,60);
}
// ---------------------------------------------------------------- 3. dynamic light from what you hold
const HELD_LIGHT={};
function heldLight(){
  if(!xmodOn('dynlight')||state==='title'||!world||player.dead)return 0;
  let best=0;for(const s of[inv[sel],ARMOR[4]]){if(!s)continue;const id=s.id;let l=isBlockId(id)?LIGHT[id]||0:0;
    if(!l){if(HELD_LIGHT[id]===undefined)HELD_LIGHT[id]=id===I.LAVA_BUCKET?15:id===I.GLOW_BERRIES?8:id===I.FLAME_ROD?11:id===I.GLOWSTONE_DUST?6:0;l=HELD_LIGHT[id];}best=Math.max(best,l);}
  if(player.headWater&&best&&inv[sel]&&inv[sel].id===B.TORCH)best=0;   // a torch goes out under water
  return best;}
const DYNL=new Float32Array(4);
function dynLightUniform(){const l=heldLight();DYNL[0]=player.pos[0];DYNL[1]=player.pos[1]+1.2;DYNL[2]=player.pos[2];DYNL[3]=l;return DYNL;}
// ---------------------------------------------------------------- 4. health bars & damage numbers
const POPS=[];
function hpPop(m,dmg){if(!xmodOn('hpbar')||!(dmg>0.05))return;POPS.push({x:m.pos[0]+(Math.random()-0.5)*0.4,y:m.pos[1]+m.hh+0.3,z:m.pos[2]+(Math.random()-0.5)*0.4,v:Math.round(dmg*10)/10,t:0,crit:dmg>=7});m.hpShowT=6;}
const HPC={cv:null};
function projectP(x,y,z){const m=vp,X=m[0]*x+m[4]*y+m[8]*z+m[12],Y=m[1]*x+m[5]*y+m[9]*z+m[13],W=m[3]*x+m[7]*y+m[11]*z+m[15];if(W<0.1)return null;return[(X/W*0.5+0.5)*innerWidth,(1-(Y/W*0.5+0.5))*innerHeight,W];}
function tickHpBars(dt){
  const on=xmodOn('hpbar')&&(state==='play'||state==='paused')&&world;
  if(!HPC.cv){if(!on)return;const c=document.createElement('canvas');c.id='hpfx';c.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:3';document.body.appendChild(c);HPC.cv=c;HPC.g=c.getContext('2d');}
  const c=HPC.cv,g=HPC.g;if(c.width!==innerWidth||c.height!==innerHeight){c.width=innerWidth;c.height=innerHeight;}g.clearRect(0,0,c.width,c.height);if(!on){POPS.length=0;return;}
  const e=eyePos([0,0,0]);
  for(const m of mobs){if(m.deathT>0||m.def.boat||m.type==='crystal'||m.stNpc||(m.def.horror&&!(m.hpShowT>0)))continue;m.hpShowT=Math.max(0,(m.hpShowT||0)-dt);
    const d=Math.hypot(m.pos[0]-e[0],m.pos[1]-e[1],m.pos[2]-e[2]);if(d>(m.hpShowT>0?28:12))continue;
    const p=projectP(m.pos[0],m.pos[1]+m.hh+0.35,m.pos[2]);if(!p)continue;const max=m.maxHp||m.def.hp,f=clamp(m.hp/max,0,1);
    const w=Math.max(26,Math.min(70,520/p[2])),h=Math.max(4,w*0.11),x=p[0]-w/2,y=p[1]-h;
    g.globalAlpha=d>9&&!(m.hpShowT>0)?clamp((12-d)/3,0,1):1;
    g.fillStyle='rgba(0,0,0,0.55)';g.fillRect(x-2,y-2,w+4,h+4);g.fillStyle=`hsl(${f*120},85%,48%)`;g.fillRect(x,y,w*f,h);
    if(m.name||m.hpShowT>0){g.font=`bold ${Math.round(h*2.3)}px sans-serif`;g.textAlign='center';g.fillStyle='#fff';g.strokeStyle='rgba(0,0,0,0.7)';g.lineWidth=3;
      const label=(m.name||m.label||m.def.name)+'  '+Math.ceil(m.hp)+'/'+max;g.strokeText(label,p[0],y-4);g.fillText(label,p[0],y-4);}
    g.globalAlpha=1;}
  for(let i=POPS.length-1;i>=0;i--){const q=POPS[i];q.t+=dt;q.y+=dt*0.9;if(q.t>1.1){POPS.splice(i,1);continue;}const p=projectP(q.x,q.y,q.z);if(!p)continue;
    const s=Math.max(14,Math.min(34,300/p[2]))*(q.crit?1.3:1);g.globalAlpha=1-Math.max(0,q.t-0.6)/0.5;g.font=`bold ${Math.round(s)}px sans-serif`;g.textAlign='center';
    g.lineWidth=4;g.strokeStyle='rgba(0,0,0,0.75)';g.fillStyle=q.col||(q.crit?'#ffcf3a':'#ff6a5a');const t=q.text||String(q.v);if(q.text)g.font=`bold ${Math.round(s*0.7)}px sans-serif`;g.strokeText(t,p[0],p[1]);g.fillText(t,p[0],p[1]);g.globalAlpha=1;}
}
// ---------------------------------------------------------------- 5. zoom
const ZOOM={held:false,k:1,level:4,btn:null};
addEventListener('keydown',e=>{if(e.code==='KeyZ'&&state==='play'&&xmodOn('zoom')&&!e.repeat){ZOOM.held=true;}});
addEventListener('keyup',e=>{if(e.code==='KeyZ')ZOOM.held=false;});
addEventListener('wheel',e=>{if(ZOOM.held){ZOOM.level=clamp(ZOOM.level*(e.deltaY<0?1.25:0.8),2,12);e.stopImmediatePropagation();}},{capture:true,passive:true});
function zoomFov(){return ZOOM.k;}
function tickZoom(dt){
  const on=xmodOn('zoom');
  if(!ZOOM.btn){const bar=document.getElementById('t-topbar');if(bar){const b=document.createElement('div');b.id='t-zoom';b.className='tb';b.innerHTML=ico('search');b.title='ズーム';
      const dn=e=>{e.preventDefault();e.stopPropagation();ZOOM.held=true;},up=e=>{e.preventDefault();ZOOM.held=false;};b.addEventListener('pointerdown',dn);b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('pointerleave',up);
      bar.insertBefore(b,bar.firstChild);ZOOM.btn=b;}}
  if(ZOOM.btn)ZOOM.btn.style.display=on?'':'none';
  const want=on&&ZOOM.held&&state==='play'?1/ZOOM.level:1;ZOOM.k+=(want-ZOOM.k)*Math.min(1,dt*12);
}
// ---------------------------------------------------------------- per frame
// later mods add their own per-frame work and on/off reactions here
const XMOD_TICK=[],XMOD_CHANGE={perf:()=>{if(world)for(const c of world.chunks.values())c.dirty=true;},shaderpack:()=>{if(typeof syncModUI==='function')syncModUI();}};
function tickMods(dt){if(typeof tickFlow==='function'&&state!=='title'&&state!=='loading'){tickFlow(dt);if(typeof tickWaterFx==='function')tickWaterFx(dt);}tickMinimap(dt);tickHpBars(dt);tickZoom(dt);tickFpsBox(dt);for(const f of XMOD_TICK)f(dt);}
// ---------------------------------------------------------------- Mod screen rows
function buildXmodRows(){
  const host=document.getElementById('xmod-rows');if(!host||host.childElementCount)return;
  for(const[k,name,desc]of XMOD_LIST){const row=document.createElement('div');row.className='setrow2 xmod';
    row.innerHTML=`<span>${name}<small style="display:block;color:#9ab;font-size:11px;line-height:1.35;margin-top:2px">${icoHTML(desc)}</small></span><div class="seg"><button id="x-${k}-on" class="small">オン</button><button id="x-${k}-off" class="small">オフ</button></div>`;host.appendChild(row);
    row.querySelector(`#x-${k}-on`).onclick=()=>{settings.mod.x=settings.mod.x||{};settings.mod.x[k]=true;saveSettings();syncXmod();if(XMOD_CHANGE[k])XMOD_CHANGE[k](true);};
    row.querySelector(`#x-${k}-off`).onclick=()=>{settings.mod.x=settings.mod.x||{};settings.mod.x[k]=false;saveSettings();syncXmod();if(XMOD_CHANGE[k])XMOD_CHANGE[k](false);};}
}
function syncXmod(){buildXmodRows();for(const[k]of XMOD_LIST){const on=settings.mod.x?settings.mod.x[k]!==false:true;const a=document.getElementById(`x-${k}-on`),b=document.getElementById(`x-${k}-off`);if(a){a.classList.toggle('on',on);b.classList.toggle('on',!on);}}}
