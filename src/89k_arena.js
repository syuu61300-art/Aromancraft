// ================================================================ 1v1: the arena itself, made realistic
// The ground is laid with arena blocks of their own (turf, packed earth, flagstones, sand; nobody can break them),
// and everything standing on it is a detailed model: an octagonal dais with a sun-and-moon mosaic, columns with braziers,
// real trees, stone cover walls, a pond with reeds, lilies and a timber bridge, timber watchtowers on stone stairs,
// barrels, hay and crates, a ruined colonnade, shrubs, the round enclosure wall, and tufts of grass and flowers.
// What you bump into is a set of invisible arena blocks laid out under each model.

// ---- textures (all our own)
function arNoise(x,y,cell,seed){const L=16/cell,ix=Math.floor(x/cell),iy=Math.floor(y/cell),fx=x/cell-ix,fy=y/cell-iy,
  h=(i,j)=>hash3(((i%L)+L)%L,((j%L)+L)%L,0,seed),sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);
  return(h(ix,iy)*(1-sx)+h(ix+1,iy)*sx)*(1-sy)+(h(ix,iy+1)*(1-sx)+h(ix+1,iy+1)*sx)*sy;}
MODHOOK.tex.push(()=>{
  const turf=(name,seed,clover)=>P(name,(x,y,r)=>{const v=arNoise(x,y,8,seed)*0.45+arNoise(x,y,4,seed+1)*0.35+arNoise(x,y,2,seed+2)*0.2;
    let c=[66+v*46,112+v*54,38+v*22];if(clover&&arNoise(x,y,4,seed+5)>0.7)c=[c[0]*1.1,c[1]*1.14,c[2]*1.2];
    const k=r();if(k<0.09)c=[c[0]*1.2,c[1]*1.16,c[2]*1.04];else if(k<0.15)c=sh(c,0.76);
    if(hash3(x,y,seed,3)<0.02)c=[98,82,58];return nz(c,r,6);});
  turf('AR_TURF_T1',701,false);turf('AR_TURF_T2',702,true);
  const soil=(x,y,r)=>{const v=arNoise(x,y,4,703);if(hash3(x,y,0,704)<0.05)return nz([128,122,112],r,12);return nz([96+v*30,70+v*22,48+v*16],r,8);};
  P('AR_SOIL',soil);
  P('AR_TURF_S',(x,y,r)=>{const fr=2+((hash3(x,0,0,705)*3)|0);if(y<fr)return nz([78+arNoise(x,0,4,706)*30,128,46],r,10);if(y===fr&&r()<0.5)return nz([70,112,42],r,8);return soil(x,y,r);});
  P('AR_EARTH_T',(x,y,r)=>{const v=arNoise(x,y,8,707)*0.6+arNoise(x,y,2,708)*0.4;if(hash3(x,y,0,709)<0.045)return nz([150,144,134],r,14);
    if(hash3(x,y,0,710)<0.03)return nz([110,96,74],r,8);return nz([132+v*34,106+v*26,76+v*18],r,6);});
  P('AR_EARTH_S',(x,y,r)=>y<2?nz([134,108,78],r,8):soil(x,y,r));
  P('AR_SAND_T',(x,y,r)=>{const w=Math.sin((x+y*0.35)*1.15)*5;return nz([206+w,188+w,146+w],r,8);});
  // plants and small things drawn as cut-outs
  const blades=(S,seed,n,col,hmin,hmax)=>{const rr=mulberry32(seed);for(let b=0;b<n;b++){const x0=1.5+rr()*13,dx=(rr()-0.5)*7,h=hmin+rr()*(hmax-hmin),c=col[(rr()*col.length)|0];
      for(let t=0;t<=h;t++){const f=t/h,x=x0+dx*f*f,y=15-t;S.set(x,y,[c[0]*(0.62+0.5*f),c[1]*(0.62+0.5*f),c[2]*(0.62+0.5*f)]);}}};
  const GR=[[92,150,56],[78,138,48],[108,160,64],[86,128,44]];
  sprite('AR_TUFT_A',S=>blades(S,711,12,GR,6,14));sprite('AR_TUFT_B',S=>{blades(S,712,9,GR,8,15);blades(S,713,3,[[170,160,96]],10,15);});
  sprite('AR_FLOWERS',S=>{blades(S,714,8,GR,5,11);const rr=mulberry32(715),FC=[[240,238,228],[244,206,64],[176,120,214],[236,120,150]];
    for(let k=0;k<5;k++){const x=2+rr()*12,y=2+rr()*6,c=FC[(rr()*FC.length)|0];S.set(x,y,c);S.set(x+1,y,c);S.set(x,y+1,c);S.set(x+1,y+1,sh(c,0.85));S.set(x+0.5,y+0.5,[250,220,90]);
      for(let t=y+2;t<15;t++)S.set(x+0.5,t,[70,120,46]);}});
  sprite('AR_REED',S=>{blades(S,716,10,[[96,134,62],[110,146,70],[84,120,54]],10,15);for(let y=2;y<7;y++){S.set(7,y,[96,62,34]);S.set(8,y,[110,72,40]);}for(let y=7;y<15;y++)S.set(7.5,y,[96,134,62]);});
  sprite('AR_LILY',S=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){const dx=x-7.5,dy=y-7.5,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx);if(d<7.2&&!(a>-0.25&&a<0.25)){const v=Math.abs(Math.sin(a*5))<0.12;S.set(x,y,v?[70,120,50]:[58+d*2,110+d*3,46]);}}
    for(const[x,y]of[[6,6],[7,6],[6,7],[7,7],[5,6],[8,7],[6,5],[7,8]])S.set(x,y,[240,180,200]);S.set(6.5,6.5,[250,224,96]);});
  sprite('AR_LEAVES',S=>{const rr=mulberry32(717),LC=[[62,112,40],[74,128,46],[54,98,36],[88,140,54],[46,86,32]];
    for(let k=0;k<95;k++){const x=rr()*16,y=rr()*16;if(Math.hypot(x-7.5,y-7.5)>8.2)continue;const c=LC[(rr()*LC.length)|0],w=1+((rr()*2)|0);
      for(let i=0;i<=w;i++)S.set(x+i,y,i===0?sh(c,1.15):c);S.set(x+0.5,y+1,sh(c,0.8));}});
  P('AR_BARK',(x,y,r)=>{const f=arNoise(x,y*0.25,4,718);const groove=Math.abs(Math.sin((x+f*3)*1.3))<0.25;return nz(groove?[52,40,32]:[98+f*24,80+f*18,62+f*12],r,8);});
  P('AR_STAVES',(x,y,r)=>{if((x&3)===3)return nz([54,36,24],r,6);const g=Math.sin((y*0.7+hash3(x>>2,0,0,719)*9))*7;return nz([132+g,92+g,56+g*0.6],r,8);});
  P('AR_STRAW',(x,y,r)=>{const g=hash3(x>>1,y,0,720);return nz(g<0.2?[168,138,70]:g>0.85?[226,200,124]:[200,172,98],r,10);});
  P('AR_STRAW_END',(x,y,r)=>{const d=Math.hypot(x-7.5,y-7.5),s=Math.sin(d*2.2+Math.atan2(y-7.5,x-7.5)*2)*12;return nz([196+s,166+s,92+s*0.6],r,10);});
  P('AR_CRATE',(x,y,r)=>{const fr=x<2||x>13||y<2||y>13,dg=Math.abs(x-y)<1.6;if(fr||dg)return nz(x===0||y===0||x===15||y===15?[70,50,32]:[124,92,58],r,8);if((y&3)===3)return nz([78,56,36],r,6);return nz([150,114,74],r,8);});
  P('AR_ROCK',(x,y,r)=>{const v=arNoise(x,y,4,721)*0.6+arNoise(x,y,2,722)*0.4;if(arNoise(x,y,4,723)>0.72)return nz([108,124,72],r,10);return nz([110+v*50,108+v*48,102+v*44],r,8);});
  P('AR_SHINGLE',(x,y,r)=>{const row=y>>2,iy=y&3,sx=x+(row&1)*2;if(iy===3)return nz([46,34,26],r,6);const v=hash3(sx>>2,row,0,724),t=0.8+v*0.35;let c=[112*t,88*t,66*t];if((sx&3)===0)c=sh(c,0.75);return nz(c,r,8);});
  const marble=(name,base,vein,seed)=>P(name,(x,y,r)=>{const v=Math.abs(Math.sin((x*0.7+y*0.45+arNoise(x,y,4,seed)*6)));return nz(v<0.1?vein:[base[0]*(0.95+0.08*arNoise(x,y,8,seed+1)),base[1]*(0.95+0.08*arNoise(x,y,8,seed+1)),base[2]*(0.95+0.08*arNoise(x,y,8,seed+1))],r,5);});
  marble('AR_MARBLE_W',[224,220,210],[176,172,166],731);marble('AR_MARBLE_G',[204,160,70],[160,118,44],732);marble('AR_MARBLE_R',[170,70,52],[128,46,36],733);
  marble('AR_MARBLE_B',[64,92,146],[44,64,108],734);marble('AR_MARBLE_D',[62,62,68],[90,90,96],735);
  P('AR_BRONZE',(x,y,r)=>r()<0.15?[82,128,104]:nz([150,104,58],r,16));
});
MODHOOK.tileFlags=(MODHOOK.tileFlags||[]);MODHOOK.tileFlags.push(()=>[[T.AR_TUFT_A,2],[T.AR_TUFT_B,2],[T.AR_FLOWERS,2],[T.AR_REED,2],[T.AR_LEAVES,1]]);

