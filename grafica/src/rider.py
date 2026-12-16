"""One skin, two colour streams, with discrete fabric classes to avoid vertex colour bleeding."""
from sculpt import *
M=Model('fantino');B=M.bone
B('Seat',[0,0,0]);B('Spine',[0,.05,0],'Seat');B('Helmet',[.014,.717,0],'Spine')
C=Clay([-.26,-.98,-.38],[.31,.99,.38],.0046)
E=C.shape
E([-.041,.049,0],[.159,.117,.174],0,.019)
E([.002,.277,0],[.119,.235,.151],-.041,.035,False,2.52)
E([.012,.446,0],[.132,.159,.178],-.035,.039)
E([-.001,.513,0],[.114,.094,.224],0,.027)
E([-.019,.605,0],[.062,.105,.068],-.107,.017)
E([-.01,.594,0],[.085,.034,.084],.014,.007,False,3)
for s in [-1,1]:
 B('Thigh'+str(s),[.012,0,.127*s],'Seat');B('Boot'+str(s),[.012,-.412,.127*s],'Thigh'+str(s))
 E([.003,-.162,.125*s],[.092,.299,.085],-.056,.031)
 E([.018,-.376,.129*s],[.076,.114,.065],.029,.025)
 E([.023,-.418,.129*s],[.068,.068,.064],-.046,.014)
 E([-.019,-.56,.127*s],[.072,.19,.058],-.096,.019)
 E([-.006,-.702,.127*s],[.046,.164,.043],.028,.018,False,2.8)
 E([-.012,-.51,.127*s],[.079,.024,.065],0,.005,False,3.8)
 E([.038,-.846,.128*s],[.119,.038,.053],-.08,.012,False,2.5)
 E([.074,-.872,.128*s],[.104,.018,.051],-.02,.004,False,3.7)
 E([-.014,-.866,.128*s],[.052,.034,.048],0,.01,False,3.3)
 E([.022,-.818,.128*s],[.077,.042,.044],-.47,.015)
v,f=C.mesh()
x,y,z=v.T
def radial(v,ox,oz,w):
 x,y,z=v.T;l=np.hypot(x-ox,z-oz).clip(.01)
 v[:,0]+=w*(x-ox)/l
 v[:,2]+=w*(z-oz)/l
ang=np.arctan2(z,x)
folds=.008*np.sin(138*y+1.6*np.sin(3*ang+20*y))+.004*np.cos(214*y+4*ang)
radial(v,0,0,(folds+.009)*np.exp(-((y-.21)/.095)**2)+.0032*np.sin(y*91+2.7*np.sin(ang*3+y*9))*np.exp(-((y-.379)/.115)**2))
radial(v,0,.128*np.sign(z),.004*np.cos(166*y+z*28)*np.exp(-((y+.36)/.081)**2)+.0023*np.sin(225*y+35*x)*np.exp(-((y+.756)/.064)**2))
body=[('body',(v,f),[6600,1800,542])]
H=Clay([-.142,.549,-.131],[.191,.903,.131],.0025)
E=H.shape
# Brow, temples, mandible, chin, lips and nasal bridge
E([.001,.732,0],[.102,.115,.084],-.042,.014)
E([.053,.685,0],[.052,.07,.07],-.23,.009,False,2.52)
E([.04,.649,0],[.067,.041,.06],-.258,.014)
E([.089,.622,0],[.032,.024,.034],-.17,.008)
E([.099,.654,0],[.021,.031,.038],-.31,.008)
E([.116,.648,0],[.009,.005,.028],-.057,.002)
E([.115,.657,0],[.011,.005,.026],-.014,.002)
E([.113,.707,0],[.012,.039,.012],.298,.009)
E([.126,.683,0],[.014,.011,.014],-.305,.003)
for s in [-1,1]:
 def L(x,y,z,a,b,c,r=0,k=.005,cut=False):E([x,y,s*z],[a,b,c],r,k,cut)
 L(.077,.691,.047,.03,.033,.024,-.42,.01)
 L(.049,.637,.043,.039,.025,.02,-.26,.012)
 L(.116,.682,.012,.014,.009,.011,-.11,.004)
 L(.123,.677,.012,.007,.004,.005,0,.002,True)
 L(.001,.692,.084,.018,.032,.011,.31,.004)
 L(.003,.693,.091,.012,.022,.006,.37,.003,True)
 L(.09,.74,.042,.025,.012,.033)
 L(.102,.715,.041,.017,.016,.028,0,.004,True)
body.append(('head',H.mesh(.54),[3160,716,154]))
# Stitched head cover. Keep polygon edges away from the face and temples.
def surface(n,m,fn,wrap=True):
 v=np.array([fn(i/(n if wrap else n-1),j/(m-1)) for i in range(n) for j in range(m)])
 f=[]
 for i in range(n if wrap else n-1):
  for j in range(m-1):
   a=i*m+j;b=((i+1)%n)*m+j; f.extend([(a,a+1,b),(b,a+1,b+1)])
 return v,np.array(f,dtype='i')
def patch(name,mesh,lod,rev=False):
 v,f=mesh
 if rev:f=f[:,::-1]
 body.append((name,(np.ascontiguousarray(v),np.ascontiguousarray(f)),lod))
def cap(u,w):
 a=2*pi*u;b=-.245+1.811*w;radius=cos(b)*(.995+.0037*cos(8*a))
 return [.122*cos(a)*radius,.777+.126*sin(b)+.019*cos(a)*radius,.11*sin(a)*radius]
