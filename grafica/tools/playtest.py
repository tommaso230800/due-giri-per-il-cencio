# Playtest con agenti (metodo mango-gamedev): gare deterministiche per seme, stato letto a ogni passo, difetti contati
import sys,os,json
sys.path.insert(0,'/home/claude/work/t'); os.chdir('/home/claude/work/t')
from check import *
d=sys.argv[1]; s0,s1=int(sys.argv[2]),int(sys.argv[3])
tot=[]
for seed in range(s0,s1):
  a=page(d,'test=race&seed='+str(seed),skip=True)
  r=a.evaluate('''()=>{const R=RACE;const L={stuck:0,stuckMax:0,overl:0,overlMin:9,tAl:null,nBlue:0,nTot:0,nMax:0,ev:{},reasons:[],chiamT:{},drop:null,phases:[]};
   let last=null;
   for(let j=0;j<12000&&R.phase!=='finita';j++){APP.t+=.1;APP.runner(.1,APP.t);
    if(R.phase!==last){L.phases.push(R.phase+'@'+R.t.toFixed(0));last=R.phase}
    if(L.tAl===null&&R.phase==='allineamento')L.tAl=+R.t.toFixed(1);
    if(R.dropT>0&&L.drop===null)L.drop=+R.dropT.toFixed(1);
    if(R.phase!=='corsa'&&R.phase!=='finita'){
     for(const h of R.hs){
      if(h.state==='chiamato'&&(h.mem.wp??0)>=2){L.chiamT[h.i]=(L.chiamT[h.i]||0)+.1;L.stuckMax=Math.max(L.stuckMax,L.chiamT[h.i])}else L.chiamT[h.i]=0;
      if(h.state==='posizionato'){L.nTot++;h.N<.33&&L.nBlue++;L.nMax=Math.max(L.nMax,h.N)}}
     for(let x=0;x<R.hs.length;x++)for(let y=x+1;y<R.hs.length;y++){const A=R.hs[x],B=R.hs[y];const dd=Math.hypot(A.x-B.x,A.z-B.z);
      if(A.state!=='rincorsa'&&B.state!=='rincorsa'){L.overlMin=Math.min(L.overlMin,dd);if(dd<.7)L.overl++}}
    }}
   for(const e of R.events){const k=e.kind||e.type||e.k;L.ev[k]=(L.ev[k]||0)+1;if(k==='mossiere'&&/non valida/.test(e.text))L.reasons.push(e.text.slice(0,70))}
   const rs=R.hs[R.rincorsa]?.mem?.rs;
   return {fine:R.phase,t:+R.t.toFixed(0),tAl:L.tAl,drop:L.drop,stuckMax:+L.stuckMax.toFixed(1),overl:L.overl,overlMin:+L.overlMin.toFixed(2),blue:+(100*L.nBlue/Math.max(1,L.nTot)).toFixed(0),nMax:+L.nMax.toFixed(2),rinc:rs?.st,finte:L.ev.finta||0,uscite:L.ev.uscita||0,nulle:L.reasons,contatti:L.ev.contatto||0}}''')
  print(seed,json.dumps(r,ensure_ascii=False),flush=True);tot.append(r)
  a.close()
browser.close()
