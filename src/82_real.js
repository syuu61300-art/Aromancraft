// ================================================================ リアルMod: a second, "realistic" rendering path
// Unlocked from the title screen with the code word. When on, the frame is drawn into an HDR target with
// sun/moon shadow maps, waving foliage, water with waves/fresnel/sun glints, soft clouds, a brighter sun,
// aerial fog, eye adaptation, bloom, light shafts, ACES tone mapping and FXAA. Off = the normal renderer.
const MOD_DEFAULT={unlocked:false,on:true,q:1,shadow:true,wave:true,water:true,bloom:true,rays:true,bump:true,ocean:true,oh:1};
settings.mod=Object.assign({},MOD_DEFAULT,settings.mod||{});
if(settings.mod.q===undefined)settings.mod.q=1;
const MOD_Q=[ // 軽い / ふつう / きれい / 最高 / 最大
  // dpr: the most screen pixels per CSS pixel the frame is drawn at; scale>1 draws extra pixels and shrinks them (supersampling)
  // S: how far around you shadows reach (half-size in blocks); shadow: shadow map size; taps: shadow softening samples
  {scale:0.8,dpr:1.5,shadow:1024,S:34,taps:4,fxaa:true,bloomLv:1},
  {scale:1.0,dpr:2,shadow:2048,S:50,taps:9,fxaa:true,bloomLv:2},
  {scale:1.0,dpr:3,shadow:4096,S:68,taps:16,fxaa:true,bloomLv:2},
  {scale:1.0,dpr:3,shadow:4096,S:84,taps:16,fxaa:true,bloomLv:3},
  {scale:1.4,dpr:3,shadow:6144,S:110,taps:16,fxaa:true,bloomLv:3},
];
const modQ=()=>MOD_Q[clamp(settings.mod.q|0,0,MOD_Q.length-1)];
const REAL={ready:false,failed:false,hdr:false,outScale:1,exposure:1,lastT:0,progs:null,tg:{},shadow:null,shadowSize:0,flagsTex:null};
function realOn(){return !!(settings.mod&&settings.mod.unlocked&&settings.mod.on&&!REAL.failed);}

