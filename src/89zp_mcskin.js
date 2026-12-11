// ================================================================ skins read from a picture, kept whole: the Minecraft layout itself
// A picture's skin is kept as its own 64×64 texture (V.mc): every face of every part, and the second layer (hat, hood,
// jacket, sleeves, trousers) as a shell of its own, a little bigger than the body (half a pixel round the head, a quarter
// round the rest) — where the picture is see-through, so is the shell, and the body shows through it or nothing at all.
// The flat pictures (front, back, sides, tops) are still made from it for the cards and the painter.
// Parts in the layout: [name, u, v, width, height, depth, layer]
function cskMCParts(slim){const aw=slim?3:4;return[
  ['head',0,0,8,8,8,0],['heado',32,0,8,8,8,1],['body',16,16,8,12,4,0],['bodyo',16,32,8,12,4,1],
  ['ra',40,16,aw,12,4,0],['rao',40,32,aw,12,4,1],['la',32,48,aw,12,4,0],['lao',48,48,aw,12,4,1],
  ['rl',0,16,4,12,4,0],['rlo',0,32,4,12,4,1],['ll',16,48,4,12,4,0],['llo',0,48,4,12,4,1]];}
// a box's faces inside its part, in the order the model draws them [+x right side, -x left side, top, bottom, back, front],
// with how each is turned (1: left↔right, 2: top↔bottom): the top is seen from above with the back at its top
const cskMCFaceRects=(w,h,d)=>[[0,d,d,h,0],[d+w,d,d,h,0],[d,0,w,d,3],[d+w,0,w,d,1],[2*d+w,d,w,h,0],[d,d,w,h,0]];
const CSK_MCM={};
function cskMCMask(slim){const k=slim?'s':'c';if(CSK_MCM[k])return CSK_MCM[k];const m=new Uint8Array(4096);
  for(const[n,u,v,w,h,d,ly]of cskMCParts(slim))for(const[x0,y0,fw,fh]of cskMCFaceRects(w,h,d))for(let y=0;y<fh;y++)for(let x=0;x<fw;x++)m[(v+y0+y)*64+u+x0+x]=ly+1;
  return CSK_MCM[k]=m;}
// where each pixel of the flat pictures comes from: [picture, x, y, body x, body y, second-layer x, second-layer y]
const CSK_MCMAPS={};
function cskMCMap(slim){const key=slim?'s':'c';if(CSK_MCMAPS[key])return CSK_MCMAPS[key];const L=[],aw=slim?3:4;
  const cp=(k,dx,dy,w,h,bx,by,ox,oy,sw)=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++){let sx=x;if(sw&&sw!==w)sx=clamp(Math.round((x+0.5)*sw/w-0.5),0,sw-1);L.push([k,dx+x,dy+y,bx+sx,by+y,ox+sx,oy+y]);}};
  cp('F',4,0,8,8,8,8,40,8);cp('F',4,8,8,12,20,20,20,36);cp('F',0,8,4,12,44,20,44,36,aw);cp('F',12,8,4,12,36,52,52,52,aw);cp('F',4,20,4,12,4,20,4,36);cp('F',8,20,4,12,20,52,4,52);
  cp('B',4,0,8,8,24,8,56,8);cp('B',4,8,8,12,32,20,32,36);cp('B',0,8,4,12,slim?43:44,52,slim?59:60,52,aw);cp('B',12,8,4,12,slim?51:52,20,slim?51:52,36,aw);cp('B',4,20,4,12,28,52,12,52);cp('B',8,20,4,12,12,20,12,36);
  cp('S',0,0,8,8,0,8,32,8);cp('S',2,8,4,12,40,20,40,36);cp('S',2,20,4,12,0,20,0,36);
  cp('L',0,0,8,8,16,8,48,8);cp('L',2,8,4,12,slim?39:40,52,slim?55:56,52);cp('L',2,20,4,12,24,52,8,52);
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){L.push(['T',c,r,15-c,7-r,47-c,7-r]);L.push(['T',8+c,r,23-c,r,55-c,r]);}
  return CSK_MCMAPS[key]=L;}
