const h=o.hs[o.player],T=o.T,ctrl=APP.inp.touch;
ctrl.rein=ctrl.steer=0;
if(h?.state==='chiamato'){
 if(window.called!==h.mem.calledT){window.called=h.mem.calledT;window.stageNo=0}
 const w=T.at(T.sBack).w,goal=[[T.sBack-3,w-1.6],[T.sBack+.72,w-1.52],[T.sFront-2.25,w-4.1],[T.sFront-2.05,h.dSlot]][stageNo];
 let [x,z]=T.world(...goal);
 const a=Math.atan2(z-h.z,x-h.x)-h.h;
 const d=Math.hypot(x-h.x,z-h.z),ang=Math.atan2(Math.sin(a),Math.cos(a));
 ctrl.steer=stageNo===3&&Math.abs(h.phi)>.4&&h.d<w-3.23?-Math.sign(h.phi):Math.max(-1,Math.min(1,ang*2.35));
 ctrl.rhythm=Math.abs(ang)>.93?.02:Math.min(.84,Math.max(.09,.32*d));
 if(d<.71&&stageNo<3)stageNo++;
}
if(h?.state==='posizionato'){
 const t=T.at(h.s),s=-Math.sin(h.h)*t.nx+Math.cos(h.h)*t.nz>0?1:-1;
 ctrl.steer=Math.min(1,Math.max(-1,(h.d-h.dSlot)*2))*s;
 const d=T.wrapDelta(T.sFront-h.s-2.06);
 ctrl.rhythm=Math.min(.83,Math.max(0,d*.93));ctrl.rein=d<-.03?Math.min(1,-d):0;
}