// ---------------------------------------------------------------- shaders
const R_WAVE=`
uniform float uTime; uniform float uWave; uniform float uWaterOn; uniform sampler2D uFlags;
int tileFlags(float t){int i=int(t+0.5);return int(texelFetch(uFlags,ivec2(i%64,i/64),0).r*255.0+0.5);}
float wH(vec2 p,float t){return sin(t*1.1+p.x*0.42+p.y*0.18)*0.42+sin(t*1.5-p.y*0.55+p.x*0.21)*0.3+sin(t*2.3+p.x*1.1+p.y*0.9)*0.17+sin(t*3.1-p.x*1.9+p.y*1.4)*0.11;}
float stackOf(float lx){return lx>3.5?floor(lx/4.0)-1.0:0.0;}
float lightX(float lx){return lx>3.5?lx-4.0*floor(lx/4.0):lx;}
vec3 waveP(vec3 p,int f,vec2 uv,float lx){
  if(uWave>0.5){
    if((f&1)!=0){float ph=uTime*1.6+p.x*0.7+p.z*0.55+p.y*0.4;
      p.x+=sin(ph)*0.03+sin(ph*2.3+1.7)*0.012;p.y+=sin(ph*1.3+0.5)*0.018;p.z+=cos(ph*1.1)*0.03;}
    if((f&2)!=0){
      // stacked plants (sugar cane, bamboo, tall flowers, kelp): the sway grows with the height in the stack,
      // so the top of one block and the bottom of the block above always move together (no gaps)
      float w=stackOf(lx)+(uv.y<0.5?1.0:0.0);
      if(w>0.0){float s=w/(0.7+0.3*w),ph=uTime*2.0+floor(p.x)*0.9+floor(p.z)*0.8+(fract(p.x)+fract(p.z))*0.25;
        p.x+=(sin(ph)*0.065+sin(ph*2.6+1.3)*0.02)*s;p.z+=cos(ph*0.85+0.4)*0.055*s;}}
  }
  return p;
}`;
const RT_VS=`#version 300 es
precision highp float;
layout(location=0) in vec3 aPos; layout(location=1) in float aTile; layout(location=2) in vec2 aUV; layout(location=3) in vec3 aLight;
uniform mat4 uVP;${R_WAVE}
uniform vec4 uOW[8]; uniform float uOcean;
out vec2 vUV; flat out float vTile; out vec3 vLight; out vec3 vPos; flat out int vFlags; out vec3 vOcean;
void main(){
  int f=tileFlags(aTile); vec3 p=waveP(aPos,f,aUV,aLight.x);vOcean=vec3(aPos.xz,0.0);
  if((f&4)!=0&&uWaterOn>0.5&&fract(p.y)>0.5){
    float of=clamp((aLight.x-1.0)*4.0,0.0,1.0)*uOcean;vOcean.z=of;
    p.y+=(wH(p.xz,uTime)*0.075-0.085)*(1.0-min(of*2.0,1.0));
    if(of>0.001){vec3 off=vec3(0.0);
      for(int i=0;i<5;i++){vec4 w=uOW[i];float s=w.w*of,a=s/w.z,ph=w.z*dot(w.xy,aPos.xz)-sqrt(9.81*w.z)*uTime;off+=vec3(w.x*a*cos(ph),a*sin(ph),w.y*a*cos(ph));}
      p+=off;}
  }
  vUV=aUV; vTile=aTile; vLight=vec3(lightX(aLight.x),aLight.yz); vPos=p; vFlags=f; gl_Position=uVP*vec4(p,1.0);
}`;
const RT_FS=`#version 300 es
precision highp float; precision highp int; precision highp sampler2DShadow;
uniform sampler2D uTex; uniform highp sampler2DShadow uShadow;
uniform float uTime; uniform vec3 uCam; uniform float uAlphaMode; uniform float uWaterOn;
uniform vec3 uLightDir; uniform vec3 uLightCol; uniform vec3 uAmb; uniform vec3 uBlkCol;
uniform vec3 uFogCol; uniform vec3 uFog; uniform vec3 uSunDir; uniform float uSunVis; uniform vec3 uZenith; uniform vec3 uHorizon;
uniform mat4 uShadowVP; uniform float uShadowOn; uniform float uShadowTexel; uniform int uTaps;
uniform float uBump; uniform float uOutScale; uniform float uMinL; uniform vec4 uDyn;
in vec2 vUV; flat in float vTile; in vec3 vLight; in vec3 vPos; flat in int vFlags; in vec3 vOcean;
uniform vec4 uOW[8]; uniform float uOcean;
out vec4 outColor;
const vec2 PD[16]=vec2[16](vec2(-0.942,-0.399),vec2(0.946,-0.769),vec2(-0.094,-0.929),vec2(0.345,0.294),
  vec2(-0.916,0.458),vec2(-0.815,-0.879),vec2(-0.383,0.277),vec2(0.975,0.756),vec2(0.443,-0.975),vec2(0.537,-0.474),
  vec2(-0.265,-0.419),vec2(0.792,0.191),vec2(-0.242,0.997),vec2(-0.814,0.914),vec2(0.2,0.786),vec2(0.144,-0.141));
float wH(vec2 p,float t){return sin(t*1.1+p.x*0.42+p.y*0.18)*0.42+sin(t*1.5-p.y*0.55+p.x*0.21)*0.3+sin(t*2.3+p.x*1.1+p.y*0.9)*0.17+sin(t*3.1-p.x*1.9+p.y*1.4)*0.11;}
float wR(vec2 p,float t){return sin(t*3.1+p.x*4.1-p.y*3.3)+sin(t*3.9-p.x*3.2+p.y*4.6)*0.8+sin(t*2.3+p.x*6.7+p.y*5.9)*0.5+sin(t*4.7+p.x*9.3-p.y*7.1)*0.3+sin(t*5.3-p.x*12.1-p.y*10.7)*0.2;}
float wD(vec2 p,float t,float det){return wH(p,t)*0.075+wR(p,t)*0.011*det;}
uniform sampler2D uScene; uniform sampler2D uDepth; uniform float uRefr; uniform vec2 uScreen;
float linZ(float z){const float n=0.05,f=1200.0;return 2.0*n*f/(f+n-(z*2.0-1.0)*(f-n));}
float shadowAt(vec3 wp,vec3 N,float ndl){
  vec4 sp=uShadowVP*vec4(wp+N*0.05+uLightDir*0.03,1.0);
  vec3 p=sp.xyz*0.5+0.5;
  float e=max(abs(p.x-0.5),abs(p.y-0.5))*2.0;
  if(e>=1.0||p.z>=1.0)return 1.0;
  float bias=0.00025+0.0009*(1.0-clamp(abs(ndl),0.0,1.0));
  // smooth, grain-free soft shadows: a regular grid of hardware-filtered comparisons (2x2, 3x3 or 4x4)
  int n=uTaps<=4?2:(uTaps<=9?3:4);float off=(float(n)-1.0)*0.5,r=uShadowTexel*(n==2?1.0:n==3?0.9:0.8),s=0.0;
  for(int j=0;j<4;j++){if(j>=n)break;for(int i=0;i<4;i++){if(i>=n)break;
    s+=texture(uShadow,vec3(p.xy+(vec2(float(i),float(j))-off)*r,p.z-bias));}}
  s/=float(n*n);
  return mix(s,1.0,smoothstep(0.82,1.0,e));
}
vec3 skyCol(vec3 r){float y=max(r.y,0.0);vec3 c=mix(uHorizon,uZenith,pow(y,0.5));
  return c+uLightCol*0.18*pow(max(dot(r,uSunDir),0.0),10.0)*uSunVis;}
const vec3 LW=vec3(0.3,0.59,0.11);
void main(){
  int f=vFlags; bool water=(f&4)!=0, lava=(f&8)!=0, fol=(f&3)!=0;
  vec2 tileXY=vec2(mod(vTile,64.0),floor(vTile/64.0));
  vec2 cont=(tileXY+vUV)/64.0;
  vec2 l=clamp(vUV,0.001,0.999);
  if(water) l=fract(vUV+vec2(uTime*0.035,uTime*0.09));
  else if(lava) l=fract(vUV+vec2(uTime*0.012,uTime*0.03));
  vec4 c=textureGrad(uTex,(tileXY+l)/64.0,dFdx(cont),dFdy(cont));
  if(uAlphaMode<0.5&&c.a<0.5) discard;
  vec3 alb=c.rgb*c.rgb;
  vec3 Ng=normalize(cross(dFdx(vPos),dFdy(vPos)));
  float d=length(vPos-uCam); vec3 V=(vPos-uCam)/max(d,1e-4);
  vec3 N=Ng;
  if(uBump>0.5&&!water&&!lava&&!fol&&d<30.0){
    float s=1.0/16.0;
    float h0=dot(c.rgb,LW);
    float hx=dot(textureLod(uTex,(tileXY+vec2(min(l.x+s,0.999),l.y))/64.0,0.0).rgb,LW);
    float hy=dot(textureLod(uTex,(tileXY+vec2(l.x,min(l.y+s,0.999)))/64.0,0.0).rgb,LW);
    vec3 dp1=dFdx(vPos),dp2=dFdy(vPos); vec2 du1=dFdx(vUV),du2=dFdy(vUV);
    vec3 dp2p=cross(dp2,Ng),dp1p=cross(Ng,dp1);
    vec3 T=dp2p*du1.x+dp1p*du2.x, B=dp2p*du1.y+dp1p*du2.y;
    float im=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-12));
    float k=1.3*(1.0-smoothstep(12.0,30.0,d));
    N=normalize(Ng-(T*im*(hx-h0)+B*im*(hy-h0))*k);
  }
  float ndl=dot(N,uLightDir), ndlG=dot(Ng,uLightDir);
  bool cross2=(f&2)!=0,leafB=(f&1)!=0&&!cross2;
  float diff=cross2?(0.4+0.6*abs(ndlG)):leafB?(max(ndlG,0.0)*0.85+0.1)*smoothstep(-0.25,0.05,ndlG):max(ndl,0.0)*smoothstep(-0.02,0.08,ndlG);
  float sky=vLight.y, blk=vLight.z, ao=clamp(vLight.x,0.0,1.0);
  if(uDyn.w>0.0)blk=max(blk,clamp((uDyn.w-length(vPos-uDyn.xyz))/15.0,0.0,1.0)*0.97);
  float skyVis=smoothstep(0.5,0.93,sky);
  float sh=1.0;
  if(uShadowOn>0.5&&diff>0.001) sh=shadowAt(vPos,cross2?vec3(0.0):Ng*(leafB?1.6:1.0),ndlG);
  float bl=pow(blk,4.0)*(0.93+0.07*sin(uTime*8.0+vPos.x*1.7+vPos.z*1.3));
  vec3 direct=uLightCol*diff*sh*skyVis;
  vec3 amb=uAmb*(sky*sky*sky)*(0.62+0.38*(N.y*0.5+0.5));
  vec3 Lt=direct*mix(1.0,ao,0.3)+amb*(0.3+0.7*ao*ao)+uBlkCol*bl*(0.45+0.55*ao);
  Lt=max(Lt,vec3(0.006+uMinL));
  vec3 col=alb*Lt;
  if((f&16)!=0) col=alb*3.2;
  if(lava) col=alb*5.0;
  if((f&32)!=0){float lu=dot(c.rgb,LW); if(lu>0.6) col=max(col,alb*4.0);}
  if(vLight.x>2.45){float hk=clamp((vLight.x-2.45)*1.5,0.0,0.85);col=mix(col,col*vec3(1.0,0.26,0.2)+vec3(0.5,0.02,0.0)*max(0.3,min(1.0,dot(Lt,vec3(0.4)))),hk);}   // hit: red
  else col=mix(col,vec3(1.0),clamp(vLight.x-1.5,0.0,0.5)*1.6);
  if(abs(c.a-0.9804)<0.0035&&abs(textureLod(uTex,(tileXY+l)/64.0,0.0).a-0.9804)<0.0035&&!fol)col=max(col,alb*3.6);
  float alpha=uAlphaMode<0.5?1.0:c.a;
  if(water&&uWaterOn>0.5){
    vec3 Ngw=Ng;if(Ngw.y<0.0&&uCam.y>vPos.y-0.05)Ngw=-Ngw;   // folded triangles on steep crests face away from the camera: treat them as the surface
    vec3 Nw=Ngw;bool top=Ngw.y>0.5;
    float det=1.0/(1.0+d*0.06);
    float of=vOcean.z,oJ=1.0,oH=0.0;
    if(top){vec2 p=vPos.xz;float e=0.05;
      float gx=wD(p+vec2(e,0.0),uTime,det)-wD(p-vec2(e,0.0),uTime,det), gz=wD(p+vec2(0.0,e),uTime,det)-wD(p-vec2(0.0,e),uTime,det);
      Nw=normalize(vec3(-gx/(2.0*e),1.0,-gz/(2.0*e)));
      if(of>0.001){vec3 T=vec3(1.0,0.0,0.0),Bn=vec3(0.0,0.0,1.0);float jxx=1.0,jzz=1.0,jxz=0.0;vec2 x0=vOcean.xy;
        for(int i=0;i<8;i++){vec4 w=uOW[i];float L=6.2831853/w.z,s=w.w*of*(1.0-smoothstep(L*6.0,L*16.0,d));float ph=w.z*dot(w.xy,x0)-sqrt(9.81*w.z)*uTime,c=cos(ph),sn=sin(ph);
          T+=vec3(-w.x*w.x*s*sn,w.x*s*c,-w.x*w.y*s*sn);Bn+=vec3(-w.x*w.y*s*sn,w.y*s*c,-w.y*w.y*s*sn);jxx-=w.x*w.x*s*sn;jzz-=w.y*w.y*s*sn;jxz-=w.x*w.y*s*sn;if(i<5)oH+=s/w.z*sn;}
        vec3 Ng2=normalize(cross(Bn,T));Nw=normalize(Ng2+vec3(Nw.x,0.0,Nw.z)*(0.6+0.4*of));oJ=jxx*jzz-jxz*jxz;}}
    vec3 R=reflect(V,Nw);R.y=abs(R.y);
    float cosi=clamp(dot(-V,Nw),0.0,1.0);
    float F=0.02+0.98*pow(1.0-cosi,5.0);
    float wsh=uShadowOn>0.5?shadowAt(vPos,Ngw,1.0):1.0;
    vec3 refl=skyCol(R)*(0.12+0.88*skyVis);
    float spec=pow(max(dot(R,uSunDir),0.0),900.0)*uSunVis*wsh*skyVis*18.0+pow(max(dot(R,uSunDir),0.0),60.0)*uSunVis*wsh*skyVis*0.14;
    // light scattered inside the water: the colour of deep sea
    vec3 lit=uAmb*(0.35+0.65*sky*sky)*1.4+uLightCol*max(uLightDir.y,0.0)*wsh*skyVis*0.5+uBlkCol*bl*0.6;
    vec3 scat=vec3(0.010,0.055,0.085)*lit;
    vec3 texTint=mix(vec3(1.0),alb*4.0,0.12);
    if(top&&uRefr>0.5){
      vec2 suv=gl_FragCoord.xy/uScreen;float zW=linZ(gl_FragCoord.z);
      vec2 ruv=suv+Nw.xz*0.09*clamp(2.5/(d+2.0),0.05,1.0);
      float zS=linZ(texture(uDepth,ruv).r);
      if(zS<zW-0.02){ruv=suv;zS=linZ(texture(uDepth,suv).r);}
      float thick=max(zS-zW,0.0)*mix(0.6,1.0,cosi);
      vec3 under=texture(uScene,ruv).rgb/uOutScale;
      vec3 absorb=exp(-thick*vec3(1.35,0.36,0.22));
      // dancing light on the sea floor
      vec2 pf=vPos.xz+V.xz*thick*0.8;float t2=uTime*0.9;
      float cs=pow(0.5+0.5*sin(pf.x*2.7+t2*1.7+sin(pf.y*2.1+t2)),10.0)+pow(0.5+0.5*sin(pf.y*3.1-t2*1.3+sin(pf.x*2.5-t2*0.8)),10.0);
      under*=1.0+cs*0.4*smoothstep(0.25,1.2,thick)*absorb.g*skyVis*wsh*uSunVis*det;
      vec3 trans=under*absorb*texTint*mix(vec3(1.0),vec3(0.74,0.93,0.98),smoothstep(0.0,0.7,thick))+scat*(1.0-absorb);
      // foam where the water is shallow and on the crests of the swell
      float crest=smoothstep(0.55,0.95,wH(vPos.xz,uTime)*1.1+wR(vPos.xz*0.7,uTime)*0.08);
      float fn=fract(sin(dot(floor(vPos.xz*8.0+vec2(uTime*0.6,uTime*0.3)),vec2(12.9898,78.233)))*43758.5453);
      float foam=(1.0-smoothstep(0.0,0.14,thick))*(0.25+0.35*fn)*(1.0-of)+crest*0.12*fn*det*(1.0-of);
      if(of>0.001){float amp=0.0;for(int i=0;i<5;i++)amp+=uOW[i].w*of/uOW[i].z;float crestK=clamp(oH/max(amp,0.05)*0.5+0.5,0.0,1.3);
        vec3 sdir=normalize(uLightDir+Nw*0.6);float sss=pow(clamp(dot(V,sdir),0.0,1.0),3.0)*smoothstep(0.45,1.15,crestK);
        trans+=vec3(0.02,0.42,0.35)*(uLightCol*sss*1.6*wsh*skyVis+uAmb*0.5*smoothstep(0.15,1.2,crestK))*of;
        float wc=smoothstep(0.66,0.16,oJ)*(0.45+0.55*fn)+smoothstep(0.95,1.25,crestK)*fn*0.3;foam=max(foam,wc*of);}
      col=mix(trans,refl,F)+uLightCol*spec;
      col=mix(col,(uAmb*1.6+uLightCol*0.55*skyVis*wsh)*0.9,clamp(foam,0.0,1.0)*0.75);
      alpha=1.0;
    }else{
      vec3 base=vec3(0.03,0.16,0.24)*lit+alb*lit*0.12;
      col=mix(base*texTint,refl,F)+uLightCol*spec;
      alpha=top?mix(0.7,0.96,F):0.78;
    }
  }
  float ff=clamp((d-uFog.x)/max(uFog.y-uFog.x,0.001),0.0,1.0); ff=ff*ff*(3.0-2.0*ff);
  float haze=(1.0-exp(-d*uFog.z))*0.55;
  vec3 fc=uFogCol+uLightCol*0.1*pow(max(dot(V,uSunDir),0.0),6.0)*uSunVis;
  col=mix(col,fc,max(ff,haze));
  outColor=vec4(col*uOutScale,alpha);
}`;
const RSKY_FS=`#version 300 es
precision highp float;
uniform mat4 uInvVP; uniform vec3 uSunDir,uZenith,uHorizon,uCam,uLightCol,uMoonCol; uniform float uDay,uTime,uSunset,uCloudY,uUnder,uOutScale,uSunUp,uDim,uRain,uMoonSize;
in vec2 vNdc; out vec4 outColor;
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){float a=0.5,s=0.0;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec2(17.1,9.2);a*=0.5;}return s;}
void main(){
  vec4 p=uInvVP*vec4(vNdc,1.0,1.0); vec3 dir=normalize(p.xyz/p.w);
  float y=dir.y;
  vec3 col=mix(uHorizon,uZenith,pow(clamp(y,0.0,1.0),0.38));
  if(y<0.0) col=uHorizon*mix(1.0,0.55,clamp(-y*2.5,0.0,1.0));
  float sd=dot(dir,uSunDir);
  // forward scattering around the sun, warmer at sunset
  vec3 glowC=mix(vec3(1.0,0.9,0.75),vec3(1.0,0.5,0.2),uSunset);
  col+=glowC*(pow(max(sd,0.0),8.0)*(0.12+0.4*uSunset)+pow(max(sd,0.0),90.0)*0.7)*uSunUp*(0.5+0.5*uDay);
  col+=vec3(1.0,0.42,0.15)*pow(max(sd*0.5+0.5,0.0),4.0)*uSunset*0.75*(1.0-clamp(y*1.6,0.0,1.0));
  // stars and moon
  vec3 q=floor(dir*260.0); float st=h21(q.xy+q.z*7.13);
  if(st>0.9965&&y>0.0) col+=vec3(0.9,0.93,1.0)*(1.0-uDay)*smoothstep(0.9965,1.0,st)*2.5*clamp(y*4.0,0.0,1.0);
  float md=dot(dir,-uSunDir);
  float ms=uMoonSize*uMoonSize;col+=uMoonCol*smoothstep(1.0-0.00065*ms,1.0-0.00045*ms,md)*(1.0-uDay*0.8)*3.0+uMoonCol*0.5*pow(max(md,0.0),300.0/ms)*(1.0-uDay)*0.6*ms;
  // soft clouds
  if(y>0.004){
    float t=(uCloudY-uCam.y)/y;
    if(t>0.0){
      vec2 cp=(uCam.xz+dir.xz*t)*0.0045+vec2(uTime*0.004,uTime*0.0012);
      float n=fbm(cp);float cov=smoothstep(0.5,0.78,n)*(1.0-smoothstep(500.0,1400.0,t));
      float thick=smoothstep(0.55,0.95,n);
      vec3 lit=uLightCol*0.55+uZenith*0.6+vec3(0.06);
      vec3 cc=mix(lit,lit*0.55+uHorizon*0.15,thick);
      cc+=glowC*pow(max(sd,0.0),5.0)*uSunUp*0.8*(1.0-thick);
      col=mix(col,cc,cov*0.92);
    }
  }
  // the sun itself (very bright: bloom turns it into glare)
  col+=vec3(1.0,0.93,0.82)*smoothstep(0.99925,0.99955,sd)*30.0*uSunUp*(1.0-uRain);
  col=mix(col,vec3(0.2,0.21,0.24)*max(uDay,0.05),uRain*0.8);
  if(uDim>1.5){ vec3 q2=floor(dir*170.0); float s2=h21(q2.xy+q2.z*3.71);
    col=mix(vec3(0.004,0.002,0.01),vec3(0.03,0.018,0.05),clamp(y*0.5+0.5,0.0,1.0))+vec3(0.6,0.45,0.9)*step(0.9935,s2)*0.6; }
  else if(uDim>0.5){ col=uHorizon*(0.82+0.18*vn(dir.xz*6.0+vec2(uTime*0.03,0.0))); }
  if(uUnder>0.5) col=vec3(0.012,0.06,0.16);
  outColor=vec4(col*uOutScale,1.0);
}`;
const RSH_VS=`#version 300 es
precision highp float;
layout(location=0) in vec3 aPos; layout(location=1) in float aTile; layout(location=2) in vec2 aUV; layout(location=3) in vec3 aLight;
uniform mat4 uVP;${R_WAVE}
out vec2 vUV; flat out float vTile;
void main(){int f=tileFlags(aTile);vUV=aUV;vTile=aTile;gl_Position=uVP*vec4(waveP(aPos,f,aUV,aLight.x),1.0);}`;
const RSH_FS=`#version 300 es
precision highp float; uniform sampler2D uTex; in vec2 vUV; flat in float vTile; out vec4 o;
void main(){vec2 t=vec2(mod(vTile,64.0),floor(vTile/64.0));if(texture(uTex,(t+clamp(vUV,0.001,0.999))/64.0).a<0.5)discard;o=vec4(1.0);}`;
const FS_VS=`#version 300 es
const vec2 P[3]=vec2[3](vec2(-1.0,-1.0),vec2(3.0,-1.0),vec2(-1.0,3.0));
out vec2 vUV; void main(){vec2 p=P[gl_VertexID];vUV=p*0.5+0.5;gl_Position=vec4(p,0.0,1.0);}`;
const BRIGHT_FS=`#version 300 es
precision highp float; uniform sampler2D uSrc; uniform vec2 uTexel; uniform float uIn; in vec2 vUV; out vec4 o;
void main(){vec3 c=vec3(0.0);
  c+=texture(uSrc,vUV+uTexel*vec2(-1.0,-1.0)).rgb;c+=texture(uSrc,vUV+uTexel*vec2(1.0,-1.0)).rgb;
  c+=texture(uSrc,vUV+uTexel*vec2(-1.0,1.0)).rgb;c+=texture(uSrc,vUV+uTexel*vec2(1.0,1.0)).rgb;
  c*=0.25*uIn;float lu=dot(c,vec3(0.3,0.59,0.11));
  o=vec4(c*smoothstep(1.1,3.0,lu),1.0);}`;
