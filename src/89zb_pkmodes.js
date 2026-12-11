// ================================================================ アスレMOD: 150レベル, タイムアタック, 対戦レース, 無限ラン
// (天空の塔 and ギミック迷宮 are in 89zc_pktower.js)

// ---------------------------------------------------------------- 1. 150レベル — the course of before, moved here
pkDef({id:'l150',name:'150レベル',icon:'list',col:'#ffd23a',
  desc:'今までの全150レベル。レベル1はかんたん、50でふつう、100から本格的に難しくなります。15レベルごとに景色が変わり、途中から続けられます。',
  buttons:[['続きから',0],['レベル1から',1]],
  rec(){const P=athLoadP();return(P.best?'ベスト '+P.best.score.toLocaleString()+'点（'+athFmt(P.best.t)+'）<br>':'')+'続き：レベル'+P.lv;},
  play(a){if(PK.on)pkCleanup(true);if(typeof ST!=='undefined'&&ST.on&&typeof stCleanup==='function')stCleanup(true);
    if(a===1){try{const o=JSON.parse(localStorage.getItem('aro_ath')||'{}');o.lv=1;o.t=0;o.falls=0;localStorage.setItem('aro_ath',JSON.stringify(o));}catch(e){}}
    athStart();}});

// ---------------------------------------------------------------- shared by the courses with a start and a goal
// 3, 2, 1, GO! with the player held on the start platform
function pkCountdown(S,dt,onGo){S.cd-=dt;const n=Math.ceil(S.cd);
  if(n!==S.cdn){S.cdn=n;if(n>0){pkBig(String(n));try{sfx.click&&sfx.click();}catch(e){}}}
  if(S.cd<=0){S.ph='run';pkFreeze(false);pkBig('GO!','#9cf08a');try{sfx.pop&&sfx.pop(player.pos.slice());}catch(e){}onGo&&onGo();}}
function pkCourseStep(S,dt){const r=pkRunCourse(S.C,dt);if(!r)return null;
  if(r.ev==='hit'){S.falls=(S.falls|0)+1;pkDynReset(S.L[S.C.i]);pkPut(pkCpPos(S.L[S.C.i]));pkFlash((PK_HIT[r.kind]||'落下！')+' チェックポイントへ');}
  else if(r.ev==='cp'){S.C.i++;spawnPoint=pkCpPos(S.L[S.C.i]);pkFlash('チェックポイント '+S.C.i+'　'+pkFmt(S.t),'#c8ffd0');try{sfx.pop&&sfx.pop(player.pos.slice());}catch(e){}}
  return r.ev;}
function pkCourseReset(S){for(const lv of S.L)pkDynReset(lv);S.C.i=0;S.t=0;S.falls=0;S.ph='count';S.cd=3.2;S.cdn=0;pkPut(S.start);pkFreeze(true);}
function pkCourseMap(S,L){S.L=L;S.idx=pkIndex([].concat(...L.map(l=>l.blocks)));S.C={L,i:0};S.x0=L[0].cp.x0;S.xg=L[L.length-1].cp.x0;S.start=pkCpPos(L[0]);}
const PK_MEDAL=[['金','#ffd23a'],['銀','#dfe4ec'],['銅','#d58a48']];
function taMedal(len,t){if(!(t>0)||!len)return-1;const v=len/t;return v>=3.3?0:v>=2.5?1:v>=1.8?2:-1;}

