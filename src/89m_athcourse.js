// ================================================================ アスレ: the course — gimmicks in three strengths, laid out in five phases
// Phases of 30 levels: 1 導入 (wide platforms, one gimmick at a time, each shown first in a safe version) · 2 応用 (narrower,
// longer, normal versions) · 3 タイミング (moving, appearing, crumbling, doors, rising lava) · 4 組み合わせ (two gimmicks at
// once) · 5 総合 (short bursts back to back, fewer checkpoints, a finale). Every level is a short run-up and one high point
// (10-20 s), and its checkpoint sits right before it. The sceneries of 15 levels stay; each leans on its own gimmicks.
const ATH_GIM={
  jump:{name:'ジャンプ',at:1,th:[0]},
  ladder:{name:'はしご',at:4,th:[1,7],hint:'はしごに向かって前へ進むと登れます'},
  slime:{name:'スライム',at:7,th:[1,6],hint:'スライムに落ちると高く跳ね返ります（しゃがむと跳ねません）'},
  ice:{name:'氷の滑走',at:10,th:[3],hint:'氷の上はよく滑ります。早めに力を抜こう'},
  ceiling:{name:'低い天井',at:14,th:[7,2],hint:'天井が低いので高く跳べません。距離に注意'},
  swim:{name:'水泳',at:18,th:[4],hint:'水の中はジャンプで浮き上がれます。岸に向かえば上がれます'},
  branch:{name:'分かれ道',at:22,th:[0,3],hint:'緑はかんたんで長い道、赤はむずかしくて短い道'},
  maze:{name:'迷路',at:26,th:[1,6],hint:'壁の向こうの出口を探そう'},
  blink:{name:'消える足場',at:31,th:[2,9],hint:'足場は出たり消えたりします。オレンジに変わったらもうすぐ消えます'},
  crumble:{name:'崩れる足場',at:35,th:[2,8],hint:'踏むと少しで崩れます。止まらずに進もう'},
  color:{name:'色ブロック',at:40,th:[6,9],hint:''},
  move:{name:'動く足場',at:44,th:[4,5,9],hint:'動く足場に乗ると一緒に運ばれます'},
  elevator:{name:'水のエレベーター',at:50,th:[4],hint:'水の柱の中でジャンプを押し続けると上へ泳げます'},
  door:{name:'開閉するドア',at:61,th:[5,8],hint:'ドアが開いている間に走り抜けよう'},
  wreset:{name:'水に落ちたら戻る',at:64,th:[4],hint:'この区間は水に触れるとスタートに戻されます'},
  lava:{name:'上がってくる溶岩',at:66,th:[8],hint:'溶岩が上がってくる前に、高い足場から高い足場へ渡ろう'},
  gate:{name:'時間制限ドア',at:72,th:[5,9],hint:'金色の感圧板を踏むと奥のドアが開きます。閉まる前に駆け抜けよう'},
  dark:{name:'暗いトンネル',at:80,th:[7],hint:'光る足場を頼りに進もう'},
};
// a 3x5 pixel font for the level numbers built over each checkpoint
const ATH_FONT={'0':['111','101','101','101','111'],'1':['010','110','010','010','111'],'2':['111','001','111','100','111'],'3':['111','001','111','001','111'],'4':['101','101','111','001','001'],
  '5':['111','100','111','001','111'],'6':['111','100','111','101','111'],'7':['111','001','010','010','010'],'8':['111','101','111','101','111'],'9':['111','101','111','001','111'],
  'G':['111','100','101','101','111'],'O':['111','101','101','101','111'],'A':['010','101','111','101','101'],'L':['100','100','100','100','111']};
const ATH_COLORS=[['白','CONCRETE_WHITE','ATH_FAKE_W'],['赤','CONCRETE_RED','ATH_FAKE_R'],['青','CONCRETE_BLUE','ATH_FAKE_B'],['黄','CONCRETE_YELLOW','ATH_FAKE_Y'],['緑','CONCRETE_LIME','ATH_FAKE_L']];
// ---- special blocks for the gimmicks: look-alike blocks you fall through, a warning block, a pressure pad, a dim glowing pad
MODHOOK.tex.push(()=>{
  P('ATH_WARN_T',(x,y,r)=>nz(((x+y)>>2)&1?[255,150,40]:[230,90,20],r,8));
  P('ATH_PLATE_T',(x,y,r)=>{const e=x<2||y<2||x>13||y>13;const c=Math.abs(x-7.5)+Math.abs(y-7.5)<4;return nz(e?[150,110,30]:c?[255,240,150]:[230,180,50],r,6);});
  P('ATH_PLATE_ON_T',(x,y,r)=>{const e=x<2||y<2||x>13||y>13;return nz(e?[90,160,60]:[150,255,140],r,6);});
  P('ATH_DIM_T',(x,y,r)=>{const d=Math.hypot(x-7.5,y-7.5);return nz(d<3?[170,220,255]:d<6?[60,90,120]:[30,40,52],r,6);});
});
MODHOOK.items.push(()=>{
  const A={hard:-1,inv:false,drop:null,cat:'build'};
  for(const[,real,fake]of ATH_COLORS){const id=B[real];const t=id!==undefined?FT[id*6]:T.CA_DARK;mk(fake,'アスレの偽ブロック',Object.assign({tiles:t,solid:false,opaque:false},A));}
  mk('ATH_WARN','アスレの消える足場',Object.assign({tiles:T.ATH_WARN_T,light:6,glow:true},A));
  mk('ATH_PLATE','アスレの感圧板',Object.assign({tiles:T.ATH_PLATE_T,light:7,glow:true},A));
  mk('ATH_PLATE_ON','アスレの感圧板（作動中）',Object.assign({tiles:T.ATH_PLATE_ON_T,light:10,glow:true},A));
  mk('ATH_DIM','アスレのほの光る足場',Object.assign({tiles:T.ATH_DIM_T,light:7,glow:true},A));
});
function athSlabTop(k){const s=athSlab(k);return(SLABMAT[s]&&SLABMAT[s].top)||s;}

