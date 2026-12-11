// ================================================================ あなただけのスキン — slim and realistic, for the owner of the page
// A body of real proportions (HG_SLIM: a smaller head, longer legs, thin arms and legs, a neck) and every face painted at
// the full 16×16 of its tile with light and shade: hair in strands with a swept fringe, eyes with a catchlight, the
// shadow of the nose, lips, ears; an open jacket over a white T-shirt with a zip, a collar, a chain and a belt; slim
// jeans with fades, seams and back pockets; white trainers. Hair, jacket and glasses can be chosen (vipo).
// Only the page's owner (claude.use('user').isOwner(); in the downloaded file: with the MOD unlocked) can wear it;
// everyone sees it on them in multiplayer (the state carries vi = options + 1).
const VIP={own:-1,rem:-1,ownO:-1,remO:-1,owner:null};
const VIP_HAIR=[['黒',[24,22,24],[46,40,42],[86,76,74]],['ブラウン',[50,32,22],[86,58,38],[136,98,66]],['アッシュ',[88,90,98],[132,136,146],[186,190,200]],['金',[158,118,52],[206,166,86],[242,214,142]]];
const VIP_JACKET=[['黒',[22,22,26],[40,40,46],[70,70,80]],['紺',[20,28,56],[34,46,86],[64,80,128]],['カーキ',[64,68,44],[96,100,66],[136,140,96]],['白',[196,196,200],[224,224,228],[248,248,250]]];
function vipOpts(v){v=v|0;return{h:v&3,j:(v>>2)&3,g:(v>>4)&1};}
MODHOOK.tex.push(()=>{for(const who of['own','rem']){const t={cu:true,geo:HG_SLIM,vip:true};
  for(const f of CSK_FACES.concat(['neck']))t[f]=nt('VIP_'+who+'_'+f);Object.assign(t,{armS:t.armOR,legS:t.legOR,headS:t.headSR,bodyS:t.bodySR});
  VIP[who]=SKIN_TILES.push(t)-1;}vipPaint(VIP.own,0);vipPaint(VIP.rem,0);VIP.ownO=VIP.remO=0;});
