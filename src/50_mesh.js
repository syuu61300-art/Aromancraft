// ---------------------------------------------------------------- meshing (face culling + AO + smooth sky light + flood-filled block light)
const FACES=[
  {n:[1,0,0], v:[[1,0,1],[1,0,0],[1,1,0],[1,1,1]],shade:0.72},
  {n:[-1,0,0],v:[[0,0,0],[0,0,1],[0,1,1],[0,1,0]],shade:0.72},
  {n:[0,1,0], v:[[0,1,1],[1,1,1],[1,1,0],[0,1,0]],shade:1.0},
  {n:[0,-1,0],v:[[0,0,0],[1,0,0],[1,0,1],[0,0,1]],shade:0.55},
  {n:[0,0,1], v:[[0,0,1],[1,0,1],[1,1,1],[0,1,1]],shade:0.86},
  {n:[0,0,-1],v:[[1,0,0],[0,0,0],[0,1,0],[1,1,0]],shade:0.86},
];
const QUV=[[0,1],[1,1],[1,0],[0,0]];
for(const f of FACES){
  const ax=f.n[0]?0:f.n[1]?1:2;const t=[0,1,2].filter(a=>a!==ax);
  f.ao=f.v.map(p=>{const o1=[0,0,0],o2=[0,0,0];o1[t[0]]=p[t[0]]?1:-1;o2[t[1]]=p[t[1]]?1:-1;return[...o1,...o2];});
}
const CANE_Q=[
  [[0.06,0,0.06],[0.94,0,0.94],[0.94,1,0.94],[0.06,1,0.06]],
  [[0.94,0,0.94],[0.06,0,0.06],[0.06,1,0.06],[0.94,1,0.94]],
  [[0.94,0,0.06],[0.06,0,0.94],[0.06,1,0.94],[0.94,1,0.06]],
  [[0.06,0,0.94],[0.94,0,0.06],[0.94,1,0.06],[0.06,1,0.94]]];
const CROSS_Q=[
  [[0.15,0,0.15],[0.85,0,0.85],[0.85,1,0.85],[0.15,1,0.15]],
  [[0.85,0,0.85],[0.15,0,0.15],[0.15,1,0.15],[0.85,1,0.85]],
  [[0.85,0,0.15],[0.15,0,0.85],[0.15,1,0.85],[0.85,1,0.15]],
  [[0.15,0,0.85],[0.85,0,0.15],[0.85,1,0.15],[0.15,1,0.85]],
];
const AO_CURVE=[0.5,0.68,0.84,1.0];
class MeshBuf{
  constructor(verts){this.v=new Float32Array(verts*9);this.i=new Uint32Array(verts*1.5);this.nv=0;this.ni=0;}
  reset(){this.nv=0;this.ni=0;}
  ensure(n){if((this.nv+n)*9>this.v.length){const nv=new Float32Array(this.v.length*2);nv.set(this.v);this.v=nv;const ni=new Uint32Array(this.i.length*2);ni.set(this.i);this.i=ni;}}
  vert(x,y,z,t,u,v,sh,sk,bl){const o=this.nv*9,a=this.v;a[o]=x;a[o+1]=y;a[o+2]=z;a[o+3]=t;a[o+4]=u;a[o+5]=v;a[o+6]=sh;a[o+7]=sk;a[o+8]=bl;return this.nv++;}
  quad(b,flip){const I=this.i;let k=this.ni;
    if(flip){I[k++]=b+1;I[k++]=b+2;I[k++]=b+3;I[k++]=b+1;I[k++]=b+3;I[k++]=b;}
    else{I[k++]=b;I[k++]=b+1;I[k++]=b+2;I[k++]=b;I[k++]=b+2;I[k++]=b+3;}
    this.ni=k;}
}
const PP=18,PY=H+2,PAD=new Uint16Array(PP*PP*PY),PADH=new Uint8Array(PP*PP);
for(let i=0;i<PP*PP;i++)PAD[i]=B.BEDROCK; // y=-1 layer
const pidx=(x,y,z)=>((y+1)*PP+(z+1))*PP+(x+1);
const LR=46,LOFF=15,LR2=LR*LR,LBUF=new Uint8Array(LR*LR*H);let lightOn=false;const LQ=[];
const SOLIDBUF=new MeshBuf(40000),WATERBUF=new MeshBuf(8000);

