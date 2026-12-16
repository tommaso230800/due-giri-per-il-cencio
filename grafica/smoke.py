from check import *
import tempfile,shutil,pathlib
for i in range(1,6):
 with tempfile.TemporaryDirectory(dir='.') as folder:
  f=pathlib.Path(folder)
  shutil.copytree('game',f,dirs_exist_ok=True);shutil.copyfile('builds/fase-%d.js'%i,f/'game.js')
  a=page(f.name,skip=True);a.wait_for_timeout(150)
  print('FASE',i,a.evaluate('''()=>{let v=APP.view;v.cam='soggettiva';v.update(.02,true);APP.E.render();return [v.views.length,APP.E.renderer.info.render.calls]}'''),flush=True)
  a.close()
browser.close()
