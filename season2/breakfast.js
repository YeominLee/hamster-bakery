(function(scope){
'use strict';
// Self-contained story reader. The game owns unlock and first-visit state.
const copy={
 "retry": ["그림 다시 받기","Reload picture","Загрузить снова"],
 "title": [
  "보리도 앉아야 아침이야",
  "Breakfast Starts When You Sit Down",
  "Завтрак начнётся, когда ты сядешь"
 ],
 "eyebrow": [
  "토리와 봄이의 아침 초대",
  "Tori and Bomi’s invitation",
  "Приглашение Тори и Боми"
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
  "새벽부터 이웃집에 빵을 나누러 가던 보리. 문 앞에 분홍 상자가 놓여 있어요. 리본 사이엔 종이봉투가 쏙!",
  "At dawn, Barley set off to share a croissant. On the doorstep sat a pink box with a paper bag tucked under the bow.",
  "На рассвете Колосок нёс соседям круассан. А у двери — розовая коробка! Под бантиком спрятан бумажный пакетик."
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
  "By the window, Bomi squeezed a wooden crate from her flower shop between two chairs.",
  "У окна два стула. Боми, пыхтя, втиснула между ними ящик из цветочной лавки."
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
  "앞발 하나를 식탁에 얌전히 올리기",
  "Rest one paw on the table",
  "Положить лапку на стол"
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
  "Tori pocketed the button and petals. She paid the rest in one long hug.",
  "Тори спрятала пуговицу и лепестки. А в счёт остатка крепко обняла Колоска."
 ],
 "n6b": [
  "오븐이 식으며 작게 딱, 딱, 딱. 토리가 귀를 기울였어요. “통역해 드릴게요. 설거지도 우리한테 맡기래요.”",
  "The oven ticked. Tori listened. “It says we’re doing the dishes, too.”",
  "Печка щёлкнула. Тори навострила уши. «Перевожу. Посуду тоже моем мы!»"
 ],
 "d6": [
  "나… 맨날 따뜻할 때 드시라고 했는데. 갓 구운 내 빵은 이런 맛이구나.",
  "I always say, “Eat it warm!” So this is how my bread tastes fresh from the oven.",
  "Я всем твержу «Ешьте тёплым!» Вот он какой, мой хлеб из печки…"
 ],
 "soft": [
  "봄이가 웃었어요. “그러니까 내일도 꼭 앉아. 보리도 앉아야 아침이야.” 유리창에 동그란 입김 세 개가 나란히 피었어요.",
  "“See you here tomorrow, Barley. Breakfast starts when you sit down.” Three little puffs misted the window.",
  "«Завтра садись с нами. Без тебя и завтрак не завтрак!» На стекле расцвели три облачка."
 ],
 "h7": [
  "내일은 몇 시에 열어요?",
  "What time do you open tomorrow?",
  "А завтра во сколько откроетесь?"
 ],
 "n7": [
  "봄이가 ‘빵집 여는 시간’이라고 적힌 꽃다발 꼬리표를 꺼냈어요. 그러고는 장난스레 허리를 꾸벅 숙였어요.",
  "Bomi held up a flower tag marked “Bakery hours” and gave a playful bow.",
  "Боми показала бирку от букета с надписью «Часы работы пекарни» и шутливо поклонилась."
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
 "sketch4a": [
  "꼭 잡은 두 앞발 옆에",
  "Beside two paws holding hands,",
  "Рядом с двумя лапками, взявшимися за руки,"
 ],
 "sketch4b": [
  "포개진 세 앞발 옆에",
  "Beside three stacked paws,",
  "Рядом с тремя лапками одна на другой"
 ],
 "sketch5a": [
  "볼이 빵빵한 보리 그림이 있어요.",
  "a sketch of Barley with puffed cheeks.",
  "нарисован Колосок с полными щёчками."
 ],
 "sketch5b": [
  "우유 콧수염을 단 보리 그림이 있어요.",
  "a sketch of Barley with a milk moustache.",
  "нарисован Колосок с молочными усами."
 ],
 "sig": [
  "첫 손님 토리가",
  "Your very first customer, Tori",
  "Твоя первая гостья Тори"
 ],
 "invitation": [
  "봉투에 토끼 발자국 두 쌍이 찍혀 있어요. 토리와 언니 봄이가 다녀갔나 봐요.",
  "Two sets of bunny prints on the bag! Tori and her big sister Bomi must have stopped by.",
  "На пакете два ряда заячьих следов. Наверное, заходили Тори и её старшая сестра Боми."
 ],
 "later": [
  "나중에 앨범에서 읽기",
  "Read later in the album",
  "Прочитать позже в альбоме"
 ],
 "done": [
  "이야기 덮기",
  "Close the story",
  "Закрыть историю"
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
  "토리의 마지막 편지엔 이렇게 쓰여 있었어요. “다음엔 네 자리도 비워 둘게요.”",
  "In her last letter, Tori wrote, “We’ll save you a seat.”",
  "В последнем письме Тори написала «Оставим место и тебе»."
 ],
 "promise1": [
  "봄이가 봉투에 그린 세 친구. 오늘은 그 그림에서 빵 냄새가 나요.",
  "Bomi drew all three friends on a paper bag. Today the picture smells of warm bread.",
  "Боми нарисовала всех троих на пакете. А сегодня от рисунка пахнет тёплым хлебом."
 ]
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
.top,.story{flex:none}figure{min-height:112px;height:clamp(150px,30svh,266px);position:relative;overflow:hidden;isolation:isolate;background:#edcfaa}
figure:before,.sheet:before{content:'';position:absolute;inset:0;background:var(--preview) center/cover no-repeat;filter:blur(9px);transform:scale(1.1)}
.sheet{position:absolute;inset:0}
.sheet:before{background-size:contain;filter:blur(3px);transform:none}
figure .bg{position:absolute;inset:0;object-fit:contain;width:100%;height:100%;visibility:hidden}
figure.painted .bg{visibility:visible}
figure.painted .sheet:before{display:none}
figure .retry{z-index:1;position:absolute;bottom:6px;left:50%;transform:translateX(-50%);min-height:44px;padding:6px 16px;border-radius:16px;background:#fff9ed;color:#26634f;white-space:nowrap;font-weight:750}
figure.note{background:repeating-linear-gradient(90deg,#be663415 0 12px,transparent 12px 24px),repeating-linear-gradient(#be663415 0 12px,transparent 12px 24px),#ffedce}
figure.note:before{display:none}
.note .sheet{left:4%;top:50%;width:40%;aspect-ratio:3/2;bottom:auto;transform:translateY(-50%) rotate(-7deg);border:4px solid #fffdfa;box-shadow:0 4px 8px #75350e42}
.note .bg{object-fit:cover}
.sign{position:absolute;left:50%;top:6%;transform:translateX(-50%) rotate(-3deg);padding:4px 12px;border:2px solid #a76736;outline:1px solid #f9d08e;border-radius:7px;box-shadow:0 3px 6px #65260455,inset 0 0 0 1px #ffda92;background:linear-gradient(#35705c,#224e40);color:#fff8d9;font-size:clamp(12px,1.8svh,15px);font-weight:800;white-space:nowrap;line-height:1.25}
.sign:before,.sign:after{content:'';position:absolute;width:2px;background:#dbaf67;bottom:90%;height:30px;left:13%}
.sign:after{left:87%}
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
.keepsake{position:absolute;top:20%;right:5%;width:54%;height:62%;transform:rotate(4deg);padding:5px;background:repeating-linear-gradient(0deg,#fbda9d24 0 1px,transparent 1px 4px),#fff1ce;border:3px double #ba855a99;border-radius:5px;box-shadow:0 4px 9px #73330c65}
.sketch{margin-top:6px;font-size:14px;line-height:1.35;color:#855138}
.finish{background:transparent;color:#75452b;font-size:15px;font-weight:700;min-height:44px}
.go,.choice{min-height:46px;border-radius:15px;font-size:16px;font-weight:750;line-height:1.42;padding:12px 14px}
.go{color:#fff9ed;background:#226353;box-shadow:inset 0 -3px #0c403433}
.choice{color:#75331e;background:#ffedcf;border:1px solid #edc28f;text-align:left;padding-left:33px}
.choice:before{content:'♥';position:absolute;left:11px;top:50%;transform:translateY(-50%);color:#c45342;font-size:13px}
button:active{filter:brightness(.92)}button:hover{outline:2px solid #ba784f;outline-offset:-2px}
@media(max-width:370px),(max-height:705px){.story{padding:10px 15px 13px}header{margin-bottom:6px}aside{padding:10px 0 0;font-size:14px;line-height:1.45}figure{height:clamp(123px,25svh,173px)}.top{padding:7px 14px}p,blockquote{font-size:15px;line-height:1.45}footer{margin-top:10px}.go,.choice{font-size:15px;padding-block:9px}h1{font-size:21px;margin-bottom:7px}blockquote{margin-top:7px;padding:7px 11px}}
@media(max-height:610px){
 .top{padding:4px 10px}.top b{font-size:10px;letter-spacing:.6px}
 figure{min-height:95px;height:24svh}
 .story{padding:8px 12px 10px}header{margin-bottom:3px}h1{font-size:19px;margin-bottom:5px}
 p,blockquote{font-size:15px;line-height:1.35}
 blockquote{margin:6px 0 0;padding:6px 9px}blockquote b{margin:0}
 aside{padding-top:6px;line-height:1.36}
 footer{margin-top:7px;gap:6px}.go,.choice{min-height:44px;padding-block:7px}
}
`;
const langNames=['한국어','English','Русский'];
const speakers=['','who','tor','bom','tor','bom','who','bom'];
function view(i,p){
 if(i===0)return ['title','tease'];
 if(i===8)return ['h'+p[7],'f'+p[7],'tor','q'+p[7]];
 if(i===9)return ['back','p'+p[1]];
 if(p[i])return ['h'+i,'r'+i+p[i]];
 return ['h'+i,i===6?'n6'+p[2]:'n'+i,speakers[i],'d'+i];
}
// Tori's little keepsake changes with two independent choices, without fetching four pictures.
function keepsake(stacked,milk){
 const card=document.createElementNS('http://www.w3.org/2000/svg','svg')
 card.setAttribute('viewBox','0 0 224 124')
 card.setAttribute('class','keepsake')
 card.setAttribute('aria-hidden','true') // Captioned in the reader's current language.
 const paw=(pose,fur)=>'<g transform="'+pose+'">'+
  '<path fill="'+fur+'" d="M5 -9Q-5 0 5 10Q14 12 23 10C29 20 49 20 50 12Q61 12 60 5Q69 -2 60 -7Q58 -16 48 -13Q35 -21 23 -10Z"/>'+
  '<g fill="#d56a59" stroke="none"><ellipse cx="36" cy="0" rx="8" ry="7"/><circle cx="48" cy="-8" r="3.8"/><circle cx="54" cy="0" r="4"/><circle cx="48" cy="8" r="3.8"/></g></g>'
 const paws=stacked?
  paw('translate(16 91) rotate(5)','#ffba60')+
  paw('translate(97 65) rotate(-7) scale(-1 1)','#fff4cf')+
  paw('translate(12 38) rotate(10)','#ffd1b9'):
  '<path fill="#f6af61" d="M15 50L35 57Q45 42 53 57L65 66Q72 80 52 82L38 76L16 69Z"/>'+
  '<path fill="#ffedd6" d="M90 46L71 53Q60 48 55 55L44 66Q42 78 54 73L66 66L73 71L91 62Z"/>'+
  '<path d="M47 63l6 4M52 58l6 5M64 67l7-6"/>'
 card.innerHTML='<g stroke="#874327" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" fill="none">'+
  paws+
  '<path fill="#e87570" stroke="none" transform="translate(0 -10)" d="M53 37Q30 21 41 16Q49 12 53 22Q62 8 69 18Q75 25 53 37Z"/>'+
  '<g transform="translate(152 61) rotate(-6)">'+
  '<path fill="#ef9961" d="M-40 -10C-61 -31 -31 -51 -19 -31Q0 -39 19 -31C33 -53 61 -28 40 -10Z"/>'+
  '<path fill="#f9ba69" d="M-38 -4Q-35 -34 0 -33Q36 -34 39 -3C60 25 30 40 0 39C-32 40 -57 23 -38 -4Z"/>'+
  (milk?'':'<path fill="#ffdfaa" d="M-38 -4C-65 -4 -65 36 -21 36M39 -3C67 -3 63 37 21 36"/>')+
  '<path fill="#fff4dc" stroke="none" d="M-36 12Q0 -6 36 12Q39 33 1 36Q-36 35 -36 12Z"/>'+
  '<path fill="#ef8799" stroke="#9d433e" stroke-width="2.2" d="M-34 -20Q-54 -39 -50 -12Q-49 -6 -34 -15Q-16 -5 -19 -25Q-21 -32 -34 -20Z"/>'+
  '<circle cx="-34" cy="-17" r="4" fill="#ffb3b2" stroke-width="2"/>'+
  '<g fill="#502e1f" stroke="none"><circle cx="-19" cy="2" r="7"/><circle cx="19" cy="2" r="7"/></g>'+
  '<g fill="white" stroke="none"><circle cx="-21" cy="0" r="2.6"/><circle cx="17" cy="0" r="2.6"/></g>'+
  '<path stroke="#502e1f" d="M-8 15q5 6 8 0q5 6 9 0"/>'+
  '<path fill="#d76a54" stroke="none" d="M-6 -19q-9 -10 2 -9l4 4q3 -9 10 -3q5 4 -10 14ZM-4 7q4 -3 9 0l-5 5Z"/>'+
  '<path stroke="#ee917a" stroke-width="7" d="M-32 11l7 1m50 0 7 -1"/>'+
  (milk?'<path fill="white" stroke="#ba855a" stroke-width="2" d="M0 13Q8 9 13 15Q18 19 25 14Q19 30 0 19Q-19 30 -25 14Q-18 19 -13 15Q-8 9 0 13Z"/>':'<path stroke="#ce7946" d="M-46 13l5 6m-1 -9 6 7M39 17l5 -6m-1 10 5 -6"/>')+
  '<path stroke="#db9634" d="M-54 -25v-11m-6 6h11M56 -26v-15m-7 8h14"/>'+
  '</g></g>'
 return card
}
// Share the revised illustration URL between the reader, album and framed shop photo.
const morningArt=key=>'assets/mornings/'+key+'.webp?v='+(key==='chair'?'bori2b':'3');
// A tiny copy of the same scene is available before any image request completes.
// Regenerate each preview as a 48 × 32 WebP at quality 54 when replacing the full scene.
const previews={"breakfast":"UklGRkACAABXRUJQVlA4IDQCAABQCgCdASowACAAPqU+mEqmI6KhuqgAwBSJagCdMwTCwAPxBnxOeqcYKwEye5XsgRyk4XVJtx+oIPwfBca4V43I/gIfPHo0ZU5OqN+i1g3FxCm0FdM7/Jp2wBwAAPzUuvmrW/u0uAaiwaP5o5pBubyFF6DjDxRVdHigzyVgtJtTcZTf2Z8B9JbNClmc3YoyxDtXVM+xGVnMugTevkZsktOn0+fy/H4NqDBRDydOxvhTSEertuQ4zAXHAca0uTwgGXMDpycZRZCavB9pK0kXHOiKo06wxryTPO7mW35eeBE+rYYeY2JUyh2RVESxxX7WOW3165d40Awk96asqLFHucLbkD+K5n6iteX/+U4dGxWWlpKvMgtd/zu1wbLrYjo1gvQPc56sPVgoVCugnhU15nXFAZ+4OBSCj7+C9xw9v1i6pGPhdvmeR8EADxTdowjIbBEniG0M9dA+Xd3KbGcD2mmSD0XvbrAJJ8JMIrmYB6FCdHKyjoz0NQXAbeLStlMcLrxoA/3BxL6VXbHO1l0aHSWpkn14ttxCjyyQjDURBYwMoUgB54FCukjHbPTiCqSDJ+tUcYMlu2GnMVoEKm6zsJkRhj9goihlFP04GOAb75D/4oKcTJ/njBoFh4a0ep7E8fELsmK5zOGOAx8iMVUY+A1xn6vWOERjUo2yp6tIlyzPszYc9WwcGtDSLxn2fcyI1vvnKSAzI9jUI3sw3+04VxqFEsue+8KCGk10tYGl04C42rYAAAA=","chair":"UklGRk4CAABXRUJQVlA4IEICAADQCQCdASowACAAPqU+mkqmIyKhuqgAwBSJagCdM09ycmcsf+0BGgmkkgIwrsCDFFSbbi+yK/unLUWXVs5IlHVZwC7grBh9vBNOPNjycSZgBCqycjpMdIAA/us5aRyuRi3rrhSYRyzt0+eLkmxM7w7tB49Gjaz6x8ruFoeujWxh9+3Sh+PII9VI98T08aAcK6ZsiNaMWs77ELjtEnr1p2uVnUk90VM29ih63nsPgbn8iFT6Iq3BQXqMGGjuT5fP0FkRIu0TH0p4WzbsCXKcWAl1E4bslw5WqYHp0w8TknbfygFe3HRa/UaVIayxFbm2VsD1QwtbaaWq26vbhjXGfKAUA/ehjuKdWCUPOz34NNNv9KqHoe4s9yerWieHAgEV9BRb4DFgbScTqyr9JVn+nfpIEZF2a5LXogEBk/QM1Te9PcntZC5oW5aoBfIo7oMaZGvSQTKRQ2Kt4aeAd/A1/4bfMGWQA3nWKoFXJp7523KWKAhBAOnO0PLT1pHEXI/itrOgsv6txycvTTEsk1k7VDaJsH2N+r6gQN5ZQIOt7qHOFO6Aiv640GMxjiiX3k126zPtdcvAX3PGrLvVQeogS1f9VyCtORpJR4aKGvjBtn9i+G5b/N1c0zWjpkqFWK3KvPMBnNbGNRPHvlSmrepLjxRy6owg6MXQQZxsM9wc8b+vGPAWnxjRz78lfuGqFnEIPM1VAcZSo4Z0oYD7SIpVinJOqmiDasDKIYRVzXnZ8Od7tS5UUi1+qos8269wTGFQWRgAAA==","cheeks":"UklGRlYCAABXRUJQVlA4IEoCAAAwCACdASowACAAAsBIJagCdMtB49IDxBPAdINVp0Db8kwVwEqYbWdQYpRVOHEMOfr875cyxXO7rHzov1bCjbZb3X+bNp6QdShrYAD+7/NALi/AS8w2+XgVuQG9dakUWYE7cldqdCrhB0PDTUEhaXjJxQJRAwTqLYi7EcOT1aHWeIFcuh4ZbaRv4xgcI4LUlgTQG3n7665E84V0quOzxy5uPB/vvHlfA12e2fBf4I4AU2nWqtWiYvpirvAV5FolClpXVrlMYuqaV2+hhQFf07PM5ABWn+Ia3fjfBGiM0QuaFE1sUlp8cg653c8fpmeQTAPAvFi26KW82M3WT2MD2EXpar7wiNUfgNJVYkn4XzMWwIsfo6CRC1iJVg/SHfDb+GmK5djsZLUZfAVdTqpC6c1OopK35/qGy1CSzjD2nIUIb9sCWDw4QLz6znUigOsfMBcuzO7o4QLmnbM05HiOntL4hF7PlNMGNmrTkJj2I4kwqxE1VBxLrtncr8feHpowWrdc5TNYiLAWQKxxg8eJyehl66fYKokCtIN2Zimu6cltfXL/oY0As8vUtQ1JZ6gZkh4c4MdYZaXS2T7a0xQrQQkD/Xe4FpPkeQRZfUWPgbX1fM5Ce5eAa8PQicgho+O/USa6EPOgWau0lT8Lp764x9r4eNwyf/TC0oWdrHtuZWQH26s9WlEzm+RAlgJUnlMBT8rZOehGquHz6j0xsFXFRgbBzaC9IXT4cOm2p1CajDQeo2aCPvCj1WG8Fjwz15DFfy6F43U/CLo9QAAA","milk":"UklGRl4CAABXRUJQVlA4IFICAADQCQCdASowACAAAsBIJbACdOUFQFSE4Z9Ce2756DTYJQD6Q7waoQIE4COBXCipNtmfadJuOoQUTYSdCCAUiImpMOWBLewlamIOpLOxKT+3TffcewSoraAA/vPdck1XR/xRk8unrN91tebaZltsYV7q/BpRh9kHj/BugOauXII5s3qqFVSw3nrBlqukkkxvnLkGR0z43EgQpKvjxnLpESNRMw7UfOb4FjyVra97YbyQ8AwCtxi31SezI36dUtA1R9jm5oXwJcjYAx/IbJ8V2Ym3uLXywpHo2CLsznhy9MGVB7yDVaBDjabLZPmd3cpiLZ6w8mebvvuikBWEuN+5o2qS9lCGgiasy1/4UBa443RQeIayfTAlzt+yWb0hTieCcSuS1kciOlxlnhB3V4Jg5c1G1TFXASATWGuFoFRrZhv+1aKLIuGP84/YENaxsCXooxAX/zt01J8533M3B5+CD0/3t8fgevV+IJ1fgbu1azXQB2arGuitV9WU9fiidhU80utkQFjIIec32iF/XID0BOIXUKQn9U0ukyDtIHCxV/9ZG7GkNIMwXbmgwRTPWDZlyMT1qq9UnPrldIQl/tj8uMYEvLlQcGiUrQl1t/Cq0mbM+/AvDaWP6butpGnJ1fvOnyhzxDsTtvRcz9j5hGEM1Sk25HmGqTw7++JSTI50rTyycRfKgBl8adCP+MwDH7Av5KmvyaW7B5UUQcLE6iU7ct9yu+/lcjQldOsHCizd9Dqzx86yPfKXyJvsz0umXN3YGDgrCelivPHQqm7RQ4b0K7EOCAA=","neighbor":"UklGRnQCAABXRUJQVlA4IGgCAAAwCgCdASowACAAAsBIJbACdMoMtdc6qQTZliC5KwAzgNkFaDLA40P8P4NBnXOZ/dnNVJNt1dke1zHJ7B8a7sfNCcWpp1RlbNfraey5ar/xMhxrWKDK31q00kAAzj12q1RREV6Z0rCuy/kdco8iAkdn7fM4Q21bN/snLOm5MJhOm+Cb+IyzDzj0D7t7LtyE/x2BHL1FKACofxC8uxPMkADrYUh5I4BWfzgSLuCFOIJG6SaWDQb5wbsBYvzs9sGfcKIcFz2U57Kvs9LOLP2yVfn2iO8CvK/H7Mwaj9dQPKDeBVotrzOJ1fNpRZ8VrAi8nq/Zjyz4dGfUPe36jlltLSQYWeo1XC4Kt0U8BCesZJXU+r1mKohd7zF79GRgyrbor8PIphm1AnVuKw3qMhtCmJQy7xWQNGo81W/Wwcdr1aaZDICLFpo9hWtaIxpNw+HB/uUdVl/bXjsqZSDLY0GMU3VSEDeXN4hBpFiwZgAbrptRXZncgql6G+S4Ept18kumnGL4RK9JAxMaRsQ7reFQRUNcUmMtc5HG94NEBnY3vXRjenpBdZ0ks73E2ObxbAP5kyFa6wIyCgEB6TZBixCQCTtcpbDUG+4TSeqIetv2l01FYIHBNIxhZzWgzWiIpPuU7XXNCadowECXlr3zO8AtcimFEoWznBbNQ1QngcwMdKj6WD+rA6TA0+1YFuAYeu5KLBwz9m/w4P6nFbEb3obhJYG6PlawvFAj+2IWeHqxmw1WTs/SnVro8+ZByYG+Z8LDjmNkZK43LseU3KC6cc+XpkNBc+07OQVQZ05geRHR/psBIBBAKKbtgAAA","paws":"UklGRloCAABXRUJQVlA4IE4CAABwCACdASowACAAAsBIJbACdMsWqSQtbSumkygHSDVctAwCOsIMCVIdsr7Ayj8h3hbgFzLa68dafcKAlHq99oXu0XDr+w4lNZ5xZOSAAP7JJ8uIX9gaZazzpsd1VanqNdhVozAJEySTdd8nSgj2XzM8627yIO46svykmTQxtatT6zc3vm+LnkujaJd9HhT0/8pRAwQZg91mpnN/k5tx7wmwpjtliGv6ZlW6p15TxvL++2NDl1K/iZnm6WsGoEGHrDye+Br0XAhZmL58orBigXwrn3ir4WC0e7WwpRLB/I9uOz63tVxGeAzqV+60rQA5ByAr+LzTJAY/cePDsUYMZqrn6Xs057Ef0aay5SMFTmzMLooPTp13Mxsykgl4rKl5aG+fD3eEPDWkFlGijLCzmC+DxNhSI828clgNqPvcW3dmBBeDSCme2cJpuzua8ANSnTlfootInosG1wtPSX4BSRUzWZTguUnNWCEfTparVudve6tYusEHIT8dpJtcRlI9knk2UkgCadzvtpyVKu5nMPu3YiEMT2SIpwX1ggEomr/YOJwswnX1V6nq6PE9vFkkEFY1RrnMn4T9QkeBkNhaDW/KX+zKOMQwhrtcDTZb/Adwq0VTbpMLmvUc0EP4shBLPxcCFgMj7BJ1MMePHES0FwrML/T4+kMotpE/sITrdtQq/7Z33nHyQFcjfXmGDCYP2W0qwlgUJYpyKpD4atuhx1DXG105S6wMiZUdK4Yo1o0A/zQOTewu5hcsDZhMG412cJk74h+6IsqptHuWqHqAAA==","surprise":"UklGRsoBAABXRUJQVlA4IL4BAABwCACdASowACAAPslWoU0npSMiOrzIAPAZCWQApxuoLukxHMgqjR0ERXW2/kDKcKY4B3Tzw4EO7VxOsKKXhtIm2tTS4vDgoNl5jJ+gAP4J05ItYS/0Owle/Tc4Q2QT07BDnlFEBrRBgvDWyV9lRV0rhqgEk1X0DxpydFHpTRdfhNE8Nt3IT/ZL6V6SNHFtnQEuHJWDB5ulre/8FL3oQv3kgq8f1d5g7qhS1yZG0dqfnhN6/zvhuomLNynlNAZxQ/9BjkhNzfgUddSR+XKVA5GWz+iiHCl6ycESlJc24J+gHShfVncoeXVOP8m0u3nRAa06lsgDTtaF8cUvDUNqYCr5kV1m9yZyV1vw1rnuZ1Hni5p00Q6x7Qxpvfs/qq0WIfADeodwme1sROgo62fp+opiIDQoQ6IQphGnt+bwQ1oPDtNwaLg/93dIlSPYPV9NlM850HbbIKpB8LfCSu+ro2j54NKeLqYF+KZGBzp1bbtDDUx5dAyAxXNWK9OBYZO8ao9fJ+pja7qQBIsBrF4AVTHUwI0Lg4u5HP15/LDYuuO9Ry7c+UVVryhXG23l16cXRhVXDZmVLQ8RuHpWMZYAAA==","together":"UklGRmQCAABXRUJQVlA4IFgCAAAQCQCdASowACAAAsBIJagCpJ2JuzRBbVTjBWAuWcAM4Dp07wZQPAjSBMuegN0cTALWRr1UryvtAlse067igD3pHBn6VmQKAwvE5xrRqJAI8AAA/cw/eN0x6yuRZbFCUySI0uRbsUFp3ApJ+qnWF8RBeVgJP/sJ12ABdDcJIvNwWk/M7TB8grBUXB8ufH7DtEAlzCsTxMPQ+1nT/Pf9gy1lDtpl4oSHBRDoP/QfXo2oc6migcKmIRwoi/33XZqfos9tHBd09RoDhe/yAezSVCzUFmlKb5rKQOyt0EUnS4o7HxdA8mdzu6qdFrEZlfBzCB7mxM3CVJWXDuMKOCHqPIFI8UU+8PPP8I/Hg48nvJAMhLNZCQpuigEMKyveWI3iTjEDqxkLMiNQ0v25CW0+HyMDr3an2oAspfyk1XxuTZF4FZfTqCZW5VgDkwSPdmDKRgNsdY/5aFRdHw+CnSc16mWlcD61O95HXnxwGVSZ6ARDKIScQ25OUOf4asR8UTt+DABtjlvlFnEcTDHo+ockAzgH745Jxi+gOQEzies4BxWFVUevL8+7OTC5UNAcTStYXEBDlC+WKt68bQaqovrAZgaEbi1plvJ5c+KWUpH0ni9a8pg6qGMNHneS85JSa+q6Yr1P2Dqz7VACxzEy7ECbeDLozGakFR9NyjnTyr2Fnte5WbIqX9DrPYo0MorHjF/BhVowvakG6LaTIzLL2NqLgbcbnVhlnAsCew2ia7pcblqY02ZjLqq7YDtf3UUqUCvqxZeEFSzU65AVdgZ9f7J2vlk5Qpyj63hWAAA="};
const preview=key=>'data:image/webp;base64,'+previews[key];
function scene(page,picks){
 if(page<=2)return 'surprise';
 if(page===3||page===4&&!picks[4])return 'chair';
 if(page===4&&picks[4]==='b')return 'paws';
 if(page===5&&picks[5])return picks[5]==='a'?'cheeks':'milk';
 if(page<=7)return 'breakfast';
 return picks[7]==='a'?'together':'neighbor';
}
function upcoming(page,picks){
 if(page===1||page===2)return ['chair'];
 if(page===3||page===4&&picks[4])return ['breakfast'];
 if(page===4)return ['paws'];
 if(page===5&&!picks[5])return ['cheeks','milk'];
 if(page===6||page===7)return ['together','neighbor'];
 return [];
}
function canWarm(){
 const net=navigator.connection;
 return !document.hidden&&navigator.onLine!==false&&!net?.saveData&&!['slow-2g','2g'].includes(net?.effectiveType);
}
// Only a reader or a visible unlocked invitation can initiate story downloads.
let cover,coverRetryAt=0;
function warmCover(){
 if(cover||!canWarm()||Date.now()<coverRetryAt)return;
 const img=cover=new Image();
 img.fetchPriority='low';
 // The shop checks for an invitation on every tick. Don't retry on every tick.
 img.onerror=()=>{
  if(cover===img){cover=null;coverRetryAt=Date.now()+30000}
 };
 img.src=morningArt('surprise');
}
function memory(lang,key,picks){
 const line=k=>copy[k][lang];
 const image=key==='a'?'together':'neighbor';
 return {url:morningArt(image),preview:preview(image),title:line('h'+key),
  words:line('q'+key),note:line('sketch4'+picks[4])+' '+line('sketch5'+picks[5])+' '+line('p'+picks[1])}
}
function mount(host,initial,onClose,previous,shopDay,onFinish){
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
 // Keep only the visible page and its immediate successors decoded.
 const pictures=new Map();
 const art=el('figure');
 let current;
 if(cover){
  if(!cover.complete||cover.naturalWidth)pictures.set('surprise',cover);
  cover=null;
 }
 function picture(key,priority){
  let img=pictures.get(key);
  if(!img){
   img=el('img','bg');img.alt='';img.decoding='async';img.fetchPriority=priority;
   pictures.set(key,img);
   img.onerror=()=>{if(pictures.get(key)===img)pictures.delete(key)};
   img.src=morningArt(key);
  }
  return img;
 }
 function prepare(){
  if(!art.isConnected||!host.parentElement.open||!canWarm())return;
  for(const key of upcoming(page,picks)){
   if(!pictures.has(key))picture(key,'low').decode().catch(()=>{});
  }
 }
 function paint(){
  const key=scene(page,picks);
  const img=picture(key,'high');
  const next=upcoming(page,picks);
  // Breakfast also returns on page six after the milk or cheeks close-up.
  for(const k of pictures.keys()){
   if(k!==key&&!next.includes(k)&&!(k==='breakfast'&&page>=3&&page<=5))pictures.delete(k);
  }
  img.className='bg';img.alt='';img.fetchPriority='high';
  art.classList.toggle('note',page===9);
  art.querySelectorAll('.keepsake,.sign').forEach(n=>n.remove());
  if(img!==current){
   current=img;
   art.classList.remove('painted');
   art.setAttribute('aria-busy','true');
   art.style.setProperty('--preview','url("'+preview(key)+'")');
   const sheet=el('div','sheet');
   sheet.append(img);
   art.replaceChildren(sheet);
   const ready=()=>{
    if(current!==img)return;
    art.classList.add('painted');
    art.removeAttribute('aria-busy');
    queueMicrotask(prepare);
   };
   img.onload=ready;
   img.onerror=()=>{
    if(pictures.get(key)===img)pictures.delete(key);
    if(current!==img)return;
    art.removeAttribute('aria-busy');
    const retry=el('button','retry',txt('retry'));
    retry.type='button';retry.onclick=()=>{if(current===img)paint()};
    art.append(retry);
   };
   if(img.complete&&img.naturalWidth)ready();
  }else if(img.naturalWidth)queueMicrotask(prepare);
  if(page===9)art.append(keepsake(picks[4]==='b',picks[5]==='b'));
  if(page===8&&picks[7]==='a'){
   const sign=el('span','sign',txt('ha'));
   sign.setAttribute('aria-hidden','true');art.append(sign);
  }
 }
 function draw(focus=true){
  const [title,narr,who,line]=view(page,picks);
  const card=el('main');card.lang=['ko','en','ru'][lang];card.setAttribute('aria-label',txt('title'));
  host.parentElement.lang=card.lang;
  host.parentElement.setAttribute('aria-label',txt('title'));
  const nav=el('div','top'),select=el('select');
  select.setAttribute('aria-label','언어 / Language / Язык');
  langNames.forEach((name,n)=>select.add(new Option(name,n,false,n===lang)));
  select.onchange=()=>{lang=Number(select.value);draw(false);root.querySelector('select').focus({preventScroll:true})};
  nav.append(el('b','','HAMSTER BAKERY'),select);
  const close=el('button','x','×');close.type='button';close.setAttribute('aria-label',txt('close'));close.onclick=onClose;nav.append(close);
  paint();
  const text=el('section','story'),top=el('header');
  top.append(el('span','',page===8?txt('end'):txt('eyebrow')),el('small','',page===0?(shopDay?['영업 '+shopDay+'일째','Shop day '+shopDay,'День '+shopDay][lang]:'♥'):page<8?page+' / 7':'♥ ♥ ♥'));
  const h=el('h1','',txt(title));h.tabIndex=-1;
  text.append(top,h,el('p','',txt(narr)));
  if(page===0)text.append(el('aside','',txt(previous==null?'invitation':'promise'+previous)));
  if(who){const q=el('blockquote');q.append(el('b','',txt(who)),document.createTextNode(txt(line)));text.append(q)}
  if(page===6)text.append(el('aside','',txt('note6'+picks[3])+' '+txt('soft')));
  if(page===9){
   const note=el('aside','',txt('sig'));
   note.append(el('div','sketch',txt('sketch4'+picks[4])+' '+txt('sketch5'+picks[5])));
   text.append(note);
  }
  const actions=el('footer');
  function act(k,fn,style='go'){
   const b=el('button',style,txt(k));b.type='button';b.dataset.key=k;b.onclick=()=>{if(!b.isConnected)return;fn();draw()};actions.append(b);
  }
  if(page===9)act('again',()=>{page=0;picks={}});
  else if([1,2,3,4,5,7].includes(page)&&!picks[page]){
   for(const key of ['a','b'])act(key+page,()=>{picks[page]=key;if(page===7){page=8;onFinish?.({...picks})}},'choice');
  }else act(page===0?'start':page===8?'extra':'next',()=>page++);
  if(page===0&&shopDay||page===9){
   const finish=el('button','finish',txt(page===0?'later':'done'));
   finish.type='button';finish.onclick=onClose;actions.append(finish);
  }
  text.append(actions);card.append(nav,art,text);root.replaceChildren(cssEl,card);
  if(focus){h.focus({preventScroll:true});host.parentElement.scrollTop=0}
 }
 draw(false)
}
function addToAlbum(parent,lang,previous=null,read){
 const open=document.createElement('button');open.type='button';open.className='quiet breakfastOpen';open.setAttribute('aria-haspopup','dialog');
 open.style.cssText='display:block;width:100%;min-height:46px;height:auto;margin:2px 0 14px;padding:10px 12px;border-radius:14px;background:#26634f;color:#fff9ed;white-space:normal;line-height:1.45';
 open.textContent=copy.book[lang]+' · '+copy.title[lang];
 open.onclick=()=>read?read(open):show(lang,previous,open);
 parent.append(open)
 open.addEventListener('pointerdown',warmCover);
 open.addEventListener('focus',warmCover);
 return open
}
function show(lang,previous,open,shopDay,onFinish){
  if(document.querySelector('dialog[open]'))return null;
  const dialog=document.createElement('dialog'),host=document.createElement('div');
  dialog.className='breakfastStory';
  dialog.style.cssText='box-shadow:0 14px 50px #54362050;overscroll-behavior:contain;width:min(94vw,445px);max-width:94vw;max-height:96vh;max-height:96dvh;background:#fffaf0;padding:0;margin:auto;overflow:auto;border:0;border-radius:27px;color:#532e23';
  dialog.append(host);
  dialog.addEventListener('keydown',e=>{if(e.key==='Escape')e.stopPropagation()});
  dialog.addEventListener('close',()=>{dialog.remove();if(open?.isConnected)open.focus({preventScroll:true})},{once:true});
  document.body.append(dialog);mount(host,lang,()=>dialog.close(),previous,open?null:shopDay,onFinish);dialog.showModal();
  host.shadowRoot.querySelector('h1').focus({preventScroll:true});
  return dialog
}
scope.BakeryBreakfast={addToAlbum,show,memory,warmCover};
})(window);
