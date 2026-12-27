(function(scope){
'use strict';
// Replayable eighth morning. Each open dialog owns its choices. No save writes.
const copy={
 "title": [
  "보리도 앉아야 아침이야",
  "Breakfast Starts When You Sit Down",
  "Завтрак начнётся, когда ты сядешь"
 ],
 "eyebrow": [
  "토리의 여덟 번째 아침",
  "Tori’s eighth morning",
  "Восьмое утро с Тори"
 ],
 "tease": [
  "오늘 첫 주문은… 빵이 아니었어요.",
  "The first order today was for something other than bread.",
  "Сегодня первым делом заказали вовсе не булочки."
 ],
 "start": [
  "봉투 열어 보기",
  "Open the bag",
  "Открыть пакет"
 ],
 "next": [
  "다음 장",
  "Turn the page",
  "Дальше"
 ],
 "again": [
  "다시 읽기",
  "Read again",
  "Ещё раз"
 ],
 "close": [
  "덮기",
  "Close",
  "Закрыть"
 ],
 "who": [
  "보리",
  "Barley",
  "Колосок"
 ],
 "tor": [
  "토리",
  "Tori",
  "Тори"
 ],
 "bom": [
  "봄이",
  "Bomi",
  "Боми"
 ],
 "both": [
  "토리와 봄이",
  "Tori and Bomi",
  "Тори и Боми"
 ],
 "end": [
  "다음 날 아침",
  "The next morning",
  "На следующее утро"
 ],
 "h1": [
  "내가 먼저 왔는데?",
  "Someone beat me here!",
  "Кто меня опередил?"
 ],
 "n1": [
  "꼭두새벽. 보리는 이웃집 문에 걸어 줄 첫 크루아상 반쪽을 챙겼어요. 그런데 빵집 문고리엔 벌써 종이봉투 하나가 대롱대롱.",
  "At dawn, Barley split the first croissant to leave half on a neighbour’s door. But a little bag was already swinging from the bakery doorknob.",
  "На рассвете Колосок разломил первый круассан, чтобы отнести половинку соседям. А на двери пекарни уже качался бумажный пакетик."
 ],
 "d1": [
  "어라. 내 발보다 부지런한 발이 있네?",
  "Oh! Whose paws got up before mine?",
  "Ой! Чьи же лапки встали раньше моих?"
 ],
 "a1": [
  "봉투에 코를 쏙",
  "Poke my nose in",
  "Сунуть нос в пакет"
 ],
 "b1": [
  "봉투에 귀를 쫑긋",
  "Listen very closely",
  "Прислушаться"
 ],
 "r1a": [
  "코끝에 노란 꽃가루가 콕. “에… 에…” 문 뒤에서 누가 먼저 “취!” 했어요.",
  "A speck of yellow pollen tickled his nose. “Ah… ah…” Someone behind the door beat him to the “CHOO!”",
  "На нос села пылинка жёлтой пыльцы. «А-а…» Из-за двери раньше него донеслось «ПЧХИ!»"
 ],
 "r1b": [
  "바스락. 종이 너머로 소곤소곤. “언니, 내 귀 보여?” “응. 양쪽 다.”",
  "Rustle, rustle. A whisper came through the paper. “Bomi, can you see my ears?” “Yes. Both of them.”",
  "Шур-шур. Сквозь бумагу донёсся шёпот. «Боми, ушки видны?» «Ага. Оба»."
 ],
 "h2": [
  "포장은 안 돼요",
  "For here, please",
  "Только здесь"
 ],
 "n2": [
  "봉투 속 주문서엔 토리 글씨로 딱 세 줄이 적혀 있었어요.",
  "Inside was an order in Tori’s little handwriting.",
  "Внутри лежал заказ. Тори вывела три строчки."
 ],
 "d2": [
  "보리 한 마리\n앞치마는 벗겨 주세요.\n포장 말고, 여기서 같이 아침 먹을 거예요.",
  "One Barley, please.\nHold the apron.\nFor here. We’re having breakfast together.",
  "Один Колосок.\nБез фартука, пожалуйста.\nНе с собой. Будем завтракать вместе!"
 ],
 "a2": [
  "“저, 꽤 비싼데요?”",
  "“I’m quite expensive.”",
  "«Я вообще-то дорогой!»"
 ],
 "b2": [
  "“오븐한테 물어볼게요.”",
  "“Let me ask the oven.”",
  "«Спрошу у печки»."
 ],
 "r2a": [
  "토리가 주머니를 탈탈 털었어요. 단추 하나, 꽃잎 두 장, 그리고… “모자란 만큼 꼭 안아 드려도 돼요?”",
  "Tori emptied her pockets. One button, two petals… “Can I pay the rest in hugs?”",
  "Тори вывернула карманы. Пуговица, два лепестка… «А если не хватит, можно я тебя обниму?»"
 ],
 "r2b": [
  "“사장님, 저 잠깐 쉬어도…” 땡! 토리가 폴짝 뛰었어요. “허락이래요! 제가 오븐 말 잘 알아요.”",
  "“Boss, could I take a little…” Ding! Tori hopped. “That’s a yes! I speak fluent oven.”",
  "«Печка, можно мне немножко…» Дзынь! Тори подпрыгнула. «Она разрешила! Я отлично говорю по-печному»."
 ],
 "h3": [
  "세 번째 의자",
  "The third chair",
  "Третий стул"
 ],
 "n3": [
  "창가엔 나란히 놓인 의자 둘. 그 사이로 봄이가 꽃집에서 쓰던 나무 상자를 낑낑 밀고 왔어요.",
  "Two chairs stood together by the window, just as the sisters had left them. Bomi nudged a wooden crate from her flower shop between them.",
  "У окна стояли два стула, которые сёстры вчера сдвинули вместе. Боми с пыхтением втиснула между ними ящик из цветочной лавки."
 ],
 "d3": [
  "보리 키에 딱 맞게 만들었는데… 귀 끝만 보여.",
  "I measured it just for you… but all I see are the tips of your ears!",
  "Я же мерила по твоему росту… Почему над столом торчат одни ушки?"
 ],
 "a3": [
  "꽃무늬 방석을 한 장 더",
  "Add a flowery cushion",
  "Подложить подушку в цветочек"
 ],
 "b3": [
  "앞치마를 폭신하게 접기",
  "Fold up my apron",
  "Сложить фартук помягче"
 ],
 "r3a": [
  "퐁! 이번엔 두 볼이 쏙 올라왔어요. “언니, 우리 화분에 보리 났다!”",
  "Boing! Two round cheeks popped up. “Bomi, look! We grew a Barley!”",
  "Прыг! Над столом появились две щёчки. «Боми, смотри! У нас вырос Колосок!»"
 ],
 "r3b": [
  "보리가 앉자 앞치마 끈이 양옆으로 삐죽. 토리가 살며시 묶어 줬어요. “포장은 안 하신다면서요…”",
  "The apron strings poked out on either side. Tori tied them in a bow. “I thought we said no wrapping…”",
  "По бокам торчали завязки. Тори связала их бантиком. «А говорили, что упаковывать не надо…»"
 ],
 "h4": [
  "잠깐만요, 금방 올게요",
  "Back in a whisker",
  "Я на секундочку"
 ],
 "n4": [
  "보리는 우유를 가지러 폴짝. 잼을 가지러 또 폴짝. 냅킨을 가지러 세 번째로 폴짝 하려는데, 토리가 주문서를 톡톡 두드렸어요.",
  "Barley hopped down for milk. Hopped down again for jam. Just as he was about to hop down for napkins, Tori tapped the little order slip.",
  "Колосок спрыгнул за молоком. Потом за вареньем. Только собрался прыгнуть за салфетками, как Тори постучала лапкой по заказу."
 ],
 "d4": [
  "저기요, 사장님. 주문한 게 자꾸 도망가요.",
  "Excuse me. My order keeps hopping away.",
  "Извините, а мой заказ всё время убегает."
 ],
 "a4": [
  "“그럼 꼬리 좀 잡아 줄래요?”",
  "“Could you hold my tail?”",
  "«Подержишь меня за хвостик?»"
 ],
 "b4": [
  "두 앞발을 식탁에 얌전히 올리기",
  "Rest both paws on the table",
  "Сложить лапки на столе"
 ],
 "r4a": [
  "토리가 뒤를 빼꼼 봤어요. “…어디요?” 결국 꼬리 대신 보리의 앞발을 꼭 잡았어요.",
  "Tori peeked behind him. “…Where is it?” She took his paw instead.",
  "Тори заглянула ему за спину. «…А где он?» И крепко взяла Колоска за лапку."
 ],
 "r4b": [
  "토리가 그 위에 앞발 하나를 포갰어요. 봄이도 하나. 보리는 제일 아래에서 발가락만 꼬물꼬물.",
  "Tori laid a paw on top. Bomi added hers. At the bottom of the pile, Barley gave his toes a tiny wiggle.",
  "Сверху легла лапка Тори. Потом лапка Боми. А снизу тихонько зашевелились пальчики Колоска."
 ],
 "h5": [
  "바삭한 양쪽 끝",
  "Two crispy tips",
  "Два хрустящих кончика"
 ],
 "n5": [
  "토리가 새 크루아상의 바삭한 끝을 톡 떼어 보리 접시에 올렸어요. 봄이도 반대쪽 끝을 톡. 두 조각을 붙였더니 하트가 됐어요.",
  "Tori snapped off one crisp tip of a fresh croissant and put it on Barley’s plate. Bomi added the other. Together the two tips made a heart.",
  "Тори отломила хрустящий кончик свежего круассана и положила Колоску на тарелку. Боми добавила второй. Получилось сердечко."
 ],
 "d5": [
  "맨날 반쪽씩 나눠 줬잖아. 양쪽 끝을 한 번에 먹어 본 적 있어?",
  "You always give half away. Have you ever had both crispy tips at once?",
  "Ты всегда отдаёшь половинку. А оба кончика сразу ты хоть раз пробовал?"
 ],
 "a5": [
  "왼쪽 볼에 하나, 오른쪽 볼에 하나",
  "One in each cheek",
  "По кусочку за каждую щёку"
 ],
 "b5": [
  "우유에 콕 찍어 한입에 냠",
  "Dip them both in milk",
  "Обмакнуть оба в молоко"
 ],
 "r5a": [
  "“어때요?” 보리가 대답했어요. “마시떠.” 왼쪽 볼이 한 박자 늦게 덧붙였어요. “요.”",
  "“Well?” “Deli…” said Barley. A moment later his left cheek added, “…cious.”",
  "«Ну как?» — «Вкуфно», — сказал Колосок. Левая щёчка чуть погодя добавила «Офень»."
 ],
 "r5b": [
  "보리가 고개를 들자 우유 콧수염이 짠. 토리와 봄이도 코를 콕 담갔어요. 아침 사진을 찍고 보니 꼬마 할아버지가 셋이에요.",
  "Barley looked up with a milk moustache. Both sisters dipped their noses in too. Three little grandpas in today’s breakfast photo.",
  "Под носом у Колоска выросли молочные усы. Сёстры тоже окунули носики в молоко. На утреннем снимке целых три дедушки."
 ],
 "h6": [
  "계산은 다 됐어요",
  "All paid up",
  "Уже оплачено"
 ],
 "n6a": [
  "토리가 단추와 꽃잎을 다시 주머니에 넣었어요. 그리고 아까 모자랐던 만큼, 두 팔을 쭉 벌려 보리를 꼬옥 안았어요.",
  "Tori put the button and petals back in her pocket. Then she stretched her arms wide and paid the rest in one long hug.",
  "Тори убрала пуговицу и лепестки в карман. Потом широко раскинула лапки и расплатилась долгим объятием."
 ],
 "n6b": [
  "오븐이 식으며 작게 딱, 딱, 딱. 토리가 귀를 기울였어요. “통역해 드릴게요. 설거지도 우리한테 맡기래요.”",
  "Tick, tick, tick went the cooling oven. Tori tilted an ear. “I’ll translate. It says we’re doing the dishes, too.”",
  "Остывая, печка тихонько щёлкнула три раза. Тори наклонила ухо. «Перевожу. Посуду тоже моем мы»."
 ],
 "d6": [
  "나… 맨날 따뜻할 때 드시라고 했는데. 갓 구운 내 빵은 이런 맛이구나.",
  "I always tell everyone to eat it while it’s warm. So this is what my bread tastes like fresh out of the oven.",
  "Я всем говорю, что надо есть, пока тёплое. Вот, значит, какой у меня хлеб прямо из печки."
 ],
 "soft": [
  "봄이가 웃었어요. “그러니까 내일도 꼭 앉아. 보리도 앉아야 아침이야.” 유리창에 동그란 입김 세 개가 나란히 피었어요.",
  "Bomi smiled. “Same seat tomorrow, Barley. Breakfast doesn’t start till you sit down.” Three little clouds of breath bloomed side by side on the window.",
  "Боми улыбнулась. «Завтра садись сюда же, Колосок. Без тебя и завтрак не завтрак». На стекле рядышком расцвели три облачка от дыхания."
 ],
 "h7": [
  "내일은 몇 시에 열어요?",
  "What time do you open tomorrow?",
  "А завтра во сколько откроетесь?"
 ],
 "n7": [
  "봄이가 꽃다발에 매다는 작은 종이표를 꺼냈어요. 뒷면에는 ‘빵집 여는 시간’이라고 쓰여 있었어요.",
  "Bomi took out a little tag from a bouquet. On the back she’d written “Bakery hours”.",
  "Боми достала бирку от букета. На обороте она написала «Часы работы пекарни»."
 ],
 "d7": [
  "사장님, 여기 몇 시라고 쓸까요?",
  "What time shall I put down, chef?",
  "Что здесь написать, пекарь?"
 ],
 "a7": [
  "“셋이 다 먹고 나서요.”",
  "“After all three of us finish.”",
  "«Когда мы втроём позавтракаем»."
 ],
 "b7": [
  "“내일은 손님도 같이 먹어요.”",
  "“Let’s invite our first guest.”",
  "«Позовём и первого гостя»."
 ],
 "ha": [
  "아침 먹는 중",
  "Out to breakfast",
  "Мы завтракаем"
 ],
 "hb": [
  "의자 하나 더",
  "Room for one more",
  "Ещё один стул"
 ],
 "fa": [
  "문에 작은 팻말이 걸렸어요. “아침 먹는 중. 볼이 홀쭉해지면 열어요.” 토리가 보리의 볼을 힐끗 보더니, 아주 작은 글씨로 한 줄 더 썼어요.",
  "A sign went up. “Having breakfast. Open when our cheeks are empty.” Tori glanced at Barley’s cheeks and added a line in very small letters.",
  "На двери появилась табличка. «Завтракаем. Откроемся, когда опустеют щёчки». Тори посмотрела на Колоска и мелко приписала внизу."
 ],
 "qa": [
  "조금 오래 걸릴 수도 있어요.",
  "This might take a while.",
  "Возможно, придётся подождать."
 ],
 "fb": [
  "첫 손님은 새벽 청소를 마친 아주머니였어요. 빗자루를 어디에 둘까 망설이시자, 토리가 작은 의자를 하나 더 끌고 왔어요.",
  "Their first guest was the cleaner, just off her dawn shift. As she looked for somewhere to put her broom, Tori fetched one more little chair.",
  "Первой пришла уборщица после утренней смены. Она оглянулась, куда бы поставить метлу. Тори притащила ещё один стульчик."
 ],
 "qb": [
  "빗자루도 밤새 서 있었잖아요.",
  "The broom’s been on its feet all night, too.",
  "Метла ведь тоже всю ночь на ногах!"
 ],
 "extra": [
  "봉투를 뒤집어 보기",
  "Turn the bag over",
  "Перевернуть пакет"
 ],
 "back": [
  "봉투 뒷면에 남은 쪽지",
  "A note on the back",
  "Записка на обороте"
 ],
 "pa": [
  "추신. 내일 재채기는 보리 차례예요. 오늘은 제가 먼저 해 버려서 미안해요.",
  "P.S. You can have tomorrow’s sneeze. Sorry I stole yours today.",
  "P. S. Завтра чихать твоя очередь. Прости, что сегодня я тебя опередила."
 ],
 "pb": [
  "추신. 내일은 귀까지 다 숨길 거예요. 혹시 보여도 한 번만 더 찾아 주세요.",
  "P.S. Tomorrow I’m hiding my ears too. Even if you spot them, keep looking for a little bit, okay?",
  "P. S. Завтра я и ушки спрячу. Даже если заметишь, поищи меня ещё чуточку, ладно?"
 ],
 "sig": [
  "첫 손님 토리가",
  "Your very first customer, Tori",
  "Твоя первая гостья Тори"
 ],
 "label": [
  "여덟 번째 아침 · 보리도 앉아야 아침이야",
  "Morning eight · A seat for Barley",
  "Восьмое утро · Место для Колоска"
 ],
 "book": [
  "이야기 읽기",
  "Read the story",
  "Читать"
 ],
 "note6a": [
  "보리가 꽃무늬 방석에 폭 파묻혔어요.",
  "Barley sank a little deeper into the flowery cushion.",
  "Колосок поглубже устроился на подушке в цветочек."
 ],
 "note6b": [
  "앞치마 리본 한쪽이 살랑 흔들렸어요.",
  "One end of the apron bow gave a little flutter.",
  "Кончик бантика на фартуке тихонько качнулся."
 ],
 "promise0": [
  "어제 토리가 편지에 썼어요. “다음엔 네 자리도 비워 둘게요.”",
  "Yesterday Tori wrote, “We’ll save you a seat.”",
  "Вчера Тори написала «Оставим место и тебе»."
 ],
 "promise1": [
  "어제 봄이가 봉투에 그린 세 친구. 오늘은 그 그림에서 빵 냄새가 나요.",
  "Yesterday Bomi drew all three friends on a paper bag. Today the picture smells of warm bread.",
  "Вчера Боми нарисовала всех троих на пакете. А сегодня от рисунка пахнет тёплым хлебом."
 ]
};
const src={
 "barley": "assets/v50/hamsters/0/idle.webp",
 "joy": "assets/v50/hamsters/0/celebrate.webp",
 "tori": "assets/v50/customers/0.webp",
 "happy": "assets/guests/0.webp",
 "bomi": "assets/guests/27-hello.webp",
 "flowers": "assets/guests/27-joy.webp",
 "door": "assets/shop/entry.webp",
 "room": "assets/shop/tier-1.webp",
 "bread": "assets/v50/breads/0.webp",
 "gift": "assets/shop/parcel.webp"
};
const css=`
:host{display:block;width:100%;font:500 16px/1.6 var(--game-font,system-ui),sans-serif;color:#532e23;letter-spacing:0;text-align:left}
*{box-sizing:border-box}h1,p,figure,blockquote{margin:0}button,select{cursor:pointer;font:inherit;color:inherit;touch-action:manipulation}button{border:0;position:relative}button:focus-visible,select:focus-visible{outline:3px solid #208267;outline-offset:2px}
main{display:flex;flex-direction:column;max-height:96vh;max-height:96dvh;max-width:445px;margin:auto;background:#fffaf0;border:1px solid #edcfaa;box-shadow:0 18px 54px #6a331b24;border-radius:27px;overflow:auto;overscroll-behavior:contain;word-break:keep-all;overflow-wrap:anywhere}
.top,footer,header{display:flex;align-items:center;justify-content:space-between;gap:8px}
.top{padding:12px 16px 10px;color:#36594e;background:#fff6dd}
.top b{font:800 11px/1.45 system-ui;letter-spacing:1.1px;text-wrap:balance}.top b:before{content:'♥';font-size:15px;color:#d4584b;margin-right:6px}
select,.x{background:#fffaf1;border:1px solid #dfc79f;color:#74462b;font-size:13px;font-weight:750;border-radius:18px;padding:5px 8px;min-height:44px}
.x{min-width:44px;font-size:22px;line-height:1}select{margin-left:auto;font-size:16px;max-width:38%}
.top,.story{flex:none}figure{min-height:112px;height:clamp(150px,30svh,266px);position:relative;overflow:hidden;background:linear-gradient(#ffe6bd,#df9967)}
figure img{position:absolute;bottom:5%;height:86%;object-fit:contain;max-width:72%;left:50%;transform:translateX(-50%);filter:drop-shadow(0 6px 5px #6d382b44)}
figure .bg{filter:none;object-fit:cover;bottom:0;width:100%;height:100%;max-width:none;object-position:50% 58%}
figure .l{left:23%;height:73%;bottom:9%}figure .r{left:77%;height:75%;bottom:9%}figure .m{height:82%;bottom:3%}
figure .l2{left:32%;height:83%}figure .r2{left:68%;height:79%}
figure .prop{left:74%;height:39%;bottom:4%}
.story{padding:17px 22px 22px}
header{color:#a45033;font-size:13px;font-weight:800;line-height:1.25;margin-bottom:9px}
header small{color:#826049;font-size:12px;white-space:nowrap;font-variant-numeric:tabular-nums}
h1{font-size:clamp(21px,5.9vw,27px);line-height:1.32;letter-spacing:-.035em;margin-bottom:11px;font-weight:850;outline:none}
[lang=ru],[lang=en]{word-break:normal}
p{font-size:16px;line-height:1.63;white-space:pre-line}
blockquote{padding:12px 15px 13px;border-radius:5px 19px 19px 19px;background:#f7edd9;margin:14px 0 2px;font-size:17px;line-height:1.55;white-space:pre-line;font-weight:700}
blockquote b{display:block;font-size:13px;margin:0 0 4px;color:#9d4835}
aside{padding:16px 4px 3px;color:#655137;font-size:15px}
footer{margin-top:19px;align-items:stretch;flex-direction:column}
.go,.choice{min-height:46px;border-radius:15px;font-size:16px;font-weight:750;line-height:1.42;padding:12px 14px}
.go{color:#fff9ed;background:#226353;box-shadow:inset 0 -3px #0c403433}
.choice{color:#75331e;background:#ffedcf;border:1px solid #edc28f;text-align:left;padding-left:33px}
.choice:before{content:'♥';position:absolute;left:11px;top:50%;transform:translateY(-50%);color:#c45342;font-size:13px}
button:active{filter:brightness(.92)}button:hover{outline:2px solid #ba784f;outline-offset:-2px}
@media(max-width:370px),(max-height:705px){.story{padding:10px 15px 13px}header{margin-bottom:6px}aside{padding:10px 0 0;font-size:14px;line-height:1.45}figure{height:clamp(123px,25svh,173px)}.top{padding:7px 14px}p,blockquote{font-size:15px;line-height:1.45}footer{margin-top:10px}.go,.choice{font-size:15px;padding-block:9px}h1{font-size:21px;margin-bottom:7px}blockquote{margin-top:7px;padding:7px 11px}}
`;
const langNames=['한국어','English','Русский'];
const speakers=['','who','tor','bom','tor','bom','who','bom'];
const stage=[['tori','bomi','barley'],['barley','gift'],['tori','gift'],['bomi','barley'],['happy','barley'],['barley','bread'],['happy','flowers','barley'],['flowers','barley']];
function view(i,p){
 if(i===0)return ['title','tease',null,null,stage[0]];
 if(i===8)return ['h'+p[7],'f'+p[7],'tor','q'+p[7],p[7]==='a'?['happy','flowers','joy']:['flowers','happy']];
 if(i===9)return ['back','p'+p[1],null,null,['happy']];
 if(p[i])return ['h'+i,'r'+i+p[i],null,null,i===5?['joy']:i===3?['flowers','barley']:['happy','barley']];
 return ['h'+i,i===6?'n6'+p[2]:'n'+i,speakers[i],'d'+i,stage[i]];
}
function mount(host,initial,onClose,previous){
 const root=host.shadowRoot||host.attachShadow({mode:'open'});
 let page=0,picks={},lang=[0,1,2].includes(initial)?initial:0;
 const txt=k=>copy[k][lang];
 function el(tag,cls,text){
  const n=document.createElement(tag);
  if(cls)n.className=cls;
  if(text!=null)n.textContent=text;
  return n;
 }
 const cssEl=el('style','',css);
 function draw(focus=true){
  const [title,narr,who,line,cast]=view(page,picks);
  const card=el('main');card.lang=['ko','en','ru'][lang];card.setAttribute('aria-label',txt('title'));
  const nav=el('div','top'),select=el('select');
  select.setAttribute('aria-label','언어 / Language / Язык');
  langNames.forEach((name,n)=>select.add(new Option(name,n,false,n===lang)));
  select.onchange=()=>{lang=Number(select.value);draw(false);root.querySelector('select').focus({preventScroll:true})};
  nav.append(el('b','','LITTLE HAMSTER BAKERY'),select);
  const close=el('button','x','×');close.type='button';close.setAttribute('aria-label',txt('close'));close.onclick=onClose;nav.append(close);
  const art=el('figure');
  function pic(key,cls){
   const img=el('img',cls);img.alt='';img.src=src[key];img.onerror=()=>img.remove();art.append(img);
  }
  pic(page===1?'door':'room','bg');
  cast.forEach((key,n)=>pic(key,cast.length===3?['l','r','m'][n]:cast.length===1?'solo':cast[1]==='bread'||cast[1]==='gift'?['l2','prop'][n]:['l2','r2'][n]));
  const text=el('section','story'),top=el('header');
  top.append(el('span','',page===8?txt('end'):txt('eyebrow')),el('small','',page===0?'♥':page<8?page+' / 7':'♥ ♥ ♥'));
  const h=el('h1','',txt(title));h.tabIndex=-1;
  text.append(top,h,el('p','',txt(narr)));
  if(page===0&&(previous===0||previous===1))text.append(el('aside','',txt('promise'+previous)));
  if(who){const q=el('blockquote');q.append(el('b','',txt(who)),document.createTextNode(txt(line)));text.append(q)}
  if(page===6)text.append(el('aside','',txt('note6'+picks[3])+' '+txt('soft')));
  if(page===9)text.append(el('aside','',txt('sig')));
  const actions=el('footer');
  function act(k,fn,style='go'){
   const b=el('button',style,txt(k));b.type='button';b.dataset.key=k;b.onclick=()=>{if(!b.isConnected)return;fn();draw()};actions.append(b);
  }
  if(page===9)act('again',()=>{page=0;picks={}});
  else if([1,2,3,4,5,7].includes(page)&&!picks[page]){
   for(const key of ['a','b'])act(key+page,()=>{picks[page]=key;if(page===7)page=8},'choice');
  }else act(page===0?'start':page===8?'extra':'next',()=>page++);
  text.append(actions);card.append(nav,art,text);root.replaceChildren(cssEl,card);
  if(focus){h.focus({preventScroll:true});host.parentElement.scrollTop=0}
 }
 draw(false)
}
function addToAlbum(parent,lang,previous=null){
 const open=document.createElement('button');open.type='button';open.className='quiet breakfastOpen';open.setAttribute('aria-haspopup','dialog');
 open.style.cssText='display:block;width:100%;min-height:46px;height:auto;margin:2px 0 14px;padding:10px 12px;border-radius:14px;background:#26634f;color:#fff9ed;white-space:normal;line-height:1.45';
 open.textContent=copy.label[lang]||copy.label[0];
 open.onclick=()=>{
  const dialog=document.createElement('dialog'),host=document.createElement('div');
  dialog.className='breakfastStory';
  dialog.style.cssText='box-shadow:0 14px 50px #54362050;overscroll-behavior:contain;width:min(94vw,445px);max-width:94vw;max-height:96vh;max-height:96dvh;background:#fffaf0;padding:0;margin:auto;overflow:auto;border:0;border-radius:27px;color:#532e23';
  dialog.setAttribute('aria-label',open.textContent);dialog.append(host);
  dialog.addEventListener('close',()=>{dialog.remove();if(open.isConnected)open.focus({preventScroll:true})},{once:true});
  document.body.append(dialog);mount(host,lang,()=>dialog.close(),previous);dialog.showModal();
  host.shadowRoot.querySelector('h1').focus({preventScroll:true});
 };
 parent.append(open)
}
scope.BakeryBreakfast={addToAlbum};
})(window);