// the flat pictures of a texture: 'c' the two layers together, 0 the body only, 1 the second layer only (see-through where empty)
function cskMCViews(mc,slim,mode){const V=cskBlank();V.L=new Uint8ClampedArray(8*32*4);V.T=new Uint8ClampedArray(16*8*4);if(slim)V.slim=true;
  const at=(x,y)=>{const i=(y*64+x)*4;return mc[i+3]>=128?[mc[i],mc[i+1],mc[i+2]]:null;};
  for(const[k,x,y,bx,by,ox,oy]of cskMCMap(slim)){let c;if(mode===1)c=at(ox,oy);else{c=at(bx,by)||[0,0,0];if(mode!==0){const o=at(ox,oy);if(o)c=o;}}if(c)cskSet(V,k,x,y,c);}
  return V;}
function cskMCFull(mc,slim){const V=cskMCViews(mc,slim,'c');V.mc=mc;return V;}
// the painter's changes go back into the texture (only the pixels that changed, so a 3-pixel arm drawn 4 wide keeps the stroke)
function cskMCWrite(mc,slim,mode,V){const V0=cskMCViews(mc,slim,mode);
  for(const[k,x,y,bx,by,ox,oy]of cskMCMap(slim)){const a=cskGet(V,k,x,y),b=cskGet(V0,k,x,y);if((a?a.join():'')===(b?b.join():''))continue;
    const X=mode===1?ox:bx,Y=mode===1?oy:by,i=(Y*64+X)*4;if(a){mc[i]=a[0];mc[i+1]=a[1];mc[i+2]=a[2];mc[i+3]=255;}else if(mode===1)mc[i+3]=0;}}
// a picture (64×64, or the old 64×32) → the texture, the way the game itself reads skins: the body always solid, the second
// layer see-through where it is empty; old skins get their left arm and leg from the right ones (mirrored)
function cskMCFromImage(data,W,H){const legacy=H*2===W,mc=new Uint8ClampedArray(64*64*4);mc.set(legacy?data.subarray(0,64*32*4):data.subarray(0,64*64*4));
  if(legacy){const R=[[4,16,16,32,4,4],[8,16,16,32,4,4],[0,20,24,32,4,12],[4,20,16,32,4,12],[8,20,8,32,4,12],[12,20,16,32,4,12],[44,16,-8,32,4,4],[48,16,-8,32,4,4],[40,20,0,32,4,12],[44,20,-8,32,4,12],[48,20,-16,32,4,12],[52,20,-8,32,4,12]];
    for(const[sx,sy,dx,dy,w,h]of R)for(let y=0;y<h;y++)for(let x=0;x<w;x++){const s=((sy+y)*64+sx+x)*4,d=((sy+dy+y)*64+sx+dx+(w-1-x))*4;for(let k=0;k<4;k++)mc[d+k]=mc[s+k];}}
  let opaque=true;for(let i=3;i<mc.length;i+=4)if(mc[i]<128){opaque=false;break;}
  const px=(x,y)=>{const i=(y*64+x)*4;return[mc[i],mc[i+1],mc[i+2],mc[i+3]];};
  // a picture with no see-through pixel at all (a JPEG, a copy with a background): the corner the layout never uses shows that background
  const bg=opaque?px(2,2):null,clear=c=>c[3]<8||(!!bg&&Math.abs(c[0]-bg[0])+Math.abs(c[1]-bg[1])+Math.abs(c[2]-bg[2])<48);
  let slim=false;if(!legacy){let n=0,m=0;for(let y=20;y<32;y++)for(const x of[54,55])if(clear(px(x,y)))n++;for(let y=16;y<20;y++)for(const x of[50,51])if(clear(px(x,y)))m++;slim=n>=22&&m>=6;}
  // the hat: an old skin whose hat area has no see-through pixel has no hat (the game's own rule), and a hat of one solid colour is not one either
  let hatOK=true;{const c0=px(40,8);let clr=false,same=true;for(let y=0;y<16;y++)for(let x=32;x<64;x++){const c=px(x,y);if(clear(c))clr=true;if(y>=8&&(c[3]<250||c[0]!==c0[0]||c[1]!==c0[1]||c[2]!==c0[2]))same=false;}
    if((legacy&&!clr)||same)hatOK=false;}
  const mask=cskMCMask(slim);
  for(let i=0;i<4096;i++){const o=i*4,ly=mask[i];if(!ly){mc[o]=mc[o+1]=mc[o+2]=mc[o+3]=0;continue;}
    if(ly===1){mc[o+3]=255;continue;}
    const y=i>>6;if((y<16&&!hatOK)||clear([mc[o],mc[o+1],mc[o+2],mc[o+3]])||mc[o+3]<128){mc[o]=mc[o+1]=mc[o+2]=mc[o+3]=0;}else mc[o+3]=255;}
  return{mc,slim};}