// ---- the arena blocks
MODHOOK.items.push(()=>{
  const A={hard:-1,inv:false,drop:null,cat:'build'};
  mk('AR_TURF','闘技場の芝',Object.assign({tiles:[T.AR_TURF_T1,T.AR_SOIL,T.AR_TURF_S],sound:'grass'},A));
  mk('AR_TURF2','闘技場の芝',Object.assign({tiles:[T.AR_TURF_T2,T.AR_SOIL,T.AR_TURF_S],sound:'grass'},A));
  mk('AR_EARTH','踏み固めた土',Object.assign({tiles:[T.AR_EARTH_T,T.AR_SOIL,T.AR_EARTH_S],sound:'gravel'},A));
  mk('AR_PAVE','闘技場の石畳',Object.assign({tiles:[T.CA_FLAGS,T.CA_A,T.CA_A]},A));
  mk('AR_STONE','闘技場の石材',Object.assign({tiles:T.CA_B},A));
  mk('AR_SAND','闘技場の砂',Object.assign({tiles:T.AR_SAND_T,sound:'sand'},A));
  // invisible blocks that give the models their solidity
  for(const[k,s,shape]of[['AR_SOLID','stone',null],['AR_SOLID_W','wood',null],['AR_BUSH','grass',null],['AR_HALF','stone','slab'],['AR_HALF_W','wood','slab']]){
    const o=Object.assign({tiles:T.CA_DARK,opaque:false,sound:s},A);const id=mk(k,'闘技場の当たり判定',shape?SH(shape,o):o);INVIS[id]=1;}
});