// ---- building one level
function athBuild(lv,R,plan){
  const T=ATH_TH[lv.th],bl=lv.blocks=[],dyn=lv.dyn=[],reg=lv.regions=[],ph=lv.ph,d=lv.d;
  const P=(x,y,z,id)=>{bl.push(x,y,z,id);},fill=(x0,x1,y0,y1,z0,z1,id)=>{for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)P(x,y,z,id);};
  const pl=T.plat.map(athB),wa=athB(T.wa),pil=athB(T.pil),glass=B.GLASS;
  const style=lv.style;let mat=0;
  // a platform, dressed in this level's style: floating, on a pillar to the ground, mossy rim, or with a lantern on a corner
  const plat=(x0,x1,y,z0,z1,k,id)=>{const big=(x1-x0)>=2&&(z1-z0)>=2;id=id||(k==='slab'?athSlab(T.slab):k==='fence'?athB(T.fence):k==='ice'?(d>=0.75?B.BLUE_ICE:B.PACKED_ICE):pl[(mat++)&1]);
    for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){let b=id;if(style==='rim'&&k==='block'&&big&&(x===x0||x===x1||z===z0||z===z1))b=athB(T.edge);P(x,y,z,b);}
    if(style==='pillar'&&k!=='fence')for(let y2=ATH_FY+1;y2<y;y2++)P(Math.round((x0+x1)/2),y2,Math.round((z0+z1)/2),pil);
    if(style==='lamp'&&big&&k==='block')P(x1,y+1,z1,B.LANTERN);
    if(style==='under'&&k==='block')P(Math.round((x0+x1)/2),y-1,Math.round((z0+z1)/2),athB(T.light));
    lv.minY=Math.min(lv.minY,y);if(!plat.quiet)lv.path.push({x0,x1,y,z0,z1,k});};
  lv.path=[];const wp=(x0,x1,y,z0,z1,k)=>lv.path.push({x0,x1,y,z0,z1,k:k||'block'});
  const cz=c=>Math.round((c.z0+c.z1)/2);
  // ---- an ordinary hop: the landing size and the gap follow the phase; every gap is checked against the player's reach
  const hop=(cur,o={})=>{
    const size=o.size||(ph===0?3:ph===1?2:ph===2?(R()<0.5?2:1):ph===3?(R()<0.3?2:1):1),k=o.kind||'block';
    const up=cur.y<60?0.5:cur.y>76?0.03:0.25,dn=cur.y>70?0.4:0.18;let r=R()*(up+0.4+dn),dy=o.dy!==undefined?o.dy:r<up?1:r<up+0.4?0:-1;
    let ny=Math.max(54,Math.min(80,cur.y+dy)),dyS=ny+ATH_SURF[k]-(cur.y+ATH_SURF[cur.k]);while(dyS>1.0001){ny--;dyS-=1;}
    const run=cur.x1-cur.x0+1,D=athMaxGap(o.d!==undefined?o.d:d,dyS,cur.k,k,run);
    let gx=1;if(D>=2){const top=Math.floor(D+1e-6),u=Math.pow(R(),1.25-1.0*d),lo=Math.min(top,ph>=1?2:1);gx=Math.max(lo,1+Math.min(top-1,Math.floor(u*top)));}
    if(o.gap)gx=Math.max(1,Math.min(o.gap,Math.floor(D+1e-6)));
    let gz=0;if(o.lat!==false&&R()<0.15+0.35*d)for(const c of[2,1])if(Math.hypot(gx,c)<=D+1e-6){gz=c;break;}
    const c=cz(cur),side=c>2?-1:c<-3?1:(R()<0.5?-1:1),lo=o.zmin!==undefined?o.zmin:-6,hi=o.zmax!==undefined?o.zmax:5;
    let z0=gz>0?(side>0?cur.z1+gz+1:cur.z0-gz-size):c+Math.round((R()-0.5)*2)-Math.floor(size/2);z0=Math.max(lo,Math.min(hi-size+1,z0));
    const z1=z0+size-1,rgz=Math.max(0,z0-cur.z1-1,cur.z0-z1-1),x0=cur.x1+gx+1,n={x0,x1:x0+(k==='ice'?1:size-1),y:ny,z0,z1,k};
    plat(n.x0,n.x1,n.y,n.z0,n.z1,k);lv.jumps.push({gx,gz:rgz,dyS,from:cur.k,to:k,d:o.d!==undefined?o.d:d,run});return n;};
  // the safe version of a gimmick seen for the first time: a floor under it, with steps up to where it ends
  const safety=(x0,x1,y,z0,z1,exit)=>{fill(x0,x1,y-3,y-3,z0,z1,athB(T.edge));if(exit){for(let s=0;s<3;s++)fill(exit.x0-1-s,exit.x0-1-s,y-3,exit.y-s,exit.z0,exit.z0,pl[0]);}lv.minY=Math.min(lv.minY,y-3);};
  const SP={
    // a staircase of single pillars, each a jump up and to the side
    spiral:(cur,v)=>{if(cur.y>74){cur=hop(cur,{dy:-1});cur=hop(cur,{dy:-1});}const n0=3+v+(R()<0.5?1:0),sz=ph===0?2:1,g=v===0?1:2;let n=cur,side=cz(cur)>0?-1:1;
      for(let i=0;i<n0;i++){const c=cz(n);let m;
        if(i%2===0){const x0=n.x1+g+1;m={x0,x1:x0+sz-1,y:n.y+1,z0:Math.max(-6,Math.min(6-sz,c-(sz>1?0:0))),k:'block'};m.z1=m.z0+sz-1;lv.jumps.push({gx:g,gz:0,dyS:1,from:n.k,to:'block',d,run:n.x1-n.x0+1});}
        else{let z0=side>0?n.z1+g+1:n.z0-g-sz;if(z0<-6||z0+sz-1>5){side=-side;z0=side>0?n.z1+g+1:n.z0-g-sz;}m={x0:n.x0+(n.x1>n.x0?1:0),x1:n.x0+(n.x1>n.x0?1:0)+sz-1,y:n.y+1,z0,z1:z0+sz-1,k:'block'};side=-side;lv.jumps.push({gx:0,gz:g,dyS:1,from:n.k,to:'block',d,run:1});}
        plat(m.x0,m.x1,m.y,m.z0,m.z1,'block');for(let yy=ATH_FY+1;yy<m.y;yy++)P(m.x0,yy,m.z0,pil);n=m;}
      return n;},
    // fence posts to land on (narrow)
    fence:(cur,v)=>{let n=cur;const k=2+v;for(let i=0;i<k;i++)n=hop(n,{kind:'fence',size:1,dy:i===0?0:(R()<0.5?0:-1),gap:v===0?1:2,lat:v>0});return hop(n,{size:1,dy:0,gap:1});},
    // jumps sideways across the corridor, left and right
    zigzag:(cur,v)=>{let n=cur;const k=3+v,gz=v===0?1:2;let side=cz(cur)>0?-1:1;
      for(let i=0;i<k;i++){const c=cz(n),z=c+side*(gz+1);if(z<-6||z>5){side=-side;}const zz=Math.max(-6,Math.min(5,c+side*(gz+1)));
        const m={x0:n.x1+1,x1:n.x1+1,y:n.y+(i%2&&v>0?1:0),z0:zz,z1:zz,k:'block'};plat(m.x0,m.x1,m.y,m.z0,m.z1,'block');
        lv.jumps.push({gx:0,gz:Math.abs(zz-c)-1,dyS:m.y-n.y,from:n.k,to:'block',d,run:1});n=m;side=-side;}
      return hop(n,{size:2,dy:0,gap:1});},
    // drops onto small targets further down
    drop:(cur,v)=>{if(cur.y<64){for(let i=0;i<3;i++)cur=hop(cur,{dy:1,size:1,gap:1});}let n=cur;const k=2+(v>0?1:0);
      for(let i=0;i<k;i++)n=hop(n,{dy:-(2+(v===2?1:0)),size:v===0?2:1,kind:v>0&&i===k-1&&R()<0.5?'slab':'block',gap:v===0?2:3});return n;},
    // half-block steps upward: each a jump, half a block higher
    slabs:(cur,v)=>{let n=cur;const k=3+v;for(let i=0;i<k;i++){const toSlab=n.k!=='slab';const m=hop(n,{kind:toSlab?'slab':'block',dy:toSlab?1:0,size:v===0?2:1,gap:v===0?2:3,lat:v>0});n=m;}return hop(n,{dy:0,size:2,gap:1});},
    // a full-length running jump
    sprint4:(cur,v)=>{const c=Math.max(-6,Math.min(4,cz(cur))),x=cur.x1+2;plat(x,x+3,cur.y,c,c+1,'block');const g=v===2?4:3;
      lv.jumps.push({gx:1,gz:0,dyS:0,from:cur.k,to:'block',d,run:1},{gx:g,gz:0,dyS:0,from:'block',to:'block',d:Math.max(d,0.72),run:4});
      const n={x0:x+4+g,x1:x+5+g,y:cur.y,z0:c,z1:c+1,k:'block'};plat(n.x0,n.x1,n.y,n.z0,n.z1,'block');return n;},
    jump:(cur,v)=>{const n=2+v+(ph>=3?1:0);for(let i=0;i<n;i++)cur=hop(cur,v===2?{size:1}:{});return cur;},
    ladder:(cur,v,demo)=>{const z=Math.max(-5,Math.min(4,cz(cur))),lad=BLOCKS[B.LADDER].vars?BLOCKS[B.LADDER].vars[0]:B.LADDER,lx=cur.x1+1,y=cur.y,h1=3+(v===0&&R()<0.5?1:0);
      // ladder 1 on the face of pillar A; you climb out onto the pillar's top
      for(let yy=y-1;yy<=y+h1;yy++){P(lx,yy,z,lad);P(lx+1,yy,z,pil);}P(lx,y+h1,z,lad);if(v>0)wp(lx+1,lx+1,y+h1,z,z);
      if(v===0){const zz=z>3?z-1:z,z3=zz===z?z+1:z-1;for(let yy=y-1;yy<=y+h1;yy++){P(lx,yy,z3,lad);P(lx+1,yy,z3,pil);}   // the first ladders are two wide
        plat(lx+1,lx+2,y+h1,zz,zz+1,'block');P(lx+1,y+h1,z,pil);P(lx+1,y+h1,z3,pil);return{x0:lx+1,x1:lx+2,y:y+h1,z0:zz,z1:zz+1,k:'block'};}
      if(v===1){ // the ladder stops: walk sideways along a ledge on the pillar top to where a second ladder goes on up
        const s2=z<=0?1:-1,z2=z+2*s2,h2=3;for(let zz=Math.min(z,z2);zz<=Math.max(z,z2);zz++)P(lx+1,y+h1,zz,pil);wp(lx+1,lx+1,y+h1,z2,z2);
        for(let yy=y+h1+1;yy<=y+h1+h2;yy++){P(lx+1,yy,z2,lad);P(lx+2,yy,z2,pil);}for(let yy=y+1;yy<=y+h1;yy++)P(lx+2,yy,z2,pil);
        plat(lx+2,lx+3,y+h1+h2,z2,z2,'block');return{x0:lx+2,x1:lx+3,y:y+h1+h2,z0:z2,z1:z2,k:'block'};}
      // hard: from the top of pillar A jump across into a second ladder and climb it
      const x2=lx+3;for(let yy=y+h1-1;yy<=y+h1+3;yy++){P(x2,yy,z,lad);P(x2+1,yy,z,pil);}plat(x2+1,x2+2,y+h1+3,z,z,'block');
      lv.jumps.push({ladder:2});return{x0:x2+1,x1:x2+2,y:y+h1+3,z0:z,z1:z,k:'block'};},
    slime:(cur,v,demo)=>{if(cur.y<62){cur=hop(cur,{dy:1,gap:1,size:2});cur=hop(cur,{dy:1,gap:1,size:2});}
      const z0=Math.max(-6,Math.min(3,cz(cur)-1)),L=3,W=v===0?3:2,x=cur.x1+2;fill(x,x+L-1,cur.y-6,cur.y-6,z0,z0+W-1,B.SLIME_BLOCK);
      lv.minY=Math.min(lv.minY,cur.y-6);const n={x0:x+L+2,x1:x+L+3,y:cur.y-3,z0,z1:z0+(v===2?0:1),k:'block'};plat(n.x0,n.x1,n.y,n.z0,n.z1,'block');lv.jumps.push({slime:true});return n;},
    ice:(cur,v,demo)=>{const ice=v===2?B.BLUE_ICE:B.PACKED_ICE,c=Math.max(-5,Math.min(4,cz(cur)));
      if(v===0){const W=2,z0=Math.max(-6,Math.min(6-W,c-1)),x=cur.x1+1;fill(x,x+4,cur.y,cur.y,z0,z0+W-1,ice);fill(x+7,x+10,cur.y,cur.y,z0,z0+W-1,ice);   // slide, jump the gap, slide again
        lv.jumps.push({gx:2,gz:0,dyS:0,from:'ice',to:'ice',d,run:5});const n={x0:x+12,x1:x+13,y:cur.y+1,z0,z1:z0+W-1,k:'block'};plat(n.x0,n.x1,n.y,n.z0,n.z1,'block');lv.jumps.push({gx:1,gz:0,dyS:1,from:'ice',to:'block',d,run:4});return n;}
      if(v===1){const x=cur.x1+1,y=cur.y,s=c<=0?1:-1,za=s>0?c:c-1,zb=za+1,z1=za+4*s,zc=Math.min(z1,z1+s),zd=Math.max(z1,z1+s),e=athB(T.edge);
        fill(x,x+5,y,y,za,zb,ice);fill(x+6,x+6,y,y+1,za,zb,e);                                   // run in, bumper ahead
        fill(x+4,x+5,y,y,Math.min(za,zd),Math.max(zb,zc),ice);for(let xx=x+4;xx<=x+5;xx++)P(xx,y+1,s>0?zd+1:zc-1,e);   // turn, bumper at the side
        fill(x+4,x+9,y,y,zc,zd,ice);
        return hop({x0:x+9,x1:x+9,y,z0:zc,z1:zd,k:'ice'},{gap:1,dy:0,size:2,lat:false});}
      let n=cur;for(let i=0;i<3;i++){n=hop(n,{kind:'ice',size:1,dy:0,gap:i===0?2:1,lat:false});n.x1=n.x0+2;fill(n.x0,n.x1,n.y,n.y,n.z0,n.z1,ice);}return hop(n,{size:2,dy:0,gap:1});},
    ceiling:(cur,v,demo)=>{const top=athSlabTop('STONEBRICK');let n=cur;const pts=[cur];for(let i=0;i<2+v;i++){n=hop(n,{dy:0,gap:v===0?1:2,size:v===2?1:2,lat:false});pts.push(n);}
      for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],z0=Math.min(a.z0,b.z0)-1,z1=Math.max(a.z1,b.z1)+1;fill(a.x0,b.x1,a.y+3,a.y+3,z0,z1,top);}return n;},
    swim:(cur,v,demo)=>{const W=v===0?3:2,c=Math.max(-5,Math.min(4,cz(cur))),z0=Math.max(-6,Math.min(6-W,c-1)),z1=z0+W-1,x0=cur.x1+1,L=9+v*2,y=cur.y,deep=v>0?3:2;
      fill(x0,x0+L-1,y-deep,y-1,z0,z1,B.WATER);fill(x0,x0+L-1,y,y,z0,z1,B.WATER);fill(x0,x0+L-1,y-deep-1,y-deep-1,z0-1,z1+1,wa);fill(x0,x0+L-1,y-deep,y+3,z0-1,z0-1,wa);fill(x0,x0+L-1,y-deep,y+3,z1+1,z1+1,wa);   // tall: you cannot climb out over the side
      if(v>0)for(let g=0;g<v*2;g++){const gx=x0+2+g*3,open=(g&1)?z1:z0;for(let z=z0;z<=z1;z++)if(z!==open)fill(gx,gx,y-deep,y+2,z,z,wa);}   // walls across with a gap at alternate sides: swim a slalom
      lv.minY=Math.min(lv.minY,y-deep-1);const n={x0:x0+L,x1:x0+L+1,y,z0,z1,k:'block'};plat(n.x0,n.x1,n.y,n.z0,n.z1,'block');return n;},
    elevator:(cur,v,demo)=>{const c=Math.max(-5,Math.min(4,cz(cur))),x=cur.x1+1,y=cur.y,H=5+v*2,S=v===0?2:1,z0=c,z1=c+S-1;
      fill(x,x+S-1,y,y,z0,z1,wa);fill(x,x+S-1,y+1,y+H,z0,z1,B.WATER);
      for(let yy=y+1;yy<=y+H+1;yy++){for(let xx=x-1;xx<=x+S;xx++)for(const zz of[z0-1,z1+1])P(xx,yy,zz,glass);for(let zz=z0;zz<=z1;zz++){if(yy>y+2)P(x-1,yy,zz,glass);if(yy<y+H)P(x+S,yy,zz,glass);}}
      const n={x0:x+S,x1:x+S+1,y:y+H-1,z0,z1:Math.max(z1,z0+1),k:'block'};plat(n.x0,n.x1,n.y,n.z0,n.z1,'block');return n;},
    branch:(cur,v,demo)=>{const x=cur.x1+2,y=cur.y;fill(x,x+2,y,y,-6,5,pl[0]);fill(x,x,y,y,-6,-4,B.CONCRETE_LIME);fill(x,x,y,y,3,5,B.CONCRETE_RED);
      // the easy lane (green, z<0): many small hops; the hard lane (red, z>0): a few long ones; both end on one platform
      let a={x0:x,x1:x+2,y,z0:-6,z1:-3,k:'block'},b={x0:x,x1:x+2,y,z0:2,z1:5,k:'block'};
      for(let i=0;i<6;i++)a=hop(a,{size:2,gap:2,dy:i%3===1?1:i%3===2?-1:0,zmin:-6,zmax:-2,d:0.3,lat:false});
      const gHard=v===2?4:3,hd=Math.max(d,0.72);
      for(let it=0;it<12;it++){if(b.x1<a.x1-(gHard-1))b=hop(b,{size:1,gap:gHard,dy:0,zmin:2,zmax:5,lat:false,d:hd});else if(a.x1<b.x1-1)a=hop(a,{size:2,gap:1,dy:0,zmin:-6,zmax:-2,d:0.3,lat:false});else break;}
      const xe=Math.max(a.x1,b.x1)+2;fill(xe,xe+2,y,y,-6,5,pl[1]);lv.jumps.push({gx:xe-a.x1-1,gz:0,dyS:0,from:'block',to:'block',d:0.4,run:2},{gx:xe-b.x1-1,gz:0,dyS:0,from:'block',to:'block',d:hd,run:1});
      fill(x-1,x-1,y+1,y+1,-6,-6,B.LANTERN);return{x0:xe,x1:xe+2,y,z0:-2,z1:1,k:'block'};},
    maze:(cur,v,demo)=>{const N=6,S=2*N+1,x0=cur.x1+2,y=cur.y,zb=-6,w=athB(T.deco==='jungle'||T.deco==='plains'?'LEAVES':T.wa);
      fill(x0,x0+S-1,y,y,zb,zb+S-1,pl[0]);const open=new Set(),vis=new Set(),st=[[0,R()*N|0]];vis.add(st[0].join());
      while(st.length){const[cx,cz2]=st[st.length-1],nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[cx+a,cz2+b]).filter(([a,b])=>a>=0&&b>=0&&a<N&&b<N&&!vis.has(a+','+b));
        if(!nb.length){st.pop();continue;}const q=nb[(R()*nb.length)|0];open.add([cx*2+1+(q[0]-cx),cz2*2+1+(q[1]-cz2)].join());vis.add(q.join());st.push(q);}
      const ein=2*((R()*N)|0)+1,eout=2*((R()*N)|0)+1;
      for(let i=0;i<S;i++)for(let j=0;j<S;j++){const cell=(i&1)&&(j&1);if(cell||open.has(i+','+j))continue;if((i===0&&j===ein)||(i===S-1&&j===eout))continue;fill(x0+i,x0+i,y+1,y+3,zb+j,zb+j,w);}
      if(v===2){fill(x0,x0+S-1,y+4,y+4,-8,7,wa);for(let i=0;i<6;i++)P(x0+1+2*((R()*N)|0),y,zb+1+2*((R()*N)|0),B.ATH_DIM);}   // dark maze: a few glowing floor tiles
      // a step up to the entrance from the run-up platform
      fill(cur.x1+1,cur.x1+1,y,y,Math.min(cz(cur),zb+ein),Math.max(cz(cur),zb+ein),pl[1]);const n={x0:x0+S+1,x1:x0+S+2,y,z0:zb+eout-1,z1:zb+eout,k:'block'};fill(x0+S,x0+S,y,y,zb+eout,zb+eout,pl[1]);plat(n.x0,n.x1,n.y,n.z0,n.z1,'block');return n;},
    blink:(cur,v,demo)=>{const K=v===0?4:v===1?5:6,G=v===2?3:2,Pd=v===0?4.2:v===1?3.4:2.8,on=v===0?0.82:v===1?0.75:0.7,sz=v===0?2:1;let n=cur;const x0=cur.x1;
      for(let i=0;i<K;i++){n=hop(n,{size:sz,gap:v===2?2:1,dy:0,lat:v>0});const cells=[];for(let x=n.x0;x<=n.x1;x++)for(let z=n.z0;z<=n.z1;z++)cells.push([x,n.y,z]);
        dyn.push({t:'blink',cells,id:pl[i&1],P:Pd,on,ph:(i%G)/G});}
      const e=hop(n,{size:2,gap:1,dy:0});if(demo)safety(x0+1,e.x0-1,cur.y,Math.min(cur.z0,e.z0)-1,Math.max(cur.z1,e.z1)+1,e);return e;},
    crumble:(cur,v,demo)=>{const dl=v===0?0.95:v===1?0.65:0.45;let cells=[],n;const x0=cur.x1;
      n=cur;const sz=v===0?2:1;for(let i=0;i<5+v;i++){n=hop(n,{size:sz,gap:v===2?2:1,dy:0,lat:v>0});for(let x=n.x0;x<=n.x1;x++)for(let z=n.z0;z<=n.z1;z++)cells.push([x,n.y,z]);}
      for(const c of cells)P(c[0],c[1],c[2],pl[1]);dyn.push({t:'crumble',cells,id:pl[1],delay:dl,back:3});
      const e=hop(n,{size:2,gap:1,dy:0});if(demo)safety(x0+1,e.x0-1,cur.y,Math.min(cur.z0,e.z0)-1,Math.max(cur.z1,e.z1)+1,e);return e;},
    color:(cur,v,demo)=>{const nc=v===0?2:v===1?3:4,ci=(R()*ATH_COLORS.length)|0,cols=[ci];while(cols.length<nc){const k=(R()*ATH_COLORS.length)|0;if(!cols.includes(k))cols.push(k);}
      const L=v===0?9:11,W=v===0?5:7,c=Math.max(-6+((W-1)>>1),Math.min(5-((W-1)>>1),cz(cur))),z0=c-((W-1)>>1),x0=cur.x1+1,y=cur.y,path=new Set();
      let pz=c;for(let x=0;x<L;x++){path.add(x+','+pz);const r=R();if(x<L-1&&r<0.45){const nz2=Math.max(z0,Math.min(z0+W-1,pz+(R()<0.5?-1:1)));path.add(x+','+nz2);pz=nz2;}}
      for(let x=0;x<L;x++)for(let z=z0;z<z0+W;z++){const real=path.has(x+','+z);
        if(real){if(x%3===1&&x<L-1&&x>0)continue;if(v===2&&x%3===2&&x<L-1)continue;P(x0+x,y,z,athB(ATH_COLORS[ci][1]));}
        else{const k=cols[1+((R()*(nc-1))|0)];P(x0+x,y,z,B[ATH_COLORS[k][2]]);}}
      lv.color=ATH_COLORS[ci][0];for(let z=z0-1;z<=z0+W;z++)P(x0,y+4,z,athB(ATH_COLORS[ci][1]));
      lv.minY=Math.min(lv.minY,y);const n={x0:x0+L+1,x1:x0+L+2,y,z0:pz-1<-6?pz:pz-1,z1:pz-1<-6?pz+1:pz,k:'block'};plat(n.x0,n.x1,n.y,n.z0,n.z1,'block');
      lv.jumps.push({gx:1,gz:0,dyS:0,from:'block',to:'block',d,run:1});return n;},
    move:(cur,v,demo,count)=>{let n=cur;const x0=cur.x1;for(let m=0;m<(v===2?2:1);m++){const S=v===0?3:2,c=Math.max(-6,Math.min(6-S,cz(n)-((S-1)>>1))),Dst=6+v*2,st=v===0?0.5:v===1?0.36:0.3,a=n.x1+2;
        const cells=[];for(let x=0;x<S;x++)for(let z=0;z<(v===2?1:S);z++)cells.push([x,0,z]);
        dyn.push({t:'move',cells,id:pl[1],ox:a,oy:n.y,oz:c,axis:0,len:Dst,st,pause:1.3,ph:R()});
        for(const q of cells)P(a+q[0],n.y,c+q[2],pl[1]);
        n={x0:a+Dst+S+1,x1:a+Dst+S+2,y:n.y,z0:c,z1:c+1,k:'block'};plat(n.x0,n.x1,n.y,n.z0,n.z1,'block');}
      if(demo)safety(x0+1,n.x0-1,cur.y,Math.min(cur.z0,n.z0)-1,Math.max(cur.z1,n.z1)+1,n);return n;},
    door:(cur,v,demo)=>{const W=v===0?3:2,c=Math.max(-6,Math.min(6-W,cz(cur)-1)),nd=1+v,L=3+nd*4,x0=cur.x1+1,y=cur.y,Pd=v===0?3.6:v===1?3.0:2.6,op=v===0?0.55:v===1?0.48:0.42;
      fill(x0,x0+L-1,y,y,c,c+W-1,pl[0]);
      for(let k=0;k<nd;k++){const dx=x0+2+k*4,cells=[];for(let yy=y+1;yy<=y+3;yy++)for(let z=c;z<c+W;z++)cells.push([dx,yy,z]);
        fill(dx,dx,y-1,y+4,c-2,c-1,athB(T.arch));fill(dx,dx,y-1,y+4,c+W,c+W+1,athB(T.arch));fill(dx,dx,y+4,y+4,c,c+W-1,athB(T.arch));
        for(const q of cells)P(q[0],q[1],q[2],athB(T.wb));dyn.push({t:'door',cells,id:athB(T.wb),P:Pd,open:op,ph:k*0.28});
        if(k<nd-1){for(let z=c;z<c+W;z++){P(dx+2,y,z,0);if(v>0)P(dx+1,y,z,0);}}}   // gaps to jump between the doors
      const n={x0:x0+L,x1:x0+L+1,y,z0:c,z1:c+W-1,k:'block'};plat(n.x0,n.x1,n.y,n.z0,n.z1,'block');return n;},
    lava:(cur,v,demo)=>{const W=5,c=Math.max(-4,Math.min(3,cz(cur))),z0=c-2,z1=c+2,x0=cur.x1+1,y=cur.y,Lx=10+v*2,Pd=v===0?7:v===1?5.6:4.6,rise=v===0?2:2.2;
      fill(x0,x0+Lx-1,y-2,y-2,z0-1,z1+1,wa);fill(x0,x0+Lx-1,y-1,y+4,z0-1,z0-1,wa);fill(x0,x0+Lx-1,y-1,y+4,z1+1,z1+1,wa);fill(x0,x0+Lx-1,y-1,y-1,z0,z1,B.LAVA);   // tall walls: no walking along the rim
      // stepping stones at the lava's level, and raised islands that it never reaches
      const stones=new Set(),isl=new Set();let pz=c;const gap=v===2?2:1;let x=0;
      while(x<Lx){const isIsland=(x%(gap===1?4:6))===3||x===Lx-1;if(isIsland){isl.add(x+','+pz);}else stones.add(x+','+pz);x+=gap+1;if(v>0&&R()<0.35)pz=Math.max(z0,Math.min(z1,pz+(R()<0.5?-1:1)));}
      const cells=[];for(let i=0;i<Lx;i++)for(let z=z0;z<=z1;z++){const k=i+','+z;if(isl.has(k)){P(x0+i,y,z,athB(T.edge));P(x0+i,y+1,z,athB(T.edge));continue;}
        if(stones.has(k))P(x0+i,y,z,pl[0]);else P(x0+i,y,z,B.LAVA);cells.push([x0+i,y+1,z]);}
      dyn.push({t:'lava',cells,P:Pd,rise,ph:0});lv.minY=Math.min(lv.minY,y-2);
      const n={x0:x0+Lx,x1:x0+Lx+1,y:y+1,z0:Math.max(-6,pz-1),z1:Math.max(-6,pz-1)+1,k:'block'};plat(n.x0,n.x1,n.y,n.z0,n.z1,'block');return n;},
    gate:(cur,v,demo)=>{const W=2,c=Math.max(-6,Math.min(4,cz(cur))),x0=cur.x1+1,y=cur.y,L=8+v*4;
      P(x0,y,c,B.ATH_PLATE);P(x0,y,c+1,B.ATH_PLATE);fill(x0+1,x0+L-1,y,y,c,c+1,pl[0]);
      for(let k=0;k<1+v*2;k++){const gx=x0+3+k*(v===2?4:3);if(gx<x0+L-3){P(gx,y,c,0);P(gx,y,c+1,0);if(v===2){P(gx+1,y,c,0);P(gx+1,y,c+1,0);}}}   /* 2-wide gaps leave 2 blocks to land on */   // gaps to jump on the run
      const gx=x0+L,cells=[];for(let yy=y+1;yy<=y+3;yy++)for(let z=c;z<=c+1;z++)cells.push([gx,yy,z]);
      fill(gx,gx,y,y,c,c+1,pl[0]);fill(gx,gx,y-1,y+4,c-2,c-1,athB(T.arch));fill(gx,gx,y-1,y+4,c+2,c+3,athB(T.arch));fill(gx,gx,y+4,y+4,c,c+1,athB(T.arch));for(const q of cells)P(q[0],q[1],q[2],athB(T.wb));
      dyn.push({t:'gate',plate:[[x0,y,c],[x0,y,c+1]],cells,id:athB(T.wb),dur:L/5.6+(v===0?3.2:v===1?2.2:1.4)});
      const n={x0:gx+1,x1:gx+2,y,z0:c,z1:c+1,k:'block'};plat(n.x0,n.x1,n.y,n.z0,n.z1,'block');return n;},
  };
  // wrappers: a roof that makes it dark, a pool that sends you back, a ceiling over the jumps
  const WRAP={
    dark:(inner,cur,v,demo)=>{const x0=cur.x1+1;const n=inner(cur);const top=Math.max(cur.y,n.y)+5;fill(x0,n.x0-1,top,top,-8,7,wa);
      // glowing pads show the way in the dark
      for(let i=0;i<bl.length;i+=4){const x=bl[i],y=bl[i+1],id=bl[i+3];if(x>x0&&x<n.x0&&y<top&&(id===pl[0]||id===pl[1])&&R()<(v===2?0.35:0.7))bl[i+3]=B.ATH_DIM;}
      lv.dark=[x0,n.x0-1];return n;},
    wreset:(inner,cur,v,demo)=>{const x0=cur.x1+1;const n=inner(cur);const y=Math.min(cur.y,n.y)-3;fill(x0,n.x0-1,y,y,-7,6,B.WATER);fill(x0,n.x0-1,y-1,y-1,-7,6,wa);
      reg.push({t:'water',x0,x1:n.x0-1});lv.minY=Math.min(lv.minY,y-1);return n;},
  };
  const HX={P,fill,plat,hop,wp,cz,lv,R,d,ph,pl,pil,wa,T,dyn,reg,safety,glass,bl,SP,WRAP};const SPX=typeof athSPX==='function'?athSPX(HX):{},WX=typeof athWX==='function'?athWX(HX):{};
  // ---- the level: checkpoint, a short run-up, the high point(s), a last easy hop
  const cp=lv.cp,goal=lv.n>ATH_N;
  for(let x=cp.x0;x<=cp.x1;x++)for(let z=cp.z0;z<=cp.z1;z++){const rim=z===cp.z0||z===cp.z1;P(x,cp.y,z,goal?B.ATH_GOAL:rim?athB(T.edge):B.ATH_CP);}
  const ar=athB(T.arch);for(const z of[cp.z0-1,cp.z1+1])for(let y=cp.y-2;y<=cp.y+5;y++)P(cp.x0,y,z,ar);
  for(let z=cp.z0-1;z<=cp.z1+1;z++)P(cp.x0,cp.y+6,z,ar);P(cp.x0,cp.y+5,cp.z0+1,B.LANTERN);P(cp.x0,cp.y+5,cp.z1-1,B.LANTERN);
  const txt=goal?'GOAL':String(lv.n),wd=txt.length*4-1,zc=Math.round((cp.z0+cp.z1)/2),zs=zc-Math.floor(wd/2),dg=goal?B.GOLD_BLOCK:athB(T.dig);
  for(let i=0;i<txt.length;i++){const F=ATH_FONT[txt[i]];for(let r=0;r<5;r++)for(let c=0;c<3;c++)if(F[r][c]==='1')P(cp.x0,cp.y+12-r,zs+i*4+c,dg);}
  if(goal)return null;
  let cur={x0:cp.x0,x1:cp.x1,y:cp.y,z0:cp.z0,z1:cp.z1,k:'block'};
  const runUp=1;for(let i=0;i<runUp;i++)cur=hop(cur);
  for(let i=0;i<plan.length;i++){const[g,v0,demo,wrap,o0]=plan[i],o=o0||{};const v=v0|0;if((g==='ladder'||g==='elevator'||o.up)&&cur.y>70){cur=hop(cur,{dy:-1});cur=hop(cur,{dy:-1});}
    if(o.high&&cur.y<o.high){while(cur.y<o.high)cur=hop(cur,{dy:1,gap:1,size:2,lat:false});}
    let fn=c=>(SP[g]||SPX[g])(c,v,demo,o);const ws=wrap?[].concat(wrap):[];for(const w of ws){const inner=fn;fn=c=>(WRAP[w]||WX[w])(inner,c,v,demo,o);}
    const from=Object.assign({},cur),pi0=lv.path.length;cur=fn(cur);(lv.sp=lv.sp||[]).push({g,v,t:o.t,wrap:ws.join('+')||undefined,from,to:Object.assign({},cur),p0:pi0,p1:lv.path.length});
    if(i<plan.length-1)cur=hop(cur,{size:Math.max(2,3-ph),dy:0,gap:o.link||(ph===0?1:2),lat:false});}
  return cur;
}
// ---- parkour moves (every level is built from these and the gimmicks, in turn)
const ATH_PK={spiral:{name:'柱のらせん',at:1},drop:{name:'下りジャンプ',at:2},zigzag:{name:'横ジャンプ',at:3},slabs:{name:'ハーフブロック登り',at:12},
  fence:{name:'フェンス渡り',at:52},sprint4:{name:'助走ジャンプ',at:96},jump:{name:'ジャンプ',at:1}};
