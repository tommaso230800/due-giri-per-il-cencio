from check import *
import base64
for path in ['game','orig']:
 a=page(path,skip=True,q=0,width=1266,height=585,mobile=False)
 a.wait_for_timeout(175)
 frame=a.evaluate('''()=>{
 const v=APP.view,E=APP.E,c=E.camera;
 for(let j=0;j<3200&&(RACE.dropT<=0||RACE.t-RACE.dropT<6.12);j++){APP.t+=.1;APP.runner(.1,APP.t)}
 v.cam='soggettiva';v.follow=RACE.hs.findIndex(h=>h.v>10);if(v.follow<0)v.follow=1;
 v.update(.016,true);E.render();
 return [[RACE.t,RACE.phase,v.follow,v.st[v.follow].v],E.renderer.domElement.toDataURL('image/png').split(',')[1]]}''')
 print(frame[0],flush=True);open('checks/'+path+'Ride.png','wb').write(base64.b64decode(frame[1]))
 a.close()
browser.close()