// ---- model helpers working in "local" coordinates (u, y, v) that a mapper m turns into world points;
// the arena is mirror-symmetric, so most pieces are written once and mapped into all four quarters
function arM(sx,sz){return(u,y,v)=>[sx*u,y,sz*v];}
function mPlane(m,o,U,V,w,h,ts,tile,ao){if(w<=1e-4||h<=1e-4)return;const nx=Math.max(1,Math.ceil(w/ts-1e-6)),ny=Math.max(1,Math.ceil(h/ts-1e-6));
  const P=(x,y)=>m(o[0]+U[0]*x+V[0]*y,o[1]+U[1]*x+V[1]*y,o[2]+U[2]*x+V[2]*y);
  for(let j=0;j<ny;j++){const y0=j*ts,y1=Math.min(h,(j+1)*ts);for(let i=0;i<nx;i++){const x0=i*ts,x1=Math.min(w,(i+1)*ts);
    const t=typeof tile==='function'?tile(i,j):tile,a=typeof ao==='function'?[ao(o[1]+V[1]*y0),ao(o[1]+V[1]*y0),ao(o[1]+V[1]*y1),ao(o[1]+V[1]*y1)]:(ao==null?1:ao);
    caQ([P(x0,y0),P(x1,y0),P(x1,y1),P(x0,y1)],t,[0,0,(x1-x0)/ts,(y1-y0)/ts],a);}}}
function mBox(m,u0,u1,y0,y1,v0,v1,tile,o={}){const ts=o.ts||1,ao=o.ao==null?1:o.ao;
  mPlane(m,[u0,y0,v0],[0,0,1],[0,1,0],v1-v0,y1-y0,ts,tile,ao);mPlane(m,[u1,y0,v0],[0,0,1],[0,1,0],v1-v0,y1-y0,ts,tile,ao);
  mPlane(m,[u0,y0,v0],[1,0,0],[0,1,0],u1-u0,y1-y0,ts,tile,ao);mPlane(m,[u0,y0,v1],[1,0,0],[0,1,0],u1-u0,y1-y0,ts,tile,ao);
  if(!o.noTop)mPlane(m,[u0,y1,v0],[1,0,0],[0,0,1],u1-u0,v1-v0,ts,o.top||tile,o.topAo==null?1:o.topAo);
  if(o.bottom)mPlane(m,[u0,y0,v0],[1,0,0],[0,0,1],u1-u0,v1-v0,ts,o.bottom,0.6);}
function mRev(m,cu,cv,prof,a0,a1,tile,o={}){const ts=o.ts||1,rmax=Math.max(...prof.map(p=>p[0])),segs=o.segs||Math.max(3,Math.ceil(rmax*Math.abs(a1-a0)/ts));
  for(let s=0;s<segs;s++){const aa=a0+(a1-a0)*s/segs,ab=a0+(a1-a0)*(s+1)/segs,ca=Math.cos(aa),sa=Math.sin(aa),cb=Math.cos(ab),sb=Math.sin(ab);
    for(let k=0;k<prof.length-1;k++){const[r0,y0]=prof[k],[r1,y1]=prof[k+1],t=typeof tile==='function'?tile(s,k):tile;
      const a=o.ao?(typeof o.ao==='function'?[o.ao(y0),o.ao(y0),o.ao(y1),o.ao(y1)]:o.ao):1;
      caQ([m(cu+ca*r0,y0,cv+sa*r0),m(cu+cb*r0,y0,cv+sb*r0),m(cu+cb*r1,y1,cv+sb*r1),m(cu+ca*r1,y1,cv+sa*r1)],t,[0,0,Math.min(1,Math.max(r0,r1)*Math.abs(ab-aa)/ts),Math.min(1,Math.hypot(r1-r0,y1-y0)/ts)],a);}}}