function vipPaint(slot,o){const st=SKIN_TILES[slot];if(!st)return;const O=vipOpts(o);
  const H=VIP_HAIR[O.h].slice(1),J=VIP_JACKET[O.j].slice(1),hd=H[1],hl=H[2];
  const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],k=(c,f)=>[c[0]*f,c[1]*f,c[2]*f];
  const SK=[226,182,150],SKL=[242,204,174],SKS=[198,150,120],SKD=[164,116,92],BL=[222,150,138];
  const TEE=[236,236,232],TEES=[204,204,202],JN=[50,68,110],JNL=[92,116,158],JND=[30,40,70],ST=[196,142,70],SH=[240,240,236],SHS=[196,196,198],SOLE=[214,214,210],MT=[196,200,208],MTL=[244,246,250];
  const HAIR=(x,y,r)=>{const s=((x*5+y*3+((x*x)>>2))%7===0)?hl:((x+y*2)%5===0?H[0]:hd);return mix(s,H[0],r()*0.3);};
  const put=(name,fn,seed)=>{const tile=st[name],tx=(tile%TPR)*16,ty=Math.floor(tile/TPR)*16,r=mulberry32(seed+o*131);
    for(let y=0;y<16;y++)for(let x=0;x<16;x++){let c=fn(x,y,r);const n=(r()-0.5)*5;const i=((ty+y)*AT+tx+x)*4;ATLAS[i]=clamp(Math.round(c[0]+n),0,255);ATLAS[i+1]=clamp(Math.round(c[1]+n),0,255);ATLAS[i+2]=clamp(Math.round(c[2]+n),0,255);ATLAS[i+3]=255;}};
  // ---- the face
  put('headF',(x,y,r)=>{
    const fr=x>=3&&x<=7?4:3;   // a fringe swept to one side
    if(y<fr||(y<=7&&(x<=1||x>=14)))return HAIR(x,y,r);
    if(y===fr&&(x===2||x===8))return mix(hd,SKS,0.5);
    if(O.g){if((y===6||y===9)&&((x>=2&&x<=7)||(x>=8&&x<=13)))return[28,28,32];if(y>=7&&y<=8&&(x===2||x===7||x===8||x===13))return[28,28,32];}
    if(y===6&&((x>=3&&x<=6)||(x>=9&&x<=12)))return x===3||x===12?mix(H[0],SK,0.4):mix(H[0],[20,16,14],0.3);   // eyebrows
    if(y===7){if(x===3||x===12)return[232,228,222];if(x===4||x===10)return[86,58,38];if(x===5||x===11)return[30,20,16];if(x===6||x===9)return[226,222,216];}
    if(y===8){if(x===4||x===5||x===10||x===11)return x===4||x===10?[64,42,28]:[44,30,22];if(x===3||x===6||x===9||x===12)return SKS;}
    if(y===9&&(x===7))return SKL;if(y===9&&x===8)return mix(SK,SKS,0.6);
    if(y===10&&(x===7||x===8))return SKD;if(y===10&&(x===6||x===9))return mix(SK,SKS,0.5);
    if(y===12&&x>=6&&x<=9)return[176,104,96];if(y===13&&(x===7||x===8))return[208,132,122];if(y===12&&(x===5||x===10))return mix(SK,SKS,0.5);
    let c=SK;if(y<=5)c=mix(SK,SKL,0.55);
    if(y>=9&&y<=11&&((x>=2&&x<=4)||(x>=11&&x<=13)))c=mix(c,BL,0.28);
    if(x===2||x===13)c=mix(c,SKS,0.45);
    if(y>=13){const e=Math.abs(x-7.5)/7.5;c=mix(c,SKS,(y-12)*0.12+e*0.35);}
    if(O.g&&y>=7&&y<=8&&((x>=3&&x<=6)||(x>=9&&x<=12)))c=mix(c,[180,210,230],0.15);
    return c;},11);
  // the right side: hair behind and above, the ear, the jaw toward the front (u=1 is the front)
  const side=(x,y,r)=>{
    if(y<=3)return HAIR(x,y,r);
    if(x<=6&&y<=10)return y>=9?mix(HAIR(x,y,r),SKS,(y-8)*0.35):HAIR(x,y,r);
    if(x>=9&&x<=10&&y<=7)return HAIR(x,y,r);
    if(x>=6&&x<=8&&y>=6&&y<=10){if(x===7&&y>=7&&y<=9)return SKD;return y===6||y===10?SKS:mix(SK,SKS,0.3);}
    if(x===15&&y===7)return[40,28,22];
    let c=SK;if(y>=12&&x>=8)c=mix(SK,SKS,0.35+(y-12)*0.12);if(x<=7&&y>=11)c=mix(SK,SKS,0.4);if(y<=5)c=mix(c,SKL,0.3);return c;};
  put('headSR',side,12);put('headSL',(x,y,r)=>side(15-x,y,r),12);
  put('headB',(x,y,r)=>{if(y<=10)return HAIR(x,y,r);if(y<=12)return mix(HAIR(x,y,r),SKS,(y-10)*0.4);return mix(SK,SKS,0.45);},13);
  put('headT',(x,y,r)=>{const d=Math.hypot(x-9,y-10);return((Math.atan2(y-10,x-9)*6+d)|0)%3===0?hl:mix(hd,H[0],r()*0.3);},14);
  put('headU',()=>SKS,15);put('neck',(x,y)=>y<5?SKD:mix(SK,SKS,0.4),16);
  // ---- the jacket, open over a white T-shirt
  const jk=(x,y,r,f)=>mix(J[1],f>0?J[2]:J[0],Math.abs(f)*0.6+r()*0.12);
  put('bodyF',(x,y,r)=>{
    if(y>=14){if(x>=5&&x<=10)return(x===7||x===8)&&y===14?MTL:[58,40,30];return x%2?J[0]:J[1];}   // the rib of the jacket, the belt and its buckle
    if(y<=2&&(x<=5||x>=10)){if(y===0&&(x===5||x===10))return TEE;return(x+y)%2?J[0]:mix(J[0],J[1],0.5);}   // the collar
    if(x===4||x===11)return y%2?MT:J[0];   // the zip down the open edges
    if(x>=5&&x<=10){
      if(y===0)return x>=6&&x<=9?SK:TEE;if(y===1&&x>=6&&x<=9)return x===6||x===9?TEES:[222,222,218];
      if((y===2&&(x===6||x===9))||(y===3&&(x===7||x===8)))return MT;if(y===4&&x===7)return MTL;   // a thin chain
      let c=TEE;if(x===5||x===10)c=TEES;if(y>=9&&y<=10&&(x===6||x===9))c=mix(TEE,TEES,0.6);if(y>=12)c=mix(TEE,TEES,0.4);return c;}
    if(y>=8&&y<=11&&((x<=3&&y-8===3-x)||(x>=12&&y-8===x-12)))return J[0];   // the pocket slits
    return jk(x,y,r,y>=3&&y<=6&&(x===1||x===2||x===13||x===14)?0.6:(y>=9?-0.3:0));},21);
  put('bodyB',(x,y,r)=>{if(y<=1)return(x+y)%2?J[0]:mix(J[0],J[1],0.5);if(y>=14)return x%2?J[0]:J[1];if(y===4)return J[0];if(x===7||x===8)return mix(J[1],J[0],0.35);
    if(y>=6&&y<=8&&x>=6&&x<=9&&((x+y)%2===0||y===7))return mix(J[2],[230,230,230],0.4);   // a small mark between the shoulders
    return jk(x,y,r,y<=3?0.4:y>=10?-0.3:0);},22);
  const bside=(x,y,r)=>{if(y>=14)return x%2?J[0]:J[1];if(x===7||x===8)return J[0];return jk(x,y,r,y<=2?0.5:0);};
  put('bodySR',bside,23);put('bodySL',(x,y,r)=>bside(15-x,y,r),23);
  put('bodyT',(x,y,r)=>{if(y<=4&&x>=5&&x<=10)return x>=6&&x<=9?SK:TEE;return jk(x,y,r,0.3);},24);
  // ---- sleeves, cuffs, hands (a watch on the left wrist)
  const sleeve=(x,y,r,back,watch,seam)=>{
    if(y>=14)return y===15?mix(SK,SKS,0.5):(x===0||x===15?SKS:SK);
    if(y>=12)return watch&&y===13?(x>=5&&x<=10?(x===7||x===8?MTL:MT):[30,30,34]):(x%2?J[0]:J[1]);
    if((y===6||y===7)&&(back?(x>=3&&x<=12&&(x+y)%3!==0):(x>=6&&x<=9&&x%2===y%2)))return J[0];   // the crease at the elbow
    if(seam&&(x===7||x===8))return mix(J[1],J[0],0.5);
    return jk(x,y,r,y<=2?0.55:y>=9?-0.2:(x<=2?0.25:0));};
  put('armRF',(x,y,r)=>sleeve(x,y,r,false,false),31);put('armLF',(x,y,r)=>sleeve(x,y,r,false,true),32);
  put('armRB',(x,y,r)=>sleeve(x,y,r,true,false),33);put('armLB',(x,y,r)=>sleeve(x,y,r,true,true),34);
  put('armOR',(x,y,r)=>sleeve(x,y,r,false,false,true),35);put('armOL',(x,y,r)=>sleeve(15-x,y,r,false,false,true),35);
  put('armT',(x,y,r)=>jk(x,y,r,0.4),36);put('armU',()=>SKS,37);
  // ---- slim jeans and white trainers
  const jean=(x,y,r,f)=>{let c=mix(JN,JND,r()*0.25);
    if(f===0){if(y>=1&&y<=6&&x>=4&&x<=11)c=mix(c,JNL,0.35*(1-Math.abs(x-7.5)/4));if(y>=7&&y<=8&&x>=5&&x<=10)c=mix(c,JNL,0.3);if(y<=2&&(x+y*2)%5===0)c=mix(c,JNL,0.5);}
    if(f===1){if(y>=1&&y<=4&&x>=3&&x<=12){if(y===1||y===4||x===3||x===12)return ST;c=mix(c,JND,0.2);}if((y===8||y===9)&&x%3===0)c=JND;}
    if(f===2&&(x===7||x===8))return y%2?ST:mix(JN,JND,0.5);
    if(y===11)c=mix(c,JNL,0.45);return c;};
  const shoe=(x,y,f)=>{if(y===15)return x%3===0?SHS:SOLE;if(f===0&&y<=13&&x>=5&&x<=10)return(x+y)%2?SHS:[226,226,224];if(f===2&&y===13&&x>=4&&x<=11)return[70,74,84];if(f===1&&y>=13&&x>=6&&x<=9)return[190,190,194];return SH;};
  const leg=f=>(x,y,r)=>y>=12?shoe(x,y,f):jean(x,y,r,f);
  put('legRF',leg(0),41);put('legLF',leg(0),42);put('legRB',leg(1),43);put('legLB',leg(1),44);put('legOR',leg(2),45);put('legOL',(x,y,r)=>leg(2)(15-x,y,r),45);
  put('legU',(x,y)=>(x+y)%3===0?[90,90,96]:[150,150,154],46);
  // the menus draw from the 2D copy of the atlas too
  try{const g=atlasCanvas.getContext('2d');for(const f of CSK_FACES.concat(['neck'])){const t=st[f],tx=(t%TPR)*16,ty=Math.floor(t/TPR)*16,im=g.createImageData(16,16);
    for(let y=0;y<16;y++)im.data.set(ATLAS.subarray(((ty+y)*AT+tx)*4,((ty+y)*AT+tx+16)*4),y*64);g.putImageData(im,tx,ty);}}catch(e){}
  if(typeof CSK!=='undefined')CSK.dirty=true;}
