function daylight(e){
 const sky=art.sky;if(!sky)return;
 sky.mapping=EquirectangularReflectionMapping;
 if(!e.hasProbe){
  e.hasProbe=true;
  const {data,width}=sky.image;
  let max=0,px=0;
  for(let i=0;i<data.length;i+=4)if(data[i+1]>max){max=data[i+1];px=i/4}
  e.azimuth=((px%width+.5)/width-.5)*Th;
  e.scene.environment=sky;
 }
 const low=e.luce==='tramonto'||e.luce==='sera',cloud=e.meteo==='nuvoloso',wet=e.meteo==='umido';
 const az=Math.atan2(e.sunDir.z,e.sunDir.x);
 e.scene.environmentRotation.y=e.azimuth-az;
 e.scene.backgroundRotation.copy(e.scene.environmentRotation);
 e.scene.background=low?null:sky;e.sky.visible=low;
 e.scene.environmentIntensity=low?.18:cloud?.38:.34;
 e.scene.backgroundIntensity=cloud?.55:wet?.68:.88;
 e.scene.backgroundBlurriness=cloud?.31:wet?.14:0;
 e.sun.intensity*=.82;e.hemi.intensity=low?.98:1.04;e.sun.color.set(low?kd[e.luce].tint:(cloud?0xfffaf5:0xffe6c6));
 e.scene.fog.near=24;e.scene.fog.far=cloud?197:wet?191:256;
 e.renderer.toneMappingExposure=low?.94:.96;
}
function shadowFocus(e){
 const c=e.camera,shadow=e.sun.shadow,s=shadow.camera;
 const dir=c.getWorldDirection(e.lookBuffer??=new R);
 const size=Ar.clamp(c.position.y*1.6+10,15,106);
 const span=Math.min(size*.5,13),px=size*2/shadow.mapSize.x;
 const x=Math.round((c.position.x+dir.x*span)/px)*px,z=Math.round((c.position.z+dir.z*span)/px)*px;
 if(Math.abs(size-s.right)>.65){s.left=s.bottom=-size;s.right=s.top=size;s.updateProjectionMatrix()}
 shadow.bias=-.00009;shadow.normalBias=.018;shadow.radius=1.65;
 e.sun.target.position.set(x,0,z);e.sun.position.copy(e.sun.target.position).addScaledVector(e.sunDir,300)
}
