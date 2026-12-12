// ================================================================ 表示名 and @ID
// Before マルチプレイ or フレンド opens for the first time, a screen asks for a display name (it must be filled in);
// once saved it is not asked again (it can be changed later from the friend screen).
// Everyone also has an ID made from the name they chose themselves, written in roman letters after an @:
// アロマン → @Aroman, けい → @Kei. A name with kanji needs its reading (in kana or roman letters) for the ID.
// The ID is shown under the display name everywhere names are listed (friends, requests, people online, the name
// over a player's head). A friend's display name can be changed to anything you like, on your side only; the ID
// under it stays the one they chose.
const ROMA_K={あ:'a',い:'i',う:'u',え:'e',お:'o',か:'ka',き:'ki',く:'ku',け:'ke',こ:'ko',さ:'sa',し:'shi',す:'su',せ:'se',そ:'so',た:'ta',ち:'chi',つ:'tsu',て:'te',と:'to',
  な:'na',に:'ni',ぬ:'nu',ね:'ne',の:'no',は:'ha',ひ:'hi',ふ:'fu',へ:'he',ほ:'ho',ま:'ma',み:'mi',む:'mu',め:'me',も:'mo',や:'ya',ゆ:'yu',よ:'yo',ら:'ra',り:'ri',る:'ru',れ:'re',ろ:'ro',
  わ:'wa',ゐ:'i',ゑ:'e',を:'o',ん:'n',が:'ga',ぎ:'gi',ぐ:'gu',げ:'ge',ご:'go',ざ:'za',じ:'ji',ず:'zu',ぜ:'ze',ぞ:'zo',だ:'da',ぢ:'ji',づ:'zu',で:'de',ど:'do',
  ば:'ba',び:'bi',ぶ:'bu',べ:'be',ぼ:'bo',ぱ:'pa',ぴ:'pi',ぷ:'pu',ぺ:'pe',ぽ:'po',ぁ:'a',ぃ:'i',ぅ:'u',ぇ:'e',ぉ:'o',ゔ:'vu'};
const ROMA_Y={ゃ:'a',ゅ:'u',ょ:'o'};
// kana (hiragana or katakana) and roman letters → "Aroman"; anything else is left out. '' if nothing is left.
function romaId(src){
  let s=String(src||'').normalize('NFKC').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));
  let out='',dbl=false;
  for(let i=0;i<s.length;i++){const c=s[i],n=s[i+1];
    if(/[A-Za-z0-9]/.test(c)){out+=c;continue;}
    if(c==='っ'){dbl=true;continue;}
    if(c==='ー'){const v=out.match(/[aeiou]$/);if(v)out+=v[0];continue;}
    let r=ROMA_K[c];if(!r)continue;
    if(n&&ROMA_Y[n]&&r.length>=2&&/i$/.test(r)){r=(r==='shi'?'sh':r==='chi'?'ch':r==='ji'?'j':r.slice(0,-1)+'y')+ROMA_Y[n];i++;}
    else if((n==='ぁ'||n==='ぃ'||n==='ぇ'||n==='ぉ')&&(r==='fu'||r==='vu'||r==='te'||r==='de')){r=(r==='te'?'t':r==='de'?'d':r[0])+ROMA_K[n];i++;}
    if(dbl){r=(r.startsWith('ch')?'t':r[0])+r;dbl=false;}
    if(r==='n'&&n&&/[あいうえおやゆよ]/.test(n))r="n'";
    out+=r;}
  out=out.replace(/'/g,'').slice(0,20);
  return out?out[0].toUpperCase()+out.slice(1):'';}
function myIdRaw(){return romaId(settings.idYomi||settings.name||'');}
function myId(){const r=myIdRaw();return r?'@'+r:'';}
const idOk=v=>typeof v==='string'&&/^[A-Za-z0-9]{1,20}$/.test(v)?v:'';

