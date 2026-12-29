/* Original, self-contained space arcade. No storage, external assets or requests. */
window.NovaArcade=(()=>{
let cleanup=()=>{};
function mount(ui){
 cleanup();
 const c=ui.canvas,ctx=c.getContext('2d',{alpha:false});
 if(!ctx){ui.info.textContent='В этом браузере игра недоступна.';ui.start.disabled=true;return;}
 const portrait=window.innerWidth<=620;const W=portrait?500:720,H=portrait?650:530;c.width=W;c.height=H;
 const rand=(a,b)=>a+Math.random()*(b-a),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const keys=new Set(),listeners=[];let running=false,paused=false,alive=true,frame=0,last=0,clock=0,score=0,wave=1,hp=3,ship,aliens,shots,bolts,sparks,pickups,spawn,fire,invuln,target=null,activePointer=null;
 const stars=Array.from({length:125},()=>({x:rand(0,W),y:rand(0,H),r:rand(.45,1.9),v:rand(18,115),a:rand(.3,.9)}));
 const listen=(el,n,fn,opt)=>{el.addEventListener(n,fn,opt);listeners.push(()=>el.removeEventListener(n,fn,opt));};
 function reset(){ship={x:W/2,y:H-65,tilt:0};aliens=[];shots=[];bolts=[];sparks=[];pickups=[];clock=0;score=0;wave=1;hp=3;spawn=.9;fire=.05;invuln=0;target=null;activePointer=null;keys.clear();hud();}
 function hud(){ui.score.textContent=String(score);ui.wave.textContent=String(wave);ui.shield.textContent=hp+'/3';}
 function burst(x,y,color,n=15){for(let i=0;i<n;i++){let a=rand(0,6.283),v=rand(20,180);sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rand(.22,.56),color});}}
 function addEnemy(){
  let drone=Math.random()<Math.min(.36+wave*.035,.65);
  let r=drone?19:rand(16,30),x=rand(r+12,W-r-12);
  aliens.push({x,y:-r-15,base:x,r,drone,life:drone?2:Math.round(r/12),v:rand(65,105)+wave*9,angle:rand(0,6.28),rot:rand(-1.5,1.5),phase:rand(0,6.28),shoot:rand(1.7,3.8),age:0,shape:Array.from({length:9},()=>rand(.77,1.16))});
 }
 function damage(){if(invuln>0)return;hp--;invuln=1.35;burst(ship.x,ship.y,'#f8b77c',25);hud();if(hp<=0)end();}
 function end(){running=false;paused=false;keys.clear();target=null;ui.pause.disabled=true;ui.pause.textContent='Пауза';ui.pause.setAttribute('aria-pressed','false');ui.title.textContent='Полёт завершён';ui.info.textContent='Счёт: '+score+'   |   Волна: '+wave;ui.start.innerHTML='Лететь ещё раз <span>↗</span>';ui.overlay.hidden=false;}
 function start(){reset();running=true;paused=false;last=0;ui.overlay.hidden=true;ui.pause.disabled=false;ui.pause.textContent='Пауза';ui.pause.setAttribute('aria-pressed','false');c.focus({preventScroll:true});}
 function pause(value=!paused){if(!running)return;paused=value;keys.clear();target=null;last=0;ui.pause.textContent=paused?'Продолжить':'Пауза';ui.pause.setAttribute('aria-pressed',String(paused));if(paused){ui.title.textContent='Пауза';ui.info.textContent='Возвращайся, когда захочешь';ui.start.innerHTML='Продолжить <span>↗</span>';ui.overlay.hidden=false;}else{ui.overlay.hidden=true;c.focus({preventScroll:true});}}
 function point(e){let r=c.getBoundingClientRect();return {x:clamp((e.clientX-r.left)/r.width*W,27,W-27),y:clamp((e.clientY-r.top)/r.height*H-(e.pointerType==='touch'?36:0),35,H-27)};}
 listen(c,'pointerdown',e=>{if(!running||paused)return;activePointer=e.pointerId;c.setPointerCapture?.(e.pointerId);target=point(e);c.focus({preventScroll:true});});
 listen(c,'pointermove',e=>{if(!running||paused)return;if(e.pointerType==='mouse'||activePointer===e.pointerId)target=point(e);});
 listen(c,'pointerup',e=>{if(e.pointerId===activePointer){activePointer=null;target=null;}});
 listen(c,'pointercancel',()=>{activePointer=null;target=null;});
 const movement=new Set(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d','ц','ф','ы','в']);
 function key(e){return e.key.length===1?e.key.toLowerCase():e.key;}
 listen(window,'keydown',e=>{if(!running||!c.isConnected)return;let k=key(e);if(k==='p'||k==='з'){if(!e.repeat){e.preventDefault();pause();}return;}if(paused)return;if(movement.has(k)){e.preventDefault();target=null;keys.add(k);}});
 listen(window,'keyup',e=>keys.delete(key(e)));
 listen(window,'blur',()=>{if(running&&!paused)pause(true);});
 listen(document,'visibilitychange',()=>{if(document.hidden&&running&&!paused)pause(true);});
 ui.start.onclick=()=>{if(running&&paused)pause(false);else start();};ui.pause.onclick=()=>pause();
 function moving(...ks){return ks.some(k=>keys.has(k));}
 function update(dt){
  clock+=dt;let nw=1+Math.floor(clock/18);if(nw!==wave){wave=nw;hud();burst(W/2,80,'#ebc081',14);}
  invuln=Math.max(0,invuln-dt);
  let dx=Number(moving('ArrowRight','d','в'))-Number(moving('ArrowLeft','a','ф')),dy=Number(moving('ArrowDown','s','ы'))-Number(moving('ArrowUp','w','ц'));
  if(dx||dy){let norm=Math.hypot(dx,dy);ship.x+=dx/norm*300*dt;ship.y+=dy/norm*300*dt;ship.tilt+=(dx*.24-ship.tilt)*Math.min(1,dt*12);}
  else if(target){let px=target.x-ship.x,py=target.y-ship.y,dist=Math.hypot(px,py),step=Math.min(dist,360*dt);if(dist>.01){ship.x+=px/dist*step;ship.y+=py/dist*step;}ship.tilt+=(clamp(px/80,-.28,.28)-ship.tilt)*Math.min(1,dt*10);}
  else ship.tilt*=Math.pow(.001,dt);
  ship.x=clamp(ship.x,25,W-25);ship.y=clamp(ship.y,35,H-25);
  fire-=dt;if(fire<=0){fire=.16;shots.push({x:ship.x-9,y:ship.y-19},{x:ship.x+9,y:ship.y-19});}
  spawn-=dt;if(spawn<=0){addEnemy();spawn=rand(.48,.98)*Math.max(.43,1-(wave-1)*.063);}
  for(let s of shots)s.y-=470*dt;
  for(let a of aliens){a.age+=dt;a.y+=a.v*dt;a.angle+=a.rot*dt;if(a.drone){a.x=clamp(a.base+Math.sin(a.age*2+a.phase)*54,a.r,W-a.r);a.shoot-=dt;if(a.shoot<=0&&a.y>10&&a.y<H-100){a.shoot=rand(2,3.6);bolts.push({x:a.x,y:a.y+12,vx:clamp((ship.x-a.x)*.36,-90,90),vy:180+wave*8});}}}
  for(let b of bolts){b.x+=b.vx*dt;b.y+=b.vy*dt;}
  for(let p of pickups){p.y+=p.v*dt;p.a+=dt*2;}
  for(let s of sparks){s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;}
  for(let a of aliens){if(a.dead)continue;for(let s of shots){if(s.dead)continue;if(Math.hypot(s.x-a.x,s.y-a.y)<a.r+3){s.dead=true;a.life--;burst(s.x,s.y,a.drone?'#77d0f0':'#edb979',4);if(a.life<=0){a.dead=true;score+=a.drone?150:75;burst(a.x,a.y,a.drone?'#7eddf4':'#eec18b',19);if(hp<3&&Math.random()<.14)pickups.push({x:a.x,y:a.y,v:80,a:0});hud();break;}}}
    if(!a.dead&&Math.hypot(a.x-ship.x,a.y-ship.y)<a.r+16){a.dead=true;burst(a.x,a.y,'#f1b079',14);damage();}
  }
  for(let b of bolts){if(!b.dead&&Math.hypot(b.x-ship.x,b.y-ship.y)<18){b.dead=true;damage();}}
  for(let p of pickups){if(!p.dead&&Math.hypot(p.x-ship.x,p.y-ship.y)<29){p.dead=true;hp=Math.min(3,hp+1);score+=25;burst(ship.x,ship.y,'#96edc6',22);hud();}}
  shots=shots.filter(s=>!s.dead&&s.y>-25);aliens=aliens.filter(a=>!a.dead&&a.y<H+60);bolts=bolts.filter(b=>!b.dead&&b.y<H+25&&b.x>-30&&b.x<W+30);sparks=sparks.filter(s=>s.life>0);pickups=pickups.filter(p=>!p.dead&&p.y<H+20);
 }
 const bg=ctx.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#10152a');bg.addColorStop(.55,'#090d1a');bg.addColorStop(1,'#1c1730');
 function polygon(pts,fill,stroke,width=1){ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}}
 function drawShip(){
  if(hp<=0)return;ctx.save();ctx.translate(ship.x,ship.y);ctx.rotate(ship.tilt);
  if(invuln>0&&Math.floor(invuln*12)%2)ctx.globalAlpha=.48;
  const g=ctx.createLinearGradient(0,13,0,43);g.addColorStop(0,'#fff0bd');g.addColorStop(.28,'#6be3fc');g.addColorStop(1,'#4289ff00');
  polygon([[-13,11],[-3,12],[-8,33+Math.sin(clock*20)*6]],g);polygon([[3,12],[13,11],[8,33-Math.sin(clock*20)*6]],g);
  polygon([[0,-28],[-12,-5],[-31,18],[-18,23],[-7,12],[7,12],[18,23],[31,18],[12,-5]],'#5b587f','#bbb4e2',1.5);
  polygon([[0,-28],[-10,-2],[-8,18],[0,13],[8,18],[10,-2]],'#f7e3bb','#fff0d7');
  polygon([[-28,17],[-17,9],[-13,17],[-18,21]],'#8be9ef');polygon([[28,17],[17,9],[13,17],[18,21]],'#8be9ef');
  ctx.fillStyle='#19273e';ctx.beginPath();ctx.ellipse(0,-5,7.5,10,0,0,7);ctx.fill();
  ctx.fillStyle='#613948';ctx.beginPath();ctx.ellipse(0,-6,5.4,6.5,0,0,7);ctx.fill();
  ctx.fillStyle='#f0b89b';ctx.beginPath();ctx.ellipse(0,-4,3.5,4.7,0,0,7);ctx.fill();
  ctx.fillStyle='#a1e5f4';ctx.fillRect(-3,-8,6,2.4);
  if(invuln>0){ctx.strokeStyle='#7eddf488';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,37,35,0,0,7);ctx.stroke();}
  ctx.restore();
 }
 function drawEnemy(a){
  ctx.save();ctx.translate(a.x,a.y);
  if(a.drone){let r=a.r;polygon([[-r,-4],[-r*.62,-r*.78],[0,-r*.35],[r*.62,-r*.78],[r,-4],[r*.58,r*.76],[-r*.58,r*.76]],'#574861','#c792e3',1.6);polygon([[-r*.53,0],[0,-r*.52],[r*.53,0],[0,r*.5]],'#29263e','#b9acff');ctx.fillStyle='#fa9eb1';ctx.beginPath();ctx.ellipse(0,1,r*.48,3.2,0,0,7);ctx.fill();ctx.fillStyle='#8c77d9';ctx.fillRect(-r*.8,7,5,4);ctx.fillRect(r*.55,7,5,4);}
  else{ctx.rotate(a.angle);let r=a.r,pts=a.shape.map((v,i)=>[Math.cos(i/9*6.283)*r*v,Math.sin(i/9*6.283)*r*v]);polygon(pts,'#625260','#b29594',1.4);polygon([[-r*.6,-r*.1],[-r*.16,-r*.58],[r*.35,-r*.25],[r*.13,r*.18]],'#958184');polygon([[r*.23,r*.12],[r*.65,r*.24],[r*.15,r*.65],[-r*.1,r*.38]],'#3c3545');ctx.strokeStyle='#c1a08a70';ctx.beginPath();ctx.moveTo(-r*.65,0);ctx.lineTo(-r*.15,-r*.12);ctx.lineTo(r*.05,r*.44);ctx.stroke();}
  ctx.restore();
 }
 function draw(dt){
  ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  let nebula=ctx.createRadialGradient(W*.8,H*.24,0,W*.8,H*.24,W*.58);nebula.addColorStop(0,'#754a8d24');nebula.addColorStop(1,'#754a8d00');ctx.fillStyle=nebula;ctx.fillRect(0,0,W,H);
  for(let s of stars){if(!paused){s.y+=s.v*dt*(running?1:.25);if(s.y>H+8){s.y=-8;s.x=rand(0,W);}}ctx.fillStyle='rgba(225,227,255,'+s.a+')';ctx.fillRect(s.x,s.y,s.r,s.r*(running?1+s.v/65:1));}
  for(let p of pickups){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);polygon([[0,-12],[12,0],[0,12],[-12,0]],'#2f8e98','#a6f7ce',2);ctx.restore();ctx.strokeStyle='#d5fff1';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(p.x-5,p.y);ctx.lineTo(p.x+5,p.y);ctx.moveTo(p.x,p.y-5);ctx.lineTo(p.x,p.y+5);ctx.stroke();}
  for(let a of aliens)drawEnemy(a);
  for(let s of shots){ctx.fillStyle='#92f8e5';ctx.fillRect(s.x-1.6,s.y-10,3.2,14);ctx.fillStyle='#63bde744';ctx.fillRect(s.x-4,s.y-12,8,17);}
  for(let b of bolts){ctx.fillStyle='#ff98b8';ctx.beginPath();ctx.ellipse(b.x,b.y,3.2,7,0,0,7);ctx.fill();}
  for(let s of sparks){ctx.globalAlpha=Math.min(1,s.life*3);ctx.fillStyle=s.color;ctx.fillRect(s.x,s.y,2.7,2.7);}ctx.globalAlpha=1;
  drawShip();
 }
 function loop(t){if(!alive)return;let dt=last?Math.min(.035,(t-last)/1000):0;last=t;if(running&&!paused)update(dt);draw(dt);frame=requestAnimationFrame(loop);}
 reset();draw(0);frame=requestAnimationFrame(loop);
 cleanup=()=>{alive=false;running=false;cancelAnimationFrame(frame);keys.clear();listeners.forEach(f=>f());ui.start.onclick=null;ui.pause.onclick=null;cleanup=()=>{};};
}
return {mount,stop:()=>cleanup()};
})();