// ---------------------------------------------------------------- 2. タイムアタック — ten short courses, your best time and your own ghost
// each course mixes moves of the 150 levels into a new order, in the scenery of one of the ten areas
const TA_C=[
  {name:'草原スプリント',th:0,segs:[[[1,0],[3,0]],[[6,0],[9,1]],[[2,0],[10,0]]]},
  {name:'ジャングルの枝渡り',th:1,segs:[[[69,0],[5,0]],[[68,0],[23,0]],[[70,2],[4,0]]]},
  {name:'砂漠の遺跡ダッシュ',th:2,segs:[[[31,0],[7,0]],[[35,0],[38,0]],[[36,0],[39,0]]]},
  {name:'雪山すべり',th:3,segs:[[[11,0],[14,0]],[[13,0],[18,0]],[[16,0],[15,0]]]},
  {name:'海の飛び石',th:4,segs:[[[41,0],[45,0]],[[42,0],[49,0]],[[44,0],[48,0]]]},
  {name:'荒野の岩場',th:5,segs:[[[21,0],[26,0]],[[22,0],[65,0]],[[64,0],[104,0]]]},
  {name:'キノコの森',th:6,segs:[[[61,0],[63,0]],[[62,0],[73,0]],[[66,0],[67,0]]]},
  {name:'洞窟の闇',th:7,segs:[[[51,0],[53,0]],[[55,0],[57,0]],[[52,0],[54,0]]]},
  {name:'ネザーの溶岩橋',th:8,segs:[[[103,0]],[[81,0],[36,0]],[[101,0],[37,0]]]},
  {name:'天空の回廊',th:9,segs:[[[121,0],[123,0]],[[127,0],[120,0]],[[135,0],[131,0]]]},
];
function pkSegsOf(C,cap){return C.segs.map((sg,j)=>{const r=Math.max(...sg.map(s=>s[0]));const steps=sg.map(([row,st])=>ATH_TABLE[row-1][2][st]);
  return pkSeg(r,C.th,steps,{d:Math.min(cap||0.82,athDiff(r)),title:C.name});});}
function taLayout(k){const C=TA_C[k];return pkCourse({x:400+k*1200,y:62,seed:77001+k*131,segs:pkSegsOf(C)});}
function taStart(k){k=((k|0)%TA_C.length+TA_C.length)%TA_C.length;const C=TA_C[k];
  if(!pkEnter('ta',5100+k))return;const S=PK.st;S.k=k;pkCourseMap(S,taLayout(k));S.len=S.xg-S.x0;
  const R=(pkRec().ta||{})[k];S.best=R&&R.t>0?R.t:null;S.ghost=pkOpt('ta','ghost')!=='off'&&R&&R.g&&R.g.a&&R.g.a.length>6?R.g:null;
  if(S.ghost)S.gh=pkFig({skin:SKIN_GHOST,name:'ゴースト（ベスト '+pkFmt(S.best)+'）',glow:12});
  dayTime=ATH_TH[C.th].time;pkCourseReset(S);S.ph='wait';
  beginLoading('タイムアタック：'+C.name);}
function taFinish(){const S=PK.st,k=S.k,t=S.t;S.ph='done';let nb=false,prev=null,cnt=0;
  pkRecPut(o=>{o.ta=o.ta||{};const r=o.ta[k]||{};prev=r.t>0?r.t:null;nb=!prev||t<prev;if(nb){r.t=t;r.g={a:S.rec.a};r.falls=S.falls;r.len=S.len;}r.n=(r.n|0)+1;cnt=r.n;o.ta[k]=r;});
  const m=taMedal(S.len,t),gl=S.L[S.L.length-1].cp;pkFireworks(gl.x0+2,gl.y+5,(gl.z0+gl.z1)/2,3);
  pkTelop('ゴール！',pkFmt(t)+(nb?'　自己ベスト！':''));
  const rows=[['タイム',pkFmt(t)],['落下',S.falls+' 回'],[nb?'自己ベスト更新！':'自己ベスト',pkFmt(nb?t:prev)+(prev&&nb?'（'+(prev-t).toFixed(1)+' 秒ちぢめた）':'')]];
  if(m>=0)rows.push(['メダル',`[[medal|${PK_MEDAL[m][1]}]] ${PK_MEDAL[m][0]}`]);else rows.push(['銅メダルまで',pkFmt(S.len/1.8)+' 以内']);
  setTimeout(()=>{if(!PK.on||PK.id!=='ta')return;pkResults(pkResHTML('タイムアタック '+(k+1)+'. '+TA_C[k].name,nb?'自己ベスト！':'ゴール！',rows,'#ffe3a6'),
    [['もう一度',()=>{taRetry();}],['次のコース',()=>taStart(k+1)],['アスレをやめる',()=>pkStop()]]);},1400);}
