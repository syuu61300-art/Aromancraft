// ================================================================ スキン — paint your own
// A painted skin is three pictures: the front (16×32), the back (16×32) and the right side (8×32), each part on the same
// grid as the model (head 8×8, body 8×12, arms and legs 4×12). Every face of the model gets its own atlas tile from them
// (the left side is the right side mirrored; tops, soles and the hidden sides of the body are filled in from the
// pictures). Your skins are kept in this browser and, where the page may write its data store, in your own private
// path there (data/users/<id>/skins), so the same link on another device has them too. In multiplayer a short hash
// travels with every position update and the pixels now and then (cskWire), so others see the painted skin too.
// The five templates are the original characters; any of them can be worn as it is or painted over.
const CSK_KEY='aro_skins',CSK_REMOTE=8,CSK_MAX=12,CSK_TEMPLATES=[0,1,2,3,4];
const CSK={d:null,slots:[],cache:new Map(),slotOf:new Map(),lru:[],dirty:false,own:'',ownHash:'',ownData:'',ref:null,dbOn:false,dbBusy:false,dbAgain:false,dbLast:''};
const CSK_FACES=['headF','headB','headSR','headSL','headT','headU','bodyF','bodyB','bodySR','bodySL','bodyT','armRF','armLF','armRB','armLB','armOR','armOL','armT','armU','legRF','legLF','legRB','legLB','legOR','legOL','legU'];
MODHOOK.tex.push(()=>{for(let s=0;s<1+CSK_REMOTE;s++){const t={cu:true};for(const f of CSK_FACES)t[f]=nt('CSK'+s+'_'+f);
  Object.assign(t,{armS:t.armOR,legS:t.legOR,headS:t.headSR,bodyS:t.bodySR});CSK.slots.push(SKIN_TILES.push(t)-1);}});
// where each part is painted (x, y, w, h) in the three pictures
// skins made from pictures that were sent in (read with the importer below: Minecraft layout, thin arms, the hood on the second layer)
const CSK_BUILTIN=[{n:'黒フード',d:'BAEpGxsbDw8PExMTFxcXGBgYCgoKHx8fQ0NDJSUlenp6MDAwKCgoXFxcGRkZERERDQ0NAAAAAwMDCAgICwsLEhISR0dHUlJSAQEBDg4OHBwca2trIiIiBQUFMTExHR0dcnJyFBQUJycnc3NzFRUVampqVFRUDAwMBwcHODg4hQCFAQcCAwIDAwIDAo0AAQEBgQADAQEAA4EAAAOOAAEBBIEDCQQBAwMCAwMCAwONAAEBBYEAAQUBlQAHAQEEAwMEAQGAAgEDA4ACrQABAQSBAwEEAYUDrQAJAQEEAwMEAQEDA4EGAQMDrQABAQSBAwEEAYUGrQAHAQEEAwMEAQGFBq0AhQGFBqUAnwGRAIEBgQCAAQUHAQcHAQeHAQkHAQcHAQcBAQcBgQcnAQgHCAkICQgJCAkKCwwNDg8ODw4PDg8HDwEPDg8ICQgBAQcBBwcBB4cBOAcBBwcBBwEBEBARERAQAQEICQgJCAkICQgNCQsKDw4PDg8ODw4PAQ8QEAAAEBAIAQcBBwcBBwQEAYESEgEEBAcBBwcBBwEBEBAHBxAQAQGFAAUHBAcHBAeFABEBARAQDwgQEAEEBwQHBwQHAwODEhADAwcEBwcEBwQEBxAHBxAHBIQACQMDAQABAQABAwOFAA0HEAAAEAcAAwEDAQEDAYcTDwEDAQEDAQMDARABARABAwODAAEBAYAABAEAAAEBgwAPAwMBEAAAEAEDAgQCBAQCBIcGDwQCBAQCBAICBBAEBBAEAgKDAAEHB4MAAQcHgwABAgKDAAUCAgMCAwOLBgwDAwIDAgIDAgMDEAMClgAAA4EAAAOCAIURhQCFFAIGFQOBFQAGhQACBhQRgAKPAIURhQCFFAAGgRUCAxUGhQACBhQRgAKPAIURhQCAFAEHB4AUAAaBFQIDFRSFAAIGFBGAAo8AhRGFAIAUAQcHgBQHBhUDFRUDAxSFAAIGFBGAAosAghICEREWiRELFRUXAgIUFRUYGBERgxAEBhAGBhSABoMRARQGhwCBEAIZGgKDEQsCGhkRERgRFRUbBhSAFQMDGBERhRCDBgcYERgYEREGBocABgQQEAQEHBWDEQIdHASABgUDFR4bHgOAFQADgAaFEAEVA4EVABSABgMUBgMVhwCDHwAUgxELHR8HBhQGAx4VIAMXgBUDBhQGFIUQAhUVA4AVggYCFBUDhwCCHAEhFIMRAh0hHIAGCAMbICAXFxsXFYEGhRCDFYMGARUVhwAFGiIiGhohhREKFQcUBgYDHhUjFQuAFQMDFAYUhRCDFYMGARUVhwAFGhwcGhoZhREJGRoGFBQDFRogGoEVAAOABoUQgxWDBgEVFYcABSQFBSQkE4URARMkgAYDAxUVJYIVAwMGFAaFEIMVgwYBFRWHAAUVEBAVJB2FEQEdFYAGBQMVFSYVA4AVAAOABoUQgxWDBgEVFYcABBARERAnhhEBGCeBBgMVFQgDgRUDAwYUBoUQgxWDBgEVFYcAgREAKIcRACiABgwDFRUXFRUDFRUDBgYUhRCDFYMGARUVhwCNEQQGBhQUBoMVgAYCFAYGgxAABosCkAABERG6AIARugCAEbsAARER/wCwAAYEEBAEBBwPgwACDxwE/wDvAAIaGRGDAAIRGRqxAAIkExGDAAIREySVAIMVgwABFRWLAAEkHYQAAhEdFbEAAicSEYMAAhEYJ5UAgxWDAAEVFYwAARERgwACEREolQCDFYMAARUViAAFEREAABERgwABERG3AAEREYYAhRGFAAIRBgaAApwAgBGFAIURhQACERQGgAKcAIARhQCFEYUAAhEUBoACnAABERGGAIURhQACEQYGgAKjAIERAykRERKBEQASgREFGBEYEQYUgQYCFAYRnwCCEQICGhmBEAIZGgKCEQAYhQYAGJQAChUcBAQQEAQEHA8AghEQFRwEBBAQBAQcHREUBgYUFAOCFQIDFQafAIIRABSFHwkdEQYGFBQGAxUDghUABp8AghEBFCGDHAIhHRGABgMUBhUDgBUDAxUVBp8AgxEJIRoaIiIaGhUSEYIGhRUABpQAAREZgxoCGREAgxEJGRoaHBwaGhkREYIGhRUABpQAARETgyQCHREAgxEJEyQkBQUkJBMREYIGhRUABoQAhRWGAAEdJIIVAh0AAIMRCR0kFRAQFRUdERGCBoUVAAaUAAoREicQEhIQJxEAAIQRCCcQEREQJxIREYIGhRUABoQAhRWFAAoRESgoEhIoKBERAIQRACiBEQAogBGCBoUVAAaEAIUVhQAKEREAABISAAAREQCNEYsCjwA='}];
const CSK_W={F:16,B:16,S:8,L:8,T:16},CSK_H={F:32,B:32,S:32,L:32,T:8};
const CSK_PARTS={F:[['頭',4,0,8,8],['体',4,8,8,12],['右うで',0,8,4,12],['左うで',12,8,4,12],['右足',4,20,4,12],['左足',8,20,4,12]],
  B:[['頭',4,0,8,8],['体',4,8,8,12],['左うで',0,8,4,12],['右うで',12,8,4,12],['左足',4,20,4,12],['右足',8,20,4,12]],
  S:[['頭',0,0,8,8],['うで',2,8,4,12],['足',2,20,4,12]],L:[['頭',0,0,8,8],['うで',2,8,4,12],['足',2,20,4,12]],T:[['頭の上',0,0,8,8],['あごの下',8,0,8,8]]};
