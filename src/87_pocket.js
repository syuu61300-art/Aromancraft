// ================================================================ the inventory screen: category tabs on the left, armour / crafting on the right, hotbar below
// left tabs: build, equipment, items, nature, search, and (at the bottom) your inventory
const TILE_URL={};
function tileURL(t){if(TILE_URL[t])return TILE_URL[t];const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');g.imageSmoothingEnabled=false;const[sx,sy]=tileSrc(t);g.drawImage(atlasCanvas,sx,sy,16,16,0,0,32,32);return TILE_URL[t]=c.toDataURL();}
const PK_LTABS=[['build','建築'],['equip','装備'],['items','アイテム'],['nature','自然'],['search','検索']];
let pkL='inv',pkR='armor',pkQ='';
const EQUIP_T=new Set(['pick','axe','shovel','hoe','rod','sword','shield','armor','spear','mace','bow','crossbow','trident','flint','shears']);
function pkCategory(id){
  if(isBlockId(id)){const b=BLOCKS[id];if(!b)return'build';const c=b.cat;
    if(c==='nature')return'nature';if(c==='func'||c==='deco')return'items';return'build';}
  const it=ITEMS[id];if(!it)return'items';if(it.tool&&EQUIP_T.has(it.tool.type))return'equip';if(id===I.ARROW||id===I.ROCKET||id===I.TOTEM||id===I.WIND_CHARGE)return'equip';
  if(it.egg)return'nature';return'items';
}
const PK_ORDER={build:['build','shape','color'],items:['func','deco']};
let PK_CATALOG=null;
function pkCatalog(){
  if(PK_CATALOG)return PK_CATALOG;const C={build:[],equip:[],items:[],nature:[]};
  const blocks=BLOCKS.filter(b=>b&&b.inv&&b.id===b.base&&b.id!==B.AIR);
  for(const k of['build','shape','color'])for(const b of blocks)if(b.cat===k)C.build.push(b.id);
  for(const b of blocks)if(!['build','shape','color','nature','func','deco'].includes(b.cat))C.build.push(b.id);
  const TY=['sword','axe','pick','shovel','hoe','spear','mace','bow','crossbow','trident','rod','shears','flint','shield','armor'];
  ITEMS.filter(it=>it&&it.tool&&EQUIP_T.has(it.tool.type)).sort((a,b)=>TY.indexOf(a.tool.type)-TY.indexOf(b.tool.type)||(a.ord||0)-(b.ord||0)).forEach(it=>C.equip.push(it.id));
  for(const id of[I.ARROW,I.WIND_CHARGE,I.ROCKET,I.TOTEM])if(ITEMS[id])C.equip.push(id);
  for(const k of['func','deco'])for(const b of blocks)if(b.cat===k)C.items.push(b.id);
  for(const it of ITEMS)if(it&&!it.egg&&pkCategory(it.id)==='items')C.items.push(it.id);
  for(const b of blocks)if(b.cat==='nature')C.nature.push(b.id);
  for(const it of ITEMS)if(it&&it.egg)C.nature.push(it.id);
  return PK_CATALOG=C;
}
function pkTabBtn(icon,title,on,onclick,cls){const b=document.createElement('button');b.className='pk-tab'+(on?' on':'')+(cls?' '+cls:'');b.title=title;
  b.innerHTML=typeof icon==='number'?`<img alt="" src="${ICONS[icon]}">`:icon;b.onpointerdown=e=>{e.preventDefault();e.stopPropagation();onclick();};return b;}
function pkRender(){
  if(state!=='container')return;
  const box=ctKind==='inv'||ctKind==='craft';if(!box)pkL='inv';
  if(ctKind==='craft'&&pkR!=='craft'&&pkR!=='armor')pkR='craft';
  // ---- left tabs
  const lt=$('pk-ltabs');lt.innerHTML='';
  if(box){const ic={build:B.BRICK,equip:I.DIAMOND_SWORD,items:B.BED_RED,nature:B.GRASS,search:null};
    for(const[k,n]of PK_LTABS)lt.appendChild(pkTabBtn(k==='search'?`<img alt="" src="${tileURL(T.UI_SEARCH)}">`:ic[k],n,pkL===k,()=>{pkL=k;rbPick=null;sfx.slot(true);pkRender();if(k==='search')setTimeout(()=>{const s=$('pk-search');if(s)s.focus();},0);}));}
  const sp=document.createElement('div');sp.style.flex='1';lt.appendChild(sp);
  lt.appendChild(pkTabBtn(B.CHEST,'持ち物',pkL==='inv',()=>{pkL='inv';sfx.slot(true);pkRender();}));
  // ---- left panel
  const title=$('ct-title'),srch=$('pk-search'),flt=$('rb-filter');
  const surv=mode==='survival';
  title.textContent=pkL==='inv'?'持ち物':pkL==='search'?'検索':PK_LTABS.find(t=>t[0]===pkL)[1]+(surv?'のレシピ':'');
  srch.classList.toggle('hidden',pkL!=='search');flt.classList.toggle('hidden',!(surv&&pkL!=='inv'));
  const g=$('pk-lgrid');g.innerHTML='';const det=$('rb-detail');det.classList.add('hidden');
  if(pkL==='inv'){for(let i=9;i<36;i++)g.appendChild(slotEl({arr:inv,i}));}
  else if(surv){pkRecipes(g,det);}
  else{const q=pkQ.trim().toLowerCase();let list;
    if(pkL==='search'){const all=pkCatalog();list=[...all.build,...all.equip,...all.items,...all.nature];if(q)list=list.filter(id=>itemName(id).toLowerCase().includes(q)||pkKey(id).includes(q));}
    else list=pkCatalog()[pkL];
    for(const id of list){const d=document.createElement('div');d.className='islot';d.innerHTML=`<img alt="" src="${ICONS[id]}">`;
      d.addEventListener('pointerenter',()=>{$('ct-name').textContent=itemName(id);});
      d.addEventListener('pointerdown',e=>{e.preventDefault();
        if(cursor){cursor=null;updateCursorItem();sfx.slot(false);return;}
        if(e.shiftKey){addItem(id,maxStack(id));}else{inv[sel]={id,n:e.button===2?maxStack(id):1,d:0};}
        $('ct-name').textContent=itemName(id)+' を'+(e.shiftKey?'持ち物':'スロット '+(sel+1))+'に入れました';sfx.slot(true);invChanged();});
      d.addEventListener('contextmenu',e=>e.preventDefault());g.appendChild(d);}
    if(!list.length)g.innerHTML='<div class="pk-empty">見つかりませんでした</div>';}
  // ---- right tabs
  const rt=$('pk-rtabs');[...rt.querySelectorAll('.pk-tab:not(.pk-x)')].forEach(n=>n.remove());
  const sp2=document.createElement('div');sp2.className='pk-tab pk-sp';
  if(box){rt.appendChild(sp2);sp2.style.flex='1';
    rt.appendChild(pkTabBtn(B.CRAFT,ctKind==='craft'?'作業台':'クラフト',pkR==='craft',()=>{pkR='craft';sfx.slot(true);pkRender();}));
    rt.appendChild(pkTabBtn(I.IRON_CHEST,'防具',pkR==='armor',()=>{pkR='armor';sfx.slot(true);pkRender();}));}
  // ---- right panel
  const rtitle=$('pk-rtitle'),help=$('pk-help'),top=$('ct-top');top.innerHTML='';
  if(box&&pkR==='armor'){rtitle.textContent='防具';help.classList.remove('hidden');pkArmorPanel(top);}
  else if(box){rtitle.textContent=ctKind==='craft'?'作業台':'クラフト';help.classList.add('hidden');
    const gw=ctGW(),gr=ctGrid(),row=document.createElement('div');row.className='ct-row';
    const grid=document.createElement('div');grid.className='cgrid';grid.style.gridTemplateColumns=`repeat(${gw},var(--ps))`;
    for(let i=0;i<gr.length;i++)grid.appendChild(slotEl({arr:gr,i}));
    const ar=document.createElement('div');ar.className='arrow';ar.innerHTML=ico('arrow');
    row.appendChild(grid);row.appendChild(ar);row.appendChild(slotEl({kind:'out'},'big'));top.appendChild(row);
    const n=document.createElement('div');n.className='pk-note';n.textContent=surv?'材料を並べるか、左のタブからレシピを選んで作れます':'材料を並べると右にできあがります';top.appendChild(n);}
  else{help.classList.add('hidden');rtitle.textContent={furnace:'かまど',chest:'チェスト',brew:'醸造台'}[ctKind]||'';pkOtherPanel(top);}
  // ---- hotbar
  const hot=$('ct-hot');hot.innerHTML='';
  for(let i=0;i<9;i++){const el=slotEl({arr:inv,i},i===sel?'sel':'');el.addEventListener('pointerdown',()=>{if(sel!==i){sel=i;renderHotbar();setTimeout(pkRender,0);}});hot.appendChild(el);}
  updateCursorItem();
}
const pkKey=id=>{for(const k in(isBlockId(id)?B:I))if((isBlockId(id)?B:I)[k]===id)return k.toLowerCase();return'';};
// survival: recipes of the chosen category (or matching the search)
function pkRecipes(g,det){
  const gw=ctGW(),counts=invCounts(),rows=[],q=pkQ.trim().toLowerCase();
  for(const r of RECIPES){if(pkL==='search'){if(q&&!itemName(r.out).toLowerCase().includes(q)&&!pkKey(r.out).includes(q))continue;}else if(pkCategory(r.out)!==pkL)continue;
    const fits=fitsGrid(r,gw),can=fits&&!!useReqs(r,counts);if(rbOnlyCan&&!can)continue;rows.push({r,fits,can});}
  rows.sort((a,b)=>(b.can-a.can)||(b.fits-a.fits));
  if(!rows.length)g.innerHTML='<div class="pk-empty">'+(rbOnlyCan?'今の持ち物で作れるものはありません':'レシピがありません')+'</div>';
  for(const{r,fits,can}of rows){const d=document.createElement('div');d.className='rslot islot '+(can?'can':'no')+(r===rbPick?' pick':'');
    d.innerHTML=`<img alt="" src="${ICONS[r.out]}">`+(r.n>1?`<span class="cnt">${r.n}</span>`:'')+(!fits?'<span class="tbl">作業台</span>':'');d.title=itemName(r.out);
    d.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(e.shiftKey&&can){craftFromBook(r,craftTimes(r));return;}if(rbPick===r&&can){craftFromBook(r,1);return;}rbPick=r;sfx.slot(true);pkRender();});
    g.appendChild(d);}
  if(!rbPick)return;det.classList.remove('hidden');
  const r=rbPick,fits=fitsGrid(r,gw),times=fits?craftTimes(r):0,c=new Map(counts);
  let h=`<b>${itemName(r.out)}</b>${r.n>1?' ×'+r.n:''}<span class="ing">`;
  for(const qq of recipeReqs(r)){const ids=Array.isArray(qq.spec)?qq.spec:[qq.spec];let have=0;for(const id of ids)have+=c.get(id)||0;const shown=ids.find(id=>(c.get(id)||0)>0)||ids[0];
    h+=`<span class="${have>=qq.n?'':'miss'}" title="${TAG_NAMES.get(qq.spec)||itemName(shown)}"><img alt="" src="${ICONS[shown]}">×${qq.n}</span>`;}
  h+='</span>';det.innerHTML=h;
  const btn=document.createElement('button');btn.className='small';btn.textContent=!fits?'作業台が必要':times?'作る':'材料が足りない';btn.disabled=!fits||!times;btn.onpointerdown=e=>{e.preventDefault();craftFromBook(r,1);};
  const b2=document.createElement('button');b2.className='small';b2.textContent='まとめて';b2.disabled=!fits||times<2;b2.onpointerdown=e=>{e.preventDefault();craftFromBook(r,times);};det.appendChild(btn);det.appendChild(b2);
}
// armour tab: gauge, four armour slots plus the off-hand, and your character wearing it
function pkArmorPanel(top){
  const[d]=armorPoints();if(!STAT2.full)buildArmorIcons();
  const gauge=document.createElement('div');gauge.className='pk-gauge';let h='';for(let i=0;i<10;i++){const v=d-i*2;h+=`<span style="background-image:url(${v>=2?STAT2.full:v>=1?STAT2.half:STAT2.empty})"></span>`;}gauge.innerHTML=h;top.appendChild(gauge);
  const row=document.createElement('div');row.className='pk-arm';
  const col=document.createElement('div');col.className='pk-armslots';
  const PH=[I.IRON_HELMET,I.IRON_CHEST,I.IRON_LEGS,I.IRON_BOOTS,I.SHIELD];
  for(let i=0;i<5;i++){const el=slotEl({arr:ARMOR,i,kind:'armor'},'armor'+(ARMOR[i]?'':' ph'));if(!ARMOR[i])el.innerHTML=`<img alt="" src="${ICONS[PH[i]]}">`;if(i===4)el.style.marginTop='calc(var(--ps)*0.25)';col.appendChild(el);}
  row.appendChild(col);
  const pv=document.createElement('div');pv.className='pk-preview';const cv=document.createElement('canvas');cv.width=96;cv.height=136;pv.appendChild(cv);row.appendChild(pv);top.appendChild(row);
  drawPreview(cv);
}
function drawPreview(cv){
  const g=cv.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,cv.width,cv.height);
  const st=SKIN_TILES[skinIdx()]||SKIN_TILES[0],ox=16,oy=4;
  const dr=(t,x,y,w,h,a)=>{if(t===undefined)return;const[sx,sy]=tileSrc(t);g.globalAlpha=a||1;g.drawImage(atlasCanvas,sx,sy,16,16,ox+x,oy+y,w,h);g.globalAlpha=1;};
  const at=k=>{const s=ARMOR[k],a=s&&ITEMS[s.id]&&ITEMS[s.id].armor;return a?T['ARM_'+a.mat]:undefined;};
  if(ARMOR[1]&&ARMOR[1].id===I.ELYTRA){dr(T.ARM_ELYTRA,-8,32,30,52);dr(T.ARM_ELYTRA,42,32,30,52);}
  dr(st.legS,16,80,16,48);dr(st.legS,32,80,16,48);dr(st.bodyF,16,32,32,48);dr(st.armS,0,32,16,48);dr(st.armS,48,32,16,48);dr(st.headF,16,0,32,32);
  const h=at(0),c=ARMOR[1]&&ARMOR[1].id!==I.ELYTRA?at(1):undefined,l=at(2),b=at(3);
  if(l){dr(l,15,74,34,9);dr(l,15,82,17,32);dr(l,32,82,17,32);}
  if(b){dr(b,14,112,18,17);dr(b,32,112,18,17);}
  if(c){dr(c,14,31,36,46);dr(c,-1,31,18,22);dr(c,47,31,18,22);}
  if(h){dr(h,14,-2,36,10);dr(h,14,8,5,16);dr(h,45,8,5,16);}
  const icon=(id,x,y,w)=>{const im=new Image();im.onload=()=>{g.imageSmoothingEnabled=false;g.drawImage(im,ox+x,oy+y,w,w);};im.src=ICONS[id];};
  const held=inv[sel];if(held)icon(held.id,-16,60,32);
  if(ARMOR[4])icon(ARMOR[4].id,48,60,32);
}
// furnace, chest and brewing stand keep their own layouts in the right panel
function pkOtherPanel(top){
  if(ctKind==='furnace'){
    const t=ctTile,row=document.createElement('div');row.className='ct-row';const col=document.createElement('div');col.className='furn';
    col.appendChild(slotEl({arr:t.slots,i:0}));const fire=document.createElement('div');fire.className='fire';fire.innerHTML=`<i style="height:${t.burnMax?clamp(t.burn/t.burnMax,0,1)*100:0}%"></i>`;col.appendChild(fire);
    col.appendChild(slotEl({arr:t.slots,i:1}));const pr=document.createElement('div');pr.className='prog';pr.innerHTML=`<i style="width:${clamp(t.cook/5,0,1)*100}%"></i>`;
    row.appendChild(col);row.appendChild(pr);row.appendChild(slotEl({arr:t.slots,i:2,kind:'take'},'big'));top.appendChild(row);
    const n=document.createElement('div');n.className='pk-note';n.textContent='上に焼きたいもの、下に燃料（石炭・木など）を入れます';top.appendChild(n);
  }else if(ctKind==='brew'){
    const t=ctTile,row=document.createElement('div');row.className='ct-row';while(t.slots.length<5)t.slots.push(null);
    const c1=document.createElement('div');c1.className='furn';c1.appendChild(slotEl({arr:t.slots,i:4}));const fu=document.createElement('div');fu.className='pk-note';fu.textContent='燃料 '+(t.fuel||0);c1.appendChild(fu);row.appendChild(c1);
    const c2=document.createElement('div');c2.className='furn';c2.appendChild(slotEl({arr:t.slots,i:0}));const pr=document.createElement('div');pr.className='prog';pr.style.width='60px';pr.innerHTML=`<i style="width:${clamp((t.t||0)/10,0,1)*100}%"></i>`;c2.appendChild(pr);row.appendChild(c2);
    const c3=document.createElement('div');c3.style.cssText='display:flex;gap:4px';for(const i of[1,2,3])c3.appendChild(slotEl({arr:t.slots,i}));row.appendChild(c3);top.appendChild(row);
    const n=document.createElement('div');n.className='pk-note';n.textContent='左に炎の粉（燃料）、真ん中に材料、右の3つに水入り瓶やポーションを入れます';top.appendChild(n);
  }else if(ctKind==='chest'){
    const g=document.createElement('div');g.className='pk-chest';for(let i=0;i<27;i++)g.appendChild(slotEl({arr:ctTile.slots,i}));top.appendChild(g);
  }
}
$('pk-search').addEventListener('input',e=>{pkQ=e.target.value;const pos=e.target.selectionStart;pkRender();const s=$('pk-search');s.focus();try{s.setSelectionRange(pos,pos);}catch(_){}});
$('pk-search').addEventListener('keydown',e=>e.stopPropagation());
$('pk-help').onpointerdown=e=>{e.preventDefault();toast('防具を着ると受けるダメージが減ります。いちばん下の枠には盾などをもう片方の手に持てます');};
