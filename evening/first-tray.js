import {translate as L} from './story.js'
import {tr as t,icing} from './season.js'
import {nights,who} from './evenings.js'
import {quality} from './mechanics.js'

// Pan order can change. A cooked soft portion belongs to Bomi even if it
// came out on the left. Break ties with the guest's actual topping.
function fit(p,guest,request){
 const texture=guest===request[5]?'crisp':'soft'
 return 2*Number(quality(p)===texture)+Number(p.icing===request[3+guest])
}
function owners(pans,request){
 const score=i=>fit(pans[0],i,request)+fit(pans[1],1-i,request)
 return score(0)>=score(1)?[0,1]:[1,0]
}
function instruction(text,...targets){return {text,targets}}
const tap=LText=>instruction(L(LText),'mix')
export function explain(mode,s,focus,selection){
 const day=s.day??0,request=nights[day]
 const {pans,slots,work,recipe:r,mix}=s.b
 switch(mode){
 case 'order':
  if(!s.asked&&day===1)return instruction(L('오늘은 포장 수업! 언제 먹을지 물어봐요.|Packing lesson! Ask when they’ll eat.|Узнайте, когда съедят выпечку. Выберем упаковку!'),'ask')
  if(!s.asked&&day===2)return instruction(L('오늘은 둘이 나눠 먹어요. 누구 몫일까요?|Sharing today! Who gets the other half?|Сегодня делимся! Для кого вторая порция?'),'ask')
  if(!s.asked)return instruction(L('토리에게 언니의 취향을 물어봐요.|Ask Tori what her sister likes.|Спросите Тори о вкусах сестры.'),'ask')
  if(s.choice!==0&&s.choice!==1)return instruction(L('한마디 골라요. 아침 답장이 달라져요.|Pick a note. It changes tomorrow’s reply.|Выберите записку. Она изменит ответ.'),'promise0','promise1')
  if(day===1)return instruction(L('식빵으로 두께가 다른 두 조각을 잘라 봐요.|Try slicing a loaf in two thicknesses.|Нарежем хлеб ломтиками разной толщины.'),'recipe1')
  if(day===2)return instruction(L('크루아상을 말아 바삭한 끝을 살려 봐요.|Roll croissants with crisp tips.|Свернём круассаны с хрустящими кончиками.'),'recipe2')
  return instruction(L('둘이 먹을 빵을 골라요. 첫 판은 쿠키 어때요?|Pick a bake for two. Try cookies first!|Выберите выпечку. Начнём с печенья?'),'recipe0')
 case 'prep':
  if(work>=1)return instruction(L('반죽이 잘 섞였어요. 두 몫으로 나눠요.|Dough ready! Shape two portions.|Готово! Разделим тесто на две порции.'),'kneaded')
  if(mix!==request[2]&&day===1)return instruction(L('버터로 바꿔요. 반죽은 처음부터 섞어요.|Select butter. Changing base restarts mixing.|Выберите масло. Замес начнётся заново.'),'base1')
  if(mix!==request[2])return instruction(L('오늘은 우유 반죽을 원해요. 우유를 골라요.|They’d like milk dough. Pick milk.|Сегодня просят тесто на молоке. Выберите молоко.'),'base'+request[2])
  return [5,9].includes(r)?tap('원을 그리거나 네 번 톡톡 저어요.|Stir in circles or tap four times.|Мешайте по кругу или нажмите 4 раза.'):tap('반죽을 좌우로 밀거나 네 번 톡톡 눌러요.|Rub side to side or tap four times.|Водите в стороны или нажмите 4 раза.')
 case 'shape':{
  const i=pans.findIndex(p=>!p.done)
  if(i<0)return instruction(L('둘 다 준비됐어요. 오븐에 넣어요!|Both ready! Slide the tray in.|Обе порции готовы! Ставьте в печь.'),'put')
  if(r===1)return instruction(i?L('오른쪽을 눌러 폭신한 조각을 두껍게 잘라요.|Tap the right side for a thick, soft slice.|Нажмите справа для толстого мягкого ломтика.'):L('먼저 식빵 왼쪽을 톡! 얇으면 빨리 익어요.|Tap the left of the loaf. Thin slices bake faster.|Нажмите слева. Тонкий ломтик испечётся быстрее.'),'form'+i)
  if(r===2)return instruction(i?L('오른쪽은 비스듬히 밀어 끝을 얇게 말아요.|Swipe diagonally on the right for thin tips.|Справа ведите по диагонали для тонких краёв.'):L('왼쪽은 짧게 밀어 도톰하게 말아요.|A short swipe on the left keeps it plump.|Слева сделайте короткое движение вверх.'),'form'+i)
  return instruction(r===0?(i===0?L('왼쪽을 꾹 눌러 바삭할 몫을 얇게 펴요.|Hold the left cookie to flatten it for a crisp bite.|Зажмите левое печенье, чтобы оно стало тонким.'):L('오른쪽은 한 번만 톡! 두꺼우면 더 폭신해요.|Tap the right one once. Thick stays soft.|Справа нажмите один раз. Толстое будет мягче.')):'','form'+i)
 }
 case 'finish':{
  const bare=pans.findIndex(p=>(p.layer||0)<(r===9?2:r===5?1:0))
  if(bare>=0)return instruction('','frost'+bare)
  const diner=owners(pans,request),wanted=diner.map(j=>request[3+j])
  if(pans.every((p,i)=>p.icing===wanted[i]))return instruction(L('두 몫 다 꾸몄어요. 이제 포장해요.|Both decorated! Time to pack.|Обе порции украшены! Упакуем.'),'package')
  if(pans[focus].icing===wanted[focus])return instruction(L('다른 빵을 눌러 꾸며요.|Tap the other bake to decorate it.|Нажмите на вторую порцию.'),'frost'+(1-focus))
  return instruction(who(day,diner[focus])+' · '+icing(r,wanted[focus])+L(' 토핑을 골라요.| — tap this topping.| — выберите эту начинку.'),'icing'+(wanted[focus]+1))
 }
 case 'pack':{
  const diners=owners(pans,request)
  if(selection>=0)return instruction(who(day,diners[selection])+L(' 이름 위에 놓아 주세요.| — tap their spot.| — нажмите на место гостя.'),'target'+diners[selection])
  const open=slots.indexOf(null)
  if(open<0&&diners[slots[0]]!==0&&fit(pans[0],1,request)+fit(pans[1],0,request)!==fit(pans[0],0,request)+fit(pans[1],1,request))
   return instruction(L('두 몫이 바뀌었어요. 서로 바꿔 볼까요?|The portions are reversed. Swap them?|Порции перепутаны. Поменяем местами?'),'swap')
  if(open<0&&day===1&&s.b.wrap!=='vent')return instruction(L('수증기가 빠져야 바삭해요. 숨구멍을 내요!|Vent the bag so steam won’t soften the crust.|Выпустите пар, чтобы корочка хрустела!'),'vent')
  if(open<0)return instruction(L('준비 끝! 둘에게 빵을 건네요.|All packed. Serve both guests!|Всё готово. Вручите заказ!'),'give')
  const i=slots.every(x=>x===null)?diners.indexOf(open):1-slots[1-open]
  return instruction(L('테두리 안의 빵부터 눌러요.|Tap the outlined bake first.|Сначала нажмите на выпечку в рамке.'),'grab'+i)
 }
 case 'bite':return instruction('','morning')
 case 'letter':return instruction(L('봉투를 눌러 어제의 답장을 읽어요.|Tap the envelope to read their reply.|Нажмите на конверт, чтобы прочитать ответ.'),'letter')
 case 'end':
 case 'read':return instruction('','next')
 default:return instruction('')
 }
}