// ---- the plan of every level: parkour moves and gimmicks alternate; the count grows with the phase; nothing repeats soon
function athPlans(){
  const out=[],seen=new Set(),R=mulberry32(ATH_SEED^0x5a17),recentG=[],recentP=[],recentSig=[];
  const COMBOS=[['ice','slime'],['move','wreset'],['branch','dark'],['color','dark'],['ice','ceiling'],['crumble','blink'],['door','crumble'],['lava','move'],['gate','crumble'],['blink','wreset'],['ladder','dark'],['maze','dark'],['blink','move'],['door','blink'],['ice','crumble']];
  const wrapG=g=>g==='dark'||g==='wreset';
  for(let n=1;n<=ATH_N;n++){const ph=Math.floor((n-1)/30),th=Math.min(9,Math.floor((n-1)/15));
    const AG=Object.keys(ATH_GIM).filter(g=>g!=='jump'&&ATH_GIM[g].at<=n),AP=Object.keys(ATH_PK).filter(g=>(g!=='jump'||n<8)&&ATH_PK[g].at<=n);
    const strength=(g,tab)=>{const age=n-tab[g].at;if(age<6||ph===0)return 0;if(ph===1)return age<15?0:1;if(ph===2)return R()<0.6?1:2;return R()<0.35?1:2;};
    const pickFrom=(A,recent,tab,not,thW)=>{let tot=0;const w=A.map(g=>{let x=1;if(not.includes(g))x=0;const ri=recent.lastIndexOf(g);if(ri>=0)x*=0.08+0.09*(recent.length-1-ri);
        if(thW&&tab[g].th&&tab[g].th.includes(th))x*=3;if(g==='swim'||g==='maze')x*=0.45;if(wrapG(g))x*=0.6;tot+=x;return x;});
      let r=R()*tot;for(let i=0;i<A.length;i++)if((r-=w[i])<=0)return A[i];return A.find(g=>!not.includes(g))||A[0];};
    const fresh=AG.find(g=>!seen.has(g));const nG=fresh?1:ph===0?1:ph===1?(R()<0.5?1:2):ph<4?2:(R()<0.5?2:3),nP=2;
    let G=[];
    for(let tries=0;tries<8;tries++){G=[];
      if(fresh)G.push(fresh);
      else if(ph===3&&R()<0.7){const c=COMBOS.filter(cb=>cb.every(g=>AG.includes(g)));const cb=c[(R()*c.length)|0];if(cb)G.push(...cb);}
      while(G.length<nG){const g=pickFrom(AG,recentG,ATH_GIM,G,true);if(G.includes(g))break;G.push(g);}
      var sig=G.slice().sort().join();if(fresh||!recentSig.includes(sig))break;}
    const Pm=[];for(let i=0;i<nP;i++)Pm.push(pickFrom(AP,recentP,ATH_PK,Pm,false));
    // put it together: move, gimmick, move, gimmick...; the wrappers (dark / water) go round a move or the next gimmick
    const plan=[];let gi=0,pi=0;
    const addG=g=>{const v=fresh===g?0:strength(g,ATH_GIM);if(wrapG(g)){const inner=G.find((x,k)=>k>G.indexOf(g)&&!wrapG(x));if(inner&&!plan.some(q=>q[0]===inner)){plan.push([inner,strength(inner,ATH_GIM),false,g]);G.splice(G.indexOf(inner),1);}else{const m=AP.filter(x=>x!=='jump'&&!Pm.includes(x));const mv=m.length?m[(R()*m.length)|0]:'spiral';plan.push([mv,strength(mv,ATH_PK),false,g]);}}
      else plan.push([g,v,fresh===g]);};
    if(fresh){plan.push([Pm[0],strength(Pm[0],ATH_PK)]);addG(fresh);if(Pm[1])plan.push([Pm[1],strength(Pm[1],ATH_PK)]);plan.intro=fresh;}
    else{for(let k=0;k<12&&(pi<Pm.length||gi<G.length);k++){if((k%2===0&&pi<Pm.length)||gi>=G.length){const m=Pm[pi++];plan.push([m,strength(m,ATH_PK)]);}else{const g=G[gi++];if(g)addG(g);}}}
    if(n===ATH_N){plan.length=0;plan.push(['drop',2],['spiral',2],['gate',2,false],['sprint4',2]);plan.finale=true;}
    seen.add(fresh);for(const q of plan){if(ATH_GIM[q[0]]&&q[0]!=='jump')recentG.push(q[0]);if(q[3])recentG.push(q[3]);if(ATH_PK[q[0]])recentP.push(q[0]);}
    while(recentG.length>14)recentG.shift();while(recentP.length>8)recentP.shift();recentSig.push(sig);if(recentSig.length>10)recentSig.shift();
    out.push(plan);}
  return out;}