function taRetry(){const S=PK.st;if(PK.id!=='ta')return;const R=(pkRec().ta||{})[S.k];S.best=R&&R.t>0?R.t:null;
  if(pkOpt('ta','ghost')!=='off'&&R&&R.g&&R.g.a&&R.g.a.length>6){S.ghost=R.g;if(!S.gh)S.gh=pkFig({skin:SKIN_GHOST,glow:12});S.gh.name='ゴースト（ベスト '+pkFmt(S.best)+'）';}
  pkCourseReset(S);}
pkDef({id:'ta',name:'タイムアタック',icon:'clock',col:'#7fd0ff',
  desc:'10個の短いコースを速さで競います。ベストタイムとメダル（金・銀・銅）が残り、次からは自分のいちばん速い走りが[[ghost]]ゴーストになって一緒に走ります。',
  opts:[{k:'ghost',label:'ゴースト',vals:[['on','表示する'],['off','表示しない']],def:'on'}],
  rec(){const R=pkRec().ta||{};let n=0,g=0;for(let k=0;k<TA_C.length;k++){const r=R[k];if(r&&r.t>0){n++;if(taMedal(r.len,r.t)===0)g++;}}return'クリア '+n+'/'+TA_C.length+(g?'<br>[[medal|#ffd23a]]金 '+g:'');},
  card(){const R=pkRec().ta||{};let h='<div style="display:grid;grid-template-columns:1fr auto auto;gap:4px 8px;align-items:center;margin-top:6px;font-size:13px">';
    TA_C.forEach((C,k)=>{const r=R[k],m=r&&r.t>0?taMedal(r.len,r.t):-1;
      h+=`<span>${k+1}. ${C.name}<small style="color:#9ab;margin-left:6px">${ATH_TH[C.th].name}</small></span><span style="font-variant-numeric:tabular-nums;color:#ffe3a6">${m>=0?ico('medal',PK_MEDAL[m][1])+' ':''}${r&&r.t>0?pkFmt(r.t):'--:--.-'}</span><button class="small pk-ta" data-k="${k}" title="あそぶ">${ico('play')}</button>`;});
    return h+'</div>';},
  bind(el,on){el.querySelectorAll('.pk-ta').forEach(b=>{b.disabled=!on;b.style.opacity=on?'1':'0.5';b.onclick=()=>pkPlay('ta',+b.dataset.k);});},
  play(k){taStart(k|0);},restart(){taRetry();},
  gen(w,c){const S=PK.st;if(!S.L)return;pkCourseGround(c,S.L,40,26);pkPutIdx(c,S.idx);},
  tick(dt){const S=PK.st;if(!S.L)return;const p=player;
    if(S.ph==='wait'){S.ph='count';pkPut(S.start);pkFreeze(true);pkTelop((S.k+1)+'. '+TA_C[S.k].name,S.best?'ベスト '+pkFmt(S.best):'はじめての挑戦');}
    else if(S.ph==='count')pkCountdown(S,dt,()=>{S.rec=pkRecStart();S.t=0;});
    else if(S.ph==='run'){S.t+=dt;pkRecStep(S.rec,dt);if(pkCourseStep(S,dt)==='goal')taFinish();}
    if(S.gh&&S.ghost){const g=pkGhostAt(S.ghost,S.ph==='run'?S.t:S.ph==='done'?1e9:0);if(g)pkFigTo(S.gh,g[0],g[1],g[2],dt);}
    const prog=v=>(v-S.x0)/Math.max(1,S.xg-S.x0);pkProg(true,prog(p.pos[0]),null,S.gh?prog(S.gh.pos[0]):null);
    const u=PK.hud;if(u){let diff='';if(S.gh&&S.ph==='run'){const d=(p.pos[0]-S.gh.pos[0]);diff=`<div class="${d>=0?'g':'r'}">ゴーストより ${d>=0?'先 ':'後ろ '}${Math.abs(d).toFixed(0)} m</div>`;}
      u.hud.innerHTML=`<div>${ico('clock')} ${S.k+1}. ${TA_C[S.k].name}</div><div class="big">${pkFmt(S.t)}</div><div>ベスト ${pkFmt(S.best)}　落下 ${S.falls|0}</div>${diff}<div>チェックポイント ${S.C.i}/${S.L.length-1}</div>`;}},
  stop(){pkProg(false);}});

