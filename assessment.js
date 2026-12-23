import {signals} from './shop.js'

const dismissive=/(?:без\s+(?:всякого\s+)?смысл|бессмыслен|никак(?:их|ой)\s+(?:эмоци|смысл)|без\s+эмоци|не\s+име[ею]т\s+смысл|ничего\s+не\s+знач|no (?:meaning|emotions?)|meaningless|pointless|emotionless)/iu

// Scores are suggestions, never a diagnosis. Correct sign conflicts only for
// clear signals. Preserve mixed feelings and the user's own past corrections.
export function checkAssessment(data,result){
 const en=Boolean(data.en)
 const choose=(ru,eng)=>en?eng:ru
 const entries=data.week?data.items.flatMap(day=>day.events.map(x=>x.title)):data.items
 const cues=entries.map(signals)
 const difficult=cues.some(c=>c.difficult)
 const upbeat=cues.some(c=>c.joy)
 const rejected=dismissive.test(result.comment)||dismissive.test(result.mood)
 if(!data.week){
  result.items.forEach((row,i)=>{
   const cue=cues[i]
   const correction=data.prefs?.findLast(p=>p.event===entries[i])
   if(correction&&[correction.joy,correction.energy].every(Number.isFinite)){
    row.joy=correction.joy
    row.energy=correction.energy
    return
   }
   if(cue.negative&&!cue.joy&&row.joy>=0)row.joy=-15
   if(cue.joy&&!cue.negative&&row.joy<=0)row.joy=15
   if(cue.tired&&row.energy>=0)row.energy=-15
   else if(cue.negative&&!cue.joy&&!cue.relief&&row.energy>=0)row.energy=-10
  })
 }
 if(difficult){
  const distress=cues.some(c=>c.negative)
  const conflict=cues.some(c=>c.conflictOnly)
  const sadness=cues.some(c=>c.negative&&!c.conflictOnly)
  const tired=cues.some(c=>c.tired)
  if(!distress){
   result.mood=upbeat?choose('Радость и усталость','Happy and tired'):choose('Усталость','Tired')
   result.color='tired'
  }else if(upbeat){
   result.mood=choose('Смешанные чувства','Mixed feelings')
   result.color='dreamy'
  }else{
   result.mood=conflict&&sadness?choose('Грусть и напряжение','Sad and tense'):
    conflict?choose('Напряжение','Tension'):tired?choose('Грусть и усталость','Sad and tired'):choose('Грусть','Sadness')
   result.color=sadness?'sadness':'anger'
  }
  // No jokes, judgments or unsolicited advice on a difficult day.
  result.comment=data.week?choose('На этой неделе были непростые моменты.','There were some hard moments this week.'):
   upbeat?choose('Сегодня было место разным чувствам.','There was room for different feelings today.'):
   distress?choose('Похоже, сегодня пришлось нелегко. Я рядом.','It sounds like today was hard. I’m here.'):
   choose('Похоже, этот день отнял много сил.','It sounds like today took a lot of energy.')
 }else if(rejected||!result.mood?.trim()){
  result.mood=upbeat?choose('Радость','Joy'):choose('Без оценки','Unrated')
  result.color=upbeat?'joy':'neutral'
  result.comment=''
 }else if(upbeat&&['sadness','anger','neutral'].includes(result.color)){
  result.mood=choose('Радость','Joy')
  result.color='joy'
  result.comment=''
 }
 return result
}
