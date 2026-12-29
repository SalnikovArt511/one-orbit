/* Two independent, local-only visual experiences. No external libraries. */
window.SpaceLab = (() => {
'use strict';
const TAU=Math.PI*2, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), $=id=>document.getElementById(id);
const hash=n=>{let v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const smooth=t=>t*t*(3-2*t);
function noise(x,y,k=0){let a=Math.floor(x),b=Math.floor(y),u=smooth(x-a),v=smooth(y-b),h=(i,j)=>hash(i*79+j*223+k*103);return (h(a,b)*(1-u)+h(a+1,b)*u)*(1-v)+(h(a,b+1)*(1-u)+h(a+1,b+1)*u)*v}
function fbm(x,y,s){let a=.56,v=0;for(let i=0;i<5;i++){v+=a*noise(x,y,s+i*23);x=x*2.07+3.1;y=y*2.03-1.6;a*=.5}return v}
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
const planets=[
 {a:.387,e:.206,T:87.97,phase:1.55,rot:1.35,r:3.1,c:['#686060','#b7a99a'],type:'rock'},
 {a:.723,e:.007,T:224.70,phase:2.7,rot:.4,r:5.7,c:['#a06e3a','#f7dda1'],type:'cloud'},
 {a:1,e:.017,T:365.256,phase:4.15,rot:1.8,r:6.3,c:['#204266','#70b8ea'],type:'earth'},
 {a:1.524,e:.093,T:686.98,phase:5.2,rot:5.7,r:4.6,c:['#7c3d31','#e5a478'],type:'rock'},
 {a:5.203,e:.049,T:4332.59,phase:.42,rot:.25,r:14.2,c:['#8e624e','#f2d5a4'],type:'gas'},
 {a:9.537,e:.057,T:10759.22,phase:1.05,rot:1.6,r:11.5,c:['#a98863','#f3d9a7'],type:'gas',rings:true},
 {a:19.19,e:.046,T:30688.5,phase:3.28,rot:3,r:8.2,c:['#44939d','#c2eeea'],type:'ice'},
 {a:30.07,e:.009,T:60182,phase:5.5,rot:4,r:8,c:['#1e3c92','#7196ef'],type:'ice'}
];
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function sprite(p,seed){const cv=document.createElement('canvas'),s=128;cv.width=cv.height=s;let c=cv.getContext('2d'),im=c.createImageData(s,s),lo=rgb(p.c[0]),hi=rgb(p.c[1]);
 for(let y=0;y<s;y++)for(let x=0;x<s;x++){let u=(x+.5-s/2)/(s/2-1),v=(y+.5-s/2)/(s/2-1),r=u*u+v*v;if(r>1)continue;let z=Math.sqrt(1-r),lon=Math.atan2(u,z),lat=Math.asin(v),n=fbm(lon*4,lat*5,seed),col;
  if(p.type==='earth'){let land=fbm(lon*2.8+1,lat*3.1-2,seed+7),cloud=fbm(lon*8+lat*2,lat*8,seed+13);col=land>.52?mix([42,91,67],[185,165,99],clamp((land-.52)*4,0,1)):mix(lo,hi,n*.67);if(Math.abs(lat)>1.21)col=mix(col,[224,237,240],.88);col=mix(col,[244,245,237],clamp((cloud-.56)*2.7,0,.91));}
  else if(p.type==='gas'||p.type==='ice'){let band=.5+.3*Math.sin(lat*18+noise(lon*3,lat*8,seed)*2.5)+.2*Math.sin(lat*36+lon*.4);col=mix(lo,hi,clamp(band*.7+n*.4,0,1));if(seed===4&&((u-.34)/.23)**2+((v-.22)/.10)**2<1)col=mix(col,[153,72,48],.7);}
  else col=mix(lo,hi,clamp(n*.8+.17+Math.sin(lat*16+lon*5)*.045,0,1));
  let light=.50+.50*Math.max(0,z*.8-u*.36-v*.26),limb=.77+.23*Math.pow(z,.4),idx=4*(y*s+x);for(let i=0;i<3;i++)im.data[idx+i]=clamp(col[i]*light*limb,0,255);im.data[idx+3]=255*clamp((1-Math.sqrt(r))*63,0,1);
 } c.putImageData(im,0,0);return cv;}
let sprites=null;
const sunImg=new Image();sunImg.src='assets/sun-fallback.png';
let active=null;
function stop(){if(active){active();active=null}}
function base(canvas,draw){let c=canvas.getContext('2d'),w=1,h=1,d=1,raf=0,dead=false,last=0;
 const resize=()=>{let b=canvas.getBoundingClientRect();w=Math.max(1,b.width);h=Math.max(1,b.height);d=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);c.setTransform(d,0,0,d,0,0);};
 let stars=Array.from({length:260},(_,i)=>[hash(i+23),hash(i+517),.25+hash(i+877)**4*1.35,.15+hash(i+941)*.55]);
 function sky(){c.fillStyle='#080b13';c.fillRect(0,0,w,h);for(let i=0;i<3;i++){let x=[.24,.76,.53][i]*w,y=[.23,.7,.52][i]*h,R=Math.max(w,h)*.62,g=c.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,['#33274a24','#49221920','#1b33462d'][i]);g.addColorStop(1,'#00000000');c.fillStyle=g;c.fillRect(0,0,w,h)}for(let i=0;i<stars.length;i++){let [x,y,r,a]=stars[i];c.globalAlpha=a;c.fillStyle=i%9?'#cad9f4':'#ffce94';c.beginPath();c.arc(x*w,y*h,r,0,TAU);c.fill()}c.globalAlpha=1;}
 const ro=new ResizeObserver(resize);ro.observe(canvas);resize();
 function loop(t){if(dead)return;raf=requestAnimationFrame(loop);let dt=last?Math.min(.045,(t-last)/1000):0;last=t;if(document.hidden)return;sky();draw({c,w,h,dt,t});}
 raf=requestAnimationFrame(loop);
 return {get size(){return {w,h}},dispose(){dead=true;cancelAnimationFrame(raf);ro.disconnect();}};
}
function star(c,x,y,r,t=0){let g=c.createRadialGradient(x,y,r*.2,x,y,r*3.5);g.addColorStop(0,'#ffd57f9e');g.addColorStop(.32,'#d7792944');g.addColorStop(1,'#d7792900');c.fillStyle=g;c.fillRect(x-3.5*r,y-3.5*r,7*r,7*r);
 g=c.createRadialGradient(x-r*.2,y-r*.25,0,x,y,r);g.addColorStop(0,'#fff7d1');g.addColorStop(.72,'#ffc05b');g.addColorStop(1,'#d96626');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
 if(sunImg.complete&&sunImg.naturalWidth){c.save();c.translate(x,y);c.rotate(t*.025);let s=r*1.745;c.drawImage(sunImg,-s,-s,s*2,s*2);c.restore()}
}
function body(c,p,x,y,r,angle){if(p.rings){c.save();c.translate(x,y);c.rotate(-.27+angle*.12);for(let k=0;k<4;k++){c.strokeStyle=['#a38c6577','#dbc297ad','#f4e3bf6b','#a9916c5a'][k];c.lineWidth=r*.11;c.beginPath();c.ellipse(0,0,r*(1.55+k*.16),r*(.39+k*.07),0,0,TAU);c.stroke()}c.restore()}
 c.drawImage(sprites[planets.indexOf(p)],x-r,y-r,r*2,r*2);
 if(p.rings){c.save();c.translate(x,y);c.rotate(-.27+angle*.12);for(let k=0;k<4;k++){c.strokeStyle=['#a38c65a0','#dbc297c4','#f4e3bf8a','#a9916c7a'][k];c.lineWidth=r*.11;c.beginPath();c.ellipse(0,0,r*(1.55+k*.16),r*(.39+k*.07),0,0,Math.PI);c.stroke()}c.restore()}
}
function pos(p,t){let M=((p.phase+TAU*t/p.T)%TAU+TAU)%TAU,E=M;for(let i=0;i<6;i++)E-=(E-p.e*Math.sin(E)-M)/(1-p.e*Math.cos(E));let a= Math.log1p(p.a*3)/Math.log1p(30.07*3);let x=a*(Math.cos(E)-p.e),y=a*Math.sqrt(1-p.e*p.e)*Math.sin(E);return [x*Math.cos(p.rot)-y*Math.sin(p.rot),x*Math.sin(p.rot)+y*Math.cos(p.rot)]}
function solar(canvas,date,observe=false){
 stop();if(!sprites)sprites=planets.map(sprite);
 const panel=$('panel'),speed=$('spaceSpeed'),day=$('spaceDate'),zoomLabel=$('spaceZoomLabel'),mode=$('spaceObserve');
 const defaultTilt=canvas.getBoundingClientRect().width<500?.76:.60;
 let time=0,rate=matchMedia('(prefers-reduced-motion: reduce)').matches?0:5,angle=-.22,tilt=defaultTilt,zoom=1,points=new Map(),gesture=null,backgroundPhase=0,view=observe;
 if(speed)speed.value=String(rate);
 const paths=planets.map(p=>Array.from({length:129},(_,j)=>pos({...p,phase:0},p.T*j/128)));
 const origin=Date.parse(date+'T12:00:00Z')||Date.UTC(2027,0,1,12),format=new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
 let oldDay=null;
 function update(){if(zoomLabel)zoomLabel.textContent=Math.round(zoom*100)+'%';}
 function observation(v){view=v;panel.classList.toggle('observation-panel',v);mode.setAttribute('aria-pressed',String(v));mode.textContent=v?'Вернуть управление':'Наблюдать';}
 function setZoom(v){zoom=clamp(v,.72,3.8);update()}
 let scene=base(canvas,({c,w,h,dt,t})=>{
  time+=dt*rate;backgroundPhase+=dt*(rate?1:0);let whole=Math.floor(time);
  if(day&&whole!==oldDay){day.textContent=format.format(new Date(origin+whole*86400000));oldDay=whole;}
  const radius=Math.min(w*.44,h*.43/Math.max(.44,tilt))*zoom, cx=w/2,cy=h/2;
  const project=([x,y])=>[cx+radius*(x*Math.cos(angle)-y*Math.sin(angle)),cy+radius*tilt*(x*Math.sin(angle)+y*Math.cos(angle))];
  for(let i=0;i<planets.length;i++){let p=planets[i];c.strokeStyle=i===2?'#d8ad7066':'#9aafcc26';c.lineWidth=i===2?1:.75;c.beginPath();for(let j=0;j<=128;j++){let [x,y]=project(paths[i][j]);if(j===0)c.moveTo(x,y);else c.lineTo(x,y);}c.stroke();}
  let nodes=planets.map((p,i)=>{let [x,y]=project(pos(p,(origin-Date.UTC(2027,0,1,12))/86400000+time));return {p,x,y,i};});
  const sunR=clamp(Math.min(w,h)*.056*zoom,12,56),planetScale=clamp(Math.min(w,h)/510,.84,1.35)*Math.sqrt(zoom);
  nodes.push({x:cx,y:cy,i:-1});nodes.sort((a,b)=>a.y-b.y);
  for(let n of nodes){if(n.i===-1)star(c,cx,cy,sunR,backgroundPhase);else{let r=n.p.r*planetScale;body(c,n.p,n.x,n.y,r,angle);if(n.i===2){let mx=n.x+Math.cos(time*.23)*r*1.8,my=n.y+Math.sin(time*.23)*r*1.2;c.fillStyle='#c2c7cb';c.beginPath();c.arc(mx,my,Math.max(1.05,r*.21),0,TAU);c.fill()}}}
  // A decorative long-period comet, with a tail pointing away from the Sun.
  let a=(backgroundPhase*.021+1.6)%TAU,q=.75/(1+.67*Math.cos(a));let [x,y]=project([q*Math.cos(a),q*Math.sin(a)]),dx=x-cx,dy=y-cy,L=Math.hypot(dx,dy)||1;dx/=L;dy/=L;let l=32+sunR*.7,g=c.createLinearGradient(x,y,x+dx*l,y+dy*l);g.addColorStop(0,'#bce3f6b0');g.addColorStop(1,'#bce3f600');c.strokeStyle=g;c.lineWidth=1.5;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+dx*l*.6-dy*7,y+dy*l*.6+dx*7,x+dx*l,y+dy*l);c.stroke();c.fillStyle='#e7f6ff';c.beginPath();c.arc(x,y,1.9,0,TAU);c.fill();
 });
 const onDown=e=>{if(e.pointerType==='mouse'&&e.button!==0)return;canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,[e.clientX,e.clientY]);gesture=null};
 const onMove=e=>{if(!points.has(e.pointerId))return;let p=points.get(e.pointerId);points.set(e.pointerId,[e.clientX,e.clientY]);if(points.size===1){angle+=(e.clientX-p[0])*.008;tilt=clamp(tilt+(e.clientY-p[1])*.004,.23,1)}else if(points.size===2){let [a,b]=[...points.values()],dist=Math.hypot(a[0]-b[0],a[1]-b[1]);if(gesture&&gesture>0)setZoom(zoom*dist/gesture);gesture=dist}}
 const onUp=e=>{points.delete(e.pointerId);gesture=null};
 const wheel=e=>{e.preventDefault();setZoom(zoom*Math.exp(-e.deltaY*.0015))};
 const key=e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-'].includes(e.key)){e.preventDefault();if(e.key==='ArrowLeft')angle-=.10;if(e.key==='ArrowRight')angle+=.10;if(e.key==='ArrowUp')tilt=clamp(tilt+.06,.23,1);if(e.key==='ArrowDown')tilt=clamp(tilt-.06,.23,1);if(e.key==='+')setZoom(zoom*1.16);if(e.key==='-')setZoom(zoom/1.16)}};
 canvas.addEventListener('pointerdown',onDown);canvas.addEventListener('pointermove',onMove);canvas.addEventListener('pointerup',onUp);canvas.addEventListener('pointercancel',onUp);canvas.addEventListener('lostpointercapture',onUp);canvas.addEventListener('wheel',wheel,{passive:false});canvas.addEventListener('keydown',key);
 speed.onchange=()=>rate=Number(speed.value);$('spaceZoomIn').onclick=()=>setZoom(zoom*1.25);$('spaceZoomOut').onclick=()=>setZoom(zoom/1.25);$('spaceReset').onclick=()=>{time=0;angle=-.22;tilt=defaultTilt;setZoom(1);oldDay=null};mode.onclick=()=>observation(!view);$('observationExit').onclick=()=>observation(false);observation(view);update();
 active=()=>{scene.dispose();panel.classList.remove('observation-panel');canvas.removeEventListener('pointerdown',onDown);canvas.removeEventListener('pointermove',onMove);canvas.removeEventListener('pointerup',onUp);canvas.removeEventListener('pointercancel',onUp);canvas.removeEventListener('lostpointercapture',onUp);canvas.removeEventListener('wheel',wheel);canvas.removeEventListener('keydown',key)};
}

