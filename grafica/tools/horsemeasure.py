# Misura il cavallo del gioco contro dati reali: dimensioni del modello e parametri del galoppo
import sys,os,json,math
sys.path.insert(0,'/home/claude/work/t'); os.chdir('/home/claude/work/t')
from check import *
a=page(sys.argv[1] if len(sys.argv)>1 else 'g3',skip=True,q=0,width=640,height=360,mobile=False);a.wait_for_timeout(200)
r=a.evaluate('''()=>{const v=APP.view,R=RACE;
 for(let j=0;j<4000&&(R.dropT<=0||R.t-R.dropT<9);j++){APP.t+=.1;APP.runner(.1,APP.t)}
 const T=v.views[0].root.position.constructor,p=new T();
 const rec=[];
 for(let j=0;j<300;j++){const ph=R.hs.map(h=>h.phase);APP.t+=.01;APP.runner(.01,APP.t);v.update(.01,true);
  const row=[];v.views.forEach((h,i)=>{if(!h.b)return;h.root.updateMatrixWorld(true);const legs=[];
   for(let k=0;k<4;k++){const f=h.b['Pastern'+k];p.set(.064,-.21,0).applyMatrix4(f.matrixWorld);legs.push(+(p.y-h.root.position.y).toFixed(4))}
   const tr=h.b['Trunk'];tr.getWorldPosition(p);
   row.push([R.hs[i].v,((R.hs[i].phase-ph[i]+1)%1),legs,p.y,R.hs[i].e.horse.falcata])});rec.push(row)}
 // dimensioni del modello a riposo, livello 0
 const h=v.views[0];const out={};
 h.root.updateMatrixWorld(true);
 return {rec,scale:h.root.scale.x}}''')
rec=r['rec'];nh=len(rec[0])
print('cavalli',nh,'scala',r['scale'])
for i in range(nh):
  vs=[row[i][0] for row in rec]; dph=sum(row[i][1] for row in rec)
  t=len(rec)*.01; f=dph/t; v=sum(vs)/len(vs)
  # duty factor: frazione del tempo con zoccolo a terra (< 3 cm)
  df=[sum(1 for row in rec if row[i][2][k]<.03)/len(rec) for k in range(4)]
  ys=[row[i][3] for row in rec]
  print(f'cav {i}: v {v:.2f} m/s  freq {f:.2f} falcate/s  lunghezza {v/max(f,1e-6):.2f} m  duty {[round(x,2) for x in df]}  oscill tronco {100*(max(ys)-min(ys)):.1f} cm  falcata(param) {rec[0][i][4]}')
browser.close()
