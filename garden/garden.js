'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const motion=matchMedia('(prefers-reduced-motion:reduce)'), touch=matchMedia('(pointer:coarse)');
const clamp=(v,l=0,h=1)=>Math.max(l,Math.min(v,h));
const ease=v=>(v=clamp(v),v*v*(3-2*v));
const pad=n=>('0'+n).slice(-2), tau=2*Math.PI;
const rnd=seed=>()=> (seed=seed*16807%2147483647)/2147483647;
const imgPath='/Project_MMS/assets/images/work/',vidPath='/Project_MMS/assets/videos/work/';
const fmtNames=['Image editing','Video editing','Audio editing','3D graphics','Branding','Contributions'];
const panel=$('#panel'), music=$('#music'), sound=$('#snd');
function fit(cv){
  const d=Math.min(devicePixelRatio||1,2),r=cv.getBoundingClientRect();
  cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);
  const ctx=cv.getContext('2d');ctx.setTransform(d,0,0,d,0,0);
  return {W:r.width,H:r.height,ctx};
}
function getPoint(e,cv){const b=cv.getBoundingClientRect();return {x:e.clientX-b.left,y:e.clientY-b.top}}
function live(el){let yes=true;new IntersectionObserver(es=>yes=es[0].isIntersecting).observe(el);return ()=>yes&&!document.hidden&&!panel.open}
function renderLoop(callback){const frame=t=>{requestAnimationFrame(frame);callback(t)};requestAnimationFrame(frame)}
const Snd=(()=>{
  let ac,master,on=false,sequence=0;
  music.volume=.15;
  function note(i,volume=.08){
    if(!on||!ac||panel.querySelector('video:not([hidden])'))return;
    let t=ac.currentTime,hz=[220,261.63,293.66,329.63,392,440,523.25,587.33,659.25,783.99][i%10];
    const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+1.15);g.connect(master);
    for(const harmonic of [1,2]){const o=ac.createOscillator();o.frequency.value=hz*harmonic;o.connect(g);o.start(t);o.stop(t+1.2)}
  }
  function sync(){
    const pause=!on||document.hidden||!!panel.querySelector('video,audio');
    if(pause)music.pause();else music.play().catch(()=>{});
  }
  sound.onclick=()=>{
    if(!ac&&window.AudioContext){ac=new AudioContext();master=ac.createGain();master.connect(ac.destination)}
    on=!on;sequence++;
    if(ac){master.gain.value=on?.46:0;if(on)ac.resume()}
    sound.setAttribute('aria-pressed',on);sound.querySelector('span').textContent=on?'Sound on':'Sound off';sync();if(on)note(4);
  };
  document.addEventListener('visibilitychange',sync);return {note,sync}
})();
const home=$('#home'), hero=$('#hero'), work=$('#index'), bar=$('#bar'),tree=$('.tree');
let zoom=0,scrollP=0;
function scrollUpdate(){
  const h=hero.offsetHeight||1;const t=scrollY/h, small=matchMedia('(max-width:700px) and (max-aspect-ratio:1/1), (max-aspect-ratio:4/5)').matches;
  bar.classList.toggle('filled',t>1.24);scrollP=t;
  if(motion.matches){hero.inert=work.inert=false;hero.style.opacity=work.style.opacity=1;tree.style.transform='';work.style.transform='';zoom=0;return}
  zoom=ease(t/.92);
  hero.inert=t>.54;work.inert=t<.54;
  hero.style.opacity=1-ease((t-.37)/.38);work.style.opacity=ease((t-.42)/.45);
  work.style.transform='translateX('+((1-ease((t-.6)/.4))*(small?0:22))+'vw) scale('+(.3+.7*ease((t-.39)/.61))+')';
  tree.style.transform='scale('+(1+zoom*1.8)+')';
  $('#garden-title').style.opacity=$('.edition').style.opacity=$('.hero-bottom').style.opacity=$('#objects').style.opacity=1-ease(t/.43);
}
addEventListener('scroll',scrollUpdate,{passive:true});addEventListener('resize',scrollUpdate);motion.addEventListener('change',scrollUpdate);scrollUpdate();
if(location.hash)$('.sprouting').hidden=true;
addEventListener('pointerdown',()=>$('.sprouting').hidden=true,{once:true});
if(!motion.matches&&!navigator.connection?.saveData){
  import('./willow.js').then(mod=>mod.mount(tree,()=>zoom,motion)).catch(()=>{tree.classList.remove('ready')})
}
// Fine engraved hills and a sparse celestial map.
(()=>{
 const cv=$('#sky'),visible=live(hero);
 let W,H,ctx;
 function draw(){
   ({W,H,ctx}=fit(cv));const r=rnd(442),n=W/H;
   const phone=matchMedia('(max-width:700px) and (max-aspect-ratio:1/1), (max-aspect-ratio:4/5)').matches;
   const base=phone?.565:.48;
   for(let k=0;k<Math.min(620,W*.37);k++){
     const x=W*r(),y=H*r(),radius=.32+r()*.88;
     ctx.fillStyle='rgba(245,243,206,'+(.12+r()*.44)+')';ctx.beginPath();ctx.arc(x,y,radius,0,tau);ctx.fill();
   }
   ctx.save();ctx.translate(W*.5,H*base);ctx.strokeStyle='rgba(245,243,206,.44)';ctx.lineWidth=.8;
   const rw=phone?.45*W:Math.min(.315*W,.55*H),rh=rw*.295;
   ctx.beginPath();ctx.ellipse(0,0,rw,rh,-.36,0,tau);ctx.stroke();
   for(let k of [.1,1.17,2.73,4.2,5.42]){
     ctx.save();ctx.rotate(-.36);ctx.translate(Math.cos(k)*rw,Math.sin(k)*rh);ctx.rotate(.36);
     ctx.beginPath();ctx.arc(0,0,k===2.73?4:2,0,tau);ctx.fillStyle='#f5f3ce';ctx.fill();ctx.restore();
   }
   ctx.restore();
   const ground=phone?.565+Math.min(.49,.87*n)*.445:.5+Math.min(.57,.35*n)*.435;
   const y=(x,l)=>{const p=x/W,d=p-.5;
     return H*(ground+l*.002+(l? .055:0)+d*d*(l?-.32:-.55)+Math.sin(p*11+.15+l*2.3)*.027+Math.cos(p*17+.6)*.018-.012)};
   for(let l=0;l<2;l++){
     for(let j=0;j<32;j++){
       ctx.beginPath();for(let x=0;x<=W+4;x+=4){
         const yy=y(x,l)+H*j*(.003+.003*Math.sin(x/W*6.3+l*2)*.7)+j*j*H*.00012;
         if(x===0)ctx.moveTo(x,yy);else ctx.lineTo(x,yy)
       }
       if(!j){ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.closePath();ctx.fillStyle=l?'#300009':'#4a000d';ctx.fill()}
       ctx.strokeStyle='rgba(237,218,164,'+((j?.24:.56)*Math.pow(1-j/32,1.6))+')';ctx.lineWidth=j?.7:1;ctx.stroke()
     }
   }
   const sy=H*ground;ctx.save();ctx.translate(W*.5,sy);ctx.scale(.15*W,.02*H);
   const shadow=ctx.createRadialGradient(0,0,0,0,0,1);shadow.addColorStop(0,'#220006');shadow.addColorStop(1,'#24000700');ctx.fillStyle=shadow;ctx.fillRect(-1,-1,2,2);ctx.restore();
   for(const [u,v,s] of [[.1,.25,12],[.32,.64,7],[.93,.63,11],[.74,.18,7],[.48,.26,10],[.68,.57,6],[.23,.32,5]]){
     ctx.save();ctx.translate(u*W,v*H);ctx.fillStyle='#f5f3ce';ctx.scale(s*(phone?.58:1),s*(phone?.58:1));
     ctx.beginPath();ctx.moveTo(0,-1);ctx.quadraticCurveTo(.02,-.06,.72,0);ctx.quadraticCurveTo(.02,.06,0,1);ctx.quadraticCurveTo(-.02,.06,-.72,0);ctx.quadraticCurveTo(-.02,-.06,0,-1);ctx.fill();ctx.restore()
   }
 }
 new ResizeObserver(draw).observe(cv);draw()
})();
// Both menus operate the same six projects, including keyboard and touch.
const lists=$$('.rows');lists.forEach((row,n)=>fmtNames.forEach((s,k)=>{
 let b=document.createElement('button');b.innerHTML='<span>'+pad(k+1)+'</span><strong>'+s+'</strong><span class="arrow" aria-hidden="true">→</span>';
 b.onclick=()=>openWork(k);b.onfocus=b.onpointerenter=()=>n?window.turnDial?.(k):selectRing(k);row.append(b)
}));
const cut=$('#cut');
let ringKey=-1;
function selectRing(k){
 if (k===ringKey)return;
 if(ringKey>=0)Snd.note(k+3);
 ringKey=k;
 [...lists[0].children].forEach((el,i)=>el.classList.toggle('active',i===k));
 $$('.slice').forEach((el,i)=>el.classList.toggle('active',i===k));
 $('#ring-label').textContent=pad(k+1)+' / '+fmtNames[k];
}
(()=>{
 const rnd1=rnd(73);
 const coord=(a,r)=>{
  const rad=r*(1+.032*Math.sin(3*a+r*.007)+.021*Math.cos(5*a-.8)+.012*Math.sin(11*a+r*.009)+.005*Math.sin(30*a+1))+.6*Math.sin(55*a+r*.01);
  return (Math.cos(a)*rad).toFixed(2)+' '+(Math.sin(a)*rad).toFixed(2)
 };
 const loop=r=>{let p='';for(let t=0;t<230;t++)p+=(t?'L':'M')+coord(t*tau/230,r);return p+'Z'};
 let svg='<circle r="232" fill="none" stroke="#f5f3ce" stroke-opacity=".4" stroke-dasharray="1 4"/>';
 const fill=['#dbd69d','#8e904f','#f5f3ce','#939456','#ad6350','#494e20'];
 for(let k=0;k<6;k++){
   const r=30+k*30;let lines='',hatches='';
   for(let i=1;i<9;i++)lines+=loop(r+3.3*i+rnd1()*1.3);
   for(let i=0;i<200;i++){const a=rnd1()*tau;hatches+='M'+coord(a,r+30)+'L'+coord(a+.002,r+28-rnd1()*9)}
   svg+='<g class="slice"><path class="edge" fill-rule="evenodd" fill="'+fill[k]+'" d="'+loop(r+30)+loop(r)+'" stroke="#300007"/><path fill="none" pointer-events="none" stroke="#410510" stroke-width=".52" opacity=".67" d="'+lines+hatches+'"/></g>';
 }
 for(let a of [.64,2,3.15,4.98,5.26]){
   let d='M'+coord(a,210);const stop=35+rnd1()*122;for(let r=200;r>stop;r-=6)d+='L'+coord(a+=(rnd1()-.5)*.026,r);
   svg+='<path pointer-events="none" fill="none" stroke="#2b0008" stroke-width="1.5" d="'+d+'"/>';
 }
 svg+='<circle fill="#f5f3ce" r="28"/><text font-family="Anton,serif" font-size="31" fill="#640011" text-anchor="middle" y="13">Z</text>';
 cut.innerHTML=svg;
 $$('.slice').forEach((el,i)=>{el.onpointerenter=()=>selectRing(i);el.onclick=()=>openWork(i)});
 selectRing(0);
})();
const brands=[
 ['La Festa','Restaurant','festa',['festa-1','festa-17','festa-23','festa-24','festa-26','festa-27','festa-28','festa-29']],
 ['La Famiglia','Bakery','famiglia',['famiglia-pizza','famiglia-door','famiglia-sign','famiglia-cups','famiglia-menu','famiglia-posters','famiglia-social','famiglia-chair']],
 ['Adeni','Home textiles','adeni',['adeni-tag','adeni-seal','adeni-chairs','adeni-billboard','adeni-facade','adeni-bags']],
 ['Samal Essence','Fragrance','samal',['samal-lily','samal-cards','samal-mango','samal-cherry','samal-collection']]
];
const videos=['city','falls','facade','bounce','tennis','cloth','car','race','cube'];
const filmNames=['Chicago in Passing','Behind the Falls','A Screen in the City','Bounce Study','After the Bounce','The Spear','Street Assembly','Side by Side','In Rotation'];
const media=$('#media'), counter=$('#counter'),prev=$('#prev'),next=$('#next');
let showPage, cleanup=null;
function resetMedia(){
 cleanup?.();cleanup=null;
 media.querySelectorAll('audio,video').forEach(el=>el.pause());media.replaceChildren();showPage=null;
}
function modal(id){
 resetMedia();$$('.modalScene').forEach(o=>o.hidden=o.id!==id);if(!panel.open)panel.showModal();panel.scrollTop=0;
 $('.close').focus({preventScroll:true});Snd.sync();
}
function closePanel(){if(panel.open)panel.close();resetMedia();Snd.sync()}
panel.oncancel=e=>{e.preventDefault();closePanel()};$('.close').onclick=closePanel;
$$('#panel a[href^="#"]').forEach(a=>a.onclick=()=>closePanel());
$('#menu').onclick=()=>{modal('dial');window.dialSize?.()};
$$('[data-game]').forEach(b=>b.onclick=()=>{modal('lost');window.startGame?.()});
$$('[data-show]').forEach(b=>b.onclick=()=>openWork(+b.dataset.show));
prev.onclick=()=>showPage?.(-1);next.onclick=()=>showPage?.(1);
panel.onkeydown=e=>{
 if(!showPage||/VIDEO|AUDIO/.test(e.target.nodeName))return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();showPage(e.key==='ArrowRight'?1:-1)}
};
function openWork(k,brand=-1){
 Snd.note(k+2);
 if(k===4&&brand<0){closePanel();$('#branding').scrollIntoView();return}
 modal('project');let idx=0;
 const head=$('.project-title h2'),note=$('.project-title small');
 note.textContent=pad(k+1)+' / '+fmtNames[k];
 const images=['puffin-forest','puffins-source','jennie'];
 const names=['Out of Habitat','Original photograph','Jennie'];
 const series=brand>=0?brands[brand]:null;
 const items=series?series[3]:k===1?videos:k===0?images:[null];
 prev.hidden=next.hidden=items.length<2;
 const render=d=>{
  idx=(idx+items.length+d)%items.length;
  const key=items[idx];
  const title=series?series[0]:k===0?names[idx]:k===1?filmNames[idx]:['','','Under the Willow','Object studies','','Contributions'][k];
  const root='/Project_MMS/';
  head.textContent=title;
  counter.textContent=pad(idx+1)+' / '+pad(items.length);
  if(series&&brand===0)counter.innerHTML+=' &nbsp; <a target="_blank" rel="noopener" href="'+root+'assets/documents/la-festa-brandbook.pdf">Brand book ↗︎</a>';
  if(k===1){
   media.innerHTML='<video controls playsinline preload="metadata" poster="'+vidPath+key+'.webp" src="'+vidPath+key+'.mp4" aria-label="'+title+'"></video>'
  }else if(key){
   const pic=new Image();pic.src=imgPath+key+'.webp';pic.alt=title+' — '+(idx+1);media.replaceChildren(pic)
  }else if(k===2){
   media.innerHTML='<div class="notes"><p>The garden’s soundtrack layers soft keys, rustling leaves and birdsong. This instrumental loop was created with AI assistance for the portfolio.</p><audio controls src="'+music.getAttribute('src')+'"></audio></div>';
   counter.textContent='Garden soundtrack / 01:20'
  }else if(k===3){
   media.innerHTML='<canvas aria-label="Six rotating three-dimensional forms"></canvas>';cleanup=window.drawObjects?.(media.querySelector('canvas'),true);counter.textContent='Drag to spin · Tap to bounce'
  }else{
   media.innerHTML='<div class="notes"><p>Visual direction, identity design and image editing by Zhuldyz Tashbolat.</p><p>My interactive studies explore how a cursor can reveal colour, scatter light and grow flowers. This preview uses Canvas and Three.js.</p><a target="_blank" rel="noopener" href="https://www.behance.net/48ed7a29">More work on Behance ↗︎</a></div>';
   counter.textContent='Zhuldyz Tashbolat · Almaty'
  }
  Snd.sync();
 };
 showPage=items.length>1?render:null;render(0);
}
let startX=0;media.addEventListener('touchstart',e=>startX=e.touches[0].clientX,{passive:true});
media.addEventListener('touchend',e=>{let d=e.changedTouches[0].clientX-startX;if(e.target.tagName==='IMG'&&Math.abs(d)>48)showPage?.(d>0?-1:1)},{passive:true});
(()=>{
 let current=-1;
 brands.forEach(([name,type,slug,pics],i)=>{
  let petals='',n=[4,8,3,6][i];
  for(let j=0;j<n;j++)for(let h=0;h<4;h++){
   const w=[38,15,31,19][i]-h*3,y=18+h*4;
   petals+='<path transform="rotate('+360*j/n+')" d="M0 -3 Q-'+w+' -'+y+' 0 -'+(48-h*3)+' Q'+w+' -'+y+' 0 -3Z"/>';
  }
  const btn=document.createElement('button');btn.className='packet';btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-label',name);
  btn.innerHTML='<span class="bag"><span class="sprout"><img loading="lazy" src="'+imgPath+pics[0]+'.webp" alt=""></span><span class="front"><span class="n">N° '+pad(i+1)+'</span><svg viewBox="-53 -53 106 106" fill="none" stroke="currentColor" stroke-width="1.1" aria-hidden="true">'+petals+'<circle r="4" fill="currentColor"/></svg><strong>'+name+'</strong><span class="kind">'+type+'</span></span><span class="flap"></span></span>';
  btn.onclick=()=>{
   if(i===current){openWork(4,i);return}
   current=i;Snd.note(i+2);$$('.packet').forEach((b,j)=>{b.classList.toggle('open',i===j);b.setAttribute('aria-expanded',j===i)});
   $('#packName').textContent=name+' / '+pad(pics.length)+' images';$('#openBrand').hidden=false;
  };
  btn.onpointermove=e=>{if(motion.matches||e.pointerType==='touch')return;let p=getPoint(e,btn);btn.style.setProperty('--rx',(p.y/btn.clientHeight-.5)*-14+'deg');btn.style.setProperty('--ry',(p.x/btn.clientWidth-.5)*16+'deg')};
  btn.onpointerleave=()=>btn.removeAttribute('style');
  $('.packets').append(btn);
 });
 $('#openBrand').onclick=()=>openWork(4,current);
})();

