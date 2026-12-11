// ================================================================ the title logo: one colour family per letter, made of every block of that colour
// ア every green block, ロ every grey block, マ every brown (wood) block, ン every sand-yellow block, ク every red block,
// ラ every blue block, フ every purple block, ト every blue-green block (colours measured from the game's own textures).
const LOGO_FAM=[
  ['green',(h,s,l)=>s>0.16&&h>=70&&h<165&&l>0.15],
  ['gray',(h,s,l)=>s<0.09&&l>0.2&&l<0.85],
  ['brown',(h,s,l)=>s>0.15&&h>=18&&h<42&&l<0.55&&l>0.15],
  ['sand',(h,s,l)=>s>0.15&&h>=38&&h<62&&l>=0.5],
  ['red',(h,s,l)=>s>0.25&&(h<16||h>=345)&&l>0.18&&l<0.7],
  ['blue',(h,s,l)=>s>0.2&&h>=195&&h<250&&l>0.15],
  ['purple',(h,s,l)=>s>0.15&&h>=255&&h<320&&l>0.15],
  ['teal',(h,s,l)=>s>0.15&&h>=165&&h<195&&l>0.15]];
function logoTileAvg(t){const tx=(t%TPR)*16,ty=Math.floor(t/TPR)*16;let r=0,g=0,b=0,n=0;
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){const i=((ty+y)*AT+tx+x)*4;if(ATLAS[i+3]<200)continue;r+=ATLAS[i];g+=ATLAS[i+1];b+=ATLAS[i+2];n++;}
  return n>200?[r/n,g/n,b/n]:null;}
function logoHSL([r,g,b]){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;let h=0,s=0;
  if(d>1e-6){s=d/(1-Math.abs(2*l-1));h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360;}return[h,s,l];}
function logoBuild(){
  const fam=LOGO_FAM.map(()=>[]),seen=new Set();
  for(let id=1;id<BLK_MAX;id++){const d=BLOCKS[id];if(!d||!d.tiles||!SOLID[id]||!OPAQUE[id]||CROSS[id]||LIQUID[id]||(typeof SHAPE!=='undefined'&&SHAPE[id]))continue;
    const t=Array.isArray(d.tiles)?d.tiles[0]:d.tiles;if(typeof t!=='number'||seen.has(t))continue;seen.add(t);
    const c=logoTileAvg(t);if(!c)continue;const[h,s,l]=logoHSL(c);
    const k=LOGO_FAM.findIndex(f=>f[1](h,s,l));if(k>=0)fam[k].push({t,c});}
  // each letter: one plain colour — the average of every block of its colour, each block counted once (no block in two
  // letters: every block belongs to one colour only) — then brought to the same lightness and a calm saturation, so
  // the eight letters read as one set; the 3-D edge is the same colour darker
  const spans=document.querySelectorAll('.logo span');
  spans.forEach((sp,k)=>{const L=fam[k];if(!L||!L.length)return;
    let r=0,g=0,b=0;for(const q of L){r+=q.c[0];g+=q.c[1];b+=q.c[2];}const[h,s]=logoHSL([r/L.length,g/L.length,b/L.length]);
    const S=k===1?0.04:Math.min(0.34,Math.max(0.2,s)),col=(l)=>`hsl(${h.toFixed(0)},${(S*100).toFixed(0)}%,${(l*100).toFixed(0)}%)`;
    sp.style.color=col(0.68);
    sp.style.textShadow=`0 2px 0 ${col(0.48)},0 4px 0 ${col(0.48)},0 6px 0 ${col(0.34)},0 8px 0 ${col(0.34)},0 14px 12px rgba(0,0,0,.5)`;
    sp.dataset.blocks=L.length;});
}
// (after the boot has drawn the texture sheet)
setTimeout(()=>{try{logoBuild();}catch(e){console.warn("logo",e);}},0);
