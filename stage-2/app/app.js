import {shop} from './shop.js'
const $=s=>document.querySelector(s),main=$('main'),dialog=$('dialog')
const {texts,characters,questions,moods,cashiers}=await fetch('/context').then(r=>r.json())
const db=JSON.parse(localStorage.getItem('kyo1')||'{"id":"neko","en":0,"days":{},"draft":{},"prefs":[],"person":false,"sound":true}')
const t=(a,b)=>db.en?b:a,T=k=>texts[k][db.en],name=id=>characters[id][db.en]
const save=()=>localStorage.setItem('kyo1',JSON.stringify(db))
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
const today=()=>iso(new Date()),date=k=>new Date(k+'T12:00:00'),shift=(k,n)=>{let d=date(k);d.setDate(d.getDate()+n);return iso(d)}
const monday=k=>shift(k,-((date(k).getDay()+6)%7)),fmt=k=>date(k).toLocaleDateString(t('ru-RU','en-GB'),{day:'numeric',month:'long',year:'numeric'})
const paths={shop:'M3 10v11h18V10M2 10l2-7h16l2 7Q20 14 17 10Q14 14 12 10Q9 14 7 10Q4 14 2 10M9 21v-6h6v6',archive:'M5 2l3 2 4-2 4 2 3-2v20l-3-2-4 2-4-2-3 2zM9 9h6M9 13h5',settings:'M3 6h5m4 0h9M3 12h12m4 0h2M3 18h3m4 0h11M8 4h4v4H8zM15 10h4v4h-4zM6 16h4v4H6z',mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v4M9 22h6',arrow:'M3 12h17m-7-7 7 7-7 7',close:'M5 5l14 14M5 19 19 5',clock:'M12 3a9 9 0 1 1-.01 0M12 7v5l4 2'}
const ic=k=>`<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`
const b=(action,label,cls='',attrs='')=>`<button data-a="${action}" class="${cls}" ${attrs}>${label}</button>`
const art=id=>`<pre>${esc(cashiers[id].join('\n'))}</pre>`
let page='home',key=today(),month=key.slice(0,7)+'-01',cal=false,choice=db.id,review,view,mode,toastTimer,rec,audio,question='',busy=false
const toast=s=>{$('#toast').textContent=s;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').textContent='',3800)}
const popup=(title,body)=>{dialog.innerHTML=`<div class="bar"><h2>${title}</h2>${b('close',ic('close'),'plain','aria-label="Close"')}</div>${body}`;dialog.showModal()}
function tone(freq=720,n=1){
 if(!db.sound||!window.AudioContext)return
 audio??=new AudioContext();audio.resume()
 for(let i=0;i<n;i++){let osc=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime+i*.07
 osc.frequency.value=freq+(i%2)*120;osc.type=n>2?'square':'sine';gain.gain.setValueAtTime(.052,now);gain.gain.exponentialRampToValueAtTime(.0001,now+(n>2?.04:.3))
 osc.connect(gain);gain.connect(audio.destination);osc.start(now);osc.stop(now+.32)}
}
function tick(){if($('#clock'))$('#clock').textContent=new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}
setInterval(tick,10000)
function header(){
 $('header').innerHTML=b('home','KYO <b>今日</b>','logo')+`<nav>${b('home',ic('shop')+t('Магазин','Shop'),page==='home'?'on':'')}${b('archive',ic('archive')+t('Архив','Archive'),page==='archive'?'on':'')}</nav><div class="row">${b('lang',t('EN','RU'),'plain')}${b('settings',ic('settings'),'plain',`aria-label="${t('Настройки','Settings')}"`)}</div>`
}
const draft=()=>db.draft[key]??={items:[],text:''}
function render(){
 header();document.documentElement.lang=t('ru','en')
 if(page==='home')home()
 if(page==='archive')archive()
 if(page==='review')preview()
 if(page==='receipt')receipt(view)
}
function choose(){
 const desc={neko:t('Невозмутимый кот с сухим юмором','A laid-back cat with dry wit'),oni:t('Онигири, тревожный бухгалтер','A meticulous rice ball'),momo:t('Заботливая и восторженная зайка','A warm, bubbly bunny'),miru:t('Пакет молока с философским взглядом на жизнь','A philosophical carton of milk'),kuma:t('Спокойный медведь, который никуда не спешит','A bear with time to spare')}
 return `<div class="choosers">${Object.keys(characters).map(id=>b('choose:'+id,art(id)+name(id),'face '+(choice===id?'active':''),`aria-pressed="${choice===id}"`)).join('')}</div>
 <p class="sub">${desc[choice]}</p>${b('enter',(db.entered?t('Выбрать','Choose'):t('Войти в магазин','Enter shop'))+' '+ic('arrow'),'primary large')}`
}
function home(){
 const d=draft(),items=d.items,old=db.days[key],id=db.entered?db.id:choice
 main.innerHTML=`<div class="meta"><span>● OPEN &nbsp; / &nbsp; 24H</span><span>${fmt(key)} &nbsp; ${ic('clock')} <span id="clock"></span></span></div>
 ${shop(id,old?moods[old.color][2]:'#111')}
 <section class="panel">${!db.entered?`<div class="center intro"><h1>${t('Кто сегодня за кассой?','Who’s at the till today?')}</h1><p class="muted">${t('Добро пожаловать в KYO. Здесь можно сохранить даже самый обычный день.','Welcome to KYO. Even ordinary days are worth keeping.')}</p>${choose()}</div>`:
 `<div class="center">${b('switch',name(id)+' ⇄','pill',`title="${T('change')}"`)}<h1 class="sp">${esc(question||t('Как прошёл твой день?','How was your day?'))}</h1></div>
 ${old&&!d.edit?summary(old):`<div class="box"><textarea id="note" rows="3" maxlength="1600" placeholder="${T('input')}" aria-label="${T('input')}">${esc(d.text)}</textarea>
 <div class="bar">${b('help','? '+T('help'),'plain link')}<div class="row">${b('mic',ic('mic'),'plain','aria-label="Mic"')}${b('add','+ '+T('add'),'primary')}</div></div></div>
 <div class="bar"><span class="cap">${t('Корзина','Basket')} [${items.length}]</span>${d.edit?b('cancelEdit',t('Отменить правки','Discard changes'),'plain'):''}</div>
 ${items.map((s,i)=>`<div class="row item"><span>${esc(s)}</span>${b('edit:'+i,'✎','plain','aria-label="Edit"')}${b('del:'+i,'×','plain','aria-label="Delete"')}</div>`).join('')}
 <div class="actions">${b('review',T('review')+' '+ic('arrow'),'large wide '+(items.length||d.text.trim()?'primary':''))}</div>`}`}</section>`
 tick()
 if($('#note'))$('#note').oninput=e=>{d.text=e.target.value;save();$('[data-a="review"]').classList.toggle('primary',!!(items.length||d.text.trim()))}
}
function checkDraft(){
 const k=Object.keys(db.draft).sort().reverse().find(k=>k<today()&&!db.draft[k].asked&&(db.draft[k].items.length||db.draft[k].text.trim()))
 if(!k||!db.entered)return
 db.draft[k].asked=true;save()
 popup(fmt(k),`<p>${t('Осталась незакрытая корзина. Закроем смену?','There’s an unfinished basket. Close this shift?')}</p><div class="actions">${b('draft:'+k,T('finish'),'primary')}${b('close',T('draft'))}</div>`)
}
const sign=x=>x>0?'+'+x:x
const sum=(items,k)=>Math.max(-100,Math.min(100,items.reduce((a,x)=>a+Number(x[k]),0)))
function total(r){if(!r.week){r.joy=sum(r.items,'joy');r.energy=sum(r.items,'energy')}return `<b>JOY ${sign(r.joy)}　 ENERGY ${sign(r.energy)}</b>`}
function summary(r){return b('read:'+r.key,`<span><i class="dot" style="--m:${moods[r.color][2]}"></i> ${fmt(r.key)}<br>${esc(r.mood)}</span>${total(r)} →`,'entry')}
function archive(){
 const days=Object.keys(db.days).sort().reverse(),weeks=new Set()
 const rows=days.map(k=>{const w=monday(k),head=weeks.has(w)?'':b('week:'+w,T('weekly')+' · '+fmt(w)+' →','plain link');weeks.add(w);return head+summary(db.days[k])}).join('')
 const drafts=Object.keys(db.draft).filter(k=>db.draft[k].items.length||db.draft[k].text.trim())
 let cells=Array.from({length:(date(month).getDay()+6)%7},()=>'<span></span>').join('')
 for(let k=month;k.slice(0,7)===month.slice(0,7);k=shift(k,1)){
 const n=Number(k.slice(-2)),r=db.days[k]
 cells+=r?b('read:'+k,n+`<i style="--m:${moods[r.color][2]}">≡</i>`):`<span class="sub">${n}</span>`
 }
 main.innerHTML=`<div class="section"><h1>${t('Архив чеков','Receipt archive')}</h1><div class="row sp">${b('feed',T('feed'),cal?'':'primary')}${b('cal',T('calendar'),cal?'primary':'')}</div>
 ${cal?`<div class="bar sp">${b('prev','←')}${date(month).toLocaleString(t('ru','en'),{month:'long',year:'numeric'})}${b('next','→')}</div><div class="calendar">${t('Пн Вт Ср Чт Пт Сб Вс','Mo Tu We Th Fr Sa Su').split(' ').map(x=>'<b>'+x+'</b>').join('')}${cells}</div>`:rows||t('Здесь появится твой первый чек.','Your first receipt will appear here.')}
 ${drafts.length?`<h3 class="sp">${t('Черновики','Drafts')}</h3>${drafts.map(k=>b('draft:'+k,fmt(k)+' →','entry')).join('')}`:''}</div>`
}
async function request(path,data){
 const r=await fetch('/'+path,{method:'POST',headers:{'X-Kyo':'1','X-Lang':t('ru','en')},body:path==='ai'?JSON.stringify(data):data})
 if(!r.ok)throw Error('offline')
 return r.json()
}
function inform(action){
 if(db.consent)return false
 popup(t('Как работает ИИ','AI processing'),`<p>${t('KYO передаёт записи дня или выбранной недели локальному серверу на этом Mac. Если включена персонализация, добавляются подходящие примеры правок. Запись с микрофона расшифровывает Whisper на этом же Mac.','KYO sends the day or selected week to the local server on this Mac. Personalization adds relevant corrections. Whisper transcribes audio locally.')}</p><p>${t('Архив хранится в этом браузере. При очистке данных сайта он исчезнет.','The archive stays in this browser. Clearing site data removes it.')}</p>${b('allow:'+action,t('Продолжить','Continue'),'primary')} `);return true
}
let initial
function preview(){
 main.innerHTML=`<div class="section"><div class="bar"><h1>${t('Предварительный расчёт','Preview')}</h1>${b('back','←')}</div>
 <div class="bar">${fmt(key)}<span id="tot">${total(review)}</span></div>
 ${review.items.map((x,i)=>`<div class="item"><small>${esc(review.source[i])}</small><input type="text" data-i="${i}" data-k="title" value="${esc(x.title)}" maxlength="160" aria-label="Event ${i+1}"><div class="adjust">${['joy','energy'].map(k=>`<label>${k.toUpperCase()} <input data-i="${i}" data-k="${k}" type="number" min="-50" max="50" value="${x[k]}"></label>`).join('')}</div></div>`).join('')}
 <label>MOOD<input type="text" data-k="mood" value="${esc(review.mood)}" maxlength="70"></label>
 <select aria-label="MOOD" data-k="color">${Object.keys(moods).map(k=>`<option value="${k}" ${k===review.color?'selected':''}>${moods[k][db.en]}</option>`).join('')}</select>
 <label>${name(review.id)}<textarea data-k="comment" rows="3" maxlength="360">${esc(review.comment)}</textarea></label>
 ${b('print',T('print')+' →','primary wide large')}</div>`
 main.querySelectorAll('[data-k]').forEach(el=>el.oninput=()=>{
 const obj=el.dataset.i===undefined?review:review.items[+el.dataset.i]
 obj[el.dataset.k]=el.type==='number'?Number(el.value):el.value
 $('#tot').innerHTML=total(review)
 })
}
function makeManual(){
 const items=[...draft().items]
 return {source:items,id:db.id,key,items:items.map(title=>({title,joy:0,energy:0})),mood:moods.neutral[db.en],color:'neutral',comment:''}
}
function receipt(r,printing=false){
 view=r
 main.innerHTML=`<div class="section">
 <div class="slip ${printing?'printing':''}"><div class="center"><h1>KYO</h1>今 日<br>${r.week?T('weekly')+'<br>':''}${fmt(r.key)}${r.week?' — '+fmt(shift(r.key,6)):''}<br>${t('Кассир','Cashier')} · ${name(r.id)}</div>
 <div class="fine"></div><div class="bar cap"><span>${r.week?t('Дни','Days'):t('События','Events')} [${r.items.length}]</span><strong>JOY　 ENERGY</strong></div>
 ${r.items.map(x=>`<div class="bar item"><span>${esc(x.title)}</span><strong>${sign(x.joy)}　　 ${sign(x.energy)}</strong></div>`).join('')}
 <div class="sp center">${r.week?t('Среднее','Average')+'<br>':''}${total(r)}</div>
 <div class="center bold"><mark style="background:${moods[r.color][2]}"> MOOD / ${esc(r.mood)} </mark></div>
 <div class="fine"></div><p>${esc(r.comment)}</p>
 <div class="center">${art(r.id)}<small>${T('signature')}</small><div class="barcode"></div>KYO / 今日</div></div>
 <div class="actions">${printing?b('tear',t('Оторвать чек','Tear off'),'primary large'):b('archive',T('feed'))+(!r.week?b('revise',T('edit')):'')+b('share',T('share'),'primary')}</div>
 ${r.week?'':printing?'':b('week:'+monday(r.key),T('weekly')+' →','wide plain link')}</div>`
 if(printing){
 const el=$('.slip');let start
 el.onpointerdown=e=>{start=e.clientX;el.setPointerCapture(e.pointerId)}
 el.onpointerup=e=>{if(Math.abs(e.clientX-start)>45)act('tear')}
 }
}
async function calculate(arg){
 const week=!!arg,rows=week?Object.keys(db.days).sort().filter(k=>monday(k)===arg).map(k=>db.days[k]):[]
 const items=week?rows.map(r=>({date:r.key,mood:r.mood,events:r.items})):draft().items
 if(!items.length)return
 const prefs=db.person&&!week?db.prefs.filter(p=>items.some(x=>x.toLowerCase().split(/\s+/).some(word=>word.length>3&&p.event.toLowerCase().includes(word)))).slice(-4):[]
 const a=await request('ai',{id:db.id,en:db.en,week,items,prefs})
 if(week){
 const avg=k=>Math.round(rows.reduce((n,r)=>n+r[k],0)/rows.length)
 const events=rows.flatMap(r=>r.items)
 const happiest=events.filter(x=>x.joy>0).sort((a,b)=>b.joy-a.joy)[0]
 const hardest=events.filter(x=>x.energy<0).sort((a,b)=>a.energy-b.energy)[0]
 a.highlight=happiest?.title
 a.drain=hardest?.title
 for(const field of ['win','surprise'])if(!events.some(x=>x.title.includes(a[field])))a[field]=''
 const stat=rows.reduce((n,r)=>n+r.items.length,0)
 const labels={highlight:t('Главная радость','Highlight'),drain:t('Расход энергии','Energy drain'),win:t('Маленькая победа','Little win'),surprise:t('Неожиданная радость','Surprise')}
 let count={}
 for(const r of rows)for(const e of r.items)for(const w of new Set(e.title.toLowerCase().match(/[\p{L}]{4,}/gu)||[]))count[w]=(count[w]||0)+1
 const top=Object.entries(count).sort((a,b)=>b[1]-a[1])[0]
 view={week:true,key:arg,id:db.id,color:rows.at(-1).color,mood:a.mood,joy:avg('joy'),energy:avg('energy'),items:rows.map(r=>({title:r.key.slice(5)+' · '+r.mood,joy:r.joy,energy:r.energy})),
 comment:[...Object.keys(labels).filter(k=>a[k]).map(k=>labels[k]+' — '+a[k]),t('Пробито событий','Events rung up')+' × '+stat,top&&top[1]>1?'«'+top[0]+'» × '+top[1]:'',a.comment].filter(Boolean).join('\n\n')}
 page='receipt'
 }else{
 review={...makeManual(),...a}
 for(const x of review.items)for(const k of ['joy','energy'])x[k]=Math.max(-50,Math.min(50,x[k]))
 initial=structuredClone(review.items);page='review'
 }
}
function settings(){
 popup(t('Настройки','Settings'),`<label><input id="personal" type="checkbox" ${db.person?'checked':''}> ${T('personalization')}</label><p class="sub">${t('Учитывать прошлые поправки и темы для вопросов.','Use previous corrections and topics for prompts.')}</p>
 <label><input id="sound" type="checkbox" ${db.sound?'checked':''}> ${t('Звуки кассы','Register sounds')}</label>
 <div class="fine"></div><p id="status">…</p><p class="sub">${t('Данные хранятся в этом браузере. Очистка данных удалит дневник.','Stored in this browser. Clearing site data deletes the diary.')}</p>${b('switch',T('change'))} `)
 $('#personal').onchange=e=>{db.person=e.target.checked;save()}
 $('#sound').onchange=e=>{db.sound=e.target.checked;save()}
 fetch('/status').then(r=>r.json()).then(a=>{if($('#status'))$('#status').textContent='Qwen · '+(a.ai?'online':'offline')+' / Whisper · '+(a.voice?'local':'offline')}).catch(()=>{if($('#status'))$('#status').textContent='offline'})
}
async function mic(){
 if(rec){rec.stop();return}
 const stream=await navigator.mediaDevices.getUserMedia({audio:true})
 const parts=[]
 try{rec=new MediaRecorder(stream)}catch(e){stream.getTracks().forEach(x=>x.stop());throw e}
 const instance=rec, k=key
 rec.ondataavailable=e=>parts.push(e.data)
 rec.onstop=async()=>{
 stream.getTracks().forEach(x=>x.stop());rec=null
 await task(async()=>{const {text}=await request('voice',new Blob(parts))
 if(!text)throw Error()
 db.draft[k].text=(db.draft[k].text+' '+text).trim();save();render()},t('Расшифровываем…','Transcribing…'))
 }
 rec.start();$('[data-a="mic"]').textContent='■ '+t('Стоп','Stop')
 setTimeout(()=>{if(rec===instance)rec.stop()},300000)
}
async function task(fn,label,manual=false){
 busy=true;dialog.innerHTML='<p>'+label+'</p>';dialog.showModal()
 try{await fn();dialog.close();render();scrollTo(0,0)}
 catch{popup(t('Не удалось обработать запись','Could not process entry'),`<p>${t('Запись сохранена в корзине. Проверь локальный сервер KYO и попробуй снова.','Your basket is safe. Check the KYO server and retry.')}</p>${manual?b('manual',t('Выставить баллы вручную','Score manually')):''}`)}
 finally{busy=false}
}
dialog.oncancel=e=>{if(busy)e.preventDefault()}

function share(){
 popup(T('share'),`<select id="bg"><option value="">${t('Прозрачный фон','Transparent')}</option><option value="paper">KYO / 今日</option><option value="color">${t('Свой цвет','Custom')}</option></select>
 <input id="custom" type="color" value="${moods[view.color][2]}"><select id="sticker"><option></option><option>✧ ☆ ✧</option><option>(=^･ω･^=)</option><option>♡ ♡ ♡</option></select>
 <label>${t('Положение','Position')} <input id="pos" type="range"></label>
 <details><summary>${t('Что показать на чеке','Visible on receipt')}</summary>${[...view.items.map(x=>x.title),'MOOD',t('Комментарий и статистика','Comment and stats')].map((s,i)=>`<label><input class="visible" type="checkbox" checked>${esc(s)}</label>`).join('')}</details>
 <canvas></canvas>${b('download',t('Сохранить PNG','Save PNG'),'wide primary')}`)
 const canvas=$('canvas'),c=canvas.getContext('2d')
 dialog.oninput=()=>{
 if(!$('canvas'))return
 const show=Array.from(dialog.querySelectorAll('.visible'),x=>x.checked)
 const lines=[],wrap=(s,width=28)=>{for(const p of s.split('\n'))lines.push(...(p.match(new RegExp('.{1,'+width+'}','gu'))||['']))}
 view.items.forEach((x,i)=>{if(show[i]){wrap(x.title);lines.push('    JOY '+sign(x.joy)+'    ENERGY '+sign(x.energy))}})
 lines.push('—'.repeat(28),'JOY '+sign(view.joy)+'    ENERGY '+sign(view.energy))
 if(show.at(-2))wrap('MOOD / '+view.mood)
 if(show.at(-1))wrap(view.comment)
 canvas.width=960;canvas.height=540+lines.length*40
 const h=canvas.height
 if($('#bg').value){c.fillStyle=$('#bg').value==='paper'?'#deded9':$('#custom').value;c.fillRect(0,0,960,h);c.fillStyle='#0002';c.font='24px monospace';for(let i=0;i<h;i+=70)c.fillText('KYO 今日   '.repeat(9),-20,i)}
 c.translate(25+$('#pos').value*1.5,50);c.fillStyle='white';c.shadowBlur=22;c.shadowColor='#0003';c.fillRect(0,0,760,h-100);c.shadowBlur=0
 c.fillStyle='#111';c.font='bold 54px monospace';c.textAlign='center';c.fillText('KYO 今日',380,80);c.font='30px monospace'
 c.fillText((view.week?T('weekly')+' · ':'')+fmt(view.key),380,140)
 c.textAlign='left';lines.forEach((s,i)=>c.fillText(s,48,214+i*40,660))
 c.textAlign='center';c.fillText($('#sticker').value,380,h-252);c.font='25px monospace';c.fillText(T('signature'),380,h-195,680);c.fillText('K Y O   /   今日',380,h-145)
 }
 dialog.oninput()
}
async function act(action){
 if(busy)return
 if(rec&&action!=='mic')return toast(t('Сначала останови запись','Stop recording first'))
 let [a,v]=action.split(':')
 if(a==='allow'){db.consent=true;save();dialog.close();return act(action.slice(6))}
 if(a==='close')return dialog.close()
 if(a==='settings'&&page!=='printing')return settings()
 if(a==='switch'){choice=db.id;return popup(T('change'),'<div class="center">'+choose()+'</div>')}
 if(a==='choose'){choice=v;if(dialog.open)return popup(T('change'),'<div class="center">'+choose()+'</div>');return home()}
 if(a==='enter'){
 db.id=choice;db.entered=true;save();dialog.close();tone(860,2);page='home';render();main.querySelectorAll('.shop').forEach(el=>el.classList.add('enter'));checkDraft();return
 }
 if(a==='mic'){if(inform(action))return;return await mic()}
 if(a==='share')return share()
 if(a==='download'){const l=document.createElement('a');l.href=$('canvas').toDataURL();l.download='KYO-'+view.key+'.png';l.click();return}
 if(page==='printing'&&a!=='tear')return toast(t('Сначала оторви чек','Tear off your receipt first'))
 if(a==='lang'){db.en=1-db.en;question='';save();return render()}
 if(a==='home'){page='home';key=today();question=''}
 if(['archive','feed','cal','prev','next'].includes(a)){
 page='archive';if(a==='feed'||a==='cal')cal=a==='cal'
 if(a==='prev'||a==='next')month=shift(month,a==='prev'?-1:32).slice(0,7)+'-01'
 }
 if(a==='read'){page='receipt';view=db.days[v]}
 if(a==='draft'){dialog.close();key=v;page='home';question=''}
 if(a==='revise'){key=view.key;page='home';if(!db.draft[key]?.edit)db.draft[key]={edit:true,items:[...view.source],text:''};save()}
 if(a==='cancelEdit'){delete db.draft[key];save();key=today()}
 if(a==='back')page='home'
 if(a==='help'){
 const topic=db.person&&db.prefs.at(-1)?.event
 const pool=Object.values(questions).slice(0,topic?6:5);db.q=((db.q??-1)+1)%pool.length
 question=pool[db.q][db.en].replace('{topic}',()=>topic);save();home();return $('#note').focus()
 }
 if(a==='del'){draft().items.splice(+v,1);save()}
 if(a==='edit')return popup(t('Изменить событие','Edit event'),`<textarea id="change" maxlength="1600">${esc(draft().items[v])}</textarea>${b('apply:'+v,t('Сохранить','Save'),'primary')}`)
 if(a==='apply'){const val=$('#change').value.trim();if(!val)return;draft().items[v]=val;save();dialog.close()}
 if(a==='add'||a==='review'){
 const d=draft()
 if(d.text.trim()){if(d.items.length>=18)return toast(t('В одном чеке до 18 событий','Up to 18 events per receipt'))
 d.items.push(d.text.trim());d.text='';question='';save();tone();home()}
 else if(a==='add'||!d.items.length){$('#note').focus();return toast(T('input'))}
 if(a==='add')return
 }
 if(a==='review'||a==='week'){
 if(inform(action))return
 return task(()=>calculate(v),t('Кассир считает…','Adding it up…'),!v)
 }
 if(a==='manual'){dialog.close();review=makeManual();initial=structuredClone(review.items);page='review'}
 if(a==='print'){
 if(review.items.some(x=>!x.title.trim()||[x.joy,x.energy].some(n=>!Number.isInteger(n)||Math.abs(n)>50))||!review.mood.trim())return toast(t('Проверь текст и баллы от −50 до +50','Check text and scores from −50 to +50'))
 total(review);tone(180,14);page='printing';receipt(review,true);scrollTo(0,0);return
 }
 if(a==='tear'&&page==='printing'){
 const old=db.days[key]
 if(db.person)review.items.forEach((x,i)=>{if(x.joy!==initial[i].joy||x.energy!==initial[i].energy)db.prefs.push({event:review.source[i],joy:x.joy,energy:x.energy})})
 db.prefs=db.prefs.slice(-30)
 db.days[key]=review;delete db.draft[key];save()
 busy=true;tone(240,3)
 $('.slip').classList.add('tear');await new Promise(r=>setTimeout(r,400))
 if(old){receipt(old);$('.slip').classList.add('crumple');tone(110,6);await new Promise(r=>setTimeout(r,850))}
 busy=false;view=review;page='receipt';toast(t('Чек сохранён','Receipt saved'))
 }
 render();scrollTo(0,0)
}
document.addEventListener('click',e=>{const el=e.target.closest('button[data-a]');if(el)act(el.dataset.a).catch(()=>toast(t('Действие не выполнено. Проверь доступ к микрофону и хранилищу.','Could not complete action. Check microphone and storage access.')))})
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&!busy&&!rec&&page==='home'&&key<today()&&!draft().edit&&!dialog.open){
  key=today();question='';render();checkDraft()
 }
})
render();checkDraft()
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{})
