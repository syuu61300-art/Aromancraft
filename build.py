import glob,re,sys,json,os,datetime
import base64
# 版 (version): the build time in Japan, e.g. 202612120430. The page knows its own version (window.AROMAN_VER).
VER=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).strftime('%Y%m%d%H%M')
head=open('src/00_head.html').read()
for k in('64','180'):
    head=head.replace('%ICON'+k+'%','data:image/png;base64,'+base64.b64encode(open('icon/arocra-'+k+'.png','rb').read()).decode())
# アロマン細字 (font/aroman-thin.woff2, made by tools/make_font.py) goes into the page itself
head=head.replace('%FONT_THIN%',base64.b64encode(open('font/aroman-thin.woff2','rb').read()).decode())
js=''.join(open(f).read()+'\n' for f in sorted(glob.glob('src/[1-9]*.js')))
boot=open('src/boot_update.html').read().replace('%BUILD_VER%',VER)
tail='</script>\n</body>\n</html>\n'
# index.html: the page published on claude.ai (it is always the newest there): the game script runs as usual
plain=head.replace('%BOOT%','<script>window.AROMAN_VER=%s;window.AROMAN_UPD_ON=false;</script>\n'%json.dumps(VER)).replace('%MAIN_ATTR%','')
open('index.html','w').write(plain+'\n'+js+tail)
# dist/aromancraft.html: the copy for GitHub and for downloading — it updates itself (src/boot_update.html):
# its game script waits until the starter has checked for a newer version kept from GitHub
os.makedirs('dist',exist_ok=True)
auto=head.replace('%BOOT%',boot).replace('%MAIN_ATTR%',' type="text/x-aroman" id="aro-main"')
open('dist/aromancraft.html','w').write(auto+'\n'+js+tail)
json.dump({'ver':VER,'file':'index.html'},open('dist/version.json','w'))
open('/tmp/game2.js','w').write(js)
print(len(head)+len(js),'bytes','ver',VER)
# python3 build.py --github: for the GitHub repo, the page at the top (index.html, also GitHub Pages) is the self-updating copy
if '--github' in sys.argv:
    import shutil
    shutil.copy('dist/aromancraft.html','index.html');shutil.copy('dist/version.json','version.json')
    print('index.html + version.json = self-updating copy')