const BLUR_FS=`#version 300 es
precision highp float; uniform sampler2D uSrc; uniform vec2 uDir; in vec2 vUV; out vec4 o;
void main(){vec3 c=texture(uSrc,vUV).rgb*0.2270;
  c+=(texture(uSrc,vUV+uDir*1.3846).rgb+texture(uSrc,vUV-uDir*1.3846).rgb)*0.3162;
  c+=(texture(uSrc,vUV+uDir*3.2308).rgb+texture(uSrc,vUV-uDir*3.2308).rgb)*0.0703;
  o=vec4(c,1.0);}`;
const RAYS_FS=`#version 300 es
precision highp float; uniform sampler2D uDepth; uniform vec2 uSun; in vec2 vUV; out vec4 o;
void main(){vec2 dl=(uSun-vUV)/28.0;vec2 p=vUV;float acc=0.0,w=1.0;
  for(int i=0;i<28;i++){p+=dl;vec2 q=clamp(p,0.0,1.0);float s=step(0.99999,texture(uDepth,q).r)*step(abs(p.x-0.5),0.5)*step(abs(p.y-0.5),0.5);acc+=s*w;w*=0.95;}
  float fall=exp(-length((vUV-uSun)*vec2(1.6,1.0))*2.2);
  o=vec4(vec3(acc/14.0*fall),1.0);}`;