const ATH_STYLES=['float','pillar','rim','lamp','under'];
function athLayout(){if(ATH.L)return ATH.L;
  const L=[],plans=athPlans();let x=0,y=62,z=0;
  for(let n=1;n<=ATH_N+1;n++){
    const d=athDiff(Math.min(n,ATH_N)),th=Math.min(9,Math.floor((Math.min(n,ATH_N)-1)/15)),ph=Math.min(4,Math.floor((Math.min(n,ATH_N)-1)/30)),R=mulberry32(ATH_SEED+n*7919);
    const zc=Math.max(-3,Math.min(2,z)),cp={x0:x,x1:x+4,y,z0:zc-3,z1:zc+3,k:'cp'};
    const lv={n,d,th,ph,cp,minY:y,jumps:[],style:ATH_STYLES[(R()*ATH_STYLES.length)|0],plan:n<=ATH_N?plans[n-1]:[]};L.push(lv);
    const cur=athBuild(lv,R,lv.plan);
    let xmin=1e9,xmax=-1e9;for(let i=0;i<lv.blocks.length;i+=4){const bx=lv.blocks[i];if(bx<xmin)xmin=bx;if(bx>xmax)xmax=bx;}lv.xmin=xmin-1;lv.xmax=xmax+1;
    if(!cur)break;
    // an easy last hop onto the next checkpoint
    const dy=cur.y>70?-1:cur.y<58?1:0,ny=cur.y+dy,dyS=ny+1-(cur.y+ATH_SURF[cur.k]),g=Math.max(1,Math.min(2,Math.floor(athMaxGap(Math.min(d,0.4),dyS,cur.k,'block',cur.x1-cur.x0+1))));
    lv.jumps.push({gx:g,gz:0,dyS,from:cur.k,to:'cp',d:Math.min(d,0.4),run:cur.x1-cur.x0+1});
    x=cur.x1+g+1;y=ny;z=Math.round((cur.z0+cur.z1)/2);
  }
  ATH.L=L;return L;}
