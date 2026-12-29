(()=>{
'use strict';
const $=id=>document.getElementById(id),{days,warm,zero}=window.SunData;
const year=2027,timezone='Europe/Moscow',baseKey='moemu-solncu-v1',query=new URLSearchParams(location.search);
const preview=query.has('preview')||(document.documentElement.dataset.demo==='true'&&!query.has('live'));const key=baseKey+(preview?'-preview':'');
const defaultState=()=>({opened:[],faves:[],dreams:[],warmCounts:{},intro:false,motion:null});
let state=defaultState();let persistent=true;try{state={...state,...JSON.parse(localStorage.getItem(key)||'{}')};}catch(e){persistent=false;}
for(let k of ['opened','faves','dreams'])if(!Array.isArray(state[k]))state[k]=[];
function save(){try{localStorage.setItem(key,JSON.stringify(state));}catch(e){persistent=false;}}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function localDate(){return new Intl.DateTimeFormat('sv-SE',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());}
let currentDate=preview&&/^202[678]-\d\d-\d\d$/.test(query.get('preview'))?query.get('preview'):preview?'2027-01-01':localDate();
const formatDate=d=>new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'));
const indexFor=date=>Math.max(0,Math.min(365,Math.floor((Date.parse(date+'T00:00Z')-Date.UTC(year,0,1))/86400000)+1));
let todayIndex=indexFor(currentDate);let month=Math.max(0,Math.min(11,Number(currentDate.slice(5,7))-1));if(todayIndex===0)month=0;if(currentDate>'2027-12-31')month=11;
const opened=()=>state.opened.map(d=>days.findIndex(x=>x.date===d)+1).filter(n=>n>0);
const pad=n=>String(n).padStart(3,'0');
function refresh(){
 todayIndex=indexFor(currentDate);
 $('dayIndex').textContent=pad(todayIndex);
 $('todayLabel').textContent=todayIndex===0?'Открыть первое письмо':currentDate>'2027-12-31'?'Открыть последний день':'Открыть '+formatDate(days[todayIndex-1].date);
 $('progressLabel').textContent=opened().length+' из 365 дней открыто';
 let m=Number(currentDate.slice(5,7));let [s,t]=m>=3&&m<=5?['ВЕСНА','#23182d']:m>=6&&m<=8?['ЛЕТО','#2a1b10']:m>=9&&m<=11?['ОСЕНЬ','#2c1920']:['ЗИМА','#182032'];
 $('seasonLabel').textContent=s;document.documentElement.style.setProperty('--tint',t);Solar.setDay(todayIndex,opened());
}
let motion=state.motion??matchMedia('(prefers-reduced-motion: reduce)').matches;
function applyMotion(){document.documentElement.classList.toggle('reduce-motion',motion);Solar.setPaused(motion);$('motionBtn').textContent=motion?'▶':'Ⅱ';$('motionBtn').setAttribute('aria-pressed',String(motion));$('motionBtn').title=motion?'Включить движение':'Приостановить движение';}
$('motionBtn').onclick=()=>{motion=!motion;state.motion=motion;save();applyMotion()};
const panel=$('panel'),content=$('panelContent');
function show(kicker,html){SunGames.stop();$('panelKicker').textContent=kicker;content.innerHTML=html;panel.scrollTop=0;if(!panel.open)panel.showModal();document.body.style.overflow='hidden';panel.scrollTop=0;}
function close(){if(panel.open)panel.close();}
$('closePanel').onclick=close;panel.addEventListener('close',()=>{SunGames.stop();document.body.style.overflow='';});panel.addEventListener('click',e=>{if(e.target===panel){let r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}});
function button(id,txt,cls='outline'){return '<button class="'+cls+'" id="'+id+'">'+esc(txt)+'</button>'}
function title(s){return '<h2 class="panel-title" id="panelTitle">'+esc(s)+'</h2>'}
function byDate(date){return date===zero.date?zero:days.find(x=>x.date===date)}
function openDate(date,skip=false){
 const d=byDate(date);if(!d)return;
 if(!preview&&d!==zero&&date>currentDate){show('БУДУЩЕЕ',title(formatDate(date))+'<p class="panel-lead">Эта звезда ещё ждёт своего дня. Загляни сюда чуть позже.</p><div class="panel-buttons">'+button('lockedBack','К орбите')+'</div>');$('lockedBack').onclick=()=>archive(Number(date.slice(5,7))-1);return;}
 if(d.type!=='letter'&&!skip&&!state.opened.includes(d.date))return game(d);
 if(d!==zero&&!state.opened.includes(date)){state.opened.push(date);save();refresh();}
 let heart=state.faves.includes(date);
 let kicker=d===zero?'ПЕРЕД НАЧАЛОМ':formatDate(date).toUpperCase()+' · '+pad(days.indexOf(d)+1)+' / 365';
 show(kicker,'<span class="letter-ornament" aria-hidden="true">✧ ☉ ✧</span>'+title(d.title||formatDate(date))+'<div class="letter-body">'+esc(d.text)+'</div><div class="letter-sign">Твой Артём</div><div class="panel-buttons">'+button('fav',heart?'♥ В избранном':'♡ В избранное')+(d.type!=='letter'?button('replay','Сыграть ещё раз'):'')+button('toOrbit','К орбите')+'</div>');
 $('fav').onclick=()=>{if(state.faves.includes(date))state.faves=state.faves.filter(x=>x!==date);else state.faves.push(date);save();$('fav').textContent=state.faves.includes(date)?'♥ В избранном':'♡ В избранное';};$('toOrbit').onclick=()=>archive(d===zero?0:Number(date.slice(5,7))-1);if($('replay'))$('replay').onclick=()=>game(d);
}
function game(d){
 let descriptions={constellation:'Касайся звёзд, которые загораются. Посмотрим, что получится.',meteor:'Поймай три летящие звезды. Можно загадать желание.',dust:'Проведи пальцем по небу и найди то, что скрыто под звёздной пылью.'};
 show(formatDate(d.date).toUpperCase()+' · '+pad(days.indexOf(d)+1)+' / 365',title(d.title)+'<p class="panel-lead">'+esc(descriptions[d.type])+'</p><div class="game-area"><canvas id="gameCanvas" tabindex="0" aria-label="Мини-игра. Можно использовать клавишу Enter или пропустить игру."></canvas></div><p class="game-status" id="gameStatus" role="status"></p><div class="panel-buttons">'+button('skipGame','Сразу к посланию')+'</div>');
 $('skipGame').onclick=()=>openDate(d.date,true);SunGames.mount(d.type,d.pattern,$('gameCanvas'),$('gameStatus'),()=>openDate(d.date,true));
}
const months=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
function archive(m=month){
 month=Math.max(0,Math.min(11,m));const first=new Date(Date.UTC(year,month,1)),nd=new Date(Date.UTC(year,month+1,0)).getUTCDate(),offset=(first.getUTCDay()+6)%7;
 let cells=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(x=>'<div class="weekday">'+x+'</div>').join('')+'<div></div>'.repeat(offset);
 for(let n=1;n<=nd;n++){let date=year+'-'+String(month+1).padStart(2,'0')+'-'+String(n).padStart(2,'0');let future=!preview&&date>currentDate,isOpen=state.opened.includes(date),classes='cell'+(future?' future':'')+(isOpen?' opened':'')+(date===currentDate?' current':'');cells+='<button class="'+classes+'" data-date="'+date+'" aria-label="'+esc(formatDate(date)+(future?', ещё закрыто':isOpen?', открыто':''))+'">'+n+(state.faves.includes(date)?'<i>♥</i>':future?'<i>·</i>':'')+'</button>';}
 show('ТВОЯ ОРБИТА · '+opened().length+' / 365',title('Каждый день важен')+'<div class="calendar-nav"><button id="prev" aria-label="Предыдущий месяц" '+(month===0?'disabled':'')+'>‹</button><strong>'+months[month]+' '+year+'</strong><button id="next" aria-label="Следующий месяц" '+(month===11?'disabled':'')+'>›</button></div><div class="calendar-grid">'+cells+'</div><div class="legend"><span>Открыто: '+opened().length+'</span><span>Сегодня выделено</span><span>Будущее пока закрыто</span></div><div class="panel-buttons">'+button('first','Первое письмо')+'</div>');
 $('prev').onclick=()=>archive(month-1);$('next').onclick=()=>archive(month+1);$('first').onclick=()=>openDate(zero.date);content.querySelectorAll('[data-date]').forEach(b=>b.onclick=()=>openDate(b.dataset.date));
}
function faves(){let list=state.faves.map(byDate).filter(Boolean).sort((a,b)=>a.date.localeCompare(b.date));show('ТВОИ ЗВЁЗДЫ',title('Избранное')+(list.length?list.map(d=>'<button class="choice" data-date="'+d.date+'"><span>'+esc(d.title||formatDate(d.date))+'</span><small>'+esc(formatDate(d.date))+' ↗</small></button>').join(''):'<p class="empty">Сохраняй здесь послания, к которым захочется возвращаться.</p>'));content.querySelectorAll('[data-date]').forEach(b=>b.onclick=()=>openDate(b.dataset.date,true));}
function warmMenu(){show('МОЁ СОЛНЦЕ',title('Что случилось, солнце?')+'<p class="panel-lead">Можно просто выбрать, чего тебе сейчас хочется.</p>'+warm.map((m,i)=>'<button class="choice" data-mood="'+i+'">'+esc(m.label)+'<span aria-hidden="true">↗</span></button>').join(''));content.querySelectorAll('[data-mood]').forEach(b=>b.onclick=()=>warmLetter(Number(b.dataset.mood)));}
function warmLetter(i){let m=warm[i],n=Number(state.warmCounts[i]||0);state.warmCounts[i]=n+1;save();show('НЕМНОГО ТЕПЛА','<span class="letter-ornament">☉</span>'+title(m.title)+'<div class="letter-body">'+esc(m.messages[n%m.messages.length])+'</div><div class="letter-sign">Твой Артём</div><div class="panel-buttons">'+button('another','Ещё немного тепла')+button('moods','Назад')+'</div>');$('another').onclick=()=>warmLetter(i);$('moods').onclick=warmMenu;}
function dreams(){
 show('ПИСЬМО БУДУЩЕМУ',title('Твои мечты')+'<p class="panel-lead">Запиши то, чего тебе хочется. Даже если пока непонятно, как это осуществить. Можно вернуться к этим мыслям в любой день.</p><form id="dreamForm"><label for="dreamText" class="eyebrow">ЧЕГО ТЕБЕ ХОЧЕТСЯ?</label><textarea class="field" rows="3" maxlength="1600" id="dreamText" placeholder="Я хочу…" required></textarea><p class="privacy-note">Записи хранятся на этом устройстве. Я их не увижу. Сохрани копию, если захочешь перенести их на другой телефон.</p><button class="primary" type="submit">Сохранить мечту <span>✧</span></button></form><div id="dreamList">'+state.dreams.map((d,i)=>'<div class="dream-item"><p>'+esc(d.text)+'</p><button class="quiet" data-done="'+i+'">'+(d.done?'✓ Исполнилась · вернуть':'Отметить исполненной')+'</button><button class="quiet" data-remove="'+i+'">Удалить</button></div>').join('')+'</div><div class="panel-buttons">'+button('export','Сохранить копию')+button('importBtn','Восстановить копию')+'<input type="file" id="importFile" accept=".json,application/json" hidden></div><p id="dreamStatus" class="privacy-note" role="status">'+(!persistent?'Браузер не разрешил постоянное сохранение. Скачай копию.':'')+'</p>');
 $('dreamForm').onsubmit=e=>{e.preventDefault();let t=$('dreamText').value.trim();if(t){state.dreams.unshift({text:t,created:currentDate,done:false});save();dreams();}};
 content.querySelectorAll('[data-done]').forEach(b=>b.onclick=()=>{let d=state.dreams[Number(b.dataset.done)];d.done=!d.done;save();dreams()});
 content.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{if(confirm('Удалить эту запись?')){state.dreams.splice(Number(b.dataset.remove),1);save();dreams()}});
 $('export').onclick=()=>{let a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify({version:1,dreams:state.dreams,opened:state.opened,faves:state.faves},null,2)],{type:'application/json'}));a.href=url;a.download='my-sun-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)};
 $('importBtn').onclick=()=>$('importFile').click();$('importFile').onchange=async e=>{try{let f=e.target.files[0];if(!f)return;if(f.size>1000000)throw Error();let data=JSON.parse(await f.text());if(data.version!==1||!Array.isArray(data.dreams)||!Array.isArray(data.opened)||!Array.isArray(data.faves)||!data.dreams.every(d=>d&&typeof d.text==='string'&&d.text.length<=1600))throw Error();if(!confirm('Добавить записи и прогресс из копии?'))return;for(let d of data.dreams){if(!state.dreams.some(x=>x.text===d.text&&x.created===d.created))state.dreams.push({text:d.text,created:String(d.created||''),done:!!d.done});}state.opened=[...new Set([...state.opened,...data.opened.filter(d=>days.some(x=>x.date===d)&&d<=currentDate)])];state.faves=[...new Set([...state.faves,...data.faves.filter(d=>d===zero.date||days.some(x=>x.date===d)&&d<=currentDate)])];save();refresh();dreams();}catch(e){$('dreamStatus').textContent='Не удалось открыть копию. Выбери JSON-файл, сохранённый здесь.'}};
}
$('archiveBtn').onclick=()=>archive();$('yearBtn').onclick=()=>archive();$('favesBtn').onclick=faves;$('warmBtn').onclick=warmMenu;$('dreamBtn').onclick=dreams;$('aboutBtn').onclick=()=>openDate(zero.date);$('todayBtn').onclick=()=>openDate(todayIndex===0?zero.date:days[todayIndex-1].date);
let introTimers=[];
function endIntro(){introTimers.forEach(clearTimeout);introTimers=[];$('intro').hidden=true;$('intro').classList.remove('lit');state.intro=true;save();}
function intro(){introTimers.forEach(clearTimeout);introTimers=[];let el=$('intro'),text=$('introText'),start=$('introStart');el.hidden=false;el.classList.remove('lit');text.textContent='Привет, солнце.';start.hidden=true;
 if(motion){el.classList.add('lit');text.textContent='Впереди целый оборот вокруг Солнца. 365 дней для тебя.';start.hidden=false;return;}
 const later=(ms,fn)=>introTimers.push(setTimeout(fn,ms));later(1800,()=>{text.textContent='Я тут кое-что придумал.';el.classList.add('lit')});later(4200,()=>text.textContent='Впереди целый оборот вокруг Солнца.');later(6900,()=>text.textContent='И в каждом из этих дней — кое-что для тебя.');later(9400,()=>{text.textContent='Давай сами будем исполнять свои мечты.';start.hidden=false;});}
 $('introStart').onclick=endIntro;$('introSkip').onclick=endIntro;$('introBtn').onclick=intro;
 if(preview){$('previewBar').hidden=false;$('previewDate').value=currentDate;$('previewDate').onchange=e=>{if(e.target.value){currentDate=e.target.value;month=currentDate<'2027-01-01'?0:currentDate>'2027-12-31'?11:Number(currentDate.slice(5,7))-1;close();refresh();}};$('previewExit').onclick=()=>{let url=new URL(location.href);url.searchParams.delete('preview');url.searchParams.set('live','1');location.href=url.href};}
 setInterval(()=>{if(!preview){let d=localDate();if(d!==currentDate){currentDate=d;refresh();}}},30000);
 refresh();applyMotion();if(!state.intro&&!preview)intro();
 if(!preview&&state.intro){let hour=Number(new Intl.DateTimeFormat('en-GB',{timeZone:timezone,hour:'2-digit',hourCycle:'h23'}).format(new Date()));if(hour>=2&&hour<5)setTimeout(()=>Solar.toast('А ты чего не спишь вообще? Хотя кто бы говорил. Я буквально делал это в пять утра.'),2200);}
})();