// ---------------------------------------------------------------- 3. 対戦レース — race a rival to the goal
const RACE_C=[
  {name:'草原の大レース',th:0,cap:0.45,segs:[[[1,0],[3,0],[9,1]],[[2,0],[21,0]],[[6,0],[70,2]],[[17,0],[10,0]]]},
  {name:'砂漠キャニオン',th:2,cap:0.62,segs:[[[3,0],[7,0]],[[26,0],[9,1]],[[5,0],[27,0]],[[121,0],[104,0]]]},
  {name:'天空グランプリ',th:9,cap:0.8,segs:[[[131,0],[123,0]],[[22,0],[127,0]],[[133,0],[121,0]],[[148,0],[11,0]]]},
];
const RV_SPD=[3.4,4.4,5.3],RV_SLIP=[0.07,0.035,0.012],RV_NAME=['よわい','ふつう','つよい'];
function rvGap(a,b){const gx=Math.max(0,b.x0-a.x1-1,a.x0-b.x1-1),gz=Math.max(0,b.z0-a.z1-1,a.z0-b.z1-1);return Math.hypot(gx,gz);}
// the rival's run, worked out before the start: from platform to platform, with now and then a slip back to the last checkpoint
function rvPlan(L,lvl,seed){const P=[];const R=mulberry32(seed|0);
  const add=(r,k,cp)=>P.push({x:(r.x0+r.x1+1)/2,y:r.y+(ATH_SURF[k]!==undefined?ATH_SURF[k]:1),z:(r.z0+r.z1+1)/2,r,cp});
  for(const lv of L){add(lv.cp,'cp',true);for(const w of lv.path||[])add(w,w.k);}
  P[0].z+=1.4;const v=RV_SPD[lvl],slip=RV_SLIP[lvl],legs=[];let t=0,lastCp=0;
  const leg=(a,b)=>{const D=Math.hypot(b.x-a.x,b.z-a.z),dy=b.y-a.y,jump=rvGap(a.r,b.r)>0.2||Math.abs(dy)>0.3;
    const dur=Math.max(0.22,D/v)+(jump?0.1:0)+(dy>1.6?dy*0.28:0);return{a,b,dur,h:jump?(dy>1.6?0.6+dy*0.35:0.9+Math.max(0,dy)*0.4):0,jump};};
  for(let i=0;i<P.length-1;i++){if(P[i].cp)lastCp=i;const g=leg(P[i],P[i+1]);
    if(g.jump&&i>lastCp+1&&R()<slip){legs.push({k:'fall',a:P[i],b:P[i+1],t0:t,t1:t+1.0});t+=1.5;
      for(let j=lastCp;j<i;j++){const h=leg(P[j],P[j+1]);legs.push(Object.assign({k:'mv',t0:t,t1:t+h.dur},h));t+=h.dur;}}
    legs.push(Object.assign({k:'mv',t0:t,t1:t+g.dur},g));t+=g.dur;}
  return{legs,T:t,end:P[P.length-1]};}
