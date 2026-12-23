import {checkAssessment} from './assessment.js'
import {signals} from './shop.js'

// No inference service on Pages. Leave ambiguous entries editable and unscored.
export function estimate(data){
 const t=(ru,en)=>data.en?en:ru
 if(data.week){
  const moods=new Set(data.items.map(day=>day.mood))
  return {mood:moods.size===1?data.items[0].mood:t('Разные настроения','Mixed moods'),comment:''}
 }
 const items=data.items.map(text=>{
  const cue=signals(text)
  const title=text.length>160?text.slice(0,157)+'…':text
  const rest=/(?:^|\s)(?:отдохнул[аи]?|выспал[асьи]+|расслабил[асьи]+|rested|recharged)(?:[\s.!?,]|$)/iu.test(text)&&!/(?:^|\s)(?:не|not)\s/iu.test(text)
  const joy=cue.joy&&cue.negative?0:cue.joy?15:cue.negative?-15:0
  const energy=cue.tired?-15:rest||cue.relief?10:cue.negative&&!cue.joy?-10:0
  return {title,joy,energy}
 })
 const upbeat=data.items.some(text=>signals(text).joy)
 const calm=items.some(x=>x.energy>0)
 const result={items,comment:'',color:upbeat?'joy':calm?'calm':'neutral',
  mood:upbeat?t('Радость','Joy'):calm?t('Спокойствие','Calm'):t('Без оценки','Unrated')}
 return checkAssessment(data,result)
}