// the @ID line under a name, everywhere (friend screen, nameplates, invites): loaded at start
{const st=document.createElement('style');st.textContent='.uid{display:block;color:#8fc8ff;font-size:11px;line-height:1.3}.np .uid{font-size:11px;text-align:center}';document.head.appendChild(st);}
// ---- the screen
function nameScreen(){let el=document.getElementById('namescreen');if(el)return el;
  el=document.createElement('div');el.id='namescreen';el.className='screen dim hidden';
  el.innerHTML=`<div class="dialog" style="max-width:440px">
    <h2>${ico('users')} 表示名を決めよう</h2>
    <p class="note" style="text-align:left">マルチプレイとフレンドでは、この名前がほかの人に見えます。入れて保存すると、次からは聞かれません。</p>
    <label class="nm-l">表示名（ニックネーム）</label><input id="nm-name" maxlength="16" autocomplete="off" placeholder="例：アロマン">
    <label class="nm-l">ID のよみ <small>（ひらがな・カタカナ・英字。漢字の名前のときは必要です）</small></label><input id="nm-yomi" maxlength="20" autocomplete="off" placeholder="空なら表示名から作ります">
    <div id="nm-prev" class="nm-prev"></div><div id="nm-err" class="nm-err"></div>
    <div class="row"><button id="nm-cancel" class="small">もどる</button><button id="nm-save">${ico('check')} 保存</button></div></div>`;
  document.body.appendChild(el);SCREENS.push('namescreen');
  const st=document.createElement('style');st.textContent=`#namescreen .nm-l{display:block;text-align:left;font-size:13px;color:#cdd;margin:10px 0 4px}#namescreen .nm-l small{color:#9ab;font-size:11px}
    #namescreen input{width:100%;box-sizing:border-box;font-family:var(--ui-font);font-size:17px;padding:7px 9px}
    #namescreen .nm-prev{margin:12px 0 4px;padding:8px 10px;border:2px solid #556;border-radius:6px;background:rgba(0,0,0,.25);text-align:left}
    #namescreen .nm-prev b{display:block;font-size:17px}#namescreen .nm-prev span{color:#8fc8ff;font-size:13px}
    #namescreen .nm-err{color:#ff9a8a;font-size:13px;min-height:1.3em;text-align:left}#namescreen .row{display:flex;gap:8px;justify-content:flex-end;margin-top:8px}`;document.head.appendChild(st);
  const upd=()=>{const n=cleanName($('nm-name').value,true),y=$('nm-yomi').value.trim(),id=romaId(y||n),pv=$('nm-prev');pv.textContent='';
    const b=document.createElement('b');b.textContent=n||'（表示名）';const s=document.createElement('span');s.textContent=id?'@'+id:'@ID（よみを入れてください）';pv.append(b,s);
    $('nm-err').textContent='';return{n,y,id};};
  $('nm-name').addEventListener('input',upd);$('nm-yomi').addEventListener('input',upd);
  const save=()=>{const{n,y,id}=upd();
    if(!n){$('nm-err').textContent='表示名を入れてください';$('nm-name').focus();return;}
    if(!id){$('nm-err').textContent='ID のよみを、ひらがな・カタカナ・英字で入れてください';$('nm-yomi').focus();return;}
    settings.name=n;settings.idYomi=y;settings.nameOK=true;saveSettings();try{$('mp-name').value=n;}catch(e){}
    if(typeof frPublish==='function')try{FRN.pubKey='';frPublish(true);}catch(e){}
    const go=el._next;el._next=null;toast('表示名を保存しました：'+n+'（@'+id+'）');if(go)go();else showScreen(el._back||'title');};
  $('nm-save').onclick=save;$('nm-name').addEventListener('keydown',e=>{if(e.key==='Enter')save();});$('nm-yomi').addEventListener('keydown',e=>{if(e.key==='Enter')save();});
  $('nm-cancel').onclick=()=>{el._next=null;showScreen(el._back||'title');};
  return el;}
function openNameScreen(next,back){const el=nameScreen();el._next=next||null;el._back=back||(state==='title'?'title':'pause');
  $('nm-name').value=settings.nameOK?settings.name:'';$('nm-yomi').value=settings.nameOK?(settings.idYomi||''):'';
  $('nm-name').dispatchEvent(new Event('input'));showScreen('namescreen');setTimeout(()=>{try{$('nm-name').focus();}catch(e){}},60);}
// マルチプレイ and フレンド ask for the name first, once
function needName(next,back){if(settings.nameOK&&cleanName(settings.name||'',true)&&myIdRaw()){next();return;}openNameScreen(next,back);}
{const b=$('btn-multi');if(b){const o=b.onclick;b.onclick=function(){needName(()=>o.call(b),'title');};}}
setTimeout(()=>{const f=document.getElementById('btn-friends');if(f){const o=f.onclick;f.onclick=function(){needName(()=>o.call(f),'title');};}
  const pf=document.getElementById('btn-pause-friends');if(pf){const o=pf.onclick;pf.onclick=function(){needName(()=>o.call(pf),'pause');};}
  const pm=document.getElementById('btn-open-mp');if(pm){const o=pm.onclick;pm.onclick=function(){needName(()=>o.call(pm),'pause');};}},0);
// the name box in the multiplayer menu changes the saved name too (the ID follows unless a reading was given)
{const i=document.getElementById('mp-name');if(i)i.addEventListener('change',()=>{const n=cleanName(i.value,true);if(n){settings.name=n;saveSettings();}});}

// ---- the ID travels with the friend presence and the player state
{const _m=frMine;frMine=function(){const o=_m.apply(this,arguments);o.i=myIdRaw();return o;};}
{const _c=frClean;frClean=function(pr){const q=_c.apply(this,arguments);if(q)q.i=idOk(pr&&pr.i);return q;};}
// a friend's ID is kept with them (shown while they are offline too); my own name for them is f.a
{const _o=frOnPeers;frOnPeers=function(){const d=frD();let ch=false;for(const p of FRN.peers.values()){if(!p||!p.i)continue;const f=d.list.find(x=>x.c===p.c);if(f&&f.i!==p.i){f.i=p.i;ch=true;}}
  if(ch)frSaveLocal();return _o.apply(this,arguments);};}