function cskQuantizeArr(a,max){const cnt=new Map();for(let i=0;i<a.length;i+=4)if(a[i+3]>=128){const c=a[i]<<16|a[i+1]<<8|a[i+2];cnt.set(c,(cnt.get(c)||0)+1);}
  if(cnt.size<=max)return;let boxes=[[...cnt.entries()].map(([c,n])=>[c>>16&255,c>>8&255,c&255,n])];
  const span=b=>{let r=[255,255,255,0,0,0];for(const p of b)for(let j=0;j<3;j++){r[j]=Math.min(r[j],p[j]);r[j+3]=Math.max(r[j+3],p[j]);}return r;};
  while(boxes.length<max){let bi=-1,bs=0,bc=0;for(let i=0;i<boxes.length;i++){const b=boxes[i];if(b.length<2)continue;const r=span(b);for(let j=0;j<3;j++){const w=(r[j+3]-r[j])*(j===1?1.2:1);if(w>bs){bs=w;bi=i;bc=j;}}}
    if(bi<0)break;const b=boxes[bi].sort((p,q)=>p[bc]-q[bc]);let tot=0;for(const p of b)tot+=p[3];let acc=0,cut=1;for(let i=0;i<b.length-1;i++){acc+=b[i][3];if(acc*2>=tot){cut=i+1;break;}}boxes.splice(bi,1,b.slice(0,cut),b.slice(cut));}
  const to=new Map();for(const b of boxes){let n=0,r=0,g=0,bb=0;for(const p of b){n+=p[3];r+=p[0]*p[3];g+=p[1]*p[3];bb+=p[2]*p[3];}const avg=[Math.round(r/n),Math.round(g/n),Math.round(bb/n)];for(const p of b)to.set(p[0]<<16|p[1]<<8|p[2],avg);}
  for(let i=0;i<a.length;i+=4)if(a[i+3]>=128){const m=to.get(a[i]<<16|a[i+1]<<8|a[i+2]);if(m){a[i]=m[0];a[i+1]=m[1];a[i+2]=m[2];}}}
// ---- saved form v4: [4, flags (1 thin arms), colours, palette, then the 64×64 indices packed: a byte under 128 = that many+1 values
// follow as they are, 128 and up = the next value repeated (byte-125) times]
function cskPack(a){const o=[],n=a.length;let i=0;
  while(i<n){let r=1;while(i+r<n&&r<130&&a[i+r]===a[i])r++;if(r>=3){o.push(125+r,a[i]);i+=r;continue;}
    const s=i;while(i<n&&i-s<128){let rr=1;while(i+rr<n&&rr<3&&a[i+rr]===a[i])rr++;if(rr>=3)break;i++;}o.push(i-s-1);for(let k=s;k<i;k++)o.push(a[k]);}
  return o;}
function cskUnpack(s,p,n){const a=new Uint8Array(n);let i=0;while(i<n&&p<s.length){const c=s.charCodeAt(p++);if(c<128){for(let k=0;k<=c;k++){if(i>=n||p>=s.length)break;a[i++]=s.charCodeAt(p++);}}
  else{if(p>=s.length)return null;const v=s.charCodeAt(p++),r=c-125;for(let k=0;k<r&&i<n;k++)a[i++]=v;}}return i<n?null:a;}
