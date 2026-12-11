// ================================================================ 統合MOD 10 (works everywhere): 生き物図鑑 (The Creature Book)
// Every creature of the eight worlds of the pack has a page. Get close enough to see one and its page fills in:
// its face, where it lives, how it behaves, what it likes to eat. Gentle creatures can be befriended with their
// favourite food; a befriended one follows you (right-click it again to make it sit or follow). Horror creatures
// can only be recorded — if you live to see them. Open the book with the button at the top or the U key.
ICO_PATHS.dex='<path d="M3 1.6h8.6a1.4 1.4 0 0 1 1.4 1.4v10.6a.8.8 0 0 1-.8.8H3.6A1.6 1.6 0 0 1 2 12.8V2.6a1 1 0 0 1 1-1z"/><path d="M2 12.8a1.6 1.6 0 0 1 1.6-1.6H13"/><path d="M7.6 4.2c-1.8.2-2.7 1.6-2.4 3.4 1.8.2 3-1 3.3-2.6M6.2 7.4l1.6-1.8" stroke-width="1.2"/>';
const DEX=[ // [type, world, habit, food item key or null]
  ['wp_whale','sky','空の高いところを、島をよけながらゆっくり泳ぐ。とても大きいが、おとなしい。',null],
  ['wp_cloudsheep','sky','浮遊島の草原で、ふわふわの毛をゆらして草を食べる。','WHEAT'],
  ['wp_owl','forest','夜になると巨木のあいだを飛び回る。昼は枝の上で休む。','WHEAT_SEEDS'],
  ['wp_turtle','forest','背中にコケを生やした、のんびり屋のカメ。地面をゆっくり歩く。','APPLE'],
  ['wp_pbear','glacier','氷の上を歩く大きなクマ。子どもを連れていることがある。怒らせると危ない。','COD'],
  ['wp_hare','glacier','雪のように白いウサギ。近づくとすぐに逃げる。しゃがんで近づこう。','CARROT'],
  ['wp_fish','coral','色とりどりの群れで泳ぐ。6種類の色がいる。',null],
  ['wp_seaturtle','coral','あたたかい海をゆったり泳ぐ大きなカメ。浜にも上がる。','WHEAT'],
  ['wp_scorp','canyon','赤い砂の上を歩く。尾の針には毒がある。夜に多い。',null],
  ['wp_vulture','canyon','峡谷の空を大きな輪を描いて回り続ける。',null],
  ['wp_whisper','fog','霧の中に立つ、背の高い白い何か。見ている間は動かない。',null],
  ['wp_hollow','fog','夜の村をさまよう、空っぽの村人。青いランタンを提げている。',null],
  ['wp_listener','under','目のない地下の狩人。音だけを頼りに追ってくる。しゃがめば気づかれない。',null],
  ['wp_bug','under','闇から群れで現れる小さな虫。明るい場所には出てこない。',null],
  ['wp_ghoul','redmoon','赤い月の夜に群れでやってくる。夜明けとともに灰になる。',null],
  ['wp_eater','redmoon','3晩に一度、群れとともに現れる巨人。地面を叩いて吹き飛ばす。',null],
];
wpDef({id:'dex',cat:'other',always:true,name:'生き物図鑑',icon:'dex',
  desc:'8つの世界の生き物をすべて記録できる図鑑。近くで姿を見るとページが埋まり、顔・住んでいる世界・くらし・好きな食べ物がわかる。おとなしい生き物は好物をあげるとなついて、ついてくる（もう一度右クリックでおすわり）。ホラーの生き物は記録だけ。画面上のボタンかUキーで開く。',
  opts:[{k:'notify',label:'記録したときの知らせ',def:'on',vals:[['on','出す'],['off','出さない']]}],
  tick(dt){dexTick(dt);},
});
function dexData(){let d=settings.wpDex;if(!d||typeof d!=='object')d=settings.wpDex={seen:{},tamed:{}};if(!d.seen)d.seen={};if(!d.tamed)d.tamed={};return d;}
const DEXT={t:0,img:new Map()};
function dexTick(dt){
  let b=document.getElementById('t-dex');if(!b&&typeof addTopButton==='function')b=addTopButton('t-dex','dex','生き物図鑑 (U)',openDex);if(b)b.style.display='';
  // the gentle ones can be befriended while the book is on
  for(const[type,,,food]of DEX){const M=MOB[type];if(!M)continue;const it=food&&I[food]!==undefined?I[food]:null;if(it!==null&&M.kind==='passive'&&M.move!=='none')M.tame=[it];}
  DEXT.t-=dt;if(DEXT.t>0)return;DEXT.t=0.4;const D=dexData();let changed=false;
  const e=[player.pos[0],player.pos[1]+1.62,player.pos[2]];
  for(const m of mobs){if(m.deathT>0||!MOB[m.type]||!MOB[m.type].wpOnly)continue;const d=Math.hypot(m.pos[0]-e[0],m.pos[1]+m.hh*0.5-e[1],m.pos[2]-e[2]);
    if(!D.seen[m.type]&&d<(m.type==='wp_whale'?60:14)&&canSee(e,[m.pos[0],m.pos[1]+m.hh*0.6,m.pos[2]])){D.seen[m.type]={t:Date.now()};changed=true;
      if(wpOpt('dex','notify')==='on'){toast('[[dex]] 図鑑に「'+MOB[m.type].name+'」を記録しました');wpSnd(null,[{type:'triangle',f:880,dur:0.12,g:0.08},{type:'triangle',f:1320,dur:0.2,g:0.07,at:0.1}],0.2);}}
    if(m.tame&&!m.wpDexT){m.wpDexT=1;D.tamed[m.type]=(D.tamed[m.type]||0)+1;changed=true;}}
  if(changed)saveSettings();}
