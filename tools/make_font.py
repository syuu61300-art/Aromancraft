# Makes アロマン細字 (AromanThin): a thin pixel font for Aromancraft.
# Source: DotGothic16 (Copyright 2020 The DotGothic16 Project Authors, SIL Open Font License 1.1, which allows modified
# versions under another name). Every glyph of DotGothic16 is a pattern of dots on a 16-dot grid. Here each pattern is
# redrawn on a grid twice as fine, keeping the dots as single pixels and joining neighbouring dots with single pixels,
# so every stroke is half as thick as before; the result is traced into outlines (one outline per connected shape).
# Only the characters the game uses (and all kana, ASCII and common marks) are kept, to keep the file small.
import glob,sys,re,os,base64
from fontTools.ttLib import TTFont
from fontTools.pens.pointInsidePen import PointInsidePen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.fontBuilder import FontBuilder
SRC='/tmp/fontsrc/package/files'
fonts=[TTFont(fn) for fn in sorted(glob.glob(SRC+'/*-400-normal.woff2'))]
where={}
for t in fonts:
    for cp,g in t.getBestCmap().items():where.setdefault(cp,(t,g))
# the characters to keep
text=''.join(open(f,encoding='utf-8').read() for f in glob.glob('/home/claude/voxelcraft/src/*'))
cps=set(ord(c) for c in text if ord(c)>=0x20)
cps|=set(range(0x20,0x7f))|set(range(0x3001,0x3020))|set(range(0x3041,0x3097))|set(range(0x30a1,0x30fb))|{0x30fc,0x30fb,0x30fd,0x30fe,0x309b,0x309c}
cps|=set(range(0xff01,0xff5f))|{0x2026,0x2025,0x2015,0x2010,0x2212,0x00d7,0x00f7,0x2190,0x2191,0x2192,0x2193,0x25cb,0x25cf,0x25b2,0x25bc,0x2605,0x2606,0x266a,0x00b7}
cps={c for c in cps if c in where}
print('characters',len(cps),file=sys.stderr)
STEP=61.8;Y0=-89
def dots(t,g):
    adv=t['hmtx'][g][0];cols=max(1,round(adv/62.5));x0=28 if cols<=8 else 31
    gs=t.getGlyphSet();rows=16;bm=[[0]*cols for _ in range(rows)]
    for j in range(rows):
        for i in range(cols):
            p=PointInsidePen(gs,(x0+STEP*(i+0.5),Y0+STEP*(j+0.5)));gs[g].draw(p)
            if p.getResult():bm[j][i]=1
    return adv,cols,x0,bm
def thin(bm,cols):
    R,C=16,cols;W,H=2*C,2*R;o=[[0]*W for _ in range(H)]
    on=lambda i,j:0<=i<C and 0<=j<R and bm[j][i]
    for j in range(R):
        for i in range(C):
            if not bm[j][i]:continue
            o[2*j][2*i]=1
            if on(i+1,j):o[2*j][2*i+1]=1
            if on(i,j+1):o[2*j+1][2*i]=1
            if on(i+1,j+1):o[2*j+1][2*i+1]=1
            if on(i-1,j+1):o[2*j+1][2*i-1]=1
    return o,W,H
def trace(px,W,H,x0):
    # edges of every on pixel that faces an off pixel, clockwise (y up); joined into loops; straight runs merged
    on=lambda x,y:0<=x<W and 0<=y<H and px[y][x]
    nxt={}
    def add(a,b):nxt.setdefault(a,[]).append(b)
    for y in range(H):
        for x in range(W):
            if not px[y][x]:continue
            # corners of pixel (x,y): (x,y)-(x+1,y+1); clockwise in y-up: left side up, top right, right down, bottom left
            if not on(x-1,y):add((x,y),(x,y+1))
            if not on(x,y+1):add((x,y+1),(x+1,y+1))
            if not on(x+1,y):add((x+1,y+1),(x+1,y))
            if not on(x,y-1):add((x+1,y),(x,y))
    loops=[]
    while nxt:
        a=next(iter(nxt));start=a;loop=[a];prev=None
        while True:
            outs=nxt[a];b=outs.pop(0)
            if not outs:del nxt[a]
            prev=a;a=b
            if a==start:break
            loop.append(a)
        # drop points in the middle of straight runs
        pts=[]
        n=len(loop)
        for k in range(n):
            p0,p1,p2=loop[k-1],loop[k],loop[(k+1)%n]
            if (p1[0]-p0[0])*(p2[1]-p1[1])-(p1[1]-p0[1])*(p2[0]-p1[0])!=0:pts.append(p1)
        loops.append(pts)
    S=STEP/2
    # pixel p of the fine grid is centred on what was dot p/2 (or between two dots): its left edge is at x0+S*(p+0.5)
    return [[(round(x0+S*(x+0.5)),round(Y0+S*(y+0.5))) for x,y in L] for L in loops]
glyphs={'.notdef':None};cmap={};adv={'.notdef':(500,0)};order=['.notdef']
for cp in sorted(cps):
    t,g=where[cp];a,cols,x0,bm=dots(t,g);px,W,H=thin(bm,cols);loops=trace(px,W,H,x0)
    name='u%04X'%cp;pen=TTGlyphPen(None)
    for L in loops:
        if len(L)<3:continue
        pen.moveTo(L[0])
        for p in L[1:]:pen.lineTo(p)
        pen.closePath()
    glyphs[name]=pen.glyph();cmap[cp]=name;adv[name]=(a,0);order.append(name)
pen=TTGlyphPen(None);glyphs['.notdef']=pen.glyph()
fb=FontBuilder(1000,isTTF=True);fb.setupGlyphOrder(order);fb.setupCharacterMap(cmap);fb.setupGlyf(glyphs)
fb.setupHorizontalMetrics({k:(adv[k][0],0) for k in order});fb.setupHorizontalHeader(ascent=1160,descent=-288)
fb.setupNameTable({'familyName':'AromanThin','styleName':'Regular','uniqueFontIdentifier':'AromanThin-Regular','fullName':'AromanThin Regular','psName':'AromanThin-Regular','version':'Version 1.0',
  'copyright':'Copyright 2020 The DotGothic16 Project Authors (https://github.com/fontworks-fonts/DotGothic16/). Modified for Aromancraft (thin strokes) 2026.',
  'licenseDescription':open('/tmp/fontsrc/package/LICENSE').read(),'licenseInfoURL':'https://openfontlicense.org'})
fb.setupOS2(sTypoAscender=880,sTypoDescender=-120,usWinAscent=1160,usWinDescent=288,fsType=0);fb.setupPost();fb.setupHead(unitsPerEm=1000)
fb.font['head'].created=fb.font['head'].modified=0
fb.save('/home/claude/voxelcraft/font/aroman-thin.ttf')
f=TTFont('/home/claude/voxelcraft/font/aroman-thin.ttf');f.flavor='woff2';f.save('/home/claude/voxelcraft/font/aroman-thin.woff2')
print('ttf',os.path.getsize('/home/claude/voxelcraft/font/aroman-thin.ttf'),'woff2',os.path.getsize('/home/claude/voxelcraft/font/aroman-thin.woff2'),file=sys.stderr)
