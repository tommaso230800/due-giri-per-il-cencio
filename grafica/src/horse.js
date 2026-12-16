// quota del terreno fuori pista (scuderie, discesa, spiazzo), impostata dalla scena della Buca
let groundHook=null;
// Comb adjoining locks along the crest. Each tapered lock has solid roots and a fringed tip.
function hair(tail,fine=true){
 const rng=new oe(tail?1709:1108),p=[],uv=[],indices=[],col=[];
 const profile=[1.696,1.699,1.703,1.712,1.721,1.744,1.775,1.809,1.849,1.885,1.923,1.963,1.995,2.025,2.053,2.078,2.1,2.131,2.149,2.157,2.16];
 function crest(x){
  const u=Ar.clamp((x-.36)*25,0,19.999),k=Math.floor(u);
  return Ar.lerp(profile[k],profile[k+1],u-k)
 }
 const count=tail?(fine?69:20):(fine?263:54),steps=fine?10:6;
 for(let j=0;j<count;j++){
  const t=(j+.75*rng.next())/count,s=rng.next()<.666?1:-1,fly=fine&&j%4===1;
  const seed=rng.range(-1,1),curl=rng.range(0,6.28),hue=rng.range(.37,1.8);
  const x0=.435+.716*t,drift=rng.range(.098,.257),len=rng.range(.098,.207)*(s===1?1:.64);
  const half=(fly?.0013:(tail?.022:.009))*(fine?1:1.75);
  const angle=rng.range(0,6.28),r=Math.sqrt(rng.next());
  for(let i=0;i<=steps;i++){
   const k=i/steps,u=k*k,idx=p.length/3,sw=Math.sin(k*Math.PI),wiggle=Math.sin(6*k+curl);
   const width=half*(1-.924*u);
   const dx=drift*(.2*k+.8*u),reach=len*(.55*k+u*.45);
   const x=tail?-1.012-.153*(1-Math.exp(-4.3*k))-.032*sw+(.031+k*.036)*r*Math.cos(angle)+wiggle*.019*k:x0-dx+.017*k*wiggle;
   const y=tail?1.488-(.91+t*.336)*k:crest(x)+.004+(.037+.025*seed+(fly?.06:0))*sw-reach+.004*wiggle;
   const z=tail?(.045+.069*k)*r*Math.sin(angle)+.013*wiggle*k:seed*.021+s*(.001+.134*Math.pow(k,1.04)*Math.pow(len/.167,.43)+.026*sw+.028*k+.029*wiggle*k);
   for(const a of [-1,1]){
    p.push(x+width*a*(tail?Math.cos(curl):1),y+(tail?0:a*width*.671),z+(tail?Math.sin(curl)*width*a:width*a*(.47+.79*seed)));
    uv.push(((j%8)+.5+.484*a)/8,1.-k);
    const m=hue*(.49+.58*k);col.push(m,m,m)
   }
   if(i<steps)indices.push(idx,idx+1,idx+2,idx+2,idx+1,idx+3)
  }
 }
 const g=new re;g.setAttribute('position',new Lt(p,3));g.setAttribute('color',new Lt(col,3));g.setAttribute('uv',new Lt(uv,2));g.setIndex(indices);g.computeVertexNormals();return g
}
// A low-cost set of fibre masks with real mip coverage for close range and television angles.
function combMask(){
 const [c,g]=qn(512,512),rng=new oe(632);
 g.clearRect(0,0,512,512);
 for(let slot=0;slot<8;slot++){
  g.save();g.beginPath();g.rect(slot*64,0,64,512);g.clip();
  for(let n=0;n<51;n++){
   const k=rng.next(),mid=(k-.5)*53,curl=rng.range(-10,10);
   const v=Math.floor(rng.range(121,251)),extent=rng.range(330,552);
   g.strokeStyle='rgb('+v+','+v+','+v+')';g.lineWidth=rng.range(1.1,2.7);
   const x0=slot*64+32;
   g.beginPath();g.moveTo(x0+.57*mid,-3);
   g.bezierCurveTo(x0+mid+curl,100,x0+mid*.86-curl,251,x0+mid+rng.range(-6,6),extent);g.stroke()
  }
  g.restore()
 }
 const map=new ze(c);map.anisotropy=2;
 return map
}
let fiberAtlas;
function lockMaterial(color,uniform,tail){
 const mat=new ct({color:new ft(color).multiplyScalar(.79),map:fiberAtlas??=combMask(),roughness:.74,side:_e,vertexColors:true,alphaTest:.17});
 mat.alphaToCoverage=false;
 mat.customProgramCacheKey=()=>tail?'dock2':'crest2';
 mat.onBeforeCompile=s=>{
  s.uniforms.hairWind=uniform;
  s.vertexShader='uniform vec2 hairWind; varying vec2 fiber;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   fiber=vec2(fract(uv.x*8.),1.-uv.y); float t=hairWind.x;float v=hairWind.y;float k=fiber.y;float w=sin(10.*t-5.*k+position.x*9.);
   transformed.z+=k*k*((.009+v*.025)*w+.024*sin(t*4.-k*5.));
   ${tail?`float a=1.19*v+.067*sin(4.*t-k*3.0);vec2 d=transformed.xy-vec2(-1.,1.46);transformed.xy=vec2(-1.,1.46)+mat2(cos(a),-sin(a),sin(a),cos(a))*d;transformed.y+=v*k*.062*w;`:`transformed.x-=v*k*(.135+.026*w);transformed.y+=v*k*(.05+.039*w)+.021*v*sin(k*3.14159);
   transformed.z*=1.-.52*v*k; transformed.z+=v*k*.05*sin(14.*position.x+2.7*t-7.*k)+.026*v*sin(8.*position.x+t*3.1)*sin(3.14*k);`}`);
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
   normal=normalize(normal*.41+vec3(0.,.75,.48));`);
  s.fragmentShader='varying vec2 fiber;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float strand=fiber.x*57.+.86*sin(fiber.y*7.7+fiber.x*8.);
   float str=.5+.5*sin(strand);
   float tips=smoothstep(.38,1.,fiber.y);
   diffuseColor.a*=1.-tips*.51;
   diffuseColor.rgb*=.55+.81*mix(str,.52,smoothstep(.1,5.,fwidth(strand)));`)
 };return mat
}
function bridle(colors,crin){
 const parts=[],hide=0x382119,hardware=0xc49b5b;
 for(const s of [-1,1]){
  const add=(g,x,y,z,c,angle=0)=>parts.push([g,x,y,s*z,angle,c]);
  const tube=(name,p,rad,c,n=12)=>add(rod('tack2'+name+s,p.map(([x,y,z])=>[x,y,s*z]),rad,n),0,0,0,c);
  // Eye socket, limbus, iris and upper and lower lid.
  add(qe(.031,.017,.014),.15,-.08,.114,0x231711,-.285);
  add(qe(.014,.013,.004),.155,-.081,.125,0x553320,-.3);
  add(qe(.0148,.007,.0031),.157,-.08,.127,0x0d0a08,-.29);
  add(qe(.008,.0029,.0019),.16,-.075,.129,0xb4c9d2,-.25);
  add(qe(.0016,.0016,.0012),.146,-.076,.13,0xe9f0e9);
  tube('lid',[[.114,-.065,.126],[.134,-.06,.132],[.16,-.065,.131],[.179,-.084,.12],[.182,-.092,.111]],.0057,0x321f18);
  tube('lidBottom',[[.119,-.066,.118],[.143,-.094,.124],[.164,-.098,.124],[.181,-.092,.113]],.0033,0x382620);
  add(qe(.035,.015,.008),.421,-.407,.087,0x171317,-.881);
  tube('noseLip',[[.393,-.388,.09],[.406,-.378,.095],[.428,-.391,.095],[.446,-.422,.089]],.0048,0x3e2920);
  tube('lip',[[.294,-.43,.071],[.353,-.486,.079],[.402,-.536,.047]],.0038,0x1d1410);
  const cheek=[[-.049,.077,.089],[-.008,-.064,.138],[.085,-.189,.139],[.192,-.294,.113],[.265,-.371,.098],[.333,-.458,.103]];
  tube('cheek',cheek,.0125,hide);
  tube('seam',cheek.map(([x,y,z])=>[x-.004,y-.004,z+.0095]),.00095,0xb5996c);
  tube('throat',[[-.047,.048,.118],[-.073,-.097,.151],[-.067,-.202,.146],[-.001,-.256,.06],[.026,-.259,0]],.009,hide);
  tube('loop',[[.244,-.346,.111],[.271,-.366,.102],[.295,-.424,.108],[.327,-.438,.107]],.005,hide);
  add(new Vn(.037,.0056,7,24),.333,-.458,.109,hardware);
  add(new Vn(.0124,.0029,5,12),.219,-.32,.118,hardware);
  add(new ie(.032,.009,.023),.209,-.31,.114,hardware,.73);
  for(let i=0;i<4;i++)add(new On(.0022,7),.136+i*.015,-.241-i*.015,.141-i*.004,0x0c0907);
  add(qe(.041,.045,.009),.002,-.027,.144,colors?.[0]||hide);
  add(new Vn(.038,.0024,4,19),.002,-.027,.15,hardware);
  add(qe(.027,.027,.005),.002,-.027,.154,colors?.[1]||hardware);
  add(qe(.009,.009,.005),.002,-.027,.161,hardware)
 }
 parts.push([rod('brow2',[[.006,-.028,-.138],[.126,.04,-.089],[.155,.054,0],[.126,.04,.089],[.006,-.028,.138]],.016),0,0,0,0,colors?.[0]||hide],
 [rod('edge2',[[.01,-.023,-.15],[.134,.05,-.094],[.162,.064,0],[.134,.05,.094],[.01,-.023,.15]],.0021),0,0,0,0,hardware],
 [rod('noseband2',[[.246,-.369,-.102],[.346,-.334,-.09],[.394,-.317,0],[.346,-.334,.09],[.246,-.369,.102]],.014),0,0,0,0,hide],
 [rod('nosestitch',[[.251,-.363,-.111],[.355,-.33,-.099],[.405,-.31,0],[.355,-.33,.099],[.251,-.363,.111]],.0013),0,0,0,0,0xb19976]);
 const fore=new oe(99);
 for(let i=0;i<18;i++){
  const t=fore.range(-.035,.035),tip=fore.range(.013,.041);
  const piece=rod("forelock2"+i,[[.007,.102,t],[.055,.128,t*.6],[.104,.126,t-.012],[.142,tip+.055,t+.01],[.153,tip+.024,t+.016]],fore.range(.0012,.0038),7);
  parts.push([piece,0,0,0,0,new ft(crin).multiplyScalar(fore.range(.39,1.03))])
 }
 const mat=new ct({vertexColors:true,side:_e,roughness:.42,metalness:.09});
 mat.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
  roughnessFactor = vColor.r>.49 && vColor.g>.24?.251:.494;`)};
 return packed(parts,mat)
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
// The scene's contact plane is invariant in local metres. No writes to the race model.
function hoofPatch(){
 const g=new re,p=new Lt(new Float32Array(4*4*3),3),uv=[],idx=[];
 for(let i=0;i<16;i+=4){idx.push(i,i+1,i+2,i+1,i+2,i+3);uv.push(-1,-1,1,-1,-1,1,1,1)}
 g.setIndex(idx);g.setAttribute('position',p);g.setAttribute('uv',new Lt(uv,2));
 const m=new ee({transparent:true,side:_e,depthWrite:false,
  vertexShader:'varying vec2 t;void main(){t=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 t;void main(){float a=max(0.,1.-dot(t,t));gl_FragColor=vec4(.047,.031,.023,a*a*.71);}'});
 const mesh=new rt(g,m);mesh.frustumCulled=false;return mesh
}
function gaitContact(phase,offset,span,fade){
 const x=(phase-offset+1.23)%1-.23;
 return blend(-fade,0,x)*(1-blend(span,span+fade,x))
}
class Limb {
 constructor(skin,i){
  const bone=skin.bones;
  this.upper=bone['Upper'+i];this.knee=bone['Knee'+i];this.fet=bone['Pastern'+i];
  this.a=this.knee.position.clone();this.b=this.fet.position.clone();this.origin=this.upper.position.clone();
  this.len1=this.a.length();this.len2=this.b.length();this.angle1=Math.atan2(this.a.x,-this.a.y);this.angle2=Math.atan2(this.b.x,-this.b.y);
  this.cx=this.origin.x+this.a.x+this.b.x+.062;
  this.i=i;this.tip=new R
 }
 position(body){
  this.upper.updateMatrix();this.knee.updateMatrix();this.fet.updateMatrix();
  return this.tip.set(.062,-.21,0).applyMatrix4(this.fet.matrix).applyMatrix4(this.knee.matrix).applyMatrix4(this.upper.matrix).applyMatrix4(body.matrix)
 }
 solve(h,speed,phase,v,trot,run,fast,hop){
  const {i,upper,knee,fet,a,b,origin}=this,body=h.body,roll=body.rotation.x,pitch=body.rotation.z;
  upper.position.copy(origin);knee.position.copy(a);fet.position.copy(b);
  upper.rotation.z*=v;knee.rotation.z*=v;fet.rotation.z*=v;
  const cadence=speed<.15?.15:speed<2.6?.55+.25*speed:speed<5.5?1.25+.1*speed:1.7+.03*speed;
  const stride=speed*h.falcata/(cadence*h.root.scale.x);
  const walkSpan=Math.min(.59,.84/Math.max(.06,stride)),trotSpan=Math.min(.412,.98/Math.max(.1,stride)),runSpan=Math.min(.273,1.04/Math.max(.1,stride));
  const wa=[.25,.75,0,.5][i],tr=[0,.5,.5,0][i],ga=[.48,.38,.1,0][i];
  const w0=(1-trot)*gaitContact(phase,wa,walkSpan,.092),w1=trot*(1-run)*gaitContact(phase,tr,trotSpan,.081),w2=run*gaitContact(phase,ga,runSpan,.114);
  const onGround=Math.min(1,w0+w1+w2),weight=v*onGround*(1-hop);
  if(weight>.0001){
   const dist=(o,span)=>span*.5-Ar.clamp((phase-o+1.23)%1-.23,-.025,span+.025);
   const shift=Ar.clamp(stride*(w0*dist(wa,walkSpan)+w1*dist(tr,trotSpan)+w2*dist(ga,runSpan))/onGround,-.61,.61);
   const heel=.026*Math.sin(shift*5.7),g=this.cx+shift;
   const fy=(.003-body.position.y+Math.sin(roll)*origin.z)/Math.cos(roll);
   const dx=Math.cos(pitch)*g+Math.sin(pitch)*fy-origin.x-.062;
   const dy=Math.sin(pitch)*g-Math.cos(pitch)*fy+origin.y-.207+heel;
   const d=Math.hypot(dx,dy),extension=Ar.clamp(d/(this.len1+this.len2-.002),1,1.149);
   const l1=this.len1*extension,l2=this.len2*extension;
   const flex=Math.acos(Ar.clamp((d*d-l1*l1-l2*l2)/(2*l1*l2),-.999,.999))*(i<2?-1:1);
   const u=Math.atan2(dx,dy)-Math.atan2(l2*Math.sin(flex),l1+l2*Math.cos(flex))-this.angle1;
   const k=flex+this.angle1-this.angle2;
   upper.rotation.z=Ar.lerp(upper.rotation.z,u,weight);
   knee.rotation.z=Ar.lerp(knee.rotation.z,k,weight);
   fet.rotation.z=Ar.lerp(fet.rotation.z,-u-k-pitch,weight);
   knee.position.multiplyScalar(Ar.lerp(1,extension,weight));fet.position.multiplyScalar(Ar.lerp(1,extension,weight))
  }
  const foot=this.position(body),corr=Ar.clamp(.003-foot.y,-.086,.16)*(foot.y<.003?1:weight+1-v);
  if(Math.abs(corr)>.0001){upper.position.y+=corr/(Math.cos(pitch)*Math.cos(roll));this.position(body)}
  if(h.contact.visible){
   const data=h.contact.geometry.attributes.position,f=1-blend(.013,.207,foot.y);
   const rx=.186*f,rz=.14*f;
   for(let j=0;j<4;j++)data.setXYZ(i*4+j,foot.x+((j&1)?rx:-rx),.011,foot.z+(j<2?rz:-rz))
  }
 }
}
class RaceHorse {
 root=new Vt;idleT=0;startleT=-10;level=0;riderless=false;sweat=0;
 constructor(h,colors,border,extra){
  const tone=Ws[h.mantello],marks=h.segni.join(' ');
  this.base=new ft(tone.c).multiplyScalar(1.65);
  this.coat=new ct({color:this.base,vertexColors:true,roughness:.63,map:art.coat||null,normalMap:art.nap||null,roughnessMap:art.gloss||null});
  this.coat.normalScale.set(.305,.305);
  const flags=[+marks.includes('lista'),+marks.includes('stella'),+marks.includes('anteriore'),marks.includes('due balzane')?2:+marks.includes('posteriore')];
  const hRidden=this.ridden={value:colors?1:0};
  this.coat.onBeforeCompile=s=>{
   s.uniforms.ridden=hRidden;s.uniforms.markings={value:flags};s.uniforms.pale={value:h.mantello===4||h.mantello===6?1:0};
   s.vertexShader='varying vec3 restP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrestP=position;');
   s.fragmentShader='varying vec3 restP;uniform vec4 markings;uniform float pale;uniform float ridden;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 p=restP;
   float n=.782;
   #ifdef USE_MAP
    n=texture2D(map,vMapUv).g;
   #endif
   float hairGrain=(n-.782)*.37;
   float edgeFade=p.y+hairGrain*.076;
   float fadeH=1.-smoothstep(.096,.117,edgeFade);
   float leg=p.x>0.?markings.z*step(0.,p.z):step(.5,markings.w)*max(step(p.z,0.),step(1.5,markings.w));
   float white=leg*(1.-smoothstep(.329,.352,edgeFade+.019*sin(80.*p.x)));
   if(p.x>1.3&&p.x+.76*p.y>2.868){
    white+=markings.x*(1.-smoothstep(.023,.037,abs(p.z+.006*sin(41.*p.x))+hairGrain*.031));
    white+=markings.y*(1.-smoothstep(.032,.044,length(vec2(p.z,p.y-1.973))));
   }
   vec2 xy=p.xy;
   float shoulder=length((xy-vec2(.48,1.31))*vec2(4.5,2.77)+vec2((p.y-1.31)*1.6,0.));
   float thigh=length((xy-vec2(-.727,1.308))*vec2(3.43,2.91)-vec2((p.y-1.308)*.93,0.));
   float volumes=smoothstep(.11,.29,abs(p.z))*(.21*cos(min(3.14,shoulder*2.7))+.21*cos(min(3.14,thigh*2.7))+.32);
   diffuseColor.rgb*=.91+volumes+.19*smoothstep(.95,1.6,p.y);
   float poll=length((xy-vec2(1.33,1.956))*vec2(12.,17.));
   float muzzle=smoothstep(-.163,-.016,p.x-p.y+.04*hairGrain)*smoothstep(1.38,1.52,p.x);
   float underJaw=1.-smoothstep(0.,1.,length((xy-vec2(1.235,1.83))*vec2(6.,9.)));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.039,.032,.029)*(1.+hairGrain),muzzle*.895);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.026,.015,.013),.66*(1.-smoothstep(.1,.85,poll)));
   diffuseColor.rgb*=1.-underJaw*.25;
   diffuseColor.rgb*=1.-.56*smoothstep(2.093,2.236,p.y);
   float underMane=smoothstep(.44,.67,p.x)*(1.-smoothstep(1.068,1.176,p.x))*(1.-smoothstep(.05,.138,abs(p.z)))*smoothstep(.98,1.214,p.y-p.x*.869);
   diffuseColor.rgb*=1.-underMane*.67;
   vec2 underLeg=xy-vec2(.204,1.39);
   float legDistance=length(vec2(dot(underLeg,vec2(.758,.65))*7.,dot(underLeg,vec2(-.65,.758))*3.4));
   float saddleContact=1.-smoothstep(.06,1.08,legDistance);
   float bootContact=1.-smoothstep(.0,1.04,length((xy-vec2(.23,1.017))*vec2(7.5,4.7)));
   diffuseColor.rgb*=1.-ridden*min(.68,.57*saddleContact+.37*bootContact);


   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.681,.625,.539)*(1.+hairGrain),min(1.,white));
   float grain=.8+.24*(.5+.5*sin(p.z*675.+.7*sin(p.x*190.)+27.*p.y));
   diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.019,.017,.016),vec3(.109,.087,.067),smoothstep(.008,.088,p.y))*grain,fadeH);
   diffuseColor.rgb*=1.+pale*.07*sin(56.*p.y+sin(p.x*45.))*sin(p.x*64.);
   `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    roughnessFactor=clamp(roughnessFactor+.081*muzzle+.051*underMane+.038*abs(hairGrain),.293,.775);
   `).replace('#include <opaque_fragment>',`
   float grazing=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.8);
   outgoingLight+=vec3(.083,.070,.057)*grazing*(.83+hairGrain);
   #include <opaque_fragment>`)
  };
  this.skin=skeleton(art.horse,['Equus'],this.coat);this.b=this.skin.bones;
  this.body=this.b.Trunk;this.neck=this.b.Neck;this.head=this.b.Poll;
  // -4%: garrese 1,57-1,70 m (media 1,64), come gli anglo-arabi da Palio (design/mezzosangue)
  const k=.96;this.root.scale.set(k*(.96+h.falcata*.04+h.id*53%7/100),k*(.95+h.id*37%11*.008),k*(.94+h.tenuta*.1));
  this.root.add(this.skin.root,zx());this.wind={value:new st};
  this.mane=Ut(Pe('crestHair',()=>hair(false)),lockMaterial(tone.crin,this.wind,false),-.55,-1.43,0);
  this.tail=Ut(Pe('dockHair',()=>hair(true)),lockMaterial(tone.crin,this.wind,true));
  this.part=Ut(Pe("maneRoot",()=>rod("maneLine",[[-.177,.271,0],[-.016,.299,0],[.111,.427,0],[.252,.564,0],[.39,.664,0],[.596,.724,0]],.011,36)),new ct({color:new ft(tone.crin).multiplyScalar(.47),roughness:.7,normalMap:art.nap||null}));
  this.neck.add(this.mane,this.part);this.body.add(this.tail);this.gear=bridle(colors,tone.crin);this.head.add(this.gear);
  this.leather=new Leather;this.root.add(this.leather.mesh);
  if(colors){this.jockey=new Qi(colors,border,extra);this.body.add(this.jockey.root);this.jockey.root.position.set(.065,1.57,0)}
  this.idleT=h.id*.561;this.falcata=h.falcata;this.contact=hoofPatch();this.root.add(this.contact);
  this.limbs=[0,1,2,3].map(i=>new Limb(this.skin,i));
  this.shortTail=Ut(Pe("tailDistance",()=>rod("tailDistanceLine",[[-1,1.46,0],[-1.12,1,0],[-1.14,.47,0]],.069,6)),this.part.material);
  this.body.add(this.shortTail);this.shortTail.visible=false;
 }
 choose(camera,focus,cam){
  let d=camera.position.distanceTo(this.root.position)*Math.tan(camera.fov*Math.PI/360)*1.76;
  const a=[6,8,11,15,20][art.quality],b=a*3.2;
  let next=d<a*(this.level===0?1.12:.9)?0:d<b*(this.level===1?1.11:.92)?1:2;
  if(focus&&['soggettiva','spalla','zoccoli'].includes(cam))next=0;
  this.contact.visible=next===0;this.part.visible=next===2; if(this.level!==next){this.mane.geometry=next===0?Pe('crestHair',()=>hair(false)):Pe('crestMid',()=>hair(false,false));this.tail.geometry=next===0?Pe('dockHair',()=>hair(true)):Pe('dockMid',()=>hair(true,false));this.level=next;this.skin.lod(next);this.gear.visible=next!==2;this.mane.visible=next!==2;this.shortTail.visible=next===2;this.tail.visible=next!==2;this.jockey?.lod?.(next)}
 }
 release(){
  this.contact.geometry.dispose();this.gear.geometry.dispose();this.leather.mesh.geometry.dispose();
  const materials=new Set(),bones=new Set();
  this.root.traverse(m=>{if(m.material)materials.add(m.material);if(m.skeleton)bones.add(m.skeleton)});
  for(const s of bones)s.dispose();
  for(const m of materials){if(m.map?.isCanvasTexture&&m.map!==fiberAtlas)m.map.dispose();m.dispose()}
 }
 place(x,y,z,angle){this.root.position.set(x,groundHook?groundHook(x,z):y,z);this.root.rotation.y=-angle}
 startle(){if(this.idleT-this.startleT>2)this.startleT=this.idleT}
 pose(speed,phase,turn,nervous,dt,tired=0){
  speed=Math.abs(speed);const t=this.idleT+=dt,step=phase*Th,v=blend(.08,1.04,speed),trot=blend(2.05,3.2,speed),run=blend(4.5,6.85,speed),fast=blend(9,16,speed);
  const hop=blend(0,.27,t-this.startleT)*(1-blend(.27,1.06,t-this.startleT)),pitch=run*.052*Math.sin(step+.84)+.012*v*Math.sin(step*2);
  this.ridden.value=(this.jockey&&!this.riderless)?1:0;this.wind.value.set(t,run*.63+fast*.37);
  this.skin.sample('Passo',phase);this.skin.sample('Trotto',phase,trot);this.skin.sample('Galoppo',phase,run);this.skin.sample('Allungo',phase,fast);
  this.body.rotation.set(Ar.clamp(-speed*speed*turn*.05,-.2,.2),0,pitch+.075*hop);
  this.body.position.y=.008*Math.sin(2*t)*(1-v)+v*((.014+.014*run)*Math.cos(2*step+1.52)-.017-.011*run+run*.012*Math.cos(step+.1))+.046*hop;
  this.body.updateMatrix();
  for(const leg of this.limbs)leg.solve(this,speed,phase,v,trot,run,fast,hop);
  if(this.contact.visible)this.contact.geometry.attributes.position.needsUpdate=true;
  this.neck.rotation.set(0,.16*(1-v)*Math.sin(t*.92)+.014*Math.sin(t*1.9),-.332*run-pitch*1.25+.045*Math.sin(step+.5)*v+.032*Math.sin(2*t)*(1-v));
  this.skin.sample('Curva',.5,Math.min(.88,Math.abs(turn)*14));if(turn<0)this.neck.rotation.y*=-1;
  this.skin.sample('Scarto',.5,hop);
  this.head.rotation.z=.318*run-.23*hop+.026*Math.sin(t*6)*nervous+.016*Math.sin(t*2.6);
  for(const s of [-1,1])this.b['Ear'+s].rotation.set(s*(.165+.16*Math.sin(t*2+s)),0,.16+.55*nervous+.083*Math.sin(t*2.7+s));
  this.sweat+=(tired-this.sweat)*Math.min(1,dt*.35);
  this.coat.color.copy(this.base).multiplyScalar(1-.34*this.sweat);this.coat.roughness=.704-.225*this.sweat;
  if(this.jockey&&!this.riderless){this.jockey.ctl=this.ctl;this.jockey.pose(run,step,pitch,speed,dt)}
  this.leather.update(this)
 }
}
