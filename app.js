import {shop,speak,stamp,signals,quietReply} from './shop.js'
const $=s=>document.querySelector(s),main=$('main'),dialog=$('dialog')
const standalone=document.documentElement.hasAttribute("data-static")
const {texts,characters,questions,moods,cashiers}=await fetch(standalone?'./context.json':'/context').then(r=>r.json())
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
// Old receipts may have a failed all-zero assessment. Never write back
// to the archive until the user actually tears off a replacement.
function failedAssessment(r){
 return Boolean(r&&!r.reviewed&&r.items.every(x=>x.joy===0&&x.energy===0)&&
  /без эмоций|без смысла|бессмыслен|no emotions|meaningless/i.test(r.mood+' '+r.comment))
}
function home(react=false){
 const d=draft(),items=d.items,old=db.days[key],id=db.entered?db.id:choice
 const finished=old&&!d.edit
 const tone=signals((finished?old.source:items).join('. ')).tone
 const greeting=finished?t('Чек за этот день в архиве.','Your receipt is in the archive.'):
  tone==='difficult'?quietReply(id,db.en):speak(id,items.length?1:0,db.en)
 main.innerHTML=`<div class="meta"><span>● OPEN &nbsp; / &nbsp; 24H</span><span>${fmt(key)} &nbsp; ${ic('clock')} <span id="clock"></span></span></div>
 ${shop(id,finished?moods[old.color][2]:'#111',finished?old.color:null,react,tone)}
 <section class="panel">${!db.entered?`<div class="center intro"><h1>${T('headline')}</h1><p class="muted">${T('benefit')}</p><strong>${t('Кто сегодня за кассой?','Who’s at the till today?')}</strong>${choose()}</div>`:
 `<div class="center">${b('switch',name(id)+' ⇄','pill',`title="${T('change')}"`)}<h1 class="sp">${esc(question||greeting)}</h1></div>
 ${old&&!d.edit?summary(old):`${standalone&&!items.length?`<p class="center sub">${t('Записи хранятся только в этом браузере.','Entries stay in this browser only.')}</p>`:''}<div class="box"><textarea id="note" rows="3" maxlength="1600" placeholder="${T('input')}" aria-label="${T('input')}">${esc(d.text)}</textarea>
 <div class="bar">${b('help','? '+T('help'),'plain link')}<div class="row">${standalone?'':b('mic',ic('mic'),'plain','aria-label="Mic"')}${b('add','+ '+T('add'),'primary')}</div></div></div>
 <div class="bar"><span class="cap">${t('Корзина','Basket')} [${items.length}]</span>${d.edit?b('cancelEdit',t('Отменить правки','Discard changes'),'plain'):''}</div>
 ${items.map((s,i)=>`<div class="row item"><span>${esc(s)}</span>${b('edit:'+i,'✎','plain','aria-label="Edit"')}${b('del:'+i,'×','plain','aria-label="Delete"')}</div>`).join('')}
 <div class="actions checkout">${b('review',T('review')+' '+ic('arrow'),'large wide '+(items.length||entryText(d.text)?'primary':''))}</div>`}`}</section>`
 tick()
 if($('#note'))$('#note').oninput=e=>{d.text=e.target.value;save();$('[data-a="review"]').classList.toggle('primary',!!(items.length||entryText(d.text)))}
}
function checkDraft(){
 const k=Object.keys(db.draft).sort().reverse().find(k=>k<today()&&!db.draft[k].asked&&(db.draft[k].items.length||entryText(db.draft[k].text)))
 if(!k||!db.entered)return
 db.draft[k].asked=true;save()
 popup(fmt(k),`<p>${t('Осталась незакрытая корзина. Закроем смену?','There’s an unfinished basket. Close this shift?')}</p><div class="actions">${b('draft:'+k,T('finish'),'primary')}${b('close',T('draft'))}</div>`)
}
const sign=x=>x>0?'+'+x:x
const sum=(items,k)=>Math.max(-100,Math.min(100,items.reduce((a,x)=>a+Number(x[k]),0)))
function total(r){if(!r.week){r.joy=sum(r.items,'joy');r.energy=sum(r.items,'energy')}return `<b>JOY ${sign(r.joy)}　 ENERGY ${sign(r.energy)}</b>`}
function summary(r){return b('read:'+r.key,`<span><i class="dot" style="--m:${moods[r.color][2]}"></i> ${fmt(r.key)}<br>${esc(failedAssessment(r)?t('Проверить оценки','Review scores'):r.mood)}</span>${total(r)} →`,'entry')}
function archive(){
 const days=Object.keys(db.days).sort().reverse(),weeks=new Set()
 const rows=days.map(k=>{const w=monday(k),head=weeks.has(w)?'':b('week:'+w,T('weekly')+' · '+fmt(w)+' →','plain link');weeks.add(w);return head+summary(db.days[k])}).join('')
 const drafts=Object.keys(db.draft).filter(k=>db.draft[k].items.length||entryText(db.draft[k].text))
 let cells=Array.from({length:(date(month).getDay()+6)%7},()=>'<span></span>').join('')
 for(let k=month;k.slice(0,7)===month.slice(0,7);k=shift(k,1)){
 const n=Number(k.slice(-2)),r=db.days[k]
 cells+=r?b('read:'+k,n+`<i style="--m:${moods[r.color][2]}">≡</i>`):`<span class="sub">${n}</span>`
 }
 main.innerHTML=`<div class="section"><h1>${t('Архив чеков','Receipt archive')}</h1><div class="row sp">${b('feed',T('feed'),cal?'':'primary')}${b('cal',T('calendar'),cal?'primary':'')}</div>
 ${cal?`<div class="bar sp">${b('prev','←')}${date(month).toLocaleString(t('ru','en'),{month:'long',year:'numeric'})}${b('next','→')}</div><div class="calendar">${t('Пн Вт Ср Чт Пт Сб Вс','Mo Tu We Th Fr Sa Su').split(' ').map(x=>'<b>'+x+'</b>').join('')}${cells}</div>`:rows||t('Здесь появится твой первый чек.','Your first receipt will appear here.')}
 ${drafts.length?`<h3 class="sp">${t('Черновики','Drafts')}</h3>${drafts.map(k=>b('draft:'+k,fmt(k)+' →','entry')).join('')}`:''}</div>`
}
async function fetchKyo(url,options,timeout){
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),timeout)
 try{
 const response=await fetch(url,{...options,signal:controller.signal,cache:'no-store'})
 if(!response.ok)throw Error(String(response.status))
 return await response.json()
 }catch(err){
 if(err.name==='AbortError')throw Error(url==='/status'?'offline':'timeout')
 if(err instanceof TypeError)throw Error('offline')
 throw err
 }finally{clearTimeout(timer)}
}
async function request(path,data){
 if(standalone){
  if(path!=='ai')throw Error('unsupported')
  const {estimate}=await import('./estimate.js')
  return estimate(data)
 }
 if(path==='ai'){
 const status=await fetchKyo('/status',{},4500)
 if(!status.ai)throw Error('model')
 dialog.querySelector('p').textContent=t('Кассир считает…','Adding it up…')
 }
 return fetchKyo('/'+path,{method:'POST',headers:{'X-Kyo':'1','X-Lang':t('ru','en')},body:path==='ai'?JSON.stringify(data):data},path==='ai'?95000:125000)
}
function inform(action){
 if(standalone||db.consent)return false
 popup(t('Как работает ИИ','AI processing'),`<p>${t('KYO передаёт записи дня или выбранной недели локальному серверу на этом Mac. Если включена персонализация, добавляются подходящие примеры правок. Запись с микрофона расшифровывает Whisper на этом же Mac.','KYO sends the day or selected week to the local server on this Mac. Personalization adds relevant corrections. Whisper transcribes audio locally.')}</p><p>${t('Архив хранится в этом браузере. При очистке данных сайта он исчезнет.','The archive stays in this browser. Clearing site data removes it.')}</p>${b('allow:'+action,t('Продолжить','Continue'),'primary')} `);return true
}
let initial
function preview(){
 main.innerHTML=`<div class="section"><div class="bar"><h1>${t('Предварительный расчёт','Preview')}</h1>${b('back','←')}</div>
 ${standalone?`<p class="sub">${t('Баллы предложены по словам в записи. Поправь их и настроение, если нужно.','Scores are based on words in your entry. Adjust them and your mood as needed.')}</p>`:''}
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
function beginReview(result){
 review=result
 const previous=db.days[key],d=draft()
 // Track the original row, even when two events have identical text.
 if(previous&&d.edit)review.items.forEach((item,i)=>{
 const index=d.origins?d.origins[i]:i
 if(index==null||previous.source[index]!==review.source[i])return
 const saved=previous.items[index]
 if(!failedAssessment(previous)){
 item.joy=saved.joy
 item.energy=saved.energy
 }
 item.title=saved.title
 })
 initial=structuredClone(review.items)
 page='review'
}
function makeManual(){
 const items=[...draft().items]
 return {source:items,id:db.id,key,items:items.map(title=>({title,joy:0,energy:0})),mood:moods.neutral[db.en],color:'neutral',comment:''}
}
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const wait=ms=>new Promise(resolve=>setTimeout(resolve,reduced()?0:ms))
function paperSound(kind){
 if(!db.sound||!window.AudioContext)return
 try{
 audio??=new AudioContext();audio.resume()
 const seconds={feed:1.28,rip:.27,crush:.69}[kind]
 const buffer=audio.createBuffer(1,Math.floor(audio.sampleRate*seconds),audio.sampleRate)
 const data=buffer.getChannelData(0)
 for(let i=0;i<data.length;i++){
 const time=i/audio.sampleRate,phase=time/seconds
 const noise=Math.random()*2-1
 const pulse=kind==='feed'?Math.exp(-5*(phase*22%1)):kind==='rip'?1-phase:Math.sin(time*38)**4
 data[i]=pulse*(noise*.14+(kind==='feed'?.06*Math.sin(time*1190):0))
 }
 const source=audio.createBufferSource(),filter=audio.createBiquadFilter()
 source.buffer=buffer;filter.type='bandpass';filter.frequency.value=kind==='feed'?960:2900
 source.connect(filter);filter.connect(audio.destination);source.start()
 }catch{/* Sound is optional. */}
}
function receipt(r,printing=false){
 view=r
 if(failedAssessment(r))view=r={...r,mood:t('Нужна проверка','Check scores'),comment:'',color:'neutral'}
 main.innerHTML=`<div class="section">
 ${printing?`<div class="tearHint">${t('Потяни чек в сторону или нажми кнопку','Swipe sideways or use the button')}</div><div class="printer" style="--ink:${moods[r.color][2]}"><div class="bar"><b>KYO　今日</b><span>●　▥ ▥ ▥</span></div><div class="slot"></div></div>`:''}
 ${failedAssessment(db.days[r.key])&&!r.week&&!printing&&!busy?`<p class="center">${t('Кассир пропустил эмоции. Нажми «Перепробить день», чтобы получить новые оценки.','Some emotions were missed. Choose Revise receipt for new estimates.')}</p>`:''}
 <div class="slip ${printing?'printing':''}"><div class="center"><h1>KYO</h1>今 日<br>${r.week?T('weekly')+'<br>':''}${fmt(r.key)}${r.week?' — '+fmt(shift(r.key,6)):''}<br>${t('Кассир','Cashier')} · ${name(r.id)}</div>
 <div class="fine"></div><div class="scoreRow cap"><span>${r.week?t('Дни','Days'):t('События','Events')} [${r.items.length}]</span><strong>JOY</strong><strong>ENERGY</strong></div>
 ${r.items.map(x=>`<div class="scoreRow item"><span>${esc(x.title)}</span><strong>${sign(x.joy)}</strong><strong>${sign(x.energy)}</strong></div>`).join('')}
 <div class="sp center">${r.week?t('Среднее','Average')+'<br>':''}${total(r)}</div>
 <div class="center bold"><mark style="background:${moods[r.color][2]}"> MOOD / ${esc(r.mood)} </mark></div>
 <div class="fine"></div><p>${esc([r.stats,r.comment].filter(Boolean).join('\n\n'))}</p>
 <div class="center"><pre class="stamp" style="--ink:${moods[r.color][2]}">${esc(stamp(r.items,r.key).join('\n'))}</pre><small>${T('signature')}</small><div class="barcode"></div>KYO / 今日</div></div>
 <div class="actions receiptActions">${printing?b('tear',t('Оторвать чек','Tear off'),'primary large'):b('archive',T('feed'))+(!r.week?b('revise',T('edit')):'')+b('share',T('share'),'primary')}</div>
 ${r.week?'':printing?'':b('week:'+monday(r.key),T('weekly')+' →','wide plain link')}</div>`
 if(printing){
 paperSound('feed')
 const el=$('.slip');let start
 el.onpointermove=e=>{
 if(start==null||reduced())return
 const dx=Math.max(-90,Math.min(90,e.clientX-start))
 el.style.transform='translateX('+dx/3+'px) rotate('+dx/18+'deg)'
 }
 el.onpointercancel=()=>{start=null;el.style.transform=''}
 el.onpointerdown=e=>{start=e.clientX;el.setPointerCapture(e.pointerId)}
 el.onpointerup=e=>{if(start!=null&&Math.abs(e.clientX-start)>45)act('tear');el.onpointercancel()}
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
 view={week:true,key:arg,id:db.id,color:rows.at(-1).color,mood:a.mood,joy:avg('joy'),energy:avg('energy'),items:rows.map(r=>({title:date(r.key).toLocaleDateString(t('ru','en-GB'),{day:'numeric',month:'short'})+' · '+r.mood,joy:r.joy,energy:r.energy})),
 comment:a.comment,stats:[...Object.keys(labels).filter(k=>a[k]).map(k=>labels[k]+' — '+a[k]),t('Пробито событий','Events rung up')+' × '+stat,top&&top[1]>1?'«'+top[0]+'» × '+top[1]:''].filter(Boolean).join('\n\n')}
 page='receipt'
 }else{
 review={...makeManual(),...a}
 for(const x of review.items)for(const k of ['joy','energy'])x[k]=Math.max(-50,Math.min(50,x[k]))
 beginReview(review)
 }
}
function settings(){
 popup(t('Настройки','Settings'),`<label><input id="personal" type="checkbox" ${db.person?'checked':''}> ${T('personalization')}</label><p class="sub">${t('Учитывать прошлые поправки и темы для вопросов.','Use previous corrections and topics for prompts.')}</p>
 <label><input id="sound" type="checkbox" ${db.sound?'checked':''}> ${t('Звуки кассы','Register sounds')}</label>
 <div class="fine"></div><p id="status">…</p><p class="sub">${t('Данные хранятся в этом браузере. Очистка данных удалит дневник.','Stored in this browser. Clearing site data deletes the diary.')}</p>${b('switch',T('change'))} `)
 $('#personal').onchange=e=>{db.person=e.target.checked;save()}
 $('#sound').onchange=e=>{db.sound=e.target.checked;save()}
 if(standalone){
  $('#status').textContent=t('Текст обрабатывается в браузере. В этой версии нет ИИ и голосового ввода.','Text stays in your browser. This version has no AI or voice input.')
  return
 }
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
async function task(fn,label,manual=false,retry=''){
 busy=true;dialog.innerHTML='<p>'+label+'</p>';dialog.showModal()
 try{await fn();dialog.close();render();scrollTo(0,0)}
 catch(err){
 const message={
 offline:t('Нет связи с KYO. Проверь, что Mac включён и подключён к той же сети, что и телефон.','Cannot reach KYO. Check that the Mac is awake and connected to the same network as the phone.'),
 model:t('Mac на связи, но модель ещё не готова.','Connected to the Mac. The model is not ready yet.'),
 timeout:t('Ответ занимает слишком много времени.','The response took too long.'),
 403:t('Вход истёк. Обнови страницу и введи код заново.','Session expired. Reload and enter the code again.'),
 429:t('Касса занята. Попробуй через несколько секунд.','The register is busy. Try again in a few seconds.'),
 413:t('Запись слишком длинная. Попробуй сократить её.','The entry is too long. Try shortening it.')
 }[err.message]||t('Не удалось обработать запись.','Could not process entry.')
 dialog.close()
 popup(t('Касса на паузе','Register on pause'),`<p>${message}</p>${manual?'<p>'+t('События остались в корзине.','Your basket is saved.')+'</p>':''}<div class="actions">${retry?b('retry:'+retry,t('Повторить','Retry'),'primary'):''}${manual?b('manual',t('Выставить баллы вручную','Score manually')):''}</div>`)
 }
 finally{busy=false}
}
dialog.oncancel=e=>{if(busy)e.preventDefault()}

function share(){
 popup(T('share'),`<section id="exportEditor"><select id="bg"><option value="">${t('Прозрачный фон','Transparent')}</option><option value="paper">KYO / 今日</option><option value="color">${t('Свой цвет','Custom')}</option></select>
 <input id="custom" type="color" value="${moods[view.color][2]}"><select id="sticker"><option value="">${t('Без стикера','No sticker')}</option><option>✧ ☆ ✧</option><option>(=^･ω･^=)</option><option>♡ ♡ ♡</option></select>
 <label>${t('Положение','Position')} <input id="pos" type="range"></label>
 <fieldset class="privacy"><legend>${t('Что показать на картинке','Include in image')}</legend>
 ${view.items.map(x=>`<label><input class="visible" type="checkbox" checked> ${esc(x.title)}</label>`).join('')}
 <label><input id="includeComment" type="checkbox" checked> ${t('Комментарий кассира','Cashier comment')}</label>
 ${view.week?`<label><input id="includeStats" type="checkbox" checked> ${t('Итоги и статистика','Highlights and stats')}</label>`:''}
 <label><input id="includeMood" type="checkbox" checked> MOOD</label>
 </fieldset>
 <p id="privacyHint" role="status" class="sub" hidden>${t('Проверь текст в превью. В нём могут упоминаться скрытые события.','Check the preview. The text may mention hidden events.')}</p>
 <canvas></canvas><div class="actions">
 ${b('photos',t('Сохранить в Фото','Save to Photos'),'primary')}
 ${b('download',t('Скачать PNG','Download PNG'))}</div></section>
 <section id="photoView" hidden>
 <p>${t('Нажми и удерживай чек, затем выбери «Сохранить в Фото» или «Сохранить изображение».','Touch and hold the receipt, then choose Save to Photos or Save Image.')}</p>
 <img id="photo" alt="${t('Чек KYO','KYO receipt')}">
 ${b('editor',t('← К оформлению','← Back to editor'),'wide')}</section>`)
 const canvas=$('canvas'),c=canvas.getContext('2d')
 dialog.oninput=()=>{
 if(!$('canvas'))return
 const show=Array.from(dialog.querySelectorAll('.visible'),x=>x.checked)
 const lines=[],wrap=(s,width=28)=>{for(const p of s.split('\n'))lines.push(...(p.match(new RegExp('.{1,'+width+'}','gu'))||['']))}
 view.items.forEach((x,i)=>{if(show[i]){wrap(x.title);lines.push('    JOY '+sign(x.joy)+'    ENERGY '+sign(x.energy))}})
 lines.push('—'.repeat(28),'JOY '+sign(view.joy)+'    ENERGY '+sign(view.energy))
 const comment=$('#includeComment').checked,stats=$('#includeStats')?.checked
 $('#privacyHint').hidden=!(show.includes(false)&&((comment&&view.comment)||stats))
 if($('#includeMood').checked)wrap('MOOD / '+view.mood)
 if(stats)wrap(view.stats)
 if(comment)wrap(view.comment)
 canvas.width=960;canvas.height=702+lines.length*40
 const h=canvas.height
 if($('#bg').value){c.fillStyle=$('#bg').value==='paper'?'#deded9':$('#custom').value;c.fillRect(0,0,960,h);c.fillStyle='#0002';c.font='24px monospace';for(let i=0;i<h;i+=70)c.fillText('KYO 今日   '.repeat(9),-20,i)}
 c.translate(25+$('#pos').value*1.5,50);c.fillStyle='white';c.shadowBlur=22;c.shadowColor='#0003';c.fillRect(0,0,760,h-100);c.shadowBlur=0
 c.fillStyle='#111';c.font='bold 54px monospace';c.textAlign='center';c.fillText('KYO 今日',380,80);c.font='30px monospace'
 c.fillText((view.week?T('weekly')+' · ':'')+fmt(view.key),380,140)
 c.textAlign='left';lines.forEach((s,i)=>c.fillText(s,48,214+i*40,660))
 c.textAlign='center'
 const visibleItems=view.items.filter((_,i)=>show[i])
 stamp(visibleItems,view.key).forEach((line,i)=>c.fillText(line,380,h-428+i*33))
 c.fillText($('#sticker').value,380,h-252);c.font='25px monospace';c.fillText(T('signature'),380,h-195,680);c.fillText('K Y O   /   今日',380,h-145)
 }
 dialog.oninput()
}
function photoView(open){
 const image=$('#photo')
 if(open)image.src=$('canvas').toDataURL('image/png')
 else image.removeAttribute('src')
 $('#exportEditor').hidden=open
 $('#photoView').hidden=!open
 dialog.scrollTop=0
}
async function savePhoto(){
 const canvas=$('canvas')
 if(navigator.share&&navigator.canShare){
 try{
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
 if(!dialog.open||$('canvas')!==canvas)return
 if(blob){
 const file=new File([blob],'KYO-'+view.key+'.png',{type:'image/png'})
 if(navigator.canShare({files:[file]})){
 await navigator.share({files:[file]})
 return
 }
 }
 }catch(err){if(err.name==='AbortError')return}
 }
 if(dialog.open&&$('canvas')===canvas)photoView(true)
}
// Ignore invisible-only input without breaking joined emoji in real entries.
function entryText(raw){
 return raw.replace(/[\s\p{Default_Ignorable_Code_Point}\p{Cc}]/gu,'') ? raw.trim() : ''
}
function needsContext(text){
 const plain=text.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
 return !plain || /^(.)\1{2,}$/u.test(plain) ||
 /^(?:asdf|qwer|zxcv|йцук|фыва|ячсм)[a-zа-я]{0,8}$/i.test(text.trim()) ||
 /^[бвгджзйклмнпрстфхцчшщъьbcdfghjklmnpqrstvwxyz]{6,}$/iu.test(plain)
}
function clarify(text,action){
 const line={
 neko:t('Красноречиво. Записываем так или расскажешь, что случилось?', 'That says a lot. Keep it or tell me more?'),
 oni:t('Одну строку я уже приготовил. Оставить так или добавим детали?', 'One line ready. Keep it or add details?'),
 momo:t('Я рядом. Хочешь рассказать чуть больше или оставим как есть?', 'I’m here. Want to say more or keep it as it is?'),
 miru:t('Бывает, целый день помещается в пару знаков. Оставим так?', 'Some days fit in a few characters. Keep it this way?'),
 kuma:t('Спешить некуда. Добавим пару слов или так хорошо?', 'Take your time. Add a few words or keep it like this?')
 }
 if(signals(text).difficult)line[db.id]=line.momo
 const editing=action.startsWith('apply:')
 const panel=`<section class="clarify"><strong>${name(db.id)}</strong><p>${line[db.id]}</p>
 <div class="actions">${b('keep:'+action,t('Оставить как есть','Keep as is'),'primary')}${b('detail',t('Уточнить','Add details'))}</div></section>`
 if(editing){
 $('#change').readOnly=true
 dialog.querySelector('[data-a^="apply:"]').hidden=true
 dialog.insertAdjacentHTML('beforeend',panel)
 }else popup(name(db.id),`<p class="quote" dir="auto">${esc(text)}</p>`+panel)
 dialog.querySelector('[data-a="detail"]').focus()
}
async function act(action,confirmed=false){

 if(busy)return
 if(rec&&action!=='mic')return toast(t('Сначала останови запись','Stop recording first'))
 let [a,v]=action.split(':')
 if(a==='retry'){dialog.close();return act(action.slice(6))}
 if(a==='keep'){
 if(!$('#change'))dialog.close()
 return act(action.slice(5),true)
 }
 if(a==='detail'){
 const field=$('#change')||$('#note')
 if($('#change')){
 dialog.querySelector('.clarify').remove()
 field.readOnly=false
 dialog.querySelector('[data-a^="apply:"]').hidden=false
 }else dialog.close()
 field.focus()
 field.setSelectionRange(field.value.length,field.value.length)
 return
 }
 if(a==='allow'){db.consent=true;save();dialog.close();return act(action.slice(6))}
 if(a==='close')return dialog.close()
 if(a==='settings'&&page!=='printing')return settings()
 if(a==='switch'){choice=db.id;return popup(T('change'),'<div class="center">'+choose()+'</div>')}
 if(a==='choose'){choice=v;if(dialog.open)return popup(T('change'),'<div class="center">'+choose()+'</div>');return home()}
 if(a==='enter'){
 if(db.id!==choice)db.q=-1;question='';db.id=choice;db.entered=true;save();dialog.close();tone(860,2);page='home';render();main.querySelectorAll('.shop').forEach(el=>el.classList.add('enter'));checkDraft();return
 }
 if(a==='mic'&&!standalone){if(inform(action))return;return await mic()}
 if(a==='share')return share()
 if(a==='photos')return savePhoto()
 if(a==='editor')return photoView(false)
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
 if(a==='revise'){key=view.key;page='home';if(!db.draft[key]?.edit)db.draft[key]={edit:true,items:[...view.source],origins:view.source.map((_,i)=>i),text:''};save()}
 if(a==='cancelEdit'){delete db.draft[key];save();key=today()}
 if(a==='back')page='home'
 if(a==='help'){
 const topic=db.person&&db.prefs.at(-1)?.event
 const firstQuestion={
 neko:t('Какую мелочь ты сегодня с удовольствием повторила бы завтра?', 'What little thing would you happily repeat tomorrow?'),
 oni:t('Что сегодня принесло больше радости, чем было в плане?', 'What brought more joy than you budgeted for?'),
 momo:t('От чего ты сегодня хоть чуть-чуть улыбнулась?', 'What gave you even a tiny smile today?'),
 miru:t('Если бы радость продавалась поштучно, что бы ты положила в корзину сегодня?', 'If joy sold by the piece, what would go in your basket today?'),
 kuma:t('В какой момент тебе сегодня хотелось остановить время?', 'Which moment today made you want to pause time?')
 }
 const pool=Object.values(questions).slice(0,topic?6:5);db.q=((db.q??-1)+1)%pool.length
 if(signals(draft().items.join('. ')).difficult){
 const gentle=[t('Что хочется запомнить об этом моменте?', 'What would you like to remember about that moment?'),t('Как ты сейчас себя чувствуешь?', 'How are you feeling now?'),t('Что ещё важно записать?', 'What else would you like to write down?')]
 question=gentle[db.q%gentle.length]
 }else question=db.q===0?firstQuestion[db.id]:speak(db.id,2,db.en)+' '+pool[db.q][db.en].replace('{topic}',()=>topic)
 save();home(true);return $('#note').focus()
 }
 if(a==='del'){question='';draft().items.splice(+v,1);draft().origins?.splice(+v,1);save()}
 if(a==='edit')return popup(t('Изменить событие','Edit event'),`<textarea id="change" maxlength="1600">${esc(draft().items[v])}</textarea>${b('apply:'+v,t('Сохранить','Save'),'primary')}`)
 if(a==='apply'){
 const field=$('#change'),val=entryText(field.value)
 if(!val){
 field.setCustomValidity(t('Введи событие или закрой окно, чтобы сохранить прежнюю запись.','Enter an event or close to keep the original.'))
 field.reportValidity();field.oninput=()=>field.setCustomValidity('')
 return
 }
 if(!confirmed&&val!==draft().items[v]&&needsContext(val))return clarify(val,action)
 draft().items[v]=val;question='';save();dialog.close()
 }
 if(a==='add'||a==='review'){
 const d=draft()
 const value=entryText(d.text)
 if(value){if(d.items.length>=18)return toast(t('В одном чеке до 18 событий','Up to 18 events per receipt'))
 if(!confirmed&&needsContext(value))return clarify(value,action)
 d.items.push(value);d.origins?.push(null);d.text='';question='';save();tone();home(true)}
 else if(a==='add'||!d.items.length){$('#note').focus();return toast(t('Добавь хотя бы одно событие или эмодзи.','Add an event or emoji first.'))}
 if(a==='add')return
 }
 if(a==='review'||a==='week'){
 if(inform(action))return
 return task(()=>calculate(v),standalone?t('Кассир считает…','Adding it up…'):t('Проверяем связь с Mac…','Connecting to your Mac…'),!v,action)
 }
 if(a==='manual'){dialog.close();beginReview(makeManual())}
 if(a==='print'){
 if(review.items.some(x=>!entryText(x.title)||[x.joy,x.energy].some(n=>!Number.isInteger(n)||Math.abs(n)>50))||!entryText(review.mood))return toast(t('Проверь текст и баллы от −50 до +50','Check text and scores from −50 to +50'))
 review.reviewed=true;total(review);page='printing';receipt(review,true);scrollTo(0,0);return
 }
 if(a==='tear'&&page==='printing'){
 const old=db.days[key]
 if(db.person)review.items.forEach((x,i)=>{if(x.joy!==initial[i].joy||x.energy!==initial[i].energy)db.prefs.push({event:review.source[i],joy:x.joy,energy:x.energy})})
 db.prefs=db.prefs.slice(-30)
 db.days[key]=review;delete db.draft[key];save()
 busy=true
 try{
 paperSound('rip')
 $('.slip').classList.add('tear')
 await wait(380)
 if(old){
 receipt(old)
 $('.slip').parentElement.querySelectorAll('button').forEach(button=>button.remove())
 scrollTo(0,0)
 const slip=$('.slip')
 slip.insertAdjacentHTML('beforebegin',`<div class="discard"><div>${t('Старый чек','Previous receipt')} · ${fmt(old.key)}</div><pre class="ball">(#%*)</pre><pre class="bin">╔═══════╗
 ╲┊┊┊┊┊╱
  ╰───╯ </pre></div>`)
 slip.classList.add('crumple')
 paperSound('crush')
 await wait(1130)
 }
 }finally{busy=false}
 view=review;page='receipt';toast(t('Чек сохранён','Receipt saved'))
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
if('serviceWorker' in navigator)navigator.serviceWorker.register(standalone?'./sw.js?static':'./sw.js').catch(()=>{})
