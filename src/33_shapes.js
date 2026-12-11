// ================================================================ block shapes: slabs, stairs, fences, walls, panes, doors, trapdoors, ladders and friends
const SHAPE_CODE={slab:1,slabtop:2,stairs:3,fence:4,wall:5,pane:6,carpet:7,plate:8,button:9,door:10,trapdoor:11,gate:12,ladder:13,bed:14,lantern:15,rod:16,candle:17,
  cake:18,snow:19,campfire:20,pot:21,anvil:22,table:23,low:24,cauldron:25,brewing:26,frame:27,rail:28,low6:29,scaffold:30,chest:31,head:32,bell:33,hopper:34,lectern:35,grind:36,cross:37};
const S16=v=>v/16;
// horizontal facing: 0 +X, 1 -X, 2 +Z, 3 -Z
const FDIR=[[1,0],[-1,0],[0,1],[0,-1]];
function yawFacing(){const s=Math.sin(player.yaw),c=-Math.cos(player.yaw);if(Math.abs(s)>Math.abs(c))return s>0?0:1;return c>0?2:3;}
// panel on one side of the cell, thickness t
function sidePanel(f,t,y0,y1){y0=y0||0;y1=y1===undefined?1:y1;
  return f===0?[1-t,y0,0,1,y1,1]:f===1?[0,y0,0,t,y1,1]:f===2?[0,y0,1-t,1,y1,1]:[0,y0,0,1,y1,t];}
const CONNECT=new Set();   // shape codes that fences/walls/panes link to (filled in buildShapeTables)
function connects(code,nid){if(!nid)return false;const sc=SHAPE[nid];if(sc===code||(code===4&&sc===12)||(code===5&&sc===4)||(code===4&&sc===5&&false))return true;if(code===6&&sc===6)return true;
  return OPAQUE[nid]===1&&SOLID[nid]===1;}
