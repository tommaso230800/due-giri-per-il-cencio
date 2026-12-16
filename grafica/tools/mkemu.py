# Copia di prova: env(safe-area-inset-*) diventa var(--sa-*) per emulare notch e barra Home in Chromium
import sys,os,re
src,dst=os.path.abspath(sys.argv[1]),sys.argv[2]
os.makedirs(dst,exist_ok=True)
for f in os.listdir(src):
  if f=='index.html':continue
  p=os.path.join(dst,f)
  if os.path.lexists(p):os.remove(p)
  os.symlink(os.path.join(src,f),p)
s=open(os.path.join(src,'index.html')).read()
s=re.sub(r'env\(safe-area-inset-(top|right|bottom|left)(\s*,\s*[^)]*)?\)',lambda m:'var(--sa-'+m.group(1)+',0px)',s)
open(os.path.join(dst,'index.html'),'w').write(s)
print('ok',dst)