patch('cap',surface(56,15,cap),[1300,516,156])
def brim(u,w):
 z=2*u-1;x=(1-z*z)**.55
 return [.041+(.066+.067*w)*x,.759+.002*x-.019*z*z-.005*w,.102*z]
patch('brim',surface(36,5,brim,False),[273,89,29],True)
def tube(coords,r,name,seg=6):
 path=np.array(coords);delta=np.gradient(path,axis=0)
 def unit(v):return v/np.linalg.norm(v,axis=1)[:,None].clip(1.e-6)
 d=unit(delta);n=unit(np.cross(d,[.004,.008,1.]));b=np.cross(d,n)
 def section(u,w):
  j=round((len(coords)-1)*w);a=2*pi*u
  return path[j]+r*(cos(a)*n[j]+sin(a)*b[j])
 size=2*seg*(len(coords)-1)
 patch(name,surface(seg,len(coords),section),[size,max(8,size//3),max(4,size//9)],True)
tube([cap(t,0) for t in np.linspace(0,1,39)],.005,'trim')
tube([brim(t,1) for t in np.linspace(0,1,23)],.003,'trim')
for s in [-1,1]:
 tube([[.042,.755,s*.094],[.028,.697,s*.083],[.028,.654,s*.07],[.052,.614,s*.049],[.073,.596,0]],.0067,'strap')
 tube([[-.074,.733,s*.066],[-.031,.692,s*.081],[.026,.653,s*.071]],.0052,'strap')
 tube([[-.096,.741,s*.065],[-.047,.725,s*.093],[.018,.721,s*.093],[.101,.716,s*.078]],.009,'trim')
 # Curved dark lens and rubber seal
 def lens(u,w):
  a=u*pi*2;z=.044+.04*w*cos(a)
  return [.13-5.46*z*z+.005*(1-w*w),.715+.025*w*sin(a)-z*.035,s*z]
 patch('glass',surface(26,5,lambda u,w:lens(u,w*.997+.003)),[198,70,19],s>0)
 tube([lens(u,1) for u in np.linspace(0,1,28)],.0038,'trim',5)
tube([[.129,.725,-.014],[.131,.727,0],[.129,.725,.014]],.0048,'trim')
parts=[]
for s in [-1,1]:
 A=Clay([-.113,-.165,-.328],[.147,.65,.328],.0032)
 E=A.shape
 B('Sleeve'+str(s),[.014,.538,s*.203],'Spine');B('Elbow'+str(s),[.014,.25,s*.203],'Sleeve'+str(s));B('Grip'+str(s),[.014,-.042,s*.203],'Elbow'+str(s))
 def arm(x,y,z,a,b,c,r=0,k=.008,p=2):E([x,y,s*(.203+z)],[a,b,c],r,k,False,p)
 arm(.009,.457,-.013,.071,.149,.079,0,.021)
 arm(.017,.331,0,.061,.118,.059,.067,.017)
 arm(.008,.257,0,.056,.078,.054,0,.012)
 arm(.016,.143,0,.048,.148,.049,.026,.018)
 arm(.012,.065,0,.042,.09,.04,-.01,.015)
 arm(.014,.028,0,.046,.026,.043,0,.005,3)
 arm(.003,-.033,0,.032,.055,.049,.06,.008,2.45)
 for i in range(4):
  z=(i-1.5)*.0219
  arm(.022,-.073+.004*i,z,.023,.021,.0106,.15,.0021,2.45)
  arm(.042,-.052+.004*i,z,.013,.022,.0107,-.21,.0022)
  arm(.026,-.036+.003*i,z,.02,.012,.0108,0,.0018)
 arm(.036,-.018,-.033,.02,.032,.018,.8,.005)
 arm(.051,-.039,-.021,.013,.023,.016,.37,.003)
 q,g=A.mesh(.52);x,y,z=q.T
 radial(q,.013,.203*s,(.0026+.0047*np.cos(y*173+np.sin(x*63+z*15)*2.1))*np.exp(-((y-.213)/.097)**2)+.0022*np.sin(y*81+z*37)*np.exp(-((y-.391)/.085)**2))
 parts.append(('arm',(q,g),[3270,740,218]))
def attrs(x,y,z,tag):
 s=str(1 if z>0 else -1)
 if tag=='arm':
  elbow=1-smooth(y,.209,.296);grip=1-smooth(y,-.012,.025)
  b={'Sleeve'+s:1-elbow,'Elbow'+s:elbow-grip,'Grip'+s:grip}
 elif tag=='body':
  thigh=1-smooth(y,-.111,.036);boot=1-smooth(y,-.448,-.362);spine=smooth(y,.028,.146)
  b={'Seat':1-thigh-spine,'Thigh'+s:thigh-boot,'Boot'+s:boot,'Spine':spine}
 else:b={'Helmet':1}
 i=['body','arm','head','cap','brim','strap','trim','glass'].index(tag)
 # A constant material ID on each separate surface. G and B store baked shading.
 ao=1
 if tag=='head':ao=.56+.44*smooth(x,-.027,.1)
 if tag=='body':ao*=.51+.49*smooth(abs(z)+.67*abs(x),.079,.203) if y<.128 else .95
 return b,[i/8,ao,.5],[.5+z*2.35,.96-(y-.124)*1.85]
M.surface('Silks',body,attrs)
M.surface('Arms',parts,attrs)
M.clip('Caduta',{'Spine':[[0,0,-.8],[.13,.14,-1],[.3,.69,-.38],[0,.8,-.25]],'Thigh1':[[0,0,.78],[.4,0,.25],[.43,.2,-.12],[.2,0,.17]],'Thigh-1':[[0,0,.62],[0,0,.98],[0,0,.4],[0,0,.25]]},.84)
M.export()