function cskEncodeMC(V){const mc=V.mc,mask=cskMCMask(V.slim),pal=[],map=new Map(),idx=new Uint8Array(4096);
  for(let i=0;i<4096;i++){const o=i*4;if(!mask[i]||mc[o+3]<128)continue;const c=(mc[o]<<16)|(mc[o+1]<<8)|mc[o+2];let j=map.get(c);
    if(j===undefined){if(pal.length<250){pal.push(c);j=pal.length;map.set(c,j);}else{let bd=1e9;for(let q=0;q<pal.length;q++){const p=pal[q],d=Math.abs((p>>16)-(c>>16))+Math.abs((p>>8&255)-(c>>8&255))+Math.abs((p&255)-(c&255));if(d<bd){bd=d;j=q+1;}}}}
    idx[i]=j;}
  const out=[4,V.slim?1:0,pal.length];for(const c of pal)out.push(c>>16&255,c>>8&255,c&255);for(const b of cskPack(idx))out.push(b);
  let s='';for(const b of out)s+=String.fromCharCode(b);return btoa(s);}
function cskDecodeMC(s){const fl=s.charCodeAt(1),np=s.charCodeAt(2);let p=3;const pal=[];for(let i=0;i<np;i++){if(p+2>=s.length)return null;pal.push([s.charCodeAt(p),s.charCodeAt(p+1),s.charCodeAt(p+2)]);p+=3;}
  const idx=cskUnpack(s,p,4096);if(!idx)return null;const mc=new Uint8ClampedArray(4096*4);
  for(let i=0;i<4096;i++){const v=idx[i];if(!v)continue;if(v>np)return null;const c=pal[v-1],o=i*4;mc[o]=c[0];mc[o+1]=c[1];mc[o+2]=c[2];mc[o+3]=255;}
  return cskMCFull(mc,!!(fl&1));}
{const _e=cskEncode;cskEncode=function(V){return V&&V.mc?cskEncodeMC(V):_e(V);};
 const _d=cskDecode;cskDecode=function(str){try{if(typeof str==='string'&&str.length<=6000){const s=atob(str);if(s.charCodeAt(0)===4)return cskDecodeMC(s);}}catch(e){return null;}return _d(str);};
 const _c=cskClone;cskClone=function(V){const o=_c(V);if(V.mc)o.mc=V.mc.slice();return o;};}