function rvAt(S,t){const L=S.legs;if(!L.length)return null;if(t<=0){const a=L[0].a;return[a.x,a.y,a.z];}if(t>=S.T){const e=S.end;return[e.x,e.y,e.z];}
  let lo=0,hi=L.length-1;while(lo<hi){const m=(lo+hi+1)>>1;if(L[m].t0<=t)lo=m;else hi=m-1;}const g=L[lo],u=Math.max(0,Math.min(1,(t-g.t0)/Math.max(1e-3,g.t1-g.t0)));
  if(g.k==='fall'){if(t>g.t1)return[g.a.x,-60,g.a.z];return[g.a.x+(g.b.x-g.a.x)*0.45*u,g.a.y+Math.sin(Math.min(1,u*2)*Math.PI/2)*0.6-9*u*u,g.a.z+(g.b.z-g.a.z)*0.45*u];}
  return[g.a.x+(g.b.x-g.a.x)*u,g.a.y+(g.b.y-g.a.y)*u+g.h*4*u*(1-u),g.a.z+(g.b.z-g.a.z)*u];}
function raceLayout(c){const C=RACE_C[c];return pkCourse({x:300+c*1500,y:62,seed:88001+c*977,segs:pkSegsOf(C,C.cap)});}
function raceStart(){const c=pkOpt('race','course')|0,lvl=pkOpt('race','cpu')|0,C=RACE_C[c];
  if(!pkEnter('race',6100+c))return;const S=PK.st;S.c=c;S.lvl=lvl;pkCourseMap(S,raceLayout(c));
  S.start[2]-=1.4;S.rv=pkFig({skin:SKIN_RIVAL,name:'ライバル（'+RV_NAME[lvl]+'）'});dayTime=ATH_TH[C.th].time;
  raceReset(S);S.ph='wait';beginLoading('対戦レース：'+C.name);}
function raceReset(S){S.sch=rvPlan(S.L,S.lvl,(Date.now()&0xffff)+S.c*31);S.rvDone=null;pkCourseReset(S);const a=rvAt(S.sch,0);if(a)S.rv.pos=a;S.rv.yaw=Math.PI/2;}
function raceFinish(){const S=PK.st,t=S.t,win=!(S.rvDone&&S.rvDone<t);S.ph='done';
  let best=null,w=0,n=0;pkRecPut(o=>{o.race=o.race||{};const k=S.c+'_'+S.lvl,r=o.race[k]||{};r.n=(r.n|0)+1;if(win)r.w=(r.w|0)+1;if(!(r.t>0)||t<r.t)r.t=t;best=r.t;w=r.w|0;n=r.n;o.race[k]=r;});
  const gl=S.L[S.L.length-1].cp;if(win)pkFireworks(gl.x0+2,gl.y+5,(gl.z0+gl.z1)/2,4);
  pkTelop(win?'1位！':'2位',win?'ライバルに勝った！':'おしい！');try{if(!win)sfx.deny&&sfx.deny();}catch(e){}
  const rows=[['あなた',pkFmt(t)],['ライバル（'+RV_NAME[S.lvl]+'）',S.rvDone?pkFmt(S.rvDone):'まだ走っている'],['落下',S.falls+' 回'],['このコースのベスト',pkFmt(best)],['勝ち',w+' / '+n+' 戦']];
  setTimeout(()=>{if(!PK.on||PK.id!=='race')return;pkResults(pkResHTML('対戦レース '+RACE_C[S.c].name,win?'[[crown|#ffd23a]] 1位！':'2位',rows,win?'#ffe3a6':'#bfe6ff'),
    [['もう一度',()=>raceReset(PK.st)],['アスレをやめる',()=>pkStop()]]);},1500);}