function cskPartAt(k,x,y){for(const p of CSK_PARTS[k]||[])if(x>=p[1]&&x<p[1]+p[3]&&y>=p[2]&&y<p[2]+p[4])return p;return null;}
function cskBlank(){return{F:new Uint8ClampedArray(16*32*4),B:new Uint8ClampedArray(16*32*4),S:new Uint8ClampedArray(8*32*4)};}
function cskClone(V){const o={F:V.F.slice(),B:V.B.slice(),S:V.S.slice()};if(V.L)o.L=V.L.slice();if(V.T)o.T=V.T.slice();if(V.slim)o.slim=true;return o;}
function cskGet(V,k,x,y){const a=V[k];if(!a||x<0||y<0||x>=CSK_W[k]||y>=CSK_H[k])return null;const i=(y*CSK_W[k]+x)*4;return a[i+3]?[a[i],a[i+1],a[i+2]]:null;}
function cskSet(V,k,x,y,c){if(!V[k])V[k]=new Uint8ClampedArray(CSK_W[k]*CSK_H[k]*4);if(x<0||y<0||x>=CSK_W[k]||y>=CSK_H[k])return;const i=(y*CSK_W[k]+x)*4,a=V[k];if(!c){a[i+3]=0;return;}a[i]=c[0];a[i+1]=c[1];a[i+2]=c[2];a[i+3]=255;}
// a template as three pictures (from the faces the preset painter made)
function cskFromPreset(si){const F=SKIN_FACES[si]||SKIN_FACES[0],V=cskBlank();
  const blit=(k,x0,y0,face,mir)=>{const f=F[face];if(!f)return;for(let b=0;b<f.h;b++)for(let a=0;a<f.w;a++)cskSet(V,k,x0+a,y0+b,f.px[b*f.w+(mir?f.w-1-a:a)]);};
  blit('F',4,0,'headF');blit('F',4,8,'bodyF');blit('F',0,8,'armS');blit('F',12,8,'armS');blit('F',4,20,'legS');blit('F',8,20,'legS');
  blit('B',4,0,'headB');blit('B',4,8,'bodyB');blit('B',0,8,'armS');blit('B',12,8,'armS');blit('B',4,20,'legS');blit('B',8,20,'legS');
  blit('S',0,0,'headS',true);blit('S',2,8,'armS');blit('S',2,20,'legS');return V;}
// ---- a skin as a short string: palette + run lengths of the three pictures
function cskEncode(V){const pal=[],map=new Map(),idx=[],ks=['F','B','S'].concat(V.L?['L']:[],V.T?['T']:[]),v2=!!(V.L||V.T||V.slim);
  for(const k of ks){const W=CSK_W[k],a=V[k];for(let i=0;i<W*CSK_H[k];i++){const x=i%W,y=(i/W)|0;if(!cskPartAt(k,x,y)||a[i*4+3]<128){idx.push(0);continue;}
    const c=(a[i*4]<<16)|(a[i*4+1]<<8)|a[i*4+2];let j=map.get(c);
    if(j===undefined){if(pal.length<250){pal.push(c);j=pal.length;map.set(c,j);}else{let bd=1e9;for(let q=0;q<pal.length;q++){const p=pal[q],d=Math.abs((p>>16)-(c>>16))+Math.abs((p>>8&255)-(c>>8&255))+Math.abs((p&255)-(c&255));if(d<bd){bd=d;j=q+1;}}}}
    idx.push(j);}}
  const out=v2?[2,(V.slim?1:0)|(V.L?2:0)|(V.T?4:0),pal.length]:[1,pal.length];for(const c of pal)out.push(c>>16&255,c>>8&255,c&255);
  for(let i=0;i<idx.length;){let n=1;while(i+n<idx.length&&idx[i+n]===idx[i]&&n<256)n++;out.push(n-1,idx[i]);i+=n;}
  let s='';for(const b of out)s+=String.fromCharCode(b);return btoa(s);}
function cskDecode(str){try{if(typeof str!=='string'||str.length>6000)return null;const s=atob(str);if(s.length<2)return null;const ver=s.charCodeAt(0);if(ver!==1&&ver!==2)return null;
  const fl=ver===2?s.charCodeAt(1):0,ks=['F','B','S'].concat(fl&2?['L']:[],fl&4?['T']:[]);let p=ver===2?2:1;const np=s.charCodeAt(p++);const pal=[];for(let i=0;i<np;i++){if(p+2>=s.length)return null;pal.push([s.charCodeAt(p),s.charCodeAt(p+1),s.charCodeAt(p+2)]);p+=3;}
  let total=0;for(const k of ks)total+=CSK_W[k]*CSK_H[k];const idx=new Uint8Array(total);let i=0;
  while(i<total&&p+1<s.length){const n=s.charCodeAt(p)+1,v=s.charCodeAt(p+1);p+=2;if(v>np)return null;for(let k=0;k<n&&i<total;k++)idx[i++]=v;}
  if(i<total)return null;const V=cskBlank();if(fl&1)V.slim=true;let o=0;
  for(const k of ks){const W=CSK_W[k];if(!V[k])V[k]=new Uint8ClampedArray(W*CSK_H[k]*4);for(let j=0;j<W*CSK_H[k];j++,o++){const v=idx[o];if(v)cskSet(V,k,j%W,(j/W)|0,pal[v-1]);}}
  return V;}catch(e){return null;}}
function cskHash(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}return's'+(h>>>0).toString(36);}
// ---- painting the atlas tiles of a slot from the three pictures
function cskMost(V,k,x0,y0,w,h,def){const n=new Map();let best=def,bn=0;for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++){const c=cskGet(V,k,x,y);if(!c)continue;const key=c.join(',');const m=(n.get(key)||0)+1;n.set(key,m);if(m>bn){bn=m;best=c;}}return best;}
function cskPaintSlot(slot,V){const st=SKIN_TILES[slot];if(!st)return;
  const put=(tile,src)=>{const tx=(tile%TPR)*16,ty=Math.floor(tile/TPR)*16;for(let y=0;y<16;y++)for(let x=0;x<16;x++){const c=src(x,y),i=((ty+y)*AT+tx+x)*4;ATLAS[i]=c[0];ATLAS[i+1]=c[1];ATLAS[i+2]=c[2];ATLAS[i+3]=255;}};
  const gray=[150,150,150],px=(k,x,y)=>cskGet(V,k,x,y)||gray;
  const reg=(k,x0,y0,w,h,mir)=>(x,y)=>{const a=Math.floor(x*w/16),b=Math.floor(y*h/16);return px(k,x0+(mir?w-1-a:a),y0+b);};
  const flat=c=>()=>c;
  st.geo=V.slim?HG_ALEX:undefined;const lk=V.L?'L':'S',lm=!V.L;
  put(st.headF,reg('F',4,0,8,8));put(st.headB,reg('B',4,0,8,8));put(st.headSR,reg('S',0,0,8,8));put(st.headSL,reg(lk,0,0,8,8,lm));
  if(V.T){put(st.headT,(x,y)=>px('T',Math.floor(x/2),Math.floor(y/2)));put(st.headU,(x,y)=>px('T',8+Math.floor(x/2),Math.floor(y/2)));}
  else{put(st.headT,flat(cskMost(V,'F',4,0,8,1,gray)));put(st.headU,flat(cskMost(V,'F',4,7,8,1,gray)));}
  put(st.bodyF,reg('F',4,8,8,12));put(st.bodyB,reg('B',4,8,8,12));
  // the hidden sides of the body: the edge of the back (toward the back) and of the front (toward the front)
  put(st.bodySR,(x,y)=>{const b=Math.floor(y*12/16);return x<8?px('B',11,8+b):px('F',4,8+b);});
  put(st.bodySL,(x,y)=>{const b=Math.floor(y*12/16);return x<8?px('F',11,8+b):px('B',4,8+b);});
  put(st.bodyT,(x,y)=>px('F',4+Math.floor(x/2),8));
  put(st.armRF,reg('F',0,8,4,12));put(st.armLF,reg('F',12,8,4,12));put(st.armRB,reg('B',12,8,4,12));put(st.armLB,reg('B',0,8,4,12));
  put(st.armOR,reg('S',2,8,4,12));put(st.armOL,reg(lk,2,8,4,12,lm));put(st.armT,flat(cskMost(V,'F',0,8,4,1,gray)));put(st.armU,flat(cskMost(V,'F',0,19,4,1,gray)));
  put(st.legRF,reg('F',4,20,4,12));put(st.legLF,reg('F',8,20,4,12));put(st.legRB,reg('B',8,20,4,12));put(st.legLB,reg('B',4,20,4,12));
  put(st.legOR,reg('S',2,20,4,12));put(st.legOL,reg(lk,2,20,4,12,lm));put(st.legU,flat(cskMost(V,'F',4,31,4,1,gray)));
  try{const g=atlasCanvas.getContext('2d');for(const f of CSK_FACES){const t=st[f],tx=(t%TPR)*16,ty=Math.floor(t/TPR)*16,im=g.createImageData(16,16);
    for(let y=0;y<16;y++)im.data.set(ATLAS.subarray(((ty+y)*AT+tx)*4,((ty+y)*AT+tx+16)*4),y*64);g.putImageData(im,tx,ty);}}catch(e){}
  CSK.dirty=true;}
XMOD_TICK.push(()=>{if(CSK.dirty){CSK.dirty=false;try{uploadAtlas();}catch(e){}}});
// ---- my skins: the list, the one I wear
function cskD(){if(CSK.d)return CSK.d;let d=null;try{d=JSON.parse(localStorage.getItem(CSK_KEY)||'null');}catch(e){}
  if(!d||typeof d!=='object')d={};if(!Array.isArray(d.list))d.list=[];if(!Array.isArray(d.rm))d.rm=[];
  d.list=d.list.filter(e=>e&&typeof e.id==='string'&&typeof e.d==='string'&&cskDecode(e.d));CSK.d=d;return d;}
