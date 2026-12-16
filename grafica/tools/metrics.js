()=>{
 const vis=e=>{if(!e)return false;const s=getComputedStyle(e);const r=e.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&r.width>0&&r.height>0};
 const sel={hud:'#hud',ttop:'.t-top',map:'#map',stick:'.t-stick',right:'.t-right>*',whip:'.whipbtn',talk:'.talkbar',subs:'#subs',toast:'#toast.on',pip:'.pipl'};
 const rects={};
 for(const [k,s] of Object.entries(sel)){const els=[...document.querySelectorAll(s)].filter(vis);if(!els.length)continue;
   // per #hud usa i figli visibili, non il contenitore
   const parts=k==='hud'?[...els[0].children].filter(vis):k==='subs'?[...els[0].querySelectorAll('.sub')].filter(vis):k==='talk'?[...els[0].querySelectorAll('button')].filter(vis):k==='ttop'?[...els[0].querySelectorAll('button')].filter(vis):els;
   rects[k]=parts.map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)]})}
 // area unione su griglia 2px
 const W=innerWidth,H=innerHeight,g=new Uint8Array((W>>1)*(H>>1));let n=0;
 for(const rs of Object.values(rects))for(const [l,t,r,b] of rs)for(let y=Math.max(0,t>>1);y<Math.min(H,b)>>1;y++)for(let x=Math.max(0,l>>1);x<Math.min(W,r)>>1;x++){const i=y*(W>>1)+x;if(!g[i]){g[i]=1;n++}}
 const buttons=[...document.querySelectorAll('button')].filter(vis).filter(b=>!b.closest('#layer')).map(b=>{const r=b.getBoundingClientRect();return [(b.innerText||b.getAttribute('aria-label')||'').trim().slice(0,22),Math.round(r.width),Math.round(r.height)]});
 const fs=e=>e?getComputedStyle(e).fontSize:null;
 return {vw:[innerWidth,innerHeight,document.documentElement.clientWidth,document.documentElement.clientHeight,devicePixelRatio,visualViewport?[visualViewport.width,visualViewport.height,visualViewport.scale]:null],
  canvas:(()=>{const c=document.querySelector('#c');return [c.clientWidth,c.clientHeight,c.width,c.height,APP.E.camera.aspect.toFixed(3),APP.E.camera.fov]})(),
  coverPct:+(100*n/((W>>1)*(H>>1))).toFixed(1),rects,buttons,
  fonts:{body:fs(document.body),hudBig:fs(document.querySelector('#hud b,#hud .big')),hint:fs(document.querySelector('.hint')),sub:fs(document.querySelector('.sub')),talk:fs(document.querySelector('.talkbar button')),ttop:fs(document.querySelector('.t-top button'))},
  standalone:matchMedia('(display-mode: standalone)').matches}
}
