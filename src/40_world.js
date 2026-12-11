// ---------------------------------------------------------------- world
const CS=16,H=128,SEA=40,CLOUD_Y=118;
const bidx=(x,y,z)=>(y*CS+z)*CS+x;
const ckey=(cx,cz)=>(cx+50000)*100000+(cz+50000);
const keyToC=k=>[Math.floor(k/100000)-50000,(k%100000)-50000];
const CNY=H/4+1,CA=new Float32Array(25*CNY),CB=new Float32Array(25*CNY);
function tri(a,ix,iy,iz,fx,fy,fz){
  const k=(iy*5+iz)*5+ix;
  const c00=a[k]+(a[k+1]-a[k])*fx,c01=a[k+5]+(a[k+6]-a[k+5])*fx;
  const c10=a[k+25]+(a[k+26]-a[k+25])*fx,c11=a[k+30]+(a[k+31]-a[k+30])*fx;
  const c0=c00+(c01-c00)*fz,c1=c10+(c11-c10)*fz;return c0+(c1-c0)*fy;
}
const TREE_LOG=[B.LOG,B.BIRCH_LOG,B.SPRUCE_LOG],TREE_LEAF=[B.LEAVES,B.BIRCH_LEAVES,B.SPRUCE_LEAVES];
const SAPLING_TYPE={[B.SAPLING_OAK]:0,[B.SAPLING_BIRCH]:1,[B.SAPLING_SPRUCE]:2};
class Chunk{
  constructor(cx,cz){this.cx=cx;this.cz=cz;this.blocks=new Uint16Array(CS*CS*H);this.hmap=new Uint8Array(CS*CS);this.maxY=0;
    this.lights=new Set();this.solid=null;this.water=null;this.dirty=true;this.meshed=false;this.spawns=null;}
}
class World{
  constructor(seed){this._sky=new Map();
    this.seed=seed|0;this.chunks=new Map();this.edits=new Map();this.urgent=new Set();this.tiles=new Map();this.saplings=new Map();
    this.onEdit=null;
    this.nH=new Simplex(seed);this.nM=new Simplex(seed+101);this.nT=new Simplex(seed+202);this.nF=new Simplex(seed+303);
    this.nC=new Simplex(seed+404);this.nC2=new Simplex(seed+505);
    this.RH=new Int16Array(400);this.RB=new Uint8Array(400);this.RF=new Float32Array(400);
    this._h=0;this._b=0;this._f=0;
  }
  getChunk(cx,cz){return this.chunks.get(ckey(cx,cz));}
  getBlock(x,y,z){if(y<0)return B.BEDROCK;if(y>=H)return 0;const c=this.chunks.get(ckey(x>>4,z>>4));return c?c.blocks[bidx(x&15,y,z&15)]:0;}
  column(wx,wz){
    const n=this.nH;let e=0,amp=1,f=1/256,norm=0;
    for(let o=0;o<5;o++){e+=amp*n.noise2(wx*f+o*17.3,wz*f-o*9.1);norm+=amp;amp*=0.5;f*=2;}
    e/=norm;
    const m=smooth(0.05,0.6,this.nM.noise2(wx/700,wz/700));
    const rr=1-Math.abs(this.nM.noise2(wx/230+31.7,wz/230-17.3));
    let h=SEA+3+e*24+m*(rr*rr*rr)*56+m*6;
    const oc=this.nT.noise2(wx/900+400,wz/900-200);
    if(oc<-0.3)h-=Math.min(1,(-0.3-oc)*4)*16;
    h=Math.max(6,Math.min(H-20,Math.floor(h)));
    const temp=this.nT.noise2(wx/520,wz/520);
    let b=0;if(h>SEA+44)b=3;else if(temp>0.36&&h<SEA+22)b=1;else if(temp<-0.45)b=2;
    this._h=h;this._b=b;this._f=this.nF.noise2(wx/170,wz/170);
  }
  treeType(wx,wz,b){if(b===2)return 2;const t=this.nT.noise2(wx/300+77,wz/300-31);return(t>0.25||hash2(wx,wz,this.seed+14)<0.12)?1:0;}
  ore(wx,y,wz){
    const s=this.seed,r=hash3(wx>>1,y>>1,wz>>1,s+100);
    if(r<0.045&&hash3(wx,y,wz,s+101)<0.55){
      const k=hash3(wx>>1,y>>1,wz>>1,s+102);
      if(y<12&&k<0.012)return B.ANCIENT_DEBRIS;if(y<16&&k<0.1)return B.DIAMOND_ORE;if(y<20&&k<0.2)return B.REDSTONE_ORE;if(y<30&&k<0.26)return B.LAPIS_ORE;if(y<34&&k<0.32)return B.GOLD_ORE;
      if(y>SEA+16&&k<0.326)return B.EMERALD_ORE;if(y<64&&k<0.55)return B.IRON_ORE;if(y<80&&k<0.68)return B.COPPER_ORE;return B.COAL_ORE;
    }
    if(hash3(wx>>4,y>>4,wz>>4,s+104)<0.55){const v=this.nC.noise3(wx/13+300,y/9,wz/13-200);if(v>0.5){const t=hash3(wx>>5,y>>5,wz>>5,s+105);return t<0.34?B.ANDESITE:t<0.67?B.DIORITE:B.GRANITE;}}
    return B.STONE;
  }
  put(c,x,y,z,id,onlyAir){if(x<0||x>15||z<0||z>15||y<0||y>=H)return;const i=bidx(x,y,z),cur=c.blocks[i];if(onlyAir&&cur!==0&&!CROSS[cur])return;c.blocks[i]=id;}
  // generic tree shape; put(x,y,z,id,onlyAir)
  treeShape(type,x,y,z,wx,wz,put){
    const s=this.seed,log=TREE_LOG[type],leaf=TREE_LEAF[type];
    if(type===2){
      const th=6+((hash2(wx,wz,s+12)*4)|0);
      for(let i=0;i<th;i++)put(x,y+i,z,log,false);
      put(x,y+th,z,leaf,true);
      for(let i=1;i<=th-2;i++){const dy=th-i,rad=i===1?1:(i%2===0?1:2);
        for(let dz=-rad;dz<=rad;dz++)for(let dx=-rad;dx<=rad;dx++){if(!dx&&!dz)continue;if(rad===2&&Math.abs(dx)===2&&Math.abs(dz)===2)continue;put(x+dx,y+dy,z+dz,leaf,true);}}
      return;
    }
    const th=(type===1?5:4)+((hash2(wx,wz,s+12)*3)|0);
    for(let i=0;i<th;i++)put(x,y+i,z,log,false);
    for(let dy=th-3;dy<=th;dy++){
      const rad=dy>=th-1?1:2;
      for(let dz=-rad;dz<=rad;dz++)for(let dx=-rad;dx<=rad;dx++){
        if(dx===0&&dz===0&&dy<th)continue;
        if(Math.abs(dx)===rad&&Math.abs(dz)===rad){if(dy===th)continue;if(rad===2&&hash3(wx+dx,y+dy,wz+dz,s+13)<0.5)continue;}
        put(x+dx,y+dy,z+dz,leaf,true);
      }
    }
  }
  isTree(wx,wz,h,b,f){return(b===0||b===2)&&h>SEA+1&&h<=SEA+34&&hash2(wx,wz,this.seed+11)<0.004+Math.max(0,f)*0.05;}
  generate(c){
    const s=this.seed,bx=c.cx*CS,bz=c.cz*CS,BL=c.blocks,RH=this.RH,RB=this.RB,RF=this.RF;
    for(let z=-2;z<18;z++)for(let x=-2;x<18;x++){const i=(z+2)*20+(x+2);this.column(bx+x,bz+z);RH[i]=this._h;RB[i]=this._b;RF[i]=this._f;}
    let maxH=SEA;for(let i=0;i<400;i++)if(RH[i]>maxH)maxH=RH[i];
    const nyMax=Math.min(CNY,(maxH>>2)+2);
    for(let iy=0;iy<nyMax;iy++)for(let iz=0;iz<5;iz++)for(let ix=0;ix<5;ix++){
      const wx=bx+ix*4,wy=iy*4,wz=bz+iz*4,k=(iy*5+iz)*5+ix;
      CA[k]=this.nC.noise3(wx/40,wy/24,wz/40);CB[k]=this.nC2.noise3(wx/40,wy/24,wz/40);
    }
    const spawns=[];
    for(let z=0;z<16;z++)for(let x=0;x<16;x++){
      const ri=(z+2)*20+(x+2),h=RH[ri],bio=RB[ri],wx=bx+x,wz=bz+z;
      let top,fill,deep=B.STONE;
      if(h<SEA-1){const r=hash2(wx,wz,s+3);top=hash2(wx>>2,wz>>2,s+9)<0.12?B.CLAY:r<0.6?B.SAND:r<0.85?B.GRAVEL:B.DIRT;fill=top===B.DIRT?B.DIRT:top;}
      else if(h<=SEA+1&&bio!==2){top=B.SAND;fill=B.SAND;}
      else if(bio===1){top=B.SAND;fill=B.SAND;deep=B.SANDSTONE;}
      else if(bio===3){top=h>SEA+52?B.SNOW:B.STONE;fill=B.STONE;}
      else if(bio===2){top=B.SNOWY;fill=B.DIRT;}
      else{top=B.GRASS;fill=B.DIRT;}
      const yMax=Math.max(h,SEA),ix=x>>2,fx=(x&3)/4,iz=z>>2,fz=(z&3)/4;
      for(let y=0;y<=yMax;y++){
        let id;
        if(y===0)id=B.BEDROCK;
        else if(y<=3&&hash3(wx,y,wz,s)<0.65-y*0.2)id=B.BEDROCK;
        else if(y<h-6)id=this.ore(wx,y,wz);
        else if(y<h-3)id=deep===B.STONE?this.ore(wx,y,wz):deep;
        else if(y<h)id=fill;
        else if(y===h)id=top;
        else id=(y===SEA&&bio===2)?B.ICE:B.WATER;
        if(y>4&&y<h-4){
          const a=tri(CA,ix,y>>2,iz,fx,(y&3)/4,fz),b2=tri(CB,ix,y>>2,iz,fx,(y&3)/4,fz);
          if(a*a+b2*b2<0.012)id=y<=10?B.LAVA:0;
        }
        BL[bidx(x,y,z)]=id;
      }
      const up=bidx(x,h+1,z);
      if(top===B.GRASS){
        const r=hash2(wx,wz,s+5),f=RF[ri];
        if(r<0.10)BL[up]=B.TALLGRASS;else if(r<0.11)BL[up]=B.FLOWER_R;else if(r<0.12)BL[up]=B.FLOWER_Y;else if(r<0.126)BL[up]=B.FLOWER_B;
        else if(f>0.3&&r<0.132)BL[up]=r<0.129?B.MUSH_R:B.MUSH_B;
        if(c.cx%2===0&&c.cz%3===0&&hash2(wx,wz,s+31)<0.012&&spawns.length<4)spawns.push([wx+0.5,h+1,wz+0.5]);
      }else if(bio===1&&top===B.SAND&&h>SEA+1){
        const r=hash2(wx,wz,s+6);
        if(r<0.005&&x>0&&x<15&&z>0&&z<15){const n=1+(((r*100000)|0)%3);let ok=true;
          for(let k=1;k<=n&&ok;k++)for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]])if(SOLID[BL[bidx(x+dx,h+k,z+dz)]])ok=false;
          if(ok)for(let k=1;k<=n;k++)BL[bidx(x,h+k,z)]=B.CACTUS;}
        else if(r<0.014)BL[up]=B.DEAD_BUSH;
      }
      if((top===B.SAND||top===B.GRASS)&&h===SEA&&BL[up]===0){
        // the neighbour column is lower than sea level, so water sits right beside the block the cane grows from
        const wAt=r2=>RH[r2]<SEA&&RB[r2]!==2;
        const nearW=wAt(ri-1)||wAt(ri+1)||wAt(ri-20)||wAt(ri+20);
        if(nearW&&hash2(wx,wz,s+7)<0.18){const n=1+((hash2(wx,wz,s+8)*3)|0);for(let k=1;k<=n;k++)BL[bidx(x,h+k,z)]=B.SUGARCANE;}
      }
    }
    const put=(x,y,z,id,oa)=>this.put(c,x,y,z,id,oa);
    for(let z=-2;z<18;z++)for(let x=-2;x<18;x++){
      const ri=(z+2)*20+(x+2),h=RH[ri];
      if(this.isTree(bx+x,bz+z,h,RB[ri],RF[ri]))this.treeShape(this.treeType(bx+x,bz+z,RB[ri]),x,h+1,z,bx+x,bz+z,put);
    }
    const ed=this.edits.get(ckey(c.cx,c.cz));if(ed)for(const[i,id]of ed)BL[i]=id;
    c.spawns=spawns;
    this.finalize(c);
  }
  finalize(c){
    const BL=c.blocks;let maxY=0;c.lights.clear();
    for(let z=0;z<16;z++)for(let x=0;x<16;x++){
      let top=0;
      for(let y=H-1;y>=0;y--){const id=BL[bidx(x,y,z)];if(id){if(y>maxY)maxY=y;if(LOPQ[id]){top=y+1;break;}}}
      c.hmap[z*16+x]=top;
    }
    c.maxY=maxY;
    const lim=(maxY+1)*256;for(let i=0;i<lim;i++){const id=BL[i];if(LIGHT[id])c.lights.add(i);
      if(SAPLING_TYPE[id]!==undefined||GROW[id]){const x=c.cx*16+(i&15),z=c.cz*16+((i>>4)&15),y=i>>8,k=x+','+y+','+z;if(!this.saplings.has(k))this.saplings.set(k,GROW[id]?GROWT[id]*(0.5+Math.random()):60+Math.random()*120);}}
  }
  createChunk(cx,cz){const c=new Chunk(cx,cz);this.generate(c);this.chunks.set(ckey(cx,cz),c);return c;}
  markDirty(cx,cz,urgent){const c=this.getChunk(cx,cz);if(!c)return;c.dirty=true;if(urgent)this.urgent.add(c);}
  hasLightsNear(cx,cz){for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const c=this.getChunk(cx+dx,cz+dz);if(c&&c.lights.size)return true;}return false;}
  recordEdit(cx,cz,i,id){const k=ckey(cx,cz);let m=this.edits.get(k);if(!m){m=new Map();this.edits.set(k,m);}m.set(i,id);}
  setBlock(x,y,z,id,record=true,net=false){
    if(y<0||y>=H)return false;
    const cx=x>>4,cz=z>>4,lx=x&15,lz=z&15,i=bidx(lx,y,lz),c=this.getChunk(cx,cz);
    if(!c){if(record)this.recordEdit(cx,cz,i,id);return false;}
    const old=c.blocks[i];if(old===id)return false;
    c.blocks[i]=id;
    if(record)this.recordEdit(cx,cz,i,id);
    if(record&&!net&&this.onEdit)this.onEdit(x,y,z,id);
    if(id&&y>c.maxY)c.maxY=y;
    const hi=lz*16+lx,top=c.hmap[hi];
    if(LOPQ[id]&&y+1>top)c.hmap[hi]=y+1;
    else if(!LOPQ[id]&&y+1===top){let t=0;for(let yy=y-1;yy>=0;yy--){if(LOPQ[c.blocks[bidx(lx,yy,lz)]]){t=yy+1;break;}}c.hmap[hi]=t;}
    if(LIGHT[old])c.lights.delete(i);if(LIGHT[id])c.lights.add(i);
    const pk=x+','+y+','+z;
    if(SAPLING_TYPE[id]!==undefined)this.saplings.set(pk,60+Math.random()*120);else if(GROW[id])this.saplings.set(pk,GROWT[id]*(0.5+Math.random()));else if(SAPLING_TYPE[old]!==undefined||GROW[old])this.saplings.delete(pk);
    if(BASE[old]!==BASE[id]&&this.tiles.has(pk)&&!(BASE[old]===B.FURNACE&&BASE[id]===B.FURNACE))this.tiles.delete(pk);
    this.markDirty(cx,cz,true);
    const lightNear=LIGHT[old]||LIGHT[id]||LOPQ[old]!==LOPQ[id]||this.hasLightsNear(cx,cz);
    for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
      if(!dx&&!dz)continue;
      const bx=dx===0||(dx===-1&&lx===0)||(dx===1&&lx===15),bz=dz===0||(dz===-1&&lz===0)||(dz===1&&lz===15);
      if(bx&&bz)this.markDirty(cx+dx,cz+dz,true);else if(lightNear)this.markDirty(cx+dx,cz+dz,false);
    }
    return true;
  }
  growSapling(x,y,z){
    const id=this.getBlock(x,y,z),type=SAPLING_TYPE[id];if(type===undefined)return;
    const ground=this.getBlock(x,y-1,z);if(ground!==B.GRASS&&ground!==B.DIRT&&ground!==B.SNOWY){return;}
    for(let i=1;i<=6;i++){const b=this.getBlock(x,y+i,z);if(b&&!TREE_LEAF.includes(b)&&!CROSS[b])return;}
    this.setBlock(x,y,z,0);
    this.treeShape(type,x,y,z,x,z,(px,py,pz,bid,oa)=>{const cur=this.getBlock(px,py,pz);if(oa&&cur&&!CROSS[cur])return;if(!oa&&cur&&!CROSS[cur]&&!TREE_LEAF.includes(cur))return;this.setBlock(px,py,pz,bid);});
  }
  blockLightAt(x,y,z){
    let best=0;for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const c=this.getChunk((x>>4)+dx,(z>>4)+dz);if(!c||!c.lights.size)continue;
      for(const i of c.lights){const d=Math.abs(c.cx*16+(i&15)-x)+Math.abs((i>>8)-y)+Math.abs(c.cz*16+((i>>4)&15)-z),l=LIGHT[c.blocks[i]]-d;if(l>best)best=l;}}
    return best/15;
  }
  hAt(x,z){const c=this.getChunk(x>>4,z>>4);return c?c.hmap[((z&15)<<4)|(x&15)]:0;}
  // daylight for things that move (players, mobs, items): like the terrain's sky light, it comes in from the side
  // under a roof or a tree (one level less per block from the nearest open sky), and a canopy of leaves lets some through
  skyAt(x,y,z){
    const h=this.hAt(x,z);if(y>=h)return 1;
    const key=((x&4095)*4096+(z&4095))*256+(y&255);const cv=this._sky.get(key);if(cv!==undefined)return cv;
    let best=0;
    for(let r=1;r<=8&&15-r>best;r++){let hit=false;
      for(let i=0;i<r&&!hit;i++){const a=r-i,b=i;
        if(y>=this.hAt(x+a,z+b)||y>=this.hAt(x-b,z+a)||y>=this.hAt(x-a,z-b)||y>=this.hAt(x+b,z-a))hit=true;}
      if(hit)best=15-r;}
    let leaves=0,roof=false;for(let yy=y+1;yy<h&&yy<y+24;yy++){const id=this.getBlock(x,yy,z);if(OPAQUE[id]){roof=true;break;}if(id)leaves++;}
    if(!roof)best=Math.max(best,13-leaves);
    const v=Math.max(0,best)/15;if(this._sky.size>4000)this._sky.clear();this._sky.set(key,v);return v;
  }
}