function cskSaveLocal(){try{localStorage.setItem(CSK_KEY,JSON.stringify(CSK.d));}catch(e){}}
function cskSave(){cskSaveLocal();cskDbSave();}
function cskEntry(id){if(typeof id==='string'&&/^b\d+$/.test(id)){const b=CSK_BUILTIN[(+id.slice(1))-1];return b?{id,n:b.n,d:b.d,at:0,bi:true}:null;}return cskD().list.find(e=>e.id===id)||null;}
// the skin I wear: a template (settings.skin) or one of mine (settings.cskin)
function cskApplyOwn(){const e=settings.cskin?cskEntry(settings.cskin):null;
  if(!e){CSK.own='';CSK.ownHash='';CSK.ownData='';return;}
  if(CSK.own===e.id&&CSK.ownData===e.d)return;const V=cskDecode(e.d);if(!V){CSK.own='';return;}
  cskPaintSlot(CSK.slots[0],V);CSK.own=e.id;CSK.ownData=e.d;CSK.ownHash=cskHash(e.d);}
function skinIdx(){if(typeof vipWearing==='function'&&vipWearing())return vipMine();if(settings.cskin&&CSK.own&&CSK.slots.length)return CSK.slots[0];return clamp(settings.skin|0,0,SKIN_TILES.length-1);}
function cskWear(kind,v){if(kind==='v'){settings.vip=true;}else if(kind==='t'){settings.skin=clamp(v|0,0,5);settings.cskin='';settings.vip=false;}else{settings.cskin=v;settings.vip=false;}saveSettings();cskApplyOwn();cskUpdateIcon();if(typeof frPublish==='function')frPublish(true);}
// what goes along with my position in multiplayer: always the hash, the pixels for a moment every 2.5 s
function cskWire(){if(!CSK.ownHash||(typeof vipWearing==='function'&&vipWearing()))return{cs:'',sd:''};const now=performance.now(),n=typeof MP!=='undefined'&&MP.remotes?MP.remotes.size:0;
  if(n!==CSK.wireN){CSK.wireN=n;CSK.wireT=now+4000;}return{cs:CSK.ownHash,sd:now<CSK.wireT||now%6000<250?CSK.ownData:''};}
// ---- other people's painted skins
function cskRemember(h,data){if(CSK.cache.has(h)||cskHash(data)!==h)return;const V=cskDecode(data);if(!V)return;CSK.cache.set(h,{data,V});
  if(CSK.cache.size>40){const k=CSK.cache.keys().next().value;CSK.cache.delete(k);}}
function cskSlotFor(h){if(CSK.slotOf.has(h)){CSK.lru=CSK.lru.filter(x=>x!==h);CSK.lru.push(h);return CSK.slotOf.get(h);}
  const c=CSK.cache.get(h);if(!c||CSK.slots.length<2)return-1;let slot;
  if(CSK.slotOf.size<CSK_REMOTE)slot=CSK.slots[1+CSK.slotOf.size];else{const old=CSK.lru.shift();slot=CSK.slotOf.get(old);CSK.slotOf.delete(old);}
  CSK.slotOf.set(h,slot);CSK.lru.push(h);cskPaintSlot(slot,c.V);return slot;}
function cskRemoteIdx(r){if(r&&r.vi>0&&typeof vipRemote==='function')return vipRemote(r.vi-1);if(r&&r.cs){if(r.cs===CSK.ownHash&&CSK.own)return CSK.slots[0];const s=cskSlotFor(r.cs);if(s>=0)return s;}return r&&Number.isFinite(r.skin)?clamp(r.skin|0,0,5):0;}

// ---- drawing a skin flat (front or back) for menus: from its pictures, or from a template's faces
function cskViews(kind,v){if(kind==='t')return cskFromPreset(v);const e=kind==='c'?cskEntry(v):null;if(e)return cskDecode(e.d);if(kind==='h'){const c=CSK.cache.get(v);return c?c.V:null;}return null;}
function cskDrawFlat(cv,V,side,scale){scale=scale||1;const k=side==='B'?'B':'F';cv.width=16*scale;cv.height=32*scale;const g=cv.getContext('2d');g.clearRect(0,0,cv.width,cv.height);if(!V)return;
  for(let y=0;y<32;y++)for(let x=0;x<16;x++){const c=cskGet(V,k,x,y);if(!c)continue;g.fillStyle=`rgb(${c[0]},${c[1]},${c[2]})`;g.fillRect(x*scale,y*scale,scale,scale);}}
// a small 3D look at the figure (four turns), boxes drawn face by face with the pictures on them
function cskDraw3D(cv,V,turn){const g=cv.getContext('2d'),W=cv.width,H=cv.height;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);if(!V)return;g.imageSmoothingEnabled=false;
  const face=(k,x0,y0,w,h,mir)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d'),im=q.createImageData(w,h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=cskGet(V,k,x0+(mir?w-1-x:x),y0+y)||[150,150,150],i=(y*w+x)*4;im.data[i]=p[0];im.data[i+1]=p[1];im.data[i+2]=p[2];im.data[i+3]=255;}q.putImageData(im,0,0);return c;};
  const top=(c)=>{const q=document.createElement('canvas');q.width=q.height=1;const x=q.getContext('2d');x.fillStyle=`rgb(${c[0]},${c[1]},${c[2]})`;x.fillRect(0,0,1,1);return q;};
  // boxes in model pixels: [x0,y0,z0,x1,y1,z1, {front, back, right(+x), left(-x), top}]
  const B=[[-4,0,-2,0,12,2,{f:face('F',8,20,4,12),b:face('B',4,20,4,12),r:face('S',2,20,4,12),l:V.L?face('L',2,20,4,12):face('S',2,20,4,12,true),t:top(cskMost(V,'F',8,20,4,1,[150,150,150]))}],
    [0,0,-2,4,12,2,{f:face('F',4,20,4,12),b:face('B',8,20,4,12),r:face('S',2,20,4,12),l:V.L?face('L',2,20,4,12):face('S',2,20,4,12,true),t:top(cskMost(V,'F',4,20,4,1,[150,150,150]))}],
    [-4,12,-2,4,24,2,{f:face('F',4,8,8,12),b:face('B',4,8,8,12),r:face('S',2,8,4,12),l:face('S',2,8,4,12,true),t:top(cskMost(V,'F',4,8,8,1,[150,150,150]))}],
    [V.slim?-7:-8,12,-2,-4,24,2,{f:face('F',12,8,4,12),b:face('B',0,8,4,12),r:face('S',2,8,4,12),l:V.L?face('L',2,8,4,12):face('S',2,8,4,12,true),t:top(cskMost(V,'F',12,8,4,1,[150,150,150]))}],
    [4,12,-2,V.slim?7:8,24,2,{f:face('F',0,8,4,12),b:face('B',12,8,4,12),r:face('S',2,8,4,12),l:V.L?face('L',2,8,4,12):face('S',2,8,4,12,true),t:top(cskMost(V,'F',0,8,4,1,[150,150,150]))}],
    [-4,24,-4,4,32,4,{f:face('F',4,0,8,8),b:face('B',4,0,8,8),r:face('S',0,0,8,8),l:V.L?face('L',0,0,8,8):face('S',0,0,8,8,true),t:V.T?face('T',0,0,8,8):top(cskMost(V,'F',4,0,8,1,[150,150,150]))}]];
  const a=[0.62,-0.62,Math.PI-0.62,Math.PI+0.62][turn&3],ca=Math.cos(a),sa=Math.sin(a),s=Math.min(W/26,H/46),ox=W/2,oy=H-s*5;
  // world (model) point → screen: turn round y, then a slightly tilted look from the front (-z)
  const P=(x,y,z)=>{const rx=x*ca-z*sa,rz=x*sa+z*ca;return[ox-rx*s,oy-y*s+rz*s*0.28];};
  const depth=(x,y,z)=>x*sa+z*ca;   // larger is further away (toward +z after turning)
  const quads=[];
  for(const[x0,y0,z0,x1,y1,z1,F]of B){
    // each face: the corner where the picture's top-left goes, the edge along the picture's x, the edge along its y, the outward normal
    const L=[[F.f,[x1,y1,z0],[x0,y1,z0],[x1,y0,z0],[0,0,-1]],[F.b,[x0,y1,z1],[x1,y1,z1],[x0,y0,z1],[0,0,1]],
      [F.r,[x1,y1,z1],[x1,y1,z0],[x1,y0,z1],[1,0,0]],[F.l,[x0,y1,z0],[x0,y1,z1],[x0,y0,z0],[-1,0,0]],[F.t,[x0,y1,z0],[x1,y1,z0],[x0,y1,z1],[0,1,0]]];
    for(const[img,o,u,v,n]of L){const nz=n[0]*sa+n[2]*ca;if(n[1]===0&&nz>-0.05)continue;   // facing away
      quads.push({img,o,u,v,d:depth((x0+x1)/2+n[0]*(x1-x0)/2,(y0+y1)/2,(z0+z1)/2+n[2]*(z1-z0)/2)-(n[1]?0.01:0)});}}
  quads.sort((p,q)=>q.d-p.d);
  for(const q of quads){const O=P(...q.o),U=P(...q.u),V2=P(...q.v),w=q.img.width,h=q.img.height;
    g.setTransform((U[0]-O[0])/w,(U[1]-O[1])/w,(V2[0]-O[0])/h,(V2[1]-O[1])/h,O[0],O[1]);g.drawImage(q.img,0,0);}
  g.setTransform(1,0,0,1,0,0);}

