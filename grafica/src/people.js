// Three instanced batches, shared, stable variation and complementary screen-door blending.
function spectatorMesh(detail){
 const pieces=[];
 function add(mesh,x,y,z,id,arm=0,twist=0){
  const g=mesh.index?mesh.toNonIndexed():mesh;g.rotateZ(twist);g.translate(x,y,z);
  const a=new Float32Array(g.attributes.position.count*2);
  for(let i=0;i<a.length;i+=2){a[i]=id;a[i+1]=arm}
  g.setAttribute('part',new Lt(a,2));pieces.push(g)
 }
 const ball=(x,y,z,a,b,c,id,arm=0)=>add(new Le(1,detail?7:4,detail?5:3).scale(a,b,c),x,y,z,id,arm);
 const seg=detail?8:5;
 add(new ve(.218,.155,.608,seg,1,true).scale(1,1,.69),0,1.052,0,0);
 ball(0,1.322,0,.243,.094,.146,0);
 ball(0,1.557,.022,.107,.136,.105,2);
 ball(0,1.628,-.001,.115,.087,.11,3);
 add(new ve(.197,.135,.117,seg,1,true).scale(1,1,.8),0,1.359,.011,4);
 for(const sign of [-1,1]){
  add(new ve(.091,.059,.746,seg,1,true),sign*.094,.418,0,1,0,sign*.057);
  add(new ve(.07,.049,.294,seg,1,true),sign*.232,1.199,0,0,sign,sign*.157);
  add(new ve(.054,.038,.294,seg,1,true),sign*.26,.929,.035,2,sign);
  if(detail){
   ball(sign*.26,.759,.057,.044,.072,.054,2,sign);
   ball(sign*.11,.065,.05,.077,.055,.134,5);
   ball(sign*.11,1.536,.01,.018,.036,.022,2);
   ball(sign*.043,1.573,.116,.018,.007,.008,5);
   add(new ie(.024,.01,.015),sign*.046,1.59,.111,3);
  }
 }
 if(detail){
  ball(0,1.541,.121,.016,.027,.02,2);
  add(new ie(.046,.007,.008),0,1.502,.118,5);
  add(new ie(.078,.149,.019),.27,.714,.088,7,1);
  add(new ie(.013,.062,.007),0,1.138,.144,8);
  add(new ie(.18,.013,.128),0,1.633,.102,6);
  add(new ve(.11,.119,.06,8),0,1.656,0,6);
  add(new ie(.076,.21,.019),.071,1.263,.145,4,0,.26)
 }
 return mergeGeometries(pieces)
}
function fans(group,rows,source,sectors,phases,tones,U,q){
 const count=rows.length,near=[8,10,14,17,20][q],far=[25,30,38,44,52][q],last=new R(1e4,0,0);
 const levels=[0,1,2].map(level=>{
  const g=level===2?new he(.72,1.82).translate(0,.91,0):spectatorMesh(!level);
  if(level===2)g.setAttribute('part',new Lt(new Float32Array(8),2));
  g.setAttribute('fan',new ui(new Float32Array(4*count),4));
  g.setAttribute('scarf',new ui(new Float32Array(3*count),3));
  const mat=new ee({
   side:_e,uniforms:U,vertexShader:`
    attribute vec2 part;attribute vec4 fan;attribute vec3 scarf;
    uniform float uTime;uniform float uExcite[12];varying vec3 tint; varying vec2 coord;varying float fade;varying float typeID;varying vec3 topTone;varying vec3 faceTone;
    void main(){
     float ex=uExcite[int(fan.x)],seed=fan.y,tone=fan.z,who=fract(seed*7.31);
     vec3 p=position;float id=part.x;float arm=part.y;
     float phone=step(.834,who);
     float lift=smoothstep(.35,.73,ex+.3*tone+.21*sin(uTime*3.+seed+arm));
     if(arm!=0.){
      float a=arm*(arm>0.&&phone>0.?2.63:lift*2.7+.15);
      vec2 joint=vec2(arm*.21,1.323);
      p.xy=joint+mat2(cos(a),sin(a),-sin(a),cos(a))*(p.xy-joint);
      p.z+=.13*lift;
     }
     if(id==7.&&phone==0.||id==6.&&who>.26||id==8.&&tone>.35)p=vec3(0.,1.218,0.);
     p.x+=sin(uTime*1.72+seed)*.023*p.y;
     p.y+=max(0.,sin(uTime*(5.+tone*3.)+seed))*.16*ex;
     if(id==3.&&tone<.24&&position.z<0.)p.y-=.22;
     vec4 origin=instanceMatrix[3];
     float d=distance(cameraPosition,origin.xyz);
     coord=uv;typeID=id;fade=fan.w;
     topTone=instanceColor;faceTone=mix(vec3(.81,.512,.363),vec3(.195,.092,.046),tone*tone);
     vec3 denim=mix(vec3(.027,.051,.121),vec3(.22,.211,.18),who);
     vec3 hairTone=mix(vec3(.028,.014,.009),vec3(.37,.302,.23),smoothstep(.59,.87,tone));
     tint=id==0.?topTone:id==1.?denim:id==2.?faceTone:id==3.?hairTone:id==4.?mix(topTone,scarf,step(.42,who)):id==6.?scarf:id==8.?vec3(.74):vec3(.014);
     tint*=.65+.35*max(0.,dot(normal,vec3(-.25,.78,.55)));
     tint*=.65+.35*smoothstep(.08,1.28,position.y);
     if(id==0.&&tone<.26)tint*=1.-.38*step(.91,fract(position.y*9.));
     vec4 mv=viewMatrix*instanceMatrix*vec4(p,1.);
     ${level===2?'mv=viewMatrix*origin;mv.xy+=p.xy*vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));':''}
     gl_Position=projectionMatrix*mv;
    }`,
   fragmentShader:`
    varying vec3 tint; varying vec2 coord;varying float fade;varying float typeID;varying vec3 topTone;varying vec3 faceTone;
    void main(){
     float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
     if(fade>=0.?noise>fade:noise<1.+fade)discard;
     vec3 c=tint; if(typeID<.5)c*=.83+.14*cos(coord.x*6.28)+.07*sin(coord.x*48.+.8*sin(coord.y*13.));
     ${level===2?`float x=abs(coord.x-.5);float y=coord.y;
     if(y>.772){if(length(vec2(x,(y-.861)*1.78))>.161)discard;c=y>.898?vec3(.055,.032,.016):faceTone;}
     else if(y>.42){if(x>.316+.073*y)discard;c=topTone*(.69-x*.72)*(.77+.23*sin(y*8.-3.));}
     else{if(x>.255||x<.02)discard;c=vec3(.049,.065,.09);}`:''}
     c*=.71;c=mix(c,vec3(.65,.694,.73),smoothstep(42.,254.,gl_FragCoord.z/gl_FragCoord.w)*.8);
     gl_FragColor=vec4(c,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`
  });
  const mesh=new ti(g,mat,count);mesh.frustumCulled=false;mesh.instanceColor=new ui(new Float32Array(3*count),3);mesh.count=0;group.add(mesh);return mesh
 });
 const scarfColors=je.map(s=>new ft(Et[s.contrada].colori[0]));
 const values=source.instanceMatrix.array;
 function append(n,i,alpha){
  const m=levels[n],j=m.count++,buf=m.instanceMatrix.array;
  for(let a=0;a<16;a++)buf[16*j+a]=values[i*16+a];
  const c=source.instanceColor.array;
  m.instanceColor.setXYZ(j,c[3*i],c[3*i+1],c[3*i+2]);
  const {fan,scarf}=m.geometry.attributes;fan.setXYZW(j,sectors[i],phases[i],tones[i],alpha);
  const color=scarfColors[sectors[i]];scarf.setXYZ(j,color.r,color.g,color.b)
 }
 return camera=>{
  const pos=camera.position;if(last.distanceToSquared(pos)<.04)return;last.copy(pos);
  for(const m of levels)m.count=0;
  for(let i=0;i<count;i++){
   const [x,y,z]=rows[i],d=Math.hypot(pos.x-x,pos.z-z,pos.y-y);
   if(d<near+2)append(0,i,1-blend(near-2,near+2,d));
   if(d>near-2&&d<far+4)append(1,i,d<near+2?-blend(near-2,near+2,d):1-blend(far-4,far+4,d));
   if(d>far-4)append(2,i,-blend(far-4,far+4,d))
  }
  for(const m of levels){
   const {fan,scarf}=m.geometry.attributes;
   for(const a of [fan,scarf,m.instanceColor,m.instanceMatrix]){
    a.clearUpdateRanges();if(m.count)a.addUpdateRange(0,m.count*a.itemSize);a.needsUpdate=true
   }
  }
 }
}
