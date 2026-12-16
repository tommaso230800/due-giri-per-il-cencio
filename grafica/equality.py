from check import *
import hashlib
def run(path):
 a=page(path,skip=True);a.wait_for_timeout(170)
 data=a.evaluate('''()=>{let race=window.RACE,t=[];
 for(let i=0;i<5000&&race.phase!=='finita';i++){
  APP.t+=.1;APP.runner(.1,APP.t);
  if(i%20===0)t.push([race.t,race.phase,race.hs.map(h=>[h.x,h.z,h.v,h.E,h.scosso,h.started,h.phase])])
 }
 return JSON.stringify([race.results,race.dropT,race.phase,t])}''')
 d=json.loads(data);print('RESULT',path,d[:3],len(d[-1]),hashlib.sha256(data.encode()).hexdigest(),flush=True)
 a.close();return data
one=run('orig');two=run('game');print('IDENTICAL',one==two,flush=True)
browser.close()