// ---- the data store copy (the same link on another device keeps my skins)
async function cskDbInit(){try{if(!window.claude||typeof window.claude.use!=='function')return;const u=await window.claude.use('user'),db=await window.claude.use('db');if(!u||!db)return;
  const id=await u.id();if(!id)return;CSK.ref=db.doc('data/users/'+id+'/skins');CSK.ref.onSnapshot(s=>cskDbMerge(s),()=>{CSK.dbOn=false;});}catch(e){CSK.ref=null;}}
function cskDbMerge(snap){const d=cskD();CSK.dbOn=true;if(!snap.exists){cskDbSave();return;}const o=snap.data()||{};let ch=false;
  for(const r of Array.isArray(o.rm)?o.rm:[]){if(!r||typeof r.id!=='string')continue;const m=d.rm.find(x=>x.id===r.id);if(!m){d.rm.push({id:r.id,at:+r.at||0});ch=true;}else if(+r.at>m.at){m.at=+r.at;ch=true;}}
  for(const e of Array.isArray(o.list)?o.list:[]){if(!e||typeof e.id!=='string'||typeof e.d!=='string'||!cskDecode(e.d))continue;const gone=d.rm.find(r=>r.id===e.id);if(gone&&gone.at>=(+e.at||0))continue;
    const m=d.list.find(x=>x.id===e.id);if(!m){d.list.push({id:e.id,n:cleanName(e.n)||'スキン',d:e.d,at:+e.at||Date.now()});ch=true;}else if((+e.at||0)>m.at){m.n=cleanName(e.n)||m.n;m.d=e.d;m.at=+e.at;ch=true;}}
  const n0=d.list.length;d.list=d.list.filter(e=>{const g=d.rm.find(r=>r.id===e.id);return!(g&&g.at>=e.at);});if(d.list.length!==n0)ch=true;
  if(ch){cskSaveLocal();cskApplyOwn();cskUpdateIcon();cskRenderSoon();}
  if(cskDbBody()!==JSON.stringify({v:1,list:o.list||[],rm:o.rm||[]}))cskDbSave();}
function cskDbBody(){const d=cskD();return JSON.stringify({v:1,list:d.list.slice(0,CSK_MAX).map(e=>({id:e.id,n:e.n,d:e.d,at:e.at})),rm:d.rm.slice(-60)});}
async function cskDbSave(){if(!CSK.ref||!CSK.dbOn||CSK.dbRO)return;if(CSK.dbBusy){CSK.dbAgain=true;return;}const body=cskDbBody();if(body===CSK.dbLast)return;CSK.dbBusy=true;
  try{await CSK.ref.set(Object.assign(JSON.parse(body),{t:Date.now()}));CSK.dbLast=body;}catch(e){if(e&&e.code==='invalid_argument')CSK.dbRO=true;}
  CSK.dbBusy=false;if(CSK.dbAgain){CSK.dbAgain=false;cskDbSave();}}

// ---- the full-body icon at the bottom left of the title
function cskUpdateIcon(){const b=document.getElementById('skin-ico');if(!b)return;const cv=b.querySelector('canvas');
  if(typeof vipWearing==='function'&&vipWearing()){vipMine();cv.width=48;cv.height=96;vipDraw3D(cv,VIP.own,0);return;}
  const V=settings.cskin&&cskEntry(settings.cskin)?cskViews('c',settings.cskin):cskViews('t',settings.skin|0);cskDrawFlat(cv,V,'F',1);}
(function(){const t=document.getElementById('title');if(!t||document.getElementById('skin-ico'))return;
  const st=document.createElement('style');st.textContent=`
#skin-ico{position:absolute;left:14px;bottom:14px;display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 10px 6px;background:rgba(0,0,0,.38);border:2px solid rgba(255,255,255,.28);border-radius:8px;cursor:pointer;min-width:0;width:auto;z-index:2}
#skin-ico canvas{width:38px;height:76px;image-rendering:pixelated;display:block}
#skin-ico span{font-size:12px;color:#fff}
#skin-ico:hover{border-color:#ffe6a8}
.sk-dlg{max-width:760px}
.sk-cur{display:flex;gap:14px;align-items:center;justify-content:center;margin:4px 0 8px}
.sk-cur canvas{image-rendering:pixelated}
.sk-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(86px,1fr));gap:8px;margin:4px 0}
.sk-card{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 4px;background:rgba(0,0,0,.28);border:2px solid transparent;border-radius:8px;cursor:pointer;min-height:0}
.sk-card.on{border-color:#ffe6a8;background:rgba(255,230,168,.12)}
.sk-card canvas{width:32px;height:64px;image-rendering:pixelated}
.sk-card b{font-size:12px;font-weight:normal;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sk-card .sk-acts{display:flex;gap:3px}
.sk-card .sk-acts button{font-size:11px;padding:2px 6px;min-height:0}
.sk-new{justify-content:center;font-size:13px;color:#cde;border:2px dashed rgba(255,255,255,.3)}
#skins.sk-drop .sk-dlg{outline:3px dashed #ffe6a8;outline-offset:-6px}.sk-imp{-webkit-tap-highlight-color:rgba(255,230,168,.3)}
.sk-h{font-size:12px;color:#9ab;text-align:left;margin:10px 0 2px}
.ske-wrap{display:flex;gap:14px;align-items:flex-start;justify-content:center;flex-wrap:wrap}
.ske-left{display:flex;flex-direction:column;align-items:center;gap:6px}
#ske-cv{touch-action:none;image-rendering:pixelated;background:#1b232b;border-radius:4px;cursor:crosshair}
.ske-right{display:flex;flex-direction:column;gap:8px;min-width:220px;max-width:280px}
.ske-pal{display:grid;grid-template-columns:repeat(8,1fr);gap:4px}
.ske-pal button{width:100%;aspect-ratio:1;min-height:0;padding:0;border:2px solid rgba(0,0,0,.5);border-radius:4px}
.ske-pal button.on{border-color:#fff;box-shadow:0 0 0 2px #ffe6a8}
.ske-tools{display:flex;flex-wrap:wrap;gap:4px;justify-content:center}
#skined button,#skins .sk-cur button,#skins .sk-acts button{width:auto;min-width:0;flex:0 0 auto;white-space:nowrap;margin:0}
.sk-card{min-width:0}
#skined .actions button{min-width:120px}
#skined .seg{display:flex;gap:4px}#skined .seg button{padding:5px 14px}
.sk-dlg{max-height:92vh;overflow:auto}
.ske-tools button{font-size:12px;padding:4px 8px;min-height:0}
.ske-tools button.on{background:#5b8f3a;color:#fff}
.ske-prev{display:flex;align-items:center;gap:6px;justify-content:center}
.ske-prev canvas{background:rgba(0,0,0,.25);border-radius:6px}
.ske-cur{display:flex;align-items:center;gap:6px;font-size:12px;color:#cde}
.ske-cur i{display:inline-block;width:22px;height:22px;border-radius:4px;border:2px solid #fff}
@media (max-width:620px){.ske-right{max-width:none;width:100%}#skin-ico canvas{width:30px;height:60px}}`;
  document.head.appendChild(st);
  const b=document.createElement('button');b.id='skin-ico';b.title='スキンを変える';b.innerHTML='<canvas width="16" height="32"></canvas><span>スキン</span>';
  b.onclick=()=>{initAudio();openSkins('title');};t.appendChild(b);
  const ch=document.getElementById('btn-char');if(ch)ch.onclick=()=>{initAudio();openSkins('title');};
})();

