// ================================================================ 超軽量モード（設定）
// For as long as it is on: every MOD (minimap, animals, bosses, …) and the shaders of the Real Mod are off — the MOD
// settings themselves are left alone, so turning it off brings everything back — the sight is 3 chunks, the picture is
// drawn at 1 pixel per screen pixel (and lower when it gets slow), the hidden-cave / off-screen culling of 軽量化 is on,
// and only the chunks in front of the camera are made (90_main.js streamChunks).
// PC超軽量モード (computers only; the row is hidden on phones and tablets): everything of 超軽量 and, on top, nothing that
// only moves or shines — no particles (block bits, hits, petals, embers…), no rain or snow, no lightning flash, no sky
// picture (clouds, sun, moon, stars: the fog colour instead), no blob shadows, no camera bob, sway or shake, no change of
// view angle when sprinting or drawing a bow, a still hand (no swing, no equip), people and animals without walking
// motion, water and lava without flowing, the title view standing still, no animations in the menus; and the picture
// drawn at half resolution (sharp pixels). The game itself (fights, damage, weather's effects) is not changed.
function pcLiteOn(){return!isTouch&&!!settings.pcLite;}
function liteOn(){return!!settings.lite||pcLiteOn();}
function curRD(){return liteOn()?Math.min(settings.rd|0||3,3):settings.rd;}
{const _x=xmodOn;xmodOn=function(k){if(liteOn())return false;return _x.apply(this,arguments);};}
{const _r=realOn;realOn=function(){if(liteOn())return false;return _r.apply(this,arguments);};}
{const _p=perfOn;perfOn=function(){if(liteOn())return true;return _p.apply(this,arguments);};}
{const _rd=render;render=function(){if(pcLiteOn()){particles.length=0;if(typeof weather!=='undefined')weather.flash=0;}return _rd.apply(this,arguments);};}
{const _w=pushWeather;pushWeather=function(){if(pcLiteOn())return;return _w.apply(this,arguments);};}
{const _b=buildBlobs;buildBlobs=function(){if(pcLiteOn()){BLOBS.reset();blobMesh=uploadMesh(blobMesh,BLOBS,gl.DYNAMIC_DRAW);return;}return _b.apply(this,arguments);};}
{const _h=drawHumanoid;drawHumanoid=function(buf,skin,x,y,z,pose){if(pcLiteOn()&&pose){arguments[5]=Object.assign({},pose,{amp:0,walk:0,run:0,kick:0,t:0});}return _h.apply(this,arguments);};}
{const _m=updateMobs;updateMobs=function(){const r=_m.apply(this,arguments);if(pcLiteOn())for(const m of mobs)m.walkAmp=0;return r;};}
function pcLiteClass(){document.body.classList.toggle('pclite',pcLiteOn());}
{const st=document.createElement('style');st.textContent=`body.pclite *,body.pclite *::before,body.pclite *::after{animation:none!important;transition:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
  body.pclite canvas{image-rendering:pixelated}body.touch .pc-only{display:none!important}`;document.head.appendChild(st);}
pcLiteClass();
function liteApply(){pcLiteClass();try{resize();}catch(e){}if(typeof buildXmodRows==='function'&&document.getElementById('modscreen')&&!document.getElementById('modscreen').classList.contains('hidden'))buildXmodRows();
  if(state!=='title')message(pcLiteOn()?'PC超軽量モード：MOD・シェーダー・演出・動きをすべて止め、解像度を半分にしました':settings.lite?'超軽量モード：MODとシェーダーを止めて軽くしました':'超軽量モードを切りました（MODとシェーダーと演出は元どおり）',2400);}