const FINAL_FS=`#version 300 es
precision highp float;
uniform sampler2D uScene,uBloom1,uBloom2,uRays,uDepth; uniform float uIn,uExposure,uBloomAmt,uRaysAmt,uUnder,uT; uniform vec3 uRaysCol; uniform vec2 uRes;
// shader pack grading: A = saturation, contrast, vignette, grain; B = posterize levels, outline strength, black lift, letterbox
uniform vec4 uGradeA,uGradeB; uniform vec3 uTintLo,uTintHi; uniform vec2 uTexel;
in vec2 vUV; out vec4 o;
vec3 aces(vec3 x){return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0);}
float lz(float z){const float n=0.05,f=1200.0;return 2.0*n*f/(f+n-(z*2.0-1.0)*(f-n));}
void main(){
  vec3 c=texture(uScene,vUV).rgb*uIn*uExposure;
  c+=(texture(uBloom1,vUV).rgb*0.55+texture(uBloom2,vUV).rgb*0.45)*uBloomAmt;
  c+=uRaysCol*texture(uRays,vUV).r*uRaysAmt;
  c=aces(c);
  c=pow(c,vec3(1.0/2.2));
  float lu=dot(c,vec3(0.3,0.59,0.11));
  c*=mix(uTintLo,uTintHi,smoothstep(0.15,0.85,lu));            // split toning
  c=(c-0.5)*uGradeA.y+0.5;                                     // contrast
  lu=dot(c,vec3(0.3,0.59,0.11));c=mix(vec3(lu),c,uGradeA.x);   // saturation
  c=c*(1.0-uGradeB.z)+uGradeB.z;                               // lifted blacks (film look)
  if(uGradeB.x>0.5){float l0=max(dot(c,vec3(0.3,0.59,0.11)),1e-3);c*=(floor(l0*uGradeB.x+0.5)/uGradeB.x)/l0;}   // posterize the brightness only (toon), colours keep their hue
  if(uGradeB.y>0.0){                                           // ink outlines where the depth jumps (toon)
    float d0=lz(texture(uDepth,vUV).r),e=0.0;
    for(int i=0;i<4;i++){vec2 off=i==0?vec2(1,0):i==1?vec2(-1,0):i==2?vec2(0,1):vec2(0,-1);
      float d1=lz(texture(uDepth,vUV+off*uTexel*1.5).r);e=max(e,abs(d1-d0)/max(d0,0.5));}
    c*=1.0-smoothstep(0.06,0.18,e)*uGradeB.y*(1.0-smoothstep(150.0,400.0,d0));}
  vec2 v=vUV-0.5;c*=1.0-dot(v,v)*(uUnder>0.5?1.1:uGradeA.z);
  float nz=fract(sin(dot(gl_FragCoord.xy+fract(uT)*vec2(91.7,37.3),vec2(12.9898,78.233)))*43758.5453)-0.5;
  c+=nz*max(1.0/255.0,uGradeA.w);
  if(uGradeB.w>0.0&&(vUV.y<uGradeB.w||vUV.y>1.0-uGradeB.w))c=vec3(0.0);   // cinema bars
  o=vec4(clamp(c,0.0,1.0),1.0);
}`;
// shader packs (an original set of looks): bloom/exposure multipliers + grading for the final pass
const SHADER_PACKS=[
  {name:'標準',desc:'リアルModそのままの見た目',sat:1.04,con:1,vig:0.42,grain:0,post:0,edge:0,lift:0,bar:0,lo:[1,1,1],hi:[1,1,1],bloom:1,exp:0},
  {name:'幻想的',desc:'やわらかく光があふれる、絵本のような色',sat:1.25,con:0.95,vig:0.5,grain:0,post:0,edge:0,lift:0.02,bar:0,lo:[0.92,0.96,1.12],hi:[1.08,1.0,0.93],bloom:1.9,exp:0.12},
  {name:'シネマ',desc:'映画のような青緑とオレンジの色調と黒帯',sat:0.92,con:1.14,vig:0.7,grain:0.02,post:0,edge:0,lift:0,bar:0.09,lo:[0.88,1.02,1.1],hi:[1.12,1.0,0.86],bloom:1.1,exp:0},
  {name:'レトロ',desc:'色あせた古いフィルム写真風',sat:0.72,con:0.9,vig:0.85,grain:0.05,post:0,edge:0,lift:0.07,bar:0,lo:[1.04,0.98,0.9],hi:[1.1,1.02,0.84],bloom:1,exp:0.05},
  {name:'鮮やか',desc:'色がくっきり濃い、元気な見た目',sat:1.45,con:1.12,vig:0.3,grain:0,post:0,edge:0,lift:0,bar:0,lo:[1,1,1],hi:[1,1,1],bloom:1.2,exp:0},
  {name:'トゥーン',desc:'アニメのような色の段階と輪郭線',sat:1.3,con:1.05,vig:0.2,grain:0,post:6,edge:1,lift:0,bar:0,lo:[1,1,1],hi:[1,1,1],bloom:0.6,exp:0.05},
  {name:'モノクロ',desc:'白黒映画のような重厚な見た目',sat:0,con:1.3,vig:0.9,grain:0.04,post:0,edge:0,lift:0,bar:0,lo:[1,1,1],hi:[1,1,1],bloom:0.9,exp:0},
];
function curPack(){const on=typeof xmodOn==='function'?xmodOn('shaderpack'):true;return SHADER_PACKS[on?clamp(settings.mod.pack|0,0,SHADER_PACKS.length-1):0];}
const FXAA_FS=`#version 300 es
precision highp float; uniform sampler2D uSrc; uniform vec2 uRcp; in vec2 vUV; out vec4 o;
void main(){vec2 uv=vUV;const vec3 W=vec3(0.299,0.587,0.114);
  vec3 nw=texture(uSrc,uv+vec2(-1.0,-1.0)*uRcp).rgb,ne=texture(uSrc,uv+vec2(1.0,-1.0)*uRcp).rgb,sw=texture(uSrc,uv+vec2(-1.0,1.0)*uRcp).rgb,se=texture(uSrc,uv+vec2(1.0,1.0)*uRcp).rgb,m=texture(uSrc,uv).rgb;
  float lnw=dot(nw,W),lne=dot(ne,W),lsw=dot(sw,W),lse=dot(se,W),lm=dot(m,W);
  float mn=min(lm,min(min(lnw,lne),min(lsw,lse))),mx=max(lm,max(max(lnw,lne),max(lsw,lse)));
  vec2 dir=vec2(-((lnw+lne)-(lsw+lse)),(lnw+lsw)-(lne+lse));
  float red=max((lnw+lne+lsw+lse)*0.03125,1.0/128.0),rmin=1.0/(min(abs(dir.x),abs(dir.y))+red);
  dir=clamp(dir*rmin,vec2(-8.0),vec2(8.0))*uRcp;
  vec3 a=0.5*(texture(uSrc,uv+dir*(1.0/3.0-0.5)).rgb+texture(uSrc,uv+dir*(2.0/3.0-0.5)).rgb);
  vec3 b=a*0.5+0.25*(texture(uSrc,uv-dir*0.5).rgb+texture(uSrc,uv+dir*0.5).rgb);
  float lb=dot(b,W);o=vec4((lb<mn||lb>mx)?a:b,1.0);}`;