// ---- the texture in the atlas: each part copied into its own tiles (16 a skin), faces never across two tiles
MODHOOK.tex.push(()=>{for(const slot of CSK.slots){const st=SKIN_TILES[slot];st.mcT=[];for(let i=0;i<16;i++)st.mcT.push(nt('CSKMC'+slot+'_'+i));}});
function cskPaintMC(st,V){if(!st)return;if(!V||!V.mc||!st.mcT){delete st.mcf;return;}
  const mc=V.mc,mcf={};let ti=0;
  for(const[name,u,v,w,h,d,ly]of cskMCParts(V.slim)){const RW=2*d+2*w,RH=d+h,n=Math.ceil(RW/16),tiles=st.mcT.slice(ti,ti+n);ti+=n;
    // the body's tiles: the unused corners take the part's own colour (so a far-off, blurred look never has holes); the shell's stay clear
    let r=0,g=0,b=0,k=0,any=false;for(const[x0,y0,fw,fh]of cskMCFaceRects(w,h,d))for(let y=0;y<fh;y++)for(let x=0;x<fw;x++){const o=((v+y0+y)*64+u+x0+x)*4;if(mc[o+3]>=128){r+=mc[o];g+=mc[o+1];b+=mc[o+2];k++;any=true;}}
    const fill=ly?[0,0,0,0]:[k?r/k:120,k?g/k:120,k?b/k:120,255];
    for(const t of tiles){const tx=(t%TPR)*16,ty=Math.floor(t/TPR)*16;for(let y=0;y<16;y++)for(let x=0;x<16;x++){const i=((ty+y)*AT+tx+x)*4;ATLAS[i]=fill[0];ATLAS[i+1]=fill[1];ATLAS[i+2]=fill[2];ATLAS[i+3]=fill[3];}}
    const put=(t,lx,ly2,sx,sy)=>{const tx=(t%TPR)*16+lx,ty=Math.floor(t/TPR)*16+ly2,s=(sy*64+sx)*4,i=(ty*AT+tx)*4;if(!ly||mc[s+3]>=128){ATLAS[i]=mc[s];ATLAS[i+1]=mc[s+1];ATLAS[i+2]=mc[s+2];ATLAS[i+3]=255;}};
    const faces=[];let spare=RW%16;   // a face that would cross from one tile into the next moves to the free end of the last tile
    for(const[x0,y0,fw,fh,flip]of cskMCFaceRects(w,h,d)){let tIdx=Math.floor(x0/16),lx=x0%16,ly2=y0;
      if(Math.floor((x0+fw-1)/16)!==tIdx){tIdx=n-1;lx=spare;ly2=0;spare+=fw;}
      for(let y=0;y<fh;y++)for(let x=0;x<fw;x++)put(tiles[tIdx],lx+x,ly2+y,u+x0+x,v+y0+y);
      faces.push([tiles[tIdx],lx,ly2,fw,fh,flip]);}
    mcf[name]=ly&&!any?null:faces;}
  st.mcf=mcf;st.geo=V.slim?HG_ALEX:undefined;if(typeof CSK!=='undefined')CSK.dirty=true;}
{const _p=cskPaintSlot;cskPaintSlot=function(slot,V){_p(slot,V);cskPaintMC(SKIN_TILES[slot],V);};}
// a box whose faces each show a piece of a tile: [tile, x, y, w, h, turn] in tile pixels (null: the face is not drawn);
// vA..vB: the part of the height the sides show (a thigh shows the top two thirds of the leg, a shin the rest)
function pushBoxF(buf,M,x0,y0,z0,x1,y1,z1,F,shMul,sk,bl,vA,vB){
  buf.ensure(24);const X=[x0,x1],Y=[y0,y1],Z=[z0,z1],a=vA==null?0:vA,b=vB==null?1:vB;
  for(let f=0;f<6;f++){const q=F[f];if(!q)continue;const fd=FACES[f],base=buf.nv,side=f!==2&&f!==3;
    for(let v=0;v<4;v++){const p=fd.v[v],x=X[p[0]],y=Y[p[1]],z=Z[p[2]];let uu=QUV[v][0],vv=QUV[v][1];if(side)vv=a+(b-a)*vv;if(q[5]&1)uu=1-uu;if(q[5]&2)vv=1-vv;
      buf.vert(M[0]*x+M[1]*y+M[2]*z+M[3],M[4]*x+M[5]*y+M[6]*z+M[7],M[8]*x+M[9]*y+M[10]*z+M[11],q[0],(q[1]+0.02+uu*(q[3]-0.04))/16,(q[2]+0.02+vv*(q[4]-0.04))/16,shMul,sk,bl);}
    buf.quad(base,false);}}
const cskInfl=(b,d)=>[b[0]-d,b[1]-d,b[2]-d,b[3]+d,b[4]+d,b[5]+d];
// a part and its shell; a limb in two pieces (above and below the knee or elbow), the shell's inner ends left open
function mcPart(buf,M,box,F,O,d,sh,sk,bl){pushBoxF(buf,M,...box,F,sh,sk,bl);if(O)pushBoxF(buf,M,...cskInfl(box,d),O,sh,sk,bl);}
function mcLimb(buf,Mu,Ml,bu,bd,F,O,tv,sv,sh,sk,bl){pushBoxF(buf,Mu,...bu,F,sh,sk,bl,0,tv);pushBoxF(buf,Ml,...bd,F,sh,sk,bl,sv,1);
  if(O){pushBoxF(buf,Mu,...cskInfl(bu,0.25),[O[0],O[1],O[2],null,O[4],O[5]],sh,sk,bl,0,tv);pushBoxF(buf,Ml,...cskInfl(bd,0.25),[O[0],O[1],null,O[3],O[4],O[5]],sh,sk,bl,sv,1);}}
// ---- the 3D look on the skin screens, with the shell (its inside shows through the see-through parts)
function cskMCCanvas(V){if(V._mcc&&V._mcv===V.mc)return V._mcc;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),im=g.createImageData(64,64);im.data.set(V.mc);g.putImageData(im,0,0);
  try{Object.defineProperty(V,'_mcc',{value:c,writable:true,configurable:true,enumerable:false});Object.defineProperty(V,'_mcv',{value:V.mc,writable:true,configurable:true,enumerable:false});}catch(e){}return c;}