// ---- who may wear it
function vipAllowed(){if(VIP.owner===true)return true;if(VIP.owner===null)return!!(settings.mod&&settings.mod.unlocked);return false;}
setTimeout(async()=>{try{if(!window.claude||typeof window.claude.use!=='function'){VIP.owner=null;return;}const u=await window.claude.use('user');
  if(!u){VIP.owner=null;return;}let o=typeof u.isOwner==='function'?u.isOwner():false;if(o&&typeof o.then==='function')o=await o;VIP.owner=!!o;}catch(e){VIP.owner=null;}
  if(typeof cskUpdateIcon==='function')cskUpdateIcon();if(typeof cskRenderSoon==='function')cskRenderSoon();},500);
function vipWearing(){return!!settings.vip&&vipAllowed();}
function vipMine(){const o=settings.vipo|0;if(VIP.ownO!==o){vipPaint(VIP.own,o);VIP.ownO=o;}return VIP.own;}
function vipRemote(o){o=o|0;if(VIP.remO!==o){vipPaint(VIP.rem,o);VIP.remO=o;}return VIP.rem;}
function vipWire(){return vipWearing()?(settings.vipo|0)+1:0;}
// ---- a 3D look at a skin made of tiles (the special one), from the 2D atlas copy
function vipDraw3D(cv,slot,turn){const g=cv.getContext('2d'),W=cv.width,Hh=cv.height,st=SKIN_TILES[slot],G=st.geo||HG_CLASSIC;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,Hh);g.imageSmoothingEnabled=false;
  const src=t=>[(t%TPR)*16,Math.floor(t/TPR)*16];
  const L=G.lx,th=G.th,ua=G.ua,fa=G.fa,b=G.body,h=G.head,armTop=G.ay+ua[4],armBot=G.ay+fa[1];
  const B=[[-L+th[0],0,th[2],-L+th[3],G.hip,th[5],{f:st.legLF,b:st.legLB,r:st.legOR,l:st.legOL,t:st.legU}],
    [L+th[0],0,th[2],L+th[3],G.hip,th[5],{f:st.legRF,b:st.legRB,r:st.legOR,l:st.legOL,t:st.legU}],
    [b[0],b[1],b[2],b[3],b[4],b[5],{f:st.bodyF,b:st.bodyB,r:st.bodySR,l:st.bodySL,t:st.bodyT}],
    [-G.ax+ua[0],armBot,ua[2],-G.ax+ua[3],armTop,ua[5],{f:st.armLF,b:st.armLB,r:st.armOR,l:st.armOL,t:st.armT}],
    [G.ax+ua[0],armBot,ua[2],G.ax+ua[3],armTop,ua[5],{f:st.armRF,b:st.armRB,r:st.armOR,l:st.armOL,t:st.armT}],
    [h[0],G.hy+h[1],h[2],h[3],G.hy+h[4],h[5],{f:st.headF,b:st.headB,r:st.headSR,l:st.headSL,t:st.headT}]];
  if(G.neck)B.splice(5,0,[G.neck[0],G.neck[1],G.neck[2],G.neck[3],G.neck[4],G.neck[5],{f:st.neck,b:st.neck,r:st.neck,l:st.neck,t:st.neck}]);
  const a=[0.62,-0.62,Math.PI-0.62,Math.PI+0.62][turn&3],ca=Math.cos(a),sa=Math.sin(a),s=Math.min(W/22,Hh/38),ox=W/2,oy=Hh-s*3;
  const P=(x,y,z)=>{const rx=x*ca-z*sa,rz=x*sa+z*ca;return[ox-rx*s,oy-y*s+rz*s*0.28];},depth=(x,y,z)=>x*sa+z*ca,quads=[];
  for(const[x0,y0,z0,x1,y1,z1,F]of B){
    const Fc=[[F.f,[x1,y1,z0],[x0,y1,z0],[x1,y0,z0],[0,0,-1]],[F.b,[x0,y1,z1],[x1,y1,z1],[x0,y0,z1],[0,0,1]],[F.r,[x1,y1,z1],[x1,y1,z0],[x1,y0,z1],[1,0,0]],[F.l,[x0,y1,z0],[x0,y1,z1],[x0,y0,z0],[-1,0,0]],[F.t,[x0,y1,z0],[x1,y1,z0],[x0,y1,z1],[0,1,0]]];
    for(const[t,o,u,v,n]of Fc){const nz=n[0]*sa+n[2]*ca;if(n[1]===0&&nz>-0.05)continue;quads.push({t,o,u,v,d:depth((x0+x1)/2+n[0]*(x1-x0)/2,(y0+y1)/2,(z0+z1)/2+n[2]*(z1-z0)/2)-(n[1]?0.01:0)});}}
  quads.sort((p,q)=>q.d-p.d);
  for(const q of quads){const O=P(...q.o),U=P(...q.u),V=P(...q.v),[sx,sy]=src(q.t);g.setTransform((U[0]-O[0])/16,(U[1]-O[1])/16,(V[0]-O[0])/16,(V[1]-O[1])/16,O[0],O[1]);g.drawImage(atlasCanvas,sx,sy,16,16,0,0,16,16);}
  g.setTransform(1,0,0,1,0,0);}
