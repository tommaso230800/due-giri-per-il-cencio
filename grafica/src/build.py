from pathlib import Path
import subprocess,sys
def read(n):return Path('src/'+n+'.js').read_text()
def make(n):
 b=read('original').splitlines(keepends=True)
 assert 'class s' in b[1] and 'var We =' in b[18140]
 # i numeri di riga delle patch si riferiscono a src/original-base-kit.js; li traduco sulle righe
 # corrispondenti del sorgente di gioco attuale (src/original.js) confrontando i due file
 import difflib
 base=Path('src/original-base-kit.js').read_text().splitlines(keepends=True) if Path('src/original-base-kit.js').exists() else b
 lm={}
 for tag,i1,i2,j1,j2 in difflib.SequenceMatcher(None,base,b,autojunk=False).get_opcodes():
  if tag=='equal':
   for o in range(i2-i1):lm[i1+o]=j1+o
 def patch(num,old,new):
  k=lm.get(num-1)
  if k is None or old not in b[k]:
   # allineamento mancante: stima la riga dal punto mappato piu' vicino e cerca lo stesso testo li' intorno
   near=min(lm,key=lambda q:abs(q-(num-1)))
   guess=lm[near]+(num-1-near)
   c=[j for j in range(max(0,guess-300),min(len(b),guess+300)) if old in b[j] and base[num-1].strip()==b[j].strip()]
   assert c, (num,old,k,b[k] if k is not None else None,guess)
   k=min(c,key=lambda j:abs(j-guess))
  b[k]=b[k].replace(old,new,1)
 patch(25724,'await this.ui.wait(30), this.E.build(e)','await this.ui.wait(30), await prepareArt(this.E,p=>e(.78*p)), this.E.build(p=>e(.78+.22*p))')
 patch(22021,'{','{\n    if(art.horse) return new RaceHorse(t,e,i,n);')
 if n>=2:
  patch(22348,'{','{\n    if(art.rider) return new RaceJockey(t,e,i);')
  patch(22644,'f.ctl = h.ctrl','f.ctl = r.R?.hs[d]?.ctrl ?? h.ctrl')
  patch(22847,'b.jockey.torso.visible = !0','if(b.jockey.skin)b.jockey.lod(b.level||0,y);else b.jockey.torso.visible = !0')
  patch(22647,'this.fallen[d] = v','this.fallen[d] = v; if(v.skin)v.beginFall(h,r.time())')
  patch(22651+next(i for i,l in enumerate(base[22650:22950]) if '.35 + y * 2.7' in l),'.35 + y * 2.7','-.21 + m*1.63 + y * 2.7')
  patch(22654,'let p =','this.fallen[d]?.fall?.(r.time()); let p =')
  patch(22651+next(i for i,l in enumerate(base[22650:22950]) if 'v = 28, g = 74' in l),'v = 28, g = 74','v = 28, g = 83')
  patch(22651+next(i for i,l in enumerate(base[22650:22950]) if 'f.set(n.x + r * .21' in l),'f.set(n.x + r * .21 + o * x, _, n.z + a * .21 + l * x)','f.set(n.x + r * .029 + o * x, _-.025+.038*m, n.z + a * .029 + l * x)')
 patch(22626,'this.group.remove(i.root)','{i.release?.();this.group.remove(i.root)}')
 patch(22644,'if (f.ctl' ,'f.choose?.(n.camera,d===this.follow,this.cam); if (f.ctl')
 for phase in range(3,n+1):
  p=Path('src/patch%d.py'%phase)
  if p.exists():exec(p.read_text(),dict(patch=patch,b=b,base=base))
 modules=['load','horse','rider','land','people','light']
 extra='\n'.join(read(x) for x in modules[:n+1] if Path('src/'+x+'.js').exists())
 result=read('engine')+'\nconst stage='+str(n)+';\n'+''.join(b[:335])+extra+'\n'+''.join(b[18140:])
 target=Path('phases/fase-%d.js'%n);target.write_text(result)
 subprocess.run(['node_modules/.bin/esbuild',str(target),'--bundle','--target=safari15.4,chrome100','--format=iife','--minify','--legal-comments=inline','--outfile=game/game.js'],check=True)
if __name__=='__main__':
 for n in sys.argv[1:]:make(int(n))

# Alcuni hosting rifiutano script con WebAssembly incorporato come data: URI.
# Il decodificatore zstd (KTX2Loader) viene quindi scritto in assets/zstddec.wasm e caricato da file.
def externalize(out='game/game.js'):
 import re,base64
 s=Path(out).read_text()
 m=re.search(r'fetch\("data:application/wasm;base64,"\+(\w+)\)',s)
 if not m:return
 v=m.group(1);d=re.search(r'\b'+v+r'="([A-Za-z0-9+/=]+)"',s);assert d
 Path('game/assets/zstddec.wasm').write_bytes(base64.b64decode(d.group(1)))
 s=s[:m.start()]+'fetch("assets/zstddec.wasm")'+s[m.end():]
 s=s.replace(d.group(0),v+'=""',1);Path(out).write_text(s)
if __name__=='__main__' and len(sys.argv)>1:externalize()