function cskDraw3DMC(cv,V,turn){const g=cv.getContext('2d'),W=cv.width,H=cv.height;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.imageSmoothingEnabled=false;
  const src=cskMCCanvas(V),P={};for(const p of cskMCParts(V.slim))P[p[0]]=p;
  const face=(name,fi)=>{const[n,u,v,w,h,d]=P[name],R=cskMCFaceRects(w,h,d)[fi],c=document.createElement('canvas');c.width=R[2];c.height=R[3];const q=c.getContext('2d');q.imageSmoothingEnabled=false;
    q.translate(R[4]&1?R[2]:0,R[4]&2?R[3]:0);q.scale(R[4]&1?-1:1,R[4]&2?-1:1);q.drawImage(src,u+R[0],v+R[1],R[2],R[3],0,0,R[2],R[3]);return c;};
  const aw=V.slim?3:4,boxes=[['ll',-4,0,-2,0,12,2],['rl',0,0,-2,4,12,2],['body',-4,12,-2,4,24,2],['la',-4-aw,12,-2,-4,24,2],['ra',4,12,-2,4+aw,24,2],['head',-4,24,-4,4,32,4]];
  const a=[0.62,-0.62,Math.PI-0.62,Math.PI+0.62][turn&3],ca=Math.cos(a),sa=Math.sin(a),s=Math.min(W/26,H/46),ox=W/2,oy=H-s*5;
  const Pp=(x,y,z)=>{const rx=x*ca-z*sa,rz=x*sa+z*ca;return[ox-rx*s,oy-y*s+rz*s*0.28];},depth=(x,y,z)=>x*sa+z*ca,quads=[];
  for(const[nm,bx0,by0,bz0,bx1,by1,bz1]of boxes)for(const shell of[0,1]){const name=shell?nm+'o':nm;if(shell&&!cskMCAny(V,name))continue;const d=shell?(nm==='head'?0.5:0.25):0;
    const x0=bx0-d,y0=by0-d,z0=bz0-d,x1=bx1+d,y1=by1+d,z1=bz1+d;
    const L=[[5,[x1,y1,z0],[x0,y1,z0],[x1,y0,z0],[0,0,-1]],[4,[x0,y1,z1],[x1,y1,z1],[x0,y0,z1],[0,0,1]],[0,[x1,y1,z1],[x1,y1,z0],[x1,y0,z1],[1,0,0]],[1,[x0,y1,z0],[x0,y1,z1],[x0,y0,z0],[-1,0,0]],[2,[x0,y1,z0],[x1,y1,z0],[x0,y1,z1],[0,1,0]]];
    for(const[fi,o,u,v,n]of L){const nz=n[0]*sa+n[2]*ca;if(!shell&&n[1]===0&&nz>-0.05)continue;
      quads.push({img:face(name,fi),o,u,v,d:depth((x0+x1)/2+n[0]*(x1-x0)/2,(y0+y1)/2,(z0+z1)/2+n[2]*(z1-z0)/2)-(n[1]?0.01:0)-(shell?0.001:0)});}}
  quads.sort((p,q)=>q.d-p.d);
  for(const q of quads){const O=Pp(...q.o),U=Pp(...q.u),V2=Pp(...q.v),w=q.img.width,h=q.img.height;g.setTransform((U[0]-O[0])/w,(U[1]-O[1])/w,(V2[0]-O[0])/h,(V2[1]-O[1])/h,O[0],O[1]);g.drawImage(q.img,0,0);}
  g.setTransform(1,0,0,1,0,0);}
function cskMCAny(V,name){const p=cskMCParts(V.slim).find(q=>q[0]===name);if(!p)return false;const[n,u,v,w,h,d]=p;
  for(const[x0,y0,fw,fh]of cskMCFaceRects(w,h,d))for(let y=0;y<fh;y++)for(let x=0;x<fw;x++)if(V.mc[((v+y0+y)*64+u+x0+x)*4+3]>=128)return true;return false;}
{const _d3=cskDraw3D;cskDraw3D=function(cv,V,turn){if(V&&V.mc)return cskDraw3DMC(cv,V,turn);return _d3(cv,V,turn);};}

