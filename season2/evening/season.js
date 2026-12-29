import {translate as L,t as original} from './story.js'
import {bakers,finishes} from './catalog.js'
import {recipes,quality} from './mechanics.js'

export const ids=[7,3,0,1,2,4,5,6,8,9,3,5,6,8]
export const raw=['dough',null,'roll',null,null,'ring','pan','ring','net','pan',null,'pan','ring','wire']
export const picture=(r,f,layer=0)=>f>=0?'top'+ids[r]+'-'+f:r===1?'slice':r===5?(layer?'base4':'naked'):r===9?(['sheet','spread','sandwich'][layer]||'sheet'):r===6||r===11?'baked':r===7||r===12?'base6':recipes[r]
export const name=arr=>L(arr.join('|'))
export const icing=(r,f)=>f<0?tr('plain'):name(finishes[ids[r]][f])
export const baker=i=>name(bakers[i][0])
export const mix=i=>[tr('milkMix'),tr('butterMix'),tr('cocoaMix')][i]
export const artMix=['milk','butter','cocoa']
export const sweet=i=>[tr('sugar'),tr('berry'),tr('choc')][i]
export const skill=[2,1,9,3,5,4,3,6,8,7,11,13,0,12,10,2]
export const helpType=[0,0,0,0,1,1,2,1,0,2,0,1,1,0,0,2]
export const helpText=i=>L([
 '오븐 여유 +18%|18% more oven time|+18% времени в печи',
 '반죽 속도 +35%|35% faster mixing|Замес быстрее на 35%',
 '불꽃 쪽 열기 완화|Gentler hot side|Мягкий огонь'
][helpType[i]])
export const craft=[
 null,null,null,
 ['///',3,'칼집을 세 번 비스듬히 그어요.|Score three diagonal slashes.|Сделай три косых надреза.'],
 ['↘ ↙',2,'양끝을 번갈아 아래로 교차해요.|Cross both tails down, one at a time.|Скрести концы по очереди вниз.'],
 ['◯',1,'가운데서 바깥으로 당겨 구멍을 내요.|Pull out from the centre to open a hole.|Растяни от центра наружу.'],
 ['↷',2,'틀 안으로 두 번 둥글게 짜요.|Pipe two swirls in each cup.|Выдави по два завитка в формы.'],
 ['↔ ↓',2,'길게 밀고 아래로 내려 양끝을 붙여요.|Stretch sideways, then seal downwards.|Раскатай вбок, сомкни концы вниз.'],
 ['↔ ↕',2,'가로로 한 번, 세로로 한 번 격자를 엮어요.|Weave across, then down the pie.|Сплети полоски поперёк, затем вниз.'],
 ['↔ ↔',2,'틀 안을 좌우로 쓸어 기포를 빼요.|Sweep twice across each sponge pan.|Дважды разровняй тесто в формах.'],
 ['↕ ↔ ↑',3,'세로로 펴고 옆으로 접어 위로 말아요.|Stretch, fold sideways, roll up.|Вытяни, сложи вбок, скрути вверх.'],
 ['↓ ↓ ↓',3,'꽃잎 세 곳에 반죽을 톡톡 짜요.|Dab three separate petals.|Отсади три лепестка теста.'],
 ['◯ ↔',2,'둥글게 빚고 옆으로 늘려요.|Trace a loop, then stretch it wide.|Скрути кольцо, растяни в стороны.'],
 ['↘ ↙ ↓',3,'양 대각선으로 엮고 아래로 눌러 봉해요.|Cross diagonally twice, then seal down.|Две диагонали, затем прижми вниз.']
]
const copy={
 r3:'바게트|Baguette|Багет',r4:'프레첼|Pretzel|Крендель',r5:'도넛|Doughnut|Пончик',r6:'컵케이크|Cupcake|Капкейк',r7:'베이글|Bagel|Бейгл',r8:'사과 파이|Apple pie|Яблочный пирог',r9:'케이크|Cake|Торт',
 r10:'눈꽃 식빵|Snow loaf|Снежный хлеб',r11:'봄꽃 컵케이크|Bloom cake|Цветок',r12:'여름 베이글|Summer bagel|Летний бейгл',r13:'단풍 파이|Maple pie|Осенний пирог',
 all:'빵 수첩 · 14종|All 14 bakes|Все 14 рецептов',hall:'연습실 · 제빵 대회|Practice & Cup|Практика и кубок',trial:'연습실|Practice|Практика',home:'연습 끝내기|Leave practice|Выйти из практики',trialInfo:'저녁을 고르면 그날부터 연습해요. 본편의 편지와 진행은 그대로 남아요.|Start on any evening. Your story and letters stay safe.|Начни с любого вечера. Сюжет и письма сохранятся.',
 prep:'반죽하기|Mix & roll|Замес',mixHint:'재료를 골라 반죽을 좌우로 밀어요. 우유는 천천히, 버터는 빨리 익어요.|Choose a base and roll across. Milk bakes slowly, butter faster.|Выбери основу и раскатай. На молоке печётся медленнее, на масле быстрее.',
 whisk:'재료를 골라 거품기를 둥글게 저어요.|Pick a base. Whisk in circles.|Выбери основу. Взбивай по кругу.',
 milkMix:'우유|Milk|Молоко',butterMix:'버터|Butter|Масло',cocoaMix:'코코아|Cocoa|Какао',
 decide:'모양 빚기|Shape both|Придать форму',mixMore:'반죽을 문질러요|Rub the dough|Разомни тесто',stir:'둥글게 저어요|Whisk in circles|Взбивай по кругу',
 finish:'토핑 올리기|Finishing touch|Украшение',plain:'그대로|Plain|Без всего',sugar:'슈거|Sugar|Сахар',berry:'딸기|Berry|Ягоды',choc:'초코|Choc|Шоколад',
 decorate:'빵을 고르고 각자 어울릴 토핑을 얹어요.|Pick each bake, then choose its topping.|Выбери выпечку и укрась каждую по-своему.',
 glaze:'도넛을 따라 둥글게 글레이즈를 입혀요.|Circle each ring to glaze it.|Обведи каждый пончик глазурью.',
 spread:'두 시트에 크림을 펴 바르고 한 번 더 쓸어 포개요.|Spread cream on each sponge. Swipe again to stack.|Нанеси крем на оба коржа. Ещё раз проведи, чтобы сложить.',
 helper:'오늘의 파트너|Baking partner|Напарник',special:'특기 빵을 고르면 파트너가 손을 보태요.|Choose a specialty to get your partner’s help.|Помощник подскажет свой фирменный рецепт.',
 cupboard:'창가에 놓은 선물|Window gifts|Подарки у окна',more:'네 번째 저녁으로|Evening four|К четвёртому вечеру',
 ovenSense:'김이 나면 폭신, 파삭 소리에 바삭. 원하는 순간에 빵을 눌러요.|Steam means soft. Listen for the snap. Tap to lift.|Пар — мягко, треск — хруст. Нажми, чтобы достать.',
 ovenHot:'불꽃 쪽이 빨라요. 김이 나면 폭신, 파삭 소리에 바삭! 빵을 눌러 꺼내요.|Hotter by the flame. Steam for soft, a snap for crisp. Tap to lift.|У огня жарче. Пар — мягко, треск — хруст. Нажми, чтобы достать.',
 labels:'익힘 표시|Heat labels|Подписи',ready2:'얇게 펼친 쪽이 먼저 익어요. 두 조각을 따로 꺼낼 수 있어요.|Thin pieces bake first. Lift them separately.|Тонкие пекутся быстрее. Доставай по одному.',
 cup:'창가의 제빵 대회|Window Cup|Кубок пекарни',joinCup:'대회 시작|Enter cup|Начать конкурс',againCup:'다른 조합으로 도전|Try a new pairing|Другой рецепт',best:'최고|Best|Рекорд',report:'심사 결과|Jury notes|Итоги',stars:'취향|Wishes|Вкусы',
 theme:'한 판에 두 계절. 왼쪽은 딸기와 바삭한 여름, 오른쪽은 초코와 포근한 겨울. 불꽃 쪽을 살펴봐요.|Two seasons. Crisp summer berries on the left, soft winter chocolate on the right. Watch the flame.|Два сезона. Слева хруст и ягоды лета, справа мягкость и зимний шоколад. Следи за огнём.',
 rules:'식감 40 · 토핑 30 · 두께 차이 15 · 새 조합 15. 가열 속도 +25%.|Texture 40 · topping 30 · thickness contrast 15 · new pairing 15. 25% faster heat.|Текстура 40 · декор 30 · разная толщина 15 · новый рецепт 15. Нагрев быстрее на 25%.',
 contrast:'두께 차이|Contrast|Толщина',variety:'새 조합|Originality|Новизна',crust:'식감|Texture|Текстура',finishScore:'토핑|Topping|Декор',closing:'마흔두 번의 저녁|Forty-two evenings|Сорок два вечера',
 closeLine:'내일도 반으로 나누자. 이번엔 내가 네 몫을 남겨 둘게.|Let’s share again tomorrow. This time I’ll save your half.|Завтра поделимся снова. Я оставлю тебе половинку.',
 kept:'받은 선물|Gift|Подарок',choose:'한 판에 두 가지 식감을 구워요.|Bake two textures on one tray.|Две текстуры на одном противне.',
 shelfHint:'저녁 세 번마다 손님이 창가를 꾸며줘요.|Every third evening brings a gift.|Каждый третий вечер — новый подарок.'
}
export const tr=k=>copy[k]?L(copy[k]):original(k)
export const doughBowl=r=>[6,9,11].includes(r)
export const signature=b=>b.recipe+'-'+b.mix+'-'+b.slots.map(i=>b.pans[i].icing).join('-')
export function jury(b,known){
 const [a,z]=b.slots.map(i=>b.pans[i])
 const parts=[(quality(a)==='crisp'?20:0)+(quality(z)==='soft'?20:0),(a.icing===1?15:0)+(z.icing===2?15:0),
 Math.min(15,Math.round(40*Math.abs(a.shape-z.shape))),known.includes(signature(b))?0:15]
 return {parts,score:parts.reduce((a,v)=>a+v,0)}
}
