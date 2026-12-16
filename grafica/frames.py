from check import *
import base64
for path in ['game','orig']:
 a=page(path,skip=True,q=0,width=1266,height=585,mobile=False)
 a.wait_for_timeout(175)
 for mode in ['Horse','Casco','Mossa','Folla','Corsa']:
  frame=a.evaluate('''mode=>{
   const v=APP.view,h=v.views[0],E=APP.E,c=E.camera;
   v.views.forEach((b,j)=>b.root.visible=mode!=='Horse'&&mode!=='Corsa'||!j);
   v.follow=0;v.cam=({Horse:'laterale',Casco:'soggettiva',Mossa:'spalla',Folla:'pubblico',Corsa:'laterale'})[mode];
   v.update(.03,true);
   const r=h.root.position,dir=h.root.rotation.y;
   if(mode==='Horse'||mode==='Corsa'){
    if(mode==='Corsa')h.pose(15,.226,.007,.08,.08,.4);
    c.position.set(mode==='Horse'?1.78:.16,mode==='Horse'?1.49:1.47,mode==='Horse'?4.25:3.98).applyAxisAngle(c.up,dir).add(r);c.lookAt(r.x+.09,r.y+1.195,r.z);c.fov=36;c.updateProjectionMatrix()
   }
   if(mode==='Mossa'){c.position.set(-5.3,3.54,.87).applyAxisAngle(c.up,dir).add(r);const p=h.root.localToWorld(c.up.clone().set(4,.98,0));c.lookAt(p);c.fov=52;c.updateProjectionMatrix()}
   if(mode==='Folla'){c.fov=40;c.updateProjectionMatrix()}
   v.views.forEach((b,i)=>b.choose?.(c,i===0,v.cam));
   E.render();return E.renderer.domElement.toDataURL('image/png').split(',')[1]}''',mode)
  print(path,mode,len(frame),flush=True)
  open('checks/'+path+mode+'.png','wb').write(base64.b64decode(frame))
 a.close()
browser.close()