// ---- the painter with a texture skin: the body (1枚目) and the shell (2枚目) are painted one at a time, the shell with an eraser
// for see-through pixels (the body faintly underneath to paint against); every stroke goes back into the texture
function skeLayerUI(){const on=!!(SKE&&SKE.mc),ly=$('ske-lay'),er=$('ske-erase');if(!ly||!er)return;ly.style.display=on?'':'none';er.style.display=on&&SKE.layer===1?'':'none';
  for(const b of ly.querySelectorAll('button'))b.classList.toggle('on',on&&+b.dataset.ly===SKE.layer);er.classList.toggle('on',SKE&&SKE.tool==='erase');}
function skeSetLayer(n){if(!SKE||!SKE.mc||SKE.layer===n)return;cskMCWrite(SKE.mc,SKE.slim,SKE.layer,SKE.V);SKE.layer=n;SKE.V=cskMCViews(SKE.mc,SKE.slim,n);
  SKE.under=n===1?cskMCViews(SKE.mc,SKE.slim,0):null;SKE.undo=[];SKE.redo=[];if(n===0&&SKE.tool==='erase')SKE.tool='pen';skeDraw();}
{const _o=openSkinEditor;openSkinEditor=function(o){_o(o);if(!SKE)return;
  if(!$('ske-lay')){const tl0=document.querySelector('#skined .ske-tools'),d=document.createElement('div');d.className='seg';d.id='ske-lay';d.style.cssText='margin:2px 0 6px;flex-wrap:wrap;justify-content:center';
    d.innerHTML='<button class="small" data-ly="0">1枚目（体）</button><button class="small" data-ly="1">2枚目（服・フード）</button>';tl0.before(d);
    for(const b of d.querySelectorAll('button'))b.onclick=()=>skeSetLayer(+b.dataset.ly);
    const tl=document.querySelector('#skined .ske-tools'),e=document.createElement('button');e.id='ske-erase';e.textContent='けしゴム';e.onclick=()=>{SKE.tool='erase';skeDraw();};tl.insertBefore(e,tl.children[3]||null);
    $('ske-tplgo').onclick=()=>{SKE.undo.push(cskClone(SKE.V));SKE.redo=[];SKE.mc=null;SKE.layer=0;SKE.under=null;if(SKE.tool==='erase')SKE.tool='pen';SKE.V=cskFromPreset(+$('ske-tpl').value);skeDraw();};}
  const V=SKE.V;SKE.mc=V&&V.mc?V.mc.slice():null;SKE.slim=!!(V&&V.slim);SKE.layer=0;SKE.under=null;if(SKE.mc)SKE.V=cskMCViews(SKE.mc,SKE.slim,0);skeDraw();};}
{const _dot=skeDot;skeDot=function(x,y){if(SKE&&SKE.tool==='erase'){if(!SKE.mc||SKE.layer!==1)return;const c=SKE.col;SKE.col=null;try{_dot(x,y);}finally{SKE.col=c;}return;}_dot(x,y);};}
{const _dr=skeDraw;skeDraw=function(){if(SKE&&SKE.mc){cskMCWrite(SKE.mc,SKE.slim,SKE.layer,SKE.V);SKE.V=cskMCViews(SKE.mc,SKE.slim,SKE.layer);if(SKE.layer===1)SKE.under=cskMCViews(SKE.mc,SKE.slim,0);}
  _dr();if(SKE&&SKE.mc)cskDraw3D($('ske-3d'),{mc:SKE.mc,slim:SKE.slim},SKE.turn);skeLayerUI();};}
{const _sv=skeSave;skeSave=function(){if(!SKE||!SKE.mc)return _sv();cskMCWrite(SKE.mc,SKE.slim,SKE.layer,SKE.V);const keep=SKE.V;SKE.V=cskMCFull(SKE.mc.slice(),SKE.slim);const r=_sv();
  const el=document.getElementById('skined');if(SKE&&el&&!el.classList.contains('hidden'))SKE.V=cskMCViews(SKE.mc,SKE.slim,SKE.layer);return r;};}
