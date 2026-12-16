// Parse the HDR explicitly. DataTextureLoader r170 continues after a decoder exception.
const hdrReader={
 async loadAsync(path,onProgress){
  const res=await fetch(path);
  if(!res.ok)throw Error('HDR');
  const bytes=await res.arrayBuffer();onProgress({total:bytes.byteLength,loaded:bytes.byteLength});
  if(bytes.byteLength<32||bytes.byteLength>8000000)throw Error('RGBE');
  const {data,width,height,type}=new RGBELoader().parse(bytes);
  if(width!==1024||height!==512||!data?.length)throw Error('dimensions');
  const tex=new kn(data,width,height,ci,type);
  tex.colorSpace=LinearSRGBColorSpace;tex.flipY=true;tex.minFilter=tex.magFilter=LinearFilter;tex.needsUpdate=true;return tex
 }
};
const art={quality:0, failed:[]};
// Alcuni hosting statici non servono .glb/.ktx2/.hdr: in quel caso il file e' pubblicato accanto come testo base64 (<nome>.b64.txt).
async function artURL(path){
 let res=await fetch(path).catch(()=>null);
 if(res?.ok)return URL.createObjectURL(await res.blob());
 res=await fetch(path+'.b64.txt');if(!res.ok)throw Error('missing '+path);
 const text=(await res.text()).replace(/\s+/g,''),bin=atob(text),bytes=new Uint8Array(bin.length);
 for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
 return URL.createObjectURL(new Blob([bytes]))
}
async function prepareArt(engine,progress){
 art.quality=engine.quality;
 if(engine.tactical||location.protocol==='file:')return;
 const geo=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 const ktx=new KTX2Loader().setTranscoderPath('assets/').setWorkerLimit(2).detectSupport(engine.renderer);
 const tasks=[['horse','mezzosangue.glb',geo],...['coat','nap','gloss'].map(x=>[x,x+'.ktx2',ktx])];
 if(stage>=2)tasks.push(['rider','fantino.glb',geo]);
 if(stage>=3)for(const x of ['sand','sandN','meadow','meadowN'])tasks.push([x,x+'.ktx2',ktx]);
 if(stage>=5)tasks.push(['sky','kloofendal.hdr',hdrReader]);
 const work=tasks.map(()=>0);
 function tick(i,f){work[i]=Math.max(work[i],f);progress(work.reduce((a,b)=>a+b)/tasks.length)}
 await Promise.all(tasks.map(async([key,path,loader],i)=>{
  let timer;
  try {
   let url;
   const result=await Promise.race([artURL('assets/'+path).then(u=>{url=u;tick(i,.5);return loader.loadAsync(u,e=>{if(e.total>0)tick(i,.5+.36*e.loaded/e.total)})}).finally(()=>url&&setTimeout(()=>URL.revokeObjectURL(url),1000)),new Promise((_,no)=>timer=setTimeout(()=>no(Error('timeout')),30000))]);
   if(loader===ktx){result.wrapS=result.wrapT=Ye;result.anisotropy=art.quality>1?4:2}
   if(loader===geo){
    const required=key==='horse'?['Equus0','Equus1','Equus2','Trunk','Neck','Poll','Dock3','Ear-1','Knee0']:['Seat','Silks0','Silks1','Silks2','Arms0','Arms1','Arms2','Grip-1'];
    if(key==='horse'){
     for(let id=0;id<4;id++)for(const prefix of ['Upper','Pastern','Knee'])required.push(prefix+id);
     required.push('Ear1')
    }else{
     for(let side of [1,-1])for(const prefix of ['Sleeve','Grip','Elbow','Thigh','Boot'])required.push(prefix+side);
     required.push('Helmet','Spine')
    }
    if(!required.every(n=>result.scene.getObjectByName(n)) || !result.animations.length)throw Error('rig');
   }
   art[key]=result
  }catch{art.failed.push(path)}
  finally{clearTimeout(timer);tick(i,1)}
 }));
 ktx.dispose();engine.artStatus={fallback:art.failed,horse:!!art.horse,rider:!!art.rider,sky:!!art.sky};
}
const blend=(a,b,x)=>Ar.smoothstep(x,a,b);
function skeleton(src,labels,mat){
 const root=copySkin(src.scene),bones={},items=[];
 root.traverse(o=>{
  if(o.isBone)bones[o.name]=o;
  if(o.isSkinnedMesh){
   o.material=mat;o.castShadow=o.receiveShadow=true;
   o.boundingSphere=new Sphere(new R(0,labels[0]==='Equus'?1:0,0),labels[0]==='Equus'?2.4:1.55);
   items.push(o)
  }
 });
 const clips={};
 for(const a of src.animations)clips[a.name]=a.tracks.map(t=>[bones[t.name.split('.')[0]],t.createInterpolant(new Float32Array(4))]);
 function sample(name,u,strength=1){
  if(strength<=0)return;
  for(const [b,t] of clips[name]||[])if(b){
   const q=tmpQ.fromArray(t.evaluate(u));
   if(strength>=1)b.quaternion.copy(q);else b.quaternion.slerp(q,strength);
  }
 }
 function lod(n,first=false){for(const m of items)m.visible=m.name.endsWith(String(n))&&!(first&&m.name.startsWith('Silks'))}
 lod(0);return {root,bones,items,sample,lod}
}
const tmpQ=new wi;
function rod(name,pts,radius,steps=12){
 return Pe(name,()=>new vn(new Ki(pts.map(p=>new R(...p))),steps,radius,6))
}
function packed(parts,mat){
 let gs=parts.map(([g,x=0,y=0,z=0,angle=0,col=0xffffff,scale])=>{
  let p=g.index?g.toNonIndexed():g.clone();
  if(scale)p.scale(...scale);
  p.rotateZ(angle);p.translate(x,y,z);
  const c=new ft(col),buf=new Float32Array(p.attributes.position.count*3);
  for(let i=0;i<buf.length;i+=3)c.toArray(buf,i);
  p.setAttribute('color',new Lt(buf,3));return p
 });
 const g=mergeGeometries(gs);gs.forEach(v=>v.dispose());return Ut(g,mat)
}
