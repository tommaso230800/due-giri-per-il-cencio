class RaceJockey {
 constructor(colors,border){
  const c0=new ft(colors[0]),c1=new ft(colors[1]);
  const m=new ct({vertexColors:true,roughness:.72,map:Ur(colors,border)});
  this.pov={value:0};
  m.onBeforeCompile=s=>{
   s.uniforms.pov=this.pov;
   s.vertexShader='uniform float pov;\n'+s.vertexShader.replace('#include <skinning_vertex>',`#include <skinning_vertex>
    float sleeve=smoothstep(.04,.391,position.y);
    transformed.y-=pov*sleeve*.578;
    transformed.z+=pov*sign(position.z)*(.095*sleeve);
   `);
   s.uniforms.silkA={value:c0};s.uniforms.silkB={value:c1};
   s.fragmentShader='uniform vec3 silkA;uniform vec3 silkB;\n'+s.fragmentShader.replace('#include <map_fragment>','').replace('#include <color_fragment>',`
    vec3 dyed=texture2D(map,vMapUv).rgb;
    vec3 v=vColor.rgb;
    float cloth=1.-smoothstep(.0,.004,min(v.r,min(v.g,v.b)));
    vec3 silk=dyed*v.r+silkA*v.g+silkB*v.b;
    vec2 fiberCoord=vMapUv*460.;
    silk*=.966+.034*sin(fiberCoord.x)*sin(fiberCoord.y)*(1.-smoothstep(.2,2.,length(fwidth(fiberCoord))));
    if(cloth<.5&&max(v.r,v.b)<.24)v=vec3(.034,.031,.027);
    diffuseColor.rgb*=mix(v,silk,cloth);
   `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    roughnessFactor=mix(.37,.73,smoothstep(.03,.13,max(v.r,v.g)));`)
  };
  this.skin=skeleton(art.rider,['Silks','Arms'],m);
  const a=this.skin.bones;this.root=this.skin.root;this.torso=a.Spine;this.head=a.Helmet;
  this.armL=a.Sleeve1;this.armR=a['Sleeve-1'];this.handL=a.Grip1;this.handR=a['Grip-1'];this.thighs=[a.Thigh1,a['Thigh-1']];
  this.whip=Ut(Pe('crop',()=>new ve(.005,.009,.65,6).translate(0,.222,0)),new ct({color:0xaa7941,roughness:.62}));
  this.whip.rotation.set(-.56,0,-1.27);this.handR.add(this.whip);
  this.aim=new wi;this.up=new R(0,1,0);this.pushS=0;this.pullS=0;
 }
 handWorld(){return this.handL.getWorldPosition(new R)}
 lod(n,y=false){this.pov.value=y?1:0;this.skin.lod(n,y);this.whip.visible=n!==2}
 pose(run,step,pitch,speed,dt){
  this.pushS+=((this.ctl?.rhythm??run)-this.pushS)*(1-Math.exp(-7*dt));
  this.pullS+=((this.ctl?.rein??0)-this.pullS)*(1-Math.exp(-10*dt));
  const pull=this.pullS,push=this.pushS*(1-pull),swing=Math.sin(step+.48);
  const lean=.292+.57*run-.32*pull+.083*push*swing+pitch*.7;
  this.torso.rotation.z=-lean;this.head.rotation.z=lean*.86-.05;
  this.root.position.y=1.583+.028*run*Math.sin(step+2.34);
  // Solve the elbow from the distance between shoulder and desired grip.
  const x=.014*Math.cos(lean)+.488*Math.sin(lean),y=.05-.014*Math.sin(lean)+.488*Math.cos(lean);
  for(const s of [-1,1]){
   const b=this.skin.bones;
   b['Thigh'+s].rotation.set(-s*.636,0,.745+.037*run*swing);
   b['Boot'+s].rotation.set(s*.693,0,-1.198+.06*run);
   const dx=.481+.235*run+.092*push*swing-.173*pull-x;
   const dy=.275-.123*run+.07*pull+.034*push*swing-y;
   const dz=s*(.036+.049*run),reach=Math.hypot(dx,dz);
   const a=Math.atan2(reach,-dy),half=Math.acos(Ar.clamp(Math.hypot(reach,dy)/.58,0,.9998));
   const arm=b['Sleeve'+s];
   arm.rotation.set(0,0,a-half);
   arm.quaternion.premultiply(this.aim.setFromAxisAngle(this.up,-Math.atan2(dz,dx)));
   arm.quaternion.premultiply(this.aim.copy(this.torso.quaternion).invert());
   b['Elbow'+s].rotation.z=2*half;
   b['Grip'+s].rotation.set(-.28*s,0,1.29-a-half)
  }
 }
 beginFall(h,t){
  this.at=t;this.origin=new R(h.x,1.59,h.z);this.landing=this.root.position.clone();this.dir=-h.h;this.whip.visible=false;
  this.lod(1);this.fall(t)
 }
 fall(t){
  const u=Ar.clamp((t-this.at)/.84,0,1);
  this.root.position.lerpVectors(this.origin,this.landing,1-(1-u)**1.3);
  this.root.position.y=.173+1.414*(1-u*u)+.13*Math.sin(u*Math.PI);
  this.root.rotation.set(.16*Math.sin(u*Math.PI),this.dir,Math.PI*.5*blend(0,.88,u));
  this.skin.sample('Caduta',.84*u)
 }
}
