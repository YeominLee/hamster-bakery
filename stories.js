// Each scene has two ways to start and two ways to resolve the same situation.
// Each localized row holds the baker's reply | the guest's response | optional next-visit news.
const guestStories=(()=>{
 const tr=(...v)=>v[li()]
 const scene=(...locales)=>locales.map(text=>text.trim().split(/\r?\n/).map(row=>row.trim().split('|')))
 const episodes=[
 // 0–6 · the bakery regulars
 scene(
 `오늘은 토리가 먼저 챙겨 주는 날이네요.|네! 근데 언니는 좋아하는 바삭한 끝을 늘 제 몫으로 떼어 놔요.
 언니는 어느 쪽을 더 좋아해요?|끝에 바삭한 쪽이요. 그런데 늘 제 접시에 올려 줘요.
 바삭한 쪽은 언니 몫이라고 적어 둘까요?|봉투에 커다랗게 쓸래요. 오늘은 언니 거!|언니가 자기 이름을 보더니 그 끝을 아껴 뒀다 맨 마지막에 먹었어요.
 한입씩 번갈아 먹으면 어때요?|첫입은 꼭 언니 차례라고 정할래요.|언니랑 번갈아 먹다 웃음이 터져서 마지막 한입은 반으로 나눴어요.`,
 `Your turn to look after her today?|Yes! But she saves her favorite crisp end for me.
 Which part does she like best?|The crisp end. Yet it always lands on my plate.
 Shall we put her name on the crisp end?|Big letters on the bag. This one is hers!|She saw her name and saved the crisp end for her very last bite.
 Why not take turns having a bite?|I’ll make sure she goes first.|We took turns until we got the giggles and split the last bite.`,
 `Сегодня твоя очередь заботиться о ней?|Да! Но свой любимый хрустящий край она оставляет мне.
 Какая часть ей нравится?|Хрустящий краешек. А на тарелке он всегда у меня.
 Подпишем краешек её именем?|Крупно на пакете. Сегодня он её!|Увидев своё имя, сестра оставила хрустящий краешек напоследок.
 Может, кусать по очереди?|Тогда первой будет сестра.|Мы так смеялись, пока ели по очереди, что последний кусочек разделили пополам.`),
 scene(
 `기차 시간은 괜찮아요?|아직 일곱 분 남았어요. 역 앞에 새로 생긴 길을 지나왔거든요.
 어떤 길로 걸어왔어요?|철길 옆 골목이요. 역까지 금방인데 길 이름이 없더라고요.
 버터 골목이라고 부를까요?|길을 잃어도 코로 찾을 수 있겠어요!|동료가 버터 골목이 어디냐길래 오늘 같이 걸어왔어요.
 일곱 분 산책길은 어때요?|커피 식기 전에 딱 한 바퀴 돌겠네요.|일곱 분 산책길을 천천히 걸었더니 처음 보는 벤치가 있더라고요.`,
 `Will you catch your train?|Seven minutes to spare. I took a new path to the station.
 Which way did you walk?|The little lane by the tracks. It doesn’t even have a name.
 Let’s call it Butter Lane.|I could find my way by scent alone!|A coworker asked where Butter Lane was. We walked it together today.
 How about Seven Minute Walk?|One lap before my coffee gets cold.|I slowed down on Seven Minute Walk and spotted a bench I’d never seen.`,
 `Успеете на поезд?|Ещё семь минут. Я прошёл к станции новой тропкой.
 Каким путём вы шли?|По переулку у путей. У него даже названия нет.
 Назовём его Масляным?|Его можно найти по запаху!|Коллега спросил, где Масляный переулок. Сегодня мы прошли по нему вместе.
 Как насчёт Семиминутной тропы?|Как раз один круг, пока не остыл кофе.|На Семиминутной тропе я замедлил шаг и заметил новую скамейку.`),
 scene(
 `지금은 어떤 책에 꽂아 두셨어요?|항해 일지랍니다. 리본이 자꾸 파도처럼 휘어요.
 리본도 책마다 바꾸시나요?|네. 다음 책은 바다 이야기라 색을 고르는 중이에요.
 짙은 파랑은 밤바다 같겠네요.|은실로 별을 한 땀 놓아야겠어요.|파란 리본에 별을 수놓았더니 책을 펼칠 때마다 밤바다가 보여요.
 노을빛 리본은 어때요?|펼칠 때마다 해가 지는 항구겠군요.|노을빛 리본을 꽂은 페이지에 정말 항구 그림이 있었답니다!`,
 `What are you reading now?|A ship’s log. The ribbon curls like a wave.
 A different ribbon for every book?|Indeed. I’m choosing a color for a sea tale.
 Deep blue for a midnight sea?|I’ll stitch a tiny silver star on it.|I stitched the star on the blue ribbon. Every page opens onto a night sea.
 What about a sunset ribbon?|A harbor at dusk whenever I open it.|There really was a harbor on the page I marked with the sunset ribbon!`,
 `Какую книгу читаете сейчас?|Судовой журнал. Лента изгибается волной.
 Для каждой книги своя лента?|Да. Подбираю цвет для морской повести.
 Тёмно-синий, как ночное море?|Вышью крошечную серебряную звезду.|На синей ленте теперь звезда. Открываю книгу и вижу ночное море.
 А лента цвета заката?|Каждый раз будет гавань в сумерках.|На странице с закатной лентой и правда оказалась гавань!`),
 scene(
 `오리들이 자리도 내주던가요?|한 마리가 꼭 제 돗자리 끝에 앉아요. 작은 점이 있는 녀석이요.
 벌써 얼굴을 알아보는 오리가 있어요?|부리에 점 하나 있는 오리가 매번 와요. 이름을 지어 주고 싶어요.
 점박이는 어때요?|부리 끝을 보면 바로 떠오르겠어요.|점박이라고 부르니까 고개를 갸웃하더니 제 옆에서 졸았어요.
 돗자리 주인이니까 대장님이죠.|하하, 제가 손님이었네요!|오늘은 대장님이 부하 오리 셋을 데려왔어요. 제 자리가 점점 좁아져요.`,
 `Did the ducks make room for you?|One sits on my blanket every time. The one with a spot.
 Recognize any of the ducks yet?|One with a spot on its bill always visits. It needs a name.
 How about Dot?|That little bill makes it easy to remember.|I called out Dot. A little head tilted, then nodded off beside me.
 Owns the blanket? Must be Captain.|Ha! I’m the guest, then!|Captain brought three more ducks. My spot is getting smaller.`,
 `Утки уступили вам место?|Одна всегда сидит на краю пледа. Та, с пятнышком.
 Уже узнаёте кого-нибудь из уток?|Всегда приходит утка с точкой на клюве. Ей нужно имя.
 Может, Точка?|По клюву легко запомнить.|На имя Точка она наклонила голову и задремала рядом.
 Хозяин пледа? Тогда Капитан!|Ха! А я, значит, в гостях!|Капитан привёл ещё троих. Места всё меньше.`),
 scene(
 `제가 맞혀 볼게요. 버터 향인가요?|절반은 맞았어요. 나머지 절반은 말로 쓰기 어렵네요.
 수첩을 살짝 봐도 될까요?|여기 한 줄을 비워 놨어요. 향을 말로 적는 게 제일 어렵거든요.
 색으로 남겨 보면 어때요?|연필보다 살구색 크레용이 필요하겠어요.|살구색으로 칠한 칸만 봐도 그날 향기가 떠올라요.
 떠오르는 장소를 적어 보세요.|그럼 ‘할머니 집 문 앞’이네요. 신기하군요.|장소를 적다 보니 수첩이 맛있는 동네 지도가 됐어요.`,
 `Let me guess. Butter?|Half right. I can’t find words for the other half.
 May I peek at your notebook?|I left a blank line. Smells are so hard to put into words.
 Could you use a color?|I need an apricot crayon instead of a pencil.|Just seeing the apricot square brings back that smell.
 Write down a place it reminds you of.|Grandma’s doorstep. How curious.|Writing places turned my notebook into a delicious map.`,
 `Попробую угадать. Масло?|Наполовину верно. Для остального нет слов.
 Можно заглянуть в блокнот?|Оставил пустую строку. Запахи сложно описать.
 А если выбрать цвет?|Вместо карандаша нужен абрикосовый мелок.|Вижу абрикосовый квадратик и снова чувствую тот аромат.
 Запишите место, которое вспоминается.|Порог бабушкиного дома. Любопытно.|Из записанных мест получилась вкусная карта города.`),
 scene(
 `그래서 누가 이겼어요?|막내요. 그런데 혼자 먹기 미안한지 한참 들고만 있더라고요.
 마지막 한 입이라 더 맛있었겠어요.|막내가 땄는데 혼자 먹기 아쉽대요. 오늘은 규칙을 바꿔 볼까요?
 이긴 사람이 나눠 줄 사람을 고르면요?|막내한테 먼저 골라 보라고 해야겠네요.|막내가 고른 건 경비 아저씨였어요. 우리 간식 모임에 새 식구가 생겼죠.
 잘게 나눠서 다 같이 건배해요.|빵으로 건배라니, 부스러기까지 신나겠어요!|다들 ‘짠!’ 하고 빵을 부딪쳤어요. 이제 매주 하기로 했어요.`,
 `Who won?|Our youngest. He felt so guilty eating alone he just held it.
 The last bite must taste best.|Our youngest won but wanted company. Maybe we need a new rule.
 The winner picks someone to share with?|I’ll let him make the first pick.|He picked the doorman. We have a new member of our snack club!
 Break it up and make a toast together.|A toast with bread! Even the crumbs will cheer.|We clinked our pieces and cheered. It’s a weekly tradition now.`,
 `Кто победил?|Самый младший. Ему было неловко есть одному.
 Последний кусочек самый вкусный.|Младший выиграл, но хотел разделить. Сменить правила?
 Пусть победитель выберет, с кем делиться.|Дам ему право первого выбора.|Он выбрал сторожа. В нашей компании пополнение!
 Разломите и чокнитесь кусочками!|Вот это тост! Даже крошки обрадуются.|Мы чокнулись хлебом. Теперь так будет каждую неделю.`),
 scene(
 `누가 제일 먼저 박자를 놓쳐요?|큰북이요! 자꾸 한 박자 먼저 이쪽으로 오거든요.
 연습을 빵집 앞에서 해요?|네, 큰북 소리가 여기만 오면 ‘둥…’ 하고 끊겨요.
 그 쉼표에 인사를 넣어 볼까요?|우와, 다 같이 모자를 벗으면 멋지겠어요!|그 쉼표에서 모자를 벗었더니 구경하던 아이들이 따라 했어요!
 제가 창가에서 박수를 맞춰 드릴게요.|창문 쪽을 보라고 단원들에게 말할게요.|창가에서 박수 치는 시늉을 했더니 큰북이 끝까지 안 틀렸어요!`,
 `Who loses the beat first?|The bass drum! Always one beat ahead on the way here.
 Do you rehearse right outside?|Yes. Our drum goes boom… then silence at your door.
 Work a bow into that pause?|We could all take off our hats!|We took our hats off in the pause and the children copied us!
 I’ll clap the beat from the window.|I’ll tell the band to look this way.|We practiced with a clapping cue by the window. The drum never missed a beat!`,
 `Кто первым теряет ритм?|Большой барабан! По пути сюда он всегда спешит.
 Репетируете у нашей двери?|Да. Барабан делает бум… и тишина.
 А если в паузу поклониться?|Все снимем шляпы!|В паузу мы сняли шляпы, а дети повторили за нами!
 Отобью ритм у окна.|Скажу музыкантам смотреть сюда.|Под хлопки у окна барабан ни разу не сбился!`),

 // 7–10 · seasonal guests
 scene(
 `멀리까지 마중 나왔나 봐요.|우체통 세 개를 지나왔대요. 발이 꽁꽁 얼었더라고요.
 친구분은 추운 줄도 몰랐겠어요.|제 손엔 장갑을 끼워 주고 정작 자기 발은 얼었더라고요.
 오늘은 따뜻한 차도 챙겨 가세요.|보온병 하나면 둘이 나눠 마시겠어요.|눈밭에 앉아서 마신 차가 얼마나 뜨거운지 둘 다 안경이 하얘졌어요.
 오늘은 먼저 마중 가 보세요.|마지막 우편물을 좀 일찍 돌려야겠어요.|서로 마중을 나와서 딱 가운데 우체통 앞에서 만났어요.`,
 `Did your friend walk far?|Past three mailboxes. Those paws were frozen.
 What a friend, out in this cold!|I got the mittens, but my friend had freezing paws.
 Take some hot tea today.|One flask is enough for two.|We drank tea in the snow. Both our glasses steamed up.
 Meet your friend halfway this time?|I’ll finish my round early.|We both set out and met at the middle mailbox.`,
 `Ваш друг далеко шёл?|Мимо трёх ящиков. Лапы совсем замёрзли.
 Вот это дружба в такой мороз!|Мне достались варежки, а у друга лапки замёрзли.
 Возьмите горячего чаю.|Термоса хватит на двоих.|От чая на снегу у нас обоих запотели очки.
 Может, пойти навстречу?|Разнесу почту пораньше.|Вышли навстречу друг другу и встретились у среднего ящика.`),
 scene(
 `어떤 꽃을 남겨 두셨어요?|줄기가 휘어진 노란 튤립이요. 어디에 둘까 고민이에요.
 가게에서 제일 마음에 드는 꽃이죠?|네. 고개를 갸웃한 튤립인데 아직 제 자리를 못 찾았어요.
 거울 앞은 어때요? 두 송이가 될 거예요.|둘이 서로 인사하는 것 같겠죠?|거울 속 튤립하고 진짜 튤립이 볼을 맞댔어요!
 아침에 눈뜨자마자 보이는 곳이요.|침대 머리맡에 빈 유리병이 하나 있어요.|눈을 떴는데 튤립이 절 내려다보고 있어서 웃음부터 났어요.`,
 `Which flower did you keep?|A yellow tulip with a crooked stem. Where shall I put it?
 Your favorite in the shop?|Yes, a tulip with a tilted head. It needs a home.
 By a mirror. That makes two!|Like two flowers saying hello?|My tulip touched cheeks with the one in the mirror!
 Where you’ll see it when you wake up.|There’s a jar by my bed.|I woke up to a tulip leaning over me and laughed out loud.`,
 `Какой цветок вы оставили?|Жёлтый тюльпан с кривым стеблем. Куда его поставить?
 Самый любимый в магазине?|Да, тюльпан склонил голову. Ему нужен дом.
 У зеркала. Будет целых два!|Будто здороваются?|Мой тюльпан коснулся щекой двойника в зеркале!
 Там, где вы его увидите утром.|У кровати есть пустая банка.|Проснулась, а надо мной склонился тюльпан. Сразу рассмеялась.`),
 scene(
 `네, 잠깐만 빌려주세요.|들리죠? 파도 끝에 작은 소리가 하나 더 나요.
 같이 들어 봐요. 이쪽으로 좀 더 가까이!|이렇게 나란히 들으니 파도 뒤에 뭔가 더 들려요.
 갈매기 웃음소리 같아요.|아, 그래서 자꾸 저도 웃음이 났군요.|진짜 갈매기한테 들려줬더니 고개만 쏙 내밀었어요.
 배가 돌아오는 뱃고동 아닐까요?|그럼 이 조개는 작은 항구네요.|조개를 귀에 댄 순간 배가 진짜 돌아왔어요!`,
 `Yes, may I borrow it?|Hear that little sound at the end of each wave?
 Let’s listen together. Come closer!|Side by side I hear something behind the waves.
 A seagull laughing?|That’s why it makes me grin.|I held it out to a gull. It craned its neck to listen.
 A ship sounding its horn on the way home?|Then this shell is a tiny harbor.|A ship came home just as I put the shell to my ear!`,
 `Да, можно послушать?|Слышите звук после каждой волны?
 Давайте вместе, поближе!|Так я слышу что-то ещё за волнами.
 Похоже на смех чайки.|Вот почему я улыбаюсь.|Чайка вытянула шею, когда я дал ей послушать.
 Может, гудок корабля?|Тогда ракушка — маленький порт.|Поднёс ракушку к уху, и в порт вернулся корабль!`),
 scene(
 `그 색에는 무슨 이름을 붙이실 거예요?|아직 못 정했어요. 갈색이라고만 하기엔 너무 맛있거든요.
 눈으로도 맛볼 수 있겠네요.|그렇죠? 물감 통에 쓸 이름이 필요해요.
 ‘오후 네 시의 파이’ 어때요?|딱 출출해지는 시간의 빛이네요.|네 시가 되니 그림 속 나무들이 전부 파이처럼 보였어요.
 ‘바삭한 가을’로 해요.|낙엽 밟는 소리도 들리는 색이군요.|바삭한 가을을 칠했더니 아이가 그림에 귀를 댔어요.`,
 `What will you call the color?|I can’t just say brown. It looks too delicious.
 A color you can taste!|Exactly. I need a name for the paint jar.
 Four O’Clock Pie?|The light at snack time!|At four all the trees in my painting looked like pies.
 Crisp Autumn.|A color that sounds like leaves underfoot.|A child put an ear to my painting of Crisp Autumn.`,
 `Как назовёте цвет?|Просто коричневый? Слишком вкусный для этого.
 Цвет, который можно попробовать!|Да! Нужно имя для баночки.
 Пирог в четыре часа?|Свет в час полдника!|В четыре все деревья на картине стали похожи на пироги.
 Хрустящая осень.|Слышно шелест листьев.|Ребёнок приложил ухо к моей картине «Хрустящая осень».`),
 // 11–26 · visiting bakers, in FRIENDS order
 scene(
 `보리야, 나도 들려줘!|라라라, 라라… 마지막 한 음을 못 정했어.
 무슨 노래였어?|그 자리에서 만든 거야! 끝을 어떻게 맺지?
 마지막에 손뼉을 한 번 쳐 봐.|라라라, 짝! 손님도 따라 할 수 있겠다.|오늘은 첫 손님이 나보다 먼저 짝! 했어.
 오븐 소리처럼 ‘딩’은 어때?|라라라, 딩! 벌써 빵 냄새가 나.|노래 끝에 진짜 오븐이 딩 하고 울려서 깜짝 놀랐어!`,
 `Play it for me, Barley!|La la la… I’m missing the last note.
 What tune was it?|I made it up! How should it end?
 Finish with a clap.|La la, clap! Guests could join in.|The first guest clapped before I did today!
 A little oven ding?|La la, ding! I can smell bread already.|The real oven chimed right on my last note!`,
 `Напой мне!|Ля-ля… Не хватает последней ноты.
 Что за песня?|Моя! Как её закончить?
 Хлопком в ладоши.|Ля-ля, хлоп! Гости подхватят.|Первый гость хлопнул раньше меня!
 Звонком печи?|Ля-ля, дзинь! Уже пахнет хлебом.|Настоящая печь зазвенела на последней ноте!`),
 scene(
 `그만큼 포근했나 봐.|응. 꿈에 아주 푹신한 구름이 나왔어.
 무슨 꿈을 꿨어?|구름 위였는데 깨 보니 베개만 남았어.
 구름에 이름을 붙여 주자.|뭉실이라고 부르면 다시 올까?|뭉실이가 또 왔어. 이번엔 둘이 누워도 될 만큼 컸어.
 꿈을 베개 밑에 적어 둬.|잠깐, 연필부터 찾아야지.|베개 밑에 그린 구름이 아침엔 빵처럼 눌려 있었어.`,
 `That cozy, huh?|Yes. I dreamed of a fluffy cloud.
 What did you dream about?|A cloud. When I woke up only my pillow was left.
 Let’s name the cloud.|Will Puff come back if I call it?|Puff came back big enough for both of us.
 Leave a sketch under your pillow.|Now where’s my pencil?|The cloud under my pillow was flat as a pancake by morning.`,
 `Так уютно было?|Да. Снилось мягкое облако.
 Что снилось?|Облако. Просыпаюсь — одна подушка.
 Дадим облаку имя.|Может, Пушок вернётся?|Пушок вернулся. На нём теперь хватит места двоим.
 Нарисуй сон и спрячь под подушку.|Где мой карандаш?|К утру облако под подушкой расплющилось в блин.`),
 scene(
 `여섯 알을 어떻게 맞췄어?|종이에 동그라미를 그려서 하나씩 대 봤어. 이제 배치만 남았어.
 루비라면 간격까지 맞췄겠지?|맞아. 근데 줄 말고 다른 모양도 해 보고 싶어.
 시계처럼 둥글게 놓아 봐.|두 시간마다 딸기 한 알이네!|딸기 시계를 만들었더니 다들 두 시부터 먹겠대.
 꽃잎 다섯 장에 가운데 한 알은?|한 알도 안 남아. 딱 맞아!|딸기꽃을 보고 벌이 진짜 날아왔어.`,
 `How did you match all six?|A paper circle as a guide. Now to arrange them.
 Even the spacing is perfect, right?|Yes, but I’d like a new shape.
 A circle like a clock?|One berry every two hours!|Everyone wanted to start eating my clock at two.
 Five petals and one in the middle?|Exactly six. Perfect!|A real bee visited my berry flower.`,
 `Как удалось подобрать все шесть?|По кружку на бумаге. Теперь их надо разложить.
 Даже промежутки одинаковые?|Да, но хочется новой формы.
 Кругом, как часы?|По ягоде на два часа!|Все хотят начать есть мои часы с двух.
 Пять лепестков и серединка?|Ровно шесть!|К цветку из ягод прилетела настоящая пчела.`),
 scene(
 `설마 소리만 듣고?|바삭 하는 소리면 충분하지. 시험해 볼래?
 그 자신감, 한 번 볼까?|좋아! 어떻게 시험해 볼까?
 등 돌리고 소리만 들어 봐.|귀가 제일 자신 있지!|딱 한 겹 틀렸어. 내 배에서 소리가 나서 말이야.
 손끝으로 결을 따라가 봐.|부스러기 하나 안 떨어뜨릴게.|결을 따라가니 손끝에 버터 향이 종일 남았어.`,
 `Just by sound?|One crunch is enough. Test me?
 Care to prove it?|Gladly! What’s my test?
 Turn around and listen.|My ears never fail!|Off by one layer. My stomach growled.
 Trace the layers with a fingertip.|I won’t lose a crumb.|My fingertips smelled of butter all day.`,
 `Только по звуку?|Хватит одного хруста. Проверишь?
 Докажешь?|Конечно! Как проверим?
 Отвернись и слушай.|Слух не подведёт!|Ошибка в один слой. В животе заурчало.
 Проведи пальцем по слоям.|Не потеряю ни крошки.|Пальцы весь день пахли маслом.`),
 scene(
 `도넛 구멍까지 간식이 됐네!|한 줌이나 나왔어. 누구랑 먹을까?
 몇 개나 나왔어?|작은 봉투가 가득 찼어. 혼자 먹기엔 많아.
 옆집 친구랑 나눠 봐.|담장 너머로 불러 봐야지.|옆집에서 우유를 가져와서 둘이 배부르게 먹었어.
 일찍 나온 동료들 몫으로 남겨 둬.|내일 아침 깜짝 선물이 되겠다.|동료들이 빈 봉투에 고맙다고 한 줄씩 적어 놨어.`,
 `Even the holes became treats!|A whole handful. Who should I share with?
 How many did you make?|A bag full. Too many for one.
 Your neighbor?|I’ll call over the fence.|My neighbor brought milk. We had a feast.
 Save them for the early shift.|A morning surprise!|Everyone wrote a thank-you on the empty bag.`,
 `Даже дырочки стали угощением!|Целая горсть. С кем поделиться?
 Сколько получилось?|Полный пакет. Одному не съесть.
 С соседом?|Позову через забор.|Сосед принёс молоко. Получился пир!
 Оставь для утренней смены.|Утренний сюрприз!|Все написали по строчке благодарности на пустом пакете.`),
 scene(
 `좋아, 화덕은 네가 맡아 줘.|맡겨 줘! 이번엔 뭘 연습할까?
 그 열정이면 한 판 더 굽겠는걸?|두 판도 좋아! 뭘 더 연습해 볼까?
 껍질이 갈라지는 소리를 들어 보자.|오늘은 화덕 앞에서 조용히 기다려 볼게.|첫 소리는 아주 작았어. 장작보다도 작게 톡!
 같은 색으로 골고루 구워 보자.|불길이 센 쪽부터 잘 볼게.|팬을 돌려 보니 한 판이 다 노을빛이 됐어.`,
 `Yes, you mind the fire.|Leave it to me! What should we practice?
 Still fired up for another batch?|Even two! What should we practice?
 Listen for the first crackle.|I’ll wait quietly at the hearth.|The first pop was softer than the firewood!
 Try for an even color.|I’ll watch the hot side.|A turn of the pan and the whole batch glowed like sunset.`,
 `Да, следи за огнём.|Доверься мне! Что отработаем?
 Ещё есть пыл на одну партию?|Даже на две! Что отработаем?
 Послушаем первый треск корочки.|Буду ждать у печи тихо.|Первый щелчок был тише треска дров!
 Попробуем ровно подрумянить.|Присмотрю за жаркой стороной.|Поворот противня — и вся партия цвета заката.`),
 scene(
 `매듭은 왜 이겼을까?|홈 때문인지 물기 때문인지 궁금해.
 다음 실험도 생각해 뒀어?|응. 홈과 물기 중에 뭘 먼저 볼까?
 홈이 얕은 것도 세어 봐.|돋보기를 꺼내야겠네.|얕은 홈에도 딱 세 알이 숨어 있었어!
 물기를 다르게 해 보자.|붓에 묻힌 물부터 재 볼게.|붓 한 번 차이가 소금 다섯 알이었어. 기록해 뒀지.`,
 `Why did the knot win?|The grooves or the moisture, I wonder.
 Another test in mind?|Yes. Grooves or moisture first?
 Count the shallow grooves too.|Time for my magnifier.|Three crystals hid in a shallow groove!
 Vary the moisture.|I’ll measure the water on my brush.|One brushstroke meant five more crystals. I took notes.`,
 `Почему победил узелок?|Дело в складках или во влаге?
 Уже есть новый опыт?|Да. Сначала складки или влага?
 Посчитай и в мелких складках.|Пора достать лупу.|Даже в мелкой складке прятались три крупинки!
 Измени влажность.|Измерю воду на кисточке.|Один мазок дал пять лишних крупинок. Всё записано.`),
 scene(
 `혹시 눈이 마주쳤어?|하나랑 딱 마주쳤어. 뭔가 말하려는 얼굴이야.
 제일 장난스러운 건 누구야?|맨 앞에 있는 애! 입만 그리면 말할 것 같아.
 윙크하는 얼굴로 그려 봐.|그럼 내 비밀 친구로 정할래.|윙크한 애가 사진 찍을 때 제일 인기였어!
 입을 동그랗게 그려 보자.|노래하는 컵케이크가 되겠다!|동그란 입을 다 그려 놓으니 합창단 같았어.`,
 `Did you lock eyes?|With one! It wants to talk.
 Which one is cheekiest?|The front one! It just needs a mouth.
 Give it a wink.|It’ll be my secret pal.|The winking one got the most photos!
 Draw a round mouth.|A singing cupcake!|All those round mouths made a choir.`,
 `Встретились взглядами?|С одним! Он будто хочет говорить.
 Кто самый озорной?|Первый! Не хватает только рта.
 Пусть подмигнёт.|Будет моим тайным другом.|Подмигивающего фотографировали чаще всех!
 Нарисуй круглый рот.|Поющий кекс!|Получился целый хор круглых ртов.`),

 scene(
 `할머니가 반가워하시겠다.|할머니 집에 파이 접시가 하나뿐이라 어떻게 나눌지 고민이야.
 두 분이 어디서 드실 거야?|할머니 댁에서. 그런데 접시가 하나뿐이야.
 작은 파이 두 개로 나눠 구워 봐.|손에 하나씩 들고 마당에 나갈 수 있겠다.|작은 파이를 들고 할머니랑 마당을 세 바퀴나 돌았어.
 한 접시에 포크 두 개면 충분해.|그러네. 더 가까이 앉을 수 있겠어.|가운데서 포크가 딱 마주쳐서 할머니가 먼저 웃으셨어.`,
 `She’ll be thrilled.|But she only has one pie plate. How can we share?
 Where will you eat?|At her place. She only has one plate.
 Bake two little hand pies.|We can take them into the yard.|We walked three laps of the garden with our little pies.
 One plate and two forks.|Then we can sit even closer.|Our forks met in the middle. She laughed first.`,
 `Она обрадуется.|У неё одна тарелка. Как поделить пирог?
 Где будете есть?|У неё дома. Но тарелка одна.
 Испеки два маленьких пирожка.|С ними можно выйти во двор.|С пирожками мы трижды обошли сад.
 Одна тарелка и две вилки.|Сядем поближе.|Вилки встретились посередине. Бабушка засмеялась первой.`),
 scene(
 `언덕 너머에는 뭐가 보여?|갈림길이 있어. 왼쪽은 숲, 오른쪽은 냇가야.
 목적지는 정했어?|숲과 냇가 사이에서 아직 고민 중이야.
 숲속에서 새소리를 따라가 봐.|큰 나무 아래서 베이글을 먹어야지.|새소리를 따라갔더니 숲 한가운데 빈 그네가 있었어.
 냇가에서 발을 식히면 좋겠다.|수건도 챙길게!|발을 담그자마자 피라미가 모여들어서 간질간질했어.`,
 `What’s over the hill?|A fork. Woods on the left, stream on the right.
 Picked a destination?|Still torn between the woods and the stream.
 Follow birdsong in the woods.|I’ll eat under a big tree.|The birds led me to an empty swing in the woods.
 Cool your feet in the stream.|I’ll pack a towel!|Minnows gathered around my toes. It tickled!`,
 `Что за холмом?|Развилка. Слева лес, справа ручей.
 Куда пойдёшь?|Выбираю между лесом и ручьём.
 Иди за пением птиц в лес.|Поем под большим деревом.|Птицы привели меня к пустым качелям в лесу.
 Охлади ноги в ручье.|Возьму полотенце!|Мальки защекотали мне пальцы!`),
 scene(
 `꽃은 따지 말고 같이 보러 갈까?|좋아. 꽃이 그대로 있을 때 어떻게 기억해 둘까?
 활짝 피었을 때 모습이 궁금해.|그치? 시들기 전에 모습을 남기고 싶어.
 꽃잎을 하나씩 그려 보자.|흰색 연필을 가져올게.|파란 종이에 흰 꽃을 그렸더니 밤하늘의 별 같았어.
 매일 같은 자리에서 사진을 찍자.|첫 장은 오늘부터야.|사진을 넘겨 보니 꽃 가운데에 초록 딸기가 생겼어!`,
 `Let’s see it on the plant?|Yes. How can we remember it as it is?
 I wonder what it looks like in full bloom.|I’d love to keep the memory before it fades.
 Draw it petal by petal.|I’ll bring a white pencil.|A white flower on blue paper looked like a star.
 A photo from the same spot each day?|Starting today.|Flipping through the photos I spotted a green berry!`,
 `Посмотрим на цветок прямо на кусте?|Да! Как сохранить его таким?
 Как он выглядит в полном цвету?|Хочется запомнить его, пока не увял.
 Нарисуем по лепестку.|Принесу белый карандаш.|Белый цветок на синей бумаге похож на звезду.
 Каждый день фото с одной точки?|Начну сегодня.|На снимках уже видна зелёная ягодка!`),
 scene(
 `네 번째엔 뭐가 달랐어?|직전에 포기하려다가 조금 더 기다려 봤어.
 포기하지 않은 비결이 뭐야?|한 번만 더, 딱 오 분만 더 기다리자고 했지.
 그 오 분을 모래시계에 담아 두자.|모래가 떨어지는 동안은 손대지 않을래.|모래가 다 떨어지는 순간 반죽이 살짝 고개를 들었어!
 기다릴 때마다 노래 한 곡은 어때?|길고 긴 노래를 골라야겠네.|노래를 두 번 부르니까 빵이 뚜껑에 닿을 만큼 컸어.`,
 `What changed on the fourth try?|I nearly gave up, then waited a little longer.
 How did you keep going?|Just five more minutes, I told myself.
 Try a five-minute sand timer.|Hands off while the sand falls.|The dough poked its head up as the last grain fell!
 Sing a song while you wait?|I’ll need a long one.|Two songs and my loaf almost touched the lid.`,
 `Что изменилось в четвёртый раз?|Ещё немного терпения, и получилось.
 Как хватило сил?|Просто ещё пять минут, вот и всё.
 Заведи песочные часы на пять минут.|Пока сыплется песок, тесто не трогаю.|С последней песчинкой тесто подняло голову!
 Спой песню, пока ждёшь.|Выберу длинную.|Две песни, и хлеб почти достал до крышки.`),
 scene(
 `가운데 반짝이는 조각이지?|맞아. 쉿, 이 별은 돌아갈 길을 잃었어.
 가장자리의 조그만 조각?|거긴 달빛이야. 가운데 별 하나가 길을 잃었지.
 창가에 놓으면 길을 찾을까?|밤에 창문을 조금 열어 둘게.|아침엔 쿠키에 별 모양 구멍만 남았어. 무사히 돌아갔나 봐.
 별자리를 그려서 지도를 주자.|첫 점은 네가 찍어 줄래?|그 지도를 따라가니 작은 별들이 모인 부엌이 나왔어.`,
 `The spark in the middle?|Yes. Shh, that star lost its way.
 The little piece on the edge?|That’s moonlight. The lost star is in the middle.
 Leave it by the window?|I’ll open it a crack tonight.|Only a star-shaped hole was left. It found its way home.
 Draw a constellation for a map.|Will you mark the first dot?|The map led to a kitchen full of little stars.`,
 `Искорка в середине?|Да. Тсс, звезда заблудилась.
 Кусочек с краю?|Там лунный свет. Заблудилась звезда в середине.
 Оставим её у окна?|Приоткрою его на ночь.|Осталась только дырочка в форме звезды. Она вернулась домой.
 Нарисуем карту из созвездий.|Поставишь первую точку?|Карта привела на кухню, полную звёздочек.`),
 scene(
 `허니 몫도 남았어?|내 몫은 친구랑 반씩 먹었어. 빈 상자만 남았네.
 다들 좋아했겠다!|빈 상자에 고맙다는 글씨가 가득해. 버리긴 아까워.
 뚜껑을 잘라서 액자에 넣을까?|부엌 벽에 걸어 두고 싶어.|아침마다 액자 속 이름을 하나씩 읽으며 빵을 구워.
 다음 모임 초대장으로 쓰자.|안쪽에 약속 장소를 그려야지.|상자 초대장을 돌렸더니 이번엔 다들 간식을 들고 왔어.`,
 `Was there any left for you?|I shared mine. Now there’s an empty box.
 They must’ve loved it!|The box is covered in thank-you notes. I can’t throw it away.
 Frame the lid?|I’ll hang it in my kitchen.|I read a name in the frame each morning as I bake.
 Use it as an invitation.|I’ll draw the meeting spot inside.|Everyone came to the box party with snacks this time.`,
 `А тебе хватило?|Свою часть делили на двоих. Осталась пустая коробка.
 Все обрадовались?|На коробке столько слов благодарности. Жалко выбрасывать.
 Крышку в рамку?|Повешу на кухне.|Каждое утро за выпечкой читаю одно имя в рамке.
 Сделай из неё приглашение.|Нарисую место встречи внутри.|На приглашение в коробке все пришли с угощениями.`),
 scene(
 `회의보다 쿠키가 먼저인가요, 폐하?|오늘만은 그렇소. 사실 회의장에도 한 접시 들이고 싶소.
 신하들도 쿠키를 좋아하나요?|흠, 다들 내 접시만 보더군. 이번엔 같이 나누고 싶소.
 첫 접시는 신하들에게 양보하시죠.|오늘은 내가 직접 돌리겠소.|제일 조용한 신하가 쿠키를 받고 처음으로 의견을 냈다오.
 회의 탁자 가운데에 놓는 건 어떨까요?|누구든 손이 닿게 원탁을 써야겠군.|원탁에 둘러앉으니 회의가 짧아졌소. 부스러기는 늘었지만!`,
 `Cookies before council, Your Majesty?|Today, yes. I’d like to bring a plate to the council too.
 Do your ministers like cookies?|They do stare at my plate. I should share.
 Offer them the first plate.|I shall serve it myself.|The quietest minister took a cookie and spoke up for the first time.
 Put a plate in the center?|A round table, so all can reach.|Our round table made meetings shorter. More crumbs, though!`,
 `Печенье важнее совета, Ваше Величество?|Сегодня да. Хочу угостить и совет.
 Ваши министры любят печенье?|Смотрят на мою тарелку. Пора делиться.
 Первую тарелку отдайте им.|Сам разнесу угощение.|Самый тихий министр взял печенье и впервые высказался.
 Поставьте блюдо в центр стола.|Нужен круглый стол, чтобы все дотянулись.|За круглым столом заседания короче. А крошек больше!`),
 scene(
 `금테에 어떤 차가 어울려요?|오늘은 두 가지를 두고 망설이는 중이에요.
 잔을 먼저 고르시는군요.|네, 이제 향을 고를 차례예요. 같이 골라 주시겠어요?
 구수한 보리차는 어때요?|잔 안팎이 온통 금빛이 되겠군요.|보리차와 금테 사이에 작은 해가 뜬 것 같았어요.
 향긋한 얼그레이를 골라요.|찻잔에서 작은 정원이 열리겠어요.|얼그레이 향에 이끌려 옆자리 손님과 한참 이야기했어요.`,
 `What tea suits a gold rim?|I’m torn between two today.
 You pick the cup first?|Yes. Now for the aroma. Help me choose?
 Toasted barley tea?|Gold inside and out.|A tiny sun rose between the barley tea and the gold rim.
 Fragrant Earl Grey.|A little garden in a cup.|The aroma of Earl Grey sparked a long chat with my neighbor.`,
 `Какой чай подходит к золотому ободку?|Выбираю из двух сортов.
 Сначала выбираете чашку?|Да. Осталось выбрать аромат. Поможете?
 Ячменный чай?|Золото внутри и снаружи.|Между чаем и ободком взошло маленькое солнце.
 Ароматный эрл грей.|Целый сад в чашке.|Из-за аромата бергамота мы разговорились с соседом.`),

 // 27–33 · Tori's seven mornings. Use the actual letter and the same request as the kitchen.
 scene(
 `가벼운 빵이 좋겠네요. 언니는 바로 주무세요?|네. 늘 조용히 들어와서 물 한 모금만 마시고 자요.
 같이 드실 빵으로 할까요? 토리도 피곤하겠어요.|사실 눈이 자꾸 감겨요. 그래도 이번엔 빈속으로 재우고 싶지 않아요.
 깨우지 않게 식탁에 쪽지를 두면 어때요?|‘여기 네 아침이 있어.’ 어릴 때 언니가 제게 써 주던 말이에요.|언니가 그 쪽지를 앞치마 주머니에 넣고 출근했어요.
 토리도 옆에 앉아 한 입 같이 먹어요.|졸려도 둘이 마주 보면 웃음이 날 것 같아요.|언니가 제 꾸벅거리는 얼굴을 흉내 내서 둘이 한참 웃었어요.`,
 `Let’s find something light. Does she go straight to bed?|Yes. She slips in, takes a sip of water and falls asleep.
 Something to share? You must be tired too.|My eyes keep closing. I just want her to eat before she sleeps.
 Leave a note at the table so she can rest.|“Here’s your breakfast.” She used to write that for me.|She went to work with my little note in her apron pocket.
 Sit beside her and share a bite.|Even half asleep, we’ll smile at each other.|She copied my sleepy nod. We both laughed for ages.`,
 `Подберём что-то лёгкое. Она сразу ложится спать?|Да. Тихо заходит, пьёт глоток воды и засыпает.
 Выберем на двоих? Ты тоже устала?|Глаза слипаются. Только бы она поела перед сном.
 Оставь записку на столе, не буди её.|«Вот твой завтрак». Раньше она писала мне так же.|Она унесла записку на работу в кармане фартука.
 Сядь рядом и поешь вместе с ней.|Даже сонные мы улыбнёмся друг другу.|Сестра показала, как я клюю носом. Мы долго смеялись.`),
 scene(
 `가방에 자리가 얼마나 남았어요?|제 손바닥만 해요. 서류 옆이 딱 그만큼 비었어요.
 언니가 어디서 드실 간식이에요?|기차 안에서요. 한 손으로 꺼내기 쉬우면 좋겠어요.
 봉투 끝을 작게 접어 손잡이를 만들어요.|장갑을 끼고도 잡을 수 있겠네요!|언니가 그 손잡이를 보고 동료들 도시락도 똑같이 접어 줬대요.
 주머니처럼 얇게 싸 볼까요?|가방 옆 칸에 쏙 들어가겠어요.|얇은 봉투가 쏙 들어가서 언니 가방에 제 그림도 넣을 자리가 났어요.`,
 `How much room is left?|About a paw’s width beside her papers.
 Where will she eat it?|On the train. Something easy to take out with one hand.
 Fold a handle into the top of the bag?|She can hold it even in mittens!|She copied that handle for everyone’s lunch bags.
 Let’s make a slim little pocket.|That fits in the side pouch!|The pocket left room for my drawing in her bag.`,
 `Сколько места в сумке?|С ладошку, рядом с бумагами.
 Где она будет есть?|В поезде. Удобно доставать одной рукой.
 Сложим край пакета в ручку?|Даже в варежках можно взять!|Сестра сделала такие ручки на пакетах всех коллег.
 Сделаем плоский кармашек?|Войдёт в боковое отделение!|С кармашком осталось место даже для моего рисунка.`),
 scene(
 `무슨 색 꽃을 그리셨대요?|하얀 꽃잎에 한가운데가 노란 꽃이요.
 토리는 어떤 향이 떠올라요?|봄마다 언니랑 걷던 길이 떠올라요. 꽃이 하얗게 피던 길이요.
 포근한 버터 향이면 어울리겠어요.|볕이 든 길처럼 따뜻하겠네요.|언니가 버터 냄새를 맡고 저랑 같은 길을 떠올렸대요.
 산뜻한 과일 향은 어때요?|길 끝 과일 가게가 생각나요!|언니가 과일 가게 아저씨까지 그림에 그려 줬어요.`,
 `What color was the flower?|White petals with a yellow center.
 What scent comes to mind?|Our spring walks along a path lined with white flowers.
 Soft butter would suit it.|Warm like that sunny path.|The scent of butter reminded her of the very same path.
 How about fresh fruit?|There was a fruit stand at the end!|She even drew the man from the fruit stand.`,
 `Какого цвета цветок?|Белые лепестки и жёлтая серединка.
 Какой запах тебе вспоминается?|Весенние прогулки по дорожке в белых цветах.
 Нежный запах масла?|Тёплый, как та дорожка на солнце.|Масло напомнило сестре ту же дорожку.
 А свежие фрукты?|В конце дорожки была фруктовая лавка!|Она даже нарисовала продавца фруктов.`),
 scene(
 `혹시 빵을 함께 나눴던 분일까요?|언니도 그럴지 모른대요. 봉투엔 이름이 없어요.
 봉투가 어디에 놓여 있었죠?|문턱 바로 옆이요. 누가 조심히 내려놓은 것 같아요.
 같은 자리에 고맙다는 쪽지를 남겨요.|저도 이름은 비워 둘래요.|쪽지가 반듯하게 접혀 문틈에 꽂혀 있었어요.
 언니와 함께 봉투를 더 살펴봐요.|둘이 보면 놓친 게 보일지도 몰라요.|언니가 봉투에서 새벽 공기 냄새가 난대요. 그래서 일찍 일어났어요.`,
 `Someone she shared bread with?|Maybe. There’s no name on the bag.
 Where exactly was it?|Beside the threshold. Someone put it down very carefully.
 Leave a thank-you note there.|I’ll leave my name off too.|The note came back neatly folded under our door.
 Look at it with your sister.|Two pairs of eyes might see more.|She said it smelled like dawn. That’s why we got up early.`,
 `Может, она делилась с кем-то хлебом?|Возможно. На пакете нет имени.
 Где он лежал?|У самого порога. Его положили очень бережно.
 Оставьте там записку со словами благодарности.|Тоже без подписи.|Записка вернулась под дверь, аккуратно сложенная.
 Рассмотрите пакет вместе с сестрой.|Вдвоём заметим больше.|Сестра сказала, что пакет пахнет рассветом. Поэтому мы встали рано.`),
 scene(
 `새벽까지 안 졸고 기다릴 수 있겠어요?|언니랑 번갈아 보초 서기로 했어요.
 두 분이 어디서 기다릴 거예요?|문 옆 작은 창가에서요. 낯선 분이 놀라실까 봐요.
 인기척이 나면 살짝 손을 흔들어요.|유리창 김부터 닦아 놔야겠어요.|제가 유리창 너머로 손을 흔드니 그분도 웃으며 손을 드셨어요.
 문 옆에 따뜻한 물을 한 잔 놓아 볼까요?|추운 새벽엔 그게 제일 반갑겠어요.|빈 잔이 두 손으로 감싼 것처럼 따뜻했어요.`,
 `Can you stay awake until dawn?|We’re taking turns keeping watch.
 Where will you wait?|By the little window. We don’t want to startle anyone.
 Give a little wave when you hear them.|I’ll clear the fog off the glass.|I waved through the glass and got a smile and a wave back.
 Leave a warm drink by the door?|That would be lovely on a cold morning.|The empty cup was still warm from two hands around it.`,
 `Как не уснуть до утра?|Будем дежурить по очереди.
 Где будете ждать?|У окошка. Не хочется никого напугать.
 Тихонько помашите рукой.|Сначала протру стекло.|Я помахала через стекло. Мне улыбнулись и помахали в ответ.
 Оставьте тёплую воду у двери?|В холодное утро это так приятно.|Пустая кружка хранила тепло ладоней.`),
 scene(
 `언니의 첫 쉬는 날이군요!|네. 둘만의 식탁을 차려 주고 싶어요.
 둘이서 아침 먹는 게 얼마 만이에요?|계절이 한 번 바뀌었어요. 식탁을 예쁘게 꾸미고 싶어요.
 서로 좋아하는 컵을 골라 줄까요?|언니는 손잡이가 큰 컵을 좋아해요.|언니도 제 컵을 골라 놨어요. 손잡이에 토끼 귀가 달린 거요!
 식탁에 둘만의 이름표를 놓아요.|언니 이름 밑에는 ‘오늘은 쉬는 사람’이라고 쓸래요.|언니가 제 이름표엔 ‘오늘의 초대장 주인’이라고 써 줬어요.`,
 `Her first day off in ages!|Yes. I want to set a table for two.
 How long since you had breakfast together?|A whole season. I want to make our table special.
 Pick each other’s favorite mugs?|She likes a great big handle.|She picked my mug too. The one with bunny ears!
 Make little place cards.|Hers will say “Off duty today.”|She wrote “Our host” under my name.`,
 `Наконец-то выходной!|Да. Хочу накрыть стол на двоих.
 Давно вы завтракали вместе?|Целый сезон назад. Хочу украсить стол.
 Выберите друг другу любимые кружки.|Она любит большие ручки.|И она выбрала мою кружку. С ушками!
 Сделайте карточки с именами.|Напишу ей «Сегодня отдыхает».|Она написала под моим именем «Хозяйка праздника».`),
 scene(
 `드디어 두 분이 같이 오셨네요!|언니가 아까부터 인사 연습만 해요. 저보다 더 떨리나 봐요.
 언니도 어서 오세요. 토리한테 얘기 많이 들었어요.|언니가 얼굴을 가리네요. 이런 모습은 처음 봐요.
 첫 조각은 서로에게 건네 볼까요?|언니랑 동시에 손을 내밀었어요. 꼭 거울 같아요.|이젠 아침마다 첫 조각을 바꾸는 게 우리 인사가 됐어요.
 오늘 날짜를 봉투에 적어 두세요.|둘이 같이 온 날을 잊지 않게요. 펜 좀 빌려주세요!|그 봉투가 우리 집 달력 첫 장이 됐어요.`,
 `You made it here together!|She’s been practicing her hello. She’s even more nervous than me.
 Welcome! Tori has told me so much about you.|She’s hiding her face. I’ve never seen her blush like that.
 Give each other the first piece?|We both reached out at once. Like a mirror!|Swapping first bites is our new morning hello.
 Write today’s date on your bag.|So we’ll remember coming together. May I borrow a pen?|That bag became the first page of our calendar.`,
 `Наконец-то вы вместе!|Она репетирует приветствие. Волнуется больше меня.
 Добро пожаловать! Тори столько о вас рассказывала.|Сестра прячет лицо. Впервые вижу её такой смущённой.
 Подарите друг другу первый кусочек.|Мы одновременно протянули руки. Как в зеркале!|Теперь обмен кусочками заменяет нам утреннее приветствие.
 Напишите на пакете дату.|На память о нашем утре. Можно ручку?|Пакет стал первой страницей нашего календаря.`),

 // Short side stories for visits between a character's own chapters.
 scene(
 `식빵 굽는 냄새랑 닮은 추억인가요?|학교 끝나고 지나던 골목이 생각났어요. 거기에 조그만 빵집이 있었죠.
 눈을 감으면 뭐가 제일 먼저 보여요?|학교 앞 빵집 창문이요. 늘 손자국이 가득했어요.
 그 길에 다시 가 보면 어때요?|학교 끝날 무렵에 한번 가 볼래요.|그 골목 빵집은 이제 꽃집이에요. 창문엔 여전히 작은 손자국이 가득해요.
 기억나는 대로 그려 볼까요?|연필 좀 빌려주세요. 창문부터 그릴게요.|그림을 친구에게 보여 줬더니 빵집 옆 고양이를 그려 넣었어요.`,
 `Does it remind you of fresh loaves?|Of the lane after school. It had a tiny bakery.
 What do you see when you close your eyes?|The bakery window by my school. Always covered in little handprints.
 Why not revisit that street?|I’ll go when school lets out.|The bakery is a florist now. The window still has tiny handprints.
 Want to sketch it from memory?|May I borrow a pencil? Window first.|My friend added the cat next door to my drawing.`,
 `Пахнет свежим хлебом из детства?|Вспоминаю дорогу из школы мимо маленькой пекарни.
 Что видно, если закрыть глаза?|Окно пекарни у школы. На нём вечно были отпечатки ладошек.
 Загляните туда снова.|Зайду после уроков.|Теперь там цветочный магазин. На окне всё те же ладошки.
 Нарисуем по памяти?|Можно карандаш? Начну с окна.|В рисунке появился соседский кот. Это друг его добавил.`),
 scene(
 `혹시 종을 달고 다니는 고양이요?|맞아요! 골목 끝에서 기다리다가 두 걸음 앞서 걸어요.
 매일 여기까지 따라와요?|제가 따라가는 걸지도 몰라요. 자꾸 뒤돌아보거든요.
 다음엔 고양이가 가는 쪽으로 가 봐요.|그 작은 발이 어디로 가는지 저도 궁금해요.|고양이가 데려간 곳엔 햇볕 좋은 빈 벤치가 있었어요.
 천천히 멈춰서 눈을 깜빡여 보세요.|먼저 눈인사를 해 볼게요.|가만히 눈을 감았다 뜨니까 고양이가 제 신발에 턱을 괴고 있었어요.`,
 `The cat with the little bell?|Yes! It waits at the corner and walks two steps ahead.
 Does it follow you every day?|Maybe I follow it. It keeps looking back.
 Let it lead you next time.|I wonder where those paws go.|The cat led me to an empty bench in the sun.
 Stop and blink slowly at it.|I’ll say hello with my eyes.|When I opened my eyes the cat had its chin on my shoe.`,
 `Кот с колокольчиком?|Да! Ждёт у угла и идёт на два шага впереди.
 Он каждый день ходит за вами?|Может, это я за ним. Он всё оглядывается.
 Пусть в следующий раз он ведёт.|Интересно, куда идут эти лапки.|Кот привёл меня к пустой скамейке на солнце.
 Остановитесь и медленно моргните.|Поздороваюсь глазами.|Открываю глаза, а кот положил голову мне на ботинок.`),
 scene(
 `편지 첫 줄이 제일 어렵죠.|맞아요. 오랜만에 연락하는 친구라 더 그래요.
 받는 분은 어떤 분이에요?|어릴 때부터 빵을 나눠 먹던 친구예요. 한참 소식이 뜸했어요.
 같이 먹던 빵 얘기로 시작해요.|‘기억나? 우리 맨날 반쪽씩 먹었잖아.’ 이렇게요?|답장이 왔어요. ‘네 반쪽은 아직도 남겨 두고 있어.’ 딱 한 줄이요.
 보고 싶었다고 솔직하게 적어 보세요.|그 한마디를 쓰려고 종이를 세 장이나 썼네요.|친구가 보고 싶다는 편지를 읽고 직접 찾아왔어요!`,
 `Is the first line the hardest?|Yes. We haven’t spoken in years.
 Who’s the letter for?|A childhood friend I shared bread with. We lost touch.
 Start with that bread you shared.|“Remember how we always split it?” Like that?|One line came back. “I still save your half.”
 Just say you missed your friend.|Three sheets of paper to write those words.|My friend read my letter and came here in person!`,
 `Трудно начать письмо?|Да. Мы много лет не общались.
 Кому оно?|Другу детства. Мы делили хлеб, а потом потеряли связь.
 Начните с того хлеба.|«Помнишь, как мы делили всё пополам?» Так?|В ответ одна строчка. «Твоя половинка всё ещё ждёт тебя».
 Напишите, что скучаете.|Три листа ушло на эти слова.|Друг прочёл письмо и сам приехал!`),
 scene(
 `누구 생일인가요?|제 생일이요. 올해는 조용히 보내고 싶어요.
 초는 몇 개 드릴까요?|하나만요. 올해는 저만 아는 생일 파티를 해 보려고요.
 촛불을 끄기 전에 소원을 빌어요.|혼자 비는 소원은 더 잘 들리겠죠?|소원을 빌자마자 전화가 왔어요. 딱 목소리를 듣고 싶던 사람이었어요.
 내년의 나에게 한 줄 남겨 볼까요?|오늘 빵 봉투에 적어 둘래요.|봉투에 한 줄 적고 나니 내년 생일이 벌써 기다려져요.`,
 `Whose birthday is it?|Mine. I want a quiet one this year.
 How many candles?|Just one. This year the party is a secret, even from my friends.
 Make a wish before you blow it out.|Maybe it’ll be easier to hear in the quiet.|The phone rang just as I made my wish. The very voice I wanted to hear!
 Write a line to next year’s you?|I’ll use today’s bread bag.|After writing that note I can’t wait for my next birthday.`,
 `У кого день рождения?|У меня. В этом году хочется тишины.
 Сколько свечей?|Одну. В этот раз праздник только для меня.
 Загадайте желание перед тем, как задуть.|В тишине его лучше услышат?|Сразу зазвонил телефон. Тот самый голос, о котором была мечта!
 Напишите себе строчку на будущий год.|Напишу на пакете от хлеба.|Теперь жду следующего дня рождения, чтобы прочитать записку.`)
 ]
 // A final question about the actual decision. The other option is to ask for news next time.
 const closing=[
  scene(`이름 옆에 하트도 하나요?|작게요. 너무 크면 언니가 부끄러워해요.
 마지막 한 입은 누구 차례일까요?|그건 둘이 가위바위보 해야죠!`,`A heart by her name too?|A tiny one. She gets shy.
 Who gets the last bite?|We’ll play rock-paper-scissors!`,`Сердечко рядом с именем?|Маленькое. Она смущается.
 Кому последний кусочек?|Решим игрой в камень, ножницы, бумагу!`),
  scene(`버터 골목 입구에 표지판도 세울까요?|노란색 화살표 하나면 되겠어요!
 산책길에는 커피도 필수겠네요.|뚜껑 단단히 닫고요. 저번에 다 흘렸거든요.`,`A sign for Butter Lane?|One yellow arrow should do!
 Coffee for the walk too?|With a tight lid. Last time I spilled it all.`,`Поставим указатель?|Хватит жёлтой стрелки!
 Возьмёте кофе на прогулку?|С плотной крышкой. В прошлый раз всё пролил.`),
  scene(`별을 몇 개 수놓으실 거예요?|길잡이별 하나면 충분하죠.
 항구에는 어떤 배가 있나요?|언젠가 타 보고 싶은 작은 돛단배요.`,`How many stars?|One guiding star will do.
 What’s in the harbor?|A little sailboat I hope to sail someday.`,`Сколько будет звёзд?|Хватит одной путеводной.
 Что стоит в гавани?|Парусник, на котором мечтаю отплыть.`),
  scene(`점박이한테 제 안부도 전해요.|꽥꽥 두 번이면 알아들을까요?
 대장님께 자리 좀 나눠 달라고 해요.|가능하면 제 신발 둘 자리도요!`,`Give Dot my regards.|Will two quacks do?
 Ask Captain to share the blanket.|At least enough room for my shoes!`,`Передайте Точке привет.|Крякнуть дважды?
 Попросите Капитана подвинуться.|Хотя бы чтобы поставить ботинки!`),
  scene(`저도 그 색을 볼 수 있을까요?|첫 칸은 이 빵집 몫으로 비워 둘게요.
 할머니 집에서는 뭘 구우셨나요?|손바닥만 한 파이요. 하나는 늘 제 거였죠.`,`Can I see that color sometime?|I’ll reserve the first square for this bakery.
 What did Grandma bake?|Little hand pies. One was always mine.`,`Покажете мне этот цвет?|Первую клетку оставлю для вашей пекарни.
 Что пекла бабушка?|Маленькие пироги. Один всегда для меня.`),
  scene(`막내가 누구를 고를지 궁금하네요.|저도요. 요즘 자꾸 문 쪽을 보더라고요.
 건배사는 정하셨어요?|‘한 입도 함께!’ 어때요?`,`I wonder who he’ll pick.|Me too. He keeps looking toward the door.
 What’s the toast?|“Every bite together!” How’s that?`,`Интересно, кого он выберет.|И мне. Он всё смотрит на дверь.
 Что скажете перед тостом?|«Каждый кусочек вместе!» Как вам?`),
  scene(`모자를 높이 들면 멀리서도 보이겠어요.|맨 뒷줄까지 보이게 쭉 뻗을게요!
 제가 박자를 놓치면요?|그땐 다 같이 쉬는 시간이죠!`,`Hold the hats high so we can see!|High enough for the very last row!
 What if I miss a beat?|Then it’s break time for everyone!`,`Поднимите шляпы повыше!|Чтобы увидел последний ряд!
 А если я собьюсь?|Значит, у всех перерыв!`),
  scene(`찻잔은 두 개 챙기셨죠?|네, 제일 아끼는 건 친구한테 줄 거예요.
 중간에 만나면 바로 알아보겠죠?|빨간 목도리가 멀리서도 보여요.`,`Packed two cups?|Yes. My friend gets the nicest one.
 Will you recognize each other?|That red scarf is easy to spot.`,`Чашек две?|Да. Самую красивую дам другу.
 Узнаете друг друга?|Красный шарф издалека видно.`),
  scene(`거울 속 꽃은 누구한테 줄까요?|그 꽃도 오늘은 저한테 줄래요.
 내일은 꽃이 먼저 인사하겠네요.|그럼 저도 웃으면서 답해야죠.`,`Who gets the flower in the mirror?|Today that one’s for me too.
 The flower will say good morning first.|Then I’ll answer with a smile.`,`Кому цветок в зеркале?|Сегодня тоже мне.
 Утром цветок поздоровается первым.|А я отвечу улыбкой.`),
  scene(`갈매기가 무슨 생각을 했을까요?|아마 제가 바다에 귀를 대는 게 웃겼겠죠!
 그 항구의 첫 손님은 누구죠?|방금 조개를 들어 본 당신이죠.`,`What amused the gull?|Probably me listening to the sea in a shell!
 Who’s the first guest in that harbor?|You. You just listened in.`,`Что рассмешило чайку?|Наверное, я с ракушкой у уха!
 Кто первый гость порта?|Вы. Только что слушали море.`),
  scene(`네 시에 꼭 그림을 보러 갈게요.|그때 따뜻한 차도 같이 해요.
 낙엽 소리도 그릴 수 있나요?|붓을 마른 채로 쓸어 보려고요.`,`I’ll come see it at four.|I’ll have tea ready.
 Can you paint the sound of leaves?|I’ll try sweeping a dry brush.`,`Зайду посмотреть в четыре.|Приготовлю чай.
 Как нарисовать шорох листьев?|Попробую сухой кистью.`),
  scene(`짝! 이렇게 하면 돼?|응, 우리 벌써 합이 맞는데?
 내가 오븐 역할 해도 돼?|좋아, 내가 손을 들면 딩!`,`Clap! Like that?|Yes! We’re in sync already.
 May I be the oven?|Yes. Ding when I raise my paw!`,`Хлоп! Вот так?|Да! Мы уже в такт.
 Можно я буду печкой?|Да. Подниму лапку — дзинь!`),
  scene(`뭉실이가 오면 나도 불러 줘.|쉿, 아주 조용히 부를게.
 무슨 색으로 그릴래?|잠이 솔솔 오는 연보라색.`,`Call me if Puff comes back.|Shh, I’ll whisper.
 What color will you use?|Sleepy lilac.`,`Позови меня, если придёт Пушок.|Тсс, позову шёпотом.
 Какой цвет выберешь?|Сонный сиреневый.`),
  scene(`지금은 딸기 시계로 몇 시야?|딱 한 알 먹을 시간이야.
 가운데엔 제일 빨간 딸기를 놓을까?|응. 한가운데가 환해질 거야.`,`What time is it on the berry clock?|Time to eat one!
 The reddest berry in the middle?|Yes, it’ll light up the center.`,`Сколько на ягодных часах?|Пора съесть одну!
 Самую красную в центр?|Да, она будет сиять.`),
  scene(`배에서 나는 소리는 빼고 세기야.|앗, 그런 함정이!
 부스러기가 떨어지면 어떡해?|내 앞치마 주머니가 받아 줄 거야.`,`No counting stomach rumbles!|Ah, a trick question!
 What if a crumb falls?|My apron pocket will catch it.`,`Урчание живота не считается!|Вот это подвох!
 А если крошка упадёт?|Карман фартука поймает.`),
  scene(`이웃도 달콤한 걸 좋아해?|우유 한 잔이면 뭐든 좋아해.
 봉투에 이름을 적어 둘까?|그냥 ‘먼저 온 친구에게’라고 쓰자.`,`Does your neighbor have a sweet tooth?|With a glass of milk, anything goes.
 Write a name on the bag?|Just put “For the early birds.”`,`Сосед любит сладкое?|С молоком пойдёт всё.
 Подписать пакет?|Напишем «Тем, кто пришёл первым».`),
  scene(`소리가 나면 나도 불러 줘.|손짓만 할게. 놓치면 아깝잖아!
 가장 예쁜 색은 어떤 색이야?|해가 지기 직전, 그 주황색!`,`Let me know when you hear it.|I’ll wave so you won’t miss it.
 Which color do you like best?|That orange right before sunset!`,`Дай знать, когда услышишь.|Махну лапой, чтобы и ты услышал.
 Какой цвет самый красивый?|Оранжевый за миг до заката!`),
  scene(`내가 세어 본 거랑 비교해 볼래?|좋아. 서로 답은 나중에 보여 주자.
 나도 기록을 봐도 될까?|그럼. 네 몫의 표도 그려 둘게.`,`Compare counts with me?|Yes. No peeking until we’re done.
 May I see the notes?|I’ll draw a chart for you too.`,`Сравним результаты?|Да. Ответы покажем в конце.
 Покажешь записи?|И для тебя сделаю таблицу.`),
  scene(`비밀 친구 이름은 정했어?|한쪽 눈만 뜨니까 깜빡이!
 합창단 지휘는 누가 해?|당연히 나지. 지휘봉은 숟가락!`,`A name for your secret pal?|Winky, of course!
 Who conducts the choir?|Me, with a spoon!`,`Как зовут тайного друга?|Подмигушка!
 Кто дирижирует хором?|Я, ложкой!`),
  scene(`마당에서 어디가 제일 좋아?|할머니가 키운 사과나무 밑.
 가운데 사과는 누구 몫일까?|할머니 드릴 거야. 제일 달거든.`,`Favorite spot in the yard?|Under her apple tree.
 Who gets the apple in the middle?|Grandma. It’s the sweetest.`,`Где лучше всего во дворе?|Под бабушкиной яблоней.
 Кому яблоко из серединки?|Бабушке. Оно самое сладкое.`),
  scene(`새소리를 기억해 올 수 있겠어?|돌아오면 휘파람으로 들려줄게.
 물은 많이 차가울까?|발가락 하나로 먼저 확인해 볼게.`,`Can you remember the birdsong?|I’ll whistle it when I get back.
 Will the water be cold?|I’ll test it with one toe.`,`Запомнишь песню птиц?|Насвищу, когда вернусь.
 Вода холодная?|Проверю одним пальцем.`),
  scene(`흰 꽃이 잘 보이는 종이가 좋겠다.|파란 종이가 딱 한 장 남았어.
 사진은 몇 장이나 찍을 거야?|첫 딸기가 열릴 때까지 매일 한 장씩!`,`We need paper that shows up white petals.|I have one blue sheet left.
 How many photos?|One a day until the first berry!`,`Нужна бумага, на которой видно белый.|Есть последний синий лист.
 Сколько будет снимков?|По одному в день до первой ягоды!`),
  scene(`모래가 떨어질 동안 뭘 할래?|이번엔 반죽 옆에 앉아 쉬어야지.
 어떤 노래를 고를 거야?|할머니가 불러 주시던 자장가.`,`What will you do while the sand falls?|Sit with the dough and rest.
 What will you sing?|Grandma’s lullaby.`,`Чем займёшься, пока сыплется песок?|Отдохну рядом с тестом.
 Что споёшь?|Бабушкину колыбельную.`),
  scene(`돌아가면 별이 인사를 해 줄까?|두 번 반짝이면 그게 인사야.
 첫 점은 여기, 빵집 자리에 찍을게.|그럼 별도 돌아오는 길을 알겠네.`,`Will the star say goodbye?|Two twinkles mean goodbye.
 First dot here, at the bakery.|Then it’ll know the way back.`,`Звезда попрощается?|Мигнёт два раза на прощание.
 Первую точку поставлю у пекарни.|Теперь звезда найдёт дорогу назад.`),
  scene(`액자는 어디에 걸래?|빵이 익을 때마다 보이는 곳!
 초대장에 내 자리도 있어?|제일 먼저 그려 놨지.`,`Where will the frame go?|Where I can see it as I bake!
 A spot for me on the invitation?|I drew yours first.`,`Куда повесишь рамку?|Туда, где видно от печи!
 Мне есть место на приглашении?|Твоё отмечено первым.`),
  scene(`폐하께서 직접요? 다들 놀라시겠어요.|오늘 하루는 왕관 대신 앞치마도 좋겠군.
 원탁이면 폐하 자리는 어디죠?|가장 많이 웃는 신하 옆에 앉겠소.`,`You’ll serve them yourself, Majesty?|An apron instead of a crown today, perhaps.
 Where will you sit at a round table?|Beside whoever laughs the most.`,`Вы сами, Ваше Величество?|Сегодня фартук вместо короны.
 А где сядете за круглым столом?|Рядом с тем, кто больше смеётся.`),
  scene(`잔을 햇빛에 비춰 보세요.|금빛이 탁자 위까지 번지겠어요.
 정원에 초대해 주실래요?|물론이죠. 찻잔 하나 더 꺼낼게요.`,`Hold the cup to the sun.|The table will turn to gold.
 May I visit your garden?|Of course. I’ll get another cup.`,`Поднесите чашку к свету.|Весь стол станет золотым.
 Можно в гости в ваш сад?|Конечно. Достану ещё чашку.`),

  scene(`토리도 그 쪽지를 간직했어요?|네, 서랍 속 첫 번째 보물이에요.
 둘만 아는 아침 인사도 있어요?|코끝을 살짝 맞대요. 너무 졸리면 빗나가지만요.`,`Did you keep her notes?|Yes. The first treasures in my drawer.
 Do you have a morning greeting?|We touch noses. Sometimes we miss when we’re sleepy.`,`У тебя остались её записки?|Да, первые сокровища в моём ящике.
 У вас есть утреннее приветствие?|Касаемся носами. Сонными иногда промахиваемся.`),
  scene(`손잡이가 튼튼한지 같이 당겨 봐요.|하나, 둘! 이 정도면 끄떡없어요.
 옆 칸에는 또 뭐가 있어요?|제가 그린 조그만 지도요. 집으로 오는 길이에요.`,`Test that handle with me?|One, two! That’s sturdy.
 What else goes in that pocket?|A little map I drew of the way home.`,`Проверим ручку?|Раз, два! Крепкая.
 А что ещё в кармашке?|Моя карта дороги домой.`),
  scene(`그 길은 볕이 잘 드나 봐요.|네, 늘 언니 그림자를 밟으며 걸었어요.
 그 가게에서 뭘 사 먹었어요?|작은 사과 하나요. 언니랑 반씩 먹었죠.`,`Was the path sunny?|Yes. I’d walk on my sister’s shadow.
 What did you buy there?|One little apple. Half each.`,`Дорожка солнечная?|Да, я шла по тени сестры.
 Что вы покупали?|Маленькое яблоко на двоих.`),
  scene(`이름 대신 그림은 어때요?|작은 귀 두 개만 그려 볼게요.
 뭔가 발견하면 꼭 알려 주실래요?|네. 봉투도 잘 챙겨 둘게요.`,`A drawing instead of a name?|Just two little ears.
 Tell me if you spot anything?|Yes. I’ll keep the bag safe.`,`Рисунок вместо подписи?|Два маленьких ушка.
 Расскажете, если что-то найдёте?|Да. Пакет сохраню.`),
  scene(`누가 먼저 손을 흔들기로 했어요?|제가요. 언니는 뒤에서 웃어 주기로 했어요.
 컵은 어디에 두면 좋겠어요?|문턱 옆에 작은 나무 의자가 있어요.`,`Who will wave first?|Me. My sister will smile behind me.
 Where will you put the cup?|On a little stool by the door.`,`Кто помашет первым?|Я. Сестра улыбнётся за моей спиной.
 Куда поставите кружку?|На табурет у двери.`),
  scene(`토리는 어떤 컵을 좋아해요?|제 귀를 닮은 컵이요. 언니도 기억할까요?
 토리 이름표는 언니가 써 주면 좋겠어요.|어떻게 써 줄지 벌써 궁금해요.`,`Which mug do you like?|The one with ears like mine. Will she remember?
 Let her write yours too.|I wonder what she’ll write.`,`А твоя любимая кружка?|С ушками, как у меня. Она вспомнит?
 Пусть она подпишет твою карточку.|Интересно, что она напишет.`),
  scene(`두 분은 웃는 얼굴도 닮았어요.|방금 언니도 저랑 똑같이 웃었죠?
 여기 있어요. 두 분 다 서명해 주세요.|언니가 제 이름 옆에 작은 해를 그렸어요.`,`Your smiles match too.|She just smiled at the same time, didn’t she?
 Here’s a pen. Both of you sign it!|She drew a tiny sun by my name.`,`И улыбки у вас похожи.|Она ведь тоже сейчас улыбнулась?
 Вот ручка. Распишитесь обе!|Она нарисовала солнышко рядом с моим именем.`),
  scene(`그때도 하굣길에 들르셨나요?|네, 늘 가방을 멘 채로요.
 창문엔 뭐가 있었나요?|제 손바닥만 한 빵들이 줄지어 있었어요.`,`Did you go after school back then?|Yes, still wearing my backpack.
 What was in the window?|Rows of little palm-sized loaves.`,`Заходили после уроков?|Да, с рюкзаком за спиной.
 Что было в окне?|Ряды булочек с ладошку.`),
  scene(`어디까지 갈지 궁금하네요.|제 걸음에 맞춰 기다려 주더라고요.
 눈인사를 받아 주겠죠?|수줍음이 많아서 좀 기다려야 할지도요.`,`I wonder how far you’ll go.|The cat always waits for me to catch up.
 Think you’ll get a blink back?|Maybe. It’s a shy little thing.`,`Интересно, далеко ли пойдёте.|Кот всегда ждёт меня.
 Ответит вам?|Может быть. Он очень робкий.`),
  scene(`네. 그 한 줄이면 바로 알아볼 거예요.|왠지 벌써 같이 앉아 있는 기분이에요.
 그 종이들도 소중한 마음이죠.|마지막 장에는 힘 빼고 써 볼게요.`,`Yes. Your friend will know right away.|It already feels like we’re together.
 Those drafts mattered too.|I can finally relax and write.`,`Да. Друг сразу поймёт.|Как будто мы уже рядом.
 Черновики тоже важны.|Теперь напишу спокойно.`),
  scene(`소원은 비밀로 해 둘게요.|고마워요. 불빛도 작게, 소원도 살짝.
 내년엔 제가 그날을 기억해도 될까요?|좋아요. 둘만의 작은 비밀로 해요.`,`I’ll let you keep that wish secret.|Thank you. A tiny flame for a quiet wish.
 May I remember the date next year?|Yes. Our little secret.`,`Пусть желание останется тайной.|Спасибо. Маленький огонёк для тихого желания.
 Запомнить эту дату на следующий год?|Да. Это наш секрет.`)
 ]

 const visits=[
  ['이 냄새… 어릴 때 맡아 본 적 있어요.','I know that smell from when I was little.','Этот запах мне знаком с детства.'],
  ['요즘 빵집 오는 길에 고양이 한 마리를 만나요.','Lately I meet a cat on my way here.','По дороге сюда мне теперь встречается кот.'],
  ['편지를 쓰려고 왔는데 한 글자도 못 썼어요.','I came to write a letter. The page is still blank.','Нужно написать письмо, а лист всё ещё пустой.'],
  ['혹시 작은 초가 하나 있을까요? 오늘은 조금 특별한 날이거든요.','Do you have a little candle? It’s a special day.','У вас есть свечка? Сегодня особенный день.']
 ]
 const firstTori=27,side=34
 // Keep Tori's seven chapters and the shared stories at their saved indices.
 const neighborsAt=side+visits.length
 const ownScene=id=>id>=counter.neighborStart?neighborsAt+id-counter.neighborStart:id
 for(const dialog of [
  scene(
   `꽃을 고를 때 누가 떠올랐어요?|엄마요! 노란 튤립을 참 좋아하세요.
   꽃집에 제일 먼저 온 분은요?|엄마요. 가게 문을 열기도 전에 와 계셨어요.
   엄마께 선물해요.|리본에 엄마 이름을 꼭꼭 수놓을래요.|엄마가 그 리본을 매일 머리에 매세요!
   봄이에게 주면 어때요?|제가 저한테요? 그럼 제 책상에 둘래요.|책상 위 튤립이 하나 더 피었어요!
   어떤 실로 수놓을까요?|엄마 머리처럼 은빛이요.
   꽃병은 있어요?|아기 때 쓰던 우유병이 딱 맞아요!`,
   `Who came to mind as you picked them?|Mom! She loves yellow tulips.
   Who came to the shop first?|Mom was there before I even opened!
   Give them to your mom.|I’ll stitch her name on the ribbon.|Mom wears that ribbon in her hair every day!
   How about a bouquet for Bomi?|For me? I’ll put it on my desk!|Another tulip opened on my desk!
   What color thread?|Silver, like Mom’s fur.
   Do you have a vase?|My little baby bottle fits just right!`,
   `О ком вы думали, выбирая цветы?|О маме! Она любит жёлтые тюльпаны.
   Кто первым зашёл в лавку?|Мама! Она пришла ещё до открытия.
   Подарите букет маме.|Вышью её имя на ленте.|Мама каждый день вплетает ленту в косу!
   А если подарить его Боми?|Себе? Поставлю на свой стол!|На столе распустился ещё один тюльпан!
   Какого цвета будет нить?|Серебристая, как мамина шёрстка.
   У вас есть ваза?|Моя детская бутылочка как раз подойдёт!`),
  scene(
   `눈을 감으면 뭐가 보여요?|오븐 불빛이랑 창가의 새벽빛요.
   물감은 뭘 챙겨 왔어요?|꿀빛이랑 하늘빛 두 통이요!
   꿀빛으로 시작해 봐요.|버터가 녹는 것처럼 번지게 할래요.|꿀빛 그림에 벌이 앉았지 뭐예요!
   새벽 하늘빛은 어때요?|그 위에 김이 모락모락 피게 할래요.|김을 그리다 구름 빵집이 됐어요!
   붓에 뭐가 묻었네요.|앗, 물감 대신 진짜 버터를 찍었어요!
   김은 어떻게 그려요?|꼬리 끝으로 살살 문질러요.`,
   `What do you see with your eyes shut?|The oven light and the sky at dawn.
   Which paints did you bring?|Two jars, honey gold and sky blue!
   Start with honey gold.|I’ll let it spread like melting butter.|A bee landed on my golden painting!
   Try the blue of dawn.|I’ll paint little curls of steam on top.|The steam turned into a bakery in the clouds!
   What’s on your brush?|Oops! I dipped it in real butter!
   How do you paint steam?|I smudge it with the tip of my tail.`,
   `Что вы видите с закрытыми глазами?|Свет печи и небо на рассвете.
   Какие краски у вас с собой?|Две баночки! Золотая и голубая.
   Начните с золотой.|Пусть растекается, как тёплое масло.|На мою золотую картину села пчёлка!
   Попробуйте голубой рассвет.|А сверху нарисую завитки пара.|Из пара вышла пекарня в облаках!
   Что это на кисти?|Ой! Я макнула её прямо в масло!
   Как вы рисуете пар?|Растираю краску кончиком хвоста.`),
  scene(
   `보낸 분은 누구예요?|숲속 유치원 꼬마들이요. 봉투에 밀 이삭도 그렸어요.
   봉투 뒷면도 볼까요?|숲속 유치원 도장이랑 밀 이삭 그림이 있어요.
   우리 밀 이삭 간판과 똑같네요!|찾았다! 여기 편지 받으세요.|꼬마들이 편지 잘 받았냐고 묻더라고요!
   유치원에 같이 물어봐요.|좋아요. 제 꼬리를 따라오세요!|꼬마들이 다음엔 지도도 그려 준대요.
   수령 도장도 찍을까요?|여기 하트 옆에 꾹 찍어 주세요.
   길이 먼가요?|도토리나무만 돌면 바로예요!`,
   `Who sent it?|The forest preschool! The kids drew a wheat stalk.
   Let’s check the back.|A forest preschool stamp and a drawing of wheat!
   That matches our shop sign!|Found you! Here’s your letter.|The kids asked if you got their letter!
   Let’s ask the kids together.|Great! Follow my tail!|They promised to draw a map next time.
   Do you need a stamp?|Right beside the heart, please.
   Is it far?|Just around the old oak!`,
   `Кто отправитель?|Лесной детский сад! Дети нарисовали колосок.
   Посмотрим сзади?|Печать лесного детского сада и рисунок колоска!
   Как на нашей вывеске!|Нашёл! Вот ваше письмо.|Ребята спрашивали, дошло ли письмо!
   Спросим у детей вместе?|Ура! Бегите за моим хвостом!|В следующий раз дети нарисуют карту.
   Поставить печать?|Рядом с сердечком, пожалуйста.
   Далеко идти?|Сразу за старым дубом!`),
  scene(
   `어디로 떠나요?|구름이 비치는 연못으로요. 버터 빵도 챙겼어요.
   배에 뭘 실었어요?|버터 빵 한 조각이요! 구름 비친 연못에서 먹으려고요.
   ‘버터호’로 해요!|노란 돛을 달아야겠어요.|버터호에 나비 선원이 탔어요!
   ‘구름호’는 어때요?|물 위로 둥실 떠갈 것 같아요!|구름호가 하늘이랑 나란히 달렸어요.
   선장님, 돛은 뭘로 만들죠?|은행잎 한 장이면 충분해요!
   바람이 안 불면요?|제가 살짝 후 불어 줄 거예요.`,
   `Where are you sailing?|To the pond that mirrors the clouds. I packed a butter roll!
   What’s on board?|A butter roll for my picnic at the cloudy pond!
   Call it Butter!|It needs a yellow sail.|A butterfly joined Butter’s crew!
   How about Cloud?|It’ll float like a dream!|Cloud sailed right alongside the sky.
   What will the sail be, Captain?|One golden ginkgo leaf!
   What if there’s no wind?|I’ll give it a tiny puff.`,
   `Куда плывём?|На пруд, где отражаются облака. Я взял сдобную булочку!
   Что на борту?|Булочка с маслом для пикника у пруда с облаками!
   Назовём его «Булочка»!|Нужен жёлтый парус.|На борт «Булочки» поднялась бабочка!
   Как насчёт «Облачка»?|Будет легко скользить по воде!|«Облачко» плыло рядом с небом.
   Из чего будет парус, капитан?|Из золотого листочка гинкго!
   А если не будет ветра?|Я тихонько подую.`)
 ]){
  episodes.push(dialog.map(rows=>rows.slice(0,4)))
  closing.push(dialog.map(rows=>rows.slice(4)))
 }
 // A friend's choice changes the next speaker's opening. Freeze it at the
 // first reply so a different ticket cannot rewrite a conversation in progress.
 const linkAt=episodes.length
 const links=[
  {to:27,from:0,
   start:[
    ['토리 언니 봄이예요. “여기 네 아침이 있어.” 그 쪽지, 아직도 앞치마에 있어요. 이 꽃은 사장님 거예요.','I’m Bomi, Tori’s big sister. “Here’s your breakfast.” That note is still in my apron. These flowers are for you!','Я Боми, старшая сестра Тори. Записка «Вот твой завтрак» до сих пор в фартуке. Эти цветы вам!'],
    ['토리 언니 봄이예요. 그날 토리가 빵을 들고 꾸벅꾸벅 졸던 얘기 들으셨어요? 감사의 꽃다발을 가져왔어요.','I’m Bomi, Tori’s big sister. Did she tell you how she nodded off holding her bread? I brought you flowers!','Я Боми, старшая сестра Тори. Она рассказала, как задремала с булочкой в лапках? Вот вам букет!'],
    ['토리 언니 봄이예요. 동생이 사 온 빵 덕분에 힘든 밤을 견뎠어요. 이 꽃다발, 받아 주실래요?','I’m Bomi, Tori’s big sister. The bread she brought me got me through a long night. These flowers are for you.','Я Боми, старшая сестра Тори. Ваш хлеб помог мне пережить долгую ночь. Примете букет?']
   ],dialog:scene(
   `고마워요! 이 작은 꽃은요?|토리가 고른 데이지예요. 가운데가 달걀빵 같대요.
   토리랑 같이 묶었어요?|네. 동생이 데이지를 한 송이씩 꽂았어요.
   창가에 둘게요.|토리가 지나갈 때마다 보이겠네요!|토리가 창가 데이지에 손을 흔들었대요.
   토리가 앉던 자리에 둘까요?|그럼 그 옆은 제 자리로 맡아 주세요.|나란히 앉았더니 토리가 또 빵 끝을 제게 줬어요.
   물은 얼마나 줄까요?|줄기 끝만 살짝 잠기면 돼요.
   두 분 자리를 비워 둘게요.|이번엔 제가 동생 아침을 살래요!`,
   `Thank you! What’s this tiny flower?|A daisy Tori picked. She says the center looks like an egg bun.
   Did you tie these together?|Yes! My sister tucked in each daisy herself.
   I’ll put them in the window.|Tori will see them on her way past!|Tori waved to the daisies in your window.
   How about Tori’s seat?|Then save me the seat beside it.|We sat together and Tori gave me the crust again.
   How much water?|Just cover the tips of the stems.
   I’ll save both seats.|Breakfast is on me this time!`,
   `Спасибо! А что за крошечный цветок?|Маргаритка от Тори. Серединка похожа на булочку с яйцом!
   Вы вместе собирали букет?|Да, Тори сама добавляла каждую маргаритку.
   Поставлю на окно.|Тори увидит их по дороге!|Тори помахала маргариткам в окне.
   Поставим там, где сидит Тори?|Тогда оставьте мне место рядом.|Мы сидели рядом, и Тори опять отдала мне корочку.
   Сколько им нужно воды?|Только прикрыть кончики стеблей.
   Оставлю вам два места.|В этот раз я угощаю сестрёнку!`)},
  {to:28,from:29,
   start:[
    ['도토가 밀 이삭 간판으로 편지를 배달했대요. 우리 둘이 그 간판을 우표로 만들고 있어요!','Doto delivered a letter by recognizing your wheat sign. We’re turning it into a stamp!','Дото доставил письмо по вывеске с колоском. Теперь мы рисуем её на марке!'],
    ['도토랑 유치원 지도를 그리다 우표도 만들기로 했어요. 빈 귀퉁이에 뭘 그릴까요?','Doto and I drew a preschool map. Now we’re making a stamp. What goes in the corner?','Мы с Дото рисовали карту для малышей. Теперь делаем марку. Что добавить в уголок?'],
    ['도토가 배달할 편지에 제가 우표를 그려요. 작은 귀퉁이가 비었어요.','I draw stamps for Doto’s letters. There’s a tiny empty corner on this one.','Я рисую марки для писем Дото. Вот тут остался пустой уголок.']
   ],dialog:scene(
   `도토가 부탁했나요?|네, 아이들이 한눈에 알아볼 그림이래요.
   얼마나 작은 우표예요?|도토 발톱만 해요. 한 가지만 더 그릴 수 있어요.
   도토의 꼬리는 어때요?|휘리릭 한 번이면 되겠어요!|도토가 꼬리 우표를 가방에 붙였어요.
   잼 묻은 발자국을 그려요.|제 앞발에 딸기잼을 묻혀 볼게요.|발자국 우표를 보고 아이들이 고양이 우체국을 그렸어요.
   꼬리가 붓 같네요.|그래서 도토가 제 조수예요!
   잼은 조금만 써요.|어쩌죠, 벌써 두 발이 다 분홍이에요.`,
   `Did Doto ask for it?|Yes, something the children will recognize.
   How tiny is the stamp?|As small as Doto’s claw. Just one detail will fit.
   What about Doto’s tail?|One swoosh of my brush!|Doto stuck the tail stamp on his satchel.
   A paw print in jam?|I’ll dip my paw in strawberry jam.|The kids saw the paw print and drew a kitten post office.
   His tail looks like a brush.|That’s why he’s my assistant!
   Just a dab of jam.|Oops. Both paws are pink already.`,
   `Дото попросил?|Да, чтобы малыши сразу узнали рисунок.
   А какого размера марка?|С коготок Дото. Поместится ещё одна деталь.
   Как насчёт хвоста Дото?|Один взмах кисточкой!|Дото приклеил марку с хвостом на сумку.
   А след лапки в варенье?|Макну лапку в клубничное варенье.|Увидев след, дети нарисовали кошачью почту.
   Хвост похож на кисточку.|Поэтому Дото мой помощник!
   Только капельку варенья.|Ой, обе лапки уже розовые.`)},
  {to:29,from:1,
   start:[
    ['출근길 친구가 버터 골목을 알려 줬어요. 우편함 하나가 주인 없이 비어 있네요.','My commuter friend showed me Butter Lane. One mailbox has no owner.','Друг показал мне Масляный переулок по пути на работу. Там пустует почтовый ящик.'],
    ['아침 기차 타는 친구랑 일곱 분 산책길을 걸었어요. 벤치 옆에 빈 우편함이 있어요!','My friend and I took the Seven-Minute Walk before the train. There’s an empty mailbox by the bench!','До поезда мы прошли с другом Семиминутную тропу. У скамьи пустой почтовый ящик!'],
    ['아침마다 역까지 같이 걷는 친구가 빈 우편함을 찾았어요. 뭘 넣어 볼까요?','My walking buddy found an empty mailbox by the station. What should go inside?','Мы с другом по пути на станцию нашли пустой почтовый ящик. Что положим внутрь?']
   ],dialog:scene(
   `누구한테 편지를 쓸까요?|첫 기차를 놓친 누군가요. 친구도 가끔 놓치거든요.
   친구가 또 기차를 놓쳤나요?|네. 다음 기차까지 혼자 기다렸대요.
   ‘천천히 와도 돼’라고 써요.|도토리 모양으로 꼭 접을게요!|친구가 그 편지를 주머니에 넣고 느긋하게 걸었어요.
   다음 기차까지 같이 기다려 줘요.|좋아요! 벤치에 제 가방부터 놓아둘래요.|둘이 수다 떨다 다음 기차도 놓칠 뻔했어요.
   도토리가 잘 들어갈까요?|종이라 납작하답니다!
   간식도 챙겨 드릴까요?|반으로 갈라 같이 먹을게요.`,
   `Who should we write to?|Someone who missed the first train. My friend does that sometimes.
   Did your friend miss the train again?|Yes. He waited for the next one all alone.
   Write “Take your time.”|I’ll fold it into an acorn!|My friend put the note in his pocket and took a slow walk.
   Wait for the next train with him.|I’ll save a spot on the bench with my bag!|We chatted so much we almost missed the next train too.
   Will an acorn fit?|A paper one is flat!
   Need a snack?|We’ll split it in half.`,
   `Кому напишем?|Тому, кто опоздал на первый поезд. Мой друг иногда опаздывает.
   Друг снова опоздал на поезд?|Да. Следующего он ждал совсем один.
   Напишите «Не спеши».|Сложу письмо в форме жёлудя!|Друг положил записку в карман и пошёл не спеша.
   Подождите с ним следующий поезд.|Займу место на скамейке сумкой!|Мы так заболтались, что чуть не пропустили и следующий поезд.
   А жёлудь влезет?|Бумажный совсем плоский!
   Дать вам что-то перекусить?|Разделим поровну.`)},
  {to:30,from:28,
   start:[
    ['나비가 꿀빛 그림으로 제 배에 돛을 달아 줬어요. 벌 한 마리도 따라왔어요!','Nabi made me a sail from her golden painting. A bee followed us!','Наби сделала парус из золотой картины. За нами увязалась пчёлка!'],
    ['나비가 구름 빵집 그림을 제 배의 돛으로 선물했어요. 진짜 구름까지 갈 수 있을까요?','Nabi gave me a sail painted with her cloud bakery. Could I sail up to a real cloud?','Наби подарила парус с облачной пекарней. Доплывём до облаков?'],
    ['나비가 제 배에 그림을 그려 줬어요. 첫 승객으로 초대하고 싶어요.','Nabi painted my boat. I want her to be my first passenger.','Наби расписала мой кораблик. Хочу пригласить её первой в плавание.']
   ],dialog:scene(
   `나비도 같이 타나요?|타고 싶대요. 그런데 종이배가 너무 작아요.
   나비에게 표를 보냈어요?|아직요. 배에 나비 발 하나만 들어가거든요.
   연못가에서 같이 배를 띄워요.|나비가 밀고 제가 바람을 불게요!|나비랑 연못을 한 바퀴 돌며 배를 따라갔어요.
   나비 닮은 종이 인형을 태워요.|분홍 코는 제가 그릴래요.|종이 나비 선장님이 무사히 돌아왔어요!
   출발 신호는 누가 줘요?|나비가 야옹 하면 출발이에요!
   수염도 잊지 마세요.|가는 붓을 빌려 와야겠어요!`,
   `Will Nabi sail with you?|She’d love to, but the paper boat is tiny.
   Did you send Nabi a ticket?|Not yet. Only one of her paws fits.
   Launch it together from shore.|She can push and I’ll blow!|Nabi and I followed the boat all around the pond.
   Make a little paper Nabi.|I’ll paint her pink nose.|Captain Paper Nabi came home safe!
   Who gives the signal?|We set sail at the first meow!
   Don’t forget her whiskers.|I’ll borrow a fine brush!`,
   `Наби поплывёт с вами?|Она мечтает об этом, но кораблик крошечный.
   Вы отправили Наби билет?|Ещё нет. В лодку влезает только одна её лапка.
   Запустите его с берега вместе.|Она подтолкнёт, а я подую!|Мы с Наби обошли весь пруд вслед за корабликом.
   Сделайте Наби из бумаги.|Нарисую ей розовый носик.|Капитан Наби из бумаги вернулась целой и невредимой!
   Кто даст сигнал?|Отплываем по первому «мяу»!
   Не забудьте про усы.|Одолжу тонкую кисточку!`)}
 ]
 for(const {dialog} of links){
  episodes.push(dialog.map(rows=>rows.slice(0,4)))
  closing.push(dialog.map(rows=>rows.slice(4)))
 }
// One packing request and one farewell per guest. Rows are indexed by the
// guest identity, not the order type (several seasonal visitors share art).
const parcels=[
`언니가 열기 쉽게 리본을 느슨하게 묶어 주세요.|한쪽만 당기면 되네요. 언니도 좋아하겠어요!
역까지 뛰어도 괜찮게 묶어 주실래요?|이제 한 손으로 기차표도 꺼낼 수 있겠어요.
책갈피로 쓸 수 있게 리본을 길게 남겨 주세요.|오늘 읽던 페이지에 딱 맞겠어요.
소풍 바구니에 쏙 들어가게 부탁해요.|돗자리 펴자마자 몽글이랑 열어 볼게요.
첫 향을 놓치기 싫어요. 뚜껑을 살짝 덮어 주세요.|수첩 첫 줄에 이 향부터 적어야겠어요.
간식 모임에 가져갈 거예요. 같이 풀 수 있게 묶어 주세요.|이번엔 마지막 조각까지 다 같이 나눌게요!
행진에 들고 갈 거예요. 리본도 춤추게 해 주세요.|큰북 소리가 들려요. 이제 출발할 시간이에요!
눈길에도 젖지 않게 한 번만 더 감싸 주세요.|도토랑 눈을 털고 나눠 먹을게요.
꽃 한 송이 꽂을 틈만 남겨 주실래요?|꽃병 옆에 두면 오늘은 저만의 꽃밭이겠어요.
조개껍데기 옆에 넣을 거예요. 꼭 묶어 주세요.|파도 소리 들으면서 한입 먹을래요!
단풍잎 하나 끼워도 될까요?|이 가을빛을 그대로 그려야겠어요.
콧노래에 맞춰 매듭을 묶어 줄래?|리본까지 통통, 우리 가게 노래가 생겼어!
낮잠 깨고 열어 볼래. 살살 묶어 줘.|꿈에서 먼저 한 입 먹을지도 몰라.
리본 양쪽 길이를 똑같이 해 줄래?|딸기만큼 예쁜 매듭이야!
결이 눌리지 않게 부탁할게.|상자 너머로 바삭한 소리가 들려!
작은 조각도 다 챙겨 줄래?|조그만 한입도 보물이라구.
김이 빠지게 뚜껑은 살짝만 닫아 줘.|화덕 앞 친구들한테도 이 향을 전할게!
매듭을 한 번만 묶어 줄래? 세어 볼 게 있어.|오늘은 프레첼보다 예쁜 매듭이네.
리본으로 토끼 귀를 만들어 줄래?|상자가 나한테 윙크했어!
할머니가 풀기 쉽게 끈을 길게 빼 줘.|할머니가 웃으실 얼굴이 벌써 보여.
배낭에 넣을 거야. 튼튼하게 부탁해!|언덕 꼭대기에서 열어 볼게!
리본에 꽃잎이 앉을 자리만 남겨 줘.|꽃밭에서 같이 먹고 싶어졌어.
납작해지면 안 돼. 넉넉한 상자에 담아 줘!|기다린 만큼 폭신해 보여!
별빛이 새지 않게 꼭 묶어 줘.|어라, 리본 끝에서 별이 반짝여.
친구들이랑 펼쳐 볼 거야. 뚜껑도 예쁘게 부탁해.|이번 상자도 우리만의 추억이 되겠어.
왕관보다 멋진 매듭을 부탁하오.|오늘의 왕실 간식으로 정했소!
찻잔 옆에 놓을 작은 선물처럼 부탁해요.|차를 우릴 동안 이 리본부터 감상할게요.
꽃다발 옆에 놓고 싶어요. 손잡이를 만들어 줄래요?|꽃집에 빵 향기가 가득하겠어요!
리본에 연필을 꽂아도 될까요?|그림을 다 그릴 때까지 한입만 참을게요.
배달 가방에 넣게 단단히 묶어 주세요!|오늘은 제 몫도 따뜻하게 배달되겠어요!
물방울이 튀어도 괜찮게 싸 주세요.|선장님 간식, 무사히 승선했어요!`,
`Tie it loosely so my sister can open it easily.|One tug and it opens. She’ll love it!
Can you tie it tight for my sprint to the station?|Now I have a free paw for my ticket.
Please leave a long tail for a bookmark.|It’ll fit right between the pages.
Can you make it fit my picnic basket?|Mongle and I will open it on the blanket.
Close it gently. I want to catch that first scent.|That aroma gets the first line in my notebook.
Tie it so we can open it together at snack club.|We’ll share every last crumb!
Can the bow dance in our parade too?|There’s the drum. Time to march!
An extra fold to keep the snow out, please.|Doto and I will share it after we brush off the snow.
Leave room for one flower, please.|Beside the vase, it’ll be my own little garden.
Tie it tight. My seashell is going beside it.|I’ll take a bite to the sound of the sea!
May I tuck in a maple leaf?|I’ll paint these autumn colors just as they are.
Tie the bow to the tune I’m humming?|The ribbon bounces too. Our shop has a song!
A soft knot, please. I’ll open it after my nap.|I might get the first bite in my dreams.
Could you make the loops exactly even?|That bow is as pretty as a strawberry!
Please don’t squash the layers.|I can hear the crunch through the box!
Can I have the tiny bits too?|Even the smallest bite is treasure.
Leave a little gap for the steam.|I’ll take that scent back to the oven crew!
One knot, please. I’m counting.|A knot prettier than a pretzel!
Can you make bunny ears with the bow?|The box just winked at me!
Leave a long end for Grandma to pull.|I can already see her smile.
A sturdy knot for my backpack, please!|I’ll open it at the top of the hill!
Leave a spot for a petal on the bow.|Now I want to eat in the garden.
A roomy box so it won’t go flat!|Worth the wait! Look how fluffy it is.
Tie it tight to keep the starlight in.|Look, a little star on the ribbon!
Make the lid pretty too. My friends will see it.|Another box for our memories.
A knot finer than my crown, please.|I hereby declare this the royal snack!
Wrap it like a little gift for my tea table.|I’ll admire the ribbon while the tea steeps.
Please add a handle so I can carry the bouquet too.|The flower shop will smell of bread!
Can I tuck a pencil in the bow?|I’ll try not to nibble until my sketch is done.
Tie it tight for my mailbag!|A warm delivery for me today!
Keep the splashes out, please.|Captain’s snack safely aboard!`,
`Завяжите свободно, чтобы сестре было легко открыть.|Стоит потянуть, и готово. Ей понравится!
Завяжете покрепче? Мне бежать на станцию.|Теперь можно свободной лапкой достать билет.
Оставьте длинную ленту для закладки.|Как раз для моей книги!
Поместится в корзинку для пикника?|Расстелим плед и откроем вместе с Монгли.
Прикройте крышку. Хочу сохранить аромат.|Первая строчка в блокноте будет об этом аромате.
Завяжите так, чтобы мы открыли все вместе.|Поделим всё до последней крошки!
Пусть бант тоже танцует на параде!|Слышите барабан? Пора выступать!
Заверните поплотнее от снега.|Стряхнём снег и разделим угощение с Дото.
Оставите место для одного цветка?|Рядом с вазой получится маленький сад!
Завяжите покрепче. Рядом будет ракушка.|Буду лакомиться под шум прибоя!
Можно добавить кленовый листик?|Нарисую эти краски осени!
Завяжешь бант в такт моей песенке?|Лента тоже пляшет. У пекарни есть песня!
Лёгкий узелок, пожалуйста. Открою после сна.|Первый кусочек попробую во сне.
Сделаешь одинаковые петельки?|Бантик красивый, как клубничка!
Только не примни слои.|Хруст слышно даже сквозь коробку!
Соберёшь и маленькие кусочки?|Даже крошка — сокровище.
Оставь щёлочку для пара.|Отнесу этот аромат друзьям у печки!
Один узелок, пожалуйста. Я считаю.|Красивее, чем узел у кренделя!
Сделаешь ушки из ленты?|Коробка мне подмигнула!
Оставь длинный хвостик для бабушки.|Уже вижу её улыбку.
Крепкий узелок для рюкзака, пожалуйста!|Открою на вершине холма!
Оставь на банте место для лепестка.|Как хочется перекусить в саду!
Коробку побольше, чтобы не помять!|Не зря ждали. Какое пышное!
Завяжи потуже, а то звёздный свет убежит.|Ой, на ленточке звезда!
Укрась и крышку, покажу друзьям.|Ещё одна коробка воспоминаний.
Хочу бант краше моей короны!|Объявляю это королевским угощением!
Упакуйте как подарок к чаю.|Буду любоваться бантом, пока чай заваривается.
Сделаете ручку? Мне ещё букет нести.|В цветочной лавке запахнет хлебом!
Можно вставить карандаш в бантик?|Постараюсь не откусить, пока не закончу рисунок.
Завяжите покрепче для почтовой сумки!|Сегодня и мне доставят тёплую выпечку!
Упакуйте так, чтобы не попали брызги.|Угощение капитана на борту!`
].map(text=>text.split('\n').map(row=>row.split('|')))

// A small promise for the chosen path. The payoff is heard on the next visit.
const promises=[
`바삭한 끝에 언니 이름, 잊지 않을게요!|첫입은 언니 차례예요!
버터 골목에 이 향을 남기고 갈게요.|일곱 분 산책길에 딱 맞는 간식이에요.
밤바다 같은 책갈피가 생겼네요.|노을빛이 책 사이로 비치겠어요.
점박이한테 이름이 생겼다고 알려 줄게요!|오늘은 대장님한테 먼저 인사해야죠!
이 향을 색연필로 남겨 볼게요.|첫입에 떠오른 풍경을 적어 볼게요.
누구한테 나눠 줄지 벌써 궁금해요.|다 같이 한 조각씩 들고 건배할게요!
큰북이 쉴 때 다 같이 인사할게요.|창가에서 박수 소리 기다릴게요!
도토 몫의 차도 보온병에 담을게요.|오늘은 제가 눈길 마중을 나갈게요.
거울 속 꽃도 한입 주고 싶네요.|눈뜨면 꽃이랑 이 향이 먼저 반겨 주겠죠?
저 갈매기 웃음소리, 또 들려요!|돌아오는 배에 손을 흔들어 볼게요.
‘오후 네 시의 파이’라고 서명할게요.|‘바삭한 가을’에 딱 맞는 향이네요.
한입 먹고 마지막 박자에 짝!|노래 맨 끝에 딩, 꼭 넣을게!
꿈에 그 구름이 나오면 이름부터 불러 볼게.|잠들기 전에 베개 밑에 종이부터 넣어야지.
딸기 시계가 간식 시간을 알려 줄 거야.|딸기꽃 한가운데엔 제일 예쁜 걸 올릴래!
눈 감고 첫 소리부터 들어 볼게.|결을 따라 손끝이 간질간질하겠어.
옆집 문을 두드릴 용기가 났어!|아침부터 나온 친구들한테 달려갈게.
쉿, 첫 번째 바삭 소리부터 같이 듣자.|다음 판은 이 노릇한 빛을 보고 구울게!
얕은 홈까지 세고 답을 알려 줄게.|물기를 달리해서 다시 실험해 볼게.
내가 먼저 윙크하면 따라 할까?|동그란 입으로 무슨 말을 할까?
작은 파이 하나씩, 할머니랑 약속할래.|포크 두 개만 챙기면 준비 끝!
새가 부르는 길로 다녀올게!|냇가에 발 담그고 첫입을 먹을래.
오늘부터 꽃잎 한 장씩 그릴래.|내일도 같은 자리에서 찍어 볼게!
다음엔 모래가 다 떨어질 때까지 기다릴게.|한 곡 끝날 때까지 오븐 앞을 지킬게!
창가에 별이 앉을 자리를 내줄게.|별이 집에 가도록 지도를 그려 줄게.
이 뚜껑은 꼭 액자에 걸어 둘게.|첫 초대장은 네 몫이야!
오늘 첫 접시는 신하들 것이오.|회의 탁자 한가운데 놓겠소.
보리차를 구수하게 우려야겠어요.|얼그레이랑 천천히 음미할게요.
상자 옆에 ‘여기 네 아침이 있어’라고 적어 둘게요.|오늘은 언니 옆에 제 의자도 놓을게요.
손잡이가 있으면 언니도 꺼내기 편하겠어요.|얇은 주머니째 가방에 쏙 넣을게요.
꽃 그림 옆에 버터 향을 놓아둘게요.|산뜻한 향에 언니가 웃겠어요.
답례 쪽지를 봉투가 있던 자리에 둘게요.|언니랑 봉투의 작은 흔적을 찾아볼게요.
발소리가 나면 살짝 손을 흔들어 볼게요.|따뜻한 물 한 잔도 문 옆에 놓을게요.
서로 골라 준 컵에 우유를 따를게요.|이름표 두 장이면 우리만의 식탁이에요.
서로 첫 조각을 건네면 동시에 웃겠죠?|오늘 날짜를 적어서 오래오래 간직할게요.
그 골목을 다시 걸어 볼게요.|집에 가면 골목길을 그려 볼게요.
오늘은 고양이 뒤를 따라가 볼게요.|눈을 천천히 깜빡이며 인사할게요.
같이 먹던 빵 이야기로 편지를 시작할게요.|보고 싶었다는 말부터 적어 볼게요.
소원은 아직 비밀이에요!|내년의 저에게 오늘의 향을 적어 둘게요.
엄마께 노란 튤립도 함께 드릴래요.|오늘은 저한테 꽃을 선물할래요.
꿀빛 물감부터 꺼내야겠어요.|새벽 하늘빛을 먼저 칠할게요.
꼬마들에게 편지가 잘 도착했다고 전할게요!|꼬마들에게 주소를 물어보고 올게요!
버터호의 첫 간식이에요!|구름호에 싣고 출발할게요!
창가의 데이지 소식을 토리한테 전할게요.|다음엔 그 자리에 토리랑 앉을래요.
우표 귀퉁이에 도토의 꼬리가 쏙 들어가겠어요!|잼 발자국 우표라니, 달콤한 편지가 되겠어요!
‘천천히 와도 돼’ 하고 전할게요.|다음 기차가 올 때까지 곁에 있을게요.
나비와 연못에서 같이 띄울래요.|나비를 닮은 종이 선원이 생기겠네요!`,
`I’ll write her name on the crisp end!|She gets the first bite!
I’ll leave this scent on Butter Alley.|A snack for the seven-minute walk!
A midnight sea between the pages.|A sunset tucked into my book!
I’ll tell Dot about that new name!|Better salute the Captain first!
I’ll capture this scent in color.|I’ll sketch the place this bite takes me.
Who will the winner share with?|A toast with a crumb each!
We’ll bow when the drum rests.|I’ll listen for claps at the window.
I’ll pack some tea for Doto too.|My turn to go meet him in the snow.
Even the flower in the mirror gets a bite.|Flowers and this scent to wake up to!
I hear the gull laughing again!|I’ll wave to the returning boat.
I’ll sign it Four O’Clock Pie.|Smells just like Crisp Autumn.
One bite, then a clap!|A little ding to end my song!
I’ll call that cloud by name in my dream.|Paper under the pillow before bed!
My berry clock will tell us when to eat.|The best berry goes in the middle!
Eyes shut. I’ll listen for the crunch.|I’ll trace the layers with one paw.
Now I can knock on the neighbor’s door!|Off to share with the early shift!
Let’s listen for that first crackle.|I’ll match that golden color next time!
I’ll count the shallow grooves too.|I’ll try changing the moisture.
Will it wink back at me?|What will that round mouth say?
One little pie each for Grandma and me.|Two forks and we’re ready!
I’ll follow the birdsong.|First bite with my feet in the stream!
One petal a day, starting today.|Another picture from the same spot tomorrow!
I’ll wait for the last grain of sand.|One whole song before I check the oven!
I’ll save a window seat for the star.|I’ll draw the star a map home.
I’ll frame this lid!|The first invitation is yours.
My court shall have the first plate.|It goes in the middle of the council table.
Time to brew some barley tea.|I’ll savor it with Earl Grey.
I’ll leave a note saying “Here’s your breakfast.”|I’ll pull up a chair beside my sister.
That handle will make it easy for her.|The slim pouch will fit in her bag.
A buttery scent beside the drawing.|She’ll smile at that fruity scent.
I’ll leave a thank-you where the bag was.|We’ll look for tiny clues on the bag.
I’ll wave when I hear footsteps.|I’ll leave warm water by the door too.
Milk in the cups we chose for each other!|Two place cards for our table.
Let’s see who offers the first bite first!|I’ll write today’s date on the bag.
I’ll walk down that lane again.|I’ll draw the lane from memory.
I’ll follow the cat today.|I’ll try a slow blink.
I’ll start my letter with the bread we shared.|I’ll write “I missed you” first.
My wish is still a secret!|I’ll describe this scent to next year’s me.
A yellow tulip for Mum too!|I’ll treat myself to a flower.
Honey gold goes on first.|I’ll start with the blue of dawn.
I’ll tell the children their letter arrived!|I’ll ask the children about that address.
The Butter’s first picnic!|All aboard the Cloud!
I’ll tell Tori about the daisy by the window.|I’ll sit there with Tori next time.
Doto’s tail will fit in the corner of the stamp!|A jam paw print will make the sweetest stamp!
I’ll write “Take your time.”|I’ll stay until the next train.
Nabi and I will launch it at the pond.|A paper sailor just like Nabi!`,
`Напишу имя сестры на хрустящем краешке!|Первый кусочек сестре!
В Масляном переулке запахнет выпечкой.|Перекус для семиминутной прогулки!
Ночное море между страницами!|Закат спрячется в книге.
Надо сказать утёнку, что у него есть имя!|Сначала отдам честь капитану!
Передам этот аромат в красках.|Запишу, куда меня перенесёт первый кусочек.
С кем же поделится победитель?|Поднимем по кусочку вместе!
Поклонимся, когда барабан замолчит.|Буду ждать хлопков у окна.
Возьму в термосе чай и для Дото.|Моя очередь идти навстречу по снегу.
И цветку в зеркале достанется кусочек!|Проснусь среди цветов и этого аромата.
Опять слышу смех чайки!|Помашу кораблю на обратном пути.
Подпишу «Пирог в четыре часа».|Аромат хрустящей осени!
Кусочек, и на последний такт хлоп!|Закончу песенку звоном печки!
Во сне позову облачко по имени.|Положу листок под подушку.
Ягодные часы покажут время полдника.|Лучшую ягодку положу в серединку!
Закрою глаза и послушаю хруст.|Проведу лапкой по слоям.
Теперь хватит смелости постучать к соседям!|Бегу угощать утреннюю смену!
Послушаем первый треск корочки.|В следующий раз добьюсь такого же цвета!
Посчитаю и мелкие бороздки.|Попробую изменить влажность.
А вдруг мне подмигнут в ответ?|Что скажет этот круглый ротик?
Нам с бабушкой по маленькому пирогу!|Две вилки, и мы готовы!
Пойду на пение птиц.|Сяду у ручья и опущу лапки в воду.
По лепестку в день!|Завтра сниму с того же места.
Дождусь последней песчинки.|Спою целую песню у печи!
Освобожу звёздочке место у окна.|Нарисую звёздочке дорогу домой.
Вставлю крышку в рамку!|Первое приглашение тебе!
Первое блюдо моим придворным!|Поставлю в центре стола совета.
Заварю ячменный чай.|Буду смаковать с чаем эрл грей.
Оставлю записку «Вот твой завтрак».|Поставлю стул рядом с сестрой.
За ручку сестре будет легко достать.|Тонкий пакет поместится в сумку.
Масляный аромат рядом с рисунком!|Фруктовый аромат вызовет улыбку.
Оставлю записку там, где лежал пакет.|Поищем с сестрой следы на пакете.
Помашу, когда услышу шаги.|Оставлю у двери тёплую воду.
Налью молока в наши чашки.|Две карточки с именами на столе!
Обменяемся первыми кусочками.|Напишу на пакете сегодняшнюю дату.
Пройдусь по тому переулку.|Нарисую улицу по памяти.
Пойду за котом.|Попробую медленно моргнуть.
Начну письмо с нашей выпечки.|Сразу напишу, как скучаю.
Моё желание пока в секрете!|Опишу этот аромат для себя через год.
И жёлтый тюльпан для мамы!|Сегодня подарю цветок себе.
Начну с медового цвета.|Сначала голубой цвет рассвета.
Скажу малышам, что письмо доставлено!|Спрошу у малышей про адрес.
Первый пикник на «Булочке»!|Все на борт «Облачка»!
Расскажу Тори про ромашку у окна.|В следующий раз сяду там с Тори.
Хвост Дото поместится в углу марки!|Сладкая марка со следом лапки в варенье!
Напишу «Не спеши».|Подожду вместе до следующего поезда.
Спустим с Наби кораблик на воду.|Бумажный моряк совсем как Наби!`
].map(text=>text.split('\n').map(row=>row.split('|')))

 const validPick=n=>n===0||n===1
 function clean(raw,id){
  const choice=raw?.last,active=raw?.active
  const validScene=i=>Number.isInteger(i)&&i>=0&&i<episodes.length&&(
   i===ownScene(id)||i>=side&&i<neighborsAt||id===0&&i>=firstTori&&i<side||linkScene(i)&&links[i-linkAt].to===id||isReturn(i)&&(i-personal)%errands.length===id
  )
  const chat={visits:Number.isInteger(raw?.visits)&&raw.visits>=0?Math.min(raw.visits,1000000):0}
  if(validScene(choice?.scene)&&validPick(choice.end))chat.last={scene:choice.scene,end:choice.end}
  chat.talk=Number.isInteger(raw?.talk)?Math.max(0,Math.min(100,raw.talk)):Math.min(100,chat.visits*2)
  chat.linked=raw?.linked===true||linkScene(chat.last?.scene)
  const source=chat.last?.scene
  if(validPick(raw?.token))chat.token=raw.token
  else if(chat.last&&(id===0?source===firstTori:source===ownScene(id)))chat.token=chat.last.end
  if(validScene(active?.scene)&&Number.isInteger(active.ticket)&&active.ticket>=0&&active.ticket<1e8&&
    Array.isArray(active.picks)&&active.picks.length<=3&&active.picks.every(validPick)){
   chat.active={ticket:active.ticket,scene:active.scene,picks:active.picks.slice()}
   if(isReturn(active.scene)&&active.recipeChoice===true&&active.picks.length>=2)chat.active.recipeChoice=true
   if(linkScene(active.scene))chat.active.variant=validPick(active.variant)?active.variant:2
  }
  if(Array.isArray(raw?.pages))chat.pages=raw.pages.slice(-8).map(p=>cleanPage(p,validScene)).filter(Boolean)
  return chat
 }
 function episode(id,o,m){
  if(tori.invitation(o))return firstTori+s.memories.tori.rows.length
  const linked=links[id-counter.neighborStart],pages=m.pages||[],prev=pages.at(-1)
  if(linked&&linked.to===id&&!m.linked&&!pages.some(p=>linkScene(p.scene))&&s.memories.counter.people[linked.from].count>0)
   return linkAt+id-counter.neighborStart
  if(!prev&&!m.visits||linkScene(prev?.scene)||!prev&&linkScene(m.last?.scene))return ownScene(id)
  // A single answer or a silent sale also advances the conversation.
  const recent=pages.slice(-4).map(p=>p.scene)
  const personalScene=personal+id
  if(!recent.includes(personalScene))return personalScene
  if(!recent.includes(personalScene+errands.length))return personalScene+errands.length
  if(!recent.includes(epilogue+id))return epilogue+id
  const all=s.memories.counter.people.flatMap(p=>p.chat?.pages||[]).sort((a,b)=>b.ticket-a.ticket).slice(0,4)
  const choices=visits.map((_,i)=>side+(id+i+(m.visits||0))%visits.length).filter(x=>!recent.includes(x))
  return choices.find(x=>!all.some(p=>p.scene===x))??choices[0]??personalScene
 }
 function delivered(b,o){
  const m=b.chat,a=m?.active
  if(!m)return 0
  const bonus=a?.ticket===o.id?a.picks.length:0
  m.talk=Math.min(100,(m.talk||0)+bonus)
  if(linkScene(a?.scene)&&a.ticket===o.id)m.linked=true
  if(bonus>=2){
   if(linkScene(a.scene))m.linked=true
   if(a.scene>0&&a.scene<=firstTori||a.scene>=neighborsAt&&a.scene<linkAt)m.token=a.picks[1]
   m.last={scene:a.scene,end:a.picks[1]}
   m.visits=Math.min(m.visits+1,1000000)
  }
  delete m.active
  return bonus
 }
 function opening(n,profile){
  if(passage(n))return passage(n)[0][li()]
  if(isReturn(n))return errands[(n-personal)%errands.length][2+li()+(n>=personal+errands.length?3:0)]
  if(n>=neighborsAt)return profile.story
  if(n>=side)return tr(...visits[n-side])
  if(n>=firstTori)return tori.request(n-firstTori)
  return profile.story
 }
 function script(id,o,b,profile){
  const m=b.chat
  const active=m.active?.ticket===o.id?m.active:null
  const n=active?.scene??episode(id,o,m),rows=episodes[n][li()],picks=active?.picks||[]
  const history=[]
  const recent=m.pages?.at(-1)
  const continuation=passage(recent?.scene)
  if(continuation&&recent.picks.length){
   const pick=recent.picks[0]
   history.push({role:'memory',choice:continuation[1+pick*2][li()],text:continuation[5+pick][li()]})
  }else if(recent?.picks.length===1){
   const old=episodes[recent.scene][li()][recent.picks[0]]
   history.push({role:'memory',text:thoughts[li()][recent.scene],choice:old[0]})
  }else if(m.last&&(!recent||recent.picks.length>=2)){
   const old=episodes[m.last.scene][li()][2+m.last.end]
   history.push({role:'memory',text:old[2],choice:recent?.recipeChoice&&recent.scene===m.last.scene?offer(recent.i):old[0]})
  }
  if(n>firstTori&&n<side){
   const letter=tori.reply(n-firstTori-1)
   if(letter)history.push({role:'letter',text:letter})
  }
  const link=links[n-linkAt]
  const variant=link?(active?.variant??s.memories.counter.people[link.from].chat?.token??2):undefined
  let intro=link?tr(...link.start[variant]):opening(n,profile)
  if(profile.trait&&n>=side&&n<neighborsAt)intro=profile.trait+' · '+intro
  if(o.i!=null&&!tori.invitation(o)&&!picks.length&&!isReturn(n)){
   const dish=bakerPath.dish(o)
   if(id===19&&o.i!==8&&n===id)intro+=' '+tr('파이는 집에서 굽고, 기다리면서 먹을 '+dish+'도 사 갈래.','We’ll bake the pie at home. I’ll take '+dish+' for the wait.','Пирог испечём дома, а пока возьму '+dish+'.')
   else if(n===id&&id>=11&&id<27&&o.i!==pair(id)[0])intro+=' '+tr('오늘 주문은 '+dish+'!','Today I’ll have '+dish+'!','Сегодня беру '+dish+'!')
  }
  history.push({role:'guest',text:intro})
  const endings=[
   closing[n][li()][picks[1]??0],
   comeBack(n)
  ]
  const pairs=[rows.slice(0,2),rows.slice(2,4),endings]
  const menu=isReturn(n)&&menuFor(o)
  if(menu||isReturn(n)&&active?.recipeChoice){
   pairs[1]=rows.slice(2,4).map((r,j)=>[offer(menu?menu[j]:o.i),r[1]])
  }
  picks.forEach((p,i)=>{
   const [mine,theirs]=pairs[i][p]
   history.push({role:'me',text:mine},{role:'guest',text:theirs})
  })
  return {history,options:pairs[picks.length]?.map(p=>p[0])||[],scene:n,variant,step:picks.length,menu}
 }
 function choose(k,o,b,view,pick){
  const m=b.chat,previous=m.active?.ticket===o.id?m.active.picks:[]
  if(!validPick(pick)||view.step!==previous.length||view.step>=3||s.orderIds[k]!==o.id)return false
  const menu=menuFor(o)
  const recipeChoice=previous.length===1&&isReturn(view.scene)&&menu&&view.menu===menu
  const keep=previous.length>1&&m.active?.recipeChoice
  if(recipeChoice){
   s.orderRecipe[k]=menu[pick]
   if(menu[pick]>=s.ovenLevel)s.orderQty[k]=Math.min(3,s.orderQty[k])
  }
  m.active={scene:view.scene,ticket:o.id,picks:[...previous,pick],...((keep||recipeChoice)&&{recipeChoice:true})}
  if(linkScene(view.scene))m.active.variant=view.variant
  return true
 }
 // A second closing for every episode. The baker can ask about a
 // particular thread instead of making every guest promise the same thing.
 const followUps=scene(
 `언니가 웃었는지 알려 줄래요?|표정까지 똑같이 흉내 내 볼게요!
내일도 그 길로 와요?|네, 골목에서 재밌는 걸 찾으면 알려 드릴게요.
다음에 그 책도 볼 수 있을까요?|책갈피가 꽂힌 장부터 보여 드릴게요.
그 오리, 다음 소풍에도 올까요?|빈자리를 남겨 둘게요. 오면 꼭 알려 드릴게요!
다음엔 수첩 한 줄만 읽어 주세요.|좋아요. 첫 독자는 사장님이에요.
막내가 뭐라고 할까요?|그 애 반응은 제가 꼭 기억해 올게요.
연습이 끝나면 들려주실래요?|다음엔 제가 박자를 들려드릴게요!
도토는 좀 녹았는지 알려 줘요.|돌아가는 길에 우체통부터 들러 볼게요.
튤립이 자리를 찾으면 알려 주세요.|그땐 고개를 어디로 기울였는지도요!
파도 뒤의 소리도 들려주실래요?|다음에 조개를 들고 나란히 들어요.
그 색으로 뭘 그릴 거예요?|다 그리면 여기 먼저 가져올게요.
보리야, 다음에 들려줄래?|응, 오븐이 딩 하면 시작할게!
다음 꿈도 이야기해 줄래?|깨자마자 달려올게. 아마도…
딸기 배치를 꼭 보여 줘.|먹기 전에 그림부터 그려 둘게.
다음에 나도 들어 봐도 돼?|좋아. 제일 바삭한 걸 골라 올게!
다음에 한 줌만 보여 줄래?|주머니에서 부스러기가 새지 않게 해야겠다.
연습이 끝나면 뭐부터 보여 줄 거야?|가장 잘 구워진 한 판을 들고 올게.
결과가 나오면 알려 줄래?|소금 한 알까지 정확히 세어 줄게.
다음엔 컵케이크 표정도 그려 줄래?|웃는 얼굴이면 내가 먼저 웃을지도 몰라.
할머니 얘기도 들려줄래?|응, 할머니 옆에 꼭 붙어 있을 거야.
어느 길로 갔는지 나중에 알려 줘.|빵집에서 출발하는 지도를 그려 올게!
그 꽃은 어떤 향이야?|다음엔 꽃을 가져올게. 같이 맡아 보자!
다음에도 같이 기다릴까?|응. 이번엔 내가 시간을 잴게!
별 소식도 전해 줄래?|쉿, 너한테만 귀띔해 줄게.
그 상자, 다시 보여 줄래?|좋아. 친구들 글씨도 같이 읽자!
회의장 반응이 궁금한데요.|다음에 그대에게 먼저 들려주겠소.
차와 빵이 잘 어울렸는지 알려 주세요.|다음에는 찻잔도 하나 더 챙겨 올게요.
언니의 아침은 어땠는지 알려 줄래요?|내일은 언니 이야기를 꼭 챙겨 올게요.
가방에 잘 맞았는지 알려 주세요.|언니가 어디서 꺼냈는지도 물어볼게요.
다음에 그 꽃도 보여 줄래요?|창가에 핀 모습을 그려 올게요.
그 봉투의 주인이 누굴까요?|알게 되면 여기로 제일 먼저 올게요.
새벽에 무슨 일이 있었는지 들려줄래요?|첫 햇살이 들면 쪼르르 올게요.
아침 식탁은 어떻게 꾸밀 거예요?|둘이 다 차리면 그림으로 보여 드릴게요.
다음엔 셋이 같이 먹을까요?|의자 하나 더 놓을게요. 가운데 앉으세요!
그 골목 이야기도 더 듣고 싶어요.|그때 먹던 빵 냄새부터 떠올려 볼게요.
고양이가 인사를 받아 줄까요?|다음에 만났을 때 꼬리를 잘 볼게요.
편지를 쓰고 나면 들러 주실래요?|봉투를 부치고 여기서 한숨 돌릴게요.
다음 생일에도 올 거죠?|그럼요. 초 하나만 남겨 주세요.
튤립은 오래 필까요?|마지막 꽃잎까지 잘 돌볼게요.
그림이 마르면 보여 주실래요?|제일 먼저 이 창가에 걸어 볼게요!
꼬마들한테 뭐라고 전할까요?|빵 냄새를 따라 여기까지 왔다고 할게요!
첫 항해는 어디까지 갈까요?|다녀와서 항해 일지를 읽어 드릴게요.
토리도 그 창가를 좋아할까요?|동생한테 물어보고 다음에 알려 드릴게요.
새 우표도 보여 주실래요?|도토가 붙이기 전에 제일 먼저 보여 드릴게요!
다음 열차엔 모두 탈 수 있을까요?|마지막 손님까지 보고 올게요.
나비랑 보낸 하루도 들려주실래요?|나비가 그린 항해 일지를 들고 올게요!`,
 `Will you tell me if she smiled?|I’ll do my best impression of her face!
Same route tomorrow?|Yes! I’ll tell you what I spot in the lane.
May I see that book someday?|I’ll show you the marked page first.
Will the duck come to your next picnic?|I’ll save a spot and let you know!
Read me a line next time?|You’ll be my very first reader.
What will the little one say?|I’ll remember the reaction for you.
Can I hear how rehearsal goes?|I’ll tap the beat for you next time!
Let me know if Doto gets warm.|I’ll check at the mailbox on my way.
Tell me where the tulip settles.|Even which way it tips its head!
Can I hear what follows the waves?|Next time we’ll listen to the shell together.
What will you paint in that color?|You get the first look.
Barley, will you sing it for me?|Sure! My cue is the oven bell.
Tell me your next dream too?|I’ll run over as soon as I wake up. Probably…
Can I see the berry pattern?|I’ll draw it before we eat.
Can I listen next time?|I’ll bring the crunchiest one!
Can I see a handful next time?|I’d better check my pockets for holes.
What will you show me after practice?|My best batch, straight from the oven!
Will you tell me your results?|Down to the very last grain of salt.
Can you draw that cupcake’s face?|If it smiles I might smile first.
Tell me about Grandma too?|I’ll stay right by her side.
Tell me which trail you take.|I’ll draw a map starting from the bakery!
What does the flower smell like?|I’ll bring a flower next time. Let’s smell it together!
Want company while you wait next time?|Yes! I’ll keep time.
Will you bring me news of the star?|Shh, it’ll be our secret.
May I see the box again?|Let’s read all the little notes together!
I wonder what the court will say.|You shall be the first to hear.
Tell me how the tea goes with your pastry.|I’ll bring an extra cup next time.
Tell me how her breakfast goes?|Tomorrow I’ll bring you news of my sister.
Let me know if it fits her bag.|I’ll ask where she took it out, too.
Could you show me that flower?|I’ll draw it on the windowsill for you.
Who left that bag?|As soon as I know, I’ll come right here.
Tell me what happens at dawn?|I’ll hurry over at first light!
How will you set the table?|Once we’re done, I’ll draw it for you.
Breakfast for three next time?|One more chair, and you sit in the middle!
I’d love to hear more about that lane.|I’ll start with the smell of the bread.
Will the cat say hello?|I’ll watch its tail next time.
Come by when the letter’s done?|I’ll post it and take a breather here.
Will I see you next birthday?|Yes! Save a candle for me.
How long will the tulips bloom?|I’ll care for them to the very last petal.
Can I see it once the paint dries?|I’ll hang it in your window first!
What shall we tell the children?|I’ll tell them the smell of bread led me here!
How far will your first voyage take you?|I’ll read you my logbook when I get back.
Will Tori like that window seat?|I’ll ask my little sister and let you know.
Could I see the new stamp?|You’ll see it before Doto sticks it on!
Will everyone catch the next train?|I’ll wait for the very last passenger.
Tell me about your day with Nabi?|I’ll bring the logbook Nabi drew!`,
 `Расскажешь, улыбнулась ли сестра?|Даже покажу её улыбку!
Завтра тем же путём?|Да! Расскажу, что увижу в переулке.
Можно как-нибудь посмотреть книгу?|Сначала покажу страницу с закладкой.
Придёт утка на следующий пикник?|Оставлю ей место и расскажу!
Прочтёте мне строчку в следующий раз?|Вы будете моим первым читателем.
Что скажет младший?|Я запомню его реакцию для вас.
Расскажете, как пройдёт репетиция?|В следующий раз отстучу ритм!
Дайте знать, согрелся ли Дото.|Загляну к почтовому ящику по пути.
Расскажите, где приживётся тюльпан.|Даже куда он наклонит головку!
Дадите послушать, что слышно за волнами?|В следующий раз послушаем ракушку вместе.
Что нарисуете этим цветом?|Сначала покажу вам.
Колосок, споёшь мне потом?|Конечно! Начну со звонком печки.
Расскажешь и следующий сон?|Прибегу, как проснусь. Наверное…
Покажешь узор из клубники?|Нарисую его, прежде чем съесть.
А мне можно послушать?|Принесу самое хрустящее!
Покажешь горсточку в следующий раз?|Проверю, нет ли дырок в кармане.
Что покажешь после тренировки?|Лучшую партию прямо из печи!
Расскажешь о результатах?|Вплоть до последней крупинки соли.
Нарисуешь лицо кекса?|Как бы мне не улыбнуться раньше него!
Расскажешь и о бабушке?|Я буду сидеть рядом с ней.
Расскажешь, какую тропу выберешь?|Нарисую карту от самой пекарни!
Чем пахнет цветок?|Принесу цветок. Понюхаем вместе!
Подождём в следующий раз вместе?|Да! Я засеку время.
Расскажешь о звезде?|Тише, это наш секрет.
Покажешь коробку ещё раз?|Прочтём все записки вместе!
Интересно, что скажут придворные.|Обещаю сначала рассказать вам.
Расскажете, подошёл ли чай к выпечке?|В следующий раз принесу вторую чашку.
Расскажешь, как прошёл завтрак?|Завтра принесу весточку от сестры.
Дай знать, вошло ли в сумку.|Ещё спрошу, где она достала завтрак.
Покажешь мне цветок?|Нарисую его на подоконнике.
Кто оставил пакет?|Как узнаю, сразу приду к вам.
Расскажешь, что случится на рассвете?|Прибегу с первыми лучами солнца!
Как вы накроете на стол?|Когда закончим, нарисую для вас.
В следующий раз позавтракаем втроём?|Добавлю стул, а вы садитесь посередине!
Расскажете ещё про переулок?|Начну с запаха того хлеба.
Кот с вами поздоровается?|В следующий раз посмотрю на его хвост.
Зайдёте, когда допишете письмо?|Отправлю письмо и передохну у вас.
Увидимся в следующий день рождения?|Да! Оставьте мне свечку.
Долго будут цвести тюльпаны?|Буду ухаживать за ними до последнего лепестка.
Покажете, когда краски высохнут?|Сначала повешу картину в вашем окне!
Что передать малышам?|Скажу, что нашёл дорогу по запаху хлеба!
Далеко поплывёте в первый раз?|По возвращении прочту вам судовой журнал.
Тори понравится место у окна?|Спрошу сестрёнку и расскажу вам.
Покажете новую марку?|Да, пока Дото её не наклеил!
Все успеют на следующий поезд?|Дождусь последнего пассажира.
Расскажете, как прошёл день с Наби?|Принесу журнал с рисунками Наби!`
 )
 const comeBack=n=>followUps[li()][n]
 // Keep the actual scene, recipe and choices. Rebuild text in the current
// language. First dated entries stay in sync with the seven album stamps.
 function cleanPage(p,validScene){
  if(!validScene(p?.scene)||!Number.isInteger(p.ticket)||p.ticket<0||p.ticket>=1e8||
     !Array.isArray(p.picks)||p.picks.length>3||!p.picks.every(validPick)||
     typeof p.date!=='string'||!/^\d{4}-\d\d-\d\d$/.test(p.date)||day(new Date(p.date+'T12:00:00'))!==p.date||
     !Number.isInteger(p.i)||!RECIPES[p.i])return null
  return {date:p.date,ticket:p.ticket,scene:p.scene,...(p.recipeChoice===true&&isReturn(p.scene)&&{recipeChoice:true}),stamp:p.stamp===true,picks:p.picks.slice(),i:p.i,card:Number.isInteger(p.card)&&p.card>=0&&p.card<=10?p.card:-1,top:[0,1,2].includes(p.top)?p.top:-1}
 }
 function remember(b,o,handmade,now){
  const m=b.chat
  if(!m||shopRep.mission())return
  const id=counter.key(o),active=m.active?.ticket===o.id?m.active:null
  const scene=active?.scene??episode(id,o,m),date=day(new Date(now))
  const page={ticket:o.id,date,scene,picks:active?.picks.slice()||[],i:o.i,card:o.card??-1,top:handmade?s.fest.batch.topping:-1}
  if(active?.recipeChoice)page.recipeChoice=true
  const pages=m.pages??=[]
  if(pages.at(-1)?.ticket===o.id)return
  // Keep the seven dated postcards. The rest of the eight-entry budget
  // rotates through recent stock deliveries and same-day conversations.
  const stamps=s.memories.studio.guestDays[id]
  page.stamp=!!(handmade&&stamps&&stamps.length<7&&(!stamps.length||stamps.at(-1)<date))
  if(pages.length>=8)pages.splice(Math.max(0,pages.findIndex(p=>!p.stamp)),1)
  pages.push(page)
 }
 const extras=[
  [['걸으면서도 들기 좋게 묶어 주세요.','Could you tie it for the walk?','Завяжете так, чтобы удобно было нести?'],['리본 색도 옛날 그 가게랑 같아요.','Even the ribbon is the same color as the old bakery’s.','Даже лента как в той самой пекарне.']],
  [['리본은 상자 위에 짧게 묶어 주세요.','A short bow on top, please.','Сверху маленький бант, пожалуйста.'],['고양이가 꼬리인 줄 알고 쫓아오면 어쩌죠?','What if the cat thinks it’s a tail?','А вдруг кот примет его за хвост?']],
  [['편지 한 장 끼워도 될까요?','Could I slip a letter under the bow?','Можно вложить письмо под ленту?'],['이제 첫 줄만 쓰면 돼요.','All I need now is the first line.','Осталось придумать первую строчку.']],
  [['오늘만큼은 선물처럼 부탁해요.','Could you make it a gift today?','Сегодня упакуете как подарок?'],['생일에 직접 푸는 리본이라니!','A birthday bow just for me!','Именинный бант для меня!']]
 ]
 function parcel(o,packed){
  const run=shopRep.mission()
  if(run)return packed?tr('이 매듭처럼 우리도 힘을 합쳐요.','We’re in this together.','Вместе мы справимся.'):
   tr('이 향을 이웃에게도 전하고 싶어요.','Let me take that aroma around the neighborhood.','Хочу поделиться этим ароматом с соседями.')
  const m=counter.bond(o).chat||{visits:0},id=counter.key(o)
  const n=m.active?.ticket===o.id?m.active.scene:episode(id,o,m)
  if(isReturn(n)&&!passage(n)&&m.active?.ticket===o.id&&m.active.picks[0]===0){
   const mark=paper[id][li()]
   return packed?tr(mark+' 그림은 오려서 간직할래요.','I’ll keep the drawing of '+mark+'.','Сохраню рисунок на память!'):
    tr('그림이 보이게 접어 주세요!','Fold it so the drawing shows!','Пусть рисунок будет виден!')
  }
  const extra=extras[n-side]
  return extra?tr(...extra[packed?1:0]):parcels[li()][id][packed?1:0]
 }
 // A short conversation can end after just one question. Leave a small,
 // scene-specific thought without assuming the player chose a second reply.
 const thoughts=[
 `오늘은 제가 바삭한 끝을 양보할 차례예요.
역까지 일곱 분, 오늘은 빵 냄새 따라 걸어갈래요.
다음 장을 넘길 때마다 빵 생각이 나겠어요.
점박이 오리가 또 돗자리 끝을 차지하겠죠?
수첩에 한 칸 남겨 두길 잘했어요.
막내한테 한 조각 더 챙겨 줄래요.
큰북 소리에 맞춰 나눠 먹을게요!
도토가 이 상자를 쥐면 발도 녹겠죠?
튤립이 이쪽으로 고개를 돌린 것 같아요.
조개를 귀에 대고 파도 소리를 더 들어 볼래요.
파이 한 조각만큼 맛있는 색을 찾았어요.
라라라… 이제 마지막 음이 떠오를 것 같아!
오늘 밤엔 구름에서 이 빵을 먹는 꿈을 꿀래.
동그라미 자리에 딸기를 하나씩 올려 봐야지.
첫입에 어떤 소리가 날지 들어 봐야지!
부스러기를 모으면 한 줌 더 생기겠지?
벌써 다음 판을 연습하고 싶어졌어.
프레첼을 한 번 더 들여다봐야겠어.
그 컵케이크한테 먼저 인사하고 올게!
할머니랑 한 접시를 사이에 두고 먹을래.
갈림길에서 이걸 먹고 정해야지!
꽃이 시들기 전에 기억해 둘게.
그 오 분을 더 기다리길 잘했어.
별이 집에 갈 때까지 같이 있어 줄 거야.
이 리본도 그 상자에 넣어 둘게.
회의장에 가져가면 다들 눈이 동그래지겠군.
오늘의 차는 이 향에 맞춰 볼게요.
언니가 잠들기 전에 아침을 꼭 챙겨 줄래요.
가방 속 빈자리에 딱 맞을 것 같아요.
하얀 꽃잎처럼 살며시 옆에 놓아 볼게요.
오늘은 문턱을 잘 살펴볼게요.
창가에서 기다릴 때 언니랑 나눠 먹을래요.
둘만의 아침 식탁이 거의 다 차려졌어요.
오늘은 언니랑 나란히 앉아서 먹을 거예요.
학교 앞 빵집 창문이 떠오르는 향이에요.
그 고양이가 오늘도 길을 알려 주려나요?
친구한테 이 빵 얘기부터 해 볼까요?
제 생일을 기억해 줘서 고마워요.
엄마한테 노란 튤립이랑 같이 보여 드릴래요.
오븐 불빛과 새벽빛을 나란히 칠해 볼게요.
꼬마들 편지를 꼭 전하고 올게요!
연못의 구름까지 싣고 떠나요!
토리한테 데이지 소식을 더 물어봐야겠어요.
꼬마들이 알아볼 만큼 크게 그려 볼게요!
다음 기차가 올 때까지 여기서 기다릴래요.
나비도 탈 방법을 생각해 볼게요.`,
 `My turn to give her the crunchy end.
Seven minutes to the station. I’ll follow the scent!
Every page will remind me of the bakery.
Will that speckled duck claim my blanket again?
I’m glad I left one space in my notebook.
An extra piece for the littlest one!
We’ll share it to the beat of the drum.
This box will warm Doto’s paws.
I think my tulip just leaned this way.
I’ll listen for those waves in the shell again.
I’ve found a color as tasty as pie.
La la la… I almost have that last note!
Tonight I’ll dream of eating this on a cloud.
One berry for each circle I drew!
I can’t wait to hear the first crunch!
I bet the crumbs will make another handful.
I already want to practice on the next batch.
Time to take a closer look at that pretzel.
I’ll go say hi to that cupcake first!
Grandma and I can share a plate.
I’ll decide over a bite at the fork in the trail!
I want to remember the flower before it fades.
Those five extra minutes were worth it.
I’ll stay with the star until it gets home.
I’ll keep this ribbon in that box, too.
The whole court will sit up when they see this!
I’ll pick a tea to match this aroma.
I’ll make sure she eats before she falls asleep.
Just the size of that space in her bag.
I’ll set it down as gently as a petal.
I’ll check our doorstep tonight.
We can share this on our watch by the window.
The table for our little breakfast is almost ready.
Today we’ll sit side by side to eat.
That smells like the bakery by my school.
Will that cat lead the way again today?
Maybe I could write about this bread first.
Thanks for remembering my birthday.
I’ll show Mom the box with the yellow tulips.
I’ll paint oven light and dawn side by side.
I’ll deliver the children’s letter!
Let’s take a cloud from the pond along!
I’ll ask Tori more about the daisies.
I’ll make it big enough for the little ones to see.
I’ll wait here until the next train.
I’ll find a way to fit Nabi on board.`,
 `Сегодня я уступлю ей хрустящий краешек.
До станции семь минут. Пойду на запах!
Каждая страница напомнит мне о пекарне.
Утка с пятнышком снова займёт край пледа?
Хорошо, что в блокноте осталось место.
Младшему отложу ещё кусочек!
Разделим под бой барабана!
Эта коробочка согреет лапки Дото.
Кажется, мой тюльпан наклонился сюда.
Ещё послушаю шум волн в ракушке.
Нашёлся цвет, вкусный как пирог!
Ля-ля-ля… почти слышу последнюю ноту!
Мне приснится, как я ем на облаке.
В каждый кружок положу по ягодке!
Не терпится послушать первый хруст!
Из крошек наберётся ещё горсть.
Уже хочется потренироваться на следующей партии.
Надо ещё раз рассмотреть крендель.
Сначала поздороваюсь с тем кексом!
Поделим с бабушкой одну тарелку.
На развилке перекушу и решу!
Хочу запомнить цветок, пока он не увял.
Стоило подождать ещё пять минут!
Побуду со звездой, пока она не вернётся домой.
Эту ленту тоже положу в ту коробку.
Вот придворные удивятся, когда увидят!
Подберу чай под этот аромат.
Покормлю сестру, пока она не уснула.
Как раз поместится в её сумке.
Положу рядом бережно, как лепесток.
Сегодня присмотрюсь к порогу.
Перекусим с сестрой на дежурстве у окна.
Стол для нашего завтрака почти накрыт.
Сегодня мы сядем завтракать рядом.
Пахнет как в пекарне у моей школы.
Может, и сегодня кот покажет мне дорогу?
Начну письмо с рассказа об этой выпечке.
Спасибо, что помните про мой день рождения.
Покажу маме вместе с жёлтыми тюльпанами.
Нарисую рядом огонь печи и рассвет.
Обязательно доставлю письмо от малышей!
Захватим с собой облако из пруда!
Расспрошу Тори о маргаритках.
Нарисую покрупнее, чтобы дети увидели!
Подожду здесь до следующего поезда.
Придумаю, как взять Наби на борт.`
 ].map(text=>text.split('\n'))
 // Stable identities 0–30. Each return has an errand, a consequence and a later visit.
 const errands=[
 [0,7,'언니가 오늘은 제 앞치마에 쪽지를 넣어 뒀어요.','Bomi slipped a note into my apron this time.','Боми сама положила мне записку в фартук.','꽃집에 제 몫의 작은 의자가 생겼어요.','There’s a tiny chair for me in the flower shop now.','Теперь в цветочной лавке есть мой маленький стул.'],
 [6,1,'도토랑 역까지 일곱 분을 재 봤어요. 빵집에서만 시계가 멈추더라고요.','Doto and I timed our walk. The clock stops at your bakery!','Мы с Дото засекли время. У пекарни часы останавливаются!','오늘은 한 대 늦은 기차를 타기로 했어요.','Today I’m taking the later train.','Сегодня поеду на следующей электричке.'],
 [5,0,'리본 책갈피 사이에 누가 조그만 시를 적어 뒀어요.','Someone tucked a tiny poem under my ribbon bookmark.','Под закладкой из ленты нашлось крошечное стихотворение.','시를 쓴 친구와 마지막 장을 소리 내어 읽었어요.','The poet and I read the last page aloud together.','Мы с автором стихов прочли последнюю страницу вслух.'],
 [3,7,'돗자리 끝에 오리 발자국이 두 배로 늘었어요!','Twice as many duck prints on the picnic rug today!','На пледе сегодня вдвое больше утиных следов!','새끼 오리들이 제 바구니 뒤를 졸졸 따라왔어요.','The ducklings followed my basket all the way here.','Утята всю дорогу шли за моей корзинкой.'],
 [1,8,'수첩에 맛 대신 같이 먹은 사람 이름을 적어 봤어요.','I wrote the names of my tablemates instead of tasting notes.','В блокноте теперь имена друзей за столом вместо оценок.','첫 시식회 초대장은 사장님 거예요.','The first invitation to the tasting is yours.','Первое приглашение на дегустацию — вам.'],
 [2,4,'막내가 마지막 한 조각에 줄을 그어 정확히 나눴어요.','Our youngest drew a line to divide the last piece fairly.','Малыш разметил последний кусочек точно пополам.','오늘은 막내가 모임의 간식 대장이에요.','The little one is our snack captain today.','Сегодня малыш отвечает за угощение.'],
 [2,0,'큰북이 빵집 앞에서 딱 맞춰 멈췄어요. 이번엔 앙코르래요!','The bass drum stopped right outside. They want an encore!','Большой барабан замер у двери. Нас зовут на бис!','단원들이 빵 봉지 바스락 소리로 새 행진곡을 만들었어요.','We made a march out of rustling bread bags.','Из шороха пакетов у нас получился марш.'],
 [3,1,'눈 위의 두 줄 발자국 끝에 도토의 보온병이 있었어요.','Our snowy tracks led straight to Doto’s flask.','Следы на снегу привели прямо к термосу Дото.','오늘은 제가 따뜻한 차를 배달할 차례예요.','My turn to deliver hot tea.','Теперь моя очередь разносить горячий чай.'],
 [5,7,'창가의 튤립이 빵집 쪽으로 고개를 돌렸어요.','My tulip turned to face the bakery.','Мой тюльпан повернулся к пекарне.','봄이에게 첫 꽃잎을 말려 보냈어요.','I pressed the first petal for Bomi.','Первый лепесток я засушила для Боми.'],
 [6,0,'조개를 귀에 대니 갈매기 소리도 들렸어요.','There was a gull calling inside the shell.','В ракушке слышно даже крик чайки.','밀물 전에 갈매기 바위에서 만날 거예요.','We’re meeting on Gull Rock before high tide.','До прилива встретимся у скалы Чаек.'],
 [8,4,'나비가 제 그림에서 진짜 낙엽을 찾아냈어요.','Nabi spotted a real leaf in my painting.','Наби нашла настоящий листок на моей картине.','그 낙엽으로 가을 전시회 초대장을 꾸몄어요.','That leaf adorns the invitation to my autumn show.','Этот лист украсил приглашение на осеннюю выставку.'],
 [0,3,'첫 손님이 내가 흥얼거린 노래를 따라 불렀어!','My first guest hummed my tune back to me!','Первый гость подхватил мою песенку!','이젠 종소리가 나면 둘이 같이 노래해.','Now we sing together when the bell rings.','Теперь по звонку мы поём вдвоём.'],
 [3,7,'창가에 자명종 대신 향기로운 차를 놨어.','I put fragrant tea by the window instead of an alarm.','На окне вместо будильника теперь душистый чай.','오늘은 해가 뜨기 전에 눈이 번쩍 뜨였어.','I woke up before sunrise today!','Сегодня удалось проснуться до рассвета!'],
 [5,4,'그 딸기 여섯 알을 꽃처럼 놓았더니 벌이 왔어.','I made a flower with six berries. A bee came!','На цветок из шести ягод прилетела пчела!','딸기 꽃잎 하나는 네 몫으로 뒀어.','I saved a strawberry petal for you.','Один клубничный лепесток оставлен тебе.'],
 [0,8,'결을 세는 동안 부스러기 탑이 생겼어.','Counting layers left me a tower of crumbs.','Пока шёл подсчёт слоёв, выросла башня крошек.','오늘은 몇 겹인지보다 첫 소리를 들어 볼래.','Today I’ll listen for the first crunch.','Сегодня послушаю первый хруст.'],
 [4,7,'동그란 도넛 반죽을 세 개 쌓으니 눈사람이 됐어.','Three doughnut holes made a snowman.','Три шарика теста стали снеговиком.','눈사람한테 초코 단추를 달아 줬어.','My snowman has chocolate buttons now.','Теперь у снеговика шоколадные пуговки.'],
 [1,0,'화덕 옆에 작은 모래시계를 놓아 봤어.','I tried a little hourglass next to my oven.','У печи появились песочные часы.','마지막 모래 한 알이 떨어질 때 딱 노릇해졌어.','The crust turned gold with the last grain of sand.','Последняя песчинка упала ровно в момент румяной корочки.'],
 [2,1,'매듭 위 소금이 별자리처럼 이어져 보여.','The salt on each knot looks like a constellation.','Соль на узелке похожа на созвездие.','매듭 별자리를 종이에 옮겨 왔어.','I brought a map of my pretzel stars.','Вот карта звёзд с кренделька.'],
 [5,4,'컵케이크에 웃는 입을 그리니까 눈이 더 귀여워졌어!','My cupcake’s eyes got cuter when I added a smile!','С улыбкой глазки кекса стали ещё милее!','오늘은 동생이 그 얼굴을 따라 하더라.','My little sister copied that face today.','Сестрёнка сегодня повторила эту рожицу.'],
 [8,3,'할머니랑 사과나무 밑에서 먹었어. 오늘은 할머니가 살 차례래.','We ate under the apple tree. Grandma insists it’s her treat today.','Мы ели под яблоней. Сегодня угощает бабушка.','할머니가 접시 하나 더 사셨어. 내 이름이 적혀 있어!','Grandma bought a second plate. It has my name on it!','Бабушка купила вторую тарелку. На ней моё имя!'],
 [6,2,'언덕을 넘으니 다람쥐가 내 도시락 자리를 지키고 있었어.','A squirrel was guarding my lunch spot on the hill.','За холмом белка стерегла моё место для привала.','산책 지도에 이 빵집도 그려 넣었어.','I drew your shop on my trail map.','Теперь на карте троп есть твоя пекарня.'],
 [5,8,'딸기꽃이 진 자리에 초록 열매가 맺혔어.','A green berry grew where the blossom was.','На месте цветка появилась зелёная ягодка.','첫 열매가 내 코처럼 빨개졌어!','My first berry is as red as my nose!','Первая ягода уже красная, как мой нос!'],
 [3,1,'구름 식빵을 반으로 자르니 작은 하트 구멍이 있었어.','There was a heart-shaped hole in my fluffy loaf.','В воздушном хлебе нашлась дырочка в форме сердца.','다음 판에선 하트 두 개가 나왔어.','The next loaf had two hearts.','В следующей буханке было два сердца.'],
 [7,5,'길 잃은 별에게 설탕으로 지도를 그려 줬어.','I drew a sugar map for the lost star.','Для заблудившейся звезды готова карта из сахара.','별이 집에 도착했나 봐. 밤하늘이 반짝여.','The star made it home. Look how the sky sparkles.','Звезда вернулась домой. Смотри, как сияет небо.'],
 [7,2,'빈 상자에 친구들이 쪽지를 가득 넣어 줬어.','My friends filled the empty box with notes.','Друзья наполнили пустую коробку записками.','그 쪽지를 엮으니 작은 책 한 권이 됐어.','I bound those notes into a tiny book.','Из записок получилась целая книжечка.'],
 [7,0,'회의가 일찍 끝나니 대신들도 간식 시간을 기다리더군.','The ministers await snack time now that meetings end early.','Теперь министры ждут полдника вместо долгих заседаний.','오늘은 왕관 대신 냅킨을 나눠 주러 왔소.','Today I distribute napkins, not crowns.','Сегодня раздаю салфетки вместо корон.'],
 [6,0,'찻잔을 하나 더 꺼냈더니 손님이 찾아왔어요.','I set out another teacup and a guest arrived.','Стоило достать вторую чашку, и пришёл гость.','그 손님이 차를 직접 골라 오셨어요.','My guest chose the tea this time.','Сегодня гость сам выбрал чай.'],
 [5,3,'토리가 창가 데이지를 보고 귀를 쫑긋했어요.','Tori’s ears perked up at the daisies in the window.','У Тори поднялись ушки при виде ромашек на окне.','토리가 데이지 그림을 제 도시락에 붙여 줬어요.','Tori put a drawing of daisies on my lunch box.','Тори приклеила рисунок ромашек к моей коробке для завтрака.'],
 [0,4,'빵 냄새를 그린 그림에 첫 손자국이 찍혔어요.','Someone left a paw print on my painting of the smell of bread.','На картине с ароматом хлеба появился след лапки.','손자국 주인을 찾았어요. 제 조카였어요!','I found the artist behind that paw print. My niece!','Автор отпечатка нашёлся. Моя племянница!'],
 [1,6,'주소 없는 편지에 드디어 답장이 왔어요.','My letter without an address finally got a reply.','На письмо без адреса наконец пришёл ответ.','답장 봉투에 크루아상 우표를 붙였어요.','I put a croissant stamp on the reply.','На ответе теперь марка с круассаном.'],
 [4,2,'종이배의 첫 승객은 무당벌레였어요.','My paper boat’s first passenger was a ladybird.','Первым пассажиром кораблика была божья коровка.','무당벌레가 오늘은 친구까지 데려왔어요.','The ladybird brought a friend along today.','Сегодня божья коровка привела подругу.']
 ]
 // Each return has a little detail the baker can put on the bag.
 const paper=[
 ['앞치마','an apron','фартук','꽃집에 가서 언니에게 보여 줄게요.','I’ll show my sister at the flower shop.','Покажу сестре в цветочной лавке.'],
 ['기차표','a train ticket','билет','이 표로는 천천히 가는 열차를 탈래요.','This ticket is for the slow train.','По этому билету поеду на тихом поезде.'],
 ['펼친 책','an open book','книгу','이건 시가 있는 페이지에 끼워 둘게요.','I’ll tuck it in at the poem.','Вложу в книгу на странице со стихами.'],
 ['오리 발자국','duck tracks','утиные следы','발자국은 꼭 제 바구니까지 이어 주세요!','Make the tracks lead to my basket!','Пусть следы ведут к моей корзинке!'],
 ['작은 수첩','a notebook','блокнот','수첩 첫 줄에 사장님 이름부터 쓸게요.','Your name goes at the top of my list.','Первым впишу ваше имя.'],
 ['똑같은 두 조각','two equal slices','два равных кусочка','막내가 자를 들고 검사하러 올 거예요.','The little one will check with a ruler.','Малыш придёт проверять с линейкой.'],
 ['큰북','a big drum','барабан','봉투 소리도 박자가 딱 맞아요!','Even this rustle is in time!','Даже пакет шуршит в такт!'],
 ['보온병','a flask','термос','도토가 보면 금방 알아볼 거예요.','Doto will know whose it is.','Дото сразу узнает свой термос.'],
 ['튤립','a tulip','тюльпан','봄이에게 꽃잎 대신 그림을 보낼게요.','I’ll send Bomi a flower that won’t wilt.','Отправлю Боми цветок, который не завянет.'],
 ['조개','a seashell','ракушку','바닷바람에 날아가지 않게 꼭 쥘게요.','I’ll hold on tight in the sea breeze.','У моря буду крепко держать пакет.'],
 ['단풍잎','a maple leaf','кленовый лист','전시회에 이 그림도 걸어도 될까요?','May I hang this at the show too?','Покажем и этот рисунок на выставке?'],
 ['음표','a music note','нотку','이 음으로 노래를 시작해야겠다!','That’s the first note of my song!','С этой ноты начну песенку!'],
 ['해돋이','a sunrise','рассвет','내일은 이 그림보다 일찍 일어날래.','Tomorrow I’ll beat the sun.','Завтра встану раньше солнца.'],
 ['딸기꽃','a berry blossom','цветок клубники','이 꽃엔 벌 대신 내가 먼저 왔네.','I beat the bees to this flower.','К этому цветку я успеваю раньше пчёл.'],
 ['겹겹이 쌓인 빵','flaky layers','слойки','종이에서도 바삭한 소리가 나!','Even the paper crackles!','Даже бумага хрустит!'],
 ['눈사람','a snowman','снеговика','우리 눈사람이랑 똑같이 생겼어!','That looks just like our snowman!','Совсем как наш снеговик!'],
 ['모래시계','an hourglass','песочные часы','모래가 다 떨어질 때까지만 식힐게.','I’ll let it cool till the sand runs out.','Пусть остывает, пока сыплется песок.'],
 ['별자리','a constellation','созвездие','제일 밝은 별은 소금 한 알 크기야.','The brightest star is a grain of salt.','Самая яркая звезда — крупинка соли.'],
 ['웃는 얼굴','a smile','улыбку','동생이 이 표정도 따라 할 거야.','My little sister will copy that face.','Сестрёнка повторит эту улыбку.'],
 ['사과나무','an apple tree','яблоню','할머니가 보면 우리 나무인 줄 아실 거야.','Grandma will recognize our tree.','Бабушка сразу узнает нашу яблоню.'],
 ['다람쥐','a squirrel','белку','언덕 위 친구한테 초상화를 전해 줄게.','I’ll take this portrait to my friend on the hill.','Отнесу портрет другу на холме.'],
 ['빨간 딸기','a red berry','клубничку','내 코랑 나란히 놓고 비교해 봐야지.','I’ll hold it next to my nose to compare.','Сравню её со своим носом.'],
 ['하트 구름','a heart cloud','облако-сердечко','빵 속 작은 하트랑 꼭 닮았네.','Just like the heart inside my loaf.','Как сердечко внутри хлеба.'],
 ['별 지도','a star map','карту звёзд','별이 또 길을 잃으면 이걸 펼쳐 줄게.','I’ll unfold this if a star gets lost.','Если звезда заблудится, разверну карту.'],
 ['편지 봉투','an envelope','конверт','책 마지막 장에 붙여 둘게.','I’ll paste it on the last page.','Вклею на последней странице.'],
 ['왕관','a crown','корону','오늘은 이 봉투에 왕관을 양보하겠소.','Today the bag shall wear my crown.','Пусть сегодня корону носит пакет.'],
 ['찻잔','a teacup','чашку','찻물이 우러나는 동안 그림을 감상할게요.','I’ll admire it while the tea steeps.','Полюбуюсь, пока заваривается чай.'],
 ['데이지','a daisy','ромашку','토리 도시락에 살짝 넣어 둬야겠어요.','I’ll slip this into Tori’s lunch.','Тихонько положу Тори в коробочку с обедом.'],
 ['작은 손자국','a paw print','след лапки','조카의 첫 전시회에 초대할게요.','You’re invited to my niece’s first show.','Приглашаю на первую выставку племянницы.'],
 ['우표','a stamp','марку','이건 답장에 꼭 붙이고 싶어요.','I want this on my next reply.','Приклею на следующий ответ.'],
 ['종이배','a paper boat','кораблик','무당벌레한테도 창가 자리를 내줄래요.','The ladybird gets a window seat too.','Божьей коровке тоже достанется место у окна.']
 ]
 // One tiny ink stamp per guest, printed only if the player offered that drawing.
 const marks=[
  'M9 6Q12 -1 15 6V9L19 19Q12 22 5 19L9 9ZM10 13H14Q14 18 10 16Z',
  'M3 6H21V9Q17 12 21 15V18H3V15Q7 12 3 9ZM15 7V9M15 11V13M15 15V17M8 12H12',
  'M12 7Q8 4 3 6V18Q8 16 12 19Q16 16 21 18V6Q16 4 12 7V19M6 10L9 11M15 11L18 10',
  'M4 12L2 6L6 8L8 4L10 9L13 8L9 14ZM14 20L13 15L16 16L18 12L20 16H22L19 21Z',
  'M6 4H19V20H6ZM4 8H8M4 12H8M4 16H8M11 9H16M11 13H15',
  'M3 17Q2 6 10 7V18ZM14 7Q22 6 21 17L14 18ZM6 14L8 13M16 13L18 14',
  'M4 10Q12 6 20 10V18Q12 22 4 18ZM4 11L8 18L12 12L16 18L20 11M5 3L11 8M19 3L14 8',
  'M9 6V3H15V6M7 9Q7 5 12 6Q17 5 17 9V20H7ZM8 11H16M8 16H16',
  'M6 4L10 7L12 3L15 7L18 4Q19 14 12 13Q5 13 6 4ZM12 13V21Q7 20 5 16Q10 16 12 21Q14 16 19 15',
  'M10 19Q-2 11 6 7Q7 3 12 5Q17 3 18 7Q26 11 14 19ZM7 9L11 17M12 8V17M17 9L13 17',
  'M12 21V10M11 18L3 13L6 12L4 7L10 10L12 3L15 10L20 7L18 12L21 13L13 18',
  'M9 16V6L19 4V14M9 16A3 2.5 0 1 1 3 16A3 2.5 0 1 1 9 16M19 14A3 2.5 0 1 1 13 14A3 2.5 0 1 1 19 14',
  'M3 16H21M6 16A6 6 0 0 1 18 16M12 4V7M4 7L6 9M20 7L18 9M8 20H16',
  'M12 8C6 -2 1 9 8 11C-2 12 5 21 10 15C9 24 18 22 15 15C23 21 23 9 16 11C23 4 13 1 12 8ZM11 11L13 12',
  'M3 10L13 4L21 9L11 15ZM4 14L11 18L20 13M4 17L11 21L20 16',
  'M7 10A5 5 0 1 1 17 10Q24 21 12 21Q0 21 7 10ZM7 10H17M10 6H10.2M14 6H14.2M12 14V15',
  'M5 3H19M5 21H19M7 4C7 13 17 11 17 20H7C7 11 17 13 17 4ZM10 7H14M11 17H13',
  'M4 16L8 6L15 13L20 5M3 16H5M7 6H9M14 13H16M19 5H21M15 18V22M13 20H17',
  'M3 12A9 9 0 1 1 21 12A9 9 0 1 1 3 12M8 10H8.1M16 10H16.1M8 14Q12 19 16 14',
  'M10 20L11 14Q0 17 5 8Q7 1 12 5Q19 1 19 9Q24 16 13 14L15 20ZM8 10H9M13 8H14M16 12H17M6 21H18',
  'M13 15C-2 16 2 -1 9 5C12 9 5 8 9 11Q9 6 15 8L18 5L19 9L22 12L17 13Q18 22 6 20Q4 14 11 14M16 10H16.2',
  'M11 7L8 3L12 5L16 3L14 7C27 6 15 21 12 21C8 21 -3 6 11 7ZM8 11V12M15 11V12M12 15V16',
  'M6 17Q0 14 5 10Q6 5 11 6Q19 2 19 10Q24 14 18 17ZM12 15C4 10 12 8 12 11C13 8 19 10 12 15Z',
  'M11 3L14 9L21 10L16 14L17 21L11 17L5 21L7 14L2 10L9 9ZM14 5L18 3',
  'M3 6H21V19H3ZM3 7L12 14L21 7M4 18L9 12M20 18L15 12',
  'M4 6L9 11L12 4L16 11L21 6L18 18H7ZM7 15H18M12 11V12',
  'M4 10H17Q17 20 10 18Q4 18 4 10ZM17 10Q24 10 18 15H16M4 21H19M8 7Q6 5 9 3M13 7Q11 5 14 3',
  'M12 9C6 -1 19 -1 13 9C24 1 24 13 15 12C26 16 16 23 13 15C17 24 6 23 10 15C1 23 0 12 9 12C-1 11 6 2 12 9ZM11 12H13',
  'M6 17Q12 6 18 17Q19 22 12 19Q5 22 6 17ZM4 9L5 11M9 5V8M15 5V8M20 9L19 11',
  'M5 4H19V20H5ZM9 9L10 8M9 14L12 11L16 15H9ZM3 7H5M19 7H21M3 13H5M19 13H21M3 18H5M19 18H21',
  'M2 13L12 16L22 13L17 20H7ZM6 14L12 5L18 14M12 5V16'
 ]
 function stamp(id,page){
  if(!isReturn(page?.scene)||passage(page.scene)||page.picks[0]!==0)return null
  const ns='http://www.w3.org/2000/svg',seal=document.createElementNS(ns,'svg'),ink=document.createElementNS(ns,'path')
  seal.setAttribute('class','paperSeal');seal.setAttribute('viewBox','0 0 24 24')
  seal.setAttribute('role','img');seal.setAttribute('aria-label',paper[id][li()])
  ink.setAttribute('d',marks[id]);seal.append(ink)
  return seal
 }
 // Personal epilogues: opening, two replies and answers, then two next-visit memories.
const nextVisits=[
  [ // 0
   "꽃집 의자가 둘이 앉기엔 좁아요. 언니한테 뭐라고 할까요?|Our flower shop chair is too small for two. What do I tell my sister?|На стуле в цветочной лавке тесно вдвоём. Что сказать сестре?",
   "무릎을 빌려 달라고 해요|Ask for a lap|Попроситесь на колени",
   "언니 무릎에 앉으면 제가 꽃다발이겠네요!|On her lap I’d be the bouquet!|На коленях у сестры я сама буду букетом!",
   "여기서 한 개 빌려 갈래요?|Borrow a chair here?|Одолжить вам стул?",
   "두 의자 사이엔 빵 바구니를 놓을게요.|I’ll put our bread basket between us.|Между стульями поставлю корзинку с хлебом.",
   "언니 품에서 꽃 냄새를 맡다가 잠들었어요.|I fell asleep among the flowers on her lap.|На коленях у сестры я уснула среди цветов.",
   "의자 돌려드리러 왔어요. 꽃 한 송이도요.|I brought your chair back. And a flower.|Вот ваш стул. И цветок."
  ],
  [ // 1
   "늦은 기차에 타니 늘 뛰던 분이 보여요. 오늘은 눈이 마주쳤는데…|There’s another runner on the later train. Today we made eye contact…|В поздней электричке тоже есть любитель бега. Сегодня мы встретились глазами…",
   "옆자리 비었다고 해요|Offer the next seat|Предложите место рядом",
   "가방부터 치워 둬야겠네요. 늘 두 자리나 차지했네.|I’ll move my bag. It’s been hogging a whole seat.|Уберу сумку. Она давно занимает целое место.",
   "빵 한 조각 건네 봐요|Share a slice|Угостите кусочком",
   "둘 다 숨이 차서 말은 못 해도 이건 통하겠죠?|We’re both out of breath. This needs no words.|Оба запыхались. Тут и слов не надо.",
   "그 자리에 오늘은 제 몫의 커피가 있었어요.|Today a coffee was waiting for me on that seat.|Сегодня на том месте меня ждал кофе.",
   "오늘은 그분이 빵을 반으로 나누더라고요.|Today the other runner split a roll for me.|Сегодня сосед сам разделил булочку."
  ],
  [ // 2
   "시집 맨 뒤에 친구가 빈 줄을 남겼어요. 제 차례라네요.|My friend left the poem’s last line blank for me.|Друг оставил мне последнюю строчку в книге стихов.",
   "리본을 책갈피로 끼워요|Mark it with a ribbon|Вложите ленту",
   "이건 끝이 아니라 잠깐 쉬는 표시군요.|A pause, then, not an ending.|Значит, пауза. Можно не ставить точку.",
   "오늘 들은 소리를 적어요|Write down a sound|Запишите звук",
   "‘딸랑.’ 누군가 문을 여는 걸로 맺을래요.|“Ding.” I’ll end with someone opening a door.|«Дзинь». В конце кто-то откроет дверь.",
   "리본 뒤로 시가 세 줄 더 자랐어요.|Three more lines grew past the ribbon.|За лентой выросли ещё три строчки.",
   "낭독회 때 진짜 문을 열어 다들 웃었어요.|We opened a real door at the reading. Everyone laughed.|На чтении открыли настоящую дверь. Все смеялись."
  ],
  [ // 3
   "꼬마 오리 한 마리가 자꾸 바구니 속으로 쏙 들어가요.|One duckling keeps diving into my basket.|Один утёнок всё время ныряет в мою корзину.",
   "빈 바구니를 내려놔요|Put it down empty|Опустите пустую корзинку",
   "수건도 깔아야지. 졸린 줄은 몰랐네요.|I’ll line it with a towel. The little one must be sleepy.|Постелю полотенце. Наверное, кроха хочет спать.",
   "엄마 오리를 찾아봐요|Look for its mum|Поищем маму",
   "아, 저기 갈대가 흔들려요. 꽥 소리도 들려요!|Look, the reeds are moving! I hear a quack!|Ой, камыши шевелятся. Слышу кряканье!",
   "오리 낮잠은 딱 빵 한 개 먹을 시간이더군요.|A duckling’s nap lasts exactly one bun.|Утёнок проспал ровно одну булочку.",
   "엄마 오리가 제 바구니까지 배웅해 줬어요.|Mama duck saw my basket safely home.|Утка проводила мою корзинку до дома."
  ],
  [ // 4
   "시식회 첫 질문을 못 정했어요. 별점은 빼려고요.|I need a first question for the tasting. No star ratings.|Как начать дегустацию? Хочется обойтись без оценок.",
   "누구랑 먹고 싶나요?|Who would you share it with?|С кем бы вы поделились?",
   "전 늘 혼자 평가했는데, 오늘은 사장님이랑요.|I always judge alone. Today, with you.|Обычно оцениваю в одиночку. Сегодня — с вами.",
   "언제 떠오르는 맛인가요?|When do you crave it?|Когда хочется этого вкуса?",
   "마지막 원고를 넘긴 새벽 네 시요. 딱 그때!|Four in the morning, just after filing my last review.|В четыре утра, когда последняя статья уже в редакции!",
   "시식회에서 가장 많이 나온 답은 ‘엄마’였어요.|“Mum” was the most popular tasting answer.|На дегустации чаще всего отвечали «с мамой».",
   "다들 새벽 네 시에 먹어 보고 싶대요.|Now everyone wants a tasting at four in the morning.|Теперь все хотят дегустацию в четыре утра."
  ],
  [ // 5
   "막내가 간식을 똑같이 나누고도 한 조각이 남았대요.|Our youngest divided everything evenly. One piece left!|Малыш всё поделил поровну. Остался один кусочек!",
   "간식 대장 몫이죠|For the snack captain|Капитану угощений",
   "그럼 대장님 접시에 몰래 올려놔야겠어요.|I’ll sneak it onto the captain’s plate.|Подложу капитану на тарелку незаметно.",
   "한 번 더 나눠요|Divide it again|Поделим ещё раз",
   "부스러기 한 알씩이면 열두 명도 충분하겠네!|A crumb each will feed all twelve of us!|По крошке каждому — хватит всем двенадцати!",
   "막내가 접시를 보고 뿌듯해서 어깨를 폈어요.|The captain saw that plate and stood so tall.|Увидев тарелку, малыш гордо расправил плечи.",
   "부스러기를 세다가 다 같이 웃고 말았어요.|We all burst out laughing counting crumbs.|Мы считали крошки и хохотали."
  ],
  [ // 6
   "행진곡 마지막에 봉지가 찢어졌어요! 다들 거기서 웃는데…|A bag ripped in our finale. Everyone laughed…|В финале марша пакет лопнул. Все засмеялись…",
   "그대로 끝내요|Keep that ending|Оставьте этот финал",
   "웃음도 악보에 그릴 수 있겠어요. 입꼬리 두 개!|I can score laughter. Just two little smiles!|Смех можно записать в нотах. Нарисую две улыбки!",
   "북으로 대답해 봐요|Answer with a drum|Ответьте барабаном",
   "바스락, 툭, 두둥! 한 소절 더 생겼어요.|Rustle, pop, boom! A whole extra bar!|Шорох, хлоп, бум! Ещё один такт!",
   "악보 끝에 관객이 직접 웃음을 그려 줬어요.|The audience drew their own smiles on the score.|Зрители сами нарисовали улыбки в нотах.",
   "북소리가 나자 관객도 발을 굴렀어요.|Even the audience stomped along to the drum.|Под барабан затопал весь зал."
  ],
  [ // 7
   "차 배달을 마치고 보니 눈밭에 작은 발자국이 남았어요.|After my tea rounds I found tiny tracks in the snow.|Разношу чай, а на снегу за мной крошечные следы.",
   "누구 발자국일까요?|Whose tracks?|Чьи следы?",
   "어라, 제 장화 옆으로 새가 콩콩 따라왔어요.|A bird was hopping right beside my boots!|Ой, рядом с сапогами прыгала птичка!",
   "발자국을 그려 두죠|Sketch the tracks|Зарисуем их",
   "눈이 녹아도 길을 잃지 않을 거예요.|Now I’ll know the path even after the thaw.|Теперь и в оттепель дорога не потеряется.",
   "그 새가 오늘은 우편함에서 기다렸어요.|The bird waited at the mailbox today.|Сегодня птица ждала у почтового ящика.",
   "발자국 그림이 첫 배달 지도가 됐어요.|Our sketch became my first delivery map.|Рисунок стал моей первой картой доставки."
  ],
  [ // 8
   "봄이가 꽃잎을 병에 넣었대요. 빈 병 하나가 더 있다는데요?|Bomi put my petal in a jar. She has another empty one.|Боми положила лепесток в баночку. Осталась ещё одна.",
   "씨앗을 보내요|Send seeds|Пошлём семена",
   "한 병엔 어제, 한 병엔 내년 봄이 담기겠네요.|Yesterday in one jar, next spring in the other.|В одной баночке вчера, в другой будущая весна.",
   "토리의 편지를 말아 넣어요|Roll up Tori’s note|Сверните записку Тори",
   "꽃잎처럼 펼쳐 읽을 수 있게 접어 볼게요.|I’ll fold it so it opens like a flower.|Сложу записку так, чтобы она раскрылась цветком.",
   "봄이 창가에 벌써 초록 점이 둘이래요.|Bomi counted two green dots on her sill.|Боми заметила на окне две зелёные точки.",
   "편지를 펼친 봄이가 종이꽃을 보내 왔어요.|Bomi unfolded the note and sent a paper flower back.|В ответ на записку Боми прислала бумажный цветок."
  ],
  [ // 9
   "갈매기 바위에 갔더니 약속한 친구 대신 조개가 둘 놓여 있어요.|Two shells waited at Gull Rock in place of my friend.|У скалы Чайки вместо друга меня ждали две ракушки.",
   "귀에 대 봐요|Listen inside|Прислушайтесь",
   "쉿, 한쪽에서 웃음이… 바위 뒤에 숨어 있었네요!|Wait, a giggle… My friend’s behind the rock!|Слышите смешок? Да он за скалой!",
   "옆에 하나 더 놓아요|Add a third shell|Добавим третью",
   "셋을 나란히 놓으면 작은 돛단배 같겠어요.|Three in a row will make a tiny sailboat.|Три в ряд — получится парусник.",
   "이제 바위 뒤에서 제가 웃을 차례죠.|It’s my turn to giggle behind the rock.|Теперь моя очередь смеяться за скалой.",
   "조개 세 개가 마을 표지가 됐어요.|Those three shells are our village sign now.|Три ракушки стали знаком деревни."
  ],
  [ // 10
   "전시회에 낙엽 초대장을 들고 온 아이가 제 그림도 만져 봐도 되냐네요.|A child brought my leaf invitation and asked to touch the painting.|Ребёнок принёс билет-листочек и хочет потрогать картину.",
   "같이 새 그림을 그려요|Paint one together|Нарисуйте вместе",
   "손바닥을 겹치면 숲이 되겠어요!|Our overlapping paw prints could make a forest!|Отпечатки наших лапок превратятся в лес!",
   "진짜 잎으로 액자를 만들죠|Frame it in real leaves|Рамка из листьев",
   "눈을 감아도 가을인 걸 알겠네요.|You could feel autumn with your eyes closed.|Осень можно будет узнать даже с закрытыми глазами.",
   "둘이 그린 숲에 오늘은 새가 열 마리예요.|Ten birds live in our painting now.|В нашем нарисованном лесу уже десять птиц.",
   "잎사귀 액자 앞에 손을 내민 줄이 길었어요.|Little paws lined up to touch the leaf frame.|К рамке из листьев выстроилась очередь."
  ],
  [ // 11
   "문에 달린 종이 고장 났어. 우리 노래 첫 음을 어디서 찾지?|The doorbell broke. How do we find our first note?|Колокольчик сломался. Где взять первую ноту?",
   "내가 먼저 흥얼거릴게|I’ll hum it|Я начну напевать",
   "응, 네가 숨 쉴 때 내가 이어 부를게.|Then I’ll take over when you need a breath.|А я подхвачу, когда тебе понадобится вдох.",
   "찻잔을 살짝 두드려 봐|Tap a teacup|Звякни чашкой",
   "딩! 이 소리면 아침마다 차부터 마시겠네.|Ting! We’ll have to start each morning with tea.|Дзинь! Придётся начинать каждое утро с чая.",
   "네가 시작한 노래를 집까지 부르고 갔어.|I sang your tune all the way home.|Твоя мелодия звучала всю дорогу домой.",
   "찻잔마다 다른 음이 나. 다음엔 합주하자.|Each cup has its own note. Let’s play a duet.|У каждой чашки своя нота. Сыграем дуэтом?"
  ],
  [ // 12
   "일찍 일어났더니 달이 아직 있어. 누구부터 깨워야 할까?|I woke so early the moon’s still up. Who should I wake?|Так рано, что луна ещё на небе. Кого разбудить?",
   "찻주전자부터|The teapot first|Сначала чайник",
   "하암… 주전자도 나처럼 하품을 하네.|Yawn… It yawns just like me.|А-а-ах… И он зевает, совсем как я.",
   "달님이 잘 때까지 기다리자|Let the moon tuck in|Пусть луна уснёт",
   "그럼 내 담요 반쪽은 네가 덮어.|Then you can have half my blanket.|Тогда держи половинку моего пледа.",
   "이젠 주전자 소리에 눈이 떠져.|Now the kettle wakes me up.|Теперь меня будит чайник.",
   "담요에 아직도 네 빵 냄새가 나.|My blanket still smells like your bread.|Плед до сих пор пахнет твоим хлебом."
  ],
  [ // 13
   "남겨 둔 딸기 꽃잎이 녹아서 분홍 물이 들었어!|Your strawberry petal melted into a pink puddle!|Твой клубничный лепесток растаял. Осталась розовая лужица!",
   "붓을 빌려줄까?|Need a brush?|Дать кисточку?",
   "좋아! 접시 가장자리에 장미를 그릴래.|Yes! I’ll paint a rose on the rim.|Да! Нарисую розу на краешке тарелки.",
   "우유에 섞어 볼까?|Swirl it into milk?|Добавим в молоко?",
   "딸기 구름이다! 수염에 묻으면 닦아 줘.|A strawberry cloud! Tell me if it gets on my whiskers.|Клубничное облачко! Сотри, если попадёт на усы.",
   "장미가 아까워서 접시를 못 씻겠더라.|That rose made it so hard to wash the plate.|Так жалко было смывать розу с тарелки.",
   "분홍 수염을 보고 다들 따라 마셨어.|Everyone saw my pink whiskers and wanted a sip.|Все увидели розовые усы и захотели глоточек."
  ],
  [ // 14
   "첫입 소리를 녹음했는데 와삭 뒤에 이상한 소리가 나.|I recorded the first crunch. What’s that sound after it?|После хруста на записи какой-то странный звук.",
   "더 크게 틀어 봐|Turn it up|Сделай погромче",
   "꼬르륵… 설마 내 배야? 녹음은 여기까지!|Grrrumble… My tummy? End of recording!|Ур-р… Это мой живот? Конец записи!",
   "그 소리로 박자를 맞춰 봐|Tap along|Отбей ритм",
   "와삭, 톡, 톡. 부스러기가 접시를 치는 소리구나.|Crunch, tap, tap. Crumbs hitting the plate!|Хрусть, тук, тук. Это крошки стучат о тарелку!",
   "두 번째 녹음은 배부를 때 했어.|I made the second recording on a full tummy.|На второй записи живот был сытым.",
   "부스러기 박자가 신곡에 들어갔어.|Our crumb beat made it into a song.|Ритм крошек попал в песню."
  ],
  [ // 15
   "도넛 눈사람이 봄에도 같이 있고 싶대. 어떡하지?|My doughnut snowman wants to stay for spring. How?|Снеговик из пончиков хочет остаться до весны. Как быть?",
   "사진을 남기자|Take a picture|Сделаем снимок",
   "초코 단추 하나 떼서 코로 달면 더 잘 나오겠지?|What if a chocolate button became its nose?|Может, сделать ему нос из шоколадной пуговки?",
   "봄옷을 입혀 줘|Dress it for spring|Надень весенний наряд",
   "민트 잎 두 장이면 멋진 나비넥타이야!|Two mint leaves make a splendid bow tie!|Два листика мяты — вот и галстук-бабочка!",
   "눈사람 사진에 나도 코를 맞대 봤어.|I touched noses with the snowman in the photo.|Теперь мы с ним на фото нос к носу.",
   "나비넥타이에서 봄 냄새가 났어.|That bow tie smelled of spring.|От бабочки пахло весной."
  ],
  [ // 16
   "모래시계를 뒤집기도 전에 오븐 앞에 꼬마 제자가 앉았어.|A tiny apprentice is watching the oven before I’ve even set the timer.|Ещё часы не перевернули, а ученик уже у печи.",
   "모래시계를 맡겨 봐|Let them keep time|Доверь ему часы",
   "내가 조수라니! 앞치마부터 반듯하게 매야지.|Me, the assistant! I’d better straighten my apron.|Я теперь помощник! Надо поправить фартук.",
   "향으로 맞혀 보자|Guess by scent|Угадаем по запаху",
   "꼬마 코가 벌써 들썩여. 나보다 먼저 알지도 몰라.|That little nose is twitching. It may beat mine.|Носик уже шевелится. Вдруг он угадает раньше меня?",
   "제자가 날 조수님이라고 불렀어. 꽤 좋더라.|My apprentice called me chief assistant. I liked it.|Мне понравилось звание старшего помощника.",
   "꼬마가 한 발 빨랐어. 오븐보다도!|That little nose even beat the oven timer!|Носик опередил даже таймер!"
  ],
  [ // 17
   "매듭 별자리를 돌려 보니 새로운 모양이야. 뭐로 보여?|I turned my knot constellation around. What do you see?|Поворачиваю созвездие Узла. Что видишь?",
   "나비 두 날개|Butterfly wings|Крылья бабочки",
   "양쪽 별이 번갈아 반짝여. 진짜 날아가겠다.|The stars blink in turns. It might fly away.|Звёзды мигают по очереди. Сейчас взлетит.",
   "손을 잡은 둘|Two holding hands|Двое держатся за руки",
   "그러네. 가운데 작은 별이 우리 손이구나.|Oh! The little star in the middle is our paws.|А маленькая звезда в центре — наши лапки.",
   "어젯밤 나비가 지붕 너머까지 날아갔어.|Last night the butterfly flew over the roof.|Ночью бабочка перелетела через крышу.",
   "가운데 별을 보니 네 손이 생각났어.|That little star reminded me of your paw.|Маленькая звезда напомнила мне твою лапку."
  ],
  [ // 18
   "동생이 오늘은 울상이야. 컵케이크에 어떤 얼굴을 그리지?|My little sister’s sad. Which face goes on her cupcake?|Сестрёнке грустно. Какое лицо нарисовать на кексе?",
   "같이 울어 주는 얼굴|One that cries with her|Тоже грустное",
   "설탕 눈물 하나만. 나도 네 마음 안다고 말이야.|One sugar tear to say I understand.|Одна сахарная слезинка. Чтобы знала, что я понимаю.",
   "한쪽 눈만 찡긋|Give her a wink|Пусть подмигнёт",
   "우리끼리의 비밀 신호야. 옆에 앉아도 좋다는 뜻!|Our secret sign! It means come sit next to me.|Это наш знак! Он значит «сядь рядом».",
   "동생이 설탕 눈물을 먼저 닦아 줬어.|My sister wiped the sugar tear away first.|Сестрёнка первым делом вытерла сахарную слезу.",
   "동생도 윙크해서 나란히 앉았어.|She winked back. We sat side by side.|Она подмигнула в ответ. Мы сели рядом."
  ],
  [ // 19
   "할머니가 내 이름 쓴 접시를 자꾸 찬장 위에 올려놔.|Grandma keeps putting my special plate on the top shelf.|Бабушка ставит тарелку с моим именем на самую верхнюю полку.",
   "오늘이 특별한 날이라고 해|Say today’s special|Скажи, что сегодня праздник",
   "맞아. 올해 첫 사과가 떨어진 날이잖아!|It is! The first apple fell today!|Точно! Сегодня упало первое яблоко!",
   "할머니 접시도 그리자|Make one for her|Распишем тарелку для неё",
   "나란히 두면 사과 하나가 되게 반쪽씩 그릴래.|I’ll draw half an apple on each, so they fit together.|На каждой будет половинка яблока. Сдвинешь — целое!",
   "할머니가 그날을 사과 기념일로 정했어.|Grandma declared it Apple Day.|Бабушка объявила тот день Днём яблока.",
   "두 접시를 붙여 놓고 사과 파이를 나눴어.|We joined the plates and split an apple pie.|Мы сдвинули тарелки и разделили пирог."
  ],
  [ // 20
   "내 산책 지도를 본 다람쥐가 점선을 따라 도토리를 묻었어.|A squirrel buried acorns along the dotted line on my map.|Белка закопала жёлуди вдоль пунктирной линии на моей карте.",
   "그 길에 이름을 붙이자|Name the path|Назовём тропинку",
   "‘겨울 도시락길’ 어때? 다람쥐만 읽게 작게 쓸래.|“Winter Lunch Lane.” In letters only squirrels can read.|«Тропа зимних обедов». Напишу мелко, только для белок.",
   "새싹이 날 때 또 가자|Visit when they sprout|Вернёмся к первым росткам",
   "그땐 그늘에서 먹을 간식도 넉넉히 챙겨야지.|I’ll bring extra treats to share in the shade.|Тогда возьму побольше еды для пикника в тени.",
   "도시락길에 다람쥐 발자국이 늘었어.|Lunch Lane is full of squirrel tracks now.|На Тропе обедов полно беличьих следов.",
   "첫 새싹 옆에 소풍 자리부터 정했어.|I picked a picnic spot by the first sprout.|У первого ростка уже есть место для пикника."
  ],
  [ // 21
   "첫 딸기를 따려는데 작은 달팽이가 꼭 붙어 있어!|I went to pick my first strawberry. A snail is hugging it!|На первой ягоде устроилась улитка!",
   "그건 달팽이 몫으로 둘까?|Leave that one for it?|Оставим ей ягоду?",
   "딸기보다 먼저 친구가 생겼네. 이름은 한입이!|A friend before a harvest! I’ll call it Nibble.|Ещё нет урожая, а уже есть подруга. Назову Крошкой!",
   "잎사귀 다리를 놓자|Make a leaf bridge|Мостик из листа",
   "와, 내 손까지 건너왔어. 간지러워!|It crossed onto my paw. It tickles!|Перебралась ко мне на лапку. Щекотно!",
   "한입이는 이름대로 딱 한 입만 먹었어.|Nibble took exactly one nibble.|Крошка съела ровно одну крошку.",
   "잎사귀 다리에 은빛 길이 생겼어.|There’s a silver trail across our leaf bridge.|На мостике осталась серебряная дорожка."
  ],
  [ // 22
   "하트 모양 빵 두 개를 나란히 뒀더니 하나가 찌그러졌어.|One of my two heart loaves got squished.|Один из моих двух хлебных сердечек помялся.",
   "서로 기대게 놓아 봐|Lean them together|Прислони их друг к другу",
   "어? 서로 꼭 안아 주는 모양이 됐네.|Oh! Now they’re hugging.|Ой, теперь они обнимаются.",
   "내가 그걸 먹을래|I want that one|Мне вот это",
   "그럴 줄 알았어. 사실 제일 폭신한 곳이 거기야.|I knew it. That spot’s the fluffiest bit.|Так и знал. Там самое мягкое место.",
   "서로 안은 하트가 우리 가게 인기 메뉴야.|Hugging hearts are a bestseller now.|Сердечки в обнимку теперь хит.",
   "이건 네가 좋아한 폭신한 쪽이야.|Here’s the fluffy side you liked.|Вот твоя любимая мягкая половинка."
  ],
  [ // 23
   "집으로 돌려보낸 별이 밤마다 창을 똑똑 두드려.|The star I sent home taps on my window every night.|Звезда, которая вернулась домой, по ночам стучит в окно.",
   "두 번 답해 봐|Tap back twice|Стукни дважды в ответ",
   "똑똑. 또 똑똑! 이제 내게도 밤 인사가 생겼어.|Tap tap. Tap tap! My own goodnight signal.|Тук-тук! И ещё раз! Теперь у меня есть ночное приветствие.",
   "창에 작은 지도를 붙여 줘|Put a map in the window|Приклей к окну карту",
   "이번엔 돌아오는 길도 그려야지.|This time I’ll draw the way back here too.|На этот раз отмечу и дорогу обратно.",
   "어젯밤에는 옆집에서도 똑똑 답이 왔어.|Last night the neighbors tapped back too.|Вчера постучали в ответ и соседи.",
   "별이 지도에 빛나는 점을 하나 더 찍고 갔어.|The star left a glowing dot on the map.|Звезда оставила на карте светящуюся точку."
  ],
  [ // 24
   "쪽지책을 묶은 실이 풀렸어. 무슨 순서로 다시 엮을까?|My book of notes came unbound. Which page comes first?|Нитка порвалась. В каком порядке собрать записки?",
   "제일 짧은 쪽지부터|Shortest first|Начни с короткой",
   "‘와 줘.’ 두 글자 덕에 여기까지 왔네.|“Come over.” Two words brought me all this way.|«Приходи». Одно слово привело меня сюда.",
   "빈 쪽지를 맨 앞에|A blank page first|Сначала пустой лист",
   "그럼 오늘 네가 첫 줄 써 줄래?|Will you write the first line today?|Напишешь сегодня первую строчку?",
   "다음 쪽지에는 ‘또 와 줘’라고 썼어.|My next note says “Come back soon.”|В новой записке написано «Приходи ещё».",
   "첫 줄 덕에 다음 이야기가 술술 풀렸어.|After that first line, the whole story came easily.|После первой строки рассказ пошёл сам собой."
  ],
  [ // 25
   "냅킨을 돌렸더니 다들 내게도 하나씩 주는구려. 이 산더미를 어쩌지?|I passed out napkins. Everyone gave me one back! What shall I do with this mountain?|Раздал салфетки, а мне в ответ целую гору! Что с ними делать?",
   "왕관을 접어 봐요|Fold a crown|Сложите корону",
   "오늘은 누구든 왕이 될 수 있겠소!|Today everyone gets to be king!|Сегодня каждый может стать королём!",
   "식탁을 길게 이어요|Join the tables|Сдвинем столы",
   "아하! 이 길이만큼 회의를 줄이면 되겠구려.|Aha! We’ll shorten the meeting by that much!|Вот на столько и сократим заседание!",
   "왕관을 쓴 막내가 첫 명령으로 간식 시간을 정했소.|Our youngest decreed snack time in that crown.|Первый указ юного короля — время перекуса.",
   "긴 식탁 덕에 오늘 회의는 오 분 만에 끝났소.|The long table cut our meeting to five minutes.|За длинным столом совещание заняло пять минут."
  ],
  [ // 26
   "그분이 고른 차에서 낯익은 향이 나요. 무슨 향일까요?|My guest’s tea smells so familiar. What is it?|Чай гостя так знакомо пахнет. Чем же?",
   "구운 사과 향인가요?|Baked apples?|Печёными яблоками?",
   "맞아요. 찻잔 속에 작은 과수원이 있군요.|Yes. A tiny orchard inside a cup.|Да. Целый сад в чашке.",
   "둘이 처음 만난 날?|The day you first met?|Днём вашей встречи?",
   "그날도 비가 왔죠. 젖은 나무 의자 냄새까지 떠올라요.|It rained that day. I can even smell the damp bench.|Тогда шёл дождь. Даже помню запах мокрой скамьи.",
   "그 차를 사과나무 아래서 또 마셨어요.|We had that tea under an apple tree.|Мы снова пили тот чай под яблоней.",
   "비 오는 날이면 그 벤치에 찻잔을 둘 놓아요.|On rainy days I set two cups on that bench.|В дождь я ставлю на ту скамью две чашки."
  ],
  [ // 27
   "토리 도시락에 답장을 넣고 싶어요. 데이지에 어울리는 게 뭘까요?|I want a lunchbox reply for Tori. What goes with daisies?|Хочу оставить Тори ответ в коробочке с обедом. Что подойдёт к ромашке?",
   "꿀벌을 그려요|Draw a bee|Нарисуйте пчёлку",
   "동생 꽃을 찾아 날아가는 중이라고 적을래요.|I’ll write “Flying home to my sister’s flower.”|Подпишу «Лечу домой, к цветку сестрёнки».",
   "꽃 옆에 빈 의자를 그려요|Draw an empty chair|Нарисуйте рядом стул",
   "‘퇴근하면 여기서 만나.’ 토리라면 알아볼 거예요.|“Meet me here after work.” Tori will know where.|«Встретимся здесь после работы». Тори догадается где.",
   "토리가 꿀벌 길을 꽃으로 채워 줬어요.|Tori filled the bee’s path with flowers.|Тори украсила путь пчёлки цветами.",
   "퇴근하니 토리가 그 자리에 앉아 있었어요.|Tori was in that chair when I got off work.|После смены меня на том стуле ждала Тори."
  ],
  [ // 28
   "조카가 손자국 그림에 제목을 달아 달래요. 물감에선 빵 냄새가 나고요.|My niece wants a title for her paw print. The paint smells like bread.|Племяннице нужно название для отпечатка лапки. Краски пахнут хлебом.",
   "‘갓 구운 발자국’ 어때요?|Freshly Baked Tracks?|«Следы из печки»?",
   "그럼 마르기 전에 전시해야겠네요!|Then we should exhibit it while it’s warm!|Тогда надо выставить, пока не остыло!",
   "‘잡고 싶은 향기’는요?|A Scent to Hold?|«Аромат в ладошке»?",
   "그 말 듣고 제 손을 꼭 잡아 주면 좋겠어요.|I hope she takes my paw when she hears that.|Может, услышав это, она возьмёт меня за лапку.",
   "전시 첫날 조카가 그림을 오븐 옆에 걸었어요.|My niece hung her print by the oven for opening day.|На открытии племянница повесила рисунок у печи.",
   "조카가 제 손바닥에도 물감을 묻혀 줬어요.|She painted my paw too.|Племянница раскрасила и мою лапку."
  ],
  [ // 29
   "주소 없는 편지에 붙인 우표가 자꾸 떨어져요. 보낼 수 있을까요?|The stamp keeps peeling off my letter with no address. Can it still travel?|Марка отклеивается от письма без адреса. Оно дойдёт?",
   "창가에 우체통을 두죠|A mailbox by the window|Ящик у окна",
   "매일 여섯 시에 여기서 수거할게요. 첫 우체국이네요!|I’ll collect at six every day. Our first post office!|Буду забирать письма в шесть. Вот и первая почта!",
   "직접 건네면 어때요?|Deliver it yourself?|Вручите лично",
   "사실 받는 분은 제 앞에 있어요. 두 손 내밀어 주세요.|Actually, it’s for you. Hold out both paws.|Вообще-то оно вам. Протяните обе лапки.",
   "어제 여섯 시에 첫 편지가 두 통이나 왔어요.|Two letters arrived at six yesterday!|Вчера в шесть пришло целых два письма.",
   "그 편지를 받던 두 손이 아직도 생각나요.|I remember your paws holding that letter.|Помню письмо в ваших ладошках."
  ],
  [ // 30
   "무당벌레 두 마리가 종이배에 탔는데 한쪽으로 기울어요!|Two ladybirds boarded my paper boat. It’s tipping!|В бумажной лодке две божьи коровки. Её кренит!",
   "반대쪽에 꽃잎을 얹어요|Balance it with a petal|Лепесток на другой борт",
   "수평이 됐어요! 꽃잎 아래로 둘 다 숨어 버렸지만요.|All level! Though now they’ve both hidden under it.|Ровно! Правда, обе спрятались под лепестком.",
   "배 한 척 더 접어요|Fold a second boat|Сложим ещё лодочку",
   "두 배를 실로 이으면 헤어질 일도 없겠어요.|I’ll tie the boats together so they never drift apart.|Свяжу лодки ниткой, чтобы не расстались.",
   "꽃잎 지붕에 밤새 이슬이 맺혔어요.|Dew settled on the petal roof overnight.|За ночь на крыше из лепестка собралась роса.",
   "두 배 사이 실에 작은 깃발도 달았어요.|There’s a tiny flag on the string between our boats.|На нитке между лодками теперь флажок."
  ]
 ].map(row=>row.map(line=>line.split('|')))
 const personal=episodes.length
 const epilogue=personal+2*errands.length
 const passage=scene=>nextVisits[scene-epilogue]
 const pair=id=>errands[id].slice(0,2)
 const isReturn=n=>n>=personal
 const linkScene=n=>n>=linkAt&&n<personal
 // Each scene is saved by its stable index. Older side stories retain all their answers.
 for(let chapter=0;chapter<3;chapter++)for(const [id,row] of errands.entries()){
  const turns=[[],[],[]],ends=[[],[],[]]
  for(let l=0;l<3;l++){
   const t=(...a)=>a[l],first=chapter===0
   const ask=first?t('어떤 빵이 어울릴까요?','What would you pick?','Что посоветуете?'):t('오늘은 어떤 맛이 좋을까요?','What would you bake today?','Что испечём сегодня?')
   const motif=paper[id],a=t('봉투에 '+motif[0]+' 그려 드릴까요?','Draw '+motif[1]+' on the bag?','Нарисовать '+motif[2]+' на пакете?')
   const b=first?t('한입씩 나눠 먹는 건 어때요?','Something to share?','Разделите с друзьями?'):t('오늘은 선물로 싸 드릴까요?','Shall I gift wrap it?','Завернуть в подарок?')
   turns[l]=[
    [a,motif[3+l]+' '+ask],
    [b,(first?t('좋아요, 가장 좋은 조각은 남겨 둘게요.','I’ll save the nicest piece.','Оставлю лучший кусочек.'):t('네! 제가 먼저 맛볼 몫도요.','Yes, with one for me to taste!','Да! И мне на пробу.'))+' '+ask],
    [t('오늘의 추천으로 할까요?','Today’s special?','Сегодняшнее меню?'),t('향이 참 좋네요. 그걸로 주세요.','It smells wonderful. I’ll take it.','Какой аромат! Беру.'),t('봉투에 남은 향 덕에 돌아오는 길에도 웃었어요.','I smiled all the way back at the scent in the bag.','По дороге назад я всё улыбался от запаха из пакета.')],
    [t('다른 맛도 궁금하세요?','Try another flavor?','Попробуем новый вкус?'),t('네, 처음 먹는 순간이 제일 좋아요.','Yes! The first bite is my favorite.','Да! Люблю первый кусочек.'),t('눈을 감고 첫입을 먹었더니 그 순간이 생각났어요.','I closed my eyes and that moment came back.','С первым кусочком ко мне вернулось то самое мгновение.')]
   ]
   if(chapter===2){
    const text=nextVisits[id]
    for(let i=0;i<2;i++)turns[l][i]=[text[1+i*2][l],text[2+i*2][l]+' '+ask]
   }
   ends[l]=[[t('봉투에 오늘 날짜도 쓸까요?','Shall I date the bag?','Написать дату?'),t('네, 오늘을 기억하고 싶어요.','Yes, I want to remember today.','Да, на память.')],[t('첫입은 천천히 드세요.','Take your time with that first bite.','Первый кусочек — не спеша.'),t('그럼 향부터 맡아 볼게요.','I’ll start with the aroma.','Начну с аромата.')]]
   followUps[l].push([t('다음에 맛을 들려주세요.','Tell me how it tastes next time.','Потом расскажете, как на вкус?'),t('한 글자로 표현해 볼게요!','I’ll find just the right word!','Найду самое точное слово!')])
   thoughts[l].push(t('오늘 이야기를 들어 줘서 고마워요.','Thanks for listening today.','Спасибо за разговор.'))
   promises[l].push([t('이 향을 오래 간직할래요.','I’ll treasure this aroma.','Запомню этот аромат.'),t('첫입은 눈을 감고 먹어 볼래요.','I’ll close my eyes for the first bite.','Закрою глаза, когда попробую.')])
  }
  episodes.push(turns);closing.push(ends)
 }
 function menuFor(o){
  const k=s.orderIds.indexOf(o.id),m=s.tasting?.menu?.[k]
  return o.state==='WAITING'&&m?.id===o.id&&m.pair&&!shopRep.mission()&&!tori.invitation(o)?m.pair:null
 }
 function offer(i){
  const dish=name(RECIPES[i])
  return tr(dish+' 추천할게요','Try the '+dish,'Попробуйте «'+dish+'»')
 }
 function words(p,id){
  if(p.picks.length>=2)return promises[li()][p.scene][p.picks[1]]
  if(p.picks.length)return thoughts[li()][p.scene]
  if(p.scene>=firstTori&&p.scene<side||extras[p.scene-side]||id>=11)return thoughts[li()][p.scene]
  return counter.thanks({familiar:id})
 }
 function receipt(o,fallback){
  const id=counter.key(o),p=counter.bond(o).chat?.pages?.at(-1)
  const guest=counter.displayName(id)
  if(!p||p.ticket!==o.id)return guest+'\n'+(counter.note(o,true)||counter.thanks(o))
  const toriPage=p.scene>=firstTori&&p.scene<side
  const [heading,,next]=(fallback||'').split('\n')
  const days=s.memories.studio.guestDays[id]?.length
  const title=toriPage&&heading?.includes('/7')?heading:guest+(days?' · '+tr('방문일 ','Visit days ','Дни визитов ')+days+'/7':'')
  const message=(p.recipeChoice?tr('추천해 준 ','You picked ','Ваш выбор — ')+name(RECIPES[p.i])+'! ':'')+words(p,id)
  return [title,message,toriPage&&next].filter(Boolean).join('\n')
 }
 function caption(id,date){
  const pages=s.memories.counter.people[id]?.chat?.pages
  const p=pages?.find(r=>r.stamp&&r.date===date)||pages?.find(r=>r.date===date)
  if(!p)return ''
  const choice=p.recipeChoice?offer(p.i):p.picks.length?episodes[p.scene][li()][p.picks.length>1?2+p.picks[1]:p.picks[0]][0]:''
  return [choice&&'“'+choice+'”',words(p,id)].filter(Boolean).join(' ')
 }
 function album(el){
  const box=node('details','postBook guestLetters')
  box.append(node('summary','',tr('카운터에 남긴 한마디','At the counter','За прилавком')))
  const pages=s.memories.counter.people.flatMap((b,id)=>(b.chat?.pages||[]).map(p=>({id,p})))
  if(!pages.length)return
  pages.sort((a,b)=>b.p.date.localeCompare(a.p.date)||b.p.ticket-a.p.ticket)
  function draw(){
   if(!box.open||box.children.length!==1)return
   for(const {id,p} of pages){
    const card=node('details','')
    card.append(node('summary','',counter.displayName(id)+' · '+p.date+' · '+(tastingMenu.label(p.card)||name(RECIPES[p.i]))))
    const drawing=stamp(id,p)
    if(drawing)card.append(drawing)
    if(p.top>=0)card.append(node('small','',bakebook.finishName(p.i,p.top)))
    const rows=episodes[p.scene][li()]
    for(let i=0;i<p.picks.length;i++){
     const pick=p.picks[i],pair=i===2?(pick?comeBack(p.scene):closing[p.scene][li()][p.picks[1]]):rows[2*i+pick]
     card.append(node('small','',i===1&&p.recipeChoice?offer(p.i):pair[0]),node('p','',pair[1]))
    }
    const text=passage(p.scene),latest=s.memories.counter.people[id].chat.pages.at(-1)
    if(text&&p.picks.length&&p!==latest)card.append(node('strong','',text[5+p.picks[0]][li()]))
    else card.append(node('strong','',words(p,id)))
    box.append(card)
   }
  }
  box.addEventListener('toggle',draw)
  el.append(box)
 }
 function firstReply(page){
  return episodes[page.scene]?.[li()]?.[page.picks[0]]?.[0]||''
 }
 return {firstReply,pair,stamp,clean,script,choose,delivered,remember,receipt,parcel,caption,album}
})()
