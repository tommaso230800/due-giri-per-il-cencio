import sys,os,base64,io
sys.path.insert(0,'/home/claude/work/t'); os.chdir('/home/claude/work/t')
from check import *
from PIL import Image
path=sys.argv[1]; out=sys.argv[2]; tdrop=float(sys.argv[3]) if len(sys.argv)>3 else 5
a=page(path,skip=True,q=0,width=520,height=300,mobile=False);a.wait_for_timeout(170)
frames=a.evaluate('''tdrop=>{const v=APP.view,R=RACE,E=APP.E,c=E.camera;
 for(let j=0;j<4000&&(R.dropT<=0||R.t-R.dropT<tdrop);j++){APP.t+=.1;APP.runner(.1,APP.t)}
 let fi=0,best=0;R.hs.forEach((h,i)=>{if(h.v>best){best=h.v;fi=i}});
 const out=[];
 for(let j=0;j<10;j++){APP.t+=.035;APP.runner(.035,APP.t);v.follow=fi;v.cam='laterale';v.update(.035,true);
  const h=v.views[fi],r=h.root.position,dir=h.root.rotation.y;
  v.views.forEach((b,k)=>b.root.visible=k===fi);
  c.position.set(.3,1.0,4.6).applyAxisAngle(c.up,dir).add(r);c.lookAt(r.x,r.y+.95,r.z);c.fov=34;c.updateProjectionMatrix();
  v.views.forEach((b,i)=>b.choose?.(c,i===fi,'laterale'));
  E.render();out.push(E.renderer.domElement.toDataURL('image/jpeg',.85).split(',')[1])}
 return out}''',tdrop)
ims=[Image.open(io.BytesIO(base64.b64decode(f))) for f in frames]
W,H=ims[0].size;c=Image.new('RGB',(W*5,H*2))
for i,im in enumerate(ims):c.paste(im,((i%5)*W,(i//5)*H))
c.save(out,quality=80);print('ok',out)
