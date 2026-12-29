/* Moscow, 27 April 2026. A small, offline sky atlas, not a photograph.
   Rounded equatorial coordinates for selected real stars (see README).
   Constellation stick figures are our own conventional simplifications.
   Time is approximate; the chart deliberately omits twilight and urban light pollution. */
window.MemorySky=(()=>{
'use strict';
const rad=Math.PI/180,deg=180/Math.PI,TAU=2*Math.PI,lat=55.7558*rad,lon=37.6176,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const groups=[
 {name:'Большая Медведица',stars:[
 ['Дубхе',165.932,61.751,1.79],['Мерак',165.461,56.383,2.37],['Фекда',178.457,53.695,2.44],['Мегрец',183.857,57.033,3.32],['Алиот',193.507,55.960,1.77],['Мицар',200.982,54.925,2.22],['Бенетнаш',206.885,49.313,1.86],
 ['23 UMa',142.883,63.062,3.67],['Мусцида',127.565,60.718,3.42],['υ UMa',147.747,59.039,3.81],['θ UMa',143.208,51.675,3.18],['Талита',134.802,48.042,3.14],['κ UMa',135.906,47.157,3.55],['χ UMa',176.513,47.779,3.72],['ψ UMa',167.416,44.498,3.01],['Тания Южная',155.582,41.500,3.05],['Тания Северная',154.274,42.914,3.45],['Алула Северная',169.620,33.094,3.49],['Алула Южная',169.543,31.526,3.79]],lines:[[0,1,2,3,0],[3,4,5,6]],label:[0,1,2,3,4,5,6]},
 {name:'Малая Медведица',stars:[['Полярная',37.955,89.264,2.02],['Йильдун',263.054,86.586,4.34],['ε UMi',251.493,82.037,4.21],['ζ UMi',236.015,77.794,4.27],['Кохаб',222.676,74.156,2.08],['Феркад',230.182,71.834,3.0],['η UMi',244.376,75.755,4.85]],lines:[[0,1,2,3,4,5,6,3]]},
 {name:'Кассиопея',stars:[['Каф',2.292,59.150,2.27],['Шедар',10.127,56.537,2.23],['Нави',14.177,60.717,2.39],['Рукбах',21.454,60.235,2.68],['Сегин',28.599,63.670,3.37]],lines:[[0,1,2,3,4]]},
 {name:'Лев',stars:[['ε Leo',146.463,23.774,2.98],['Расалас',148.190,26.007,3.88],['Адхафера',154.173,23.417,3.41],['Альгиеба',154.993,19.841,2.23],['η Leo',151.833,16.763,3.41],['Регул',152.094,11.967,1.4],['Хорт',168.560,15.430,3.35],['Денебола',177.266,14.572,2.13],['Зосма',168.527,20.524,2.53]],lines:[[0,1,2,3,4,5,6,7,8,3],[6,8]]},
 {name:'Близнецы',stars:[['Кастор',113.650,31.889,1.58],['τ Gem',107.785,30.245,4.42],['Мебсута',100.983,25.131,2.98],['Теят',95.740,22.514,2.87],['Пропус',93.719,22.507,3.28],['ν Gem',97.241,20.212,4.14],['θ Gem',103.197,33.961,3.6],['Поллукс',116.331,28.026,1.14],['υ Gem',113.981,26.896,4.06],['Васат',110.031,21.982,3.53],['Мекбуда',106.027,20.570,3.79],['Альхена',99.428,16.399,1.92],['λ Gem',109.523,16.540,3.56],['ξ Gem',101.322,12.895,3.36],['ι Gem',111.432,27.798,3.79],['κ Gem',116.112,24.398,3.57]],lines:[[0,1,2,3,4],[3,5],[1,6],[7,8,9,10,11,13],[9,12],[0,7]]},
 {name:'Волопас',stars:[['Арктур',213.918,19.187,-.05],['Изар',221.247,27.074,2.45],['δ Boo',228.876,33.315,3.49],['Неккар',225.487,40.391,3.52],['Сегинус',218.019,38.308,3.02],['ρ Boo',217.957,30.371,3.59],['Муфрид',208.671,18.399,2.68],['ζ Boo',220.287,13.728,3.78]],lines:[[0,1,2,3,4,5,0],[0,6],[0,7]]},
 {name:'Персей',stars:[['Мирам',42.674,55.895,3.79],['γ Per',46.199,53.506,2.93],['Мирфак',51.081,49.861,1.79],['δ Per',55.731,47.787,3.01],['ε Per',59.463,40.010,2.89],['Менкиб',59.741,35.791,4.06],['ζ Per',58.533,31.884,2.85],['Мисам',47.374,44.857,3.81],['Алголь',47.042,40.956,2.12],['ρ Per',46.294,38.840,3.39]],lines:[[0,1,2,3,4,5,6],[2,7,8,9]]},
 {name:'Лира',stars:[['Вега',279.234,38.783,.03],['ζ Lyr',281.193,37.605,4.36],['δ Lyr',283.626,36.899,4.3],['Сулафат',284.736,32.690,3.25],['Шелиак',282.520,33.363,3.42]],lines:[[0,1,2,3,4,1]]},
 {name:'Лебедь',stars:[['Денеб',310.358,45.280,1.25],['Садр',305.557,40.257,2.23],['η Cyg',299.077,35.083,3.88],['Альбирео',292.680,27.960,3.08],['ζ Cyg',318.234,30.227,3.21],['ε Cyg',311.552,33.969,2.48],['δ Cyg',296.244,45.131,2.87],['ι Cyg',292.426,51.730,3.76],['κ Cyg',289.276,53.368,3.76]],lines:[[0,1,2,3],[4,5,1,6,7,8]]}
];
// Independent bright-star context, coordinates rounded to J2000 degrees.
const extra=[['Капелла',79.172,45.998,.08],['Менкалинан',89.882,44.947,1.9],['Эльнат',81.573,28.608,1.65],['Альдебаран',68.980,16.509,.87],['Альциона',56.871,24.105,2.87],['Атлас',57.291,24.053,3.62],['Электра',56.219,24.113,3.70],['Майя',56.456,24.367,3.87],['Процион',114.825,5.225,.38],['Сириус',101.287,-16.716,-1.46],['Бетельгейзе',88.793,7.407,.50],['Ригель',78.634,-8.202,.13],['Беллатрикс',81.283,6.350,1.64],['Альнитак',85.190,-1.943,1.74],['Альнилам',84.053,-1.202,1.69],['Минтака',83.002,-.299,2.23],['Саиф',86.939,-9.670,2.06],['Спика',201.298,-11.161,.98],['Альфард',141.897,-8.659,1.98],['Альферац',2.097,29.090,2.06],['Мирах',17.433,35.621,2.05],['Альмак',30.975,42.330,2.10],['Альтаир',297.696,8.868,.77],['Рас Альхаге',263.734,12.560,2.07],['Альфекка',233.672,26.715,2.22],['Унукальхай',236.067,6.426,2.63],['Этамин',269.151,51.489,2.23],['Растабан',262.608,52.301,2.79],['Альдерамин',319.645,62.586,2.45],['Эрраи',354.837,77.632,3.21]];
// J2000 precession to the date (IAU 1976 approximation), then local sidereal time.
function projectStar(star,hour=20.5){
 const ms=Date.UTC(2026,3,27,17,0,0)+(hour-20)*3600000,JD=ms/86400000+2440587.5,T=(JD-2451545)/36525;
 const zeta=(2306.2181*T+.30188*T*T+.017998*T*T*T)/3600*rad,z=(2306.2181*T+1.09468*T*T+.018203*T*T*T)/3600*rad,theta=(2004.3109*T-.42665*T*T-.041833*T*T*T)/3600*rad;
 let a=star[1]*rad,d=star[2]*rad,A=Math.cos(d)*Math.sin(a+zeta),B=Math.cos(theta)*Math.cos(d)*Math.cos(a+zeta)-Math.sin(theta)*Math.sin(d),C=Math.sin(theta)*Math.cos(d)*Math.cos(a+zeta)+Math.cos(theta)*Math.sin(d);a=Math.atan2(A,B)+z;d=Math.asin(clamp(C,-1,1));
 const L=(280.46061837+360.98564736629*(JD-2451545)+.000387933*T*T-T*T*T/38710000+lon)*rad,H=L-a;
 const east=-Math.cos(d)*Math.sin(H),north=Math.sin(d)*Math.cos(lat)-Math.cos(d)*Math.cos(H)*Math.sin(lat),up=Math.sin(d)*Math.sin(lat)+Math.cos(d)*Math.cos(H)*Math.cos(lat),alt=Math.asin(clamp(up,-1,1)),az=Math.atan2(east,north);
 // A stereographic chart viewed from below: North up, East left.
 const r=Math.tan((Math.PI/2-alt)/2);
 return {x:-r*Math.sin(az),y:-r*Math.cos(az),alt:alt*deg,az:(az*deg+360)%360,star}
}
let active=null;
function stop(){if(active){active();active=null}}
function mount(ui){
 stop();const {canvas,lines,reset,status}=ui,c=canvas.getContext('2d');let turn=0,zoom=1,showLines=true,w=1,h=1,R=1,cx=0,cy=0,points=new Map(),gesture=null,dragged=false,selected=null;
 const sets=groups.map(g=>({...g,projected:g.stars.map(s=>projectStar(s))})),all=sets.flatMap(g=>g.projected).concat(extra.map(s=>projectStar(s))).filter(p=>p.alt>=0);
 function xy(p){return {x:cx+R*zoom*(p.x*Math.cos(turn)-p.y*Math.sin(turn)),y:cy+R*zoom*(p.x*Math.sin(turn)+p.y*Math.cos(turn))}}
 function draw(){
  c.clearRect(0,0,w,h);let bg=c.createRadialGradient(cx,cy,0,cx,cy,Math.max(w,h)*.68);bg.addColorStop(0,'#1b2438');bg.addColorStop(.55,'#0e1524');bg.addColorStop(1,'#080a12');c.fillStyle=bg;c.fillRect(0,0,w,h);
  c.save();c.beginPath();c.arc(cx,cy,R,0,TAU);c.clip();const glow=c.createRadialGradient(cx,cy,0,cx,cy,R*1.35);glow.addColorStop(0,'#162c4950');glow.addColorStop(1,'#05081300');c.fillStyle=glow;c.fillRect(0,0,w,h);
  for(let altitude of [30,60]){let r=Math.tan((90-altitude)*rad/2)*R*zoom;c.strokeStyle='#c2cade13';c.lineWidth=.7;c.setLineDash([2,5]);c.beginPath();c.arc(cx,cy,r,0,TAU);c.stroke()}c.setLineDash([]);
  if(showLines){for(let g of sets){c.strokeStyle='#d3b48080';c.lineWidth=.95;for(let path of g.lines){for(let i=1;i<path.length;i++){let p=g.projected[path[i-1]],q=g.projected[path[i]];if(p.alt<0||q.alt<0)continue;let a=xy(p),b=xy(q);c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}}}}
  for(let p of all){let {x,y}=xy(p),m=p.star[3],r=clamp(2.35-.32*m,.72,3.15)*Math.min(1.35,Math.sqrt(zoom));if(Math.hypot(x-cx,y-cy)>R+3)continue;
   if(m<2.8){let s=r*4.3,g=c.createRadialGradient(x,y,0,x,y,s);g.addColorStop(0,m<.5?'#ffe9be90':'#dceaff75');g.addColorStop(1,'#d7e8ff00');c.fillStyle=g;c.fillRect(x-s,y-s,2*s,2*s)}
   c.fillStyle=m<.5?'#fff0c9':m<3?'#f1e9dd':'#aabed2';c.globalAlpha=clamp(1.1-.13*m,.46,1);c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.globalAlpha=1;
   if(m<1.6){c.strokeStyle='#f6e5bb55';c.lineWidth=.7;c.beginPath();c.moveTo(x-r*2.7,y);c.lineTo(x+r*2.7,y);c.moveTo(x,y-r*2.7);c.lineTo(x,y+r*2.7);c.stroke()}
  }
  if(showLines){let placed=[];c.font=(w<420?10:12)+'px Manrope,Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';
   for(let g of sets){let nodes=(g.label?g.label.map(i=>g.projected[i]):g.projected).filter(p=>p.alt>0).map(xy).filter(p=>Math.hypot(p.x-cx,p.y-cy)<R-10);if(nodes.length<2)continue;let mx=nodes.reduce((s,p)=>s+p.x,0)/nodes.length,my=nodes.reduce((s,p)=>s+p.y,0)/nodes.length,tw=c.measureText(g.name).width;let opts=[[mx,my+16],[mx,my-17],[mx,my+29],[mx,my-30],[mx+tw*.52,my],[mx-tw*.52,my]];
    for(let [x,y] of opts){let box=[x-tw/2-4,y-8,x+tw/2+4,y+8];if(Math.max(...[[box[0],box[1]],[box[2],box[3]],[box[0],box[3]],[box[2],box[1]]].map(p=>Math.hypot(p[0]-cx,p[1]-cy)))>R-4)continue;if(placed.some(b=>!(b[2]<box[0]||b[0]>box[2]||b[3]<box[1]||b[1]>box[3])))continue;placed.push(box);c.lineWidth=3.2;c.strokeStyle='#090d18e8';c.strokeText(g.name,x,y);c.fillStyle='#f0c894';c.fillText(g.name,x,y);break}
   }
  }
  if(selected){let {x,y}=xy(selected);c.strokeStyle='#ffe1a3';c.lineWidth=1;c.beginPath();c.arc(x,y,8,0,TAU);c.stroke()}
  c.restore();
  c.strokeStyle='#a88e6b84';c.lineWidth=1;c.beginPath();c.arc(cx,cy,R,0,TAU);c.stroke();c.strokeStyle='#a88e6b32';c.beginPath();c.arc(cx,cy,R+5,0,TAU);c.stroke();
  c.font='11px Manrope,Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#d0b692';
  for(let [name,a] of [['С',0],['В',-Math.PI/2],['Ю',Math.PI],['З',Math.PI/2]]){let x=cx+Math.sin(a+turn)*(R+17),y=cy-Math.cos(a+turn)*(R+17);c.fillText(name,x,y)}
 }
 function resize(){const b=canvas.getBoundingClientRect();w=Math.max(1,b.width);h=Math.max(1,b.height);const d=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);c.setTransform(d,0,0,d,0,0);cx=w/2;cy=h/2;R=Math.max(8,Math.min(w,h)/2-25);draw()}
 const ro=new ResizeObserver(resize);ro.observe(canvas);resize();
 function point(e){let b=canvas.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]}
 function angle(p){return Math.atan2(p[1]-cy,p[0]-cx)}
 function down(e){if(e.pointerType==='mouse'&&e.button!==0)return;canvas.setPointerCapture(e.pointerId);if(points.size===0)dragged=false;points.set(e.pointerId,point(e));gesture=null}
 function move(e){if(!points.has(e.pointerId))return;let p=points.get(e.pointerId),q=point(e);points.set(e.pointerId,q);if(Math.hypot(q[0]-p[0],q[1]-p[1])>1.5)dragged=true;if(points.size===1&&dragged){turn+=angle(q)-angle(p)}else if(points.size===2){dragged=true;let [a,b]=[...points.values()],dist=Math.hypot(a[0]-b[0],a[1]-b[1]);if(gesture>0)zoom=clamp(zoom*dist/gesture,1,2.8);gesture=dist}draw()}
 function choose(p){let list=all.map(star=>({star,d:Math.hypot(xy(star).x-p[0],xy(star).y-p[1])})).sort((a,b)=>a.d-b.d);selected=list[0]?.d<=23?list[0].star:null;status.textContent=selected?selected.star[0]+', высота '+Math.round(selected.alt)+'° над горизонтом':'Коснись звезды, чтобы узнать её имя';draw()}
 function up(e){if(!points.has(e.pointerId))return;if(e.type==='pointerup'&&!dragged&&points.size===1)choose(point(e));points.delete(e.pointerId);gesture=null}
 function wheel(e){e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.0015),1,2.8);draw()}
 function key(e){if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn+=e.key==='ArrowLeft'?-.16:.16;draw()}if(e.key==='+'||e.key==='-'){e.preventDefault();zoom=clamp(zoom*(e.key==='+'?1.18:1/1.18),1,2.8);draw()}}
 const events={pointerdown:down,pointermove:move,pointerup:up,pointercancel:up,lostpointercapture:up,wheel,keydown:key};for(let name in events)canvas.addEventListener(name,events[name],name==='wheel'?{passive:false}:undefined);
 lines.onclick=()=>{showLines=!showLines;lines.setAttribute('aria-pressed',String(showLines));lines.textContent=showLines?'Скрыть созвездия':'Показать созвездия';draw()};reset.onclick=()=>{turn=0;zoom=1;selected=null;status.textContent='Коснись звезды, чтобы узнать её имя';draw()};
 active=()=>{ro.disconnect();for(let name in events)canvas.removeEventListener(name,events[name]);};
}
return {mount,stop,projectStar,groups,extra};
})();
