// ================================================================ 軽量化（描画）Mod — an original take on the classic "render optimiser" mod
// 1) every chunk mesh is split into 16-block-high sections (index ranges, the mesher emits bottom to top)
// 2) each section remembers which of its 6 faces are joined by open space (a flood fill over see-through cells)
// 3) every frame a breadth-first walk from the camera's section through open faces finds the sections that can be
//    seen at all; caves under your feet, or the surface while you are deep in a cave, are simply not drawn
// 4) sections outside the view are skipped one by one instead of whole 128-block columns
// plus: automatic resolution for the normal renderer, half-rate shadow updates for the Real Mod, and an FPS read-out
function perfOn(){return typeof xmodOn==='function'&&xmodOn('perf');}

// ---- (2) section connectivity, worked out while a chunk is meshed (uses the padded block copy PAD)
const SV_OP=new Uint8Array(4096),SV_ST=new Int16Array(4096);
function sectionVis(maxY){
  const vis=new Uint8Array(48);
  for(let s=0;s<8;s++){
    const Y0=s*16;
    if(Y0>maxY){for(let f=0;f<6;f++)vis[s*6+f]=63;continue;}
    let opq=0;
    for(let y=0;y<16;y++)for(let z=0;z<16;z++){let pi=pidx(0,Y0+y,z),li=(y*16+z)*16;
      for(let x=0;x<16;x++,pi++,li++){const o=OPAQUE[PAD[pi]];SV_OP[li]=o;opq+=o;}}
    if(opq===0){for(let f=0;f<6;f++)vis[s*6+f]=63;continue;}
    if(opq===4096)continue;                       // solid rock: nothing gets through
    const conn=[0,0,0,0,0,0];
    for(let start=0;start<4096;start++){
      if(SV_OP[start])continue;
      let faces=0,sp=0;SV_ST[sp++]=start;SV_OP[start]=1;
      while(sp){const v=SV_ST[--sp],x=v&15,z=(v>>4)&15,y=v>>8;
        if(x===15)faces|=1;else if(!SV_OP[v+1]){SV_OP[v+1]=1;SV_ST[sp++]=v+1;}
        if(x===0)faces|=2;else if(!SV_OP[v-1]){SV_OP[v-1]=1;SV_ST[sp++]=v-1;}
        if(y===15)faces|=4;else if(!SV_OP[v+256]){SV_OP[v+256]=1;SV_ST[sp++]=v+256;}
        if(y===0)faces|=8;else if(!SV_OP[v-256]){SV_OP[v-256]=1;SV_ST[sp++]=v-256;}
        if(z===15)faces|=16;else if(!SV_OP[v+16]){SV_OP[v+16]=1;SV_ST[sp++]=v+16;}
        if(z===0)faces|=32;else if(!SV_OP[v-16]){SV_OP[v-16]=1;SV_ST[sp++]=v-16;}}
      if(faces)for(let f=0;f<6;f++)if(faces&(1<<f))conn[f]|=faces;
    }
    for(let f=0;f<6;f++)vis[s*6+f]=conn[f];
  }
  return vis;
}