// ================================================================ the arrow keys turn the view
// held longer, they turn faster (a tap is a small, exact turn); the speed follows 視点の感度
const ARROWLOOK={h:0,v:0};
XMOD_TICK.push(dt=>{
  if(state!=='play'||player.dead){ARROWLOOK.h=ARROWLOOK.v=0;return;}
  const lx=(keyDown('lookRight')?1:0)-(keyDown('lookLeft')?1:0),ly=(keyDown('lookUp')?1:0)-(keyDown('lookDown')?1:0);
  ARROWLOOK.h=lx?Math.min(1,ARROWLOOK.h+dt*2.5):0;ARROWLOOK.v=ly?Math.min(1,ARROWLOOK.v+dt*2.5):0;
  if(!lx&&!ly)return;const k=(0.55+(settings.sens|0||8)/12)*dt;
  look(lx*k*(1.0+1.4*ARROWLOOK.h),-ly*k*(0.7+0.9*ARROWLOOK.v));
});

// ---- the Mods while a light mode is on. 超軽量 and PC超軽量 stop the Real Mod and every extra Mod (that is what they
// are for), but the Mod screen used to go on showing リアルMod as オン, and once the code word has been given the title's
// mod button goes straight to that screen — so it looked as if the Mods were simply broken. Now it says so plainly,
// everywhere you would look, with a button that turns the light mode off and brings the Mods back.
function liteName(){return pcLiteOn()?'PC超軽量モード':'超軽量モード';}
function liteOffForMods(){settings.lite=false;settings.pcLite=false;saveSettings();liteApply();
  if(typeof syncSettingsUI==='function')try{syncSettingsUI();}catch(e){}
  for(const id of['s-lite','s-pclite']){const a=document.getElementById(id+'-on'),b=document.getElementById(id+'-off');if(a&&b){a.classList.remove('on');b.classList.add('on');}}
  if(typeof syncModUI==='function')syncModUI();if(typeof toast==='function')toast('超軽量を切りました。リアルModと追加Modが使えます');liteModHint();}
(function(){
  const st=document.createElement('style');st.textContent=`#mod-litewarn{display:none;margin:4px 0 10px;padding:10px 12px;border:2px solid #e0a43a;border-radius:6px;background:rgba(224,164,58,.16);color:#ffe2a8;text-align:left;font-size:14px;line-height:1.5}
    #mod-litewarn button{margin:8px 0 0;width:100%}#mod-litehint{position:absolute;right:58px;bottom:11px;font-size:11px;color:#ffd27a;text-shadow:1px 1px 0 #000;display:none;pointer-events:none}`;document.head.appendChild(st);
  const ms=document.getElementById('modscreen'),row=ms&&ms.querySelector('.setrow2');
  if(row){const w=document.createElement('div');w.id='mod-litewarn';row.before(w);}
  const link=document.getElementById('mod-link');if(link){const h=document.createElement('div');h.id='mod-litehint';link.after(h);}
})();
function liteModHint(){const M=settings.mod||{},on=!!M.unlocked&&liteOn();
  const w=document.getElementById('mod-litewarn');
  if(w){w.style.display=on?'block':'none';if(on){w.innerHTML=`いま「${liteName()}」がオンなので、リアルModと追加Mod（ミニマップなど）は<b>すべて止まっています</b>。下の設定がオンでも動きません。<button class="small" id="mod-liteoff">${liteName()}を切ってModを使う</button>`;
    document.getElementById('mod-liteoff').onclick=liteOffForMods;}}
  const h=document.getElementById('mod-litehint');if(h){h.style.display=on?'block':'none';h.textContent=on?`Mod停止中（${liteName()}）`:'';}}
{const _s=syncModUI;syncModUI=function(){const r=_s.apply(this,arguments);liteModHint();
  if(liteOn()&&settings.mod&&settings.mod.unlocked){const i=document.getElementById('mod-info');if(i)i.textContent=`${liteName()}がオンのため、いまはModを止めています。`;}
  return r;};}
{const _la=liteApply;liteApply=function(){const r=_la.apply(this,arguments);liteModHint();return r;};}
// turning the Real Mod on while a light mode holds it off says why nothing changes
{const b=document.getElementById('m-on');if(b){const _c=b.onclick;b.onclick=function(){const r=_c&&_c.apply(this,arguments);if(liteOn()&&typeof toast==='function')toast(`${liteName()}がオンのため、Modは止まったままです（上のボタンで切れます）`);return r;};}}
liteModHint();