window.addEventListener('keydown',e=>{if(e.code!=='KeyU'||e.repeat||(e.target&&e.target.tagName==='INPUT'))return;if(state==='play'&&wpMOn('dex')){e.preventDefault();openDex();}else if(state==='overlay'&&OVL.id==='wpdex'){e.preventDefault();closeOverlay();}});
// a creature's face from its pixel art, as a picture (black when not yet seen)
function dexFace(type,seen){const k=type+(seen?1:0);if(DEXT.img.has(k))return DEXT.img.get(k);const t=MT[type]&&(MT[type].face||MT[type].body);if(t===undefined)return'';
  const c=document.createElement('canvas');c.width=c.height=48;const g=c.getContext('2d'),im=g.createImageData(16,16),tx=(t%TPR)*16,ty=Math.floor(t/TPR)*16;
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){const i=((ty+y)*AT+tx+x)*4,j=(y*16+x)*4;if(seen){im.data[j]=ATLAS[i];im.data[j+1]=ATLAS[i+1];im.data[j+2]=ATLAS[i+2];}else{im.data[j]=im.data[j+1]=im.data[j+2]=12;}im.data[j+3]=ATLAS[i+3]?255:0;}
  const s=document.createElement('canvas');s.width=s.height=16;s.getContext('2d').putImageData(im,0,0);g.imageSmoothingEnabled=false;g.drawImage(s,0,0,48,48);const u=c.toDataURL();DEXT.img.set(k,u);return u;}
function openDex(){if(!wpMOn('dex'))return;overlayCSS();
  if(!document.getElementById('wpdex')){const o=document.createElement('div');o.id='wpdex';o.className='ovl';o.style.display='none';
    o.innerHTML=`<div class="pan" style="width:min(820px,96vw)"><div class="hd"><b>${ico('dex')} 生き物図鑑</b><span id="dex-prog" style="margin-left:10px;color:#9cd;font-size:13px"></span><span style="flex:1"></span><button class="xb" id="dex-x">${ico('x')}</button></div><div id="dex-body" style="flex:1;overflow-y:auto;padding:10px 12px"></div></div>`;
    document.body.appendChild(o);document.getElementById('dex-x').onclick=closeOverlay;o.addEventListener('pointerdown',ev=>{if(ev.target===o)closeOverlay();});}
  if(!openOverlay('wpdex'))return;dexRender();}
function dexRender(){const D=dexData(),body=document.getElementById('dex-body');let n=0,h='';
  for(const cat of['nature','horror']){h+=`<div style="margin:6px 0 4px;color:${WP_CAT[cat][1]};font-size:14px">${WP_CAT[cat][0]}の世界</div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:8px">`;
    for(const[type,wid,habit,food]of DEX){const W=WP.by[wid];if(!W||W.cat!==cat)continue;const seen=!!D.seen[type];if(seen)n++;const M=MOB[type];
      const fi=food&&I[food]!==undefined?I[food]:null,tm=D.tamed[type]||0;
      h+=`<div style="display:flex;gap:10px;align-items:flex-start;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);border-radius:8px;padding:8px">
        <img alt="" src="${dexFace(type,seen)}" style="width:48px;height:48px;image-rendering:pixelated;border-radius:4px;background:#1a2228;flex:0 0 auto">
        <div style="min-width:0"><div style="font-size:15px">${seen?M.name:'？？？'}</div><div style="font-size:11px;color:#9ab">${ico(W.icon,WP_CAT[cat][1])} ${W.name}</div>
        <div style="font-size:12px;color:#cde;line-height:1.45;margin-top:3px">${seen?habit:'まだ見つけていない。'+W.name+'のどこかにいる。'}</div>
        ${seen&&fi!==null?`<div style="font-size:11.5px;color:#bdb;margin-top:3px;display:flex;align-items:center;gap:4px">好物：<img alt="" src="${ICONS[fi]}" style="width:18px;height:18px;image-rendering:pixelated">${itemName(fi)}${tm?`　なつかせた数 ${tm}`:''}</div>`:''}
        ${seen&&M.horror?`<div style="font-size:11.5px;color:#f99;margin-top:3px">${ico('x')} 危険</div>`:''}</div></div>`;}
    h+='</div>';}
  body.innerHTML=h;document.getElementById('dex-prog').textContent=`${n} / ${DEX.length} 種`;}
// the button goes away when the book is switched off
XMOD_TICK.push(dt=>{if(!wpMOn('dex')){const b=document.getElementById('t-dex');if(b)b.style.display='none';for(const[type]of DEX)if(MOB[type])delete MOB[type].tame;}});