// ---- (3) which sections can be seen from the camera this frame
const CC={G:0,grid:null,entered:null,mask:null,qI:null,qF:null,qD:null,ox:0,oz:0,count:0};
const SD_X=[1,-1,0,0,0,0],SD_Y=[0,0,1,-1,0,0],SD_Z=[0,0,0,0,1,-1],SD_OPP=[1,0,3,2,5,4];
function caveCull(R){
  const G=2*(R+3)+1,N=G*G*8;
  if(CC.G!==G){CC.G=G;CC.grid=new Array(G*G);CC.entered=new Uint8Array(N);CC.mask=new Uint8Array(G*G);CC.qI=new Int32Array(N*6+64);CC.qF=new Uint8Array(N*6+64);CC.qD=new Uint8Array(N*6+64);}
  const pcx=Math.floor(eye[0]/16),pcz=Math.floor(eye[2]/16),ox=pcx-(R+3),oz=pcz-(R+3);CC.ox=ox;CC.oz=oz;
  const grid=CC.grid,ent=CC.entered,mask=CC.mask,qI=CC.qI,qF=CC.qF,qD=CC.qD;
  grid.fill(null);ent.fill(0);mask.fill(0);
  for(const c of world.chunks.values()){if(!c.meshed)continue;const gx=c.cx-ox,gz=c.cz-oz;if(gx>=0&&gx<G&&gz>=0&&gz<G)grid[gz*G+gx]=c;}
  const home=grid[(pcz-oz)*G+(pcx-ox)];if(!home)return false;
  let qh=0,qt=0;
  const sy=Math.floor(eye[1]/16);
  if(sy>7||sy<0){ // above the world (or below it): start from every top (bottom) section in view
    const s=sy>7?7:0,fin=sy>7?2:3;
    for(let i=0;i<G*G;i++){const c=grid[i];if(!c)continue;if(!boxVisible(c.cx*16,s*16,c.cz*16,c.cx*16+16,s*16+16,c.cz*16+16))continue;
      const idx=i*8+s;ent[idx]|=1<<fin;qI[qt]=idx;qF[qt]=fin;qD[qt]=sy>7?8:4;qt++;}
  }else{const idx=((pcz-oz)*G+(pcx-ox))*8+sy;ent[idx]=63;qI[qt]=idx;qF[qt]=6;qD[qt]=0;qt++;}
  let n=0;
  while(qh<qt){
    const idx=qI[qh],fin=qF[qh],dirs=qD[qh];qh++;
    const s=idx&7,cell=idx>>3,c=grid[cell];
    if(!(mask[cell]&(1<<s))){mask[cell]|=1<<s;n++;}
    const conn=fin===6?63:(c.vis?c.vis[s*6+fin]:63);if(!conn)continue;
    const gx=cell%G,gz=(cell/G)|0;
    for(let d=0;d<6;d++){
      if(!(conn&(1<<d))||(dirs&(1<<SD_OPP[d])))continue;
      const ny=s+SD_Y[d];if(ny<0||ny>7)continue;
      const nx=gx+SD_X[d],nz=gz+SD_Z[d];if(nx<0||nx>=G||nz<0||nz>=G)continue;
      const ncell=nz*G+nx,nc=grid[ncell];if(!nc)continue;
      const nf=SD_OPP[d],nidx=ncell*8+ny;if(ent[nidx]&(1<<nf))continue;
      ent[nidx]|=1<<nf;
      const x0=nc.cx*16,y0=ny*16,z0=nc.cz*16;if(!boxVisible(x0,y0,z0,x0+16,y0+16,z0+16))continue;
      qI[qt]=nidx;qF[qt]=nf;qD[qt]=dirs|(1<<d);qt++;
    }
  }
  CC.count=n;return true;
}
function sectionMask(c){const G=CC.G,gx=c.cx-CC.ox,gz=c.cz-CC.oz;if(gx<0||gx>=G||gz<0||gz>=G)return 0;return CC.mask[gz*G+gx];}
// index ranges [start,count] of the sections of one mesh that are visible (consecutive sections merged into one draw)
function sectionRanges(sec,m){const out=[];let s=0;
  while(s<8){if(!(m&(1<<s))){s++;continue;}let e=s;while(e<8&&(m&(1<<e)))e++;const a=sec[s],b=sec[e];if(b>a)out.push([a,b-a]);s=e;}
  return out;}

// ---- (1)+(4) draw the world's chunks; returns the water meshes to draw afterwards (back to front)
let perfSections=0,perfTris=0;
function drawWorldChunks(R,maxD){
  const waters=[];drawnChunks=0;perfSections=0;perfTris=0;
  const cull=perfOn()&&caveCull(R);
  for(const c of world.chunks.values()){
    if(!c.meshed)continue;const x0=c.cx*16,z0=c.cz*16;
    const dx=x0+8-eye[0],dz=z0+8-eye[2],d2=dx*dx+dz*dz;if(d2>maxD*maxD)continue;
    if(!boxVisible(x0,0,z0,x0+16,c.maxY+1,z0+16))continue;
    if(cull&&c.secS){
      const m=sectionMask(c);if(!m)continue;
      if(c.solid){const rs=sectionRanges(c.secS,m);if(rs.length){gl.bindVertexArray(c.solid.vao);for(const r of rs){gl.drawElements(gl.TRIANGLES,r[1],gl.UNSIGNED_INT,r[0]*4);perfSections++;perfTris+=r[1]/3;}drawnChunks++;}}
      if(c.water){const rw=sectionRanges(c.secW,m);if(rw.length)waters.push([d2,c.water,rw]);}
      continue;
    }
    if(c.solid){gl.bindVertexArray(c.solid.vao);gl.drawElements(gl.TRIANGLES,c.solid.count,gl.UNSIGNED_INT,0);drawnChunks++;perfTris+=c.solid.count/3;}
    if(c.water)waters.push([d2,c.water,null]);
  }
  if(typeof drawCastleMesh==='function')drawCastleMesh();
  return waters;
}
function drawWaterList(waters){
  for(const w of waters){gl.bindVertexArray(w[1].vao);
    if(!w[2])gl.drawElements(gl.TRIANGLES,w[1].count,gl.UNSIGNED_INT,0);
    else for(const r of w[2])gl.drawElements(gl.TRIANGLES,r[1],gl.UNSIGNED_INT,r[0]*4);}
}