// ---------------------------------------------------------------- setup
function buildTileFlags(){
  const F=new Uint8Array(4096);const set=(t,b)=>{if(t>=0&&t<4096)F[t]|=b;};
  for(let id=1;id<BLK_MAX;id++){const b=BLOCKS[id];if(!b)continue;
    for(let k=0;k<6;k++){const t=FT[id*6+k];
      if(LEAFY[id])set(t,1);
      if(b.glow&&id!==B.LAVA)set(t,16);}
    if(CROSS[id]&&!LIGHT[id])set(FT[id*6],2);
  }
  for(const f of(MODHOOK.tileFlags||[]))for(const[t,b]of f())if(t!==undefined)set(t,b);
  set(T.WATER,4);set(T.LAVA,8);set(T.TORCH,32);if(T.FURNACE_FRONT_ON!==undefined)set(T.FURNACE_FRONT_ON,32);
  const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,64,64,0,gl.RED,gl.UNSIGNED_BYTE,F);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
  return tex;
}
function realInit(){
  if(REAL.ready||REAL.failed)return REAL.ready;
  try{
    REAL.hdr=!!gl.getExtension('EXT_color_buffer_float');REAL.outScale=REAL.hdr?1:0.5;
    REAL.progs={t:compile(RT_VS,RT_FS),sky:compile(SKY_VS,RSKY_FS),sh:compile(RSH_VS,RSH_FS),bright:compile(FS_VS,BRIGHT_FS),blur:compile(FS_VS,BLUR_FS),
      rays:compile(FS_VS,RAYS_FS),fin:compile(FS_VS,FINAL_FS),fxaa:compile(FS_VS,FXAA_FS)};
    REAL.flagsTex=buildTileFlags();REAL.vao=gl.createVertexArray();
    REAL.ready=true;
  }catch(e){console.warn('リアルMod: シェーダーを初期化できません',e);REAL.failed=true;}
  return REAL.ready;
}
function rtFree(t){if(!t)return;gl.deleteFramebuffer(t.fb);if(t.tex)gl.deleteTexture(t.tex);if(t.depth)gl.deleteTexture(t.depth);}
function rtMake(w,h,hdr,withDepth){
  const t={w,h,fb:gl.createFramebuffer(),tex:gl.createTexture(),depth:null};
  gl.bindTexture(gl.TEXTURE_2D,t.tex);
  if(hdr&&REAL.hdr)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);
  else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  gl.bindFramebuffer(gl.FRAMEBUFFER,t.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t.tex,0);
  if(withDepth){t.depth=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t.depth);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,w,h,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
    for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t.depth,0);}
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw new Error('framebuffer incomplete');
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);return t;
}
// keeps the frame rate up on slower phones: if frames get slow the picture is drawn a little smaller, and grows back when there is room
const DYNRES={k:1,t:0,n:0,cool:0};
function dynResTick(dt){
  DYNRES.t+=dt;DYNRES.n++;DYNRES.cool-=dt;if(DYNRES.t<2)return;
  const avg=DYNRES.t/DYNRES.n;DYNRES.t=0;DYNRES.n=0;if(DYNRES.cool>0)return;
  if(avg>1/26&&DYNRES.k>0.6){DYNRES.k=Math.max(0.6,DYNRES.k-0.1);DYNRES.cool=3;}
  else if(avg<1/48&&DYNRES.k<1){DYNRES.k=Math.min(1,DYNRES.k+0.1);DYNRES.cool=4;}
}
function realTargets(Q){
  const sc=Q.scale*DYNRES.k,w=Math.max(16,Math.round(canvas.width*sc)),h=Math.max(16,Math.round(canvas.height*sc)),g=REAL.tg;
  if(!g.scene||g.scene.w!==w||g.scene.h!==h){
    for(const k in g)rtFree(g[k]);g.copy=null;
    g.scene=rtMake(w,h,true,true);g.ldr=rtMake(w,h,false,false);
    const w4=Math.max(8,w>>2),h4=Math.max(8,h>>2),w8=Math.max(4,w>>3),h8=Math.max(4,h>>3);
    g.b1=rtMake(w4,h4,true,false);g.b1b=rtMake(w4,h4,true,false);g.b2=rtMake(w8,h8,true,false);g.b2b=rtMake(w8,h8,true,false);g.rays=rtMake(w4,h4,false,false);
  }
  if(REAL.shadowSize!==Q.shadow){
    if(REAL.shadow){gl.deleteFramebuffer(REAL.shadow.fb);gl.deleteTexture(REAL.shadow.tex);}
    // big shadow maps can run out of memory on phones: step down until one fits
    let s=Math.min(Q.shadow,gl.getParameter(gl.MAX_TEXTURE_SIZE));const t={fb:gl.createFramebuffer(),tex:gl.createTexture(),size:s};
    gl.bindTexture(gl.TEXTURE_2D,t.tex);
    for(;;){while(gl.getError()!==gl.NO_ERROR){}gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,s,s,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
      if(gl.getError()===gl.NO_ERROR||s<=1024)break;s=s>4096?4096:s>>1;}
    t.size=s;
    for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,v);
    gl.bindFramebuffer(gl.FRAMEBUFFER,t.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t.tex,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw new Error('shadow framebuffer incomplete');
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);REAL.shadow=t;REAL.shadowSize=Q.shadow;
  }
}
function ortho(o,l,r,b,t,n,f){o.fill(0);o[0]=2/(r-l);o[5]=2/(t-b);o[10]=-2/(f-n);o[12]=-(r+l)/(r-l);o[13]=-(t+b)/(t-b);o[14]=-(f+n)/(f-n);o[15]=1;return o;}
const SELF=new MeshBuf(1500);let selfMesh=null;
const lightView=new Float32Array(16),lightProj=new Float32Array(16),lightVP=new Float32Array(16),lightPlanes=new Float32Array(24),handVP=new Float32Array(16);
const sq3=c=>[c[0]*c[0],c[1]*c[1],c[2]*c[2]];
const scale3=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
function toView(v){return[rt[0]*v[0]+rt[1]*v[1]+rt[2]*v[2],up[0]*v[0]+up[1]*v[1]+up[2]*v[2],-(fw[0]*v[0]+fw[1]*v[1]+fw[2]*v[2])];}

