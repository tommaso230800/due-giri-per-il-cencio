from playwright.sync_api import sync_playwright
import http.server,threading,os
server=http.server.ThreadingHTTPServer(('127.0.0.1',8123),http.server.SimpleHTTPRequestHandler)
threading.Thread(target=server.serve_forever,daemon=True).start()
p=sync_playwright().start()
browser=p.webkit.launch(headless=not os.getenv('DISPLAY'))
a=browser.new_page(viewport=dict(width=844,height=390),is_mobile=True,has_touch=True,device_scale_factor=1)
a.on("pageerror",lambda e: print("ERROR",e,flush=True));a.on("console",lambda m:print(m.type,m.text[:300],flush=True) if m.type in ['error','warning'] else None)
a.add_init_script("localStorage.setItem('palioFucecchio3D.impostazioni',JSON.stringify({qualita:0,voce:false})); window.requestAnimationFrame=f=>0");a.goto('http://127.0.0.1:8123/game/?test=race')
for j in range(10):
 a.wait_for_timeout(2100)
 print(a.evaluate('[!!window.APP,!!window.RACE,!!window.APP?.runner,document.body.innerText.slice(-130)]'),flush=True)
 if a.evaluate('!!window.RACE'):break
print('WEBKIT',browser.version,a.evaluate('[APP.E.tactical,APP.E.artStatus,window.RACE.t]'),flush=True)
a.evaluate('APP.runner(.016);APP.E.render()')
a.screenshot(path='checks/webkit.png',timeout=34000)
print('WEBKIT LIVE',a.evaluate('[RACE.t,APP.E.tactical,APP.E.camera.fov]'),flush=True)
browser.close()
