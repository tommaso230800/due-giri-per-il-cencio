import http.server, threading
server=http.server.ThreadingHTTPServer(("127.0.0.1",8123),http.server.SimpleHTTPRequestHandler)
threading.Thread(target=server.serve_forever,daemon=True).start()
from playwright.sync_api import sync_playwright
import sys,time,json
p=sync_playwright().start()
browser=p.chromium.launch(executable_path=__import__('os').getenv('PALIO_CHROMIUM'),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage','--disable-gpu-sandbox'])
def page(path='game',args='test=race',q=0,width=844,height=390,mobile=True,skip=False,broken=None):
 a=browser.new_page(viewport=dict(width=width,height=height),has_touch=mobile,is_mobile=mobile,device_scale_factor=1)
 a.on('console',lambda msg:print(msg.type,msg.text[:1800],flush=True) if msg.type in ['error','warning'] else None)
 a.on('pageerror',lambda e: print('ERROR',e,flush=True))
 a.add_init_script('localStorage.setItem("palioFucecchio3D.impostazioni",JSON.stringify({qualita:'+str(q)+',voce:false}));'+('window.queue=[];window.requestAnimationFrame=f=>queue.push(f);' if skip else ''))
 if broken:a.route(broken,lambda r:r.fulfill(status=200,body='bad resource'))
 a.goto('http://127.0.0.1:8123/'+path+'/?'+args,wait_until='domcontentloaded')
 a.wait_for_function('window.APP && !document.querySelector("#loading")',polling=200,timeout=35000)
 print(a.evaluate('APP.E.artStatus||APP.E.tactical'),flush=True)
 return a
if __name__=='__main__':
 path=sys.argv[1]
 a=page(path,skip=True)
 print(a.evaluate('document.body.innerText.slice(-520)'))
 a.wait_for_timeout(350)
 print(a.evaluate('APP.view.views.map(h=>h.root.children.length)'))
 for mode in ['laterale','soggettiva','spalla','ritratto']:
  print(a.evaluate('''mode=>{let v=APP.view,h=v.views[0],E=APP.E,c=E.camera;
  v.cam=mode; v.follow=0; v.camera(.04,true);
  if(mode==='ritratto'){const r=h.root.position,dir=h.root.rotation.y;c.position.set(1.9,1.35,3.98).applyAxisAngle(c.up,dir).add(r);c.lookAt(r.x,r.y+1.26,r.z);c.fov=39;c.updateProjectionMatrix();v.views.forEach((b,j)=>b.root.visible=!j)}
  E.render();return [E.renderer.info.render.calls,E.renderer.info.render.triangles]}''',mode),flush=True)
  a.wait_for_timeout(200)
  a.locator('#c').screenshot(path='checks/'+path+mode+'.png',timeout=20000,animations='disabled') if False else a.screenshot(path='checks/'+path+mode+'.png')
 browser.close()
