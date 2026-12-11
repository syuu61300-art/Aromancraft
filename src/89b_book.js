// ================================================================ shared full-screen panels for the add-on mods (recipe book, world map)
const OVL={id:null,onClose:null};
function overlayCSS(){
  if(document.getElementById('ovl-css'))return;const st=document.createElement('style');st.id='ovl-css';
  st.textContent=`.ovl{position:fixed;inset:0;z-index:40;background:rgba(10,14,18,0.72);display:flex;align-items:center;justify-content:center;font-size:14px;color:#eef}
  .ovl .pan{background:#1d252b;border:3px solid #556;border-radius:6px;box-shadow:0 8px 30px rgba(0,0,0,.5);width:min(980px,96vw);height:min(640px,92vh);display:flex;flex-direction:column;overflow:hidden}
  .ovl .hd{display:flex;align-items:center;gap:8px;padding:8px 10px;background:#2a343c;border-bottom:2px solid #3b4852}
  .ovl .hd b{font-size:16px;font-weight:normal;flex:0 0 auto}
  .ovl .hd input{flex:1;min-width:60px;font-size:15px;padding:5px 8px;border-radius:4px;border:1px solid #567;background:#11181d;color:#fff}
  .ovl .xb{flex:0 0 38px!important;width:38px!important;min-width:0!important;max-width:38px;padding:0!important;height:30px;border:none;border-radius:4px;background:#465763;color:#fff;font-size:16px;cursor:pointer}
  .ovl .xb:hover{background:#5b7180}
  .bk-body{flex:1;display:flex;min-height:0}
  .bk-grid{flex:1 1 55%;overflow-y:auto;padding:8px;display:grid;grid-template-columns:repeat(auto-fill,minmax(40px,1fr));gap:4px;align-content:start;border-right:2px solid #2f3a42}
  .bk-grid .it{aspect-ratio:1;background:#2c3740;border-radius:4px;display:flex;align-items:center;justify-content:center;cursor:pointer}
  .bk-grid .it:hover,.bk-grid .it.on{background:#4b6272;outline:2px solid #9fd}
  .bk-grid .it img{width:78%;height:78%;image-rendering:pixelated}
  .bk-side{flex:1 1 45%;overflow-y:auto;padding:10px 12px}
  .bk-side h3{font-size:17px;font-weight:normal;margin:0 0 6px;display:flex;align-items:center;gap:8px}
  .bk-side h3 img{width:36px;height:36px;image-rendering:pixelated}
  .bk-side h4{font-size:13px;font-weight:normal;color:#9cd;margin:12px 0 5px;border-top:1px solid #33414b;padding-top:8px}
  .bk-rec{display:flex;align-items:center;gap:10px;margin:6px 0;flex-wrap:wrap}
  .bk-g{display:grid;gap:3px;background:#141b20;padding:4px;border-radius:4px}
  .bk-c{width:34px;height:34px;background:#2c3740;border-radius:3px;display:flex;align-items:center;justify-content:center;position:relative;cursor:pointer}
  .bk-c img{width:28px;height:28px;image-rendering:pixelated}.bk-c.e{cursor:default;background:#232d34}
  .bk-c .n{position:absolute;right:1px;bottom:-1px;font-size:11px;text-shadow:1px 1px 0 #000}
  .bk-ar{font-size:20px;color:#9ab}.bk-tag{font-size:11px;color:#aab;margin-left:2px}
  .bk-note{color:#bcd;font-size:13px;margin:4px 0}.bk-uses{display:flex;flex-wrap:wrap;gap:4px}
  .bk-btn{margin-top:8px;padding:6px 12px;border:none;border-radius:4px;background:#4d8a4a;color:#fff;cursor:pointer;font-size:14px}`;
  document.head.appendChild(st);
}
function openOverlay(id,onClose){
  if(state!=='play')return false;overlayCSS();
  state='overlay';OVL.id=id;OVL.onClose=onClose||null;stopActions&&stopActions();
  if(isLocked())document.exitPointerLock();
  if(isTouch)$('touch').classList.add('hidden');
  document.getElementById(id).style.display='flex';return true;
}
function closeOverlay(){
  if(state!=='overlay')return;const el=document.getElementById(OVL.id);if(el)el.style.display='none';
  if(OVL.onClose)OVL.onClose();OVL.id=null;state='play';requestLock();if(isTouch)$('touch').classList.remove('hidden');
}
window.addEventListener('keydown',e=>{
  if(state!=='overlay')return;if(e.target&&e.target.tagName==='INPUT'&&e.code!=='Escape')return;
  if(e.code==='Escape'||(OVL.id==='book'&&e.code==='KeyJ')||(OVL.id==='wmap'&&e.code==='KeyM')){e.preventDefault();closeOverlay();}
});
function addTopButton(id,icon,title,fn){
  const bar=document.getElementById('t-topbar');if(!bar||document.getElementById(id))return null;
  const b=document.createElement('div');b.id=id;b.className='tb';if(ICO_PATHS[icon])b.innerHTML=ico(icon);else b.textContent=icon;b.title=title;
  b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();fn();});bar.insertBefore(b,bar.firstChild);return b;
}

