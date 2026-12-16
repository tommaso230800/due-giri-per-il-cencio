function surfaces(track){
 const sand=track.sandMat;
 if(art.sand){
  sand.map=art.sand;sand.bumpMap=null;sand.normalMap=art.sandN||null;
  sand.normalScale.set(.79,.79);sand.roughness=.91
 }
 const old=sand.onBeforeCompile;
 sand.onBeforeCompile=s=>{
  old(s);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
  float landRand(vec2 a){vec3 p=fract(a.xyx*vec3(.1031,.103,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
  float bed(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(landRand(i),landRand(i+vec2(1.,0.)),u.x),mix(landRand(i+vec2(0.,1.)),landRand(i+1.),u.x),u.y);}`)
  .replace('diffuseColor.rgb *= mix(0.86,1.0,edge);',`
    vec2 g=vMapUv*3.;
    float lane=g.x+.062*bed(vec2(g.x*1.13,g.y*.23))+.1*sin(g.y*.23)+.035*sin(g.y*.53+g.x);
    float ridge=bed(vec2(lane*13.,g.y*.42))*.50+bed(vec2(lane*3.5,g.y*.12))*.65;
    float rut=pow(abs(sin(lane*4.82+.13*sin(g.y*.5))),14.);
    float pair=abs(fract(lane*.72+.044*sin(.42*g.y))-.5);
    float tracks=(1.-smoothstep(.019,.046,abs(pair-.079)))*(.06+.34*bed(g*vec2(5.,.66)));
    float clod=bed(g*35.)-.5;
    diffuseColor.rgb*=mix(.72,1.,edge)*(.63+.62*ridge+clod*.36-.26*rut-tracks+.17*(bed(g*vec2(2.3,1.9))-.5));
    diffuseColor.rgb*=mix(.91,1.09,bed(g*.4));`)
 };
 if(art.meadow){
  const turf=track.turf;turf.map=art.meadow;turf.map.repeat.set(78,78);
  turf.normalMap=art.meadowN||null;if(turf.normalMap)turf.normalMap.repeat.set(78,78);
  turf.normalScale.set(.49,.49);turf.color.setHex(0xbaf298)
 }
 const [c,p]=qn(256,64);
 const pixels=p.createImageData(256,64);
 for(let y=0;y<64;y++)for(let x=0;x<256;x++){
  const angle=Th*(x/64+3*y/64),v=161+39*Math.sin(angle)+12*Math.cos(21*angle)+8*Math.sin(Th*x/8);
  pixels.data.set([v,v*.897,v*.7,255],4*(x+y*256))
 }
 p.putImageData(pixels,0,0);
 const tex=new ze(c);tex.wrapS=Ye;tex.repeat.x=34;tex.colorSpace=xe;
 Object.assign(track.ropeFront.material,{map:tex,color:new ft(0xfff9ec),bumpMap:tex,bumpScale:.0018});
 const rng=new oe(511),pos=[],color=[];
 for(let j=0;j<(art.quality===0?19:52);j++){
  const a=rng.next()*Th,x=rng.range(-.43,.43),z=rng.range(-.31,.31),l=rng.range(.047,.16),v=rng.range(.6,1.32);
  pos.push(x-.009,0,z-.01,x+.009,0,z+.009,x+.07*Math.cos(a),l,z+.07*Math.sin(a));
  color.push(.08,.106,.017,.065,.09,.024,.37*v,.49*v,.098*v)
 }
 const blades=new re;blades.setAttribute('position',new Lt(pos,3));blades.setAttribute('color',new Lt(color,3));blades.computeVertexNormals();
 const grass=new Gn({side:_e,vertexColors:true});
 grass.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`vec4 cg=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
  transformed.y*=1.-smoothstep(14.,25.,distance(cameraPosition,cg.xyz));
  #include <project_vertex>`)};
 const plants=Math.ceil(k.L*(art.quality===0?1.1:2)),tufts=new ti(blades,grass,plants);
 const mm=new Ot;
 for(let j=0;j<plants;j++){
  const u=j*k.L/plants,[x,z]=k.world(u,j%3===0?k.at(u).w+.87:-rng.range(.93,1.88));tufts.setMatrixAt(j,mm.makeTranslation(x,.004,z))
 }
 track.group.add(tufts);
 // Light-coloured stitched padding along the outside rail in bends.
 const pads=[];for(let u=0;u<k.L;u+=1.48){
  const pt=k.at(u),ahead=k.at(u+2);
  if(Math.abs(pt.nx*ahead.nz-pt.nz*ahead.nx)<.051||Math.min(k.wrap(u-k.sFront),k.wrap(k.sFront-u))<9)continue;
  const [x,z]=k.world(u,pt.w+.64);
  pads.push(mm.makeRotationY(Math.atan2(-pt.tz,pt.tx)).setPosition(x,.54,z).clone())
 }
 if(pads.length){
  const foam=new ti(new ie(1.45,.929,.29),new ct({color:0xd9d3be,roughness:.89}),pads.length);
  pads.forEach((v,i)=>foam.setMatrixAt(i,v));foam.receiveShadow=true;foam.castShadow=true;track.group.add(foam)
 }
}
function townBatch(town,start){
 const all=town.group.children.slice(start),batches=new Map;
 for(const mesh of all){
  if(!mesh.isMesh||mesh.geometry.type==='CylinderGeometry')continue;
  if(!batches.has(mesh.material))batches.set(mesh.material,[]);
  mesh.updateMatrix();batches.get(mesh.material).push(mesh.geometry.applyMatrix4(mesh.matrix));town.group.remove(mesh)
 }
 for(const [m,gs] of batches){town.group.add(new rt(mergeGeometries(gs),m));gs.forEach(g=>g.dispose())}
}