// the friend screen: my own name and ID at the top (with a button to change them), each name with its @ID under it,
// and a pencil on each friend to give them your own display name
function frNameOf(c,fallback){const f=frD().list.find(x=>x.c===c);return(f&&f.a)||fallback||(f&&f.n)||'フレンド';}
{const _r=frRender;frRender=function(){const r=_r.apply(this,arguments);try{frNamesDecorate();}catch(e){}return r;};}
function frNamesDecorate(){const d=frD();
  // me
  let me=document.getElementById('fr-me');const code=document.getElementById('fr-mycode');
  if(!me&&code){me=document.createElement('div');me.id='fr-me';me.style.cssText='display:flex;align-items:center;gap:8px;margin:4px 0 8px;text-align:left';
    const box=code.closest('div')||code.parentNode;box.parentNode.insertBefore(me,box);}
  if(me){me.textContent='';const t=document.createElement('div');t.style.flex='1';const b=document.createElement('b');b.textContent=myName();const u=document.createElement('span');u.className='uid';u.textContent=myId();t.append(b,u);
    const e=document.createElement('button');e.className='small';e.innerHTML=ico('pen')+' 表示名を変える';e.onclick=()=>openNameScreen(()=>openFriends(FRN.from),'friends');me.append(t,e);}
  // friends
  const rows=[...document.querySelectorAll('#fr-list .fr-row')],list=d.list.map(f=>({f,p:frPeer(f.c)})).sort((a,b)=>(!!b.p-!!a.p)||((b.p&&b.p.s==='p')-(a.p&&a.p.s==='p'))||(b.f.at-a.f.at));
  rows.forEach((row,i)=>{const it=list[i];if(!it)return;const{f,p}=it,nm=row.querySelector('.fr-nm');if(!nm)return;
    const id=(p&&p.i)||f.i||'';nm.textContent=f.a||(p?p.n:f.n)||'フレンド';nm.title=f.a?('本人の表示名：'+((p?p.n:f.n)||'')):'';
    if(id){const u=document.createElement('span');u.className='uid';u.textContent='@'+id;nm.appendChild(u);}
    const pen=document.createElement('button');pen.className='small fr-pen';pen.title='この人の表示名を変える（自分にだけ）';pen.innerHTML=ico('pen');
    pen.style.cssText='position:absolute;left:4px;top:4px;width:26px;height:26px;padding:0;min-width:0';
    pen.onclick=e=>{e.stopPropagation();frRename(f,nm,p);};const l=row.querySelector('.fr-l');if(l){l.style.position='relative';l.appendChild(pen);}});
  // requests and people online: @ID under the name
  for(const sel of['#fr-reqs .fr-req','#fr-near .fr-near']){const ps=[...FRN.peers.values()];
    for(const row of document.querySelectorAll(sel)){const t=row.querySelector('.fr-t');if(!t||t.querySelector('.uid'))continue;const sm=t.querySelector('small');
      const m=sm&&/コード (\d{6})/.exec(sm.textContent);const p=m&&ps.find(q=>q&&q.c===m[1]);if(p&&p.i){const u=document.createElement('span');u.className='uid';u.textContent='@'+p.i;t.insertBefore(u,sm);}}}}
function frRename(f,nm,p){const own=(p?p.n:f.n)||'';nm.textContent='';const i=document.createElement('input');i.value=f.a||own;i.maxLength=16;i.style.cssText='width:100%;box-sizing:border-box;font-size:13px';
  const done=ok=>{if(ok){const v=cleanName(i.value,true);f.a=v&&v!==own?v:'';frSave();toast(f.a?'表示名を「'+f.a+'」にしました（自分にだけ見えます）':'本人の表示名に戻しました');}frRender();};
  i.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')done(true);if(e.key==='Escape')done(false);});i.addEventListener('blur',()=>done(true));i.addEventListener('click',e=>e.stopPropagation());
  nm.appendChild(i);i.focus();i.select();}
// the list in the store keeps my names for friends and their IDs
{const _a=frAddFriend;frAddFriend=function(c,n,k){const r=_a.apply(this,arguments);const p=frPeer(frCode(c)),f=frD().list.find(x=>x.c===frCode(c));if(f&&p&&p.i&&!f.i){f.i=p.i;frSaveLocal();}return r;};}
// toasts about friends use my own name for them
// over a player's head: the name (my own name for them if they are a friend) and the @ID under it
{const _u=updateNameplates;updateNameplates=function(){const r=_u.apply(this,arguments);if(!MP.active)return r;
  for(const q of MP.remotes.values()){if(!q.el)continue;const id=q.uid||'',fc=q.frc||'',f=fc&&frD().list.find(x=>x.c===fc),nm=(f&&f.a)||q.name||'プレイヤー',k=nm+'|'+id;
    if(q.el._k===k)continue;q.el._k=k;q.el.textContent=nm;if(id){const u=document.createElement('span');u.className='uid';u.textContent='@'+id;q.el.appendChild(u);}}
  return r;};}
