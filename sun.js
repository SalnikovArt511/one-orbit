/* Original procedural solar texture. No remote assets or libraries. */
window.Solar = (() => {
const frag=`
precision highp float;
uniform vec2 res; uniform float time, spin, tilt, flash;
float hash(vec3 p){p=fract(p*0.3183099+vec3(.1,.2,.3));p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 p){vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float v=0.,a=.53;for(int i=0;i<5;i++){v+=a*noise(p);p=p*2.08+vec3(7.7,1.3,5.1);a*=.5;}return v;}
vec3 palette(float n){vec3 a=vec3(.48,.085,.015),b=vec3(1.,.50,.12),c=vec3(1.,.86,.52),d=vec3(1.,.99,.88);return mix(mix(a,b,smoothstep(.15,.55,n)),mix(c,d,smoothstep(.73,1.,n)),smoothstep(.48,.86,n));}
void main(){
 vec2 uv=(gl_FragCoord.xy-.5*res)/(.5*min(res.x,res.y)); float r=length(uv), radius=.575, a=atan(uv.y,uv.x);
 float s=r/radius; vec3 col=vec3(0.); float alpha=0.;
 if(s<=1.002){
  vec2 p=uv/radius;float z=sqrt(max(0.,1.-dot(p,p)));vec3 n=vec3(p,z);
  float cs=cos(spin),sn=sin(spin),ct=cos(tilt),st=sin(tilt);
  n=vec3(n.x,ct*n.y-st*n.z,st*n.y+ct*n.z);n=vec3(cs*n.x+sn*n.z,n.y,-sn*n.x+cs*n.z);
  vec3 q=n*5.7;float t=time*.045;
  vec3 warp=vec3(fbm(q+vec3(0.,t,0.)),fbm(q+vec3(8.,0.,t)),fbm(q+vec3(0.,8.,-t)));
  float f=fbm(q+warp*3.3+vec3(0.,t,0.));
  float gran=fbm(n*41.+warp*2.+t*.6);
  float lanes=abs(noise(q*3.6+warp*4.)-.49);
  float v=clamp(.19+f*.79+gran*.31+lanes*.21,0.,1.);
  col=palette(v);col*=.91+.15*z;
  float limb=pow(1.-z,6.);
  col=mix(col,vec3(1.,.49,.12),limb*.34);
  col+=vec3(1.,.64,.24)*exp(-((s-.993)*100.)*((s-.993)*100.))*.45;
  col+=flash*.12*vec3(1.,.76,.4);
  alpha=1.-smoothstep(.997,1.003,s);
 }else{
  float d=s-1.;
  float n=fbm(vec3(cos(a)*7.,sin(a)*7.,s*1.5-time*.025));
  float str=fbm(vec3(cos(a)*34.,sin(a)*34.,d*3.-time*.02));
  float fil=pow(max(0.,str-.12),2.5);
  float corona=exp(-d*(9.+n*9.))*(.12+fil*1.8);
  float edge=exp(-d*80.)*.83;
  float plume=pow(max(0.,sin(a*5.+sin(a*3.)+time*.06)),8.)*exp(-d*5.)*fil*.7;
  float glow=exp(-d*3.9)*.055;
  float arc=0.;
  for(int j=0;j<4;j++){float jf=float(j);float ang=jf*1.66+.85+sin(jf+time*.018)*.18;float diff=atan(sin(a-ang),cos(a-ang));float width=.17+.055*sin(jf*1.8+1.);float height=.07+.05*(.5+.5*sin(jf*2.1));if(abs(diff)<width){float path=height*sqrt(max(0.,1.-(diff/width)*(diff/width)));arc+=exp(-((d-path)*195.)*((d-path)*195.))*.43;}}
  alpha=clamp(corona+edge+plume+glow+arc+flash*.15*exp(-d*5.),0.,1.)*(1.-smoothstep(.62,.95,d));
  col=mix(vec3(.91,.26,.055),vec3(1.,.76,.39),clamp(edge+arc*.7,0.,1.));
 }
 // Premultiplied RGB: transparent pixels contain zero colour on every compositor.
 alpha=clamp(alpha,0.,1.);
 gl_FragColor=vec4(clamp(col,0.,1.)*alpha,alpha);
}`;
let paused=false, rotation=.3, tilt=.05, flash=0, angleDay=0, dayCount=0, opened=new Set(), raf, start=performance.now(), last=0;
const canvas=document.getElementById('sunCanvas'),orbit=document.getElementById('orbitCanvas'),stars=document.getElementById('stars'),stage=document.getElementById('solarStage'),surface=document.getElementById('sunSurface');
const fallbackImage=new Image();fallbackImage.src='assets/sun-fallback.png';let gl,program,locs,ctx,oc=orbit.getContext('2d'),sc=stars.getContext('2d'),fallbackTexture;
try{
 gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:false});
 if(gl&&!gl.getContextAttributes()?.alpha)gl=null;
 if(gl){
  function shader(type,source){let s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
  program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,'attribute vec2 pos;void main(){gl_Position=vec4(pos,0.,1.);}'));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,frag));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
  let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);let p=gl.getAttribLocation(program,'pos');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);locs=Object.fromEntries(['res','time','spin','tilt','flash'].map(n=>[n,gl.getUniformLocation(program,n)]));
 }
}catch(e){console.warn('Solar renderer fallback:',e);gl=null;}
function switchToFallback(){if(fallbackTexture)return;gl=null;let replacement=document.createElement('canvas');canvas.replaceWith(replacement);ctx=replacement.getContext('2d');replacement.id='sunCanvas';fallbackTexture=replacement;}
if(!gl)switchToFallback();
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();switchToFallback();size();});
const hash=(n)=>{let x=Math.sin(n*127.1+91.7)*43758.5453;return x-Math.floor(x);};
function starfield(){let w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio||1,1.5);stars.width=w*d;stars.height=h*d;sc.setTransform(d,0,0,d,0,0);sc.clearRect(0,0,w,h);for(let i=0;i<430;i++){let x=hash(i+1)*w,y=hash(i+290)*h,r=.24+Math.pow(hash(i+692),5)*1.3;sc.globalAlpha=.13+hash(i+329)*.62;sc.fillStyle=i%8?'#d8cbb9':'#f7d7a1';sc.beginPath();sc.arc(x,y,r,0,7);sc.fill();if(i%91===0){sc.globalAlpha=.10;sc.beginPath();sc.arc(x,y,r*4,0,7);sc.fill()}}sc.globalAlpha=1;}
function size(){let target=fallbackTexture||canvas,w=surface.clientWidth;let d=Math.min(devicePixelRatio||1,1.35);target.width=target.height=Math.min(680,Math.max(230,Math.round(w*d)));if(gl)gl.viewport(0,0,canvas.width,canvas.height);let ow=stage.clientWidth,oh=stage.clientHeight;orbit.width=ow*d;orbit.height=oh*d;oc.setTransform(d,0,0,d,0,0);drawOrbit();render(performance.now());}
function drawOrbit(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;oc.clearRect(0,0,w,h);const rx=w*.44,ry=Math.min(h*.365,w*.32);oc.save();oc.translate(w/2,h/2);oc.rotate(-.27);oc.strokeStyle='#d5b48327';oc.lineWidth=.85;oc.beginPath();oc.ellipse(0,0,rx,ry,0,0,Math.PI*2);oc.stroke();oc.beginPath();oc.ellipse(0,0,rx*.93,ry*.93,0,0,Math.PI*2);oc.setLineDash([1,7]);oc.strokeStyle='#dec19b16';oc.stroke();oc.setLineDash([]);
 for(let i=0;i<365;i++){let a=2*Math.PI*i/365-Math.PI/2;let x=rx*Math.cos(a),y=ry*Math.sin(a),is=opened.has(i+1);oc.fillStyle=is?'#ffcf87':i<dayCount?'#dfb47bbd':'#dec7a74f';oc.beginPath();oc.arc(x,y,is?1.7:i%30===0?1.45:.66,0,7);oc.fill();}
 let a=angleDay-Math.PI/2,x=rx*Math.cos(a),y=ry*Math.sin(a);let g=oc.createRadialGradient(x,y,0,x,y,18);g.addColorStop(0,'#ffecbe88');g.addColorStop(1,'#ffbd6500');oc.fillStyle=g;oc.beginPath();oc.arc(x,y,18,0,7);oc.fill();let earth=oc.createRadialGradient(x-1.6,y-2,0,x,y,6);earth.addColorStop(0,'#e5f4e3');earth.addColorStop(.28,'#8dc9c6');earth.addColorStop(.53,'#4187b8');earth.addColorStop(1,'#153651');oc.fillStyle=earth;oc.beginPath();oc.arc(x,y,5.5,0,7);oc.fill();oc.strokeStyle='#a5d9fa88';oc.beginPath();oc.arc(x,y,7.5,0,7);oc.stroke();oc.restore();}
