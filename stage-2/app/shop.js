const faces={
 neko:['   /|      |\\   ','  /  ‾‾‾‾‾‾  \\  ',' =|  •  ω  • |= ','  \\   ___   /  ','  / \\_/V\\_/ \\  ',' (___)   (___) '],
 momo:['   ( )   ( )   ','   | |___| |   ','  (  • ᴗ •  )  ','   \\  ♡   /   ','  /  ‾‾‾‾‾  \\  ',' (___)   (___) '],
 oni:['      ___      ','    /     \\    ','   / •   • \\   ','  /    ﹏    \\  ',' /   █████   \\ ','(____█████____)'],
 miru:['   _________   ','  /_______/|   ','  | M I L K|   ','  | •  _  •|   ','  |        |   ','  |________|   '],
 kuma:['  __       __  ',' (  ‾‾‾‾‾‾‾  ) ','  |  •   •  |  ','  (   (ᴥ)   )  ','  /‾‾‾‾‾‾‾‾‾\\  ',' (___)   (___) ']
}
export function shop(id,accent,mood,react=false){
 const sky=({joy:'☀',excitement:'✦',calm:'~',tenderness:'♡',dreamy:'✧',sadness:'╱',anger:'ϟ',tired:'☾',neutral:'·'})[mood]
 const pupil=react?'^':(['tired','sadness'].includes(mood)?'–':['joy','tenderness'].includes(mood)?'^':'•')

 const out=[]
 function line(x,y,s,weight=500,cls='',len=[...s].length){
 out.push('<text class="'+cls+'" x="'+(x*9)+'" y="'+(y*15+13)+'" textLength="'+(len*9)+'" lengthAdjust="spacingAndGlyphs" font-weight="'+weight+'">'+s.replaceAll('&','&amp;').replaceAll(' ','&#160;').replaceAll('<','&lt;')+'</text>')
 }
 function block(x,y,rows,w){rows.forEach((s,i)=>line(x,y+i,s,w))}

 for(let i=0;i<4;i++){
 let n=28+i
 line(17-i,1+i,'/'+'='.repeat(n)+' '.repeat(22)+'='.repeat(n)+'\\',700)
 }
 line(18,0,'_'.repeat(78))
 line(46,1,'╔════════════════════╗',700)
 line(46,2,'║                    ║',700)
 line(46,3,'║                    ║',700)
 line(46,4,'╚════════════════════╝',700)
 out.push('<text x="513" y="58" font-size="35" font-weight="900" text-anchor="middle" letter-spacing="8">KYO</text>')
 line(13,5,'/'+ '___'.repeat(29)+'\\',700)
 line(13,6,'|'+ '///   '.repeat(14)+'///|',700)
 line(13,7,'╰'+ '─────┴'.repeat(14)+'───╯',700)
 for(const x of [16,96])for(let y=8;y<22;y++)line(x,y,'||',700)
 for(const x of [20,75]){
  block(x,8,['┌────────────────┐','│  ┌┐  ┌┐  ┌┐    │','│  ██  ██  ██  ▒ │','├────────────────┤','│ Δ   Δ   Δ   Δ  │','│/■\\ /■\\ /■\\ /■\\ │','└────────────────┘'])
 }
 block(39,8,['|    |','| 日 |','| 替 |','| り |','|____|'])
 block(68,8,['|    |','| 営 |','| 業 |','| 中 |','|____|'])
 for(const x of [10,99]){
 block(x,7,['  |  ',' _|_ ','/===\\','|   |','|   |','\\===/','  ▥  ','  :  '],700)
 line(x+1.6,10.8,x===10?'今':'日',700,'ink',2)
 }
 line(46,11,'✧',700,'spark');line(65,9,'+',700,'spark');line(67,13,'*',700,'spark')
 if(sky)for(let i=0;i<6;i++)line(5+i*19,1+i%3,sky,700,'sky ink')
 out.push('<g class="'+(react?'nod':'')+'">')
 faces[id].forEach((s,i)=>line(49.5,9+i,s.replaceAll('•',pupil),700,s.includes('•')?'eyes':i===0?'ears':'',15))
 out.push('</g>')
 block(40,13,[' ( (','┌───┐o','└───┘'])
 block(60,14,['╔═══════════╗','║  0.00  ¥  ║','╠═══════════╣','║ ▤  ▪▪▪ ▪▪ ║','╚═══════════╝'],700)
 for(let y=16;y<19;y++){line(15,y,'||');line(97,y,'||')}
 line(18,16,'─'.repeat(41));line(74,16,'─'.repeat(23))
 line(18,18,'═'.repeat(41));line(74,18,'═'.repeat(23))
 block(22,17,['[ OPEN ]'],700)
 line(15,19,'╔'+'═'.repeat(82)+'╗',700)
 line(15,20,'║'+ ' '.repeat(82)+'║')
 line(15,21,'╚'+ '═'.repeat(82)+'╝',700)
 line(44,20,'コ   ン   ビ   ニ     ·    24H',700,'',26)
 block(1,15,['  \\ | /',' (\\ | /)','  \\|// ',' ╭────╮','  \\  /','   ‾‾  '])
 block(101,16,['  /| /|',' / |/ |','/     |','| ▤ ▤ |','|_____|'])
 for(const [x,y] of [[4,3],[108,6],[9,1],[103,2],[6,11],[106,13]])line(x,y,'✦',500,'spark')
 line(1,21,'__ _ ________');line(99,21,'____ __ ______')
 return closeUp(id,accent,sky,pupil,react)+'<svg class="shop panorama" style="--ink:'+accent+'" aria-label="KYO" viewBox="0 0 1026 335" xml:space="preserve">'+out.join('')+'</svg>'
}

