const $=id=>document.getElementById(id);
// ---------------------------------------------------------------- WebGL setup
const canvas=document.getElementById('gl');
const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
if(!gl){$('fatal').classList.remove('hidden');$('title').classList.add('hidden');throw new Error('WebGL2 unavailable');}

function compile(vs,fs){
  const mk=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s;};
  const p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,vs));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
  const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const info=gl.getActiveUniform(p,i);const loc=gl.getUniformLocation(p,info.name);u[info.name]=loc;if(info.name.endsWith('[0]'))u[info.name.slice(0,-3)]=loc;}
  return {p,u};
}
const TERRAIN_VS=`#version 300 es
layout(location=0) in vec3 aPos; layout(location=1) in float aTile; layout(location=2) in vec2 aUV; layout(location=3) in vec3 aLight;
uniform mat4 uVP;
out vec2 vUV; flat out float vTile; out vec3 vLight; out vec3 vPos;
void main(){ vUV=aUV; vTile=aTile; vLight=aLight; if(aLight.x>3.5)vLight.x=aLight.x-4.0*floor(aLight.x/4.0); vPos=aPos; gl_Position=uVP*vec4(aPos,1.0); }`;
const TERRAIN_FS=`#version 300 es
precision highp float;
uniform sampler2D uTex; uniform float uTime; uniform vec3 uFogColor; uniform vec2 uFog; uniform vec3 uCam;
uniform float uDay; uniform vec3 uSkyTint; uniform float uAlphaMode; uniform float uWaterTile; uniform float uLavaTile;
uniform vec3 uSunDir; uniform float uSunAmt; uniform float uSunset; uniform float uMinL; uniform float uAdapt; uniform vec4 uDyn;
in vec2 vUV; flat in float vTile; in vec3 vLight; in vec3 vPos;
out vec4 outColor;
void main(){
  vec2 tileXY=vec2(mod(vTile,64.0),floor(vTile/64.0));
  vec2 cont=(tileXY+vUV)/64.0;
  vec2 l=clamp(vUV,0.001,0.999);
  if(abs(vTile-uWaterTile)<0.5) l=fract(vUV+vec2(uTime*0.035,uTime*0.09));
  else if(abs(vTile-uLavaTile)<0.5) l=fract(vUV+vec2(uTime*0.012,uTime*0.03));
  vec4 c=textureGrad(uTex,(tileXY+l)/64.0,dFdx(cont),dFdy(cont));
  if(uAlphaMode<0.5 && c.a<0.5) discard;
  float sky=vLight.y, blk=vLight.z;
  if(uDyn.w>0.0)blk=max(blk,clamp((uDyn.w-length(vPos-uDyn.xyz))/15.0,0.0,1.0));
  float sb=sky/(3.0-2.0*sky), bb=blk/(3.0-2.0*blk);
  vec3 N=normalize(cross(dFdx(vPos),dFdy(vPos)));
  float stat=N.y>0.6?1.0:(N.y<-0.6?0.55:(abs(N.x)>abs(N.z)?0.74:0.86));
  float sunK=max(dot(N,uSunDir),0.0);
  float dirS=min(1.0,0.6+0.4*sunK+0.12*max(N.y,0.0));
  float skyShade=mix(stat,dirS,uSunAmt);
  vec3 L=max(uSkyTint*sb*uDay*skyShade+vec3(1.0,0.6,0.32)*sb*sunK*uSunset*0.32*uSunAmt, vec3(1.0,0.84,0.62)*bb*stat);
  L=max(L,vec3(uMinL*stat));
  L=max(L,vec3(0.035));
  // eyes getting used to the dark: lifts dim light a lot, bright light hardly at all
  if(uAdapt>0.001){vec3 Lc=min(L,vec3(1.0));L+=Lc/(Lc+(1.0-Lc)*(1.0-0.6*uAdapt))-Lc;}
  vec3 col=c.rgb*(abs(vTile-uWaterTile)<0.5?1.0:min(vLight.x,1.25))*L;
  if(vLight.x>2.45){float hk=clamp((vLight.x-2.45)*1.5,0.0,0.85);col=mix(col,col*vec3(1.0,0.26,0.2)+vec3(0.46,0.02,0.0)*max(0.45,min(1.0,dot(L,vec3(0.4)))),hk);}   // hit: red
  else col=mix(col,vec3(1.0),clamp(vLight.x-1.5,0.0,0.5)*1.6);
  if(abs(c.a-0.9804)<0.0035&&abs(textureLod(uTex,(tileXY+l)/64.0,0.0).a-0.9804)<0.0035)col=c.rgb*1.08;
  float d=length(vPos-uCam);
  float f=clamp((d-uFog.x)/(uFog.y-uFog.x),0.0,1.0);
  col=mix(col,uFogColor,f);
  if(uAlphaMode>1.5){outColor=vec4(mix(vec3(0.0),uFogColor,f),c.a*vLight.x*(1.0-f));return;}
  outColor=vec4(col, uAlphaMode<0.5?1.0:c.a);
}`;
const SKY_VS=`#version 300 es
const vec2 P[3]=vec2[3](vec2(-1.0,-1.0),vec2(3.0,-1.0),vec2(-1.0,3.0));
out vec2 vNdc; void main(){ vNdc=P[gl_VertexID]; gl_Position=vec4(P[gl_VertexID],0.0,1.0); }`;
const SKY_FS=`#version 300 es
precision highp float;
uniform mat4 uInvVP; uniform vec3 uSunDir,uZenith,uHorizon,uCam; uniform float uDay,uTime,uSunset,uCloudY,uUnder,uDim,uRain;
in vec2 vNdc; out vec4 outColor;
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
void main(){
  vec4 p=uInvVP*vec4(vNdc,1.0,1.0); vec3 dir=normalize(p.xyz/p.w);
  float y=dir.y;
  vec3 col=mix(uHorizon,uZenith,pow(clamp(y,0.0,1.0),0.55));
  if(y<0.0) col=uHorizon*mix(1.0,0.82,clamp(-y*3.0,0.0,1.0));
  float sd=dot(dir,uSunDir);
  col+=vec3(1.0,0.55,0.25)*pow(max(sd,0.0),6.0)*uSunset*0.55*(1.0-clamp(y,0.0,1.0));
  col+=vec3(1.0,0.85,0.6)*pow(max(sd,0.0),48.0)*0.35*smoothstep(-0.25,0.1,uSunDir.y);
  vec3 q=floor(dir*260.0); float st=h21(q.xy+q.z*7.13);
  if(st>0.9965 && y>0.0) col+=vec3(0.95)*(1.0-uDay)*smoothstep(0.9965,1.0,st)*3.0*clamp(y*4.0,0.0,1.0);
  col=mix(col,vec3(1.0,0.96,0.82),smoothstep(0.99905,0.99935,sd));
  float md=dot(dir,-uSunDir);
  col=mix(col,vec3(0.86,0.89,0.96),smoothstep(0.99935,0.99955,md)*(1.0-uDay*0.7));
  if(abs(y)>0.001){
    float t=(uCloudY-uCam.y)/y;
    if(t>0.0){
      vec2 cp=uCam.xz+dir.xz*t+vec2(uTime*1.3,uTime*0.3);
      vec2 cell=floor(cp/12.0);
      float n=vn(cell*0.13)*0.65+vn(cell*0.33+17.0)*0.35;
      float cl=step(0.6,n)*(1.0-smoothstep(220.0,820.0,t));
      vec3 cc=mix(vec3(0.13,0.14,0.2),vec3(1.0),uDay); cc=mix(cc,vec3(1.0,0.7,0.5),uSunset*0.35);
      col=mix(col,cc,cl*0.88);
    }
  }
  col=mix(col,vec3(0.36,0.38,0.42)*max(uDay,0.07),uRain*0.78);
  if(uDim>1.5){ vec3 q2=floor(dir*170.0); float s2=h21(q2.xy+q2.z*3.71);
    col=mix(vec3(0.02,0.012,0.035),vec3(0.085,0.055,0.12),clamp(y*0.5+0.5,0.0,1.0))+vec3(0.62,0.5,0.86)*step(0.9935,s2)*0.55; }
  else if(uDim>0.5){ col=uHorizon*(0.82+0.18*vn(dir.xz*6.0+vec2(uTime*0.03,0.0))+0.1*vn(vec2(dir.y*9.0,uTime*0.05))); }
  if(uUnder>0.5) col=vec3(0.06,0.18,0.42);
  outColor=vec4(col,1.0);
}`;
const LINE_VS=`#version 300 es
layout(location=0) in vec3 aPos; uniform mat4 uVP; void main(){ gl_Position=uVP*vec4(aPos,1.0); }`;
const LINE_FS=`#version 300 es
precision mediump float; uniform vec4 uColor; out vec4 o; void main(){ o=uColor; }`;