// Softened Newtonian gravity in dimensionless units. Velocity Verlet; perfectly
// inelastic mergers conserve mass and linear momentum. No boundaries or fake forces.
const G=1800,EPS=8,STEP=1/120,MAX=32;
function radius(m){return 2.8*Math.cbrt(m)}
function acceleration(bodies){let a=bodies.map(()=>({x:0,y:0}));for(let i=0;i<bodies.length;i++)for(let j=i+1;j<bodies.length;j++){let u=bodies[i],v=bodies[j],dx=v.x-u.x,dy=v.y-u.y,den=(dx*dx+dy*dy+EPS*EPS)**1.5,f=G/den;a[i].x+=f*v.m*dx;a[i].y+=f*v.m*dy;a[j].x-=f*u.m*dx;a[j].y-=f*u.m*dy}return a}
function integrate(b,dt=STEP){let a=acceleration(b);for(let i=0;i<b.length;i++){b[i].vx+=a[i].x*dt/2;b[i].vy+=a[i].y*dt/2;b[i].x+=b[i].vx*dt;b[i].y+=b[i].vy*dt}a=acceleration(b);for(let i=0;i<b.length;i++){b[i].vx+=a[i].x*dt/2;b[i].vy+=a[i].y*dt/2}
 let merged=0;
 for(let i=0;i<b.length;i++){for(let j=i+1;j<b.length;j++){let x=b[i],y=b[j];if(Math.hypot(x.x-y.x,x.y-y.y)>radius(x.m)+radius(y.m))continue;let m=x.m+y.m;x.x=(x.x*x.m+y.x*y.m)/m;x.y=(x.y*x.m+y.y*y.m)/m;x.vx=(x.vx*x.m+y.vx*y.m)/m;x.vy=(x.vy*x.m+y.vy*y.m)/m;x.color=x.m>=y.m?x.color:y.color;x.m=m;x.trail=[];b.splice(j--,1);merged++}}
 return merged;
}
function sandbox(canvas){
 stop();let b=[],paused=matchMedia('(prefers-reduced-motion: reduce)').matches,rate=1,acc=0,drag=null,stepCount=0,merged=0,clock=0,zoom=1,colorIndex=0;
 const colors=['#78b6e0','#e4a77a','#bcb7ee','#7ed9c1','#eaca92','#e9a1bd'],status=$('gravityStatus'),mass=$('gravityMass'),speed=$('gravitySpeed'),pause=$('gravityPause'),count=$('gravityCount'),merges=$('gravityMerges');
 const make=(x,y,vx,vy,m,color)=>({x,y,vx,vy,m,color,trail:[]});
 function seed(empty=false){b=[];acc=0;merged=0;clock=0;stepCount=0;drag=null;if(!empty){let m=350;b.push(make(0,0,0,0,m,'#ffd99a'));for(let i=0;i<3;i++){let r=[115,174,238][i],a=[.5,2.4,4.7][i],v=Math.sqrt(G*m*r*r/((r*r+EPS*EPS)**1.5));b.push(make(r*Math.cos(a),r*Math.sin(a),-v*Math.sin(a),v*Math.cos(a),[4,12,6][i],colors[i]));}for(let p of b.slice(1)){b[0].vx-=p.vx*p.m/m;b[0].vy-=p.vy*p.m/m}}status.textContent=empty?'Пустое пространство. Добавь первое тело.':'Потяни от свободной точки, чтобы запустить новое тело.';}
 function toggle(){pause.textContent=paused?'Продолжить':'Пауза';pause.setAttribute('aria-pressed',String(paused));}
 function dims(){let {w,h}=scene.size,s=Math.min(w,h)/560*zoom;return {w,h,s}}
 function screen(e){let rect=canvas.getBoundingClientRect(),{w,h,s}=dims();return {x:(e.clientX-rect.left-w/2)/s,y:(e.clientY-rect.top-h/2)/s}}
 function drawArrow(c,x,y,xx,yy){let a=Math.atan2(yy-y,xx-x);c.strokeStyle='#efd2a1';c.lineWidth=1.4;c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.lineTo(xx-9*Math.cos(a-.45),yy-9*Math.sin(a-.45));c.moveTo(xx,yy);c.lineTo(xx-9*Math.cos(a+.45),yy-9*Math.sin(a+.45));c.stroke()}
 seed();toggle();speed.value='1';
 let scene=base(canvas,({c,w,h,dt,t})=>{
  if(!paused){acc+=dt*rate;let n=0;while(acc>=STEP&&n++<24){merged+=integrate(b);acc-=STEP;clock+=STEP;if(++stepCount%5===0)for(let p of b){p.trail.push([p.x,p.y]);if(p.trail.length>145)p.trail.shift()}}}
  count.textContent=String(b.length);merges.textContent=String(merged);
  let s=Math.min(w,h)/560*zoom,cx=w/2,cy=h/2;c.save();c.translate(cx,cy);c.strokeStyle='#9fb4d90d';c.lineWidth=1;let interval=50*s;for(let x=-Math.ceil(cx/interval)*interval;x<cx;x+=interval){c.beginPath();c.moveTo(x,-cy);c.lineTo(x,cy);c.stroke()}for(let y=-Math.ceil(cy/interval)*interval;y<cy;y+=interval){c.beginPath();c.moveTo(-cx,y);c.lineTo(cx,y);c.stroke()}
  for(let p of b){if(p.trail.length>1){c.strokeStyle=p.color+'75';c.lineWidth=1.25;c.beginPath();p.trail.forEach(([x,y],i)=>{if(i===0)c.moveTo(x*s,y*s);else c.lineTo(x*s,y*s)});c.lineTo(p.x*s,p.y*s);c.stroke()}}
  for(let p of b){let x=p.x*s,y=p.y*s,r=Math.max(2,radius(p.m)*s);if(p.m>=120){star(c,x,y,r,clock);continue}let g=c.createRadialGradient(x-r*.35,y-r*.35,0,x,y,r);g.addColorStop(0,'#fff2dc');g.addColorStop(.4,p.color);g.addColorStop(1,'#1a2636');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.strokeStyle=p.color+'90';c.lineWidth=.6;c.stroke()}
  if(drag){let m=Number(mass.value),x=drag.start.x*s,y=drag.start.y*s,xx=drag.end.x*s,yy=drag.end.y*s;drawArrow(c,x,y,xx,yy);c.strokeStyle='#e9c38b';c.setLineDash([3,3]);c.beginPath();c.arc(x,y,Math.max(3,radius(m)*s),0,TAU);c.stroke();c.setLineDash([])}
  c.restore();
 });
 function add(start,end){if(b.length>=MAX){status.textContent='Достигнут предел в 32 тела. Очисти поле или перезапусти систему.';return}let vx=(end.x-start.x)*.65,vy=(end.y-start.y)*.65,v=Math.hypot(vx,vy);if(v>300){vx*=300/v;vy*=300/v}let m=Number(mass.value);b.push(make(start.x,start.y,vx,vy,m,m>=120?'#ffd99a':colors[colorIndex++%colors.length]));status.textContent=paused?'Тело добавлено. Нажми «Продолжить».':'Тело запущено. Наблюдай за его орбитой.'}
 const down=e=>{if(drag||e.pointerType==='mouse'&&e.button!==0)return;canvas.setPointerCapture(e.pointerId);let p=screen(e);drag={id:e.pointerId,start:p,end:p}};
 const move=e=>{if(drag?.id===e.pointerId)drag.end=screen(e)};
 const up=e=>{if(drag?.id!==e.pointerId)return;let d=drag;drag=null;if(e.type==='pointerup')add(d.start,screen(e))};
 const keyboard=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();let a=colorIndex*1.6;add({x:150*Math.cos(a),y:150*Math.sin(a)},{x:150*Math.cos(a)-110*Math.sin(a),y:150*Math.sin(a)+110*Math.cos(a)})}};
 canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);canvas.addEventListener('lostpointercapture',up);canvas.addEventListener('keydown',keyboard);
 pause.onclick=()=>{paused=!paused;acc=0;toggle()};speed.onchange=()=>rate=Number(speed.value);$('gravityReset').onclick=()=>seed(false);$('gravityClear').onclick=()=>seed(true);$('gravityZoomIn').onclick=()=>zoom=clamp(zoom*1.2,.45,2.5);$('gravityZoomOut').onclick=()=>zoom=clamp(zoom/1.2,.45,2.5);$('gravityAdd').onclick=()=>keyboard({key:'Enter',preventDefault(){}});
 active=()=>{scene.dispose();canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointercancel',up);canvas.removeEventListener('lostpointercapture',up);canvas.removeEventListener('keydown',keyboard)};
}
return {solar,sandbox,stop,physics:{integrate,acceleration,G,STEP,radius}};
})();