// ---- automatic resolution for the normal renderer (the Real Mod has its own)
let perfLastT=0;
function perfRenderTick(){
  const now=performance.now(),dt=perfLastT?Math.min(0.2,(now-perfLastT)/1000):0.016;perfLastT=now;
  if(perfOn()&&!(typeof realOn==='function'&&realOn())&&document.visibilityState!=='hidden'&&state==='play')dynResTick(dt);
}
function perfDprScale(){return perfOn()&&!(typeof realOn==='function'&&realOn())?DYNRES.k:1;}

// ---- FPS read-out (設定「FPS表示」) and the performance panel (設定「パフォーマンス機能」)
const FPSBOX={el:null,cv:null,t:0,last:0,ft:new Float32Array(120),fi:0,worst:0};
function tickFpsBox(dt){
  const now=performance.now();if(FPSBOX.last){const ms=Math.min(250,now-FPSBOX.last);FPSBOX.ft[FPSBOX.fi]=ms;FPSBOX.fi=(FPSBOX.fi+1)%FPSBOX.ft.length;}FPSBOX.last=now;
  const full=!!settings.perfPanel,show=(full||!!settings.showFps)&&state!=='title'&&state!=='loading'&&!document.body.classList.contains('nohud');
  if(!FPSBOX.el){if(!show)return;const e=document.createElement('div');e.id='fpsbox';
    e.style.cssText='position:absolute;right:12px;top:calc(var(--tb,64px) + 40px);z-index:3;pointer-events:none;font-size:12px;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.6);font-variant-numeric:tabular-nums;white-space:pre;text-align:right';
    const tx=document.createElement('div');const cv=document.createElement('canvas');cv.width=150;cv.height=34;cv.style.cssText='display:block;margin:3px 0 1px auto;width:150px;height:34px';
    e.appendChild(tx);e.appendChild(cv);document.body.appendChild(e);FPSBOX.el=e;FPSBOX.tx=tx;FPSBOX.cv=cv;}
  FPSBOX.el.style.display=show?'block':'none';if(!show)return;
  FPSBOX.cv.style.display=full?'block':'none';
  // the frame-time graph: one bar per frame, green under 16.7 ms (60 FPS), yellow under 33 ms, red above
  if(full){const g=FPSBOX.cv.getContext('2d'),W=150,Hh=34,N=FPSBOX.ft.length;g.clearRect(0,0,W,Hh);g.fillStyle='rgba(255,255,255,0.12)';g.fillRect(0,Hh-Hh*16.7/50,W,1);g.fillRect(0,Hh-Hh*33.3/50,W,1);
    for(let i=0;i<N;i++){const ms=FPSBOX.ft[(FPSBOX.fi+i)%N];if(!ms)continue;const h=Math.min(Hh,Hh*ms/50);g.fillStyle=ms<=17.5?'#6be36b':ms<=34?'#ffd23a':'#ff5a5a';g.fillRect(i*W/N,Hh-h,W/N+0.3,h);}}
  if(now-(FPSBOX.tu||0)<500)return;FPSBOX.tu=now;
  if(!full){FPSBOX.tx.textContent=`FPS ${fps}`;return;}
  let sum=0,n=0,worst=0;for(const v of FPSBOX.ft)if(v){sum+=v;n++;if(v>worst)worst=v;}
  const res=Math.round(canvas.width/Math.max(1,cssW)*100)/100,real=typeof realOn==='function'&&realOn();
  const mem=performance.memory?`\nメモリ ${Math.round(performance.memory.usedJSHeapSize/1048576)}MB`:'';
  FPSBOX.tx.textContent=`FPS ${fps}\n1フレーム 平均${(sum/Math.max(1,n)).toFixed(1)}ms・最大${worst.toFixed(0)}ms\n描画 ${drawnChunks}チャンク・${(perfTris/10000).toFixed(1)}万面\n読込 ${world?world.chunks.size:0}チャンク・距離${settings.rd}\nモブ ${mobs.length}・アイテム ${items.length}・粒子 ${particles.length}\n解像度 ×${res}・${real?'リアルMod（'+['軽い','ふつう','きれい','最高','最大'][settings.mod.q|0]+'）':'ふつうの描画'}${mem}`;
}