// boxes in cell-local units; getB(dx,dy,dz) gives neighbouring ids; coll=true asks for collision boxes
function shapeBoxes(id,getB,coll){
  const b=BLOCKS[id],k=SHAPE[id],f=b.f|0;
  switch(k){
    case 1:return[[0,0,0,1,0.5,1]];
    case 2:return[[0,0.5,0,1,1,1]];
    case 3:{const top=f===0?[0.5,0.5,0,1,1,1]:f===1?[0,0.5,0,0.5,1,1]:f===2?[0,0.5,0.5,1,1,1]:[0,0.5,0,1,1,0.5];return[[0,0,0,1,0.5,1],top];}
    case 4:case 5:{const p=k===4?[S16(6),S16(10)]:[S16(4),S16(12)],out=[[p[0],0,p[0],p[1],1,p[1]]];
      const a=k===4?[S16(7),S16(9)]:[S16(5),S16(11)];
      for(let i=0;i<4;i++){const[dx,dz]=FDIR[i];if(!connects(k,getB(dx,0,dz)))continue;
        const lo=dx>0?p[1]:dx<0?0:a[0],hi=dx>0?1:dx<0?p[0]:a[1],lz=dz>0?p[1]:dz<0?0:a[0],hz=dz>0?1:dz<0?p[0]:a[1];
        if(coll)out.push([dx?lo:p[0],0,dz?lz:p[0],dx?hi:p[1],1,dz?hz:p[1]]);
        else if(k===4){out.push([lo,S16(6),lz,hi,S16(9),hz]);out.push([lo,S16(12),lz,hi,S16(15),hz]);}
        else out.push([lo,0,lz,hi,S16(13),hz]);}
      return out;}
    case 6:{const out=[[S16(7),0,S16(7),S16(9),1,S16(9)]];let any=false;
      for(let i=0;i<4;i++){const[dx,dz]=FDIR[i];if(!connects(6,getB(dx,0,dz)))continue;any=true;
        out.push([dx>0?S16(9):dx<0?0:S16(7),0,dz>0?S16(9):dz<0?0:S16(7),dx>0?1:dx<0?S16(7):S16(9),1,dz>0?1:dz<0?S16(7):S16(9)]);}
      if(!any){out.push([0,0,S16(7),1,1,S16(9)]);out.push([S16(7),0,0,S16(9),1,1]);}
      return out;}
    case 7:return[[0,0,0,1,S16(1),1]];
    case 8:return coll?[]:[[S16(1),0,S16(1),S16(15),S16(1),S16(15)]];
    case 9:return[[S16(5),0,S16(6),S16(11),S16(2),S16(10)]];
    case 10:{const t=S16(3);return[sidePanel(b.open?[3,2,0,1][f]:[1,0,3,2][f],t)];}
    case 11:return b.open?[sidePanel(f,S16(3))]:[[0,0,0,1,S16(3),1]];
    case 12:{const alongZ=f<2,posts=alongZ?[[S16(7),0,0,S16(9),1,S16(2)],[S16(7),0,S16(14),S16(9),1,1]]:[[0,0,S16(7),S16(2),1,S16(9)],[S16(14),0,S16(7),1,1,S16(9)]];
      if(b.open)return posts;if(coll)return[alongZ?[S16(7),0,0,S16(9),1,1]:[0,0,S16(7),1,1,S16(9)]];
      const bars=alongZ?[[S16(7),S16(6),S16(2),S16(9),S16(9),S16(14)],[S16(7),S16(12),S16(2),S16(9),S16(15),S16(14)]]:[[S16(2),S16(6),S16(7),S16(14),S16(9),S16(9)],[S16(2),S16(12),S16(7),S16(14),S16(15),S16(9)]];
      return posts.concat(bars);}
    case 13:return[sidePanel(f,S16(1))];
    case 14:return[[0,0,0,1,S16(9),1]];
    case 15:return[[S16(5),0,S16(5),S16(11),S16(7),S16(11)],[S16(6),S16(7),S16(6),S16(10),S16(9),S16(10)]];
    case 16:return[[S16(7),0,S16(7),S16(9),1,S16(9)]];
    case 17:return[[S16(7),0,S16(7),S16(9),S16(6),S16(9)]];
    case 18:return[[S16(1),0,S16(1),S16(15),S16(8),S16(15)]];
    case 19:return[[0,0,0,1,S16(2),1]];
    case 20:return[[0,0,0,1,S16(7),1]];
    case 21:return[[S16(5),0,S16(5),S16(11),S16(6),S16(11)]];
    case 22:return[[S16(2),0,S16(2),S16(14),S16(4),S16(14)],[S16(4),S16(4),S16(4),S16(12),S16(10),S16(12)],[0,S16(10),S16(3),1,1,S16(13)]];
    case 23:return[[0,0,0,1,S16(12),1]];
    case 24:return[[0,0,0,1,S16(9),1]];
    case 25:return coll?[[0,0,0,1,S16(4),1],[0,0,0,S16(2),1,1],[S16(14),0,0,1,1,1],[0,0,0,1,1,S16(2)],[0,0,S16(14),1,1,1]]:
      [[0,0,0,1,S16(4),1],[0,S16(4),0,S16(2),1,1],[S16(14),S16(4),0,1,1,1],[S16(2),S16(4),0,S16(14),1,S16(2)],[S16(2),S16(4),S16(14),S16(14),1,1]];
    case 26:return[[S16(1),0,S16(1),S16(15),S16(2),S16(15)],[S16(7),S16(2),S16(7),S16(9),S16(14),S16(9)]];
    case 27:return coll?[]:[sidePanel(f,S16(1),S16(2),S16(14))];
    case 28:return coll?[]:[[0,0,0,1,S16(1),1]];
    case 29:return[[0,0,0,1,S16(6),1]];
    case 30:return coll?[[0,S16(14),0,1,1,1]]:[[0,0,0,1,1,1]];
    case 31:return[[S16(1),0,S16(1),S16(15),S16(14),S16(15)]];
    case 32:return[[S16(4),0,S16(4),S16(12),S16(8),S16(12)]];
    case 33:return[[S16(5),S16(4),S16(5),S16(11),S16(13),S16(11)],[S16(4),S16(3),S16(4),S16(12),S16(5),S16(12)],[S16(2),S16(13),S16(7),S16(14),S16(15),S16(9)]];
    case 34:return[[0,S16(10),0,1,1,1],[S16(4),S16(4),S16(4),S16(12),S16(10),S16(12)],[S16(6),0,S16(6),S16(10),S16(4),S16(10)]];
    case 35:return[[0,0,0,1,S16(2),1],[S16(4),S16(2),S16(4),S16(12),S16(13),S16(12)],[0,S16(12),0,1,S16(14),1]];
    case 36:return[[S16(2),0,S16(6),S16(4),S16(8),S16(10)],[S16(12),0,S16(6),S16(14),S16(8),S16(10)],[S16(4),S16(4),S16(2),S16(12),S16(14),S16(14)]];
  }
  return[[0,0,0,1,1,1]];
}
const CLIMB=new Uint8Array(BLK_MAX),BOUNCE=new Uint8Array(BLK_MAX),STICKY=new Uint8Array(BLK_MAX),SLIP=new Uint8Array(BLK_MAX),WEB=new Uint8Array(BLK_MAX);
// world-space boxes of the block at x,y,z (null = a plain full cube)
function worldBoxes(id,x,y,z,coll){if(!SHAPE[id])return null;const bs=shapeBoxes(id,(dx,dy,dz)=>world.getBlock(x+dx,y+dy,z+dz),coll);return bs.map(b=>[b[0]+x,b[1]+y,b[2]+z,b[3]+x,b[4]+y,b[5]+z]);}
// ---------------------------------------------------------------- meshing shaped blocks
// UV per face from the cell position, so a half slab shows half the texture rather than squashing it
const FACE_UV=[(x,y,z)=>[1-z,1-y],(x,y,z)=>[z,1-y],(x,y,z)=>[x,z],(x,y,z)=>[x,1-z],(x,y,z)=>[x,1-y],(x,y,z)=>[1-x,1-y]];
function emitShape(buf,id,x,y,z,bx,bz){
  const boxes=shapeBoxes(id,(dx,dy,dz)=>PAD[pidx(x+dx,y+dy,z+dz)],false),em=LIGHT[id]>0||GLOW[id]>0;
  const own=[skyAt(x,y,z),blkAt(x,y,z)];for(const d of[[0,1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]]){const X=x+d[0],Y=y+d[1],Z=z+d[2];if(OPAQUE[PAD[pidx(X,Y,Z)]])continue;own[0]=Math.max(own[0],skyAt(X,Y,Z)-1);own[1]=Math.max(own[1],blkAt(X,Y,Z)-1);}
  for(const bb of boxes){
    for(let f=0;f<6;f++){
      const fd=FACES[f],ax=fd.n[0]?0:fd.n[1]?1:2,side=fd.n[ax]>0?bb[ax+3]:bb[ax];
      const onEdge=fd.n[ax]>0?side>=0.999:side<=0.001;
      let sk=own[0],bl=own[1];
      if(onEdge){const nid=PAD[pidx(x+fd.n[0],y+fd.n[1],z+fd.n[2])];if(OPAQUE[nid])continue;sk=Math.max(sk,skyAt(x+fd.n[0],y+fd.n[1],z+fd.n[2]));bl=Math.max(bl,blkAt(x+fd.n[0],y+fd.n[1],z+fd.n[2]));}
      if(em){sk=15;bl=15;}
      const tile=FT[id*6+f];buf.ensure(4);const base=buf.nv,rot=f===2?(BLOCKS[id].rot|0):0;
      for(let v=0;v<4;v++){const p=fd.v[v],px=p[0]?bb[3]:bb[0],py=p[1]?bb[4]:bb[1],pz=p[2]?bb[5]:bb[2];let uv=FACE_UV[f](px,py,pz);
        if(rot===1)uv=[uv[1],1-uv[0]];else if(rot===2)uv=[1-uv[0],1-uv[1]];else if(rot===3)uv=[1-uv[1],uv[0]];
        buf.vert(bx+x+px,y+py,bz+z+pz,tile,uv[0],uv[1],em?1:1,sk/15,bl/15);}
      buf.quad(base,false);
    }
  }
  // a little flame on campfires and candles
  if(SHAPE[id]===20||SHAPE[id]===17){const t=T.FLAME_TIP,X=bx+x+0.5,Z=bz+z+0.5,y0=y+(SHAPE[id]===20?S16(5):S16(6)),hh=SHAPE[id]===20?0.75:0.22,w=SHAPE[id]===20?0.4:0.08;
    for(const[a,c]of[[1,0],[0,1]]){buf.ensure(4);const base=buf.nv;buf.vert(X-a*w,y0,Z-c*w,t,0,1,1,1,1);buf.vert(X+a*w,y0,Z+c*w,t,1,1,1,1,1);buf.vert(X+a*w,y0+hh,Z+c*w,t,1,0,1,1,1);buf.vert(X-a*w,y0+hh,Z-c*w,t,0,0,1,1,1);buf.quad(base,false);
      buf.ensure(4);const b2=buf.nv;buf.vert(X+a*w,y0,Z+c*w,t,1,1,1,1,1);buf.vert(X-a*w,y0,Z-c*w,t,0,1,1,1,1);buf.vert(X-a*w,y0+hh,Z-c*w,t,0,0,1,1,1);buf.vert(X+a*w,y0+hh,Z+c*w,t,1,0,1,1,1);buf.quad(b2,false);}}
}
// held / dropped shaped blocks
function pushShapeItem(buf,M,id,size,sh,sk,bl){
  const boxes=shapeBoxes(id,()=>0,false),t=blockTiles(id),s=size;
  for(const b of boxes)pushBox(buf,M,(b[0]-0.5)*s,(b[1]-0.5)*s,(b[2]-0.5)*s,(b[3]-0.5)*s,(b[4]-0.5)*s,(b[5]-0.5)*s,t,sh,sk,bl);
}
// ray against the boxes of a shaped block: returns {t,nx,ny,nz} or null
function rayShape(o,d,id,x,y,z,maxD){
  const bs=worldBoxes(id,x,y,z,false);let best=null;
  for(const b of bs){let tmin=0,tmax=maxD,axis=-1;
    let ok=true;for(let a=0;a<3;a++){if(Math.abs(d[a])<1e-9){if(o[a]<b[a]||o[a]>b[a+3]){ok=false;break;}continue;}
      let t1=(b[a]-o[a])/d[a],t2=(b[a+3]-o[a])/d[a];if(t1>t2){const q=t1;t1=t2;t2=q;}if(t1>tmin){tmin=t1;axis=a;}tmax=Math.min(tmax,t2);if(tmin>tmax){ok=false;break;}}
    if(!ok||(best&&tmin>=best.t))continue;const n=[0,0,0];if(axis>=0)n[axis]=d[axis]>0?-1:1;best={t:tmin,nx:n[0],ny:n[1],nz:n[2],box:b};}
  return best;
}