function mDisc(m,cu,cv,r,y,tile,segs,ao){for(let s=0;s<segs;s++){const a=Math.PI*2*s/segs,b=Math.PI*2*(s+1)/segs;caTri(m(cu,y,cv),m(cu+Math.cos(a)*r,y,cv+Math.sin(a)*r),m(cu+Math.cos(b)*r,y,cv+Math.sin(b)*r),tile,ao==null?1:ao);}}
function mCross(m,u,y,v,s,h,tile,rot,bl,ao){const c=Math.cos(rot||0)*s*0.5,d=Math.sin(rot||0)*s*0.5;
  for(const[a,b]of[[c,d],[-d,c]])caQ([m(u-a,y,v-b),m(u+a,y,v+b),m(u+a,y+h,v+b),m(u-a,y+h,v-b)],tile,[0,0,1,1],ao==null?1:ao,bl||0);}
// a beam between two local points, square in section (posts, rails, braces, branches)
function mBeam(m,p,q,w,tile,ao){const d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],L=Math.hypot(...d);if(L<1e-4)return;const f=[d[0]/L,d[1]/L,d[2]/L];
  let a=Math.abs(f[1])<0.9?[0,1,0]:[1,0,0];let s=[f[1]*a[2]-f[2]*a[1],f[2]*a[0]-f[0]*a[2],f[0]*a[1]-f[1]*a[0]];const sl=Math.hypot(...s);s=s.map(x=>x/sl*w/2);
  let t=[f[1]*s[2]-f[2]*s[1],f[2]*s[0]-f[0]*s[2],f[0]*s[1]-f[1]*s[0]];const tl=Math.hypot(...t);t=t.map(x=>x/tl*w/2);
  const C=(o,i,j)=>m(o[0]+s[0]*i+t[0]*j,o[1]+s[1]*i+t[1]*j,o[2]+s[2]*i+t[2]*j),uv=[0,0,Math.min(1,w),Math.min(1,L)];
  for(const[i0,j0,i1,j1]of[[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]])caQ([C(p,i0,j0),C(p,i1,j1),C(q,i1,j1),C(q,i0,j0)],tile,uv,ao==null?1:ao);}
// a rough rock: a squashed, jittered octagonal lump
function mRock(m,u,y,v,rx,ry,seed,tile){const n=7,pts=[];for(let k=0;k<n;k++){const a=Math.PI*2*k/n+seed,j=0.8+hash3(seed*100|0,k,0,741)*0.4;pts.push([u+Math.cos(a)*rx*j,v+Math.sin(a)*rx*j*0.85]);}
  const top=[u,y+ry,v];for(let k=0;k<n;k++){const a=pts[k],b=pts[(k+1)%n],ma=[u+(a[0]-u)*0.6,y+ry*0.75,v+(a[1]-v)*0.6],mb=[u+(b[0]-u)*0.6,y+ry*0.75,v+(b[1]-v)*0.6];
    caQ([m(a[0],y-0.05,a[1]),m(b[0],y-0.05,b[1]),m(mb[0],mb[1],mb[2]),m(ma[0],ma[1],ma[2])],tile||T.AR_ROCK,[0,0,0.8,0.6],1);caTri(m(ma[0],ma[1],ma[2]),m(mb[0],mb[1],mb[2]),m(top[0],top[1],top[2]),tile||T.AR_ROCK);}}
// foliage: leaf cards (crossed quads, a few laid flat) packed into a rough ball
function mFoliage(m,cu,cy,cv,R,n,seed,size){const rr=mulberry32(seed);for(let k=0;k<n;k++){
  const a=rr()*Math.PI*2,e=(rr()-0.35)*1.2,d=R*Math.cbrt(rr()),u=cu+Math.cos(a)*Math.cos(e)*d,y=cy+Math.sin(e)*d*0.8,v=cv+Math.sin(a)*Math.cos(e)*d,s=(size||1.6)*(0.75+rr()*0.5),rot=rr()*Math.PI;
  const ao=0.72+0.28*Math.min(1,(y-cy+R)/(2*R))*(0.6+0.4*d/R);mCross(m,u,y-s*0.5,v,s,s,T.AR_LEAVES,rot,0,ao);
  if(k%3===0){const c=Math.cos(rot)*s*0.5,dd=Math.sin(rot)*s*0.5;caQ([m(u-c-dd,y,v-dd+c),m(u+c-dd,y,v+dd+c),m(u+c+dd,y,v+dd-c),m(u-c+dd,y,v-dd-c)],T.AR_LEAVES,[0,0,1,1],ao);}}}