pkDef({id:'race',name:'対戦レース',icon:'race',col:'#ff7a6a',
  desc:'AIのライバルとゴールを競います。ライバルは決まった速さで走り、ときどき足をすべらせます。観客席に囲まれたレース場が3つ。',
  opts:[{k:'course',label:'コース',vals:[[0,'草原'],[1,'砂漠'],[2,'天空']],def:0},{k:'cpu',label:'ライバルの強さ',vals:[[0,'よわい'],[1,'ふつう'],[2,'つよい']],def:1}],
  buttons:[['レース開始',null]],
  rec(){const R=pkRec().race||{};let w=0,n=0;for(const k in R){w+=R[k].w|0;n+=R[k].n|0;}return n?'勝ち '+w+' / '+n+' 戦':'';},
  play(){raceStart();},restart(){raceReset(PK.st);},
  gen(w,c){const S=PK.st;if(!S.L)return;pkCourseGround(c,S.L,46,18);pkPutIdx(c,S.idx);raceStands(c,S);},
  tick(dt){const S=PK.st;if(!S.L)return;const p=player;
    if(S.ph==='wait'){S.ph='count';pkPut(S.start);pkFreeze(true);pkTelop(RACE_C[S.c].name,'ライバル：'+RV_NAME[S.lvl]);}
    else if(S.ph==='count')pkCountdown(S,dt,()=>{S.t=0;});
    else if(S.ph==='run'){S.t+=dt;if(pkCourseStep(S,dt)==='goal')raceFinish();}
    const rt=S.ph==='run'||S.ph==='done'?S.t:0,a=rvAt(S.sch,rt);
    if(a){S.rv.vis=a[1]>-20;if(S.rv.vis)pkFigTo(S.rv,a[0],a[1],a[2],dt);else S.rv.pos=a;}
    if(!S.rvDone&&S.ph==='run'&&S.t>=S.sch.T){S.rvDone=S.sch.T;pkFlash('ライバルがゴールした！','#ffb0a0');}
    const prog=v=>(v-S.x0)/Math.max(1,S.xg-S.x0),me=prog(p.pos[0]),op=S.rvDone?1:prog(S.rv.pos[0]);pkProg(true,me,op,null);
    const u=PK.hud;if(u){const first=S.ph==='done'?!(S.rvDone&&S.rvDone<S.t):me>=op;const gap=Math.abs(p.pos[0]-(S.rvDone?S.xg:S.rv.pos[0]));
      u.hud.innerHTML=`<div>${ico('race')} ${RACE_C[S.c].name}</div><div class="big ${first?'y':'r'}">${first?'1位':'2位'}</div><div class="big" style="font-size:18px">${pkFmt(S.t)}</div><div>ライバル（${RV_NAME[S.lvl]}）${first?'より '+gap.toFixed(0)+' m 前':'まで '+gap.toFixed(0)+' m'}</div><div>落下 ${S.falls|0}</div>`;}},
  stop(){pkProg(false);}});
// the stands on both sides: steps of stone with a crowd of every colour, flags along the top
function raceStands(c,S){const bx=c.cx*16,bz=c.cz*16,x0=S.L[0].cp.x0-10,x1=S.L[S.L.length-1].xmax+10,fy=46,T=ATH_TH[RACE_C[S.c].th];
  const crowd=[B.WOOL_R,B.WOOL_O,B.WOOL_Y,B.WOOL_G,B.WOOL_LB,B.WOOL_B,B.WOOL_P,B.WOOL_W].filter(v=>v!==undefined),st=athB(T.wa),st2=athB(T.band);
  for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=bx+x,wz=bz+z,az=Math.abs(wz);if(wx<x0||wx>x1||az<19||az>27)continue;
    const row=az-19,top=fy+row*2+1;for(let y=fy-3;y<=top;y++)pkSet(c,wx,y,wz,(y===top&&row%2===0)?st2:st);
    if(az<27&&hash3(wx,row,wz>0?1:2,9101)<0.62)pkSet(c,wx,top+1,wz,crowd[(hash3(wx,row,wz,9102)*crowd.length)|0]);
    if(az===27){for(let y=top+1;y<=top+3;y++)pkSet(c,wx,y,wz,st);if(wx%12===0){for(let y=top+4;y<=top+7;y++)pkSet(c,wx,y,wz,B.OAK_FENCE||st);pkSet(c,wx,top+7,wz+(wz>0?-1:1),crowd[(wx/12|0)%crowd.length]);pkSet(c,wx,top+6,wz+(wz>0?-1:1),crowd[(wx/12|0)%crowd.length]);}}}}

