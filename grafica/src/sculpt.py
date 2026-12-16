"""Original meshes in metres. +X faces the finish, Y up. Export skin, rest pose and clips."""
import numpy as np, json,struct,fast_simplification as fs,subprocess
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter
from scipy.spatial.transform import Rotation
from math import sin,cos,pi
from pathlib import Path
out=Path('game/assets')
class Clay:
 def __init__(self,lo,hi,h):
  self.lo=np.array(lo);self.h=h
  self.d=np.ones(np.ceil((hi-self.lo)/h).astype(int),np.float32)
 def shape(self,c,r,angle=0,k=.02,carve=False,p=2):
  c=np.array(c);r=np.array(r)
  a=Rotation.from_euler('xyz',angle if type(angle)==list else [0,0,angle]).as_matrix()
  box=np.abs(a)@r+k*1.6+self.h
  sl=tuple(slice(max(0,int(u)),int(v)+1) for u,v in zip((c-self.lo-box)/self.h,(c-self.lo+box)/self.h))
  X=[np.arange(l.start,min(l.stop,n),dtype='f')*self.h+m-b for l,n,m,b in zip(sl,self.d.shape,self.lo,c)]
  x,y,z=np.ix_(*X)
  b=(sum(abs((x*i+y*j+z*l)/t)**p for (i,j,l),t in zip(a.T,r))**(1/p)-1)*min(r)
  d=self.d[sl];t=-1 if carve else 1
  d[:]=t*(np.minimum(t*d,b)-.25/k*np.maximum(k-abs(t*d-b),0)**2)
 def mesh(self,blur=.65):
  v,f,_,_=marching_cubes(gaussian_filter(self.d,blur),0,allow_degenerate=False)
  v=v*self.h+self.lo
  if np.sum(np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])*v[f[:,0]])<0:f=f[:,::-1]
  return v,f.copy()
def smooth(x,l,h):
 t=np.clip((x-l)/(h-l),0,1)
 return t*t*(3-2*t)
