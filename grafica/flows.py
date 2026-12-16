from check import *
def log(a):
 print(a.evaluate('''()=>[document.body.innerText.slice(0,200),Array.from(document.querySelectorAll('button')).filter(b=>b.offsetHeight).map(b=>b.innerText.slice(0,42))]'''),flush=True)
def act(a,key):
 return a.evaluate('''k=>{let b=Array.from(document.querySelectorAll('button')).find(b=>b.offsetHeight&&!b.disabled&&(new RegExp(k,"i")).test(b.innerText));if(b)b.click();return b?.innerText}''',key)
def shoot(a,key):
 a.evaluate('APP.E.render()');a.screenshot(path='checks/'+key+'.png')
if __name__=='__main__':
 for key in ['Corri la finale','Nuovo Palio','Prova la mossa']:
  a=page('game','',skip=True);act(a,key);a.wait_for_timeout(300);log(a)
  if key=='Corri la finale':
   for i in range(7):
    act(a,'Sole|Avanti|Salta|Continua|^Entra|Corri');a.wait_for_timeout(220);log(a)
    if a.evaluate('!!APP.view.src'):break
  a.close()
 browser.close()
