// Same model and leaf materials as Project_MMS, rendered only while in view.
export async function mount(host, zoom, motion){
 const canvas=document.createElement('canvas');
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true});
 if(!gl)return;
 const [T,{loadWillow}]=await Promise.all([import("three"),import("/Project_MMS/assets/js/portfolio/models/willow.js")]);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(27,1,.05,18);
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
 renderer.setPixelRatio(Math.min(1.3,devicePixelRatio));
 const model=await loadWillow(T,'/Project_MMS/assets/models/Willow_01.glb');
 const box=new T.Box3().setFromObject(model),c=box.getCenter(new T.Vector3()),s=box.getSize(new T.Vector3());
 const pivot=new T.Group(),group=new T.Group();
 group.scale.setScalar(1/s.y);group.position.set(-c.x/s.y,-box.min.y/s.y,-c.z/s.y);
 group.add(model);pivot.add(group);scene.add(pivot);
 scene.add(new T.HemisphereLight(0xfff9d5,0x873534,1.01));
 for(const [x,y,z,p,col] of [[-3,5,4,2.5,0xfff0bc],[4,4,-5,2.3,0xffdda4]]){
   const light=new T.DirectionalLight(col,p);light.position.set(x,y,z);scene.add(light);
 }
 let px=0,py=0,aspect=1,center=.5,dist=3,enabled=true,dirty=true,last=0;
 function resize(){
   const w=host.clientWidth,h=host.clientHeight;aspect=w/h;
   const phone=matchMedia('(max-width:700px) and (max-aspect-ratio:1/1), (max-aspect-ratio:4/5)').matches;
   const target=phone?Math.min(.49/.76,.87*aspect):Math.min(.57,.35*aspect);
   dist=1/(.48*target)+.14;center=.462;
   camera.aspect=aspect;camera.updateProjectionMatrix();renderer.setSize(w,h,false);dirty=true
 }
 new ResizeObserver(resize).observe(host);resize();
 new IntersectionObserver(e=>{enabled=e[0].isIntersecting;dirty=true}).observe(document.querySelector('#home'));
 addEventListener('pointermove',e=>{px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5},{passive:true});
 const render=t=>{
   requestAnimationFrame(render);
   if(!enabled||document.hidden||document.querySelector('dialog[open]')||zoom()>.96||(motion.matches&&!dirty))return;
   if(t-last<34&&!dirty)return;
   last=t;dirty=false;
   const a=motion.matches?0:px,b=motion.matches?0:py;
   pivot.rotation.y+=(a*.31+(motion.matches?0:Math.sin(t*.0005)*.025)-pivot.rotation.y)*.13;
   camera.position.set(.22*a,center+.02*b,dist*(1-.42*zoom()));
   camera.lookAt(0,center-.13*zoom(),0);renderer.render(scene,camera);
   if(!canvas.isConnected){host.append(canvas);requestAnimationFrame(()=>host.classList.add('ready'))}
 };
 canvas.addEventListener('webglcontextlost',()=>host.classList.remove('ready'));
 requestAnimationFrame(render);
}