const progT=compile(TERRAIN_VS,TERRAIN_FS),progS=compile(SKY_VS,SKY_FS),progL=compile(LINE_VS,LINE_FS);
const skyVAO=gl.createVertexArray();

const atlasTex=gl.createTexture();
function uploadAtlas(){
  gl.bindTexture(gl.TEXTURE_2D,atlasTex);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,AT,AT,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(ATLAS.buffer));
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LEVEL,4);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
}
function setupAttribs(){
  const st=36;
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,st,0);
  gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,1,gl.FLOAT,false,st,12);
  gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,2,gl.FLOAT,false,st,16);
  gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,3,gl.FLOAT,false,st,24);
}
function makeMesh(){const m={vao:gl.createVertexArray(),vbo:gl.createBuffer(),ibo:gl.createBuffer(),count:0};
  gl.bindVertexArray(m.vao);gl.bindBuffer(gl.ARRAY_BUFFER,m.vbo);setupAttribs();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ibo);gl.bindVertexArray(null);return m;}
function uploadMesh(m,buf,usage){
  if(!buf.ni){if(m){freeMesh(m);}return null;}
  if(!m)m=makeMesh();
  gl.bindVertexArray(m.vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,m.vbo);gl.bufferData(gl.ARRAY_BUFFER,buf.v.subarray(0,buf.nv*9),usage||gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,buf.i.subarray(0,buf.ni),usage||gl.STATIC_DRAW);
  gl.bindVertexArray(null);m.count=buf.ni;return m;
}
function freeMesh(m){if(!m)return;gl.deleteVertexArray(m.vao);gl.deleteBuffer(m.vbo);gl.deleteBuffer(m.ibo);}
const lineVAO=gl.createVertexArray(),lineVBO=gl.createBuffer();
gl.bindVertexArray(lineVAO);gl.bindBuffer(gl.ARRAY_BUFFER,lineVBO);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,12,0);gl.bindVertexArray(null);
let dynMesh=null,handMesh=null;const DYN=new MeshBuf(8000),HAND=new MeshBuf(256);

