'use strict';
window.drawObjects=(cv,study=false)=>{
 let W,H,ctx,die=false;
 const on=study?()=>panel.open:live(hero);
 const large=[[.13,.28,.104],[.34,.64,.12],[.52,.38,.16],[.73,.66,.13],[.88,.3,.1],[.12,.70,.105]];
 const small=[[.10,.25,.052],[.332,.236,.052],[.17,.675,.062],[.826,.23,.062],[.87,.69,.064],[.652,.735,.05]];
 const phone=[[.103,.343,.062],[.309,.795,.064],[.132,.711,.073],[.86,.38,.07],[.886,.731,.061],[.754,.795,.051]];
 const place=()=>{
   ({W,H,ctx}=fit(cv));const compact=matchMedia('(max-width:700px) and (max-aspect-ratio:1/1), (max-aspect-ratio:4/5)').matches;
   OBJ.forEach((o,i)=>{let [x,y,sz]=study?(W/H<1.18?[.255+(i%2)*.49,.16+Math.floor(i/2)*.32,.125]:large[i]):compact?phone[i]:small[i];
   Object.assign(o,{x,y,sz,d:study?o.d:10});});
 };
  const lathe = (prof, seg) => { const v = [], f = []; prof.forEach(([y, r]) => { for (let j = 0; j < seg; j++) v.push([Math.cos(j / seg * 6.283) * r, y, Math.sin(j / seg * 6.283) * r]); });
    for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < seg; j++) f.push({ i: [i * seg + j, i * seg + (j + 1) % seg, (i + 1) * seg + (j + 1) % seg, (i + 1) * seg + j] }); return { v, f }; };
  const octa = () => ({ v: [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]], f: [[0,2,4],[2,1,4],[1,3,4],[3,0,4],[2,0,5],[1,2,5],[3,1,5],[0,3,5]].map(i => ({ i })) });
  const icosa = () => { const t = (1 + Math.sqrt(5)) / 2, n = x => { const l = Math.hypot(...x); return x.map(a => a / l); };
    const v = [[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(n);
    const f = [[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]].map(i => ({ i })); return { v, f }; };
  const torus = () => { const R = 1, r = 0.36, A = 20, B = 10, v = [], f = [];
    for (let a = 0; a < A; a++) for (let b = 0; b < B; b++) { const u = a / A * 6.283, w = b / B * 6.283; v.push([(R + r * Math.cos(w)) * Math.cos(u), r * Math.sin(w), (R + r * Math.cos(w)) * Math.sin(u)]); }
    for (let a = 0; a < A; a++) for (let b = 0; b < B; b++) f.push({ i: [a * B + b, a * B + (b + 1) % B, ((a + 1) % A) * B + (b + 1) % B, ((a + 1) % A) * B + b] }); return { v, f }; };
  const seed = () => lathe(Array.from({ length: 11 }, (_, k) => { const s = k / 10; return [-1.1 + 2.2 * s, 0.74 * Math.pow(Math.sin(Math.PI * Math.min(0.999, Math.max(0.001, s))), 0.85) * (1 - 0.55 * s)]; }), 10);
  const flower = () => { const N = 8, v = [[0, 0.22, 0]], f = [];
    for (let i = 0; i < N; i++) { const a = i / N * 6.283, p = v.length;
      v.push([Math.cos(a) * 0.3, 0.05, Math.sin(a) * 0.3], [Math.cos(a - 0.3) * 0.85, 0.12, Math.sin(a - 0.3) * 0.85], [Math.cos(a) * 1.55, 0.4, Math.sin(a) * 1.55], [Math.cos(a + 0.3) * 0.85, 0.12, Math.sin(a + 0.3) * 0.85]);
      f.push({ i: [p, p + 1, p + 2, p + 3] }); }
    for (let i = 0; i < N; i++) { const p = 1 + i * 4, q = 1 + ((i + 1) % N) * 4; f.push({ i: [0, p, q], c: [226, 168, 72] }); } return { v, f, open: true }; };
  const twist = () => { const K = 22, v = [], f = [];
    for (let k = 0; k <= K; k++) for (let j = 0; j < 3; j++) { const a = k * 0.16 + j * 2.094, r = 0.9 - 0.25 * Math.abs(k / K - 0.5) * 2; v.push([Math.cos(a) * r, -1.3 + 2.6 * k / K, Math.sin(a) * r]); }
    for (let k = 0; k < K; k++) for (let j = 0; j < 3; j++) f.push({ i: [k * 3 + j, k * 3 + (j + 1) % 3, (k + 1) * 3 + (j + 1) % 3, (k + 1) * 3 + j], alt: (j + k) % 2 }); return { v, f }; };

  // x, y — доли экрана; sz — размер в долях min(W,H)
  const OBJ = [
    { m: octa(),   col: [176, 166, 108], x: .13, y: .30, sz: .10, label: 'Octahedron', rx: .5, ry: .3, vy: .006, d: 14 },
    { m: seed(),   col: [234, 223, 176], x: .34, y: .64, sz: .12, label: 'Seed',       rx: .4, ry: 1, vy: .008, d: 22 },
    { m: flower(), col: [243, 231, 193], x: .52, y: .38, sz: .17, label: 'Flower',     rx: 1.05, ry: 0, vy: .005, d: 30, flat: true },
    { m: torus(),  col: [92, 100, 52],   x: .73, y: .66, sz: .13, label: 'Ring',       rx: .9, ry: .4, vy: .007, d: 20 },
    { m: icosa(),  col: [216, 199, 129],   x: .88, y: .30, sz: .10, label: 'Crystal',    rx: .3, ry: .8, vy: -.006, d: 12 },
    { m: twist(),  col: [140, 16, 34], alt: [234, 223, 176], x: .12, y: .70, sz: .105, label: 'Twist', rx: .25, ry: 0, vy: .009, d: 16 }
  ].map(o => ({ ...o, s: 1, ds: 0, vx: 0, ox: 0, oy: 0 }));

  place();
  const L = (() => { const a = [-0.45, -0.55, -0.7], l = Math.hypot(...a); return a.map(x => x / l); })();
  function project(o, t, mouse){
    const U = Math.min(W, H) * o.sz, cx = W * o.x + mouse.x * o.d, cy = H * o.y + Math.sin(t * 0.0012 + o.x * 9) * 8 * (motion.matches ? 0 : 1) + mouse.y * o.d, d = 5;
    const cr = Math.cos(o.ry), sr = Math.sin(o.ry), cx2 = Math.cos(o.rx), sx = Math.sin(o.rx);
    const P = o.m.v.map(([x, y, z]) => { const x1 = x * cr + z * sr, z1 = -x * sr + z * cr, y2 = y * cx2 - z1 * sx, z2 = y * sx + z1 * cx2, s = d / (d + z2) * o.s;
      return { x: cx + x1 * U * s, y: cy + y2 * U * s, z: z2, rx: x1, ry: y2 }; });
    return { P, cx, cy, U };
  }
  function drawObj(o, t, mouse, hot){
    const { P, cx, cy, U } = project(o, t, mouse); o.cache = { cx, cy, r: U * 1.05 * o.s };
    if(study){ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.beginPath(); ctx.ellipse(cx, H * 0.9, U * 0.9 * o.s, U * 0.12, 0, 0, 7); ctx.fill();}
    const faces = o.m.f.map(f => { const q = f.i.map(k => P[k]), z = q.reduce((s, p) => s + p.z, 0) / q.length;
      const a = [q[1].rx - q[0].rx, q[1].ry - q[0].ry, q[1].z - q[0].z], b = [q[2].rx - q[0].rx, q[2].ry - q[0].ry, q[2].z - q[0].z];
      let n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const l = Math.hypot(...n) || 1; n = n.map(x => x / l);
      if (n[2] > 0) n = n.map(x => -x);                                         // нормаль к зрителю
      return { q, z, lam: Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]), f }; }).sort((p, q) => q.z - p.z);
    faces.forEach(({ q, lam, f }) => { const base = f.c || (f.alt === 1 && o.alt ? o.alt : o.col), k = 0.42 + 0.78 * lam + (hot ? 0.08 : 0);
      const col = `rgb(${Math.min(255, base[0] * k) | 0},${Math.min(255, base[1] * k) | 0},${Math.min(255, base[2] * k) | 0})`;
      ctx.beginPath(); ctx.moveTo(q[0].x, q[0].y); for (let i = 1; i < q.length; i++) ctx.lineTo(q[i].x, q[i].y); ctx.closePath();
      ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.fill(); ctx.stroke(); });
  }

 const watcher=new ResizeObserver(place);watcher.observe(cv);
 const mouse={x:0,y:0,tx:0,ty:0};
 let hover,drag,last,far=0;
 function pick(p){return OBJ.find(o=>o.cache&&Math.hypot(p.x-o.cache.cx,p.y-o.cache.cy)<Math.max(22,o.cache.r*1.25))}
 cv.onpointerdown=e=>{
  const p=getPoint(e,cv);drag=hover=pick(p);last=p;far=0;
  if(drag){cv.setPointerCapture(e.pointerId);drag.ds=.06}
 };
 cv.onpointermove=e=>{
  const p=getPoint(e,cv);
  if(!motion.matches){mouse.tx=(p.x/W-.5)*-1;mouse.ty=(p.y/H-.5)*-1}
  if(drag&&last){
    const dx=p.x-last.x,dy=p.y-last.y;far+=Math.abs(dx)+Math.abs(dy);
    drag.vy=clamp(.012*dx,-.25,.25);drag.vx=clamp(.012*dy,-.25,.25);drag.ry+=drag.vy;drag.rx+=drag.vx;last=p
  }else{
   hover=pick(p);if(study)cv.style.cursor=hover?'grab':'default'
  }
 };
 cv.onpointerup=e=>{
   if(drag&&far<9){drag.ds=.14;drag.vy+=.08;Snd.note(OBJ.indexOf(drag)+1);}
   last=drag=null;if(e.pointerType==='touch')hover=null;
 };
 cv.onpointercancel=()=>{last=drag=hover=null};cv.onpointerleave=()=>{hover=null};
 const ordered=[...OBJ].sort((a,b)=>a.d-b.d);
 function frame(t){
  if(die)return;
  requestAnimationFrame(frame);
  if(!on()||(!study&&scrollP>.47))return;
  const reduce=motion.matches;
  mouse.x+=(mouse.tx-mouse.x)*.06;mouse.y+=(mouse.ty-mouse.y)*.06;ctx.clearRect(0,0,W,H);
  for(const o of ordered){
    if(o!==drag&&!reduce){o.ry+=o.vy;o.rx+=o.vx;o.vy+=((o.ry0??=(o.vy>0?.007:-.007))-o.vy)*.02;o.vx*=.97}
    o.ds+=((hover===o||drag===o?1.1:1)-o.s)*.12-o.ds*.25;o.s=reduce?1:Math.max(.2,o.s+o.ds);
    drawObj(o,t,mouse,hover===o)
  }
  if(hover){
    ctx.fillStyle='#f5f3ce';ctx.textAlign='center';ctx.font='bold 11px monospace';
    ctx.fillText(hover.label.toUpperCase(),clamp(hover.cache.cx,43,W-43),Math.min(H-3,hover.cache.cy+hover.cache.r+18))
  }
 }
 requestAnimationFrame(frame);return ()=>{die=true;watcher.disconnect()}
};
window.drawObjects(document.querySelector('#objects canvas'));