function athBlocks(n){return athLayout()[n-1].blocks;}
function athGimName(lv){const p=lv.plan||[];if(!p.length)return'';const nm=k=>(ATH_GIM[k]&&ATH_GIM[k].name)||(ATH_PK[k]&&ATH_PK[k].name)||k;
  const list=p.map(([g,,,w])=>w?nm(w)+'＋'+nm(g):nm(g));return(p.finale?'フィナーレ：':'')+list.join('・')+(lv.color?'（'+lv.color+'だけ）':'');}

// ---- the moving parts, run only for the levels around the player
const ATHD={clock:0,lastLv:-1};
function athSet(x,y,z,id){if(world.getBlock(x,y,z)!==id)world.setBlock(x,y,z,id,false,true);}
function athStandCell(){const p=player;if(!p.onGround)return null;return[Math.floor(p.pos[0]),Math.floor(p.pos[1]-0.08),Math.floor(p.pos[2])];}
// standing on this cell, even with only part of the feet on it
function athOnCell(x,y,z){const p=player;return p.onGround&&Math.abs(p.pos[1]-(y+1))<0.15&&p.pos[0]+0.3>x&&p.pos[0]-0.3<x+1&&p.pos[2]+0.3>z&&p.pos[2]-0.3<z+1;}
function athInCells(cells){const p=player,x0=p.pos[0]-0.3,x1=p.pos[0]+0.3,z0=p.pos[2]-0.3,z1=p.pos[2]+0.3,y0=p.pos[1],y1=p.pos[1]+1.8;
  return cells.some(c=>c[0]+1>x0&&c[0]<x1&&c[2]+1>z0&&c[2]<z1&&c[1]+1>y0&&c[1]<y1);}
