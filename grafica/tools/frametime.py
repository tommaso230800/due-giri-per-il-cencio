import sys,os,json,statistics
sys.path.insert(0,'/home/claude/work/t'); os.chdir('/home/claude/work/t')
from check import *
res={}
for run in range(3):
 for d in ['prod','g3']:
  a=page(d,'test=race&seed=3',skip=True,q=0,width=844,height=390)
  r=a.evaluate('''()=>{const R=RACE,v=APP.view;const out={};
   const meas=(n)=>{const ts=[];for(let k=0;k<n;k++){const t0=performance.now();APP.t+=1/30;APP.runner(1/30,APP.t);v.update(1/30,true);ts.push(performance.now()-t0)}return ts};
   for(let j=0;j<4000&&R.phase!=='allineamento';j++){APP.t+=.1;APP.runner(.1,APP.t)}
   out.mossa=meas(240);
   for(let j=0;j<4000&&!(R.phase==='corsa'&&R.t-R.dropT>3);j++){APP.t+=.1;APP.runner(.1,APP.t)}
   out.corsa=meas(240);return out}''')
  for k,ts in r.items():
    ts=sorted(ts);res.setdefault((d,k),[]).append((statistics.median(ts),ts[int(len(ts)*.99)-1],ts[-1]))
  a.close()
for (d,k),v in sorted(res.items()):
  print(d,k,' | '.join(f'med {m:.2f} p99 {p:.2f} max {x:.2f}' for m,p,x in v))
browser.close()