// ---- the skin screen: templates, my skins, paint a new one
let CSKUI={from:'title',rT:0,turn:0};
function cskScreen(){let el=document.getElementById('skins');if(el)return el;el=document.createElement('div');el.id='skins';el.className='screen dim hidden';
  el.innerHTML=`<div class="dialog sk-dlg"><h2>スキン</h2>
    <div class="sk-cur"><canvas id="sk-cur3" width="150" height="200"></canvas><div><canvas id="sk-curF" width="16" height="32" style="width:48px;height:96px"></canvas><canvas id="sk-curB" width="16" height="32" style="width:48px;height:96px;margin-left:6px"></canvas><div class="note" id="sk-curn" style="margin-top:4px"></div><button id="sk-turn" class="small">${ico('arrow')} 回す</button></div></div>
    <div class="sk-h">テンプレート（そのまま着る・もとにして描く）</div><div class="sk-grid" id="sk-tpl"></div>
    <div class="sk-h">マイスキン（自分で描いたスキン・読み込んだスキン）</div><div class="sk-grid" id="sk-mine"></div><p class="note" id="sk-imp" style="text-align:left;margin:6px 0 0"></p>
    <p class="note" id="sk-note" style="text-align:left"></p>
    <div class="actions"><button id="sk-back">戻る</button></div></div>`;
  document.body.appendChild(el);SCREENS.push('skins');
  $('sk-back').onclick=()=>{if(CSKUI.from==='pause'&&state!=='title')showScreen('pause');else showScreen('title');};
  $('sk-turn').onclick=()=>{CSKUI.turn=(CSKUI.turn+1)&3;cskRender();};
  return el;}
function openSkins(from){cskD();cskScreen();CSKUI.from=from||(state==='title'?'title':'pause');cskRender();showScreen('skins');}
function cskRenderSoon(){clearTimeout(CSKUI.rT);CSKUI.rT=setTimeout(()=>{if(document.getElementById('skins')&&!$('skins').classList.contains('hidden'))cskRender();},150);}
function cskCard(V,name,on,onPick,acts){const c=document.createElement('div');c.className='sk-card'+(on?' on':'');const cv=document.createElement('canvas');cskDrawFlat(cv,V,'F',1);
  const b=document.createElement('b');b.textContent=name;c.append(cv,b);if(acts){const a=document.createElement('div');a.className='sk-acts';for(const[t,fn]of acts){const x=document.createElement('button');x.className='small';x.textContent=t;x.onclick=e=>{e.stopPropagation();fn(x);};a.appendChild(x);}c.appendChild(a);}
  c.onclick=onPick;return c;}
function cskRender(){if(!document.getElementById('skins'))return;const d=cskD(),vip=typeof vipWearing==='function'&&vipWearing(),cur=!vip&&settings.cskin&&cskEntry(settings.cskin);
  if(vip){vipMine();vipDraw3D($('sk-cur3'),VIP.own,CSKUI.turn);for(const[id,tn]of[['sk-curF',0],['sk-curB',2]]){const c=$(id);c.width=48;c.height=96;vipDraw3D(c,VIP.own,tn);}$('sk-curn').textContent='いま着ている：あなただけのスキン';}
  else{const V=cur?cskViews('c',settings.cskin):cskViews('t',settings.skin|0);cskDraw3D($('sk-cur3'),V,CSKUI.turn);cskDrawFlat($('sk-curF'),V,'F',1);cskDrawFlat($('sk-curB'),V,'B',1);
    $('sk-curn').textContent='いま着ている：'+(cur?cur.n:(SKINS[settings.skin|0]||SKINS[0]).name);}
  cskVipSection(vip);
  const T=$('sk-tpl');T.textContent='';
  for(const si of CSK_TEMPLATES){const on=!vip&&!cur&&(settings.skin|0)===si;T.appendChild(cskCard(cskViews('t',si),SKINS[si].name,on,()=>{cskWear('t',si);cskRender();},[['描く',()=>openSkinEditor({base:si})]]));}
  CSK_BUILTIN.forEach((b,i)=>{const id='b'+(i+1),V=cskDecode(b.d);if(!V)return;T.appendChild(cskCard(V,b.n,!vip&&settings.cskin===id,()=>{cskWear('c',id);cskRender();},[['描く',()=>openSkinEditor({from:id})]]));});
  const M=$('sk-mine');M.textContent='';
  for(const e of d.list){const on=cur&&cur.id===e.id;M.appendChild(cskCard(cskDecode(e.d),e.n,on,()=>{cskWear('c',e.id);cskRender();},
    [['描く',()=>openSkinEditor({id:e.id})],['×',x=>{if(!x.dataset.sure){x.dataset.sure='1';x.textContent='消す';setTimeout(()=>{if(x.isConnected){delete x.dataset.sure;x.textContent='×';}},2500);return;}
      d.list=d.list.filter(q=>q.id!==e.id);d.rm.push({id:e.id,at:Date.now()});if(settings.cskin===e.id){settings.cskin='';saveSettings();cskApplyOwn();cskUpdateIcon();}cskSave();cskRender();}]]));}
  if(d.list.length<CSK_MAX){const n=document.createElement('div');n.className='sk-card sk-new';n.innerHTML=ico('plus')+'<b>新しく描く</b>';n.onclick=()=>openSkinEditor({base:cur?null:settings.skin|0,from:cur?settings.cskin:null});M.appendChild(n);
    cskFileInput();const im=document.createElement('label');im.htmlFor='sk-file';im.className='sk-card sk-new sk-imp';
    im.innerHTML=ico('copy')+'<b style="white-space:normal;text-align:center;line-height:1.25">画像から<br>読み込む</b><small style="font-size:10px;color:#9ab;text-align:center;line-height:1.3">Minecraft形式の<br>スキン画像</small>';M.appendChild(im);}
  const st=$('sk-imp');if(st){st.textContent=CSKUI.imp?CSKUI.imp.t:'画像は「画像から読み込む」のほか、この画面へのドラッグ＆ドロップや貼り付け（Ctrl+V）でも読み込めます。';st.style.color=CSKUI.imp&&!CSKUI.imp.ok?'#ffb4a8':'';}
  if(CSKUI.msg){$('sk-note').textContent=CSKUI.msg;CSKUI.msg='';return;}
  $('sk-note').textContent=CSK.dbOn&&!CSK.dbRO?'描いたスキンは claude.ai のこのリンクに保存されます。同じリンクを開けば、ほかの端末でも使えます。マルチプレイでは、ほかの人にも自分のスキンが見えます。'
    :'描いたスキンはこの端末のブラウザに保存されます。マルチプレイでは、ほかの人にも自分のスキンが見えます。';}

// ---- the painter
const CSK_PAL=[[0,0,0],[64,64,72],[128,128,136],[200,200,206],[255,255,255],[96,56,32],[150,96,56],[210,160,110],
  [236,196,160],[250,226,206],[190,40,40],[236,84,64],[250,150,50],[250,214,64],[120,190,60],[50,130,60],
  [60,190,190],[70,130,220],[40,60,140],[120,70,190],[210,110,200],[250,160,190],[40,32,30],[250,240,200]];