function neighborsReady(c){for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(!world.chunks.has(ckey(c.cx+dx,c.cz+dz)))return false;}return true;}
function fillPad(c,nb){
  let maxAll=0;for(const n of nb)if(n.maxY>maxAll)maxAll=n.maxY;
  const yTop=Math.min(H-1,maxAll+1);
  for(let z=-1;z<=16;z++){const czI=z<0?0:z>15?2:1,lz=z&15;
    for(let x=-1;x<=16;x++){const cxI=x<0?0:x>15?2:1,lx=x&15,n=nb[czI*3+cxI],src=n.blocks;
      PADH[(z+1)*PP+x+1]=n.hmap[lz*16+lx];
      let si=lz*16+lx,di=pidx(x,0,z);
      for(let y=0;y<=yTop;y++){PAD[di]=src[si];si+=256;di+=PP*PP;}
    }}
}
function computeBlockLight(c,nb){
  let any=false;for(const n of nb)if(n.lights.size){any=true;break;}if(!any)return false;
  LBUF.fill(0);LQ.length=0;
  const ox=c.cx*16-LOFF,oz=c.cz*16-LOFF;
  for(const n of nb)for(const i of n.lights){
    const lx=i&15,lz=(i>>4)&15,y=i>>8,rx=n.cx*16+lx-ox,rz=n.cz*16+lz-oz;
    if(rx<0||rx>=LR||rz<0||rz>=LR)continue;
    const li=(y*LR+rz)*LR+rx,lv=LIGHT[n.blocks[i]];if(LBUF[li]<lv){LBUF[li]=lv;LQ.push(li);}
  }
  if(!LQ.length)return false;
  const op=(rx,y,rz)=>{const lx=rx-LOFF,lz=rz-LOFF;return OPAQUE[nb[(lz<0?0:lz>15?2:1)*3+(lx<0?0:lx>15?2:1)].blocks[(y*16+(lz&15))*16+(lx&15)]];};
  let head=0;
  while(head<LQ.length){
    const li=LQ[head++],l=LBUF[li];if(l<=1)continue;const nl=l-1;
    const rx=li%LR,t=(li-rx)/LR,rz=t%LR,y=(t-rz)/LR;
    if(rx>0&&LBUF[li-1]<nl&&!op(rx-1,y,rz)){LBUF[li-1]=nl;LQ.push(li-1);}
    if(rx<LR-1&&LBUF[li+1]<nl&&!op(rx+1,y,rz)){LBUF[li+1]=nl;LQ.push(li+1);}
    if(rz>0&&LBUF[li-LR]<nl&&!op(rx,y,rz-1)){LBUF[li-LR]=nl;LQ.push(li-LR);}
    if(rz<LR-1&&LBUF[li+LR]<nl&&!op(rx,y,rz+1)){LBUF[li+LR]=nl;LQ.push(li+LR);}
    if(y>0&&LBUF[li-LR2]<nl&&!op(rx,y-1,rz)){LBUF[li-LR2]=nl;LQ.push(li-LR2);}
    if(y<H-1&&LBUF[li+LR2]<nl&&!op(rx,y+1,rz)){LBUF[li+LR2]=nl;LQ.push(li+LR2);}
  }
  return true;
}
// sky light: cells above the light-blocking height map see the sky (15); light then spreads sideways/down into
// caves, overhangs and under trees, losing 1 per block (flood fill over the 3x3 chunk region)
const SBUF=new Uint8Array(LR*LR*H),RHM=new Int16Array(LR*LR),SQ=[];
function computeSkyLight(nb){
  SBUF.fill(0);SQ.length=0;
  for(let rz=0;rz<LR;rz++)for(let rx=0;rx<LR;rx++){const lx=rx-LOFF,lz=rz-LOFF,n=nb[(lz<0?0:lz>15?2:1)*3+(lx<0?0:lx>15?2:1)];RHM[rz*LR+rx]=n.hmap[(lz&15)*16+(lx&15)];}
  const op=(rx,y,rz)=>{const lx=rx-LOFF,lz=rz-LOFF;return OPAQUE[nb[(lz<0?0:lz>15?2:1)*3+(lx<0?0:lx>15?2:1)].blocks[(y*16+(lz&15))*16+(lx&15)]];};
  for(let rz=0;rz<LR;rz++)for(let rx=0;rx<LR;rx++){
    const i=rz*LR+rx,h=RHM[i];if(!h)continue;let hn=h;
    if(rx>0&&RHM[i-1]<hn)hn=RHM[i-1];if(rx<LR-1&&RHM[i+1]<hn)hn=RHM[i+1];if(rz>0&&RHM[i-LR]<hn)hn=RHM[i-LR];if(rz<LR-1&&RHM[i+LR]<hn)hn=RHM[i+LR];
    for(let y=hn;y<h;y++){if(op(rx,y,rz))continue;const li=(y*LR+rz)*LR+rx;SBUF[li]=14;SQ.push(li);}
  }
  let head=0;
  const tryS=(ni,rx,y,rz,nl)=>{if(SBUF[ni]>=nl||y>=RHM[rz*LR+rx]||op(rx,y,rz))return;SBUF[ni]=nl;SQ.push(ni);};
  while(head<SQ.length){
    const li=SQ[head++],l=SBUF[li];if(l<=1)continue;const nl=l-1;
    const rx=li%LR,t=(li-rx)/LR,rz=t%LR,y=(t-rz)/LR;
    if(rx>0)tryS(li-1,rx-1,y,rz,nl);if(rx<LR-1)tryS(li+1,rx+1,y,rz,nl);
    if(rz>0)tryS(li-LR,rx,y,rz-1,nl);if(rz<LR-1)tryS(li+LR,rx,y,rz+1,nl);
    if(y>0)tryS(li-LR2,rx,y-1,rz,nl);if(y<H-1)tryS(li+LR2,rx,y+1,rz,nl);
  }
}
function skyAt(x,y,z){const h=PADH[(z+1)*PP+x+1];if(y>=h)return 15;if(y<0)return 0;return SBUF[(y*LR+z+LOFF)*LR+x+LOFF];}
function blkAt(x,y,z){if(!lightOn||y<0||y>=H)return 0;return LBUF[(y*LR+z+LOFF)*LR+x+LOFF];}
const LUM=new Float32Array(4);
function emitFace(buf,id,f,x,y,z,bx,bz,liquid){
  const fd=FACES[f],nx=x+fd.n[0],ny=y+fd.n[1],nz=z+fd.n[2],tile=FT[id*6+f],emissive=GLOW[id]>0,fsh=fd.shade;
  // a liquid's surface sits a little low, except under a solid block (ice on a frozen sea, a slab, glass...): there it fills
  // its block right up to the block above, flat, so it never shows (or, with waves on, pokes up) through that block
  const upId=PAD[pidx(x,y+1,z)],lower=liquid&&upId!==id&&!(upId&&!LIQUID[upId]&&SOLID[upId])?0.125:0;
  buf.ensure(4);const base=buf.nv;
  // leaves let some daylight through, so faces inside a canopy are lifted a little instead of going nearly black
  const lift=LEAFY[id]?2:0,SK=lift?(a,b,c)=>{const s=skyAt(a,b,c);return s?Math.min(15,s+lift):0;}:skyAt;
  const s0=SK(nx,ny,nz),b0=blkAt(nx,ny,nz);
  for(let v=0;v<4;v++){
    let sh,sk,bl;
    if(emissive){sh=1;sk=1;bl=1;}
    else{
      const o=fd.ao[v],ax=nx+o[0],ay=ny+o[1],az=nz+o[2],bx2=nx+o[3],by=ny+o[4],bz2=nz+o[5],cx=ax+o[3],cy=ay+o[4],cz=az+o[5];
      const o1=OPAQUE[PAD[pidx(ax,ay,az)]],o2=OPAQUE[PAD[pidx(bx2,by,bz2)]],oc=OPAQUE[PAD[pidx(cx,cy,cz)]];
      const ao=(o1&&o2)?0:3-(o1+o2+oc);
      let ss=s0,bs=b0,n=1;
      if(!o1){ss+=SK(ax,ay,az);bs+=blkAt(ax,ay,az);n++;}
      if(!o2){ss+=SK(bx2,by,bz2);bs+=blkAt(bx2,by,bz2);n++;}
      if(!oc&&!(o1&&o2)){ss+=SK(cx,cy,cz);bs+=blkAt(cx,cy,cz);n++;}
      sk=ss/(n*15);bl=bs/(n*15);sh=liquid?1:AO_CURVE[ao];
    }
    const p=fd.v[v];let py=y+p[1];if(lower&&p[1]===1){py-=lower;if(id===B.WATER&&world.flow&&world.flow.size)py=y+waterCornerH(bx+x+p[0],bx+x,y,bz+z+p[2],bz+z);}
    if(lower&&p[1]===1&&id===B.WATER)sh=1+0.25*oceanCorner(x+p[0],y,z+p[2]);
    buf.vert(bx+x+p[0],py,bz+z+p[2],tile,QUV[v][0],QUV[v][1],sh,sk,bl);
    LUM[v]=sh*(Math.max(sk,bl)+0.2);void fsh;
  }
  buf.quad(base,LUM[0]+LUM[2]<LUM[1]+LUM[3]);
}
function emitCross(buf,id,x,y,z,bx,bz){
  const tile=FT[id*6],em=LIGHT[id]>0,sk=em?1:skyAt(x,y,z)/15,bl=em?1:blkAt(x,y,z)/15,sh=em?1:1.2;
  // small random offset per column (never per level, so stacked plants line up); sugar cane stays centred and a little wider
  const cane=id===B.SUGARCANE,still=em||cane,j=still?0:(hash3(bx+x,0,bz+z,3)-0.5)*0.25,k=still?0:(hash3(bx+x,0,bz+z,4)-0.5)*0.25;
  const Q=cane?CANE_Q:CROSS_Q;
  // how many plant blocks are stacked underneath: lets the Real Mod sway the whole stalk as one piece
  let st=0;if(!em)for(let yy=y-1;yy>=0&&st<14;yy--){const b=PAD[pidx(x,yy,z)];if(!CROSS[b]||LIGHT[b]||b===B.TORCH)break;st++;}
  const shv=st>0?sh+4*(1+st):sh;
  buf.ensure(16);
  for(const q of Q){const base=buf.nv;for(let v=0;v<4;v++){const p=q[v];buf.vert(bx+x+p[0]+j,y+p[1],bz+z+p[2]+k,tile,QUV[v][0],QUV[v][1],shv,sk,bl);}buf.quad(base,false);}
}
// standing torch: a thin stick plus a little crossed flame (full bright)
function emitTorch(buf,x,y,z,bx,bz){
  const t=FT[B.TORCH*6],X=bx+x,Z=bz+z,lo=7/16,hi=9/16,top=10/16;buf.ensure(32);
  for(const f of[0,1,2,4,5]){
    const fd=FACES[f],base=buf.nv;
    for(let v=0;v<4;v++){const p=fd.v[v],u=QUV[v][0],w=QUV[v][1];
      buf.vert(X+(p[0]?hi:lo),y+(p[1]?top:0),Z+(p[2]?hi:lo),t,7/16+u*2/16,f===2?6/16+w*2/16:6/16+w*10/16,1,1,1);}
    buf.quad(base,false);
  }
  const F=[[[5/16,0.5],[11/16,0.5]],[[0.5,5/16],[0.5,11/16]]];
  for(const[a,b]of F)for(const flip of[false,true]){
    const base=buf.nv,P=[[a,10/16,5/16,6/16],[b,10/16,11/16,6/16],[b,15/16,11/16,1/16],[a,15/16,5/16,1/16]];
    const ord=flip?[1,0,3,2]:[0,1,2,3];
    for(const k of ord){const q=P[k];buf.vert(X+q[0][0],y+q[1],Z+q[0][1],t,q[2],q[3],1,1,1);}
    buf.quad(base,false);
  }
}
function meshChunk(c){
  const nb=[];for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)nb.push(world.getChunk(c.cx+dx,c.cz+dz));
  fillPad(c,nb);computeSkyLight(nb);lightOn=computeBlockLight(c,nb);
  const S=SOLIDBUF,W=WATERBUF;S.reset();W.reset();
  const bx=c.cx*16,bz=c.cz*16,maxY=c.maxY;
  // index of the first triangle of each 16-high section (the mesher works bottom to top), for section culling
  const secS=new Int32Array(9),secW=new Int32Array(9);let secN=0;
  for(let y=0;y<=maxY;y++){if((y&15)===0){secS[y>>4]=S.ni;secW[y>>4]=W.ni;secN=(y>>4)+1;}for(let z=0;z<16;z++)for(let x=0;x<16;x++){
    const id=PAD[pidx(x,y,z)];if(!id||INVIS[id])continue;
    if(SHAPE[id]){emitShape(SOLIDBUF,id,x,y,z,bx,bz);continue;}
    if(CROSS[id]){if(id===B.TORCH)emitTorch(S,x,y,z,bx,bz);else emitCross(S,id,x,y,z,bx,bz);continue;}
    const liq=LIQUID[id],buf=TRANS[id]?W:S,gl2=GLASSY[id];
    for(let f=0;f<6;f++){
      const n=FACES[f].n,nid=PAD[pidx(x+n[0],y+n[1],z+n[2])];
      if(OPAQUE[nid])continue;
      if(liq){if(nid===id||(LIQUID[nid]&&f!==2))continue;}
      else if(gl2&&nid===id)continue;
      else if(TRANS[id]&&LIQUID[nid])continue;
      emitFace(buf,id,f,x,y,z,bx,bz,liq);
    }
  }}
  for(let k=secN;k<9;k++){secS[k]=S.ni;secW[k]=W.ni;}
  c.secS=secS;c.secW=secW;c.vis=typeof perfOn==='function'&&perfOn()?sectionVis(maxY):null;
  c.solid=uploadMesh(c.solid,S);c.water=uploadMesh(c.water,W);
  c.dirty=false;c.meshed=true;c.meshN=(c.meshN||0)+1;
}

let world=null;
// the height of a corner of the water surface: the mean of the water cells that share it (a cell with water above counts as full)
function waterCornerH(X,ox,y,Z,oz){const own=waterH(ox,y,oz);if(own>=1)return 1;let s=0,n=0;
  for(const cx of[X-1,X])for(const cz of[Z-1,Z]){if(world.getBlock(cx,y,cz)!==B.WATER)continue;if(world.getBlock(cx,y+1,cz)===B.WATER)return 1;s+=waterH(cx,y,cz);n++;}
  return n?Math.min(0.875,s/n):own;}

// how much open sea surrounds a corner of the water surface: 0 by the shore or in shallows, 1 over deep water (same for every face sharing the corner)
function oceanCorner(cx,y,cz){let f=1;
  for(let dz=-1;dz<=0;dz++)for(let dx=-1;dx<=0;dx++){const X=cx+dx,Z=cz+dz;if(PAD[pidx(X,y,Z)]!==B.WATER)return 0;
    let d=1;while(d<11&&y-d>=0&&PAD[pidx(X,y-d,Z)]===B.WATER)d++;f=Math.min(f,clamp((d-3)/6,0,1));if(!f)return 0;}
  return f;}
