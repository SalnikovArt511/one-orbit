/* Three independent mini-games. All can be skipped. */
window.SunGames=(()=>{
const shapes={
 heart:[[.5,.83],[.16,.45],[.18,.29],[.35,.2],[.5,.37],[.65,.2],[.82,.29],[.84,.45],[.5,.83]],
 plane:[[.12,.33],[.9,.13],[.64,.86],[.48,.57],[.12,.33],[.9,.13],[.48,.57],[.39,.75]],
 flower:[[.5,.48],[.35,.23],[.5,.14],[.65,.23],[.5,.48],[.78,.36],[.83,.56],[.5,.48],[.2,.56],[.22,.36],[.5,.48],[.5,.89]],
 house:[[.23,.83],[.23,.45],[.5,.15],[.77,.45],[.77,.83],[.23,.83],[.42,.83],[.42,.59],[.58,.59],[.58,.83]],
 star:[[.5,.1],[.6,.38],[.9,.38],[.66,.56],[.76,.86],[.5,.68],[.24,.86],[.34,.56],[.1,.38],[.4,.38],[.5,.1]],
 cupola:[[.22,.78],[.22,.48],[.3,.33],[.5,.19],[.7,.33],[.78,.48],[.78,.78],[.22,.78],[.5,.78],[.5,.48],[.5,.19],[.5,.08]],
 letter:[[.16,.25],[.84,.25],[.84,.77],[.16,.77],[.16,.25],[.5,.55],[.84,.25]],
 kite:[[.5,.1],[.78,.38],[.5,.67],[.22,.38],[.5,.1],[.5,.67],[.62,.76],[.46,.86],[.56,.94]]
};
let stop=()=>{};
function mount(type,pattern,canvas,status,done){
 stop(); const ctx=canvas.getContext('2d');const w=canvas.width=640,h=canvas.height=460;let alive=true,frame=0,finished=false;const handlers=[];
 const listen=(target,name,fn)=>{target.addEventListener(name,fn);handlers.push(()=>target.removeEventListener(name,fn));};
 stop=()=>{alive=false;cancelAnimationFrame(frame);handlers.forEach(fn=>fn());};
 const pos=e=>{let r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*w/r.width,(e.clientY-r.top)*h/r.height]};
 const rand=i=>{let x=Math.sin(i*12.9898+78.233)*43758.5453;return x-Math.floor(x)};
 function bg(){ctx.globalCompositeOperation='source-over';ctx.fillStyle='#0a0d16';ctx.fillRect(0,0,w,h);for(let i=0;i<120;i++){ctx.globalAlpha=.16+rand(i+40)*.55;ctx.fillStyle='#e7d5b6';ctx.beginPath();ctx.arc(rand(i)*w,rand(i+167)*h,.5+rand(i+700)*1.3,0,7);ctx.fill()}ctx.globalAlpha=1;}
 function light(x,y,r=5,color='#ffe3a7'){let g=ctx.createRadialGradient(x,y,0,x,y,r*5);g.addColorStop(0,'#ffce8999');g.addColorStop(1,'#ffce8900');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*5,0,7);ctx.fill();ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();}
 function finish(){if(finished)return;finished=true;status.textContent='Готово. ✧';setTimeout(()=>{if(alive)done()},400);}
 if(type==='constellation'){
 const pts=(shapes[pattern]||shapes.heart).map(([x,y])=>[x*w,y*h]);let step=0;
 function draw(){bg();ctx.strokeStyle='#e8b976';ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<step;i++){let [x,y]=pts[i];if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.stroke();pts.forEach(([x,y],i)=>{if(i<step)light(x,y,4);else{ctx.fillStyle=i===step?'#fff2c6':'#b0a7a5';ctx.beginPath();ctx.arc(x,y,i===step?7:3,0,7);ctx.fill();if(i===step){ctx.strokeStyle='#efc38299';ctx.beginPath();ctx.arc(x,y,16,0,7);ctx.stroke();ctx.fillStyle='#e5c389';ctx.font='14px sans-serif';ctx.fillText(String(i+1),x+19,y-10)}}});status.textContent='Звёзды: '+step+' / '+pts.length; }
 function advance(){if(finished)return;step++;draw();if(step>=pts.length)finish();}
 listen(canvas,'pointerdown',e=>{let [x,y]=pos(e),p=pts[step];if(p&&Math.hypot(x-p[0],y-p[1])<42)advance()});listen(canvas,'keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();advance()}});draw();
 }else if(type==='meteor'){
 let count=0,x=0,y=0,t0=performance.now(),now=0;const reduce=document.documentElement.classList.contains('reduce-motion')||matchMedia('(prefers-reduced-motion: reduce)').matches;
 function draw(t){if(!alive)return;now=t;bg();let p=reduce?.45:((t-t0)%4600)/4600;x=80+p*(w-160);y=54+((p*1.1+count*.18)%1)*(h-120);let g=ctx.createLinearGradient(x-105,y-60,x,y);g.addColorStop(0,'#ffbf7600');g.addColorStop(1,'#ffeac9');ctx.strokeStyle=g;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x-105,y-60);ctx.lineTo(x,y);ctx.stroke();light(x,y,8);ctx.strokeStyle='#dca8774c';ctx.beginPath();ctx.arc(x,y,32,0,7);ctx.stroke();for(let i=0;i<count;i++)light(w/2-35+i*35,h-26,3);if(!finished)frame=requestAnimationFrame(draw);}
 function catchStar(){if(finished)return;count++;status.textContent='Поймано: '+count+' / 3';t0=now;if(count===3)finish();}
 listen(canvas,'pointerdown',e=>{let [a,b]=pos(e);if(Math.hypot(a-x,b-y)<70)catchStar()});listen(canvas,'keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();catchStar()}});status.textContent='Поймано: 0 / 3';frame=requestAnimationFrame(draw);
 }else{
 let cover=document.createElement('canvas');cover.width=w;cover.height=h;let co=cover.getContext('2d'),cells=new Set(),down=false,last=null;
 co.fillStyle='#211c24';co.fillRect(0,0,w,h);
 for(let i=0;i<3600;i++){co.globalAlpha=.08+rand(i+317)*.64;co.fillStyle=i%3?'#dca95e':'#f8e6bf';co.beginPath();co.arc(rand(i+40)*w,rand(i+90)*h,.6+rand(i+10)*2.8,0,7);co.fill()}co.globalAlpha=1;
 function draw(){bg();for(let i=0;i<35;i++)light(rand(i+37)*w,rand(i+181)*h,1.3);ctx.fillStyle='#f6d2a0';ctx.font='46px Cormorant, Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('Главное - лететь.',w/2,h/2);ctx.drawImage(cover,0,0);}
 function erase(x,y){co.globalCompositeOperation='destination-out';co.beginPath();co.arc(x,y,48,0,7);co.fill();for(let iy=0;iy<10;iy++)for(let ix=0;ix<14;ix++){if(Math.hypot((ix+.5)*w/14-x,(iy+.5)*h/10-y)<52)cells.add(iy*14+ix)}draw();status.textContent='Открыто '+Math.min(100,Math.round(cells.size/84*100))+'%';if(cells.size>=84)finish()}
 listen(canvas,'pointerdown',e=>{down=true;canvas.setPointerCapture(e.pointerId);last=pos(e);erase(...last)});listen(canvas,'pointermove',e=>{if(!down||finished)return;let p=pos(e),dist=Math.hypot(p[0]-last[0],p[1]-last[1]),n=Math.max(1,Math.ceil(dist/24));for(let i=1;i<=n;i++)erase(last[0]+(p[0]-last[0])*i/n,last[1]+(p[1]-last[1])*i/n);last=p});listen(canvas,'pointerup',()=>down=false);listen(canvas,'pointercancel',()=>down=false);listen(canvas,'keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();for(let i=0;i<12;i++){let k=cells.size+i;erase((k%14+.5)*w/14,(Math.floor(k/14)%10+.5)*h/10)}if(!finished&&cells.size>=84)finish()}});draw();status.textContent='Сотри примерно половину пыли.';
 }
}
return {mount,stop:()=>stop()};
})();
