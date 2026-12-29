const languages=['ko','en','ru']
let language=0
export function localize(code){
 language=Math.max(0,languages.indexOf(code))
 document.documentElement.lang=languages[language]
 document.title=t('title')+' II'
}
const copy={
 warming:'오븐을 데우고 있어요. 빵은 아직 들어가지 않았어요.|Warming the oven. The timer has not started.|Разогреваем печь. Выпечка ещё не началась.',
 connection:'그림을 불러오지 못해 오븐을 멈췄어요. 다시 눌러 주세요.|Oven paused. Tap to load the artwork again.|Печь на паузе. Попробуй загрузить рисунок снова.',
 reload:'다시 불러오기|Try again|Загрузить снова',
 loafTip:'왼쪽은 얇게, 오른쪽은 두껍게. 두 번 내려 그어 잘라요.|Slice down twice. Left for thin, right for thick.|Разрежь сверху вниз дважды. Слева тоньше, справа толще.',
 sides:'한 장씩 눌러 뒤집어요. 속살을 위로 두면 천천히 익어요.|Tap to flip. The crumb side toasts slowly.|Нажми, чтобы перевернуть. Мякиш печётся медленнее.',
 sideA:'겉면|Crust|Корочка',sideB:'속살|Crumb|Мякиш',
 thin:'얇게|Thin|Тонко',thick:'두껍게|Thick|Толсто',
 rolled:'말아 놓은 끝을 옆으로 당기면 더 바삭해져요.|Pull the ends sideways for crisper tips.|Потяни в сторону для хрустящих кончиков.',
 join:'그대로 담기|Keep whole|Оставить целым',
 separate:'바삭한 끝은 왼쪽, 폭신한 속살은 오른쪽에 담았어요.|Crisp ends on the left, soft hearts on the right.|Слева хрустящие края, справа мягкая серединка.',
 albumTurn:'사진 넘기기|Turn the page|Листать фотографии',
 giftLine:'가게 문을 닫으려는데… “잠깐만! 오늘 마지막 주문은 우리가 준비했어.”|“Wait, don’t lock up! Tonight, we’re treating you.”|«Не закрывай! Последний заказ сегодня за нами».',
 chairLine:'“어? 이 의자, 내 앞치마랑 같은 색이네.” 보리가 쭈뼛쭈뼛 자리에 앉았어요.|“It matches my apron!” Bori finally took a seat.|«Под цвет моего фартука!» Бори наконец присел.',
 pawsLine:'“내일도 여섯 시에 같이 먹자.” 세 친구의 약속이 하나 더 생겼어요.|“Same time tomorrow?” Three little paws made a promise.|«Завтра тоже в шесть?» Три лапки скрепили обещание.',
 vow:'세 친구|The three friends|Трое друзей',
 tableName:'여섯 시의 약속|See you at six|До встречи в шесть',
 retryDay:'다르게 구워 보기|Try another bake|Испечь иначе',
 cart:'의자를 당겨요|Take a seat|Присесть',
 soak:'우유에 살짝 담그기|Dip into milk|Обмакнуть в молоко',
 dipped:'한입에 사르르. 우유에 담그면 바삭한 빵도 폭신해져요.|A quick dip softens even the crunchiest bite.|Теперь даже хрустящий кусочек стал нежным.',
 rusk:'바삭해질 때 꺼내면 손에서 부스러져요.|A crisp bite leaves crumbs.|Хрустящая выпечка крошится.',
 title:'여섯 시 빵집|Six O’Clock Bakery|Пекарня в шесть',
 open:'가게 문 열기|Open the bakery|Открыть пекарню',
 again:'다시 문 열기|Bake again|Открыть снова',resume:'이어서 굽기|Continue|Продолжить',
 motto:'마지막 한 판, 두 사람의 몫|One last tray for two|Последняя выпечка для двоих',
 music:'소리|Sound|Звук',lang:'언어|Language|Язык',close:'닫기|Close|Закрыть',menu:'창가의 추억|By the window|У окна',
 d0:'첫 번째 저녁|First evening|Вечер первый',d1:'두 번째 저녁|Second evening|Вечер второй',d2:'세 번째 저녁|Third evening|Вечер третий',
 n0:'막차를 타는 언니|The last train|Последний поезд',n1:'첫차를 놓칠 뻔한 다람쥐|A dash for the bus|Бегом на автобус',n2:'오늘은 보리도 앉아|A chair for Bori|Место для Бори',
 f0:'토리|Tori|Тори',f1:'다람이|Dash|Даш',f2:'봄이|Bomi|Боми',
 s0:'봄이|Bomi|Боми',s1:'도토|Doto|Дото',s2:'초대 손님|A friend|Гость',
 bori:'보리|Bori|Бори',both:'두 자매|The sisters|Сестрёнки',
 r0:'초코칩 쿠키|Chip cookie|Печенье',r1:'우유식빵|Milk bread|Молочный хлеб',r2:'크루아상|Croissant|Круассан',
 pick:'같은 빵 두 개를 구워요|Choose one bake for two|Выбери выпечку на двоих',
 ask0:'언니도 바삭한 걸 좋아해?|Does she like a crunch too?|Ей тоже нравится хруст?',
 ask1:'친구도 지금 먹나요?|Will your friend eat now?|А друг когда поест?',
 ask2:'누구랑 같이 드세요?|Who is joining you?|Кто будет с вами?',
 line0:'언니랑 같은 빵으로 두 개요! 전 한입에 바삭 소리가 크게 나면 좋겠어요.|Two of the same, please! I love a great big CRUNCH. One’s for my sister.|Две одинаковые, для меня и сестры! Люблю, когда громко хрустит!',
 line1:'야간 버스 첫차가 곧 떠나요! 제 건 한 손에 쏙 들어가게, 친구 것도 하나요.|First night bus is almost here! One small enough for my paw and one for a friend.|Первый ночной автобус уже едет! Мне что-то на одну лапку. И ещё другу.',
 line2:'오늘은 제 것도 폭신하게요. 그리고 한 분은 바삭한 귀퉁이만 몰래 드시더라고요.|Something soft for me. My friend always sneaks the crisp corners.|Мне помягче. А мой друг тайком ест хрустящие уголки.',
 hint0:'언니는 막차에서 먹어요. 옆 사람이 깰까 봐 지난번엔 한입도 못 먹었대요.|She eats on the last train. Last time she was afraid the crunch would wake someone.|Она ест в ночном поезде. Вчера даже не откусила, боялась разбудить соседа.',
 hint1:'우편물을 다 돌리고 나서요. 그때도 바삭하도록 봉투에 숨구멍 좀 내 주실래요?|After the mail run. A little air in the bag should keep it crisp!|После доставки почты. Оставьте пакет приоткрытым, чтобы корочка хрустела!',
 hint2:'앞치마에 늘 밀가루가 묻어 있는 분요. 여섯 시만 되면 자기 몫을 잊어버려요.|Someone with a floury apron. Every evening at six, he forgets to save himself a piece.|С тем, у кого фартук в муке. В шесть он всегда забывает отложить кусочек себе.',
 cue0:'막차 · 잠든 승객|Last train · sleeping passengers|Поезд · пассажиры спят',cue1:'우편 배달 후에|After deliveries|После доставки',cue2:'의자 하나 더|One more chair|Ещё один стул',
 back:'처음 부탁 다시 듣기|Hear the order again|Повторить заказ',order:'손님의 부탁|Their request|Пожелания',change:'빵 다시 고르기|Change bake|Выбрать другое',
 shape:'모양 빚기|Shape the dough|Формовка',oven:'오븐 앞에서|At the oven|У печи',pack:'두 사람의 몫|One for each|Две порции',
 shape0:'반죽 두 개를 각각 꾹 눌러요. 오래 누를수록 얇고 바삭해져요.|Press each ball. Hold longer for a thinner, crunchier cookie.|Нажми на оба шарика. Чем дольше, тем тоньше и хрустящее.',
 shape1:'식빵 위를 아래로 그어 두 장을 잘라요. 얇은 끝은 빨리 구워져요.|Slice down twice. The thinner the end slice, the faster it toasts.|Проведи вниз дважды. Тонкий край подрумянится быстрее.',
 shape2:'넓은 쪽부터 위로 말아요. 마지막에 바깥쪽으로 당기면 끝이 바삭해져요.|Roll up from the base. Drag sideways to stretch out the crispy tips.|Скрути от основания вверх. Потяни в сторону для хрустящих кончиков.',
 flat:'넓고 얇게|Thin & wide|Тонко',round:'작고 도톰하게|Small & thick|Пышно',medium:'알맞은 두께|Medium|Средне',
 end:'끝 조각|End slice|Горбушка',tip:'긴 꼬리|Long tips|Длинные края',fat:'오동통|Plump|Пышно',
 press:'꾹 누르기|Press|Нажать',roll:'위로 말기|Roll up|Свернуть',cut:'여기 자르기|Cut here|Отрезать',cutMore:'한 장 더 자르기|Cut again|Ещё ломтик',
 reset:'다시 빚기|Reshape|Заново',put:'오븐에 넣기|Into the oven|В печь',push:'손잡이를 밀거나 눌러요|Slide or tap the handle|Нажми или сдвинь ручку',
 ready:'얇을수록 먼저 익어요. 오븐 안에서 각각 꺼낼 수 있어요.|Thin ones bake first. Take them out separately.|Тонкие будут готовы раньше. Доставай по одному.',
 hintOven:'빵을 눌러 하나씩 꺼내요. 윤기가 가시고 가장자리가 노릇해지면 다 익어요.|Tap each bake to lift it out. Watch the shine fade and edges turn gold.|Нажми на выпечку, чтобы достать. Готовые края золотистые, серединка матовая.',
 hintHot:'불꽃 쪽이 빨리 익어요. 장갑으로 판을 돌리거나 빵을 눌러 꺼내요.|Hotter by the flame. Turn the tray with the mitt. Tap a bake to lift it.|У огня жарче. Варежка разворачивает противень. Нажми, чтобы достать.',
 turn:'판 돌리기|Turn tray|Развернуть',in:'다시 굽기|Back in|Допечь',out:'꺼내기|Lift out|Достать',raw:'아직 촉촉|Still glossy|Сыровато',soft:'폭신해요|Soft|Мягко',crisp:'바삭해요|Crisp|Хрустит',dark:'많이 구웠어요|Very dark|Темно',burnt:'탔어요|Burnt|Сгорело',
 cooling:'두 몫이 다 익었어요. 한 조각만 더 구울 수도 있어요.|Both cooked. You can toast either one a little longer.|Обе готовы. Можно ещё чуть подрумянить любую.',
 under:'갈라 보니 속이 덜 익었어요. 꺼낸 빵을 다시 눌러 더 구워요.|The center is still wet. Tap the pale piece to put it back.|Внутри сыро. Нажми на бледный кусочек и допеки.',
 burned:'너무 오래 구웠네요. 손님이 기다려 준대요. 같은 모양으로 다시 구워 봐요.|Oops, too long! Your guest can wait. Try again with the same shapes.|Передержали! Гость подождёт. Попробуем ещё раз с теми же заготовками.',
 retry:'한 판 다시 굽기|Bake a fresh tray|Испечь ещё раз',trim:'진한 테두리 자르기|Trim dark edges|Срезать края',
 toPack:'포장대로|Take to the counter|К упаковке',which:'빵을 접시와 봉투에 하나씩 옮겨요. 먼저 빵을 누르고 자리를 눌러도 돼요.|Drag a piece to each place, or tap a bake, then a spot.|Перетащи по кусочку или нажми на выпечку, а затем на место.',
 which2:'접시 두 개에 빵을 하나씩 담아 주세요. 누구 몫인지 기억하죠?|Place one on each plate. Remember who likes the crunchy bits?|Разложи по тарелкам. Помнишь, кто любит хрустеть?',
 swap:'서로 바꾸기|Swap|Поменять',wrap:'봉투 접기|Fold the bag|Закрыть',vent:'살짝 열기|Leave ajar|Приоткрыть',give:'건네기|Serve|Подать',wrapHint:'가져갈 봉투를 어떻게 할까요?|How shall we pack it?|Как упакуем?',
 ticket:'접시나 봉투를 골라요|Now tap a spot|Теперь выбери место',pickFirst:'먼저 빵 하나를 골라요|Pick a bake first|Сначала выбери выпечку',
 eat:'첫 한입|First bite|Первый кусочек',tomorrow:'다음 아침으로|Next morning|К утру',read:'편지 열기|Open letter|Открыть письмо',night:'다음 손님 맞이하기|Next evening|Встречать гостя',sit:'의자에 앉기|Pull up a chair|Присесть',
 ending:'오늘은 함께 먹어요|Tonight we share|Сегодня мы вместе',endingLine:'보리야, 네 자리는 늘 여기 있었어. 빵 식기 전에 얼른 앉아!|Bori, we’ve saved you a seat all along. Sit before the bread gets cold!|Бори, мы всегда берегли для тебя место. Садись, пока не остыло!',
 shelf:'창가에 놓인 추억을 눌러 보세요.|Touch a keepsake on the sill.|Коснись сувенира на окне.',
 return:'가게로 돌아가기|Back to the bakery|В пекарню',empty:'두 사람의 첫 한입과 편지가 이 창가에 남아요.|Their first bites and letters will live here.|Здесь будут их письма и первые впечатления.',
 pause:'오븐은 잠시 쉬고 있어요.|The oven is paused.|Печь на паузе.',continue:'계속하기|Continue|Продолжить',
 noSave:'저장 공간을 확인해 주세요. 지금은 이 창에서만 진행돼요.|Storage unavailable. Keep this tab open.|Память недоступна. Не закрывай вкладку.',
 memory0:'막차의 봉투|Last train|Поезд',memory1:'첫차 표|Bus ticket|Билет',memory2:'보리의 자리|Bori’s seat|Стул Бори',
 heard:'첫 한입 듣기|Hear the bite|Послушать',done:'마지막 식탁 보기|Our table|Наш стол',returnTitle:'표지로|Title|В начало',
 replay:'이 저녁 다시 굽기|Revisit this evening|Повторить вечер',paused:'잠깐 쉬는 중|Taking a break|Перерыв',
 note:'처음 부탁|Original request|Первая просьба',openLetter:'아침 편지|Morning mail|Утренняя почта',
 peel:'바삭한 끝 나누기|Break off the tips|Отломить края',width:'한 손에 쏙|Small enough|На одну лапку',homemade:'보리가 구운 빵|Bori’s bake|Пекарня Бори',
 a0:'바삭! 언니한테 이 소리 들려주려고 녹음했어요.|Crunch! I recorded that for my sister.|Хрусть! Запишу этот звук для сестры.',
 a1:'어? 입안에서 사르르 녹네요. 언니가 좋아할 맛인데!|Oh, that melts away. My sister would love this!|Ой, тает во рту. Сестре понравится!',
 a2:'모서리가 좀 쌉싸름해요. 따뜻한 우유도 한 잔 주실래요?|The edge is a little bitter. Could I have some milk?|Краешек горчит. Можно молока?',
 b0:'한 손으로 쏙! 버스 손잡이도 잡을 수 있겠어요.|Fits in one paw! I can hold on to the rail.|Как раз на одну лапку! Могу держаться за поручень.',
 b1:'앗, 가방을 내려놓고 두 손으로 먹어야겠어요.|Oh! I need both paws for this one.|Ой! Придётся держать обеими лапками.',
 c0:'음, 구름 같아요. 자, 남은 한 접시는… 보리 네 거야.|Soft as a cloud. That other plate… is yours, Bori.|Как облачко. А вторая тарелка… твоя, Бори.',
 c1:'바삭! 이 소리, 보리가 참 좋아하는데. 자, 같이 먹자.|Crunch! Bori, I know you love that sound. Join me.|Хрусть! Бори, ты же любишь этот звук. Давай вместе.'
}
const mail=[
 {
 perfect:'토리가 보내 준 소리를 들으며 먹었어요. 내 빵은 조용했는데, 꼭 마주 앉아 먹는 것 같았죠. 봉투에 우리 둘을 그려 봤어요. — 봄이|I listened to Tori’s crunch while I ate. Mine was quiet, but it felt like we were together. I drew us on the bag. — Bomi|Я слушала хруст Тори. Моя выпечка была мягкой, но будто мы рядом. Я нарисовала нас на пакете. — Боми',
 swap:'집 앞에서 한입씩 바꿔 먹었어요. 딱 서로 원하던 맛이라 웃음이 났죠. 다음엔 제 봉투에 달을 그려 줄래요? — 봄이|We traded bites at the door. Each had exactly what the other wanted! Put a moon on my bag next time? — Bomi|Мы поменялись у двери. Каждой досталось то, о чём мечтала! Нарисуете луну на моём пакете? — Боми',
 crisp:'막차에서 한입 베어 무니 옆자리 귀가 쫑긋! 나머지는 아침에 토리랑 우유에 콕 찍어 먹었어요. — 봄이|A single crunch and the ears next to me perked up! We dipped the rest in milk at breakfast. — Bomi|Хрустнула, и ушки соседа встали торчком! Остатки утром макали в молоко с Тори. — Боми',
 soft:'토리가 우유에 찍자마자 반쪽이 퐁당! 제 건 기차에서 소리 없이 다 먹었어요. 다음엔 동생 것만 좀 더 구워 주세요. — 봄이|Tori lost half of hers in the milk! Mine was quiet on the train. A little crisper for her next time. — Bomi|Половинка Тори утонула в молоке! В поезде я ела тихо. В следующий раз её порцию подрумяньте. — Боми'
 },
 {
 perfect:'봉투 틈으로 고소한 냄새가 솔솔! 마지막 편지를 넣고 깨물었더니 아직도 바삭했어요. 첫차 표에 답장을 써요. — 우체부|The bag smelled lovely. My last letter delivered, I took a bite. Still crisp! Writing on our bus ticket. — Doto|Из пакета так вкусно пахло! Разнёс всю почту, а корочка ещё хрустит. Пишу на билете. — Почтальон',
 mist:'봉투를 열자 김이 모락모락. 축축해진 빵은 집에 와서 다시 구웠어요. 다음엔 입구를 열어 둘래요. — 우체부|Steam in the bag! I toasted it again at home. Let’s leave the bag ajar next time. — Doto|В пакете был пар! Пришлось подсушить дома. В следующий раз оставим пакет открытым. — Почтальон',
 wide:'다람이가 두 손으로 빵을 잡느라 첫차를 놓쳤어요. 덕분에 다음 차까지 같이 나눠 먹었죠. — 우체부|Dash needed both paws and missed the bus. So we shared breakfast until the next one. — Doto|Рыжик держал завтрак обеими лапками и опоздал. Пока ждали следующий автобус, поели вместе. — Почтальон',
 soft:'봉투를 살짝 열어 둔 센스! 다만 제 건 조금 더 구워 주시면 골목 끝까지 바삭할 거예요. — 우체부|Good call leaving the bag open! A little more oven time for mine and it’ll stay crisp all the way. — Doto|Спасибо за открытый пакет! Ещё чуть-чуть в печи, и хруст продержится до конца пути. — Почтальон'
 },
 {
 perfect:'네가 제일 바삭한 귀퉁이를 고르는 거, 다들 알고 있었어. 그래서 오늘은 우리가 식탁을 차렸어. — 토리와 봄이|We all noticed you loved the crisp edges. So tonight we set the table for you. — Tori & Bomi|Мы знаем, как ты любишь хрустящие краешки. Сегодня мы накрыли для тебя. — Тори и Боми',
 swap:'접시를 돌려 놓으니 딱 맞았지? 내일도 네 자리는 비워 둘게. — 봄이|We switched the plates and everything fit! I’ll keep your seat tomorrow. — Bomi|Поменяли тарелки, и всё как надо! Завтра приберегу тебе место. — Боми',
 crisp:'우리 셋이 동시에 깨물자 꼭 박수 소리가 났어. 수고했어, 보리야. — 토리|When all three of us took a bite, it sounded like applause. Well done, Bori. — Tori|Мы откусили вместе, и вышли аплодисменты. Молодец, Бори. — Тори',
 soft:'바삭한 귀퉁이는 없었지만, 보리가 처음으로 우리랑 같이 앉았어. 이게 더 좋아. — 토리|No crisp corners today. But you finally sat down with us. I like that even better. — Tori|Не было хрустящих уголков. Зато ты наконец сел рядом. Это даже лучше. — Тори'
 }]
export const translate=v=>v.split('|')[language]
export function t(k){return translate(copy[k])}
export function letter(day,outcome){
 return translate(mail[day][outcome]||'진한 가장자리를 조금 떼고 나눠 먹었어요. 다음엔 짙은 갈색이 되기 전에 꺼내 볼까요?|We pulled off the bitter edges. Shall we lift them out before they go so dark next time?|Мы убрали горькие края. В другой раз достанем из печи чуть раньше?')
}
