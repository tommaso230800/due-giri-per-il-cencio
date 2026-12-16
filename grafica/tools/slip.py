import sys,os,json
sys.path.insert(0,'/home/claude/work/t'); os.chdir('/home/claude/work/t')
from check import *
path=sys.argv[1] if len(sys.argv)>1 else 'game'
a=page(path,skip=True,q=0,width=640,height=360,mobile=False);a.wait_for_timeout(170)
res=a.evaluate('''()=>{const v=APP.view,R=RACE;
 for(let j=0;j<4000&&(R.dropT<=0||R.t-R.dropT<5);j++){APP.t+=.1;APP.runner(.1,APP.t)}
 const out={};const T=APP.view.views[0].root.position.constructor;
 for(let hi=0;hi<R.hs.length;hi++){}
 let rec=[];const p=new T();
 for(let j=0;j<240;j++){APP.t+=.01;APP.runner(.01,APP.t);v.update(.01,true);
  const row=[];
  v.views.forEach((h,i)=>{if(!h.b)return;h.root.updateMatrixWorld(true);
   const legs=[];for(let k=0;k<4;k++){const f=h.b['Pastern'+k];f.updateWorldMatrix(true,false);p.set(.064,-.21,0).applyMatrix4(f.matrixWorld);legs.push([p.x,p.y,p.z])}
   row.push([v.st[i].v,legs])});
  rec.push(row)}
 return rec}''')
import math
# slip: hoof horizontal speed while hoof y<thr
for thr in [.03,.06]:
 tot=[];vs=[]
 for i in range(len(res[0])):
  for k in range(4):
   for j in range(1,len(res)):
    v,l0=res[j-1][i][0],res[j-1][i][1][k]; l1=res[j][i][1][k]
    if l0[1]<thr and l1[1]<thr and v>8:
     tot.append(math.hypot(l1[0]-l0[0],l1[2]-l0[2])/.01); vs.append(v)
 if tot: print('thr',thr,'samples',len(tot),'mean hoof speed in contact',round(sum(tot)/len(tot),2),'mean horse v',round(sum(vs)/len(vs),2))
ys=[res[j][0][1][k][1] for j in range(len(res)) for k in range(4)]
print('hoof y min/max',round(min(ys),3),round(max(ys),3))