// ---- the models
function buildArenaInterior(){
  const G=AR.G,TAU=Math.PI*2,Q4=[[1,1],[1,-1],[-1,1],[-1,-1]],ST=(s)=>(i,j)=>caStone(i,j,s),I=arM(1,1);
  // ---- the enclosure wall: a rounded parapet with a coping and lanterns (solid as a ring of arena blocks underneath)
  caRev(0,0,[[33.75,G-0.05],[33.75,G+0.35],[33.68,G+0.35],[33.68,G+2.0]],0,TAU,(s,k)=>k===0?T.CA_LOW:k===1?T.CA_PALE:caStone(s,k,51),{ts:1.4,ao:y=>y<G+0.3?0.75:1});
  caAnn(0,0,33.55,35.75,G+2.0,0,TAU,T.CA_PALE,{ts:1.2,ao:0.6});caRev(0,0,[[33.55,G+2.0],[33.55,G+2.5]],0,TAU,T.CA_PALE,{ts:1});
  caAnn(0,0,33.55,35.75,G+2.5,0,TAU,T.CA_PALE,{ts:1.2});caRev(0,0,[[35.75,G+2.0],[35.75,G+2.5]],0,TAU,T.CA_PALE,{ts:1});
  caRev(0,0,caRows(35.6,35.6,G-3,G+2.0,1.5),0,TAU,(s,k)=>k<2?T.CA_LOW:caStone(s,k,52),{ts:1.5});
  for(let s=0;s<36;s++){const a=TAU*(s+0.5)/36,F=caFrame(a);if(Math.abs(Math.cos(a))>0.995)continue;caBox(F,34.4,34.9,-0.25,0.25,G+2.5,G+3.0,T.CA_PALE);
    const p=F.P(34.65,0,G+3.0);caCross(p[0],p[1],p[2],0.62,0.62,T.LANTERN,1);}
  // ---- the central plaza: a mosaic ring, the two-step octagonal dais with its sun-and-moon star, four columns with braziers
  caAnn(0,0,6.75,7.45,G+0.012,0,TAU,T.AR_MARBLE_D,{ts:1});caAnn(0,0,6.45,6.75,G+0.012,0,TAU,T.AR_MARBLE_G,{ts:1});
  {const oct=(a,b)=>[[a,b],[b,a],[-b,a],[-a,b],[-a,-b],[-b,-a],[b,-a],[a,-b]],prism=(P,y0,y1,top,side)=>{for(let k=0;k<8;k++){const p=P[k],q=P[(k+1)%8],L=Math.hypot(q[0]-p[0],q[1]-p[1]);
        caQ([[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]]],side,[0,0,Math.min(1,L/1.5),Math.min(1,(y1-y0))],y0<=G?[0.8,0.8,1,1]:1);caTri([0,y1,0],[p[0],y1,p[1]],[q[0],y1,q[1]],top);}};
    prism(oct(4,3),G-0.02,G+0.5,T.CA_FLAGS,T.CA_PALE);prism(oct(3.02,2.02),G+0.5,G+1.0,T.AR_MARBLE_W,T.CA_PALE);
    // the star: long rays to the four quarters, short ones between; the red side's rays are terracotta, the blue side's lapis
    const y=G+1.012;for(let k=0;k<16;k++){const a=TAU*k/16,long=!(k&1),R=long?2.75:1.75,w=TAU/32,c=Math.cos(a),col=long?(Math.abs(c)<0.2?T.AR_MARBLE_G:c<0?T.AR_MARBLE_R:T.AR_MARBLE_B):T.AR_MARBLE_D;
      caTri([Math.cos(a-w)*0.75,y,Math.sin(a-w)*0.75],[Math.cos(a)*R,y,Math.sin(a)*R],[Math.cos(a+w)*0.75,y,Math.sin(a+w)*0.75],col);}
    mDisc(I,0,0,0.8,y+0.002,T.AR_MARBLE_G,16);caAnn(0,0,2.55,2.7,y,0,TAU,T.AR_MARBLE_D,{segs:32});}
  for(const[sx,sz]of Q4){const m=arM(sx,sz);
    mBox(m,4.02,6.98,G-0.02,G+0.5,4.02,6.98,T.CA_PALE,{top:T.CA_FLAGS});mBox(m,4.9,6.1,G+0.5,G+0.85,4.9,6.1,T.CA_PALE);
    mRev(m,5.5,5.5,[[0.5,G+0.85],[0.44,G+1.05],[0.4,G+1.2],[0.36,G+5.3],[0.44,G+5.45]],0,TAU,(s,k)=>k===3?T.CA_A:T.CA_PALE,{segs:12,ts:1});
    mBox(m,4.98,6.02,G+5.45,G+5.85,4.98,6.02,T.CA_PALE);mRev(m,5.5,5.5,[[0.12,G+5.85],[0.42,G+6.1],[0.5,G+6.45]],0,TAU,T.AR_BRONZE,{segs:10,ts:1});
    mCross(m,5.5,G+6.0,5.5,0.75,0.75,T.LANTERN,0.4,1);}
  // ---- per quarter: cover walls, trees, crates, columns, shrubs
  for(const[sx,sz]of Q4){const m=arM(sx,sz);
    for(const M of[m,(u,y,v)=>[sx*v,y,sz*u]]){   // the second wall runs the other way (u and v swapped)   // low cover walls (2 high) ending in a heap of fallen stones
      mBox(M,10.0,13.0,G-0.02,G+0.3,3.02,3.98,T.CA_LOW);mBox(M,10.04,13.0,G+0.3,G+1.82,3.1,3.9,ST(53),{noTop:true,ao:y=>y<G+0.6?0.8:1});
      mBox(M,9.96,13.04,G+1.82,G+2.0,3.0,4.0,T.CA_PALE,{bottom:T.CA_PALE});
      mBox(M,13.0,13.95,G-0.02,G+0.5,3.05,3.95,T.CA_A,{top:T.CA_PALE});mRock(M,13.6,G,4.5,0.3,0.25,sx*3+sz,T.CA_A);mRock(M,14.3,G,3.3,0.25,0.2,sx*5+sz,T.CA_PALE);}
    // a tree: flared trunk, branches, a crown of leaves
    {const cu=18.5,cv=12.5,seed=(sx>0?1:2)+(sz>0?0:2);
      mRev(m,cu,cv,[[0.78,G-0.05],[0.52,G+0.6],[0.45,G+2.5],[0.36,G+4.6],[0.26,G+5.6]],0,TAU,T.AR_BARK,{segs:10,ts:1.2});
      const rr=mulberry32(900+seed);for(let b=0;b<6;b++){const a=b*TAU/6+rr(),y0=G+3.4+rr()*1.6,L=1.6+rr()*1.2;mBeam(m,[cu,y0,cv],[cu+Math.cos(a)*L,y0+0.9+rr()*0.8,cv+Math.sin(a)*L],0.2,T.AR_BARK);}
      mFoliage(m,cu,G+6.0,cv,2.5,46,700+seed,1.9);mFoliage(m,cu,G+7.4,cv,1.5,14,720+seed,1.6);}
    // barrels, hay and crates
    const barrel=(u,y,v)=>{mRev(m,u,v,[[0.4,y],[0.46,y+0.25],[0.48,y+0.49],[0.46,y+0.73],[0.4,y+0.98]],0,TAU,T.AR_STAVES,{segs:12,ts:1});
      for(const h of[0.1,0.3,0.68,0.88])mRev(m,u,v,[[0.44+(h>0.2&&h<0.8?0.035:0)+0.012,y+h],[0.44+(h>0.2&&h<0.8?0.035:0)+0.012,y+h+0.06]],0,TAU,T.CA_IRON,{segs:12,ts:1});
      mDisc(m,u,v,0.4,y+0.95,T.CA_WOOD,12);};
    const hay=(u,y,v)=>{mBox(m,u-0.48,u+0.48,y,y+0.92,v-0.48,v+0.48,T.AR_STRAW,{top:T.AR_STRAW_END});
      for(const d of[-0.22,0.22])mBox(m,u-0.49,u+0.49,y+0.002,y+0.925,v+d-0.03,v+d+0.03,T.AR_STAVES,{ts:1});};
    const crate=(u,y,v,h)=>mBox(m,u-0.47,u+0.47,y,y+h,v-0.47,v+0.47,T.AR_CRATE,{ts:1});
    barrel(20.5,G,5.5);hay(20.5,G+1,5.5);crate(20.5,G+1.92,5.5,0.55);barrel(20.5,G,6.5);barrel(21.5,G,5.5);crate(21.5,G,6.5,0.5);
    hay(8.5,G,24.5);barrel(8.5,G+0.92,24.5);crate(9.5,G,25.5,0.5);hay(8.5,G,25.5);hay(9.5,G,24.5);
    // ruined columns with a plinth of fallen blocks and a brazier
    for(const[pu,pv]of[[16.5,26.5],[27.5,12.5]]){mBox(m,pu-0.5,pu+0.5,G-0.02,G+0.4,pv-0.5,pv+0.5,T.CA_PALE);
      mRev(m,pu,pv,[[0.46,G+0.4],[0.4,G+0.6],[0.38,G+3.55]],0,TAU,(s,k)=>k===0?T.CA_PALE:T.CA_A,{segs:12,ts:1});
      mBox(m,pu-0.5,pu+0.5,G+3.55,G+4.0,pv-0.5,pv+0.5,T.CA_PALE);mRev(m,pu,pv,[[0.1,G+4.0],[0.36,G+4.25],[0.42,G+4.55]],0,TAU,T.AR_BRONZE,{segs:10,ts:1});
      mCross(m,pu,G+4.1,pv,0.7,0.7,T.LANTERN,0.3,1);
      for(const[du,dv]of[[1,0],[-1,0],[0,1],[0,-1]])mBox(m,pu+du-0.48,pu+du+0.48,G-0.02,G+0.5,pv+dv-0.48,pv+dv+0.48,T.CA_A,{top:T.CA_PALE});}
    // shrubs (two cells each)
    for(const[bu,bv]of[[24,16.5],[12,17.5]])for(const d of[-0.5,0.5])mFoliage(m,bu+d,G+0.6,bv,0.62,11,760+bu+d*4,0.95);
  }
  // ---- per side (the two players' sides): the pond with its bridge, the ruined gateway behind the start point
  for(const sx of[1,-1]){const m=arM(sx,1),cu=12.5;
    // rim stones round the water (left clear where the bridge lands)
    for(let k=0;k<26;k++){const a=TAU*k/26+0.1,u=cu+Math.cos(a)*3.75,v=Math.sin(a)*3.75;if(Math.abs(v)<2.3)continue;mRock(m,u,G,v,0.42+hash3(k,sx,0,742)*0.2,0.14+hash3(k,sx,1,742)*0.16,k*1.7+sx,T.AR_ROCK);}
    for(const[a,n]of[[1.2,5],[2.1,4],[-1.0,5],[-2.3,4]])for(let i=0;i<n;i++){const aa=a+(i-n/2)*0.09,d=3.05+hash3(i,n,sx,743)*0.4;mCross(m,cu+Math.cos(aa)*d,G-0.4,Math.sin(aa)*d,0.9,1.3+hash3(i,0,sx,744)*0.5,T.AR_REED,aa*3);}
    for(const[pu,pv,s]of[[cu-1.6,2.6,0.8],[cu+1.2,-2.7,0.7],[cu+2.4,2.2,0.6],[cu-2.4,-2.0,0.65],[cu+0.3,2.85,0.5]]){const y=G-0.085,r=s/2,a=pu*1.3;
      caQ([m(pu-r*Math.cos(a)+r*Math.sin(a),y,pv-r*Math.sin(a)-r*Math.cos(a)),m(pu+r*Math.cos(a)+r*Math.sin(a),y,pv+r*Math.sin(a)-r*Math.cos(a)),m(pu+r*Math.cos(a)-r*Math.sin(a),y,pv+r*Math.sin(a)+r*Math.cos(a)),m(pu-r*Math.cos(a)-r*Math.sin(a),y,pv-r*Math.sin(a)+r*Math.cos(a))],T.AR_LILY,[0,0,1,1],1);}
    // the bridge: plank deck, beams, posts in the water, a railing on both sides
    {const u0=cu-3.7,u1=cu+3.7;mBox(m,u0,u1,G-0.22,G,-2,2,T.CA_WOOD,{ts:1,bottom:T.CA_WOOD});
      for(const v of[-1.85,1.85])mBox(m,u0-0.1,u1+0.1,G-0.5,G-0.22,v-0.13,v+0.13,T.AR_STAVES,{bottom:T.AR_STAVES});
      for(let u=u0+0.4;u<=u1;u+=2.25)for(const v of[-1.6,1.6])mBox(m,u-0.13,u+0.13,G-2.2,G-0.22,v-0.13,v+0.13,T.CA_WOOD);
      const r0=cu-2.5,r1=cu+2.5;for(const v of[-1.5,1.5]){for(let u=r0+0.1;u<=r1;u+=1.25)mBox(m,u-0.08,u+0.08,G,G+1.0,v-0.08,v+0.08,T.CA_WOOD);
        mBox(m,r0,r1,G+0.92,G+1.06,v-0.1,v+0.1,T.CA_WOOD);mBox(m,r0,r1,G+0.5,G+0.58,v-0.05,v+0.05,T.CA_WOOD);}}
    // the ruined gateway: two piers carrying a lintel, broken outer piers, a fallen drum
    mBox(m,27.04,27.96,G-0.02,G+3.7,2.04,2.96,ST(54),{noTop:true,ao:y=>y<G+0.5?0.8:1});mBox(m,27.04,27.96,G-0.02,G+3.7,-2.96,-2.04,ST(54),{noTop:true,ao:y=>y<G+0.5?0.8:1});
    mBox(m,26.98,28.02,G+3.7,G+4.0,1.98,3.02,T.CA_PALE);mBox(m,26.98,28.02,G+3.7,G+4.0,-3.02,-1.98,T.CA_PALE);
    mBox(m,27.0,28.0,G+4.0,G+4.82,-3.05,3.05,ST(55),{noTop:true,bottom:T.CA_A});mBox(m,26.92,28.08,G+4.82,G+5.0,-3.12,3.12,T.CA_PALE);
    for(const sv of[1,-1]){const v0=sv>0?3:-4;mBox(m,27.06,27.94,G-0.02,G+2.0,v0+0.06,v0+0.94,ST(56),{top:T.CA_A});mBox(m,27.1,27.9,G+2.0,G+2.5,v0+0.1,v0+0.8,T.CA_A,{top:T.CA_PALE});}
    mRock(m,29.4,G,1.6,0.5,0.32,sx*7,T.CA_PALE);mRock(m,25.8,G,-3.8,0.35,0.22,sx*9,T.CA_A);
  }
  // ---- the two timber watchtowers (north and south) on their stone stairs
  for(const sz of[1,-1]){const m=arM(1,sz);
    // stairs: four big stone steps between low cheek walls
    for(let k=0;k<4;k++){mBox(m,-1,1,G-0.02,G+1+k,15+k,16+k,ST(57+k),{top:T.CA_PALE,ao:y=>y<G+0.4?0.82:1});
      for(const su of[1,-1])mBox(m,su>0?1:-2,su>0?2:-1,G-0.02,G+0.5+k,15+k,16+k,T.CA_A,{top:T.CA_PALE});}
    // stone footings, posts, knee braces, the deck with its joists, a plank breastwork, a hipped shingle roof
    const posts=[[1.5,19.5],[-1.5,19.5],[1.5,22.5],[-1.5,22.5]];
    const D=G+4,RF=G+7;
    for(const[pu,pv]of posts){mBox(m,pu-0.5,pu+0.5,G-0.02,G+0.6,pv-0.5,pv+0.5,T.CA_A,{top:T.CA_PALE});mBox(m,pu-0.3,pu+0.3,G+0.6,RF,pv-0.3,pv+0.3,T.AR_BARK,{ts:1.5});}
    for(const[pu,pv]of posts){const du=pu>0?-1:1,dv=pv>21?-1:1;mBeam(m,[pu,D-2.0,pv+dv*0.25],[pu,D-0.95,pv+dv*1.15],0.16,T.CA_WOOD);mBeam(m,[pu+du*0.25,D-2.0,pv],[pu+du*1.15,D-0.95,pv],0.16,T.CA_WOOD);
      mBeam(m,[pu,RF-1.2,pv+dv*0.25],[pu,RF-0.15,pv+dv*1.1],0.14,T.CA_WOOD);mBeam(m,[pu+du*0.25,RF-1.2,pv],[pu+du*1.1,RF-0.15,pv],0.14,T.CA_WOOD);}
    mBox(m,-2,2,D-0.65,D,19,23,T.CA_WOOD,{ts:1,bottom:T.CA_WOOD});
    for(const v of[19.25,21,22.75])mBox(m,-2.02,2.02,D-1.0,D-0.65,v-0.17,v+0.17,T.AR_STAVES,{bottom:T.AR_STAVES});
    for(const u of[-1.75,1.75])mBox(m,u-0.17,u+0.17,D-1.0,D-0.65,19,23,T.AR_STAVES,{bottom:T.AR_STAVES});
    for(const su of[1,-1]){const u=su*1.06;mBox(m,su>0?u:u-0.12,su>0?u+0.12:u,D,D+1.05,19.0,22.94,T.CA_WOOD,{ts:1});}
    mBox(m,-1.06,1.06,D,D+1.05,22.0,22.12,T.CA_WOOD,{ts:1});
    {const y0=RF,y1=RF+2.6,e=[[-2.45,18.55],[2.45,18.55],[2.45,23.45],[-2.45,23.45]],ap=[[-0.3,21],[0.3,21]];
      mBox(m,-2.1,2.1,RF-0.2,RF,18.9,23.1,T.AR_STAVES,{bottom:T.CA_WOOD});
      caQ([m(e[0][0],y0,e[0][1]),m(e[1][0],y0,e[1][1]),m(ap[1][0],y1,ap[1][1]),m(ap[0][0],y1,ap[0][1])],T.AR_SHINGLE,[0,0,1,1],1);
      caQ([m(e[2][0],y0,e[2][1]),m(e[3][0],y0,e[3][1]),m(ap[0][0],y1,ap[0][1]),m(ap[1][0],y1,ap[1][1])],T.AR_SHINGLE,[0,0,1,1],1);
      caTri(m(e[1][0],y0,e[1][1]),m(e[2][0],y0,e[2][1]),m(ap[1][0],y1,ap[1][1]),T.AR_SHINGLE);caTri(m(e[3][0],y0,e[3][1]),m(e[0][0],y0,e[0][1]),m(ap[0][0],y1,ap[0][1]),T.AR_SHINGLE);
      mBeam(m,[-0.35,y1+0.02,21],[0.35,y1+0.02,21],0.14,T.CA_WOOD);mBeam(m,[0,y1,21],[0,y1+1.6,21],0.08,T.CA_IRON);
      caCloth(m(0.04,y1+1.55,21),[0,0,sz],[0,-1,0],[1,0,0],1.3,0.55,T.CA_PURPLE,{flag:true,amp:0.12,cell:0.45});
      const lp=m(0,RF-1.0,21);caCross(lp[0],RF-0.7,lp[2],0.08,0.5,T.CA_IRON);caCross(lp[0],lp[1],lp[2],0.65,0.65,T.LANTERN,1);}
  }
  // ---- tufts of grass and flowers wherever the turf is open
  {const S=new Map();for(let cx=-3;cx<=2;cx++)for(let cz=-3;cz<=2;cz++){const c={cx,cz,blocks:new Uint16Array(CS*CS*H)};World.prototype.genArena.call(world,c);S.set(cx+','+cz,c.blocks);}
    const at=(x,y,z)=>{const b=S.get((x>>4)+','+(z>>4));return b?b[bidx(x&15,y,z&15)]:0;};
    for(let wz=-34;wz<34;wz++)for(let wx=-34;wx<34;wx++){const r=Math.hypot(wx+0.5,wz+0.5);if(r>33.2||r<8.6)continue;const t=at(wx,G-1,wz);
      if((t!==B.AR_TURF&&t!==B.AR_TURF2)||at(wx,G,wz)!==0)continue;const h=hash3(wx,7,wz,745),n=h<0.35?1:h<0.85?2:3;
      for(let k=0;k<n;k++){const u=wx+0.15+hash3(wx,k,wz,746)*0.7,v=wz+0.15+hash3(wx,k,wz,747)*0.7,s=0.42+hash3(wx,k,wz,748)*0.35,q=hash3(wx,k,wz,749);
        mCross(I,u,G-0.02,v,s*1.15,s,q<0.1?T.AR_FLOWERS:q<0.45?T.AR_TUFT_B:T.AR_TUFT_A,q*Math.PI*7);}}}
}