// ---------------------------------------------------------------- 4. 無限ラン — the course goes on as long as you keep running
// stretches of the 150 levels' moves are laid out ahead of you as you go, harder and harder; behind you the road crumbles away
const RN_POOL=(()=>{const out=[],bad=new Set(['turn','mirror','fakecp','oneway','maze','mazes','fork','wdoor','breath','elevator','bubble','swim','button','memory']);
  ATH_TABLE.forEach((row,i)=>{row[2].forEach((st,j)=>{if(bad.has(st[0]))return;if(st[3]&&st[3]!=='dark'&&st[3]!=='timer')return;out.push({r:i+1,j,g:st[0],d:athDiff(i+1)});});});return out;})();
const RN_WALL=[0,1.8,2.6,3.4];
function rnSeg(S,i){const R=mulberry32((S.seed|0)+i*2654435),d=Math.min(0.9,0.03+i*0.03),th=Math.floor(i/4)%10,n=i<2?1:i<9?2:3;
  let cand=RN_POOL.filter(e=>e.d<=d+0.06&&e.d>=d-0.32);if(cand.length<4)cand=RN_POOL.filter(e=>e.d<=d+0.1);
  const pick=[],used=new Set();for(let k=0;k<30&&pick.length<n;k++){const e=cand[(R()*cand.length)|0];if(used.has(e.g))continue;used.add(e.g);pick.push(ATH_TABLE[e.r-1][2][e.j]);}
  return pkSeg(Math.max(1,Math.round(d*150)),th,pick,{d});}
function rnEnsure(S,X){while(S.cur.x<X&&S.L.length<400){const i=S.L.length,lv=pkLvBuild(S.cur,rnSeg(S,i),(i%ATH_N)+1,S.seed);lv.i=i;S.L.push(lv);pkIndex(lv.blocks,S.idx);
  const ord=[];for(let k=0;k<lv.blocks.length;k+=4)ord.push(k);ord.sort((a,b)=>lv.blocks[a]-lv.blocks[b]);lv._ord=ord;lv._ri=0;}}
function rnStart(){const fixed=pkOpt('run','seed')==='f';
  if(!pkEnter('run',7300))return;const S=PK.st;S.seed=mpxSeedOr(fixed?20261125:((Date.now()*2654435761)>>>0)%1e9);S.fixed=fixed;
  S.L=[];S.idx=new Map();S.cur={x:0,y:62,z:0};rnEnsure(S,160);S.C={L:S.L,i:0};S.x0=S.L[0].cp.x0;S.start=pkCpPos(S.L[0]);
  S.wv=RN_WALL[pkOpt('run','wall')|0];dayTime=0.46;rnReset(S);beginLoading('無限ラン：道を作っています…');}
function rnReset(S){S.dist=0;S.t=0;S.ph='wait';S.wall=S.x0-14;S.rmLv=0;S.over=false;S.falls=0;pkPut(S.start);}
function rnOver(why){const S=PK.st;if(S.over)return;S.over=true;S.ph='done';const d=Math.floor(S.dist),seg=S.C.i+1;let best=0,nb=false;
  pkRecPut(o=>{const r=o.run=o.run||{};const k=S.fixed?'f':'r';nb=d>(r[k]|0);if(nb)r[k]=d;best=r[k]|0;r.n=(r.n|0)+1;if(seg>(r.seg|0))r.seg=seg;});
  pkTelop(why,d+' m');try{sfx.deny&&sfx.deny();}catch(e){}
  const rows=[['走った距離',d+' m'],['たどり着いた区間',seg],['時間',pkFmt(S.t)],[nb?'自己ベスト更新！':'自己ベスト',best+' m']];
  setTimeout(()=>{if(!PK.on||PK.id!=='run')return;pkResults(pkResHTML('無限ラン',nb?'自己ベスト！':d+' m',rows,'#ffe3a6'),[['もう一度',()=>rnStart()],['アスレをやめる',()=>pkStop()]]);},1200);}