let SKE=null;
function openSkinEditor(o){o=o||{};let V,name;
  if(o.id){const e=cskEntry(o.id);V=e?cskDecode(e.d):null;name=e?e.n:'';}
  else if(o.from){const e=cskEntry(o.from);V=e?cskDecode(e.d):null;name=e?e.n+'（コピー）':'';}
  if(!V){const si=Number.isFinite(o.base)?o.base:0;V=cskFromPreset(si);name=name||(SKINS[si]?SKINS[si].name+'をもとに':'マイスキン');}
  SKE={id:o.id||null,V,view:'F',tool:'pen',col:[190,40,40],mirror:false,undo:[],redo:[],down:false,last:null,turn:0,name};
  let el=document.getElementById('skined');
  if(!el){el=document.createElement('div');el.id='skined';el.className='screen dim hidden';
    el.innerHTML=`<div class="dialog sk-dlg"><h2>スキンを描く</h2>
      <div class="ske-wrap"><div class="ske-left">
        <div class="seg"><button class="small" data-v="F">前</button><button class="small" data-v="B">後ろ</button><button class="small" data-v="S">右</button><button class="small" data-v="L" id="ske-vL">左</button></div>
        <canvas id="ske-cv"></canvas>
        <div class="note" id="ske-part" style="min-height:16px"></div></div>
      <div class="ske-right">
        <div class="ske-prev"><canvas id="ske-3d" width="130" height="180"></canvas><button id="ske-turn" class="small">${ico('arrow')} 回す</button></div>
        <div class="ske-tools"><button data-t="pen">ペン</button><button data-t="fill">ぬりつぶし</button><button data-t="pick">スポイト</button><button id="ske-mir">左右おなじ</button><button id="ske-undo">${ico('back')} もどす</button><button id="ske-redo">やりなおす</button></div>
        <div class="ske-cur"><i id="ske-col"></i><span>いまの色</span><input id="ske-pick" type="color" value="#be2828" style="width:44px;height:28px;padding:0;border:0;background:none"></div>
        <div class="ske-pal" id="ske-pal"></div>
        <div class="row"><input id="ske-name" type="text" maxlength="16" placeholder="スキンの名前" style="flex:1"></div>
        <div class="row"><select id="ske-tpl" style="flex:1"></select><button id="ske-tplgo" class="small">テンプレートから描き直す</button></div>
      </div></div>
      <div class="actions"><button id="ske-cancel">やめる</button><button id="ske-save">保存して着る</button></div></div>`;
    document.body.appendChild(el);SCREENS.push('skined');
    for(const b of el.querySelectorAll('[data-v]'))b.onclick=()=>{SKE.view=b.dataset.v;skeDraw();};
    for(const b of el.querySelectorAll('[data-t]'))b.onclick=()=>{SKE.tool=b.dataset.t;skeDraw();};
    $('ske-mir').onclick=()=>{SKE.mirror=!SKE.mirror;skeDraw();};
    $('ske-undo').onclick=()=>{if(!SKE.undo.length)return;SKE.redo.push(cskClone(SKE.V));SKE.V=SKE.undo.pop();skeDraw();};
    $('ske-redo').onclick=()=>{if(!SKE.redo.length)return;SKE.undo.push(cskClone(SKE.V));SKE.V=SKE.redo.pop();skeDraw();};
    $('ske-turn').onclick=()=>{SKE.turn=(SKE.turn+1)&3;skeDraw();};
    $('ske-pick').oninput=e=>{const h=e.target.value;SKE.col=[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];if(SKE.tool==='pick')SKE.tool='pen';skeDraw();};
    const P=$('ske-pal');for(const c of CSK_PAL){const b=document.createElement('button');b.style.background=`rgb(${c})`;b.onclick=()=>{SKE.col=c.slice();if(SKE.tool==='pick')SKE.tool='pen';skeDraw();};P.appendChild(b);}
    const sel=$('ske-tpl');for(const si of CSK_TEMPLATES){const o2=document.createElement('option');o2.value=si;o2.textContent=SKINS[si].name;sel.appendChild(o2);}
    $('ske-tplgo').onclick=()=>{SKE.undo.push(cskClone(SKE.V));SKE.redo=[];SKE.V=cskFromPreset(+sel.value);skeDraw();};
    $('ske-cancel').onclick=()=>{openSkins(CSKUI.from);};
    $('ske-save').onclick=()=>skeSave();
    const cv=$('ske-cv');
    const at=e=>{const r=cv.getBoundingClientRect(),W=CSK_W[SKE.view];return[Math.floor((e.clientX-r.left)/r.width*W),Math.floor((e.clientY-r.top)/r.height*32)];};
    cv.addEventListener('pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId);}catch(_){ }const[x,y]=at(e);SKE.down=true;SKE.last=null;
      if(SKE.tool==='pick'){const c=cskGet(SKE.V,SKE.view,x,y);if(c){SKE.col=c;SKE.tool='pen';}skeDraw();return;}
      SKE.undo.push(cskClone(SKE.V));if(SKE.undo.length>40)SKE.undo.shift();SKE.redo=[];
      if(SKE.tool==='fill'){skeFill(x,y);SKE.down=false;skeDraw();return;}skeLine(x,y);skeDraw();});
    cv.addEventListener('pointermove',e=>{const[x,y]=at(e);const p=cskPartAt(SKE.view,x,y);$('ske-part').textContent=p?p[0]:'';if(!SKE.down||(SKE.tool!=='pen'&&SKE.tool!=='erase'))return;skeLine(x,y);skeDraw();});
    const up=()=>{SKE.down=false;SKE.last=null;};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('pointerleave',()=>{$('ske-part').textContent='';});}
  $('ske-name').value=name||'';skeDraw();showScreen('skined');}
function skeDot(x,y){const k=SKE.view;if(!cskPartAt(k,x,y))return;cskSet(SKE.V,k,x,y,SKE.col);
  if(SKE.mirror&&k!=='S'){const mx=15-x;if(cskPartAt(k,mx,y))cskSet(SKE.V,k,mx,y,SKE.col);}}
function skeLine(x,y){const L=SKE.last||[x,y];const n=Math.max(Math.abs(x-L[0]),Math.abs(y-L[1]),1);for(let i=0;i<=n;i++)skeDot(Math.round(L[0]+(x-L[0])*i/n),Math.round(L[1]+(y-L[1])*i/n));SKE.last=[x,y];}
function skeFill(x,y){const k=SKE.view,p=cskPartAt(k,x,y);if(!p)return;const from=(cskGet(SKE.V,k,x,y)||[-1,-1,-1]).join(','),to=SKE.col.join(',');if(from===to)return;
  const q=[[x,y]],seen=new Set();while(q.length){const[a,b]=q.pop(),key=a+','+b;if(seen.has(key))continue;seen.add(key);
    if(a<p[1]||a>=p[1]+p[3]||b<p[2]||b>=p[2]+p[4])continue;if((cskGet(SKE.V,k,a,b)||[-1,-1,-1]).join(',')!==from)continue;skeDot(a,b);q.push([a+1,b],[a-1,b],[a,b+1],[a,b-1]);}}
function skeDraw(){if(!SKE)return;const k=SKE.view,W=CSK_W[k],cv=$('ske-cv');
  const narrow=window.innerWidth<620,cell=Math.max(7,Math.min(15,Math.floor(Math.min(window.innerHeight*(narrow?0.44:0.62),520)/32),Math.floor((window.innerWidth-60)/W)));cv.width=W*cell;cv.height=32*cell;cv.style.width=cv.width+'px';cv.style.height=cv.height+'px';
  const g=cv.getContext('2d');g.fillStyle='#141b22';g.fillRect(0,0,cv.width,cv.height);
  for(let y=0;y<32;y++)for(let x=0;x<W;x++){if(!cskPartAt(k,x,y))continue;const c=cskGet(SKE.V,k,x,y);g.fillStyle=c?`rgb(${c})`:((x+y)&1?'#3a4048':'#30363d');g.fillRect(x*cell,y*cell,cell,cell);
    if(!c&&SKE.under){const u=cskGet(SKE.under,k,x,y);if(u){g.globalAlpha=0.3;g.fillStyle=`rgb(${u})`;g.fillRect(x*cell,y*cell,cell,cell);g.globalAlpha=1;}}}
  g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=1;g.beginPath();for(let x=0;x<=W;x++){g.moveTo(x*cell+0.5,0);g.lineTo(x*cell+0.5,cv.height);}for(let y=0;y<=32;y++){g.moveTo(0,y*cell+0.5);g.lineTo(cv.width,y*cell+0.5);}g.stroke();
  g.strokeStyle='rgba(255,230,168,.75)';g.lineWidth=2;for(const p of CSK_PARTS[k])g.strokeRect(p[1]*cell+1,p[2]*cell+1,p[3]*cell-2,p[4]*cell-2);
  if(SKE.mirror&&k!=='S'){g.strokeStyle='rgba(120,200,255,.8)';g.setLineDash([4,4]);g.beginPath();g.moveTo(8*cell,0);g.lineTo(8*cell,cv.height);g.stroke();g.setLineDash([]);}
  for(const b of document.querySelectorAll('#skined [data-v]'))b.classList.toggle('on',b.dataset.v===k);$('ske-vL').style.display=SKE.V.L?'':'none';
  for(const b of document.querySelectorAll('#skined [data-t]'))b.classList.toggle('on',b.dataset.t===SKE.tool);
  $('ske-mir').classList.toggle('on',SKE.mirror);$('ske-col').style.background=`rgb(${SKE.col})`;
  const hx='#'+SKE.col.map(v=>v.toString(16).padStart(2,'0')).join('');if($('ske-pick').value!==hx)$('ske-pick').value=hx;
  for(const b of document.querySelectorAll('#ske-pal button'))b.classList.toggle('on',b.style.background.replace(/\s/g,'')===('rgb('+SKE.col.join(',')+')'));
  cskDraw3D($('ske-3d'),SKE.V,SKE.turn);}
function skeSave(){const d=cskD(),data=cskEncode(SKE.V),n=cleanName($('ske-name').value)||'マイスキン';
  let e=SKE.id?cskEntry(SKE.id):null;
  if(!e){if(d.list.length>=CSK_MAX){$('ske-part').textContent='マイスキンは'+CSK_MAX+'こまでです。いらないものを消してください';return;}
    e={id:'k'+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36),n,d:data,at:Date.now()};d.list.push(e);}
  else{e.n=n;e.d=data;e.at=Date.now();}
  cskSave();cskWear('c',e.id);openSkins(CSKUI.from);}
// start: my skin on the model, the icon, the data store
setTimeout(()=>{cskD();cskApplyOwn();cskUpdateIcon();cskDbInit();},400);

