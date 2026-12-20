'use strict';
const FONT='Courier New, monospace';
const hillY = (x, l, W, H) => H * (0.88 + 0.04 * l) + Math.sin(x * 0.004 + l * 2) * H * 0.03 + Math.sin(x * 0.011 + l) * H * 0.01;
function hills(ctx, W, H, l){ ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) ctx.lineTo(x, hillY(x, l, W, H)); ctx.lineTo(W, H); ctx.fillStyle = `rgba(30,0,8,${0.5 + 0.2 * l})`; ctx.fill(); }
const ang = (a, b) => { let d = b - a; while (d > Math.PI) d -= 6.2832; while (d < -Math.PI) d += 6.2832; return d; };

(() => {
  const sec = document.querySelector('.dial-art'), cv = sec.querySelector('canvas');
  const ITEMS=fmtNames.map((n,i)=>[pad(i+1),n]);
  let W, H, ctx, cx, cy, R, shadow = -Math.PI / 2, active = 0, hover = -1, selected = -1, ripples = [], moved = false, keyMode = false; const m = { x: 0, y: 0 };
  const size = () => { ({ W, H, ctx } = fit(cv)); cx = W / 2; cy = H * .5; R = Math.min(W * .32, H * .31); }; addEventListener('resize', size); size();
  const A = k => -Math.PI / 2 + k * 2 * Math.PI / 6, P = (k, r) => ({ x: cx + Math.cos(A(k)) * r, y: cy + Math.sin(A(k)) * r });

  let current=-1;
  const show=k=>{if(k===current)return;current=k;[...lists[1].children].forEach((b,i)=>b.classList.toggle('active',k===i))};
  window.turnDial=k=>{hover=-1;keyMode=true;active=k;show(k)};
  window.dialSize=()=>{size();active=0;hover=-1;keyMode=true;moved=false;shadow=A(0);show(0)};
  function pick(k){openWork(k)}
  cv.addEventListener('pointerdown',e=>{const {x,y}=getPoint(e,cv);let closest=0,min=Infinity;for(let k=0;k<6;k++){const p=P(k,R),d=Math.hypot(x-p.x,y-p.y);if(d<min){min=d;closest=k}}
    hover=min<Math.max(36,R*.53)?closest:-1;});
  cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top; moved = true; keyMode = false;
    hover = -1; for (let k = 0; k < 6; k++) { const p = P(k, R); if (Math.hypot(m.x - p.x, m.y - p.y) < 30) hover = k; } cv.style.cursor = hover >= 0 ? 'pointer' : 'default'; });
  cv.addEventListener('click', () => pick(hover >= 0 ? hover : active));
  cv.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: 5, ArrowUp: 5 }[e.key];
    if (d) { e.preventDefault(); hover=-1; keyMode = true; active = (active + d) % 6; show(active); Snd.note(active * 2); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(active); } });
  function draw(t){
    ctx.clearRect(0, 0, W, H); 
    let target = hover>=0 ? A(hover) : keyMode ? A(active) : moved ? Math.atan2(cy - m.y, cx - m.x) : A(0); shadow += ang(shadow, target) * (motion.matches ? 1 : 0.1);
    if (!keyMode) { let best = 0, bd = 9; for (let k = 0; k < 6; k++) { const d = Math.abs(ang(shadow, A(k))); if (d < bd) { bd = d; best = k; } }
      if (best !== active) { active = best; if (moved) Snd.note(active * 2); } if (moved || selected < 0) show(hover >= 0 ? hover : active); }
    const lit = hover >= 0 ? hover : active;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.15); g.addColorStop(0, 'rgba(100,0,17,.9)'); g.addColorStop(1, 'rgba(42,0,8,.9)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.12, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(243,231,193,.35)'; ctx.lineWidth = 1; ctx.stroke();
    for (let i = 0; i < 60; i++) { const a = i / 60 * 6.2832, l = i % 5 === 0 ? 14 : 6; ctx.strokeStyle = `rgba(243,231,193,${i % 5 === 0 ? .6 : .3})`; ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * R * 1.12, cy + Math.sin(a) * R * 1.12); ctx.lineTo(cx + Math.cos(a) * (R * 1.12 + l), cy + Math.sin(a) * (R * 1.12 + l)); ctx.stroke(); }
    if (moved) { const s = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, 70); s.addColorStop(0, 'rgba(255,214,130,.35)'); s.addColorStop(1, 'rgba(255,200,100,0)'); ctx.fillStyle = s; ctx.fillRect(m.x - 70, m.y - 70, 140, 140); }
    const L = R * 0.98, px = -Math.sin(shadow), py = Math.cos(shadow), sg = ctx.createLinearGradient(cx, cy, cx + Math.cos(shadow) * L, cy + Math.sin(shadow) * L);   // тень
    sg.addColorStop(0, 'rgba(0,0,0,.75)'); sg.addColorStop(1, 'rgba(0,0,0,.08)'); ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(cx + px * 8, cy + py * 8);
    ctx.lineTo(cx + Math.cos(shadow) * L + px * 2, cy + Math.sin(shadow) * L + py * 2); ctx.lineTo(cx + Math.cos(shadow) * L - px * 2, cy + Math.sin(shadow) * L - py * 2); ctx.lineTo(cx - px * 8, cy - py * 8); ctx.fill();
    ITEMS.forEach((it, k) => { const p = P(k, R), on = k === lit, r = Math.min(1,R/116)*(on ? 21 : 15), hg = ctx.createRadialGradient(p.x, p.y, r * .5, p.x, p.y, r * 3.2);
      hg.addColorStop(0, `rgba(255,200,120,${on ? .75 : .3})`); hg.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = hg; ctx.fillRect(p.x - r * 3.2, p.y - r * 3.2, r * 6.4, r * 6.4);
      const d = ctx.createRadialGradient(p.x - r * .3, p.y - r * .35, r * .1, p.x, p.y, r); d.addColorStop(0, '#fffbe6'); d.addColorStop(.7, '#eadfb0'); d.addColorStop(1, '#c9b980');
      ctx.fillStyle = d; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill();
      const q = P(k, R + Math.min(R*.36,(W<500?32:48))); ctx.textAlign = 'center'; ctx.fillStyle = '#f3e7c1'; ctx.globalAlpha = on ? 1 : .65; ctx.font = `10px ${FONT}`; ctx.fillText(it[0], q.x, q.y + (W>=590?-8:4));
      ctx.font = `700 12px ${FONT}`; if(W>=590&&H>380)ctx.fillText(it[1].toUpperCase(),q.x,q.y+10); ctx.globalAlpha = 1; });
    const gn = ctx.createRadialGradient(cx - 3, cy - 3, 1, cx, cy, 11); gn.addColorStop(0, '#fff3c4'); gn.addColorStop(1, '#b0a66c'); ctx.fillStyle = gn; ctx.beginPath(); ctx.arc(cx, cy, 10, 0, 7); ctx.fill();   // гномон
    ripples = ripples.filter(r => (r.a += .02) < 1); ripples.forEach(r => { ctx.strokeStyle = `rgba(243,231,193,${(1 - r.a) * .7})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(r.x, r.y, 20 + r.a * 70, 0, 7); ctx.stroke(); });
  }
  (function loop(t){ if (panel.open&&!sec.parentElement.hidden) draw(motion.matches?0:t); requestAnimationFrame(loop); })(0);
})();

(() => {
  const sec = document.getElementById('lost'), cv = sec.querySelector('canvas'),  mc = document.getElementById('mc'), mp = document.getElementById('mp'), replay = document.getElementById('replay'); let W, H, ctx;
  const orb = { x: -60, R: 30, v: 2.2, rot: 0, y: 0, hot: false, caught: 0, won: false };  let parts = [];
  const size = () => { ({ W, H, ctx } = fit(cv)); }; addEventListener('resize', size); size();
  window.startGame=replay.onclick=()=>{size();Object.assign(orb,{x:motion.matches?W/2:22,y:0,v:2.2,R:30,caught:0,won:false});parts=[];replay.hidden=true;mp.textContent='Catch the light five times.';mc.textContent='Caught 0 / 5'};
  cv.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();if(orb.x>=0&&orb.x<=W)catchOrb(orb.x,orb.y)}});
  cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); orb.hot = Math.hypot(e.clientX - r.left - orb.x, e.clientY - r.top - orb.y) < orb.R + 16; cv.style.cursor = orb.hot ? 'pointer' : 'default'; });
  cv.addEventListener('pointerdown', e => { const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
    catchOrb(mx,my); });
  function catchOrb(mx,my){
    if (orb.won || Math.hypot(mx - orb.x, my - orb.y) > orb.R + 16) return;
    orb.caught++; for (let i = 0; i < 40; i++) parts.push({ x: orb.x, y: orb.y, vx: (Math.random() - .5) * 7, vy: -1 - Math.random() * 5, a: 1 }); Snd.note(orb.caught * 2 - 1, .18);
    mc.textContent = `Caught ${orb.caught} / 5`;
    if (orb.caught >= 5) { orb.won = true; mp.textContent = 'You caught it. Welcome back.'; replay.hidden = false; }
    else { orb.v *= 1.22; orb.R = Math.max(16, orb.R * .88); orb.x = motion.matches ? 48+Math.random()*(W-96) : -orb.R - 40; } }
  function draw(t){
    ctx.clearRect(0, 0, W, H); hills(ctx, W, H, 0);
    if (orb.won) { orb.x += (W / 2 - orb.x) * .05; orb.R += (46 - orb.R) * .05; orb.y += (H * .4 - orb.y) * .05; }
    else { orb.x += motion.matches?0:orb.v; if (orb.x > W + orb.R + 40) { orb.x = -orb.R - 40; } orb.rot += orb.v / orb.R; orb.y = hillY(orb.x, 0.5, W, H) - orb.R * .55; }
    const { x, y, R } = orb, pulse = orb.won ? 1 + Math.sin(t * .004) * .1 : 1, h = ctx.createRadialGradient(x, y, R * .6, x, y, R * 3.6 * pulse);
    h.addColorStop(0, `rgba(255,200,120,${orb.hot ? .85 : .55})`); h.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = h; ctx.fillRect(x - R * 4, y - R * 4, R * 8, R * 8);
    const d = ctx.createRadialGradient(x - R * .3, y - R * .35, R * .1, x, y, R); d.addColorStop(0, '#fffbe6'); d.addColorStop(.7, '#eadfb0'); d.addColorStop(1, '#c9b980');
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fillStyle = d; ctx.fill(); ctx.clip(); ctx.fillStyle = 'rgba(160,125,80,.22)';
    for (let q = 0; q < 4; q++) { ctx.beginPath(); ctx.arc(x + Math.cos(orb.rot + q * 1.7) * R * .45, y + Math.sin(orb.rot * .7 + q * 2.3) * R * .4, R * (.12 + .06 * (q % 3)), 0, 7); ctx.fill(); } ctx.restore();
    parts = parts.filter(p => (p.a -= .02) > 0); parts.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .12; ctx.fillStyle = `rgba(255,236,170,${p.a})`; ctx.beginPath(); ctx.arc(p.x, p.y, 2.2, 0, 7); ctx.fill(); });
    hills(ctx, W, H, 1);
  }
  (function loop(t){ if (panel.open&&!sec.hidden) draw(t); requestAnimationFrame(loop); })(0);
})();
(() => {
  const sec = document.getElementById('contact'), cv = sec.querySelector('canvas'), h2 = sec.querySelector('h2'); let W, H, ctx, perches = [];
  h2.innerHTML='<span class="w">Let’s</span> <span class="w">grow</span><br><em class="w">something</em> <span class="w">together.</span>'; const visible=live(sec);
  function measure(){ ({ W, H, ctx } = fit(cv)); const q = sec.getBoundingClientRect(); perches = [];
    h2.querySelectorAll('.w').forEach(s => { const b = s.getBoundingClientRect(); for (let k = 0; k < 4; k++) perches.push({ x: b.left - q.left + b.width * (0.1 + 0.8 * (k + Math.random() * .6) / 4), y: b.top - q.top + 6 }); }); }
  measure(); addEventListener('resize', measure); if (document.fonts) document.fonts.ready.then(measure);
  const N = 22, F = Array.from({ length: N }, (_, i) => ({ x: Math.random() * 600 + 100, y: Math.random() * 300 + 100, vx: 0, vy: 0, ph: Math.random() * 6.28, ang: Math.random() * 6.28, rad: 40 + Math.random() * 110, sp: .6 + Math.random() * .8, perch: null }));
  const mouse = { x: 0, y: 0, in: false }; let lastMove = 0, active = false;
  sec.addEventListener('pointermove', e => { const q = sec.getBoundingClientRect(); mouse.x = e.clientX - q.left; mouse.y = e.clientY - q.top; mouse.in = true; active = true; lastMove = performance.now();
    F.forEach(f => { if (f.perch) { f.perch = null; f.vx = (Math.random() - .5) * 8; f.vy = -2 - Math.random() * 5; } }); });
  sec.addEventListener('pointerleave', () => { mouse.in = false; });
  const hillY = (x, l) => H * (0.88 + 0.04 * l) + Math.sin(x * 0.004 + l * 2) * H * 0.03 + Math.sin(x * 0.011 + l) * H * 0.01;
  let perched = false;
  (function loop(t){
    if(!visible()){requestAnimationFrame(loop);return} ctx.clearRect(0, 0, W, H);
    for (let l = 0; l < 2; l++) { ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) ctx.lineTo(x, hillY(x, l)); ctx.lineTo(W, H); ctx.fillStyle = `rgba(20,0,6,${0.55 + 0.2 * l})`; ctx.fill(); }
    const idle = motion.matches || t - lastMove > 1400;
    if (idle && !perched && perches.length) { perched = true; const pool = perches.slice().sort(() => Math.random() - .5); F.forEach((f, i) => { f.perch = pool[i % pool.length]; }); }
    if (!idle) perched = false;
    F.forEach(f => {
      let a;
      if (f.perch) { f.x += (f.perch.x - f.x) * 0.045; f.y += (f.perch.y - f.y) * 0.045; a = motion.matches?.5:0.15 + 0.85 * Math.pow(Math.max(0, Math.sin(t * 0.0016 + f.ph)), 3); }
      else {
        const cx = active && mouse.in ? mouse.x : W * .5 + Math.sin(t * 0.0003 + f.ph) * W * .25, cy = active && mouse.in ? mouse.y : H * .45 + Math.cos(t * 0.0004 + f.ph) * H * .2;
        const tx = cx + Math.cos(f.ang + t * 0.0006 * f.sp) * f.rad, ty = cy + Math.sin(f.ang + t * 0.0007 * f.sp) * f.rad * .7;
        f.vx += (tx - f.x) * 0.0011 * 16 + Math.sin(t * 0.002 + f.ph) * 0.05; f.vy += (ty - f.y) * 0.0011 * 16 + Math.cos(t * 0.0017 + f.ph) * 0.05;
        f.vx *= 0.94; f.vy *= 0.94; f.x += f.vx * (motion.matches ? 0 : 1); f.y += f.vy * (motion.matches ? 0 : 1); a = 0.55 + 0.45 * Math.sin(t * 0.004 + f.ph);
      }
      const R = f.perch ? 13 : 22, g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, R);
      g.addColorStop(0, `rgba(255,236,170,${a})`); g.addColorStop(.25, `rgba(255,214,120,${a * .55})`); g.addColorStop(1, 'rgba(255,200,100,0)');
      ctx.fillStyle = g; ctx.fillRect(f.x - R, f.y - R, R * 2, R * 2); ctx.fillStyle = `rgba(255,252,230,${Math.min(1, a + .2)})`; ctx.beginPath(); ctx.arc(f.x, f.y, 1.6, 0, 7); ctx.fill();
    });
    requestAnimationFrame(loop);
  })(0);
})();
(() => {
  const unit = 'Graphic design ✕ Multimedia ✕ Visual storytelling ✕ ';
  const rows = [...document.querySelectorAll('.marq')].map((el, i) => {
    const tr = document.createElement('div'); tr.className = 'track';
    for (let g = 0; g < 2; g++) { const s = document.createElement('span'); s.innerHTML = unit.replaceAll('✕','<i>✳︎</i>').repeat(2); tr.appendChild(s); }
    el.appendChild(tr); return { tr, x: 0, mul: i ? -1 : 1 }; });
  let lastY = scrollY, vel = 0, dir = 1, lastT = performance.now();
  (function loop(now){
    const dt = Math.min((now - lastT) / 16.67, 3); lastT = now; const dy = scrollY - lastY; lastY = scrollY;
    vel += (dy - vel) * 0.12; if (vel > 0.6) dir = 1; else if (vel < -0.6) dir = -1;
    const speed = (motion.matches?0:.65 + Math.abs(vel) * .44) * dt;
    rows.forEach(r => { const w = r.tr.firstChild.offsetWidth || 1; r.x -= speed * dir * r.mul; if (r.x <= -w) r.x += w; if (r.x > 0) r.x -= w; r.tr.style.transform = `translate3d(${r.x}px,0,0)`; });
    requestAnimationFrame(loop);
  })(lastT);
})();

(() => {
  const cv = document.getElementById('vine'); let W, H, ctx, pp = 0; const size = () => { ({ W, H, ctx } = fit(cv)); }; addEventListener('resize', size); size();
  const Y0 = () => H - 24, Y1 = () => 24, X = s => W / 2 + Math.sin(s * 22) * Math.min(W*.18,8);
  (function loop(){
    const max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? scrollY / max : 0; pp += (p-pp)*(motion.matches?1:.14);
    ctx.clearRect(0, 0, W, H); const at = s => ({ x: X(s), y: Y0() - s * (Y0() - Y1()) });
    ctx.strokeStyle = 'rgba(243,231,193,.18)'; ctx.lineWidth = 1; ctx.beginPath(); for (let s = 0; s <= 1; s += 0.01) { const q = at(s); s ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y); } ctx.stroke();   // «след» всей лозы
    ctx.strokeStyle = '#b0a66c'; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.beginPath(); for (let s = 0; s <= pp; s += 0.005) { const q = at(s); s ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y); } ctx.stroke();
    for (let n = 0, s = 0.03; s < pp - 0.005; n++, s += 0.04) { const q = at(s), side = n % 2 ? 1 : -1, len = Math.min(W*.28,12) * Math.min(1, (pp - s) / 0.05);
      ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(-Math.PI / 2 + side * 0.95); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * .5, -len * .3, len, 0); ctx.quadraticCurveTo(len * .5, len * .3, 0, 0);
      ctx.fillStyle = n % 2 ? '#b0a66c' : '#a09759'; ctx.fill(); ctx.restore(); }
    const tip = at(pp), g = ctx.createRadialGradient(tip.x, tip.y, 1, tip.x, tip.y, 14); g.addColorStop(0, 'rgba(255,230,160,.95)'); g.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = g; ctx.fillRect(tip.x - 14, tip.y - 14, 28, 28);
    if (pp > 0.97) for (let i = 0; i < 6; i++) { ctx.save(); ctx.translate(tip.x, tip.y); ctx.rotate(i / 6 * 6.283); ctx.beginPath(); ctx.ellipse(9, 0, 9, 4, 0, 0, 7); ctx.fillStyle = '#f3e7c1'; ctx.fill(); ctx.restore(); }
    requestAnimationFrame(loop);
  })();
})();

(() => {
  if (motion.matches || matchMedia('(pointer: coarse)').matches) return;
  const cv = document.getElementById('marks'); let W, H, ctx; const size = () => { ({ W, H, ctx } = fit(cv)); }; addEventListener('resize', size); size();
  let marks = [], lx = null, ly = null, n = 0;
  addEventListener('pointermove', e => { if (lx === null) { lx = e.clientX; ly = e.clientY; return; }
    const d = Math.hypot(e.clientX - lx, e.clientY - ly); if (d < 55) return;
    marks.push({ x: e.clientX, y: e.clientY, vx: (e.clientX - lx) * 0.02, vy: (e.clientY - ly) * 0.02 - 0.15, rot: Math.random() * 1.5, vr: (Math.random() - .5) * 0.05, age: 0, plus: n++ % 2 === 0, s: 3 + Math.min(6, d * 0.06) });
    lx = e.clientX; ly = e.clientY; }, { passive: true });
  (function loop(){
    if(marks.length===0){requestAnimationFrame(loop);return} ctx.clearRect(0, 0, W, H); marks = marks.filter(m => (m.age += 1 / 60) < 1);
    marks.forEach(m => { m.x += m.vx; m.y += m.vy; m.rot += m.vr; const a = 1 - m.age; ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(m.rot + (m.plus ? 0 : Math.PI / 4));
      ctx.strokeStyle = `rgba(243,231,193,${a * 0.85})`; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-m.s, 0); ctx.lineTo(m.s, 0); ctx.moveTo(0, -m.s); ctx.lineTo(0, m.s); ctx.stroke(); ctx.restore(); });
    requestAnimationFrame(loop);
  })();
})();

// The retouching lens can be pinned open by touch or keyboard.
(()=>{
 const lens=$('#lens'),visible=live(lens);
 let x=.5,y=.5,mx=.5,my=.5,down=false,moved=false,scale=1,start=0,distance=0,pt;
 function follow(e){
  const p=getPoint(e,lens);
  mx=clamp(p.x/lens.offsetWidth);my=clamp(p.y/lens.offsetHeight);moved=true;
  if(down&&pt)distance=Math.max(distance,Math.hypot(p.x-pt.x,p.y-pt.y));
 }
 lens.onpointermove=follow;
 lens.onpointerdown=e=>{down=true;distance=0;start=performance.now();pt=getPoint(e,lens);follow(e)};
 lens.onpointerup=lens.onpointercancel=lens.onpointerleave=()=>{down=false};
 lens.onclick=e=>{
  if(e.detail&&(performance.now()-start>340||distance>12))return;
  const on=lens.getAttribute('aria-pressed')!=='true';lens.setAttribute('aria-pressed',on);
  $('#look').textContent=on?'Tap to restore lens':'Hold to widen · Tap for colour';
 };
 renderLoop(t=>{
  if(!visible())return;
  if(!moved&&!motion.matches){mx=.5+Math.sin(t*.0006)*.22;my=.5+Math.cos(t*.0008)*.18}
  const k=motion.matches?1:.17;
  x+=(mx-x)*k;y+=(my-y)*k;scale+=((down?1.85:1)-scale)*k;
  lens.style.setProperty('--x',100*x+'%');lens.style.setProperty('--y',100*y+'%');lens.style.setProperty('--radius',lens.clientWidth*.235*scale+'px')
 })
})();
// Six botanical silhouettes, with a stem, folded leaves, and opening petals.
(()=>{
 const cv=$('#bed'),status=$('#quantity'),visible=live(cv);
 let ctx,W,H,blooms=[],initial=true;
 const wine='#640011',olive='#5b5e28',cream='#f5f3ce';
 function size(){({W,H,ctx}=fit(cv))}
 new ResizeObserver(size).observe(cv);size();
 const presets=[[.02,.54],[.12,.66],[.21,.51],[.32,.76],[.41,.61],[.51,.73],[.6,.53],[.7,.68],[.8,.49],[.9,.72],[.98,.58]];
 const list=presets.map(([x,y],i)=>({x,y,kind:i%6,time:-3000,r:.89+Math.cos(i*2)*.19}));
 function sync(){
   status.textContent=blooms.length?String(blooms.length).padStart(2,'0')+' planted':'Tap anywhere to plant';
   $('#undo').disabled=!blooms.length;$('#clear').disabled=!initial&&!blooms.length
 }
 function plant(x,y){
  if(blooms.length>=100)blooms.shift();
  const k=blooms.length%6;
  blooms.push({x:clamp(x,.04,.96),y:clamp(y,.12,.83),kind:k,r:1+Math.random()*.38,time:performance.now()});sync();Snd.note(k+1)
 }
 cv.onclick=e=>{let p=getPoint(e,cv);plant(p.x/W,p.y/H)};
 cv.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();plant(.12+Math.random()*.76,.39+Math.random()*.35)}};
 $('#undo').onclick=()=>{blooms.pop();sync()};
 $('#clear').onclick=()=>{initial=false;blooms=[];sync()};sync();
 const petal=(x,y,a,w,h,color,bend=false)=>{
   ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle=color;ctx.beginPath();
   if(bend){ctx.moveTo(0,0);ctx.bezierCurveTo(-w,-h*.5,-w*.5,-h,0,-h);ctx.quadraticCurveTo(w,-h*.55,0,0)}
   else ctx.ellipse(0,-h*.53,w,h*.54,0,0,tau);
   ctx.fill();ctx.restore()
 };
 function paint(o,t,id){
  const k=o.kind, progress=motion.matches?1:clamp((t-o.time)/1460),st=ease(progress/.6),f=ease((progress-.42)/.58);
  const r=Math.min(H*.083,W*.082)*o.r;
  const x=o.x*W,y=H-42,u=(motion.matches?0:Math.sin(t*.00116+o.x*13))*.16+Math.sin(id*4)*.28;
  const ax=x+r*u*st,ay=y-(y-o.y*H)*st;
  ctx.save();ctx.lineWidth=Math.max(1,r*.046);ctx.strokeStyle=olive;
  ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x+r*u*2,y-(y-ay)*.5,x-r*u*.5,y-(y-ay)*.7,ax,ay);ctx.stroke();
  const ll=Math.min((y-ay)*.33,r*1.52);
  petal(x+r*u*.66,y-(y-ay)*.28,-.89,ll*.268,ll,olive,true);
  petal(x+r*u*.66,y-(y-ay)*.48,.73,ll*.245,ll*.85,olive,true);
  ctx.translate(ax,ay);ctx.rotate(u*1.4+(1-f)*.5);ctx.scale(f,f);
  const n=[8,5,12,4,6,9][k],color=k===2||k===4?olive:wine;
  for(let i=0;i<n;i++){
    const a=tau*i/n;
    petal(0,0,a,[.2,.36,.13,.4,.29,.23][k]*r,r*(k===3?.86:1),color,k===2||k===4);
    if(k===1||k===5)petal(0,0,a,.035*r,.78*r,cream,true)
  }
  for(let c=0;c<3;c++){ctx.beginPath();ctx.arc(0,0,[.27,.18,.095][c]*r,0,tau);ctx.fillStyle=[cream,olive,cream][c];ctx.fill()}
  ctx.restore()
 }
 renderLoop(t=>{if(!visible())return;ctx.clearRect(0,0,W,H);
   if(initial)list.forEach((o,i)=>{if(W>620||i%2===1)paint(o,t,i)});
   blooms.forEach((o,i)=>paint(o,t,i))
 })
})();
(()=>{
 if(touch.matches||motion.matches)return;
 let angle=0,x=-100,y=-100,rot=0;
 const pointer=$('#cursor'),move=()=>{pointer.style.transform='translate3d('+(x-13)+'px,'+(y-13)+'px,0) rotate('+rot+'deg)'};
 addEventListener('pointermove',e=>{if(e.pointerType==='touch'||panel.open)return;document.body.classList.add('follow');x=e.clientX;y=e.clientY;move()});
 addEventListener('pointerdown',()=>angle+=144);
 document.documentElement.addEventListener('pointerleave',()=>document.body.classList.remove('follow'));
 renderLoop(()=>{if(Math.abs(rot-angle)>.1){rot+=(angle-rot)*.16;move()}})
})();
