import {t,translate as L,letter} from './story.js'
import {mix,sweet,tr} from './season.js'
import {bakers} from './catalog.js'
import {postcards} from './postcards.js'
import {quality,result} from './mechanics.js'
const guests=[
 ['토리|Tori|Тори',0,'tori','wave'],['다람이|Dash|Даш',1,'rush','rush'],['봄이|Bomi|Боми',27,'bomi','smile'],
 ['도토|Doto|Дото',29],['나비|Nabi|Наби',28],['몽글|Mongle|Монгли',30],['꽃님|Fleur|Флёр',6],['밤톨|Chester|Честер',5],['보리|Bori|Бори',11,'baker','yay'],
 ...bakers.slice(1).map(([names],j)=>[names.join('|'),12+j,'pal'+(j+1),'../../assets/guests/'+(j+1)+'-joy'])
]
const chapters=[
 '보리의 자리|A chair for Bori|Стул для Бори','주소 없는 편지|No address|Без адреса','강 건너 불빛|River lights|За рекой',
 '작은 정원|Tiny garden|Маленький сад','지워진 악보|A lost song|Забытая песня','빈 의자|Empty seat|Пустой стул',
 '여름 소풍|Summer picnic|Летний пикник','늦은 생일|Late birthday|Именины','새벽 연습|Rehearsal|Репетиция','모두의 식탁|Our table|Общий стол',
 '달 단추의 주인|The moon button|Лунная пуговица','접힌 지도|The folded map|Сложенная карта',
 '앞치마의 마지막 줄|The last stitch|Последний стежок','당신의 한 페이지|Your page|Ваша страница'
]
// Owner, other diner, base, first topping, second topping, crisp side. The next guest carries the thread forward.
export const nights=[
 [0,2,0,2,1,0],[1,3,1,0,2,1],[2,8,0,1,0,1],
 [3,4,1,0,1,0,'주소가 ‘여섯 시 창가’뿐이에요. 이 편지, 고양이 발자국 보셨죠?|It just says “the six o’clock window.” See those paw prints?|Адрес — «у окна в шесть». Видите кошачьи следы?'],
 [4,0,2,1,2,1,'그거 제 편지예요. 토리한테 같이 노래하자고 썼는데, 이름을 못 적었어요.|It’s mine. I asked Tori to sing with me but forgot to sign it.|Это моё письмо! Звала Тори петь вместе, а подписать забыла.'],
 [0,4,0,2,1,0,'답장은 봉투에 안 넣을래요. 나비랑 여기서 첫 소절을 부를게요.|No envelope. I’ll sing my answer to Nabi right here.|Спою Наби ответ прямо здесь. Конверт не нужен!'],
 [5,0,1,1,0,1,'강 건너까지 노래가 들렸어요. 토리한테 강변에 무대를 만들자고 할래요.|I heard Tori across the river. Let’s build her a stage!|Песню Тори слышно за рекой. Построим ей сцену!'],
 [1,5,0,0,2,0,'몽글이랑 판자를 날랐어요. 돌아오는 길이 깜깜해서 그만 물에 풍덩!|We carried planks. It got dark, and I fell right into the river!|Мы носили доски. Стемнело, и я плюхнулся в воду!'],
 [2,1,2,2,0,1,'막차 불빛처럼 별등을 달았어요. 이제 다람이도 젖지 않고 집에 가요.|My star lamp lights the path. Dash can get home dry now.|Повесила звезду. Даш теперь дойдёт домой сухим.'],
 [6,2,1,1,0,0,'별등 아래가 휑하죠? 봄이랑 무대 앞에 씨앗을 뿌리려고요.|Bare under the lamp, isn’t it? Bomi and I brought seeds.|Под лампой пусто. Мы с Боми принесли семена.'],
 [7,6,0,0,1,1,'물 주러 왔는데 싹 대신 제 발자국이… 꽃님한테 사과할 때 같이 있어 줄래요?|I stepped on the shoots. Stay with me while I tell Fleur?|Я наступил на ростки. Побудь рядом, пока я скажу Флёр.'],
 [6,7,2,1,2,0,'밤톨이 발자국마다 물이 고여서 새싹이 쏙! 둘이 이름표를 달았어요.|Each footprint held water. A sprout in every one! We labelled them.|В каждом следе собралась вода и вырос росток!'],
 [4,5,0,2,0,1,'무대에 악보를 두고 왔는데 비가 왔어요. 몽글이가 찾아줬지만 새하얘요.|Rain washed my score blank. Mongle found only white pages.|Монгли нашёл ноты на сцене. Дождь смыл всё до последней ноты.'],
 [5,3,1,0,1,0,'빗소리로 첫 박자를 찾았어요. 우체부 가방 잠그는 소리도 딱 맞아요.|Rain gave us the beat. Doto’s satchel clicks in time.|Дождь отбивает такт. Замок сумки Дото щёлкает в ритм.'],
 [3,4,2,0,2,0,'나비가 빵 껍질 깨지는 소리를 듣고 후렴을 기억해 냈어요!|A cracking crust! Nabi remembered the chorus!|Корочка треснула, и Наби вспомнила припев!'],
 [0,2,0,1,2,1,'언니 자리를 비워 뒀는데 또 야근이래요. 오늘도 둘이 못 먹겠죠?|I saved a seat, but Bomi’s working late again. Will we ever eat together?|Я берегла место для Боми. Она опять работает допоздна.'],
 [2,3,1,0,1,0,'우체부가 막차 시간을 알려 줬어요. 토리한텐 아직 비밀이에요.|Doto found an earlier train. Don’t tell Tori yet.|Дото нашёл поезд пораньше. Только Тори не говорите!'],
 [0,2,2,1,2,0,'언니가 제 옆에 앉았어요. 오늘은 봉투도 우리 사이에 같이 앉혀요.|Bomi made it! Even the paper bag gets a seat between us.|Боми успела! Даже пакетику нашлось место между нами.'],
 [7,1,1,0,1,1,'다람이랑 강변 소풍을 가요. 무대 밑에 둘만 아는 자리가 있어요.|Dash and I have a secret picnic spot under the stage.|У нас с Дашом тайное место для пикника под сценой.'],
 [1,6,0,2,0,0,'비밀 자리에 꽃님이도 왔어요. 돗자리를 한 뼘 더 펴면 되겠죠?|Fleur found us. Can we make room on the blanket?|Флёр нас нашла. Подвинемся ещё чуть-чуть?'],
 [6,5,2,1,0,1,'몽글이가 돗자리를 꿰매 줬어요. 이제 강변 친구들이 다 앉을 수 있어요.|Mongle stitched our blankets together. Room for everyone!|Монгли сшил пледы вместе. Теперь поместятся все!'],
 [3,7,0,0,2,1,'달력을 넘기다 봤어요. 밤톨이 생일이 어제였대요. 어떻게 하죠?|Chester’s birthday was yesterday. How did we miss it?|У Честера вчера был день рождения. Как мы забыли?'],
 [4,7,1,1,2,0,'축하 노래를 느리게 불러서 오늘까지 이어진 걸로 할까요?|What if we sing so slowly his birthday lasts another day?|Споём так медленно, что праздник продлится ещё день?'],
 [7,4,2,2,1,1,'그 긴 노래 내내 제 이름이 나왔어요. 태어나길 참 잘했어요.|My name ran through that whole long song. I’m so glad I’m here.|Всю песню пели моё имя. Как же хорошо, что я есть.'],
 [2,4,0,1,0,0,'새벽마다 나비랑 화음을 맞춰요. 그런데 꼭 마지막 음에서 웃음이 터져요.|Nabi and I rehearse at dawn. We always giggle on the last note.|Репетируем с Набий на рассвете. На последней ноте хохочем.'],
 [5,2,1,0,2,1,'봄이 웃음에 강물도 따라 웃어요. 마지막 음은 그걸로 하자고 했죠.|The river echoes Bomi’s laugh. That should be our final note.|Река вторит смеху Боми. Пусть это и будет финал!'],
 [1,0,2,2,1,0,'첫차에 초대장을 붙였어요. 토리랑 오늘은 빈 의자까지 다 닦았고요.|Invitations on the first bus. Tori and I polished every chair.|Приглашения в первом автобусе. Мы с Тори вымыли все стулья.'],
 [6,3,1,1,0,1,'첫 꽃을 우체부 가방에 꽂았어요. 오늘은 마지막 초대장을 배달한대요.|A flower for Doto’s satchel. One invitation left to deliver.|В сумке Дото первый цветок. Осталось одно приглашение.'],
 [3,8,0,2,1,0,'드디어 주소를 찾았어요. ‘늘 서서 먹는 보리에게.’ 내일은 꼭 앉아야 해요.|Found the address! “To Bori, who eats standing up.” Save him a chair.|Нашёл адрес! «Бори, который ест стоя». Оставьте ему стул.'],
 [0,8,2,1,2,1,'우리 노래 들리죠? 보리도 앉았어요. 당신 자리도 비워 뒀어요.|Hear our song? Bori sat down. We saved you a seat too.|Слышите песню? Бори сел. Ваше место тоже ждёт.'],
 // The dawn shift. A guest index of 8 + i is the baker with skin i.
 [9,20,0,2,0,1,'아침잠이 많아서 식탁에 못 왔어. 혹시 달 모양 단추 못 봤어? 녹스가 달아 준 건데…|I slept through dinner. Did you find a moon button? Nox sewed it on for me.|Я проспал ужин. Не видели пуговицу-луну? Нокс мне её пришил.'],
 [20,10,2,0,1,0,'모카의 달 단추는 찾았는데 내 지도엔 별 하나가 비어 있어. 루비가 창문 쪽을 가리키네.|Mocha’s moon is back. My chart is still missing a star. Ruby points at the window.|Луна Мокко нашлась. На карте не хватает звезды. Руби показывает на окно.'],
 [10,18,1,1,0,0,'별 하나를 딸기로 채웠더니 한 알이 남아. 릴리랑 새벽 가게 간판을 만들까 해.|A berry filled the missing star. One left! Lily and I need a sign for the dawn shop.|Вместо звезды ягодка. Ещё одна осталась! Нам с Лили нужна вывеска для утренней лавки.'],
 [17,11,0,2,0,1,'새벽 간판을 보러 오는 길에 같은 언덕을 세 번 넘었어. 버터한텐 비밀이야!|I passed the same hill three times looking for the new sign. Don’t tell Butter!|Пока искал вывеску, трижды перешёл один холм. Только Лютику ни слова!'],
 [14,12,1,0,1,0,'마일로 지도의 강을 건너려면 바람이 필요해. 오디가 포장지로 돛을 접어 줬어.|We need wind to cross Milo’s river. Mulberry folded a sail from a wrapper.|Чтобы пересечь реку на карте Майло, нужен ветер. Тутти сложил парус из обёртки.'],
 [11,17,2,2,1,1,'강 건너 굴뚝에서 사과 향이 나. 저 집에 길을 물어볼까? 마일로도 지쳤거든.|Apples! I can smell them across the river. Shall we ask directions there? Milo needs a rest.|С того берега пахнет яблоками. Спросим там дорогу? Майло устал.'],
 [16,19,0,1,2,0,'할머니 앞치마에 수놓은 사과빵 레시피야. 마지막 줄이 닳아서 찰떡이랑 살펴보고 있어.|Grandma stitched the apple bun recipe on an apron. Mochi and I can’t read the last line.|Бабушка вышила рецепт яблочных булочек на фартуке. Мы с Моти не можем прочесть последнюю строку.'],
 [19,13,1,0,2,1,'실을 풀어야 마지막 글자가 보일 것 같아. 로스티가 자꾸 모래시계를 뒤집어서 긴장돼.|I need to undo a knot to see the last word. Rusty’s hourglass makes me nervous.|Надо распутать узел, чтобы прочесть слово. Часы Рыжика меня нервируют.'],
 [13,21,2,2,0,0,'마지막 단서는 ‘불씨’였어. 허니가 빈 상자를 들고 밖에서 서성여. 들어오라고 할까?|The last clue was “ember.” Honey’s outside with an empty box. Shall we call out?|Последняя подсказка — уголёк. Мёд за дверью с пустой коробкой. Позовём?'],
 [23,22,0,1,2,1,'허니가 모은 동네 레시피에 제 차 향이 배었어요. 레오와 책으로 묶을 건데 첫 장은 어떻게 할까요?|Honey’s recipes smell of my tea. Leo and I are binding them. What goes on page one?|Рецепты Мёда пахнут моим чаем. Мы с Лео делаем книгу. Что будет на первой странице?'],
 [22,15,1,0,1,0,'왕실 요리책이라 쓰려는데 루루가 내 왕관을 가져가 버렸어. 자네 생각은 어떤가?|I proposed “The Royal Cookbook.” Lulu promptly stole my crown. Your suggestion?|Предлагаю «Королевскую кухню». Лулу тут же забрала корону. Ваше предложение?'],
 [15,8,2,1,2,1,'우리 책에 딱 한 장 남았어! 보리는 네가 쓰면 좋겠대. 이 빵집 이야기를 어떻게 끝낼까?|One page left! Bori wants you to write it. How should our bakery story end?|Осталась страница! Бори хочет, чтобы её написали вы. Чем закончится наша история?']
]
export const who=(d,j=0)=>L(guests[nights[d][j]][0])
export const faces=nights.map(([a])=>guests[a][2]||guests[a][1]+'hello')
export const smiles=nights.map(([a])=>guests[a][3]||guests[a][1]+'joy')
// The final dinner seat belongs to Bori, baker ID 11 in the daytime guest book.
export const diners=d=>nights[d].slice(0,2).map(i=>i===8?11:guests[i][1])
export const voices=nights.map(([a])=>guests[a][1])
export const title=d=>L(chapters[Math.floor(d/3)])
export const evening=d=>L('저녁 |Evening |Вечер ')+(d+1)+' / '+nights.length
export const texture=(d,j)=>t(nights[d][5]===j?'crisp':'soft')
export function wishes(d,j){return who(d,j)+' · '+sweet(nights[d][3+j])+' · '+texture(d,j)}
export function dialogue(k,d,previous){
 if(d<3)return t(k+d)
 const pick=nights[d]
 switch(k){
 case 'd':return evening(d)
 case 'memory':case 'n':return title(d)
 case 'f':return who(d)
 case 's':return who(d,1)
 case 'cue':return who(d)+' & '+who(d,1)+' · '+mix(pick[2])
 case 'line':return L(pick[6])
 case 'ask':return who(d,1)+L(' 몫은 어떻게 할까요?|’s portion?| — что приготовить?')
 case 'hint':{
  const last=previous?L('지난번 '+previous+', 기억나요? |Remember the '+previous+'? |Помните «'+previous+'»? '):''
  const texture=j=>nights[d][5]===j
  return last+L(mix(pick[2])+' 반죽으로요. 전 '+sweet(pick[3])+'에 '+(texture(0)?'바삭하게':'폭신하게')+', '+who(d,1)+' 몫은 '+sweet(pick[4])+'에 '+(texture(1)?'바삭하게요!':'폭신하게요!')+
   '|Use '+mix(pick[2]).toLowerCase()+'. For me, '+(texture(0)?'crisp':'soft')+' with '+sweet(pick[3]).toLowerCase()+'. For '+who(d,1)+', '+(texture(1)?'crisp':'soft')+' with '+sweet(pick[4]).toLowerCase()+'.'+
   '|Основа — '+mix(pick[2]).toLowerCase()+'. Мне '+(texture(0)?'хрустящий':'мягкий')+' с '+['сахаром','ягодами','шоколадом'][pick[3]]+'. А '+who(d,1)+' любит '+(texture(1)?'хрустящий':'мягкий')+' с '+['сахаром','ягодами','шоколадом'][pick[4]]+'.')
 }
 }
}
export function review(b,d){
 const want=nights[d]
 const checks=[b.mix===want[2]]
 b.slots.forEach((i,j)=>checks.push(b.pans[i].icing===want[3+j],quality(b.pans[i])===(j===want[5]?'crisp':'soft')))
 // The second parcel must stay crisp in transit.
 if(d===1&&b.wrap!=='vent')checks[4]=false
 return checks
}
export function score(b,d){
 if(d<3)return result(b,d)
 const marks=review(b,d).filter(Boolean).length
 return marks===5?'perfect':marks>=3?'close':'try'
}
const echoes=[
 '',
 '한 입 베어 물면 용기가 나요. 편지에 내 이름부터 쓸래요.|One bite and I feel brave enough to sign that letter.|Один кусочек — и уже не страшно подписать письмо.',
 '따끈한 걸 손에 쥐니 강바람도 하나도 안 추워요.|With this in my paws the river breeze feels warm.|С таким угощением и ветер у реки не страшен.',
 '첫 꽃이 피면 빵 냄새가 나는지 맡아 볼 거예요.|I wonder if the first flower will smell like this.|Вдруг первый цветок будет пахнуть так же?',
 '방금 들었어요? 그 소리, 악보에 그려 넣을래요.|Hear that? I’ll put that sound in the score.|Слышите? Добавлю этот звук в ноты.',
 '기다리는 동안 한입만… 아, 두 입이네.|Just one bite while I wait… Oops, two.|Пока жду, откушу разок… Ой, уже два.',
 '돗자리 가운데에 놓고 다 같이 나눠 먹자고 할래요.|This goes in the middle of the blanket for everyone.|Положим в центр пледа и поделимся со всеми.',
 '초를 불기도 전에 한입 먹었다고 놀리지 마세요!|Don’t tell anyone I had a bite before the candles!|Никому не говорите, что я откусил до свечей!',
 '연습 끝나면 반씩 먹자고 약속했어요. 약속 지키기 어렵네요!|We promised to wait until rehearsal ends. This is hard!|Договорились ждать конца репетиции. Как же трудно!',
 '이 냄새를 맡으니까 여기 처음 온 날이 생각나요.|This smell takes me back to my first evening here.|Этот запах напомнил наш первый вечер.',
 '밤새 일한 친구가 여기서 아침을 먹으면 좋겠다.|Let’s save breakfast for the night shift.|Оставим завтрак для ночной смены.',
 '지도를 접어도 이 향은 길을 알겠어!|I could follow this scent without a map!|По запаху и без карты дорогу найду!',
 '할머니 앞치마에서도 이 냄새가 났어.|Grandma’s apron smelled just like this.|Так пах бабушкин фартук.',
 '이 맛도 책에 담을 수 있을까?|Can we put this taste in the book?|А можно этот вкус сохранить в книге?'
]
export function reaction(m){
 const a=m.b.pans[m.b.slots[0]]
 if(quality(a)==='dark')return t('a2')
 if(a.icing!==nights[m.day][3])return L('어라, 내 몫이 바뀌었나 봐. 바꿔 먹어 볼까?|Is this mine? Shall we swap bites?|Это моя порция? Давай поменяемся?')
 if(m.outcome==='perfect'&&m.day<nights.length-1)return L(echoes[Math.floor(m.day/3)])
 if(m.outcome==='perfect')return L('우리 둘 취향을 다 기억해 줬네요! 부스러기까지 챙겨 갈래요.|You remembered us both! I’m taking even the crumbs.|Наши вкусы угаданы! Заберу даже крошки.')
 return quality(a)==='crisp'?L('이 바삭 소리, 둘이 같이 들어야지!|We need to hear that crunch together!|Вот это хруст! Давай вместе!'):L('아직 따뜻해요. 반쪽은 꼭 남겨 둘게요.|Still warm. I’ll save half.|Ещё тёплое. Оставлю половинку.')
}
export const options=d=>[L(postcards[d][1]),L(postcards[d][3])]
export const promise=m=>m&&(m.choice===0||m.choice===1)?L(postcards[m.day][2+m.choice*2]):''
export function post(m){
 if(m.day<3)return letter(m.day,m.outcome)
 const note=L(postcards[m.day][0])
 const taste=m.outcome==='perfect'?L('부스러기까지 다 먹었어요.|Not a crumb left.|Ни крошки не осталось.'):
  m.b.pans.some(p=>['dark','burnt'].includes(quality(p)))?L('진한 가장자리만 살짝 떼고 나눠 먹었어요.|We shared it after trimming the dark edges.|Тёмные края срезали и поделили выпечку.'):
  L('서로 한입씩 바꿔 먹었어요.|We traded bites.|Мы обменялись кусочками.')
 return tr('r'+m.b.recipe)+' · '+taste+' '+note
}
