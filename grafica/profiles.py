from check import *
for test in sys.argv[1:]:
 q=int(test) if test.isdigit() else 0
 url='test=race' if test!='tactical' else 'test=race&tattica'
 path='game' if test!='orig' else 'orig'
 try:
  a=page(path,url,q,844 if not q else 720,390 if not q else 360,not q,True,{'horse':'**/mezzosangue.glb','rider':'**/fantino.glb','map':'**/nap.ktx2','all':'**/assets/*'}.get(test))
  a.wait_for_timeout(160)
  if test!='tactical':
   print('CASE',test,a.evaluate('''()=>{let v=APP.view,h=v.views[0],E=APP.E,c=E.camera;
    v.cam="soggettiva";v.follow=0; v.update(.016,true); E.render();const metrics=[E.renderer.info.render.calls,E.renderer.info.render.triangles];
    let all=[];E.scene.traverseVisible(o=>{if(o.isMesh){let f=o.geometry;all.push([f.type,Math.round((o.count||1)*(f.index?.count||f.attributes.position.count)/3),o.count||1,o.geometry.attributes.part?'fan':'',o.name])}});
    return [h.b?Object.keys(h.b).length:0,metrics,all.sort((a,b)=>b[1]-a[1]).slice(0,10)]}'''),flush=True)
   a.screenshot(path='checks/test'+test+'.png')
  else:print('TACTICAL',a.evaluate('APP.E.tactical'))
  a.close()
 except Exception as e: print('EXCEPTION',str(e),flush=True)
browser.close()
