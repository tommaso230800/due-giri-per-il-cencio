from flows import *
def journey(mode):
 a=page('game','',skip=True)
 a.evaluate(('''()=>{let later=setTimeout;window.setTimeout=(f,t,...args)=>later(f,Math.min(t,15),...args);Date.now=()=>1810302311111;window.record=[];window.ctrlTest=()=>{let o=APP.view.src?.R;if(!o||!APP.runner)return "none";if(!window.record.includes(o))window.record.push(o);let start=o.phase, clicks=0;for(let i=0;i<110&&APP.runner&&!APP.paused;i++){
 let on=(o.phase==="invito"||o.phase==="corsa");APP.inp.touch.rhythm=on?.86:0; /*.steer*/APP.t+=.1;APP.runner(.1,APP.t);if(o.phase!==start)break;
 }return [start,o.phase,o.t.toFixed(2),o.results.length,APP.paused,o.hs[o.player]?.state,window.stageNo]
 }}''').replace('/*.steer*/',open('steer.js').read()))
 act(a,['Corri la finale','Prova la mossa','Nuovo Palio','Prova la mossa'][mode])
 if mode==3:a.wait_for_timeout(100);act(a,'Fra i canapi')
 seen=set(); seq=[];last='';loops=0
 for i in range(610):
  a.wait_for_timeout(43)
  tag=a.evaluate('''()=>[APP.C?.d?.step,document.querySelector('#layer h2')?.innerText||document.querySelector('h2')?.innerText,document.body.classList.contains('racing'),!!APP.runner,APP.paused,document.querySelector('#title.on')!==null]''')
  if tag[-1] and i>1:print('MENU',flush=True);break
  if tag[2] and tag[3] and not tag[4]:
   event=a.evaluate('ctrlTest()')
   if str(event)!=last:print(event,flush=True)
   last=str(event)
   if event[1] not in seen and mode!=2:print('LAYOUT',mode,event[1],a.evaluate(open('ui.js').read()),flush=True)
   if event[1] not in seen and event[1] in ['allineamento','invito','corsa','finita'] and mode!=2:
    seen.add(event[1])
    if event[1]=='corsa':a.evaluate('ctrlTest()')
    shoot(a,'flow'+str(mode)+event[1])
   if event[1]=='finita' and a.evaluate('!!APP.runner'):a.evaluate('ctrlTest()')
   continue
  if tag[0] and tag[0] not in seq:
   seq.append(tag[0]);print('STEP',tag[0],flush=True)
   if tag[0] in ['cencio','hub-mer','firma','sfilata'] and a.evaluate('!!APP.scene3d'):
    a.evaluate('''()=>{const s=APP.scene3d;s.update(APP.t,.01);APP.E.renderer.render(s.scene,s.cam)}''')
  choice=a.evaluate('''(mode)=>{
  const all=[...document.querySelectorAll('button')].filter(b=>b.offsetHeight&&!b.disabled);
  const pattern=/^(Corri per |Resto capitano|Sole|Mostra tutto|Fammi solo|Accelera la simulazione|Avanti|Di rincorsa|Procedi|Prosegui|Domani si corre|Alla piazza|Al sorteggio|Consegna le preferenze|Accetta la monta|Vai:|Vai a |Continua|Torna al menu|Chiudi|Menu|No, grazie|Salta|Rifiuta|Non ora|Lascia fare|Delega)/i;
  const b=all.find(b=>b.id==='frgo'||b.id==='ex')||all.find(b=>pattern.test(b.innerText))||all.find(b=>b.classList.contains('pri'))||all.find(b=>!b.closest('.touch'));
  if(!b)return '';const text=b.innerText;b.click();return text}''',mode)
  print(tag,choice,flush=True)
  if mode in [1,3] and ('Riprova' in choice or 'Replay rallentato' in choice):break
  if choice==last:loops+=1
  else:loops=0
  last=choice
  if loops>16:log(a);break
 print('END',mode,a.evaluate('record.map(o=>[o.o.label,o.phase,o.results.length,o.dropT])'),flush=True)
 a.close()
for mode in map(int,sys.argv[1:]):journey(mode)
browser.close()