// ---------------------------------------------------------------- matrices
const M4={
  perspective(o,fovy,asp,n,f){const t=1/Math.tan(fovy/2),nf=1/(n-f);o.fill(0);o[0]=t/asp;o[5]=t;o[10]=(f+n)*nf;o[11]=-1;o[14]=2*f*n*nf;return o;},
  mul(o,a,b){const r=M4._t;for(let c=0;c<4;c++)for(let i=0;i<4;i++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+i]*b[c*4+k];r[c*4+i]=s;}o.set(r);return o;},
  view(o,e,fw,rt,up){o[0]=rt[0];o[1]=up[0];o[2]=-fw[0];o[3]=0;o[4]=rt[1];o[5]=up[1];o[6]=-fw[1];o[7]=0;o[8]=rt[2];o[9]=up[2];o[10]=-fw[2];o[11]=0;
    o[12]=-(rt[0]*e[0]+rt[1]*e[1]+rt[2]*e[2]);o[13]=-(up[0]*e[0]+up[1]*e[1]+up[2]*e[2]);o[14]=fw[0]*e[0]+fw[1]*e[1]+fw[2]*e[2];o[15]=1;return o;},
  invert(out,a){
    const a00=a[0],a01=a[1],a02=a[2],a03=a[3],a10=a[4],a11=a[5],a12=a[6],a13=a[7],a20=a[8],a21=a[9],a22=a[10],a23=a[11],a30=a[12],a31=a[13],a32=a[14],a33=a[15];
    const b00=a00*a11-a01*a10,b01=a00*a12-a02*a10,b02=a00*a13-a03*a10,b03=a01*a12-a02*a11,b04=a01*a13-a03*a11,b05=a02*a13-a03*a12,
      b06=a20*a31-a21*a30,b07=a20*a32-a22*a30,b08=a20*a33-a23*a30,b09=a21*a32-a22*a31,b10=a21*a33-a23*a31,b11=a22*a33-a23*a32;
    let det=b00*b11-b01*b10+b02*b09+b03*b08-b04*b07+b05*b06;if(!det)return null;det=1/det;
    out[0]=(a11*b11-a12*b10+a13*b09)*det;out[1]=(a02*b10-a01*b11-a03*b09)*det;out[2]=(a31*b05-a32*b04+a33*b03)*det;out[3]=(a22*b04-a21*b05-a23*b03)*det;
    out[4]=(a12*b08-a10*b11-a13*b07)*det;out[5]=(a00*b11-a02*b08+a03*b07)*det;out[6]=(a32*b02-a30*b05-a33*b01)*det;out[7]=(a20*b05-a22*b02+a23*b01)*det;
    out[8]=(a10*b10-a11*b08+a13*b06)*det;out[9]=(a01*b08-a00*b10-a03*b06)*det;out[10]=(a30*b04-a31*b02+a33*b00)*det;out[11]=(a21*b02-a20*b04-a23*b00)*det;
    out[12]=(a11*b07-a10*b09-a12*b06)*det;out[13]=(a00*b09-a01*b07+a02*b06)*det;out[14]=(a31*b01-a30*b03-a32*b00)*det;out[15]=(a20*b03-a21*b01+a22*b00)*det;
    return out;},
  _t:new Float32Array(16)
};
const proj=new Float32Array(16),view=new Float32Array(16),vp=new Float32Array(16),tmpM=new Float32Array(16),skyInv=new Float32Array(16),planes=new Float32Array(24);
function extractPlanes(m,out){
  const p=out||planes;const set=(i,a,b,c,d)=>{const l=Math.hypot(a,b,c);p[i]=a/l;p[i+1]=b/l;p[i+2]=c/l;p[i+3]=d/l;};
  set(0,m[3]+m[0],m[7]+m[4],m[11]+m[8],m[15]+m[12]);set(4,m[3]-m[0],m[7]-m[4],m[11]-m[8],m[15]-m[12]);
  set(8,m[3]+m[1],m[7]+m[5],m[11]+m[9],m[15]+m[13]);set(12,m[3]-m[1],m[7]-m[5],m[11]-m[9],m[15]-m[13]);
  set(16,m[3]+m[2],m[7]+m[6],m[11]+m[10],m[15]+m[14]);set(20,m[3]-m[2],m[7]-m[6],m[11]-m[10],m[15]-m[14]);
}
function boxVisible(x0,y0,z0,x1,y1,z1,pl){
  const P=pl||planes;for(let i=0;i<24;i+=4){const a=P[i],b=P[i+1],c=P[i+2],d=P[i+3];
    if(a*(a>0?x1:x0)+b*(b>0?y1:y0)+c*(c>0?z1:z0)+d<0)return false;}
  return true;
}