class Model:
 def __init__(self,name):
  self.name=name;self.buf=bytearray();self.bones={};self.doc=dict(asset=dict(version='2.0',generator='Buca / original surface studio'),accessors=[],bufferViews=[],nodes=[],meshes=[],animations=[],scenes=[dict(nodes=[])],scene=0,skins=[])
 def put(self,a,kind='f',form=None):
  ar=np.array(a,dtype='<'+kind);d=self.doc
  while len(self.buf)%4:self.buf.append(0)
  i=len(d['accessors']);d['bufferViews'].append(dict(buffer=0,byteOffset=len(self.buf),byteLength=ar.nbytes));self.buf.extend(ar.tobytes())
  n=ar.shape[1] if ar.ndim==2 else 1
  ac=dict(bufferView=i,componentType={'f':5126,'I':5125,'B':5121}[kind],count=len(ar),type=form or ('SCALAR' if n==1 else 'VEC'+str(n)))
  if n in [1,3]:ac.update(min=ar.reshape(-1,n).min(0).tolist(),max=ar.reshape(-1,n).max(0).tolist())
  d['accessors'].append(ac);return i
 def bone(self,name,pos,parent=None):
  idx=len(self.bones);self.bones[name]=(idx,np.array(pos,dtype=float))
  node=dict(name=name,translation=(np.array(pos)-(self.bones[parent][1] if parent else 0)).tolist())
  if parent:self.doc['nodes'][self.bones[parent][0]].setdefault('children',[]).append(idx)
  else:self.doc['scenes'][0]['nodes'].append(idx)
  self.doc['nodes'].append(node)
 def clip(self,name,tracks,duration=1):
  clip=dict(name=name,samplers=[],channels=[])
  for bone,values in tracks.items():
   t=self.put(np.linspace(0,duration,len(values)))
   q=Rotation.from_euler('xyz',values).as_quat()
   clip['channels'].append(dict(sampler=len(clip['samplers']),target=dict(node=self.bones[bone][0],path='rotation')))
   clip['samplers'].append(dict(input=t,output=self.put(q)))
  self.doc['animations'].append(clip)
 def surface(self,name,parts,attrs):
  for level in range(3):
   V=[];F=[];tags=[]
   for tag,(v,f),limits in parts:
    u,g=fs.simplify(v,f,target_count=min(limits[level],len(f)-1),agg=5)
    F.append(g+sum(map(len,V)));V.append(u);tags.extend([tag]*len(u))
   v=np.vstack(V);f=np.vstack(F)
   norm=np.zeros_like(v)
   face=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])
   face/=np.linalg.norm(face,axis=1,keepdims=True).clip(min=1e-10)
   for c in f.T: np.add.at(norm,c,face)
   norm/=np.linalg.norm(norm,axis=1,keepdims=True).clip(min=1e-10)
   j=np.zeros((len(v),4),'B');w=np.zeros_like(j,dtype='f');color=[];uv=[]
   for h,(pt,tag) in enumerate(zip(v,tags)):
    weights,col,coords=attrs(*pt,tag)
    for m,(key,wt) in enumerate(weights.items()):j[h,m]=self.bones[key][0];w[h,m]=wt
    color.append(col);uv.append(coords)
   att=dict(POSITION=self.put(v),NORMAL=self.put(norm),JOINTS_0=self.put(j,'B'),WEIGHTS_0=self.put(w),COLOR_0=self.put(color),TEXCOORD_0=self.put(uv))
   label=name+str(level)
   self.doc['scenes'][0]['nodes'].append(len(self.doc['nodes']))
   self.doc['nodes'].append(dict(mesh=len(self.doc['meshes']),skin=0,name=label))
   self.doc['meshes'].append(dict(name=label,primitives=[dict(attributes=att,indices=self.put(f.flatten(),'I'))]))
   print(label,len(f),flush=True)
 def export(self):
  mats=[]
  for i,t in self.bones.values():
   m=np.eye(4);m[3,:3]=-t;mats.append(m.flatten())
  self.doc['skins'].append(dict(joints=list(range(len(mats))),inverseBindMatrices=self.put(mats,form='MAT4'),skeleton=0))
  if not self.doc['animations']:del self.doc['animations']
  self.doc['buffers']=[dict(byteLength=len(self.buf))]
  hdr=json.dumps(self.doc).encode()
  hdr+=b' '*(-len(hdr)%4)
  buf=self.buf+b'\0'*(-len(self.buf)%4)
  glb=struct.pack('<4sIII4s',b'glTF',2,28+len(hdr)+len(buf),len(hdr),b'JSON')+hdr+struct.pack('<I4s',len(buf),b'BIN\0')+buf
  Path(self.name+'.glb').write_bytes(glb)
  subprocess.run(['node_modules/.bin/gltfpack','-i',self.name+'.glb','-o',str(out/(self.name+'.glb')),'-kn','-km','-kv','-c','-ce','ext','-noq','-af','0'],check=True)
