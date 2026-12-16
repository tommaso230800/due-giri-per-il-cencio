// Keeps the simulation interface (place, pose, startle) read-only.
function hair(tail){
 const rng=new oe(tail?1709:1108),p=[],uv=[],indices=[],col=[];
 const count=tail?64:242;
 const profile=[1.701,1.71,1.72,1.75,1.792,1.836,1.884,1.932,1.979,2.02,2.052,2.082,2.116,2.14,2.15,2.147];
 for(let j=0;j<count;j++){
  const t=rng.next(),sg=rng.next()<.64?1:-1,offset=rng.range(-.049,.049),len=rng.range(.079,.216),curl=rng.range(0,6.28),hue=rng.range(.43,1.47);
  const fly=j%5===0,volume=rng.range(.01,.051),sweep=rng.range(.068,.173),gust=rng.range(.6,1.4);
  for(let i=0;i<=7;i++){
   const k=i/7,idx=p.length/3,sw=Math.sin(k*Math.PI),wiggle=Math.sin(6*k+curl)*.011;
   const width=(tail?.022:(fly?.00165:.0061))*(.83+.19*sw-.76*k**2);
   const x=tail?-.979-.16*(1-Math.exp(-5*k))-.03*sw+.043*t+wiggle:.411+.746*t-len*(.85+.22*gust)*k+wiggle*.55;
   const y=tail?1.478-(.87+.34*t)*k:Ar.lerp(profile[Math.floor(t*14.9)],profile[Math.floor(t*14.9)+1],t*14.9%1)+.014+(volume+(fly?.045:.017))*sw-k*len*(fly?.32:.93)+wiggle;
   const z=tail?offset*(1+1.35*k)+wiggle:offset*.27+sg*(.004+sweep*k+.017*sw)+1.4*wiggle;
   for(const a of [-1,1]){
    p.push(x+width*a*(tail?Math.cos(curl):.59),y+(tail?0:a*width*.39),z+(tail?Math.sin(curl)*width*a:width*a*.66));
    uv.push((a+1)*.5,k);const m=hue*(.46+.34*k);col.push(m,m,m)
   }
   if(i<7)indices.push(idx,idx+1,idx+2,idx+2,idx+1,idx+3)
  }
 }
 const g=new re;g.setAttribute('position',new Lt(p,3));g.setAttribute('color',new Lt(col,3));g.setAttribute('uv',new Lt(uv,2));g.setIndex(indices);g.computeVertexNormals();return g
}
function lockMaterial(color,uniform,tail){
 const mat=new ct({color,roughness:.52,side:_e,vertexColors:true});
 mat.customProgramCacheKey=()=>tail?'dock':'crest';
 mat.onBeforeCompile=s=>{
  s.uniforms.hairWind=uniform;
  s.vertexShader='uniform vec2 hairWind; varying vec2 fiber;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   fiber=uv; float t=hairWind.x;float v=hairWind.y;float k=uv.y;float w=sin(10.*t-6.*k+position.x*9.);
   transformed.z+=k*k*((.011+v*.021)*w+.024*sin(t*4.-k*5.));
   ${tail?`float a=1.19*v+.067*sin(4.*t-k*3.0);vec2 d=transformed.xy-vec2(-1.,1.46);transformed.xy=vec2(-1.,1.46)+mat2(cos(a),-sin(a),sin(a),cos(a))*d;transformed.y+=v*k*.062*w;`:`transformed.x-=v*k*.077;transformed.y+=v*k*(.056+.038*w)+.035*v*sin(k*3.14159);`}`);
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
   normal=normalize(normal*.36+vec3(0.,.65,.73));`);
  s.fragmentShader='varying vec2 fiber;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float str=.5+.5*sin(fiber.x*37.+.7*sin(fiber.y*3.14));
  float split=smoothstep(.04,.25,fiber.y);
  if(min(fiber.x,1.-fiber.x)<split*(.068+.096*str)) discard;
  if(fiber.y>.91+.09*str) discard;
  diffuseColor.rgb*=.47+.69*str;`)
 };return mat
}
function bridle(colors){
 const parts=[],hide=0x291913,hardware=0xb79a65;
 for(const s of [-1,1]){
  const add=(g,x,y,z,c,angle=0)=>parts.push([g,x,y,s*z,angle,c]);
  add(qe(.029,.017,.014),.151,-.079,.115,0x140e0b,-.35);
  add(qe(.0045,.004,.0045),.16,-.074,.128,0xf9eee2);
  add(qe(.037,.016,.009),.417,-.411,.079,0x1b1411,-.77);
  add(rod('lip'+s,[[.294,-.43,.071*s],[.353,-.486,.08*s],[.414,-.543,.062*s]],.004),0,0,0,0x291913);
  add(rod('cheek'+s,[[-.072,.061,.092*s],[-.008,-.064,.131*s],[.091,-.19,.132*s],[.263,-.366,.102*s],[.333,-.458,.098*s]],.0125),0,0,0,hide);
  add(rod('throat'+s,[[-.051,.045,.112*s],[-.09,-.093,.138*s],[-.087,-.227,.123*s],[-.032,-.274,0]],.009),0,0,0,hide);
  add(new Vn(.037,.006,6,20),.333,-.458,.102,hardware);
  add(new ie(.032,.009,.027),.213,-.315,.112,hardware,.73);
  add(new On(.051,18),.002,-.027,.142,colors?.[0]||hide);
  add(new On(.031,18),.002,-.027,.145,colors?.[1]||hardware)
 }
 parts.push([rod('brow',[[.006,-.028,-.138],[.126,.04,-.089],[.155,.054,0],[.126,.04,.089],[.006,-.028,.138]],.016),0,0,0,0,colors?.[0]||hide],
 [rod('noseband',[[.278,-.38,-.105],[.356,-.335,-.08],[.39,-.319,0],[.356,-.335,.08],[.278,-.38,.105]],.014),0,0,0,0,hide]);
 return packed(parts,new ct({vertexColors:true,side:_e,roughness:.4,metalness:.12}))
}
class Leather {
 constructor(){
  const g=new re,idx=[];
  this.p=new Lt(new Float32Array(2*13*4*3),3);
  for(let s=0;s<2;s++)for(let j=0;j<12;j++)for(let i=0;i<4;i++){
   const k=s*52+j*4,m=k+i,n=k+(i+1)%4;idx.push(m,n,n+4,m,n+4,m+4)
  }
  g.setIndex(idx);g.setAttribute('position',this.p);
  this.mesh=new rt(g,new Gn({color:0x493021,side:_e}));this.mesh.frustumCulled=false;
  this.v=new R;this.a=new R;this.b=new R;this.inv=new Ot;
 }
 update(h){
  const rider=h.jockey;
  this.mesh.visible=!!(rider&&!h.riderless&&h.level<2);
  if(!this.mesh.visible)return;
  h.head.updateWorldMatrix(true,false);this.inv.copy(h.root.matrixWorld).invert();
  for(const s of [1,-1]){
   const A=this.a.set(.333,-.458,.102*s).applyMatrix4(h.head.matrixWorld).applyMatrix4(this.inv);
   const B=(s>0?rider.handL:rider.handR).getWorldPosition(this.b).applyMatrix4(this.inv);
   for(let j=0;j<=12;j++){
    const u=j/12,d=4*u*(1-u),p=this.v.lerpVectors(A,B,u);
    p.y-=d*(.012+.082*(1-(rider.pullS||0)));p.z+=s*d*.141;
    let k=(s>0?0:52)+j*4;
    for(const [dy,dz] of [[-1,-1],[1,-1],[1,1],[-1,1]])this.p.setXYZ(k++,p.x,p.y+dy*.0105,p.z+dz*.004)
   }
  }
  this.p.needsUpdate=true;this.mesh.geometry.computeVertexNormals()
 }
}
class RaceHorse {
 root=new Vt;idleT=0;startleT=-10;level=0;riderless=false;sweat=0;
 constructor(h,colors,border,extra){
  const tone=Ws[h.mantello],marks=h.segni.join(' ');
  this.base=new ft(tone.c).multiplyScalar(1.47);
  this.coat=new ct({color:this.base,vertexColors:true,roughness:.63,map:art.coat||null,normalMap:art.nap||null,roughnessMap:art.gloss||null});
  this.coat.normalScale.set(.38,.38);
  const flags=[+marks.includes('lista'),+marks.includes('stella'),+marks.includes('anteriore'),marks.includes('due balzane')?2:+marks.includes('posteriore')];
  this.coat.onBeforeCompile=s=>{
   s.uniforms.markings={value:flags};s.uniforms.pale={value:h.mantello===4||h.mantello===6?1:0};
   s.vertexShader='varying vec3 restP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrestP=position;');
   s.fragmentShader='varying vec3 restP;uniform vec4 markings;uniform float pale;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 p=restP;
   float fadeH=1.-smoothstep(.096,.12,p.y);
   float leg=p.x>0.?markings.z*step(0.,p.z):step(.5,markings.w)*max(step(p.z,0.),step(1.5,markings.w));
   float white=leg*(1.-smoothstep(.33,.352,p.y+.019*sin(80.*p.x)));
   if(p.x>1.3&&p.x+.76*p.y>2.868){
    white+=markings.x*(1.-smoothstep(.023,.037,abs(p.z+.006*sin(41.*p.x))));
    white+=markings.y*(1.-smoothstep(.032,.044,length(vec2(p.z,p.y-1.973))));
   }
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.69,.645,.57),min(1.,white));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.036,.029,.022),fadeH);
   float shoulder=length((p.xy-vec2(.48,1.31))*vec2(4.5,2.77)+vec2((p.y-1.31)*1.6,0.));
   float thigh=length((p.xy-vec2(-.727,1.308))*vec2(3.43,2.91)-vec2((p.y-1.308)*.93,0.));
   float volumes=smoothstep(.11,.29,abs(p.z))*(.21*cos(min(3.14,shoulder*2.7))+.21*cos(min(3.14,thigh*2.7))+.32);
   diffuseColor.rgb*=.86+volumes+.21*smoothstep(.95,1.6,p.y);
   diffuseColor.rgb*=1.+pale*.043*sin(56.*p.y+sin(p.x*45.))*sin(p.x*64.);
   `).replace('#include <opaque_fragment>',`outgoingLight+=vec3(.052,.042,.032)*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.8);
   #include <opaque_fragment>`)
  };
  this.skin=skeleton(art.horse,['Equus'],this.coat);this.b=this.skin.bones;
  this.body=this.b.Trunk;this.neck=this.b.Neck;this.head=this.b.Poll;
  this.root.scale.set(.96+h.falcata*.04+h.id*53%7/100,.95+h.id*37%11/100,.94+h.tenuta*.1);
  this.root.add(this.skin.root,zx());this.wind={value:new st};
  this.mane=Ut(Pe('crestHair',()=>hair(false)),lockMaterial(tone.crin,this.wind,false),-.55,-1.43,0);
  this.tail=Ut(Pe('dockHair',()=>hair(true)),lockMaterial(tone.crin,this.wind,true));
  this.part=Ut(Pe("maneRoot",()=>rod("maneLine",[[-.177,.271,0],[-.016,.299,0],[.111,.427,0],[.252,.564,0],[.39,.664,0],[.596,.724,0]],.011,36)),new ct({color:new ft(tone.crin).multiplyScalar(.47),roughness:.7,normalMap:art.nap||null}));
  this.neck.add(this.mane,this.part);this.body.add(this.tail);this.gear=bridle(colors);this.head.add(this.gear);
  this.leather=new Leather;this.root.add(this.leather.mesh);
  if(colors){this.jockey=new Qi(colors,border,extra);this.body.add(this.jockey.root);this.jockey.root.position.set(.065,1.57,0)}
  this.idleT=h.id*.561;this.hoof=new R;
  this.contactW=[0,0,0,0];this.lockOn=[0,0,0,0];this.lockW=[0,0,0,0];this.lockP=[0,1,2,3].map(()=>new R);
  this.ikH=new R;this.ikU=new R;this.ikT=new R;this.ikQ=new wi;this.ikZ=new R(0,0,1);
  this.shortTail=Ut(Pe("tailDistance",()=>rod("tailDistanceLine",[[-1,1.46,0],[-1.12,1,0],[-1.14,.47,0]],.069,6)),this.part.material);
  this.body.add(this.shortTail);this.shortTail.visible=false;
 }
 choose(camera,focus,cam){
  let d=camera.position.distanceTo(this.root.position)*Math.tan(camera.fov*Math.PI/360)*1.76;
  const a=[6,8,11,15,20][art.quality],b=a*3.2;
  let next=d<a*(this.level===0?1.12:.9)?0:d<b*(this.level===1?1.11:.92)?1:2;
  if(focus&&['soggettiva','spalla','zoccoli'].includes(cam))next=0;
  this.part.visible=next!==0; if(this.level!==next){this.level=next;this.skin.lod(next);this.gear.visible=next!==2;this.mane.visible=next!==2;this.shortTail.visible=next===2;this.tail.visible=next!==2;this.jockey?.lod?.(next)}
 }
 release(){
  this.gear.geometry.dispose();this.leather.mesh.geometry.dispose();
  const materials=new Set(),bones=new Set();
  this.root.traverse(m=>{if(m.material)materials.add(m.material);if(m.skeleton)bones.add(m.skeleton)});
  for(const s of bones)s.dispose();
  for(const m of materials){if(m.map?.isCanvasTexture)m.map.dispose();m.dispose()}
 }
 // Appoggio dello zoccolo: durante la fase di contatto lo zoccolo resta fermo al suolo e l'arto ruota attorno alla spalla/anca.
 // Solo grafica: non legge ne' modifica lo stato della corsa.
 plant(dt){
  if(this.level===2||this.riderless&&this.fallen)return;
  this.root.updateMatrixWorld(true);
  const k=1-Math.exp(-dt*28),H=this.ikH,U=this.ikU,T=this.ikT;
  for(let i=0;i<4;i++){
   const up=this.b['Upper'+i],fet=this.b['Pastern'+i],par=up.parent;
   H.set(.064,-.21,0).applyMatrix4(fet.matrixWorld);
   const ground=H.y-this.root.position.y<.07,w=this.contactW[i];
   if(this.lockOn[i]){
    if(w<.45||H.distanceToSquared(this.lockP[i])>.36)this.lockOn[i]=0
   }else if(w>.6&&ground){this.lockOn[i]=1;this.lockP[i].copy(H)}
   this.lockW[i]+=(this.lockOn[i]-this.lockW[i])*k;
   if(this.lockW[i]<.01)continue;
   up.getWorldPosition(U);par.worldToLocal(U);par.worldToLocal(H);T.copy(this.lockP[i]);par.worldToLocal(T);
   const da=Math.atan2(T.y-U.y,T.x-U.x)-Math.atan2(H.y-U.y,H.x-U.x);
   const d=Ar.clamp(Math.atan2(Math.sin(da),Math.cos(da)),-.45,.45)*this.lockW[i];
   const r=Ar.clamp(Math.hypot(T.x-U.x,T.y-U.y)/Math.max(.2,Math.hypot(H.x-U.x,H.y-U.y)),.82,1.12);
   up.quaternion.premultiply(this.ikQ.setFromAxisAngle(this.ikZ,d));up.scale.y*=1+(r-1)*this.lockW[i];up.updateMatrixWorld(true)
  }
 }
 place(x,y,z,angle){this.root.position.set(x,y,z);this.root.rotation.y=-angle}
 startle(){if(this.idleT-this.startleT>2)this.startleT=this.idleT}
 pose(speed,phase,turn,nervous,dt,tired=0){
  speed=Math.abs(speed);const t=this.idleT+=dt,step=phase*Th,v=blend(.08,1.04,speed),trot=blend(2.05,3.2,speed),run=blend(4.5,6.85,speed),fast=blend(9,16,speed);
  const hop=blend(0,.27,t-this.startleT)*(1-blend(.27,1.06,t-this.startleT)),pitch=run*.057*Math.sin(step-1.14)+.012*v*Math.sin(step*2);
  this.wind.value.set(t,run*.63+fast*.37);
  this.skin.sample('Passo',phase);this.skin.sample('Trotto',phase,trot);this.skin.sample('Galoppo',phase,run);this.skin.sample('Allungo',phase,fast);
  this.body.rotation.set(Ar.clamp(-speed*speed*turn*.05,-.2,.2),0,pitch+.075*hop);
  this.body.position.y=.008*Math.sin(2*t)*(1-v)+v*(.028*Math.cos(2*step)+run*.041*Math.cos(step-.9))+.046*hop;
  this.body.updateMatrix();
  for(let i=0;i<4;i++){
   const up=this.b['Upper'+i],knee=this.b['Knee'+i],fet=this.b['Pastern'+i];
   for(const b of [up,knee,fet])b.rotation.z*=v;
   const contact=(off,span)=>{let u=(phase+1-off)%1;return 1-blend(span,span+.11,u)+blend(.91,1,u)};
   let w=Ar.lerp(contact([.25,.75,0,.5][i],.61),contact([.5,0,0,.5][i],.425),trot);
   w=Ar.lerp(w,contact([.48,.38,.1,0][i],.30-.08*fast),run);
   up.scale.y=1;up.updateMatrix();knee.updateMatrix();fet.updateMatrix();
   const foot=this.hoof.set(.064,0-.21,0).applyMatrix4(fet.matrix).applyMatrix4(knee.matrix).applyMatrix4(up.matrix).applyMatrix4(this.body.matrix);
   up.scale.y=1+Ar.clamp((foot.y-.005)/Math.max(.7,up.position.y-foot.y),-.15,.31)*(foot.y<0?1:1-v+v*w);
   this.contactW[i]=w
  }
  this.plant(dt);
  this.neck.rotation.set(0,.16*(1-v)*Math.sin(t*.92)+.014*Math.sin(t*1.9),-.297*run-pitch*1.32+.045*Math.sin(step+.5)*v+.032*Math.sin(2*t)*(1-v));
  this.skin.sample('Curva',.5,Math.min(.88,Math.abs(turn)*14));if(turn<0)this.neck.rotation.y*=-1;
  this.skin.sample('Scarto',.5,hop);
  this.head.rotation.z=.24*run-.23*hop+.038*Math.sin(t*6)*nervous;
  for(const s of [-1,1])this.b['Ear'+s].rotation.set(s*(.165+.16*Math.sin(t*2+s)),0,.16+.55*nervous+.083*Math.sin(t*2.7+s));
  this.sweat+=(tired-this.sweat)*Math.min(1,dt*.35);
  this.coat.color.copy(this.base).multiplyScalar(1-.34*this.sweat);this.coat.roughness=.63-.249*this.sweat;
  if(this.jockey&&!this.riderless){this.jockey.ctl=this.ctl;this.jockey.pose(run,step,pitch,speed,dt)}
  this.leather.update(this)
 }
}