// ---------------------------------------------------------------- frame
function renderReal(){
  const M=settings.mod,Q=modQ(),P=REAL.progs;
  const now=performance.now(),dt=Math.min(0.1,REAL.lastT?(now-REAL.lastT)/1000:0.016);REAL.lastT=now;
  if(document.visibilityState!=='hidden')dynResTick(dt);
  resize();realTargets(Q);
  const g=REAL.tg,SW=g.scene.w,SH=g.scene.h,aspect=canvas.width/canvas.height;
  setupCamera();
  const fovT=((state==='play'&&player.sprint&&Math.hypot(player.vel[0],player.vel[2])>5)?settings.fov*1.12:settings.fov)*(1-0.14*bowPull())*(spyglassOn?0.2:1)*zoomFov();
  fovCur=lerp(fovCur,fovT,0.15);
  M4.perspective(proj,fovCur*Math.PI/180,aspect,0.05,1200);
  M4.view(view,eye,fw,rt,up);M4.mul(vp,proj,view);
  const sky=skyState();
  const under=state!=='title'&&player.headWater&&camMode===0,inLava=state!=='title'&&camMode===0&&world.getBlock(Math.floor(eye[0]),Math.floor(eye[1]),Math.floor(eye[2]))===B.LAVA;
  const R=state==='title'?Math.min(curRD(),5):curRD();
  // ---- light of the moment
  const sunUp=curDim?0:smooth(-0.05,0.12,sunDir[1])*(1-0.7*weather.rain),moonUp=curDim?0:smooth(-0.05,0.12,-sunDir[1])*(1-0.7*weather.rain),useSun=sunDir[1]>=0;
  const Ld=useSun?sunDir:[-sunDir[0],-sunDir[1],-sunDir[2]];
  const sunC=scale3(mixc([1.22,1.15,1.02],[1.2,0.6,0.27],sky.sunset),sunUp),moonC=scale3([0.11,0.14,0.23],moonUp);
  const lightCol=useSun?sunC:moonC;
  let amb=mixc([0.026,0.036,0.07],[0.25,0.32,0.47],sky.day);amb=mixc(amb,[0.34,0.27,0.29],sky.sunset*0.5);
  if(curDim===1)amb=[0.3,0.14,0.09];else if(curDim===2)amb=[0.13,0.1,0.19];
  if(typeof wpLight==='function'&&state!=='title')wpLight(amb,lightCol);
  const blkCol=[1.3,0.82,0.42];
  const zen=scale3(sq3(sky.zen),1.35),hor=scale3(sq3(sky.hor),1.1);
  let fogEnd=inLava?3:under?20:R*16-2,fogStart=inLava?0:under?1:fogEnd*0.62;
  let fogCol=inLava?[0.9,0.25,0.02]:under?[0.01,0.05,0.14]:hor;
  let haze=under?0.08:0.0022*(0.5+0.5*sky.day);
  if(typeof wpFog==='function'&&state!=='title'){const F=wpFog(fogStart,fogEnd,fogCol,inLava,under);fogStart=F[0];fogEnd=F[1];fogCol=F[2];haze*=F[3];}   // the world types of the 統合MOD
  // eye adaptation: brighter in caves and at night, settles over a second or two
  const eyeSky=state==='title'?1:world.skyAt(Math.floor(eye[0]),Math.floor(eye[1]),Math.floor(eye[2]));
  const expT=settings.nightAdapt?clamp(lerp(0.92,1.75,1-sky.day)*lerp(1.0,1.3,1-eyeSky),0.8,2.6):0.95;
  REAL.exposure=lerp(REAL.exposure,expT,1-Math.exp(-dt*1.6));
  buildDynamic();
  // ---- shadow map from the sun (or the moon)
  const shadowOn=M.shadow&&(useSun?sunUp:moonUp)>0.01&&!under;
  const SC=REAL.shCache||(REAL.shCache={vp:new Float32Array(16),eye:[0,0,0],ld:[0,0,0],n:0,ok:false});SC.n++;
  const reuseShadow=shadowOn&&perfOn()&&SC.ok&&(SC.n&1)&&Math.hypot(eye[0]-SC.eye[0],eye[1]-SC.eye[1],eye[2]-SC.eye[2])<1.2&&Math.abs(Ld[0]-SC.ld[0])+Math.abs(Ld[1]-SC.ld[1])+Math.abs(Ld[2]-SC.ld[2])<0.004;
  if(reuseShadow)lightVP.set(SC.vp);
  if(!shadowOn)SC.ok=false;
  if(shadowOn&&!reuseShadow){
    const S=Q.S,sz=REAL.shadow.size;
    const lf=[-Ld[0],-Ld[1],-Ld[2]];let lr=[lf[2],0,-lf[0]];let ll=Math.hypot(lr[0],lr[2]);if(ll<1e-4){lr=[1,0,0];ll=1;}lr=[lr[0]/ll,0,lr[2]/ll];
    const lu=[lr[1]*lf[2]-lr[2]*lf[1],lr[2]*lf[0]-lr[0]*lf[2],lr[0]*lf[1]-lr[1]*lf[0]];
    const cx=eye[0]+fw[0]*S*0.35,cz=eye[2]+fw[2]*S*0.35,cy=clamp(eye[1],20,110);
    M4.view(lightView,[cx+Ld[0]*160,cy+Ld[1]*160,cz+Ld[2]*160],lf,lr,lu);
    ortho(lightProj,-S,S,-S,S,10,330);M4.mul(lightVP,lightProj,lightView);
    // snap to whole shadow texels so the edges do not shimmer as you move
    const ox=lightVP[12]*sz/2,oy=lightVP[13]*sz/2;lightVP[12]+=(Math.round(ox)-ox)*2/sz;lightVP[13]+=(Math.round(oy)-oy)*2/sz;
    extractPlanes(lightVP,lightPlanes);
    gl.bindFramebuffer(gl.FRAMEBUFFER,REAL.shadow.fb);gl.viewport(0,0,sz,sz);
    gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);
    gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.6,3.0);
    gl.useProgram(P.sh.p);const us=P.sh.u;
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,atlasTex);gl.uniform1i(us.uTex,0);
    gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,REAL.flagsTex);gl.uniform1i(us.uFlags,2);
    gl.uniformMatrix4fv(us.uVP,false,lightVP);gl.uniform1f(us.uTime,gameTime);gl.uniform1f(us.uWave,M.wave?1:0);gl.uniform1f(us.uWaterOn,0);
    for(const c of world.chunks.values()){
      if(!c.meshed||!c.solid)continue;const x0=c.cx*16,z0=c.cz*16;
      if(!boxVisible(x0,0,z0,x0+16,c.maxY+1,z0+16,lightPlanes))continue;
      gl.bindVertexArray(c.solid.vao);gl.drawElements(gl.TRIANGLES,c.solid.count,gl.UNSIGNED_INT,0);
    }
    if(dynMesh){gl.bindVertexArray(dynMesh.vao);gl.drawElements(gl.TRIANGLES,dynMesh.count,gl.UNSIGNED_INT,0);}
    if(typeof drawCastleMesh==='function')drawCastleMesh(true);
    // in first person your own body is not drawn, but it still casts a shadow
    if(camMode===0&&state!=='title'&&!player.dead){const p=player;SELF.reset();
      drawHumanoid(SELF,skinIdx(),p.pos[0],p.pos[1],p.pos[2],{lead:p.jumpLead||1,yaw:p.bodyYaw,headYaw:p.yaw-p.bodyYaw,pitch:p.pitch,walk:p.walk,amp:p.walkAmp,run:p.runAmt||0,air:p.airAmt||0,fly:p.flying,swing:swingNow(),eat:eating.on?smooth(0,0.22,eating.t):0,aim:(charge.on&&kindOf(charge.id)!=='trident')||slotLoaded(inv[sel])?1:0,raise:charge.on&&kindOf(charge.id)==='trident'?1:0,sneak:p.sneak,held:heldId(),t:gameTime},1,0);
      selfMesh=uploadMesh(selfMesh,SELF,gl.DYNAMIC_DRAW);if(selfMesh){gl.bindVertexArray(selfMesh.vao);gl.drawElements(gl.TRIANGLES,selfMesh.count,gl.UNSIGNED_INT,0);}}
    gl.disable(gl.POLYGON_OFFSET_FILL);
    SC.vp.set(lightVP);SC.eye=[eye[0],eye[1],eye[2]];SC.ld=[Ld[0],Ld[1],Ld[2]];SC.ok=true;
  }
  // ---- scene into the HDR target
  extractPlanes(vp);
  gl.bindFramebuffer(gl.FRAMEBUFFER,g.scene.fb);gl.viewport(0,0,SW,SH);
  gl.depthMask(true);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  view[12]=view[13]=view[14]=0;M4.mul(tmpM,proj,view);M4.invert(skyInv,tmpM);
  gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);
  gl.useProgram(P.sky.p);let u=P.sky.u;
  gl.uniformMatrix4fv(u.uInvVP,false,skyInv);gl.uniform3fv(u.uSunDir,sunDir);gl.uniform3fv(u.uZenith,zen);gl.uniform3fv(u.uHorizon,hor);gl.uniform3fv(u.uLightCol,useSun?sunC:scale3(moonC,2));gl.uniform3fv(u.uMoonCol,typeof WPMOON!=='undefined'?WPMOON.col:[0.75,0.8,0.95]);gl.uniform1f(u.uMoonSize,typeof WPMOON!=='undefined'?WPMOON.size:1);
  gl.uniform3fv(u.uCam,eye);gl.uniform1f(u.uDay,sky.day);gl.uniform1f(u.uTime,gameTime);gl.uniform1f(u.uSunset,sky.sunset);gl.uniform1f(u.uCloudY,CLOUD_Y);
  gl.uniform1f(u.uUnder,under?1:0);gl.uniform1f(u.uOutScale,REAL.outScale);gl.uniform1f(u.uSunUp,sunUp);gl.uniform1f(u.uDim,skyDim());gl.uniform1f(u.uRain,curDim?0:weather.rain);
  gl.bindVertexArray(skyVAO);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);
  gl.useProgram(P.t.p);u=P.t.u;
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,atlasTex);gl.uniform1i(u.uTex,0);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,REAL.shadow?REAL.shadow.tex:null);gl.uniform1i(u.uShadow,1);
  gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,REAL.flagsTex);gl.uniform1i(u.uFlags,2);
  const setWorldU=()=>{
    gl.uniformMatrix4fv(u.uVP,false,vp);gl.uniform3fv(u.uCam,eye);gl.uniform3f(u.uFog,fogStart,fogEnd,haze);
    gl.uniform3fv(u.uLightDir,Ld);gl.uniform3fv(u.uSunDir,useSun?sunDir:Ld);gl.uniform1f(u.uShadowOn,shadowOn?1:0);gl.uniform1f(u.uMinL,dimMinL()*0.3);gl.uniform4fv(u.uDyn,dynLightUniform());
  };
  setWorldU();
  gl.uniform1f(u.uTime,gameTime);gl.uniform1f(u.uWave,M.wave?1:0);gl.uniform1f(u.uWaterOn,M.water?1:0);gl.uniform1f(u.uAlphaMode,0);
  oceanUpdate();gl.uniform1f(u.uRefr,0);gl.uniform4fv(u.uOW,OCEAN.u);gl.uniform1f(u.uOcean,M.water&&curDim===0?OCEAN.amp:0);
  gl.uniform3fv(u.uLightCol,lightCol);gl.uniform3fv(u.uAmb,amb);gl.uniform3fv(u.uBlkCol,blkCol);gl.uniform3fv(u.uFogCol,fogCol);
  gl.uniform1f(u.uSunVis,useSun?sunUp:moonUp*0.4);gl.uniform3fv(u.uZenith,zen);gl.uniform3fv(u.uHorizon,hor);
  gl.uniformMatrix4fv(u.uShadowVP,false,lightVP);gl.uniform1f(u.uShadowTexel,REAL.shadow?1/REAL.shadow.size:0.001);gl.uniform1i(u.uTaps,Q.taps);
  gl.uniform1f(u.uBump,M.bump&&Q.scale>0.7?1:0);gl.uniform1f(u.uOutScale,REAL.outScale);
  const maxD=(R+1)*16,waters=drawWorldChunks(R,maxD);
  if(dynMesh){gl.disable(gl.CULL_FACE);gl.bindVertexArray(dynMesh.vao);gl.drawElements(gl.TRIANGLES,dynMesh.count,gl.UNSIGNED_INT,0);gl.enable(gl.CULL_FACE);}
  if(target&&!target.ent&&state==='play'&&!player.dead){
    const e=0.003,ins=CROSS[target.id]?0.2:0,x0=target.x+ins-e,y0=target.y-e,z0=target.z+ins-e,x1=target.x+1-ins+e,y1=target.y+1-ins+e,z1=target.z+1-ins+e;
    const Pt=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],E=[0,1,1,2,2,3,3,0,4,5,5,6,6,7,7,4,0,4,1,5,2,6,3,7];
    for(let i=0;i<24;i++)lineData.set(Pt[E[i]],i*3);
    gl.useProgram(progL.p);gl.uniformMatrix4fv(progL.u.uVP,false,vp);gl.uniform4f(progL.u.uColor,0.01,0.01,0.01,1);
    gl.bindVertexArray(lineVAO);gl.bindBuffer(gl.ARRAY_BUFFER,lineVBO);gl.bufferData(gl.ARRAY_BUFFER,lineData,gl.DYNAMIC_DRAW);gl.drawArrays(gl.LINES,0,24);
    gl.useProgram(P.t.p);
  }
  if(waters.length){
    waters.sort((a,b)=>b[0]-a[0]);
    let refr=false;
    if(M.water&&!under&&!REAL.noRefr){try{
      if(!g.copy||g.copy.w!==SW||g.copy.h!==SH){rtFree(g.copy);g.copy=rtMake(SW,SH,true,true);}
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,g.scene.fb);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,g.copy.fb);
      gl.blitFramebuffer(0,0,SW,SH,0,0,SW,SH,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);
      gl.bindFramebuffer(gl.FRAMEBUFFER,g.scene.fb);
      if(!REAL.refrChecked){REAL.refrChecked=true;if(gl.getError()!==gl.NO_ERROR){REAL.noRefr=true;throw new Error('blit');}}
      gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,g.copy.tex);gl.uniform1i(u.uScene,3);
      gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,g.copy.depth);gl.uniform1i(u.uDepth,4);gl.activeTexture(gl.TEXTURE0);
      gl.uniform2f(u.uScreen,SW,SH);refr=true;
    }catch(e){REAL.noRefr=true;gl.bindFramebuffer(gl.FRAMEBUFFER,g.scene.fb);}}
    gl.uniform1f(u.uRefr,refr?1:0);
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.disable(gl.CULL_FACE);
    gl.uniform1f(u.uAlphaMode,1);
    drawWaterList(waters);
    gl.depthMask(true);gl.disable(gl.BLEND);gl.enable(gl.CULL_FACE);gl.uniform1f(u.uAlphaMode,0);
  }
  if((state==='play'||state==='paused'||state==='inventory'||state==='chat')&&camMode===0&&!player.dead){
    buildHand();
    if(handMesh){
      // the hand keeps the scene depth intact (needed for light shafts): squeeze it into the front of the depth range instead of clearing
      gl.depthRange(0,0.0008);
      M4.perspective(handVP,70*Math.PI/180,aspect,0.01,10);
      gl.uniformMatrix4fv(u.uVP,false,handVP);gl.uniform3f(u.uCam,0,0,0);gl.uniform3f(u.uFog,1000,2000,0);
      {const dl=dynLightUniform();gl.uniform4f(u.uDyn,0,0.3,0,dl[3]);}
      gl.uniform3fv(u.uLightDir,toView(Ld));gl.uniform3fv(u.uSunDir,toView(useSun?sunDir:Ld));gl.uniform1f(u.uShadowOn,0);gl.uniform1f(u.uMinL,Math.max(0.06,dimMinL()*0.3));
      gl.disable(gl.CULL_FACE);gl.bindVertexArray(handMesh.vao);gl.drawElements(gl.TRIANGLES,handMesh.count,gl.UNSIGNED_INT,0);gl.enable(gl.CULL_FACE);
      gl.depthRange(0,1);
    }
  }
  // ---- post
  gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.bindVertexArray(REAL.vao);
  const pass=(prog,dst,setup)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,dst?dst.fb:null);gl.viewport(0,0,dst?dst.w:canvas.width,dst?dst.h:canvas.height);gl.useProgram(prog.p);setup(prog.u);gl.drawArrays(gl.TRIANGLES,0,3);};
  const tex=(unit,t,loc)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(loc,unit);};
  const inS=1/REAL.outScale,bloomOn=M.bloom;
  if(bloomOn){
    pass(P.bright,g.b1,u=>{tex(0,g.scene.tex,u.uSrc);gl.uniform2f(u.uTexel,1/SW,1/SH);gl.uniform1f(u.uIn,inS*REAL.exposure);});
    pass(P.blur,g.b1b,u=>{tex(0,g.b1.tex,u.uSrc);gl.uniform2f(u.uDir,1/g.b1.w,0);});
    pass(P.blur,g.b1,u=>{tex(0,g.b1b.tex,u.uSrc);gl.uniform2f(u.uDir,0,1/g.b1.h);});
    if(Q.bloomLv>1){
      pass(P.blur,g.b2b,u=>{tex(0,g.b1.tex,u.uSrc);gl.uniform2f(u.uDir,1.5/g.b1.w,0);});
      pass(P.blur,g.b2,u=>{tex(0,g.b2b.tex,u.uSrc);gl.uniform2f(u.uDir,0,1.5/g.b2b.h);});
      pass(P.blur,g.b2b,u=>{tex(0,g.b2.tex,u.uSrc);gl.uniform2f(u.uDir,2/g.b2.w,0);});
      pass(P.blur,g.b2,u=>{tex(0,g.b2b.tex,u.uSrc);gl.uniform2f(u.uDir,0,2/g.b2b.h);});
      if(Q.bloomLv>2){ // 最高・最大: an extra wide, smooth glow around bright lights and the sun
        pass(P.blur,g.b2b,u=>{tex(0,g.b2.tex,u.uSrc);gl.uniform2f(u.uDir,3/g.b2.w,0);});
        pass(P.blur,g.b2,u=>{tex(0,g.b2b.tex,u.uSrc);gl.uniform2f(u.uDir,0,3/g.b2b.h);});}
    }else{gl.bindFramebuffer(gl.FRAMEBUFFER,g.b2.fb);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);}
  }
  // light shafts: march from each pixel toward the sun through the sky mask
  let raysAmt=0;const sp=[0.5,0.5];
  if(M.rays&&useSun&&sunUp>0.02&&!under){
    const X=eye[0]+sunDir[0]*500,Y=eye[1]+sunDir[1]*500,Z=eye[2]+sunDir[2]*500,m=vp;
    const cx=m[0]*X+m[4]*Y+m[8]*Z+m[12],cy=m[1]*X+m[5]*Y+m[9]*Z+m[13],cw=m[3]*X+m[7]*Y+m[11]*Z+m[15];
    if(cw>0){sp[0]=cx/cw*0.5+0.5;sp[1]=cy/cw*0.5+0.5;const off=Math.max(Math.abs(sp[0]-0.5),Math.abs(sp[1]-0.5));
      raysAmt=sunUp*(1-smooth(0.55,1.1,off))*(0.35+0.65*sky.sunset+0.25)*0.55;}
  }
  if(raysAmt>0.002)pass(P.rays,g.rays,u=>{tex(0,g.scene.depth,u.uDepth);gl.uniform2f(u.uSun,sp[0],sp[1]);});
  const toLdr=Q.fxaa;
  pass(P.fin,toLdr?g.ldr:null,u=>{
    tex(0,g.scene.tex,u.uScene);tex(1,g.b1.tex,u.uBloom1);tex(2,g.b2.tex,u.uBloom2);tex(3,g.rays.tex,u.uRays);
    const SP=curPack();tex(4,g.scene.depth,u.uDepth);
    gl.uniform4f(u.uGradeA,SP.sat,SP.con,SP.vig,SP.grain);gl.uniform4f(u.uGradeB,SP.post,SP.edge,SP.lift,SP.bar);gl.uniform3fv(u.uTintLo,SP.lo);gl.uniform3fv(u.uTintHi,SP.hi);
    gl.uniform2f(u.uTexel,1/SW,1/SH);gl.uniform1f(u.uT,gameTime);
    gl.uniform1f(u.uIn,inS);gl.uniform1f(u.uExposure,REAL.exposure*Math.pow(2,SP.exp));gl.uniform1f(u.uBloomAmt,bloomOn?0.9*SP.bloom:0);gl.uniform1f(u.uRaysAmt,raysAmt);
    gl.uniform3fv(u.uRaysCol,mixc([1.0,0.92,0.75],[1.0,0.6,0.3],sky.sunset));gl.uniform1f(u.uUnder,under?1:0);
  });
  if(toLdr)pass(P.fxaa,null,u=>{tex(0,g.ldr.tex,u.uSrc);gl.uniform2f(u.uRcp,1/g.ldr.w,1/g.ldr.h);});
  // let go of the scene's depth texture: left bound, it would clash with drawing into that same depth buffer next frame
  gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,null);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE0);
  gl.bindVertexArray(null);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
  $('water-overlay').classList.toggle('hidden',!under);
  $('lava-overlay').classList.toggle('hidden',!inLava);
  $('hurt-overlay').style.opacity=player.hurtT>0?String(player.hurtT/0.35*0.55):'0';
  if(typeof updateNameplates==='function')updateNameplates();
}
