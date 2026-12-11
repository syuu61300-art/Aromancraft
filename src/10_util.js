'use strict';
// ---------------------------------------------------------------- utils
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const mixc=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function hash3(x,y,z,s){
  let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(z|0,1274126177)^Math.imul(s|0,1103515245);
  h=Math.imul(h^(h>>>15),2246822519);h=Math.imul(h^(h>>>13),3266489917);h^=h>>>16;
  return (h>>>0)/4294967296;
}
const hash2=(x,z,s)=>hash3(x,7,z,s);
function seedFromString(str){
  str=String(str).trim(); if(!str) return (Math.random()*2147483647)|0;
  if(/^-?\d+$/.test(str)) return Number(str)|0;
  let h=2166136261; for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);} return h|0;
}

// ---------------------------------------------------------------- simplex noise
const GRAD3=new Float32Array([1,1,0,-1,1,0,1,-1,0,-1,-1,0,1,0,1,-1,0,1,1,0,-1,-1,0,-1,0,1,1,0,-1,1,0,1,-1,0,-1,-1]);
const F2=0.5*(Math.sqrt(3)-1),G2=(3-Math.sqrt(3))/6,F3=1/3,G3=1/6;
class Simplex{
  constructor(seed){
    const r=mulberry32(seed^0x9E3779B9),p=new Uint8Array(256);
    for(let i=0;i<256;i++)p[i]=i;
    for(let i=255;i>0;i--){const j=(r()*(i+1))|0;const t=p[i];p[i]=p[j];p[j]=t;}
    this.perm=new Uint8Array(512);this.pm=new Uint8Array(512);
    for(let i=0;i<512;i++){this.perm[i]=p[i&255];this.pm[i]=this.perm[i]%12;}
  }
  noise2(xin,yin){
    const perm=this.perm,pm=this.pm;let n0=0,n1=0,n2=0;
    const s=(xin+yin)*F2,i=Math.floor(xin+s),j=Math.floor(yin+s),t=(i+j)*G2;
    const x0=xin-(i-t),y0=yin-(j-t);let i1,j1;if(x0>y0){i1=1;j1=0;}else{i1=0;j1=1;}
    const x1=x0-i1+G2,y1=y0-j1+G2,x2=x0-1+2*G2,y2=y0-1+2*G2,ii=i&255,jj=j&255;
    let t0=0.5-x0*x0-y0*y0;if(t0>=0){const g=pm[ii+perm[jj]]*3;t0*=t0;n0=t0*t0*(GRAD3[g]*x0+GRAD3[g+1]*y0);}
    let t1=0.5-x1*x1-y1*y1;if(t1>=0){const g=pm[ii+i1+perm[jj+j1]]*3;t1*=t1;n1=t1*t1*(GRAD3[g]*x1+GRAD3[g+1]*y1);}
    let t2=0.5-x2*x2-y2*y2;if(t2>=0){const g=pm[ii+1+perm[jj+1]]*3;t2*=t2;n2=t2*t2*(GRAD3[g]*x2+GRAD3[g+1]*y2);}
    return 70*(n0+n1+n2);
  }
  noise3(xin,yin,zin){
    const perm=this.perm,pm=this.pm;let n0=0,n1=0,n2=0,n3=0;
    const s=(xin+yin+zin)*F3,i=Math.floor(xin+s),j=Math.floor(yin+s),k=Math.floor(zin+s),t=(i+j+k)*G3;
    const x0=xin-(i-t),y0=yin-(j-t),z0=zin-(k-t);let i1,j1,k1,i2,j2,k2;
    if(x0>=y0){if(y0>=z0){i1=1;j1=0;k1=0;i2=1;j2=1;k2=0;}else if(x0>=z0){i1=1;j1=0;k1=0;i2=1;j2=0;k2=1;}else{i1=0;j1=0;k1=1;i2=1;j2=0;k2=1;}}
    else{if(y0<z0){i1=0;j1=0;k1=1;i2=0;j2=1;k2=1;}else if(x0<z0){i1=0;j1=1;k1=0;i2=0;j2=1;k2=1;}else{i1=0;j1=1;k1=0;i2=1;j2=1;k2=0;}}
    const x1=x0-i1+G3,y1=y0-j1+G3,z1=z0-k1+G3,x2=x0-i2+2*G3,y2=y0-j2+2*G3,z2=z0-k2+2*G3,x3=x0-1+3*G3,y3=y0-1+3*G3,z3=z0-1+3*G3;
    const ii=i&255,jj=j&255,kk=k&255;
    let t0=0.6-x0*x0-y0*y0-z0*z0;if(t0>=0){const g=pm[ii+perm[jj+perm[kk]]]*3;t0*=t0;n0=t0*t0*(GRAD3[g]*x0+GRAD3[g+1]*y0+GRAD3[g+2]*z0);}
    let t1=0.6-x1*x1-y1*y1-z1*z1;if(t1>=0){const g=pm[ii+i1+perm[jj+j1+perm[kk+k1]]]*3;t1*=t1;n1=t1*t1*(GRAD3[g]*x1+GRAD3[g+1]*y1+GRAD3[g+2]*z1);}
    let t2=0.6-x2*x2-y2*y2-z2*z2;if(t2>=0){const g=pm[ii+i2+perm[jj+j2+perm[kk+k2]]]*3;t2*=t2;n2=t2*t2*(GRAD3[g]*x2+GRAD3[g+1]*y2+GRAD3[g+2]*z2);}
    let t3=0.6-x3*x3-y3*y3-z3*z3;if(t3>=0){const g=pm[ii+1+perm[jj+1+perm[kk+1]]]*3;t3*=t3;n3=t3*t3*(GRAD3[g]*x3+GRAD3[g+1]*y3+GRAD3[g+2]*z3);}
    return 32*(n0+n1+n2+n3);
  }
}


// add-on mods register extra textures / items / creatures / recipes / creature models here (run during start-up)
const MODHOOK={tex:[],items:[],mobs:[],recipes:[],model:{},gen:[]};