// ================================================================ レシピ図鑑 — an original take on the classic "recipe viewer" mod
// every item in the game, searchable; for each one: how to make it (crafting, smelting, brewing) and what it is used for
XMOD_LIST.push(['recipes','レシピ図鑑','全アイテムを検索して、作り方と使い道を見られる（Jキー／[[book]]ボタン）']);
const BOOK={built:false,ids:null,made:null,used:null,sel:0,hist:[],q:''};
function bookIndex(){
  if(BOOK.ids)return;
  const ids=[];
  for(const b of BLOCKS)if(b&&b.inv&&b.id===b.base)ids.push(b.id);
  for(const it of ITEMS)if(it)ids.push(it.id);
  BOOK.ids=ids;
  const made=new Map(),used=new Map(),add=(m,k,v)=>{let L=m.get(k);if(!L){L=[];m.set(k,L);}if(!L.includes(v))L.push(v);};
  const specIds=sp=>Array.isArray(sp)?sp:[sp];
  for(const r of RECIPES){add(made,r.out,{k:'craft',r});
    const cells=r.shaped?r.cells:r.ins;for(const sp of cells){if(sp===null||sp===undefined)continue;for(const id of specIds(sp))add(used,id,{k:'craft',r});}}
  for(const k in SMELT){const a=+k,b=SMELT[k];add(made,b,{k:'smelt',a,b});add(used,a,{k:'smelt',a,b});}
  for(const ing in BREW)for(const from in BREW[ing]){const to=BREW[ing][from],e={k:'brew',ing:+ing,from:+from,to};add(made,to,e);add(used,+ing,e);add(used,+from,e);}
  BOOK.made=made;BOOK.used=used;
}
const kataOf=s=>s.replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+0x60));
function bookBuild(){
  if(BOOK.built)return;BOOK.built=true;
  const o=document.createElement('div');o.id='book';o.className='ovl';o.style.display='none';
  o.innerHTML=`<div class="pan"><div class="hd"><b>${ico('book')} レシピ図鑑</b><input id="bk-q" placeholder="アイテムの名前でさがす"><button class="xb" id="bk-back" title="もどる">${ico('back')}</button><button class="xb" id="bk-x" title="とじる">${ico('x')}</button></div>
    <div class="bk-body"><div class="bk-grid" id="bk-grid"></div><div class="bk-side" id="bk-side"></div></div></div>`;
  document.body.appendChild(o);
  o.addEventListener('pointerdown',e=>{if(e.target===o)closeOverlay();});
  $('bk-x').onclick=closeOverlay;$('bk-back').onclick=()=>{const p=BOOK.hist.pop();if(p!==undefined)bookShow(p,true);};
  $('bk-q').addEventListener('input',()=>{BOOK.q=$('bk-q').value.trim();bookGrid();});
  $('bk-q').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')closeOverlay();});
}
function bookGrid(){
  const g=$('bk-grid'),q=kataOf(BOOK.q.toLowerCase()),fr=document.createDocumentFragment();g.innerHTML='';
  let n=0;
  for(const id of BOOK.ids){const nm=itemName(id);if(q&&!kataOf(nm.toLowerCase()).includes(q))continue;
    const d=document.createElement('div');d.className='it'+(id===BOOK.sel?' on':'');d.title=nm;d.innerHTML=`<img alt="" src="${ICONS[id]}">`;d.onclick=()=>bookShow(id);fr.appendChild(d);n++;}
  g.appendChild(fr);if(!n)g.innerHTML='<div style="grid-column:1/-1;color:#9ab;padding:8px">見つかりませんでした</div>';
}
function bookCell(sp,n){
  if(sp===null||sp===undefined)return'<div class="bk-c e"></div>';
  const ids=Array.isArray(sp)?sp:[sp],id=ids[0],tag=Array.isArray(sp)?(TAG_NAMES.get(sp)||'どれでも'):'';
  return `<div class="bk-c" data-id="${id}" title="${tag||itemName(id)}"><img alt="" src="${ICONS[id]}">${n>1?`<span class="n">${n}</span>`:''}${tag?'<span class="n" style="left:1px;right:auto;color:#ffd">*</span>':''}</div>`;
}
function bookRecipe(e){
  if(e.k==='craft'){const r=e.r;let gh='';
    if(r.shaped){gh=`<div class="bk-g" style="grid-template-columns:repeat(${r.w},34px)">`+r.cells.map(c=>bookCell(c)).join('')+'</div>';}
    else gh=`<div class="bk-g" style="grid-template-columns:repeat(${Math.min(3,r.ins.length)},34px)">`+r.ins.map(c=>bookCell(c)).join('')+'</div>';
    const big=r.shaped&&(r.w>2||r.h>2);
    return `<div class="bk-rec">${gh}<span class="bk-ar">${ico('arrow')}</span>${bookCell(r.out,r.n)}<span class="bk-tag">${big?'作業台':'手持ちでも作れる'}${r.shaped?'':'・形は自由'}</span></div>`;}
  if(e.k==='smelt')return `<div class="bk-rec">${bookCell(e.a)}<span class="bk-ar">${ico('fire','#ff8a3a')}${ico('arrow')}</span>${bookCell(e.b)}<span class="bk-tag">かまど</span></div>`;
  if(e.k==='brew')return `<div class="bk-rec">${bookCell(e.from)}<span class="bk-ar">+</span>${bookCell(e.ing)}<span class="bk-ar">${ico('potion','#c9a0ff')}${ico('arrow')}</span>${bookCell(e.to)}<span class="bk-tag">醸造台</span></div>`;
  return'';
}
function bookShow(id,noHist){
  if(!noHist&&BOOK.sel&&BOOK.sel!==id)BOOK.hist.push(BOOK.sel);BOOK.sel=id;
  const made=BOOK.made.get(id)||[],used=BOOK.used.get(id)||[];
  let h=`<h3><img alt="" src="${ICONS[id]}">${itemName(id)}</h3>`;
  const notes=[];if(FUEL[id])notes.push(`燃料になる（${Math.round(FUEL[id]*10)/10}秒）`);if(maxStack(id)>1)notes.push(`${maxStack(id)}個まで重ねられる`);else notes.push('重ねられない');
  if(ITEMS[id]&&ITEMS[id].food)notes.push('食べられる');
  h+=`<div class="bk-note">${notes.join('・')}</div>`;
  h+=`<h4>作り方（${made.length}）</h4>`+(made.length?made.slice(0,30).map(bookRecipe).join(''):'<div class="bk-note">クラフトでは作れません（見つける・採る・モブから手に入れる）</div>');
  const outs=[];for(const e of used){const o=e.k==='craft'?e.r.out:e.k==='smelt'?e.b:e.to;if(!outs.includes(o))outs.push(o);}
  h+=`<h4>使い道（${outs.length}）</h4>`+(outs.length?'<div class="bk-uses">'+outs.slice(0,80).map(o=>bookCell(o)).join('')+'</div>':'<div class="bk-note">材料としては使いません</div>');
  if(mode==='creative')h+=`<button class="bk-btn" id="bk-get">もらう（${maxStack(id)}個）</button>`;
  const side=$('bk-side');side.innerHTML=h;side.scrollTop=0;
  side.querySelectorAll('.bk-c[data-id]').forEach(el=>el.onclick=()=>bookShow(+el.dataset.id));
  const gb=$('bk-get');if(gb)gb.onclick=()=>{const left=addItem(id,maxStack(id),0);toast(itemName(id)+(left<maxStack(id)?' をもらいました':' を入れる場所がありません'));invChanged();};
  for(const el of $('bk-grid').children)el.classList.toggle('on',el.title===itemName(id));
}
function openBook(id){
  if(!xmodOn('recipes'))return;bookIndex();bookBuild();
  if(!openOverlay('book'))return;
  if(id)BOOK.sel=id;bookGrid();bookShow(BOOK.sel||ICONS&&BOOK.ids[0],true);
  if(!isTouch)setTimeout(()=>$('bk-q').focus(),30);
}
window.addEventListener('keydown',e=>{if(state==='play'&&e.code==='KeyJ'&&!e.repeat&&!(e.target&&e.target.tagName==='INPUT')){e.preventDefault();openBook(heldId()||0);}});
XMOD_TICK.push(()=>{
  const want=xmodOn('recipes')&&state!=='title';let b=document.getElementById('t-book');
  if(want&&!b)b=addTopButton('t-book','book','レシピ図鑑',()=>openBook(heldId()||0));
  if(b)b.style.display=want?'':'none';
});