def horse():
 M=Model('mezzosangue');B=M.bone
 B('Trunk',[0,0,0]);B('Neck',[.55,1.43,0],'Trunk');B('Poll',[1.18,2.035,0],'Neck')
 for s in [-1,1]:B('Ear'+str(s),[1.16,2.125,s*.067],'Poll')
 B('Crest',[.52,1.65,0],'Neck')
 for i in range(4):B('Dock'+str(i),[-1.005-.07*min(i,1),1.46-i*.245,0],'Trunk' if not i else 'Dock'+str(i-1))
 C=Clay([-1.18,-.045,-.46],[1.84,2.41,.46],.0063);E=C.shape
 # thorax, loin, croup, withers and sternum
 for x,y,rx,ry,rz,a,k in [(-.01,1.213,.787,.377,.332,-.038,.12),(-.49,1.322,.45,.271,.256,.023,.1),(-.727,1.31,.354,.336,.258,.17,.1),(.41,1.283,.414,.402,.249,.04,.105),(.205,1.558,.37,.09,.113,.17,.078),(.481,1.174,.319,.276,.237,.13,.08),(.784,1.623,.563,.211,.174,.865,.114),(.901,1.798,.424,.165,.141,.745,.062),(1.052,1.924,.27,.136,.111,.52,.056),(1.2,2.013,.177,.14,.116,-.42,.042),(1.25,1.935,.205,.157,.114,-.71,.04),(1.414,1.81,.301,.086,.079,-.903,.031),(1.383,1.747,.267,.089,.073,-.99,.022),(1.546,1.6,.128,.092,.096,-.87,.023),(1.493,1.543,.103,.057,.076,-.77,.013)]:
  E([x,y,0],[rx,ry,rz],a,k)
 for s in [-1,1]:
  def L(x,y,z,a,b,c,rot=0,k=.028,cut=False,p=2):E([x,y,z*s],[a,b,c],rot,k,cut,p)
  L(-.745,1.303,.165,.29,.344,.168,.23,.062);L(-.656,1.178,.223,.181,.323,.114,-.37,.041)
  L(-.75,1.478,.197,.26,.131,.111,.14,.046)
  L(-.61,1.377,.243,.211,.106,.088,-.87,.037)
  L(-.927,1.225,.174,.098,.324,.123,.16,.03)
  L(-.471,1.09,.194,.099,.179,.088,.35,.032)
  L(-.893,1.181,.19,.142,.315,.12,.235,.026);L(-.52,1.055,.186,.126,.184,.116,-.44,.05)
  L(.433,1.364,.16,.165,.33,.148,.52,.058)
  L(.552,1.35,.203,.106,.285,.106,.6,.043);L(.605,1.241,.155,.149,.246,.14,.11,.04)
  L(.651,1.266,.176,.112,.156,.116,-.17,.029)
  L(.512,1.182,.228,.088,.196,.082,.86,.036)
  L(.329,1.332,.218,.144,.24,.093,.379,.043)
  L(.62,1.064,.154,.117,.204,.111,.14,.044);L(.365,1.151,.179,.132,.206,.11,.14,.042)
  L(.792,1.568,.126,.398,.073,.06,.954,.03);L(.962,1.759,.103,.293,.051,.041,.738,.025)
  # Jowl, masseter, zygomatic arch, nasal bone and mobile nostril.
  L(1.191,1.903,.066,.098,.138,.07,-.65,.026)
  L(1.218,1.882,.075,.091,.114,.064,-.616,.016)
  L(1.308,1.9,.095,.102,.026,.032,-.724,.015)
  L(1.317,1.981,.094,.064,.043,.039,-.452,.017)
  L(1.327,1.955,.128,.039,.023,.024,-.201,.008,True)
  L(1.424,1.821,.067,.135,.021,.022,-.79,.019)
  L(1.538,1.61,.062,.094,.058,.043,-.79,.009)
  L(1.591,1.631,.074,.052,.034,.032,-.815,.012)
  L(1.601,1.628,.094,.039,.019,.036,-.882,.008,True)
  L(1.543,1.553,.074,.09,.009,.05,-.86,.006,True)
  # Thin mobile ear with forward-facing recessed pinna.
  L(1.154,2.184,.079,.034,.091,.042,[s*.3,0,-.071],.011)
  L(1.159,2.247,.097,.021,.054,.025,[s*.275,0,-.105],.009)
  L(1.183,2.204,.084,.028,.079,.032,[s*.28,0,-.07],.005,True)
  for front in [True,False]:
   leg=str((0 if front else 2)+(s<0));z=.166 if front else .177
   x=.58 if front else -.702
   B('Upper'+leg,[x,1.108 if front else 1.24,z*s],'Trunk')
   B('Knee'+leg,[x if front else -.774,.609 if front else .63,z*s],'Upper'+leg)
   B('Pastern'+leg,[x-.02 if front else -.736,.21,z*s],'Knee'+leg)
   if front:
    L(.587,.841,z,.073,.249,.073,.035,.038);L(.546,.907,z,.067,.197,.067,-.205)
    L(.509,1.009,z,.091,.115,.063,-.44,.024)
    L(.552,.824,z+.041,.042,.148,.026,-.058,.026)
    L(.584,.62,z,.068,.091,.065,0,.019)
   else:
    L(-.654,.873,z,.097,.291,.081,-.522,.034);L(-.745,.859,z,.062,.231,.064,-.343)
    L(-.797,.81,z,.037,.178,.038,-.308,.017)
    L(-.781,.643,z,.065,.104,.065,-.25,.019);L(-.826,.69,z,.044,.077,.041,-.31,.014)
   x=.56 if front else -.736
   L(x+(.012 if front else -.016),.428,z,.043,.223,.041,-.06 if front else .09,.02)
   L(x-.031+(.012 if front else -.016),.419,z,.023,.206,.031,-.06 if front else .09,.012)
   L(x-.007,.218,z,.057,.063,.052,0,.018)
   L(x+.02,.145,z,.044,.089,.045,.434,.014)
   L(x+.052,.066,z,.07,.049,.061,.245,.01,False,2.9)
   L(x+.062,.039,z,.082,.042,.067,.135,.006,False,3.17)
 C.d[:, :6,:]=np.maximum(C.d[:, :6,:],.0004)
 # Sculpt shallow muscle boundaries along the existing skin with elliptical falloff.
 v,f=C.mesh(.77)
 x,y,z=v.T
 def ridge(X,Y,T,L,W):
  i=x-X;j=y-Y
  return np.exp(-((i*cos(T)+j*sin(T))/L)**2-((-i*sin(T)+j*cos(T))/W)**2)
 delta=(.013*ridge(-.732,1.39,1.04,.255,.117)-.011*ridge(-.82,1.252,1.062,.293,.029)
  +.013*ridge(-.599,1.208,-1.13,.228,.068)-.008*ridge(-.47,1.224,-1.4,.221,.042)
  +.008*ridge(-.934,1.181,1.28,.215,.066)-.009*ridge(.299,1.137,-1.19,.189,.04)
  +.014*ridge(.465,1.317,-1.04,.217,.075)-.008*ridge(.542,1.398,-1.015,.207,.029)
  +.009*ridge(.588,1.406,-1.09,.177,.049)-.01*ridge(.577,1.181,.511,.117,.037)
  +.011*ridge(.635,1.239,.456,.144,.064)+.009*ridge(.741,1.606,.843,.3,.052)
  -.008*ridge(.851,1.612,.85,.225,.027)+.005*ridge(.858,1.724,.565,.194,.035)
  -.008*ridge(-.321,1.358,-.64,.125,.061)+.004*ridge(.014,1.358,.012,.223,.098)
  -.005*ridge(1.283,1.833,-.777,.064,.018))
 v[:,2]+=np.sign(z)*delta*smooth(np.abs(z),.069,.223)
 # Remove a flat lower edge on the belly and add the rear flank tuck.
 v[:,1]+=.061*ridge(-.354,.88,.06,.231,.171)*(1-smooth(abs(z),.08,.295))
 # The hoof tapers at the coronet and widens towards the ground.
 v[:,1]=np.maximum(.001,v[:,1])
 def attrs(x,y,z,_):
  s=str(1 if z>0 else -1);b={'Trunk':1};a=.92
  if x>.35 and y>1.36 or x>.91:
   neck=smooth(x+y,1.915,2.41);head=smooth(x-.3*(y-2),1.042,1.228)
   ear=smooth(y,2.111,2.18)
   b={'Trunk':1-neck,'Neck':neck*(1-head),'Poll':neck*head*(1-ear),'Ear'+s:neck*head*ear}
   if y>2.145 and x>1.165:a*=.53
   if x>1.43:a*=1-.69*smooth(x-y,-.32,-.007)
  elif (abs(x)>.31 or y<.76) and y<1.38:
   f=x>0;l=str((0 if f else 2)+(z<0))
   thigh=(1-smooth(y,.91,1.31 if f else 1.42))*smooth(abs(x),.31,.52)
   knee=1-smooth(y,.54,.719);fet=1-smooth(y,.167,.258)
   b={'Trunk':1-thigh,'Upper'+l:thigh*(1-knee),'Knee'+l:thigh*knee*(1-fet),'Pastern'+l:thigh*knee*fet}
   a*=.29+.71*smooth(y,.34,.94)
  a*=.82+.18*smooth(y,.85,1.45)
  # Rest-space albedo and soft contact shading, shared by every colour variant.
  Z=abs(z)
  def spot(x0,y0,l,w):
   return np.exp(-((x-x0)/l)**2-((y-y0)/w)**2)
  a*=1-.47*spot(.045,1.559,.334,.148)-.25*spot(.26,1.305,.119,.265)
  a*=1-.28*spot(.563,1.075,.136,.083)-.21*spot(-.489,1.022,.127,.106)
  a*=1-.27*spot(1.234,1.809,.103,.096)-.53*spot(1.328,1.956,.056,.037)
  a*=1-.32*spot(1.144,2.11,.1,.049)
  if y<.975:a*=.63+.37*smooth(Z,0,.142)
  if y<1.175:a*=.64+.36*smooth(y,.76,1.175)
  a*=1+.22*spot(-.795,1.466,.206,.177)+.115*spot(.468,1.362,.22,.295)
  return b,[a,a*(.992+.04*smooth(y,1.02,1.53)),a*1.04],[x*2.7+.23*z,(y+.6*abs(z))*2.7]
 M.surface('Equus',[(0,(v,f),[28600,7000,1680])],attrs)
 # Sample rotations from contact through flexion, recovery and reach. Rear feet lead in gallop.
 for name,offset,duty,reach,bend in [('Passo',[.25,.75,0,.5],.61,.305,.77),('Trotto',[0,.5,.5,0],.425,.445,1.16),('Galoppo',[.48,.38,.1,0],.30,.609,1.38),('Allungo',[.48,.38,.1,0],.22,.84,1.56)]:
  tracks={}
  for i in range(4):
   angles=[]
   for time in np.linspace(0,1,49):
    u=(time-offset[i])%1;f=i<2
    if u<duty:q=reach*(1-2*u/duty);h=0
    else:
     v=(u-duty)/(1-duty);q=-reach*cos(pi*v)
     if name in ['Galoppo','Allungo']:
      q=reach*np.interp(v,[0,.12,.29,.47,.65,.82,.931,1],[-1,-1.23,-.81,.17,.934,1.32,1.27,1] if f else [-1,-1.28,-1.19,-.49,.46,1.02,1.16,1])
      h=bend*np.interp(v,[0,.12,.28,.46,.61,.8,.94,1],[0,.24,.77,1.13,.91,.318,.045,0] if f else [0,.16,.56,.931,.91,.355,.053,0])
     else:h=sin(pi*v)**1.35*bend
    angles.append([q+(.503 if f else -.327)*h+(.01 if f else -.045),(-1 if f else .92)*h, -q*.95-h*(.225 if f else .85)])
   for j,bone in enumerate(['Upper','Knee','Pastern']):tracks[bone+str(i)]=[[0,0,v[j]] for v in angles]
  M.clip(name,tracks)
 for name,angle in [('Curva',.21),('Scarto',-.44)]:
  M.clip(name,{'Neck':[[0,angle*sin(t*pi),-.07*sin(t*pi)] for t in np.linspace(0,1,17)]})
 M.export()
if __name__=='__main__':horse()
