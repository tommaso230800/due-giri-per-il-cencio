import sys,os,json
sys.path.insert(0,'/home/claude/work/t'); os.chdir('/home/claude/work/t')
import check
from check import browser
d=sys.argv[1]; q=int(sys.argv[2]) if len(sys.argv)>2 else 0; seed=sys.argv[3] if len(sys.argv)>3 else '20261216'
a=browser.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True,device_scale_factor=1)
a.on('pageerror',lambda e: print('ERROR',e,flush=True))
a.add_init_script('''(()=>{let s=SEED;Math.random=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648};Date.now=()=>1810302311111;
localStorage.setItem("palioFucecchio3D.impostazioni",JSON.stringify({qualita:QQ,voce:false}));window.queue=[];window.requestAnimationFrame=f=>queue.push(f)})()'''.replace('QQ',str(q)).replace('SEED',seed))
a.goto('http://127.0.0.1:8123/'+d+'/',wait_until='domcontentloaded')
a.wait_for_function('window.APP && !document.querySelector("#loading")',polling=200,timeout=40000)
def click(t):
  return a.evaluate('''t=>{const b=[...document.querySelectorAll('button')].filter(b=>b.getBoundingClientRect().width>0).find(b=>(b.innerText||b.getAttribute('aria-label')||'').trim().replace(/\\s+/g,' ').startsWith(t));if(b){b.click();return true}return false}''',t)
click('Corri la finale');a.wait_for_timeout(300)
print('OPZ',a.evaluate('''()=>{const s=[...document.querySelectorAll('select')].find(x=>[...x.options].some(o=>/rincorsa/i.test(o.text)));const o=[...s.options].map(o=>o.value+':'+o.text);s.value=[...s.options].find(o=>!/rincorsa/i.test(o.text)).value;s.dispatchEvent(new Event('change'));return o}'''))
for t,w in [('Sole',300),('Mostra tutto',300),('Alla tratta',300),('Mostra tutto',300),('Ai fantini',600),('Chiudi',600)]:
  click(t);a.wait_for_timeout(w)
# il giocatore guidato in automatico ai canapi (stesso pilota dei test)
print('RINC',a.evaluate('[RACE.player,RACE.rincorsa]'))
a.evaluate('''()=>{const o=RACE;window.drive=()=>{STEER};}'''.replace('STEER',open('steer.js').read().replace('const h=o.hs[o.player]','const h=RACE.hs[RACE.player]').replace('T=o.T','T=RACE.T')))
n=0
for target in ['allineamento','invito','corsa']:
  r=a.evaluate('''tg=>{for(let j=0;j<4000;j++){drive();APP.inp.touch.rhythm=RACE.phase==='corsa'?.8:APP.inp.touch.rhythm;APP.t+=.1;APP.runner(.1,APP.t);
     const P=APP.E.pip;if(P&&P.on&&(RACE.phase===tg||tg==='corsa'&&RACE.phase==='corsa'&&RACE.t-RACE.dropT>.6)){for(let k=0;k<2;k++){const q=window.queue.splice(0);q.forEach(f=>{try{f(performance.now())}catch(e){}})}return [j,RACE.phase,RACE.t.toFixed(1),P.rect,P.cam.fov.toFixed(1)]}}return ['none',RACE.phase,RACE.hs.map(h=>h.state).join(','),APP.paused,document.querySelector('#layer').innerText.slice(0,200),RACE.t]}''',target)
  print(target,r,flush=True)
  if r[0]!='none':
    n+=1;a.screenshot(path=f'/tmp/pip_{n}_{target}.png')
browser.close()
