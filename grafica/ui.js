()=>{
 const els=[...document.querySelectorAll('.touch.on button, .t-stick,.t-ritmo,.whipbtn,.talkbar button,.hbox,.hint,#menu button')].filter(e=>e.offsetWidth&&e.getBoundingClientRect().width>0);
 const issue=[];
 for(const [i,e] of els.entries()){
  const a=e.getBoundingClientRect();
  if(a.x<-.5||a.y<-.5||a.bottom>innerHeight+.5||a.right>innerWidth+.5)issue.push('off '+e.className);
  for(const z of els.slice(i+1)){
   if(e.contains(z)||z.contains(e))continue;
   const b=z.getBoundingClientRect();
   if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)issue.push([e.className,z.className]);
  }
 }
 return [els.length,issue];
}