pkDef({id:'run',name:'無限ラン',icon:'inf',col:'#c08cff',
  desc:'走れば走るほど先に道が作られていく、終わりのないコースです。落ちたらそこで終わり、走った距離がスコアになります。うしろから道が崩れてくるので立ち止まれません。夕焼けの雲海の上。',
  opts:[{k:'wall',label:'崩れる道',vals:[[0,'なし'],[1,'ゆっくり'],[2,'ふつう'],[3,'はやい']],def:2},{k:'seed',label:'コース',vals:[['r','毎回ちがう'],['f','いつも同じ']],def:'r'}],
  buttons:[['スタート',null]],
  rec(){const r=pkRec().run||{};return(r.r||r.f)?'ベスト '+Math.max(r.r|0,r.f|0)+' m':'';},
  play(){rnStart();},restart(){rnStart();},
  gen(w,c){const S=PK.st;if(!S.L)return;rnEnsure(S,(c.cx+5)*16);pkPutIdx(c,S.idx);
    const bx=c.cx*16,bz=c.cz*16,N=WPG.N(w,71);for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=bx+x,wz=bz+z,v=WPG.fbm(N,wx,wz,3,0.018);
      if(v>0.08){const t=v>0.22?2:1;for(let y=30;y<30+t;y++)pkSet(c,wx,y,wz,v>0.3&&hash2(wx,wz,77)<0.5?(B.WOOL_PK):B.WOOL_W);}}},
  tick(dt){const S=PK.st;if(!S.L||S.over)return;const p=player;
    if(S.ph==='wait'){S.ph='run';pkTelop('無限ラン','落ちたら終わり。どこまで行ける？');}
    S.t+=dt;rnEnsure(S,p.pos[0]+200);
    while(S.C.i+1<S.L.length&&p.pos[0]>=S.L[S.C.i+1].cp.x0){S.C.i++;if(S.C.i%4===0)pkFlash('区間 '+(S.C.i+1)+'　'+ATH_TH[S.L[S.C.i].th].name,'#e8d0ff');}
    S.dist=Math.max(S.dist,p.pos[0]-S.x0);
    const r=pkRunCourse(S.C,dt);if(r&&r.ev==='hit'){rnOver(r.kind==='fall'?'落ちた！':PK_HIT[r.kind]||'アウト！');return;}
    // the crumbling road
    if(S.wv>0&&S.t>3){const v=S.wv*(1+Math.min(0.6,S.C.i*0.015));S.wall+=v*dt;
      for(let i=S.rmLv;i<S.L.length;i++){const lv=S.L[i];if(lv.xmin>S.wall)break;
        while(lv._ri<lv._ord.length){const k=lv._ord[lv._ri],x=lv.blocks[k];if(x>=S.wall)break;const y=lv.blocks[k+1],z=lv.blocks[k+2];if(world.getBlock(x,y,z))world.setBlock(x,y,z,0,false,true);lv._ri++;}
        if(lv._ri>=lv._ord.length&&i===S.rmLv)S.rmLv++;}
      if(typeof wq==='function'&&Math.random()<dt*40){const tl=T.CONCRETE_PURPLE!==undefined?T.CONCRETE_PURPLE:T.OBSIDIAN;wq({x:S.wall+Math.random()*0.6,y:p.pos[1]-4+Math.random()*10,z:-7+Math.random()*14,vx:0.4,vy:-1.5-Math.random(),vz:0,g:3,tile:tl,s:0.08,life:1.2});}
      if(p.pos[0]<S.wall+0.2){rnOver('崩れに飲みこまれた！');return;}}
    const u=PK.hud;if(u){const wd=S.wv>0?Math.max(0,p.pos[0]-S.wall):null;
      u.hud.innerHTML=`<div>${ico('inf')} 無限ラン</div><div class="big">${Math.floor(S.dist)} m</div><div>区間 ${S.C.i+1}・${ATH_TH[S.L[S.C.i].th].name}</div>${wd!==null?`<div class="${wd<8?'r':''}">崩れまで ${wd.toFixed(0)} m</div>`:''}<div>${pkFmt(S.t)}</div>`;}},
  stop(){}});