// Return suggestions only. Neither heat, score, nor oven speed is changed.
export function ovenTip(pans,day=0){
 if(pans.some(p=>quality(p)==='burnt'))return instruction('','pack')
 const raw=pans.findIndex(p=>p.out&&quality(p)==='raw')
 if(raw>=0)return instruction(L('아직 덜 익었어요. 꺼낸 빵을 눌러 다시 넣어요.|Too soon. Tap the raw bake to put it back.|Рано! Нажмите на сырую порцию, чтобы вернуть её.'),'rest'+raw)
 if(pans.every(p=>p.out))return instruction(L('둘 다 꺼냈어요! 이제 토핑을 골라요.|Both out! Choose toppings next.|Всё достали! Переходим к украшению.'),'pack')
 const out=pans.findIndex(p=>p.out)
 const crisp=out<0?(pans[0].shape>=pans[1].shape?0:1):(quality(pans[out])==='soft'?1-out:out)
 const goals=pans.map((p,i)=>i===crisp?'crisp':'soft')
 const ready=pans.map((p,i)=>!p.out&&p.heat>=1&&(i!==crisp||quality(p)!=='soft'))
 const text=ready.some(Boolean)?L('지금이야! 테두리가 빛나는 빵을 톡!|Now! Tap the glowing bake!|Сейчас! Нажмите на порцию в рамке!'):
  out<0&&day===1?L('불꽃 쪽이 더 뜨거워요. 빛나는 빵부터 꺼내요.|The flame side bakes faster. Tap when lit.|У огня жарче. Доставайте по подсветке.'):
  out<0&&day===2?L('봄이는 폭신하게, 보리는 바삭하게! 빛날 때 꺼내요.|Soft for Bomi, crisp for Bori. Tap when lit!|Боми — мягкое, Бори — хрустящее. Ждите рамку!'):
  out<0?L('토리는 바삭하게, 봄이는 폭신하게. 빛날 때 하나씩 꺼내요.|Crisp for Tori, soft for Bomi. Tap each when it glows.|Тори любит хруст, Боми — мягкость. Ждите подсветки.'):L('다른 빵도 빛날 때 꺼내요.|Wait for the other bake to glow.|Дождитесь подсветки второй порции.')
 return {text,targets:ready.flatMap((v,i)=>v?['heat'+i]:[]),tags:goals.map((q,i)=>ready[i]?L('지금 꺼내요!|Lift now!|Достать!'):who(day,q==='crisp'?0:1)+' · '+t(q))}
}