function fallback(){const c=fallbackTexture,w=c.width,r=w*.2875,x=w/2,y=w/2;ctx.clearRect(0,0,w,w);if(fallbackImage.complete&&fallbackImage.naturalWidth){ctx.save();ctx.translate(x,y);ctx.rotate(rotation*.42);ctx.drawImage(fallbackImage,-x,-y,w,w);ctx.restore();return;}let glow=ctx.createRadialGradient(x,y,r*.75,x,y,r*1.7);glow.addColorStop(0,'#ffbc5f');glow.addColorStop(.4,'#e5853b55');glow.addColorStop(1,'#a7521200');ctx.fillStyle=glow;ctx.fillRect(0,0,w,w);ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.clip();let g=ctx.createRadialGradient(x-r*.28,y-r*.3,0,x,y,r);g.addColorStop(0,'#fff8c6');g.addColorStop(.55,'#f8bd68');g.addColorStop(1,'#c45b25');ctx.fillStyle=g;ctx.fillRect(0,0,w,w);for(let i=0;i<5000;i++){let a=hash(i+2)*Math.PI*2+rotation,b=Math.sqrt(hash(i+700))*r;ctx.fillStyle=i%2?'#fce4a022':'#a33d1418';ctx.beginPath();ctx.arc(x+Math.cos(a)*b,y+Math.sin(a)*b,.5+hash(i+50)*r*.035,0,7);ctx.fill();}ctx.restore();}
let velocity=.0015,dragging=false,held=false,holdTimer,taps=0,tapReset,px,py,moved=0,toastTimer,spinWarning=0;
let verifiedAlpha=false;
function render(ms){if(!dragging&&!paused){velocity=velocity*.94+.0012*.06;rotation+=velocity;}flash*=.91;if(gl){gl.uniform2f(locs.res,canvas.width,canvas.height);gl.uniform1f(locs.time,paused?0:(ms-start)/1000);gl.uniform1f(locs.spin,rotation);gl.uniform1f(locs.tilt,tilt);gl.uniform1f(locs.flash,flash);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);if(!verifiedAlpha){verifiedAlpha=true;let corner=new Uint8Array(4);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,corner);if(corner.some(v=>v>2)){switchToFallback();size();}}}else if(ctx)fallback();}
function loop(ms){raf=requestAnimationFrame(loop);if(document.hidden||document.getElementById('panel')?.open||((paused)&&!dragging&&flash<.005))return;if(ms-last<46)return;last=ms;render(ms);}
function toast(s){let el=document.getElementById('sunToast');el.textContent=s;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),4300);}
surface.addEventListener('pointerdown',e=>{dragging=true;held=false;px=e.clientX;py=e.clientY;moved=0;surface.setPointerCapture(e.pointerId);holdTimer=setTimeout(()=>{if(moved<10){held=true;flash=1;toast('Вот так. Давай немного побудем здесь вместе.');}},1050);});
surface.addEventListener('pointermove',e=>{if(!dragging)return;let dx=e.clientX-px,dy=e.clientY-py;px=e.clientX;py=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);if(moved>10)clearTimeout(holdTimer);velocity=dx*.008;rotation+=velocity;tilt=Math.max(-.7,Math.min(.7,tilt+dy*.004));if(Math.abs(dx)>40&&Date.now()-spinWarning>15000){spinWarning=Date.now();toast('Солнце, аккуратнее! На Физтехе меня не учили чинить Солнце.');}if(paused)render(performance.now());});
function release(e){if(!dragging)return;dragging=false;clearTimeout(holdTimer);if(moved<10&&!held&&e.type!=='pointercancel'){flash=.9;taps++;clearTimeout(tapReset);tapReset=setTimeout(()=>taps=0,1800);if(taps===5){toast('Так. Только восхищение и поклон. ♡');taps=0;}}if(paused)render(performance.now());}
surface.addEventListener('pointerup',release);surface.addEventListener('pointercancel',release);surface.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();flash=1;toast('Вот так. Давай немного побудем здесь вместе.');render(performance.now());}if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();rotation+=e.key==='ArrowLeft'?.3:-.3;render(performance.now());}});
fallbackImage.onload=()=>{if(ctx)render(performance.now());};new ResizeObserver(size).observe(stage);window.addEventListener('resize',starfield);starfield();size();raf=requestAnimationFrame(loop);
return {setDay(n,days){dayCount=n;angleDay=2*Math.PI*n/365;opened=new Set(days);drawOrbit()},setPaused(p){paused=p;render(performance.now())},toast};
})();