// ---- reading a skin from a picture (the Minecraft layout: 64×64, the old 64×32, or the same at 128)
// Each face of each part is copied into the pictures (front, back, right, left, tops); the second layer (hat, jacket,
// sleeves, trousers) is laid over the first. Thin-armed skins (3 pixels) are found and drawn with thin arms.
function cskFromMC(data,W,H){const legacy=H*2===W,at=(x,y)=>{const i=(y*W+x)*4;return[data[i],data[i+1],data[i+2],data[i+3]];};
  let opaque=true;for(let i=3;i<data.length;i+=4)if(data[i]<128){opaque=false;break;}
  const bg=opaque?at(2,2):null,clear=c=>c[3]<8||(!!bg&&Math.abs(c[0]-bg[0])+Math.abs(c[1]-bg[1])+Math.abs(c[2]-bg[2])<48);
  // thin arms: the right arm's fourth column (54-55) and the end of its top/bottom strip (50-51) are left empty
  let slim=false;if(!legacy){let n=0,m=0;for(let y=20;y<32;y++)for(const x of[54,55])if(clear(at(x,y)))n++;for(let y=16;y<20;y++)for(const x of[50,51])if(clear(at(x,y)))m++;slim=n>=22&&m>=6;}
  // an old skin whose hat layer is one solid colour all over has no hat (it was never meant to be seen)
  let hatOK=true;{const c0=at(40,8);let clr=false,same=true;for(let y=0;y<16;y++)for(let x=32;x<64;x++){const c=at(x,y);if(c[3]<128||(bg&&clear(c)))clr=true;if(y>=8&&(c[3]<250||c[0]!==c0[0]||c[1]!==c0[1]||c[2]!==c0[2]))same=false;}
    if((legacy&&!clr)||same)hatOK=false;}
  const pix=(bx,by,ox,oy)=>{const b=at(bx,by);let c=[b[0],b[1],b[2]];if(ox!=null&&(hatOK||oy>=16)){const o=at(ox,oy);if(!clear(o)&&o[3]>0){const a=opaque?1:o[3]/255;c=[c[0]*(1-a)+o[0]*a,c[1]*(1-a)+o[1]*a,c[2]*(1-a)+o[2]*a];}}return c.map(v=>Math.round(v));};
  const V=cskBlank();V.L=new Uint8ClampedArray(8*32*4);V.T=new Uint8ClampedArray(16*8*4);if(slim)V.slim=true;
  const cp=(k,dx,dy,w,h,bx,by,ox,oy,mir,sw)=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++){let sx=mir?w-1-x:x;if(sw&&sw!==w)sx=clamp(Math.round((sx+0.5)*sw/w-0.5),0,sw-1);
    cskSet(V,k,dx+x,dy+y,pix(bx+sx,by+y,ox==null?null:ox+sx,oy==null?null:oy+y));}};
  const aw=slim?3:4;   // old skins have no second layer but the hat (their overlay coordinates are null below)
  // the front
  cp('F',4,0,8,8,8,8,40,8);cp('F',4,8,8,12,20,20,legacy?null:20,legacy?null:36);
  cp('F',0,8,4,12,44,20,legacy?null:44,legacy?null:36,false,aw);
  if(legacy)cp('F',12,8,4,12,44,20,null,null,true);else cp('F',12,8,4,12,36,52,52,52,false,aw);
  cp('F',4,20,4,12,4,20,legacy?null:4,legacy?null:36);
  if(legacy)cp('F',8,20,4,12,4,20,null,null,true);else cp('F',8,20,4,12,20,52,4,52);
  // the back (seen from behind: the left arm and leg are on the left)
  cp('B',4,0,8,8,24,8,56,8);cp('B',4,8,8,12,32,20,legacy?null:32,legacy?null:36);
  if(legacy)cp('B',0,8,4,12,52,20,null,null,true);else cp('B',0,8,4,12,slim?43:44,52,slim?59:60,52,false,aw);
  cp('B',12,8,4,12,slim?51:52,20,legacy?null:(slim?51:52),legacy?null:36,false,aw);
  if(legacy)cp('B',4,20,4,12,12,20,null,null,true);else cp('B',4,20,4,12,28,52,12,52);
  cp('B',8,20,4,12,12,20,legacy?null:12,legacy?null:36);
  // the right side, the left side
  cp('S',0,0,8,8,0,8,32,8);cp('S',2,8,4,12,40,20,legacy?null:40,legacy?null:36);cp('S',2,20,4,12,0,20,legacy?null:0,legacy?null:36);
  cp('L',0,0,8,8,16,8,48,8);
  if(legacy){cp('L',2,8,4,12,40,20,null,null,true);cp('L',2,20,4,12,0,20,null,null,true);}
  else{cp('L',2,8,4,12,slim?39:40,52,slim?55:56,52);cp('L',2,20,4,12,24,52,8,52);}
  // the top of the head (column 0 = the left side, row 0 = the front) and under the chin
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){cskSet(V,'T',c,r,pix(15-c,7-r,47-c,7-r));cskSet(V,'T',8+c,r,pix(23-c,r,55-c,r));}
  return V;}
function cskQuantize(V,max){const cnt=new Map();
  for(const k of['F','B','S','L','T']){const a=V[k];if(!a)continue;for(let i=0;i<a.length;i+=4)if(a[i+3]>=128){const c=a[i]<<16|a[i+1]<<8|a[i+2];cnt.set(c,(cnt.get(c)||0)+1);}}
  if(cnt.size<=max)return;
  let boxes=[[...cnt.entries()].map(([c,n])=>[c>>16&255,c>>8&255,c&255,n])];
  const span=b=>{let r=[255,255,255,0,0,0];for(const p of b)for(let j=0;j<3;j++){r[j]=Math.min(r[j],p[j]);r[j+3]=Math.max(r[j+3],p[j]);}return r;};
  while(boxes.length<max){let bi=-1,bs=0,bc=0;
    for(let i=0;i<boxes.length;i++){const b=boxes[i];if(b.length<2)continue;const r=span(b);for(let j=0;j<3;j++){const w=(r[j+3]-r[j])*(j===1?1.2:1);if(w>bs){bs=w;bi=i;bc=j;}}}
    if(bi<0)break;const b=boxes[bi].sort((p,q)=>p[bc]-q[bc]);let tot=0;for(const p of b)tot+=p[3];let acc=0,cut=1;for(let i=0;i<b.length-1;i++){acc+=b[i][3];if(acc*2>=tot){cut=i+1;break;}}
    boxes.splice(bi,1,b.slice(0,cut),b.slice(cut));}
  const to=new Map();for(const b of boxes){let n=0,r=0,g=0,bb=0;for(const p of b){n+=p[3];r+=p[0]*p[3];g+=p[1]*p[3];bb+=p[2]*p[3];}const avg=[Math.round(r/n),Math.round(g/n),Math.round(bb/n)];for(const p of b)to.set(p[0]<<16|p[1]<<8|p[2],avg);}
  for(const k of['F','B','S','L','T']){const a=V[k];if(!a)continue;for(let i=0;i<a.length;i+=4)if(a[i+3]>=128){const m=to.get(a[i]<<16|a[i+1]<<8|a[i+2]);if(m){a[i]=m[0];a[i+1]=m[1];a[i+2]=m[2];}}}}
// the input the import card opens: one for the page, kept off screen (not display:none, which some phones refuse to open)
function cskFileInput(){let f=document.getElementById('sk-file');if(f)return f;f=document.createElement('input');f.type='file';f.id='sk-file';f.tabIndex=-1;
  f.style.cssText='position:fixed;left:-200px;top:0;width:1px;height:1px;opacity:0;pointer-events:none';
  f.addEventListener('change',()=>{const file=f.files&&f.files[0];if(file)cskImportFile(file);setTimeout(()=>{try{f.value='';}catch(e){}},0);});document.body.appendChild(f);return f;}
// pictures dropped on the skin screen, or pasted while it is open
function cskSkinsOpen(){const el=document.getElementById('skins');return!!el&&!el.classList.contains('hidden');}
function cskFileFrom(dt){if(!dt)return null;if(dt.files&&dt.files.length)return dt.files[0];for(const it of dt.items||[])if(it.kind==='file'){const f=it.getAsFile();if(f)return f;}return null;}
document.addEventListener('paste',e=>{if(!cskSkinsOpen())return;const f=cskFileFrom(e.clipboardData);if(!f)return;e.preventDefault();cskImportFile(f);});
document.addEventListener('dragover',e=>{if(!cskSkinsOpen())return;e.preventDefault();try{e.dataTransfer.dropEffect='copy';}catch(x){}$('skins').classList.add('sk-drop');});
document.addEventListener('dragleave',e=>{if(e.target===document.documentElement||!e.relatedTarget){const el=document.getElementById('skins');if(el)el.classList.remove('sk-drop');}});
document.addEventListener('drop',e=>{if(!cskSkinsOpen())return;e.preventDefault();$('skins').classList.remove('sk-drop');const f=cskFileFrom(e.dataTransfer);if(f)cskImportFile(f);});
// the file's bytes → pixels. PNG files are read here (exact colours, no image element and no canvas, so nothing a page's rules or
// a browser's colour handling can get in the way of); anything else goes through the browser's own decoders, one after another
async function cskFileBytes(file){if(typeof file.arrayBuffer==='function')return new Uint8Array(await file.arrayBuffer());
  return await new Promise((ok,ng)=>{const r=new FileReader();r.onload=()=>ok(new Uint8Array(r.result));r.onerror=()=>ng(r.error);r.readAsArrayBuffer(file);});}