// ---- its place on the skin screen: only for the owner
function cskVipSection(on){const host=document.getElementById('sk-tpl');if(!host)return;let sec=document.getElementById('sk-vip');
  if(!vipAllowed()){if(sec)sec.remove();const h=document.getElementById('sk-viph');if(h)h.remove();return;}
  if(!sec){const h=document.createElement('div');h.className='sk-h';h.id='sk-viph';h.textContent='あなただけのスキン（このページの持ち主だけが着られます）';
    sec=document.createElement('div');sec.id='sk-vip';sec.style.cssText='display:flex;gap:12px;align-items:center;flex-wrap:wrap;background:rgba(255,230,168,.08);border:1px solid rgba(255,230,168,.35);border-radius:8px;padding:8px;margin-bottom:4px';
    host.parentNode.insertBefore(h,host.previousElementSibling);host.parentNode.insertBefore(sec,host.previousElementSibling);}
  sec.textContent='';const o=vipOpts(settings.vipo|0);
  const card=document.createElement('div');card.className='sk-card'+(on?' on':'');card.style.width='96px';const cv=document.createElement('canvas');cv.width=72;cv.height=120;cv.style.cssText='width:72px;height:120px';
  vipMine();vipDraw3D(cv,VIP.own,0);const b=document.createElement('b');b.textContent=on?'着ています':'これを着る';card.append(cv,b);card.onclick=()=>{cskWear('v');cskRender();};
  const opt=document.createElement('div');opt.style.cssText='display:flex;flex-direction:column;gap:6px;font-size:12px;text-align:left;flex:1;min-width:200px';
  const row=(label,list,cur,set)=>{const r=document.createElement('div');r.style.cssText='display:flex;align-items:center;gap:5px;flex-wrap:wrap';const l=document.createElement('span');l.textContent=label;l.style.minWidth='68px';r.appendChild(l);
    list.forEach((e,i)=>{const x=document.createElement('button');x.className='small'+(i===cur?' on':'');x.style.cssText='padding:3px 8px;min-width:0;width:auto;display:flex;align-items:center;gap:4px';
      if(e[1]){const sw=document.createElement('i');sw.style.cssText=`display:inline-block;width:12px;height:12px;border-radius:3px;border:1px solid #fff8;background:rgb(${e[2]})`;x.appendChild(sw);}
      x.appendChild(document.createTextNode(e[0]));x.onclick=ev=>{ev.stopPropagation();set(i);};r.appendChild(x);});opt.appendChild(r);};
  const setO=fn=>{const q=vipOpts(settings.vipo|0);fn(q);settings.vipo=q.h|(q.j<<2)|(q.g<<4);settings.vip=true;saveSettings();vipMine();cskUpdateIcon();cskRender();if(typeof frPublish==='function')frPublish(true);};
  row('髪の色',VIP_HAIR,o.h,i=>setO(q=>{q.h=i;}));row('ジャケット',VIP_JACKET,o.j,i=>setO(q=>{q.j=i;}));row('メガネ',[['なし'],['あり']],o.g,i=>setO(q=>{q.g=i;}));
  const note=document.createElement('div');note.style.cssText='color:#9ab;font-size:11px';note.textContent='細身で、本物の人に近い体の割合（頭が小さく、足が長い）のスキンです。マルチプレイでは、ほかの人にもこの姿で見えます。';opt.appendChild(note);
  sec.append(card,opt);}
