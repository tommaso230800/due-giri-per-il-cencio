# Riproduce la schermata dello screenshot: Finale rapida, Sant'Andrea, chiamate ai canapi, invito a parlare, minimappa e sottotitolo
import sys,os,json
sys.path.insert(0,'/home/claude/work/t'); os.chdir('/home/claude/work/t')
import check
from check import browser
d=sys.argv[1]; W=int(sys.argv[2]); H=int(sys.argv[3]); ins=[int(x) for x in sys.argv[4].split(',')]; out=sys.argv[5]
q=int(sys.argv[6]) if len(sys.argv)>6 else 0
mob=(sys.argv[7]!='pc') if len(sys.argv)>7 else True
a=browser.new_page(viewport=dict(width=W,height=H),has_touch=mob,is_mobile=mob,device_scale_factor=1)
a.on('pageerror',lambda e: print('ERROR',e,flush=True))
a.add_init_script('''(()=>{let s=20261216;Math.random=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648};const T=1810302311111;Date.now=()=>T;
localStorage.setItem("palioFucecchio3D.impostazioni",JSON.stringify({qualita:QQ,voce:false}));
window.queue=[];window.requestAnimationFrame=f=>queue.push(f);
document.addEventListener("DOMContentLoaded",()=>{new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>n.nodeType===1&&(n._t=performance.now())))).observe(document.getElementById("subs"),{childList:true});const st=document.createElement("style");st.textContent=":root{--sa-top:T0px;--sa-right:T1px;--sa-bottom:T2px;--sa-left:T3px}";document.head.appendChild(st)})})()'''.replace('QQ',str(q)).replace('T0',str(ins[0])).replace('T1',str(ins[1])).replace('T2',str(ins[2])).replace('T3',str(ins[3])))
a.goto('http://127.0.0.1:8123/'+d+'/',wait_until='domcontentloaded')
a.wait_for_function('window.APP && !document.querySelector("#loading")',polling=200,timeout=40000)
def click(t):
  return a.evaluate('''t=>{const b=[...document.querySelectorAll('button')].filter(b=>b.getBoundingClientRect().width>0).find(b=>(b.innerText||b.getAttribute('aria-label')||'').trim().replace(/\\s+/g,' ').startsWith(t));if(b){b.click();return true}return false}''',t)
for t,w in [('Corri la finale',300),('Sole',300),('Mostra tutto',300),('Alla tratta',300),('Mostra tutto',300),('Ai fantini',600),('Chiudi',3900)]:
  click(t);a.wait_for_timeout(w)
st=a.evaluate('''()=>{const o=APP.ui.sub.bind(APP.ui);APP.ui.sub=(...x)=>{o(...x);APP.ui.subs.lastElementChild._t=performance.now()};for(let j=0;j<900;j++){APP.t+=.1;APP.runner(.1,APP.t);
   const tb=[...document.querySelectorAll('.talkbar button')].some(b=>b.innerText.includes('Parla con')&&b.getBoundingClientRect().width>0);
   const sub=[...document.querySelectorAll('#subs .sub')].some(s=>!s.classList.contains('out')&&s._t&&performance.now()-s._t<1500);
   if(tb&&sub&&RACE.phase==='chiamate'){window.subSnap=document.querySelector('#subs').innerHTML;for(let k=0;k<3;k++){const q=window.queue.splice(0);q.forEach(f=>{try{f(performance.now())}catch(e){}})}return [j,RACE.phase,document.querySelector('.talkbar').innerText.replace(/\\s+/g,' '),document.querySelector('#subs').innerText.replace(/\\s+/g,' ')]}}
   return ['none',RACE.phase]}''')
print('STATO',st,flush=True)
a.evaluate("()=>{const s=document.querySelector('#subs');if(window.subSnap){s.innerHTML=window.subSnap;s.querySelectorAll('.sub').forEach(x=>x.classList.remove('out'))}}")
a.screenshot(path=out)
print('SUBS',a.evaluate("document.querySelector('#subs').innerHTML.slice(0,300)"))
m=a.evaluate(open('/home/claude/work/tools/metrics.js').read())
print('METRICHE',json.dumps(m),flush=True)
browser.close()