function athDynReset(lv){for(const o of lv.dyn||[]){if(o.t==='crumble'){o.st=null;for(const c of o.cells)athSet(c[0],c[1],c[2],o.id);}if(o.t==='gate'){o.openT=0;for(const c of o.cells)athSet(c[0],c[1],c[2],o.id);for(const c of o.plate)athSet(c[0],c[1],c[2],B.ATH_PLATE);}}}
function athDynTick(dt){
  ATHD.clock+=dt;const t=ATHD.clock,L=athLayout(),sc=athStandCell(),p=player;
  for(let n=Math.max(1,ATH.lv-1);n<=Math.min(ATH_N,ATH.lv+1);n++){const lv=L[n-1];
    for(const o of lv.dyn||[]){
      if(o.t==='blink'){const f=((t/o.P+o.ph)%1+1)%1,s=f<o.on-0.16?1:f<o.on?2:0;if(s===o.s)continue;if(s!==0&&o.s===0&&athInCells(o.cells))continue;o.s=s;   /* never come back inside the player */
       
        if(s===0&&athInCells(o.cells.map(c=>[c[0],c[1]+1,c[2]])))p.onGround=false;for(const c of o.cells)athSet(c[0],c[1],c[2],s===1?o.id:s===2?(o.warn||B.ATH_WARN):(o.off||0));}
      else if(o.t==='door'){const f=((t/o.P+o.ph)%1+1)%1,open=f<o.open;if(open===o.s)continue;if(!open&&athInCells(o.cells))continue;o.s=open;for(const c of o.cells)athSet(c[0],c[1],c[2],open?0:o.id);}
      else if(o.t==='move'){const cyc=2*(o.len*o.st+o.pause),f=((t/cyc+o.ph)%1+1)%1*cyc;let pos;
        if(f<o.pause)pos=0;else if(f<o.pause+o.len*o.st)pos=Math.floor((f-o.pause)/o.st);else if(f<2*o.pause+o.len*o.st)pos=o.len;else pos=o.len-Math.floor((f-2*o.pause-o.len*o.st)/o.st);
        pos=Math.max(0,Math.min(o.len,pos));if(pos===o.pos)continue;const old=o.pos===undefined?0:o.pos,dx=pos-old;
        const riding=o.cells.some(c=>athOnCell(o.ox+old+c[0],o.oy,o.oz+c[2]));
        for(const c of o.cells)athSet(o.ox+old+c[0],o.oy,o.oz+c[2],0);for(const c of o.cells)athSet(o.ox+pos+c[0],o.oy,o.oz+c[2],o.id);o.pos=pos;
        if(riding)p.pos[0]+=dx;}
      else if(o.t==='crumble'){o.st=o.st||new Map();const k=sc?sc.join():null;
        if(k&&o.cells.some(c=>c.join()===k)&&!o.st.has(k)){o.st.set(k,{t:o.delay,ph:0});athSet(sc[0],sc[1],sc[2],B.ATH_WARN);}
        for(const[key,s]of o.st){s.t-=dt;const c=key.split(',').map(Number);
          if(s.ph===0&&s.t<=0){s.ph=1;s.t=o.back;athSet(c[0],c[1],c[2],0);}
          else if(s.ph===1&&s.t<=0&&!athInCells([c])){o.st.delete(key);athSet(c[0],c[1],c[2],o.id);}}}
      else if(o.t==='lava'){const f=((t/o.P+o.ph)%1+1)%1,up=f>1-o.rise/o.P,warn=!up&&f>1-(o.rise+1.1)/o.P;
        if(warn&&Math.random()<dt*14){const c=o.cells[(Math.random()*o.cells.length)|0];if(typeof wq==='function')wq({x:c[0]+Math.random(),y:c[1]+0.05,z:c[2]+Math.random(),vy:2+Math.random()*1.5,g:7,tile:T.LAVA,s:0.05,life:0.7,glow:true});}
        if(up===o.s)continue;o.s=up;for(const c of o.cells)athSet(c[0],c[1],c[2],up?B.LAVA:0);}
      else if(o.t==='gate'){o.openT=Math.max(0,(o.openT||0)-dt);
        if(sc&&o.plate.some(c=>c[0]===sc[0]&&c[1]===sc[1]&&c[2]===sc[2])&&o.openT<o.dur-0.2){if(!o.openT)athFlash('ドアが開いた！ 急げ！');o.openT=o.dur;}
        const open=o.openT>0;if(open!==o.s&&!(!open&&athInCells(o.cells))){o.s=open;for(const c of o.cells)athSet(c[0],c[1],c[2],open?0:o.id);for(const c of o.plate)athSet(c[0],c[1],c[2],open?B.ATH_PLATE_ON:B.ATH_PLATE);}
        if(open&&o.openT<3&&Math.floor(o.openT*2)!==o.tick){o.tick=Math.floor(o.openT*2);if(o.openT>0.3)athFlash('のこり '+Math.ceil(o.openT)+' 秒');}}
    }}
  // touching what sends you back: lava anywhere, water in the marked stretches
  const lv=L[ATH.lv-1];if(p.inLava)return'lava';
  if(p.inWater)for(const r of lv.regions||[])if(r.t==='water'&&p.pos[0]>=r.x0&&p.pos[0]<r.x1+1)return'water';
  return null;
}
// ---- the look of each scenery: snow, leaves, embers, bubbles, spores, dust, drips, sparkles drifting by
const ATH_AMB=[{c:'CONCRETE_LIME',vy:-0.6,n:2},{c:'CONCRETE_GREEN',vy:-0.7,n:3},{c:'TC_YELLOW',vy:0.1,n:3,side:1.2},{c:'CONCRETE_WHITE',vy:-1.0,n:6},{c:'CONCRETE_LIGHT_BLUE',vy:0.9,n:3},
  {c:'TC_ORANGE',vy:0.15,n:3,side:1.4},{c:'CONCRETE_PINK',vy:0.25,n:3},{c:'CONCRETE_LIGHT_BLUE',vy:-2.5,n:2},{c:'CONCRETE_ORANGE',vy:1.2,n:4},{c:'CONCRETE_YELLOW',vy:0.2,n:2}];
function athAmbient(dt,th){const a=ATH_AMB[th];if(!a||typeof wq!=='function')return;const tl=T[a.c];if(tl===undefined)return;
  if(Math.random()>dt*a.n*4)return;const p=player.pos;
  wq({x:p[0]+(Math.random()-0.3)*18,y:p[1]+(a.vy<0?6+Math.random()*4:-3+Math.random()*3),z:p[2]+(Math.random()-0.5)*12,vx:(a.side||0.3)*(Math.random()-0.3),vy:a.vy,vz:(Math.random()-0.5)*0.4,g:0,dr:0,tile:tl,s:0.02,life:5,glow:th===8,
    fn:(q,dt2)=>{q.t+=dt2;q.x+=q.vx*dt2+Math.sin(q.t*1.7+q.z)*0.01;q.y+=q.vy*dt2;q.z+=q.vz*dt2;}});}