async function cskPNG(b){
  if(typeof DecompressionStream!=='function'||!b||b.length<45)return null;const sig=[137,80,78,71,13,10,26,10];for(let i=0;i<8;i++)if(b[i]!==sig[i])return null;
  const u32=(a,i)=>((a[i]<<24)|(a[i+1]<<16)|(a[i+2]<<8)|a[i+3])>>>0;let p=8,W=0,H=0,bd=0,ct=0,il=0,pal=null,trns=null;const parts=[];
  while(p+12<=b.length){const n=u32(b,p),t=String.fromCharCode(b[p+4],b[p+5],b[p+6],b[p+7]);if(p+12+n>b.length)break;const d=b.subarray(p+8,p+8+n);p+=12+n;
    if(t==='IHDR'){W=u32(d,0);H=u32(d,4);bd=d[8];ct=d[9];il=d[12];}else if(t==='PLTE')pal=d;else if(t==='tRNS')trns=d;else if(t==='IDAT')parts.push(d);else if(t==='IEND')break;}
  const ch={0:1,2:3,3:1,4:2,6:4}[ct];if(!W||!H||W*H>4096*4096||il||!parts.length||!ch||[1,2,4,8,16].indexOf(bd)<0||(ct===3&&!pal))return null;
  const raw=new Uint8Array(await new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
  const bits=ch*bd,bpp=Math.max(1,bits>>3),stride=Math.ceil(W*bits/8);if(raw.length<(stride+1)*H)return null;const px=new Uint8Array(stride*H);
  for(let y=0;y<H;y++){const f=raw[y*(stride+1)],s0=y*(stride+1)+1,o=y*stride;
    for(let i=0;i<stride;i++){const a=i>=bpp?px[o+i-bpp]:0,u=y?px[o-stride+i]:0,c=(y&&i>=bpp)?px[o-stride+i-bpp]:0;let v=raw[s0+i];
      if(f===1)v+=a;else if(f===2)v+=u;else if(f===3)v+=(a+u)>>1;else if(f===4){const pa=Math.abs(u-c),pb=Math.abs(a-c),pc=Math.abs(a+u-2*c);v+=(pa<=pb&&pa<=pc)?a:(pb<=pc?u:c);}
      px[o+i]=v;}}
  const mx=(1<<bd)-1,val=(o,x,k)=>{if(bd===8)return px[o+x*ch+k];if(bd===16){const i=o+(x*ch+k)*2;return(px[i]<<8)|px[i+1];}const bi=(x*ch+k)*bd;return(px[o+(bi>>3)]>>(8-bd-(bi&7)))&mx;};
  const to8=v=>bd===16?v>>8:bd===8?v:Math.round(v*255/mx),key=trns&&(ct===0||ct===2)?[u32([0,0,trns[0],trns[1]],0),u32([0,0,trns[2]|0,trns[3]|0],0),u32([0,0,trns[4]|0,trns[5]|0],0)]:null;
  const out=new Uint8ClampedArray(W*H*4);
  for(let y=0;y<H;y++){const o=y*stride;for(let x=0;x<W;x++){const q=(y*W+x)*4;
    if(ct===3){const i=val(o,x,0);out[q]=pal[i*3]|0;out[q+1]=pal[i*3+1]|0;out[q+2]=pal[i*3+2]|0;out[q+3]=trns&&i<trns.length?trns[i]:255;}
    else if(ct===0||ct===4){const g=val(o,x,0);out[q]=out[q+1]=out[q+2]=to8(g);out[q+3]=ct===4?to8(val(o,x,1)):(key&&g===key[0]?0:255);}
    else{const r=val(o,x,0),g=val(o,x,1),bl=val(o,x,2);out[q]=to8(r);out[q+1]=to8(g);out[q+2]=to8(bl);out[q+3]=ct===6?to8(val(o,x,3)):(key&&r===key[0]&&g===key[1]&&bl===key[2]?0:255);}}}
  return{w:W,h:H,data:out,how:'png'};}
function cskPixelsOf(src,W,H,how){if(!W||!H)throw new Error('size');const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});
  g.clearRect(0,0,W,H);g.drawImage(src,0,0);return{w:W,h:H,data:g.getImageData(0,0,W,H).data,how};}
const cskLoadImg=src=>new Promise((ok,ng)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>ng(new Error('img'));im.src=src;});
async function cskReadPixels(file){let bytes=null;try{bytes=await cskFileBytes(file);}catch(e){}
  if(bytes){try{const r=await cskPNG(bytes);if(r)return r;}catch(e){}}
  if(typeof createImageBitmap==='function')for(const opt of[{premultiplyAlpha:'none',colorSpaceConversion:'none'},null]){
    try{const bm=await(opt?createImageBitmap(file,opt):createImageBitmap(file));const r=cskPixelsOf(bm,bm.width,bm.height,'bitmap');try{bm.close();}catch(e){}return r;}catch(e){}}
  try{const url=await new Promise((ok,ng)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>ng(r.error);r.readAsDataURL(file);});const im=await cskLoadImg(url);return cskPixelsOf(im,im.naturalWidth,im.naturalHeight,'data');}catch(e){}
  try{const url=URL.createObjectURL(file);try{const im=await cskLoadImg(url);return cskPixelsOf(im,im.naturalWidth,im.naturalHeight,'blob');}finally{setTimeout(()=>URL.revokeObjectURL(url),3000);}}catch(e){}
  return null;}
// any size of the skin's own picture: 64×64 (or the old 64×32), and the same picture made bigger (128, 256, 512, …, even an uneven scale)
function cskSkinSize(img){const w=img.w,h=img.h,r=w/h,H=Math.abs(r-1)<=0.04?64:Math.abs(r-2)<=0.08?32:0;if(!H)return{err:'shape'};if(w<64)return{err:'small'};
  if(w===64&&h===H)return{data:img.data,H};const out=new Uint8ClampedArray(64*H*4),sx=w/64,sy=h/H;
  for(let y=0;y<H;y++){const py=Math.min(h-1,Math.floor((y+0.5)*sy));for(let x=0;x<64;x++){const qx=Math.min(w-1,Math.floor((x+0.5)*sx)),i=(py*w+qx)*4,o=(y*64+x)*4;
    out[o]=img.data[i];out[o+1]=img.data[i+1];out[o+2]=img.data[i+2];out[o+3]=img.data[i+3];}}
  return{data:out,H};}
async function cskImportFile(file){
  const say=(t,ok)=>{CSKUI.imp={t,ok};if(cskSkinsOpen())cskRender();toast(t);};
  if(!file){say('画像を受け取れませんでした。もう一度選んでください',false);return;}
  if(file.size>20*1024*1024){say('ファイルが大きすぎます（'+Math.round(file.size/1048576)+'MB）。スキンの画像（数KBのPNG）を選んでください',false);return;}
  CSKUI.imp={t:'読み込み中…',ok:true};if(cskSkinsOpen())cskRender();
  let img=null;try{img=await cskReadPixels(file);}catch(e){img=null;}
  if(!img){say('この画像を読み取れませんでした（'+(file.type||'形式不明')+'）。PNG のスキン画像を選んでください',false);return;}
  const z=cskSkinSize(img);
  if(z.err==='shape'){say('この画像（'+img.w+'×'+img.h+'）はスキンの形ではありません。キャラクターの絵ではなく、スキンのページの「ダウンロード」で保存した、展開図のような正方形の画像（64×64）を選んでください',false);return;}
  if(z.err==='small'){say('画像が小さすぎます（'+img.w+'×'+img.h+'）。64×64 のスキン画像を選んでください',false);return;}
  const r=cskMCFromImage(z.data,64,z.H);let V=null,enc='';for(const mx of[240,120,60,30]){const mc=r.mc.slice();cskQuantizeArr(mc,mx);V=cskMCFull(mc,r.slim);enc=cskEncode(V);if(enc.length<=6000)break;}
  if(enc.length>6000){say('色が多すぎて読み込めませんでした',false);return;}
  const d=cskD();if(d.list.length>=CSK_MAX){say('マイスキンは'+CSK_MAX+'こまでです。いらないものを消してから読み込んでください',false);return;}
  let name=cleanName(String(file.name||'').replace(/\.[a-z0-9]+$/i,''),true);if(!name||/^(image|img|blob|clipboard|画像|無題)$/i.test(name))name='読み込んだスキン';
  const e={id:'k'+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36),n:name,d:enc,at:Date.now()};d.list.push(e);cskSave();cskWear('c',e.id);
  say('「'+name+'」を読み込んで着ました'+(V.slim?'（腕が細いタイプ）':'')+'。カードの「描く」で手直しもできます',true);}