function closeUp(id,accent,sky,pupil,react){
 const out=[]
 const glyph=(x,y,s,size=16,cls='',weight=500)=>out.push(`<text x="${x}" y="${y}" class="${cls}" style="font-size:${size}px;font-weight:${weight}" text-anchor="middle">${s.replaceAll(' ','&#160;')}</text>`)
 const rows=(x,y,lines,size,dy)=>lines.forEach((s,i)=>glyph(x,y+i*dy,s,size))
 const panel=(x,y,w,h)=>out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="white"/>`)
 out.push('<g opacity=".66">')
 rows(3,33,['─────┬────────╥','     │    //  ║','     │   //   ║','  _  │     +  ║',' / \\ │ ▂▂▂    ║','┌──┐ │ ▥▥▥ /\\ ║','│田│ │ ▥▥▥|田|║','═════╧════════╩'],13,14)
 rows(398,28,['┌────────────────','│  ▄▄   ▄▄   ▄▄  ','│ /  \\ /  \\ /  \\ ','│ |▤ | |▤ | |▤ | ','├────────────────','│  /\\    /\\    /\\','│ /■ \\  /■ \\  /■ ','└────────────────'],13,14)
 rows(284,43,['│    │','│ 営 │','│ 業 │','│ 中 │','└────┘'],13,15)
 out.push('</g>')
 glyph(208,8,'///   '.repeat(11),12)
 glyph(208,17,'──────┴'.repeat(9),13)
 if(sky){
 panel(0,35,52,43)
 glyph(26,57,sky,22,'ink sky')
 glyph(22,76,sky==='╱'?'╱ ╱ ╱':'·  ·  ·',13,'ink sky')
 }
 glyph(67,49,'✧',19,'spark')
 glyph(241,40,'+',19,'spark')
 glyph(254,81,'✦',13,'spark')
 glyph(69,151,'+',14,'spark')
 // The counter sits behind the paws and the register.
 glyph(208,195,'─'.repeat(51),15)
 glyph(208,249,'═'.repeat(51),15)
 rows(36,171,[' ( ( ','┌───┐ ','│ 茶 │○','╰───╯ '],16,15)
 const drawings={
 neko:['   /|      |\\   ','  / |______| \\  ',' /            \\ ',' |            | ',' =            = ','  \\__________/  '],
 kuma:['  __        __  ',' (  \\______/  ) ','  /          \\  ',' |            | ',' (            ) ','  \\__________/  '],
 momo:['   /\\      /\\   ','  (  )    (  )  ','  |  |____|  |  ',' /            \\ ','(              )',' \\____________/ '],
 oni:['      ____      ','     /    \\     ','    /      \\    ','   /        \\   ','  /          \\  ',' /____________\\ '],
 miru:['  ___________   ',' /__________/|  ',' | M I L K  ||  ',' |          ||  ',' |          ||  ',' |__________|/  ']
 }
 const x=161
 out.push('<g class="'+(react?'nod':'')+'">')
 drawings[id].forEach((s,i)=>glyph(x,48+i*18,s,20,i===0?'ears':''))
 const mouth={neko:'ω',kuma:'(ᴥ)',momo:'ᴗ',miru:'_',oni:'﹏'}[id]
 for(const pos of [-31,31])glyph(x+pos,108,pupil==='•'?'●':pupil,16,'eyes',700)
 glyph(x,114,mouth,21)
 if(id==='neko'){glyph(x-81,115,'ミ',18);glyph(x+81,115,'彡',18)}
 if(id==='momo'||id==='kuma'){glyph(x-49,114,'//',11,'ink');glyph(x+49,114,'//',11,'ink')}
 if(id==='oni')glyph(x,135,'███',13)
 out.push('</g>')
 rows(x,152,[' /  \\    /  \\ ','/    \\__/    \\','|  ║ KYO  ║  |'],18,16)
 glyph(x,205,'(つ___)   (___と)',16)
 glyph(x,231,'·  ·  ·',13)
 panel(230,130,162,108)
 rows(311,143,['╔═══════════════╗','║               ║','╠═══════════════╣','║ ▤▤  ▪ ▪ ▪  ▨  ║','║ ▤▤  ▪ ▪ ▪  ▨  ║','╠═══════════════╣','║ ────  ○  ──── ║','╚═══════════════╝'],15,13)
 glyph(310,157,'¥   0.00',16,'ink',700)
 glyph(205,271,'┊   ┊     ┊     ┊      ┊   ┊',14)
 return `<svg class="shop closeup" aria-label="KYO" viewBox="0 0 416 254" style="--ink:${accent}" xml:space="preserve">${out.join('')}</svg>`
}

// Greeting, acknowledgement, prompt, farewell. Each line has RU and EN versions.
const voices={
 neko:[
 ['Мяу. Как прошёл день?','Meow. How was today?'],
 ['Беру на хранение. Что ещё?','I’ll guard that. Anything else?'],
 ['Вопрос из-под прилавка.','A question from under the counter.'],
 ['Чек твой. Коробка моя.','You get the receipt. I get the box.']],
 oni:[
 ['С чего начнём учёт дня?','What goes into the ledger first?'],
 ['Записал. Сверим ещё что-нибудь?','Logged. Anything else to tally?'],
 ['Проверим одну маленькую деталь.','Let’s check one little detail.'],
 ['Всё сходится. Чек отдам в надёжные руки.','All accounted for. Keep this one safe.']],
 momo:[
 ['Привет! О чём хочется рассказать?','Hi! What’s on your mind?'],
 ['Я слушаю. Продолжим?','I’m listening. Want to go on?'],
 ['Давай вспомним вместе.','Let’s remember together.'],
 ['Спасибо, что поделилась со мной.','Thanks for sharing your day with me.']],
 miru:[
 ['Если разлить день по строчкам, что получится?','What if we poured today onto paper?'],
 ['Есть ещё капля воспоминаний?','Another drop of memory?'],
 ['Мысль с обратной стороны упаковки.','A thought from the back of the carton.'],
 ['У воспоминаний нет срока годности.','Memories have no expiry date.']],
 kuma:[
 ['Чай уже готов. Как прошёл день?','Tea’s ready. How was your day?'],
 ['Не спеши. Я пока подолью чаю.','Take your time. I’ll refill the tea.'],
 ['Вопрос на один глоток чая.','A question for a sip of tea.'],
 ['Чек в карман. Теперь можно выдохнуть.','Receipt in your pocket. Time to exhale.']]
}
export const speak=(id,index,en)=>voices[id][index][Number(en)]
const scenes=[
 [/кофе|капучино|латте|чай|чая|матч[аиу]|coffee|latte|\btea\b/i,['  ) )  ',' ( (   ','|~~~|)',' ╰─╯  ']],
 [/дожд|ливень|rain/i,['  .--.  ',' (____) ',' / / /  ','· · · · ']],
 [/цвет|букет|flower|bloom/i,['  ✿ ✿  ',' ✿ ✿ ✿ ','  ╲│╱  ','  >♡<  ']],
 [/кот[иаёу]|кошка|кошк[еиу]|\bcat\b|kitten/i,[' /╲_/╲ ','( •ω• )','/ つつ ','し──Ｊ ']],
 [/прогул|гуля|парк|walk|park/i,['  /╲    ',' /  ╲ /╲','/____╲__╲','  ||  | ']],
 [/музык|песн|концерт|music|song|gig/i,['  ╭───╮','  │   │','  │   ♫','  ♪    ']],
 [/книг|чита|book|read/i,[' ___ ___ ','|≡  V  ≡|','|≡  │  ≡|',' ‾‾‾V‾‾‾ ']]
]
export function stamp(items,date){
 const phrases=items.map(x=>x.title).join(' ')
 const options=scenes.filter(([pattern])=>pattern.test(phrases))
 const seed=Array.from(date+phrases).reduce((n,c)=>(n*31+c.codePointAt(0))>>>0,0)
 const rows=options.length?options[seed%options.length][1]:['   ✦   ',' ✧   + ','  + ✧  ','   ✦   ']
 const marks=['·','✧','*','+','°']
 return rows.map((s,i)=>[marks[(seed>>>i*3)%5],s,marks[(seed>>>i*4)%5]].join('  '))
}
