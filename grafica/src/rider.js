class RaceJockey {
 constructor(colors,border){
  const c0=new ft(colors[0]),c1=new ft(colors[1]);
  const m=new ct({vertexColors:true,side:_e,roughness:.72,map:Ur(colors,border)});
  this.pov={value:0};
  m.onBeforeCompile=s=>{
   s.uniforms.pov=this.pov;
   s.vertexShader='uniform float pov;\n'+s.vertexShader.replace('#include <skinning_vertex>',`#include <skinning_vertex>
    float sleeve=smoothstep(.04,.391,position.y);
    transformed.y-=pov*sleeve*.578;
    transformed.z+=pov*sign(position.z)*(.095*sleeve);
   `);
   s.uniforms.silkA={value:c0};s.uniforms.silkB={value:c1};
   s.vertexShader='varying vec3 suitP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n suitP=position;');
   s.fragmentShader=`uniform vec3 silkA;uniform vec3 silkB;varying vec3 suitP;
    float seam(float q,float size){float aa=max(fwidth(q),.00028);return 1.-smoothstep(size-aa,size+aa,abs(q));}
    float fold(vec2 v){return .94+.054*sin(v.x*8.+sin(10.*v.y))*sin(v.y*7.);}
    vec3 silkFabric(vec3 color,vec2 c,float line){
     vec2 grid=c*2200.;
     float warp=sin(grid.x)*sin(grid.y);
     float show=1.-smoothstep(.1,4.,length(fwidth(grid)));
     return color*fold(c)*(1.+show*.093*warp)*(1.-line*.36);
    }
    `+s.fragmentShader.replace('#include <map_fragment>', '').replace('#include <color_fragment>',`
    vec3 p=suitP;
    float k=floor(vColor.r*8.+.5),z=abs(p.z);
    vec3 dyed=texture2D(map,vMapUv).rgb;
    float rgh=.56;
    vec3 albedo=vec3(.012,.009,.008);
    vec3 leather=vec3(.016,.013,.012);
    vec3 skin=vec3(.60,.291,.168);
    vec3 gold=vec3(.62,.44,.207);
    vec3 lining=vec3(.66,.636,.568);
    if(k<.5){
     float top=p.y+.026*p.x-.009*cos(p.z*15.);
     if(top<-.496){
       albedo=leather*(.89+.14*cos(p.y*94.+p.x*18.));
       rgh=.319;
       albedo*=1.-.72*step(p.y,-.871);
       albedo+=vec3(.035)*seam(p.y+.517,.0015);
       albedo+=vec3(.022)*seam(p.x+.035,.0016);
     }else if(top<.119){
       float edge=seam(top-.099,.017);
       albedo=mix(vec3(.71,.683,.599),leather,edge);
       float outer=smoothstep(.157,.173,z);
       albedo*=1.-.145*outer*seam(p.x-.008,.005);
       albedo*=.81+.19*smoothstep(-.49,-.13,top);
       albedo+=gold*seam(top-.099,.014)*seam(p.z,.023)*step(.071,p.x);
       rgh=.78;
     }else if(top<.613){
       vec2 loom=vec2(p.z+p.x*.2,p.y);
       float seamLine=seam(z-.023,.0012)*step(.072,p.x)+seam(p.y-.556,.0018);
       albedo=silkFabric(dyed,loom,seamLine);
       if(top>.564&&z<.096)albedo=mix(silkA,silkB,step(.579,top));
       if(top>.592&&z<.088)albedo=mix(silkA,lining,seam(p.y-.607,.0023));
       float zip=seam(p.z,.003)*step(.081,p.x)*smoothstep(.348,.4,p.y);
       albedo=mix(albedo,lining,.55*zip);
       albedo*=.77+.23*smoothstep(.116,.26,top);
       rgh=.623;
     }else{albedo=skin*.59;rgh=.72;}
    }else if(k<1.5){
     float zc=z-.203;
     if(p.y<.042){
      float ridges=seam(fract((zc+.003)*45.65)-.5,.047)*step(p.y,-.023);
      albedo=vec3(.023,.021,.019)*(1.-ridges*.57);
      albedo=mix(albedo,lining,seam(p.y-.019,.0016));
      albedo=mix(albedo,leather,seam(p.y-.001,.008));
      albedo+=vec3(.057)*seam(p.y+.025,.0023)*step(.023,zc);
      albedo*=1.+.066*sin(980.*p.x)*sin(1240.*p.y);
      rgh=.43;
     }else{
      float armband=max(seam(p.y-.349,.021),seam(p.y-.073,.015));
      vec3 silk=mix(silkB,silkA,armband);
      float braid=max(seam(abs(p.y-.349)-.028,.0023),seam(p.y-.099,.0016));
      silk=mix(silk,lining,.75*braid);
      albedo=silkFabric(silk,p.xy+vec2(z*.55,0.),seam(p.x-.01,.0018)*step(.223,z));
      albedo*=.75+.25*smoothstep(.032,.145,p.y);
      rgh=.52;
     }
    }else if(k<2.5){
     float beard=(1.-smoothstep(.626,.659+z*.17,p.y))*(.36+.1*sin(p.x*1256.)*sin(p.y*1091.));
     albedo=mix(skin,vec3(.139,.063,.034),beard);
     if(p.x<-.012||p.y>.742)albedo*=.12;
     albedo*=.68+.32*smoothstep(.58,.66,p.y);
     albedo*=1.-.36*smoothstep(.687,.719,p.y);
     albedo*=1.-.45*step(.081,z)*seam(p.y-.693,.014);
     if(p.x>.111){
       float lips=seam(p.y-.652+.005*smoothstep(.0,.032,z),.006)*seam(z,.029);
       albedo=mix(albedo,vec3(.351,.101,.063),lips);
       albedo*=1.-.77*seam(p.y-.652+.004*smoothstep(.0,.029,z),.001)*seam(z,.024);
       albedo*=1.-.72*seam(p.y-.678,.0025)*seam(z-.012,.004);
     }
     rgh=.623;
    }else if(k<3.5){
     float theta=atan(p.z,p.x);
     float join=sin(4.*theta+.42);
     albedo=silkFabric(mix(silkA,silkB,smoothstep(-.017,.017,join)),p.xz,1.-smoothstep(.015,.056,abs(join)));
     albedo*=.78+.22*smoothstep(.75,.835,p.y);
     albedo=mix(albedo,lining,.65*seam(join,.019));
     rgh=.53;
    }else if(k<4.5){
     albedo=mix(leather,silkA,step(.751-.024*pow(z/.102,2.),p.y));rgh=.46;
    }else if(k<6.5){
     albedo=k>5.5?vec3(.016,.016,.018):leather;
     albedo+=gold*seam(p.y-.65,.0035)*step(.06,z);rgh=.44;
    }else{
     float sky=smoothstep(.711,.719,p.y+.13*(z-.04));
     albedo=mix(vec3(.012,.012,.014),vec3(.054,.09,.116),sky);
     albedo+=vec3(.18,.22,.236)*seam(p.y-.725+.14*z,.001);
     rgh=.224;
    }
    diffuseColor.rgb*=albedo*vColor.g;
   `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    roughnessFactor=rgh;`)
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
  const lean=.267+.635*run-.286*pull+.083*push*swing+pitch*.7;
  this.torso.rotation.z=-lean;this.torso.rotation.x=.021*run*Math.sin(step-.15);this.head.rotation.y=.041*Math.sin(step+.7)*run+.033*(1-run)*Math.sin(step);this.head.rotation.z=lean*.887-.031+.024*run*Math.sin(step-.3);
  this.root.position.y=1.579+.012*run*(1+Math.sin(step+2.34));
  // Solve the elbow from the distance between shoulder and desired grip.
  const x=.014*Math.cos(lean)+.488*Math.sin(lean),y=.05-.014*Math.sin(lean)+.488*Math.cos(lean);
  for(const s of [-1,1]){
   const b=this.skin.bones;
   b['Thigh'+s].rotation.set(-s*.636,0,.745+.037*run*swing);
   b['Boot'+s].rotation.set(s*.69,0,-.974+.036*run);
   const dx=.481+.235*run+.092*push*swing-.173*pull-x;
   const dy=.275-.123*run+.07*pull+.034*push*swing-y;
   const dz=s*(.036+.049*run),reach=Math.hypot(dx,dz);
   const a=Math.atan2(reach,-dy),half=Math.acos(Ar.clamp(Math.hypot(reach,dy)/.58,0,.9998));
   const arm=b['Sleeve'+s];
   arm.rotation.set(0,0,a-half);
   arm.quaternion.premultiply(this.aim.setFromAxisAngle(this.up,-Math.atan2(dz,dx)));
   arm.quaternion.premultiply(this.aim.copy(this.torso.quaternion).invert());
   b['Elbow'+s].rotation.z=2*half;
   b['Grip'+s].rotation.set(-.23*s,.03*s,1.21-a-half)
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
