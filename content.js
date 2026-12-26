/* id, ruso, español, sonido ru, sonido es, frases ru, frases es */
const W=[
['day','дай','dame','','','Да́й мяч!|Да́й ру́чку!|Мне? Да́й!','¡Dame la pelota!|¡Dame la mano!|¿Para mí? ¡Dame!'],
['esche','ещё','más','','','Ещё?|Ещё пузы́рь!|Ещё, ещё!','¿Más?|¡Más burbujas!|¡Más, más!'],
['na','на','toma','','','На́ мяч!|На́ я́блоко.|На́!','¡Toma la pelota!|Toma la manzana.|¡Toma!'],
['vse','всё','ya','','','Всё! Ко́нчилось.|Пи́ть — всё.|Всё, пусто́!','¡Ya! Se acabó.|Ya no hay agua.|¡Ya, vacío!'],
['net','нет','no','','','Не́т ми́шки.|Тут? Не́т!|Не́т, не хочу́.','No está el oso.|¿Aquí? ¡No!|No, no quiero.'],
['da','да','sí','','','Да́! Хочу́.|Э́то мя́ч? Да́!|Да́-да́!','¡Sí! Quiero.|¿Es la pelota? ¡Sí!|¡Sí, sí!'],
['privet','привет','hola','','','Приве́т, ми́шка!|Приве́т, ма́ма!|Приве́т!','¡Hola, oso!|¡Hola, mamá!|¡Hola!'],
['poka','пока','adiós','','','Пока́-пока́!|Пока́, маши́на!|Пока́, вода́!','¡Adiós!|¡Adiós, carro!|¡Adiós, agua!'],
['otkroy','открой','abre','','','Откро́й!|Откро́й коро́бку!|Что там? Откро́й!','¡Abre!|¡Abre la caja!|¿Qué hay? ¡Abre!'],
['bah','бах!','¡pum!','','','Ба́х! Упа́л.|Ба́шня — ба́х!|Мя́ч — ба́х!','¡Pum! Se cayó.|La torre, ¡pum!|La pelota, ¡pum!'],
['am','ам!','¡ñam!','','','А́м! Вку́сно.|Ми́шка — а́м!|Ка́ша — а́м!','¡Ñam! Rico.|El oso, ¡ñam!|La sopa, ¡ñam!'],
['mama','мама','mamá','','','Ма́ма ту́т!|Где́ ма́ма?|Это ма́ма.','¡Mamá está aquí!|¿Dónde está mamá?|Es mamá.'],
['papa','папа','papá','','','Па́па ту́т!|Где́ па́па?|Приве́т, па́па!','¡Papá está aquí!|¿Dónde está papá?|¡Hola, papá!'],
['myach','мяч','pelota','бах!','¡pum!','Мя́ч! Большо́й мя́ч.|Мя́ч кати́тся.|Где́ мя́ч?','¡Pelota! Pelota grande.|La pelota rueda.|¿Dónde está la pelota?'],
['mashina','машина','carro','би-би!','¡pi-pi!','Маши́на! Би-би!|Маши́на е́дет.|Пока́, маши́на!','¡El coche! ¡Pi-pi!|El carro se va.|¡Adiós, carro!'],
['sobaka','собака','perro','ав-ав!','¡guau!','Соба́ка! Ав-а́в!|Соба́ка бежи́т.|Соба́ка спит.','¡Perro! ¡Guau!|El perro corre.|El perro duerme.'],
['koshka','кошка','gato','мяу!','¡miau!','Ко́шка! Мя́у!|Ко́шка пьёт.|Где́ ко́шка?','¡Gato! ¡Miau!|El gato bebe.|¿Dónde está el gato?'],
['korova','корова','vaca','му-у!','¡muu!','Коро́ва! Му-у́!|Коро́ва ест.|Больша́я коро́ва.','¡Vaca! ¡Muu!|La vaca come.|Vaca grande.'],
['utka','утка','pato','кря-кря!','¡cuac!','У́тка! Кря-кря́!|У́тка плывёт.|Ма́ленькая у́тка.','¡Pato! ¡Cuac!|El pato nada.|Pato pequeño.'],
['ryba','рыба','pez','буль!','¡glu!','Ры́ба! Бу́ль!|Ры́ба плывёт.|Пока́, ры́ба!','¡Pez! ¡Glu!|El pez nada.|¡Adiós, pez!'],
['yabloko','яблоко','manzana','ам!','¡ñam!','Я́блоко! А́м!|Жёлтое я́блоко.|На́ я́блоко.','¡Manzana! ¡Ñam!|Manzana amarilla.|Toma la manzana.'],
['banan','банан','plátano','ам!','¡ñam!','Бана́н! А́м!|Откро́й бана́н.|Ещё бана́н?','¡Plátano! ¡Ñam!|Abre el plátano.|¿Más plátano?'],
['moloko','молоко','leche','ням!','¡mmm!','Молоко́! Вку́сно.|Пьём молоко́.|Ещё молоко́?','¡Leche! Rica.|Bebemos leche.|¿Más leche?'],
['voda','вода','agua','кап-кап!','¡plic!','Вода́! Кап-ка́п!|Вода́ тёплая.|Пьём во́ду.','¡Agua! ¡Plic!|Agua tibia.|Bebemos agua.'],
['dom','дом','casa','тук-тук!','¡toc-toc!','До́м! Тук-ту́к!|Большо́й до́м.|Идём домо́й.','¡Casa! ¡Toc-toc!|Casa grande.|Vamos a casa.'],
['luna','луна','luna','баю-бай!','¡shhh!','Луна́! Смотри́!|Луна́ там.|Пока́, луна́!','¡Luna! ¡Mira!|La luna está ahí.|¡Adiós, luna!'],
['solnce','солнце','sol','привет!','¡hola!','Со́лнце! Тепло́.|Приве́т, со́лнце!|Где́ со́лнце?','¡Sol! Calorcito.|¡Hola, sol!|¿Dónde está el sol?'],
['poezd','поезд','tren','ту-ту!','¡chu-chu!','По́езд! Ту-ту́!|По́езд е́дет.|По́езд, сто́п!','¡Tren! ¡Chu-chu!|El tren se va.|¡Tren, alto!'],
['botinok','ботинок','zapato','топ-топ!','¡tap-tap!','Боти́нок! Топ-то́п!|Боти́нок на но́гу.|Где́ боти́нок?','¡Zapato! ¡Tap-tap!|Zapato al pie.|¿Dónde está el zapato?'],
['cvetok','цветок','flor','ап-чхи!','¡achís!','Цвето́к! А-а-апчхи́!|Краси́вый цвето́к.|На́ цвето́к.','¡Flor! ¡A-a-achís!|Flor bonita.|Toma la flor.'],
['nos','нос','nariz','би-ип!','¡bip!','Но́с! Би-и́п!|Где́ но́с?|Мо́й но́с, тво́й но́с.','¡Nariz! ¡Bip!|¿Dónde está la nariz?|Mi nariz, tu nariz.'],
['puzyr','пузырь','burbuja','хлоп!','¡plop!','Пузы́рь! Хло́п!|Большо́й пузы́рь.|Ещё пузы́рь?','¡Burbuja! ¡Plop!|Burbuja grande.|¿Más burbujas?']
].map(a=>({id:a[0],ru:a[1],es:a[2],sru:a[3],ses:a[4],pru:a[5].split('|'),pes:a[6].split('|')}));

const tips=[
['Haz una pausa','Сделайте паузу','Ponte a la altura de sus ojos, mira qué le interesa y calla. Tu silencio le deja el primer turno. Una mirada, un gesto o un sonido ya cuentan como turno.','Опуститесь на уровень глаз, посмотрите, что ему интересно, и помолчите. Ваша пауза даёт ему первый ход. Взгляд, жест или звук — это уже ход.'],
['Comenta, no examines','Комментируйте, не экзаменуйте','Cambia «¿qué es esto? di pelota» por «¡pelota! La pelota rueda». No le exijas repetir: modela y sigue jugando.','Вместо «Что это? Скажи: мяч» говорите: «Мяч! Мяч катится». Не требуйте повторять: покажите образец и играйте дальше.'],
['Imita lo que hace','Повторяйте за ним','Si golpea la mesa, golpéala tú también. Si dice «ba», responde «ba». Después añade una palabra: «¡bah! se cayó».','Он стучит по столу — и вы стучите. Он говорит «ба» — и вы отвечаете «ба». Потом добавьте слово: «Бах! Упал».'],
['Añade una palabra','Добавьте одно слово','Él dice «мяч»; tú, «да, большой мяч». Él señala el agua; tú, «agua». Siempre un paso más, no cinco.','Он говорит «мяч», вы: «Да, большой мяч». Он показывает на воду, вы: «Вода». На один шаг больше, не на пять.'],
['Da a elegir entre dos','Предложите выбор из двух','Muestra las dos cosas: «¿manzana o plátano?». Acepta que señale, di la palabra y dásela enseguida. Nunca retengas comida o agua para que hable.','Покажите обе вещи: «Яблоко или банан?» Пусть покажет — назовите и сразу дайте. Никогда не удерживайте еду или воду, чтобы он заговорил.'],
['Misma palabra, muchos lugares','Одно слово — разные места','La pelota en el piso, en el baño, en el cuento, en la calle. Nombra la pelota cuando aparezca de nuevo.','Мяч на полу, в ванной, в книжке, на улице. Снова называйте мяч в разных ситуациях.'],
['Palabra más gesto','Слово вместе с жестом','Di «дай» o «dame» con la mano abierta; «пока» o «adiós» moviéndola. El gesto apoya la palabra mientras llega la voz.','Говорите «дай» с открытой ладонью, «пока» — махая рукой. Жест поддерживает слово, пока не появится голос.']];
/* modo p=persona v=videollamada; título es/ru; pasos es/ru; guion ru/es */
const games=[
['p','Burbujas','Мыльные пузыри','Sopla unas pocas y cierra el frasco.|Haz una pausa y espera su reacción.|A cualquier sonido, gesto o mirada: di la palabra y sopla otra vez.','Выдуйте несколько пузырей и закройте баночку.|Ждите, глядя на него с удивлением.|На любой звук, жест или взгляд скажите слово и дуйте снова.','Ещё? … Ещё! Хлоп!','¿Más? … ¡Más! ¡Plop!'],
['p','La pelota va y viene','Мяч туда-сюда','Siéntense de frente, piernas abiertas.|Rueda la pelota diciendo la palabra.|Extiende la mano, espera y recíbela con alegría.','Сядьте напротив друг друга.|Катите мяч и называйте его.|Протяните руку, подождите и радостно примите мяч.','На мяч! … Дай мяч!','¡Toma la pelota! … ¡Dame la pelota!'],
['p','Torre y ¡pum!','Башня и бах!','Apilen cubos o cajas, una palabra por cubo.|Detente antes de tirarla: «y… y…».|Deja que él la tire y diga lo que salga.','Ставьте кубики, по слову на кубик.|Замрите перед падением: «и-и-и…».|Пусть он сам уронит и скажет, что получится.','Ещё… ещё… и-и-и… бах!','Más… más… y… ¡pum!'],
['p','Caja con animales','Коробка со зверями','Mete tres animales grandes en una caja.|Toquen la caja juntos y sáquenlos uno por uno.|Haz el sonido antes que el nombre.','Положите в коробку трёх крупных зверей.|Постучите вместе и доставайте по одному.|Сначала звук, потом название.','Тук-тук! Кто там? Ав-ав! Собака!','¡Toc-toc! ¿Quién es? ¡Guau! ¡Perro!'],
['p','El baño','Купание','Narra lo que hacen con frases de una o dos palabras.|Viertan agua de un vaso a otro.|Nombra partes del cuerpo al lavarlas. Quédate siempre a su lado.','Комментируйте фразами из одного-двух слов.|Переливайте воду из стакана в стакан.|Называйте части тела, когда моете. Всегда оставайтесь рядом.','Вода! Кап-кап! Моем нос.','¡Agua! ¡Plic! Lavamos la nariz.'],
['p','Cuento a su ritmo','Книжка в его темпе','Deja que él pase las páginas y no leas todo el texto.|Nombra lo que señala, haz el sonido y espera.|Repitan el mismo libro muchos días.','Пусть сам листает, весь текст читать не нужно.|Называйте то, на что он показывает, издайте звук и подождите.|Одну и ту же книжку берите много дней подряд.','Смотри! Кошка! Мяу! … Где кошка?','¡Mira! ¡Gato! ¡Miau! … ¿Dónde está el gato?'],
['v','¡Cucú! por la pantalla','Ку-ку! через экран','Tápate la cara con una tela y espera.|Aparece cuando él mire o haga un sonido.|El adulto que está con él repite el juego allá.','Закройте лицо платком и подождите.|Появитесь, когда он посмотрит или издаст звук.|Взрослый рядом с ним повторяет игру у себя.','Где папа? … Ку-ку! Папа тут!','¿Dónde está papá? … ¡Cucú! ¡Aquí!'],
['v','El mismo juguete en ambos lados','Одинаковая игрушка с двух сторон','Pónganse de acuerdo antes: un carro o una pelota en cada casa.|Hazlo aparecer, sonar y esconderse.|El adulto de allá le da el suyo en ese momento.','Договоритесь заранее: машинка или мяч в каждом доме.|Пусть игрушка появится, прозвучит и спрячется.|Взрослый рядом в этот момент даёт ему такую же.','Машина! Би-би! … Пока, машина!','¡Carro! ¡Pi-pi! … ¡Adiós, carro!'],
['v','Canción con hueco','Песенка с паузой','Canten siempre la misma, con gestos.|Detente antes de la última palabra y espera.|Vale cualquier sonido: termina la frase y celébralo.','Пойте всегда одну и ту же, с движениями.|Остановитесь перед последним словом и ждите.|Подойдёт любой звук: допойте и порадуйтесь.','Ещё? … Ещё! Поём!','¿Más? … ¡Más! ¡A cantar!']];
const checks=[
['oye','¿Reacciona a sonidos y a tu voz aunque no te vea?','Реагирует на звуки и ваш голос, даже когда не видит вас?'],
['orden','¿Cumple una petición sencilla sin que se la señales?','Выполняет простую просьбу без жеста-подсказки?'],
['cuerpo','¿Señala al menos dos partes del cuerpo si se lo pides?','Показывает хотя бы две части тела по просьбе?'],
['libro','¿Señala cosas en un libro cuando preguntas dónde están?','Показывает в книжке то, о чём вы спрашиваете?'],
['gesto','¿Usa gestos además de saludar y señalar, como lanzar un beso o asentir?','Использует жесты, кроме «пока» и указания: воздушный поцелуй, кивок?'],
['cincuenta','¿Usa y entiende unas 50 palabras entre ambos idiomas?','Понимает и говорит около 50 слов на двух языках в сумме?'],
['dos','¿Junta dos palabras, como «мама, дай» o «más agua»?','Соединяет два слова: «мама, дай» или «más agua»?'],
['perdio','¿Ha perdido palabras o habilidades que ya tenía?','Потерял слова или навыки, которые уже были?']];


// Original identifiers keep the existing diary and plan valid.
const cards = [
  // File stem, diary ID, word in each language, sample expansion.
  ['dog','sobaka','perro','собака','El perro salta.','Собака прыгает.'],
  ['cat','koshka','gato','кошка','El gato descansa.','Кошка лежит.'],
  ['car','mashina','coche','машина','El coche va.','Машина едет.'],
  ['train','poezd','tren','поезд','El tren pasa.','Поезд едет.'],
  ['house','dom','casa','дом','Casa grande.','Большой дом.'],
  ['apple','yabloko','manzana','яблоко','Manzana amarilla.','Жёлтое яблоко.'],
  ['water','voda','agua','вода','Más agua.','Ещё воды.'],
  ['milk','moloko','leche','молоко','Quiero leche.','Хочу молока.'],
  ['sun','solnce','sol','солнце','Sale el sol.','Солнце светит.'],
  ['nose','nos','nariz','нос','Mi nariz.','Мой нос.'],
  ['book','book','libro','книга','Otro libro.','Ещё одна книга.'],
  ['bread','bread','pan','хлеб','Más pan.','Ещё хлеба.'],
  ['cheese','cheese','queso','сыр','Quiero queso.','Хочу сыр.'],
  ['table','table','mesa','стол','Mesa redonda.','Круглый стол.'],
  ['chair','chair','silla','стул','Mi silla.','Мой стул.'],
  ['bed','bed','cama','кровать','A la cama.','Пора в кровать.'],
  ['door','door','puerta','дверь','Abre la puerta.','Открой дверь.'],
  ['egg','egg','huevo','яйцо','Un huevo.','Одно яйцо.'],
  ['spoon','spoon','cuchara','ложка','Dame la cuchara.','Дай ложку.'],
  ['soup','soup','sopa','суп','Sopa caliente.','Горячий суп.'],
  ['window','window','ventana','окно','Mira la ventana.','Вот окно.'],
  ['snow','snow','nieve','снег','Cae nieve.','Снег идёт.'],
  ['rain','rain','lluvia','дождь','Cae la lluvia.','Дождь идёт.'],
  ['cloud','cloud','nube','облако','La nube pasa.','Облако плывёт.'],
  ['lemon','lemon','limón','лимон','Limón amarillo.','Жёлтый лимон.'],
  ['umbrella','umbrella','paraguas','зонт','Abre el paraguas.','Открой зонт.'],
  ['lamp','lamp','lámpara','лампа','La lámpara brilla.','Лампа светит.'],
  ['head','head','cabeza','голова','Mi cabeza.','Моя голова.'],
  ['cake','cake','pastel','торт','¡Un pastel grande!','Большой торт!'],
  ['pencil','pencil','lápiz','карандаш','El lápiz pinta.','Карандаш рисует.']
].map(([key,id,es,ru,ex,rx])=>({key,id,es,ru,phrase:{es:ex,ru:rx}}));

// Each picture moves once when its word is heard: the motion matches the word or its phrase.
const motions = {dog:'hop',cat:'breathe',car:'drive',train:'chug',house:'pop',apple:'bounce',water:'still',milk:'tilt',sun:'rise',nose:'boop',book:'flip',bread:'bounce',cheese:'wobble',table:'settle',chair:'rock',bed:'sway',door:'knock',egg:'wobble',spoon:'stir',soup:'still',window:'still',snow:'still',rain:'still',cloud:'drift',lemon:'squeeze',umbrella:'open',lamp:'still',head:'nod',cake:'jiggle',pencil:'draw'};
const effects = {water:'drops',train:'puffs',soup:'steam',bed:'zzz',window:'glint',lamp:'glow',sun:'glow',snow:'flakes',rain:'rain',pencil:'line'};
for(const c of cards){c.motion=motions[c.key]||'pop';c.fx=effects[c.key]||''}

for(const c of cards) {
  if(!W.some(w=>w.id===c.id)) W.push({...c,pes:[c.phrase.es],pru:[c.phrase.ru]});
}
const topics = [
  ['Primeras palabras','Первые слова','dog cat car','Hagan caminar un perro de juguete o muevan un coche. Espera su turno.','Пусть игрушечная собачка идёт или машинка едет. Дождитесь хода малыша.'],
  ['De paseo','На прогулке','train car house','Empujen un coche de juguete hasta una casa de bloques. Túrnense para decir «alto».','Катите машинку к домику из кубиков. По очереди говорите «стоп».'],
  ['En la mesa','За столом','water spoon soup','Usen una cuchara infantil y un plato vacío. ¿Le damos sopa al oso?','Возьмите детскую ложку и пустую тарелку. Покормим мишку супом?'],
  ['El desayuno','За завтраком','bread egg milk','En la siguiente comida, nombra lo que mira y responde a sus gestos.','За едой называйте то, на что малыш смотрит, и отвечайте на его жесты.'],
  ['Todo amarillo','Всё жёлтое','apple cheese lemon','Busquen algo amarillo en casa y señálenlo juntos.','Найдите дома что-нибудь жёлтое и покажите друг другу.'],
  ['Un cumpleaños','День рождения','cake table chair','Sienten un peluche a la mesa y canten juntos. Deja un hueco para que participe.','Посадите мишку за стол и спойте песенку. Сделайте паузу для малыша.'],
  ['En casa','Дома','door lamp window','Desde donde están, señalen la puerta y la ventana por turnos.','Оставаясь на месте, по очереди покажите дверь и окно.'],
  ['Un cuento','Сказка','book bed cat','Abran un libro de papel. Que elija la página y muestre algo que le guste.','Откройте бумажную книжку. Пусть малыш выберет страницу и что-нибудь покажет.'],
  ['Así soy yo','Это я','head nose dog','Toca tu nariz y espera. Después, señala tu cabeza. Deja que él te guíe.','Коснитесь своего носа и подождите. Потом покажите голову. Дайте малышу вести игру.'],
  ['En el cielo','В небе','sun cloud snow','Miren juntos a lo lejos. Nombren lo que ven sin mirar directamente al sol.','Посмотрите вдаль вместе. Называйте то, что видите. Не смотрите прямо на солнце.'],
  ['Día de lluvia','Дождливый день','rain umbrella cloud','Hagan lluvia con los dedos sobre la mesa. Copia su ritmo y espera.','Изобразите дождик пальцами на столе. Повторите ритм малыша и подождите.'],
  ['A dibujar','Рисуем','pencil book table','Con el dedo, tracen caminos imaginarios en la mesa. Sigue el suyo.','Рисуйте пальцем дорожки на столе. Повторяйте за малышом.']
];
const modes = [
  ['Toca y escucha','Нажми и слушай','Una imagen, una palabra','Одна картинка, одно слово','cat','El niño toca la imagen para oír su nombre. Repite la palabra y añade una idea. Espera su respuesta.','Малыш нажимает на картинку и слышит слово. Повторите его, добавьте одно слово и ждите ответа.'],
  ['¿Dónde está?','Где это?','Elige entre dos imágenes','Выбор из двух картинок','train','Escuchen la palabra. Invítalo a señalar una de dos imágenes. Si elige la otra, nómbrala también.','Послушайте слово. Предложите показать одну из двух картинок. Если малыш выбрал другую, назовите и её.'],
  ['Mira y recuerda','Посмотри и запомни','Encuentra la misma imagen','Найди ту же картинку','apple','Miren juntos la tarjeta. Cuando esté listo, ocúltala y ayúdale a encontrarla entre dos. Pueden volver a verla.','Рассмотрите картинку. Когда малыш будет готов, спрячьте её. Помогите найти её из двух. Можно посмотреть ещё раз.']
];
games.unshift(['p','¿Quién hace guau?','Кто говорит «гав»?','Busca un perro en un cuento o usa un peluche. Imita su ladrido.|Espera una mirada, un gesto o un sonido. Imítalo tú también.|Añade una palabra y deja que el perro se esconda. Sigan solo si le interesa.','Найдите собаку в книжке или возьмите игрушку. Полайте, как собачка.|Дождитесь взгляда, жеста или звука. Повторите за малышом.|Добавьте одно слово и спрячьте собачку. Продолжайте, пока малышу интересно.','Ав-ав! Собака. Собака спит.','¡Guau! Un perro. El perro duerme.']);
const ideas = [
 ['dog','Imiten el ladrido de un perro y esperen a ver quién contesta.','Полайте, как собачка, и подождите, кто ответит.'],
 ['bubble','Sopla unas burbujas y espera su señal para hacer más.','Выдуйте пузыри. Подождите, пока малыш попросит ещё.'],
 ['ball','Rueden una pelota de ida y vuelta mientras dicen «toma» y «dame».','Катайте мяч друг другу со словами «на» и «дай».'],
 ['block','Armen una torre con cajas y túrnense para hacerla caer.','Постройте башню из коробок и по очереди роняйте её.'],
 ['cat','Esconde sus animales de juguete y descubre cuál sale de la caja.','Спрячьте игрушечных животных и узнайте, кто в коробке.'],
 ['nose','Al lavarse, señalen y nombren juntos las partes del cuerpo.','Во время умывания вместе показывайте и называйте части тела.'],
 ['book','Deja que elija la página y sigue lo que señale con el dedo.','Пусть малыш выберет страницу. Называйте то, что он показывает.']
];

/* Spanish article for each card, used in phrases such as «¿Dónde está el gato?». */
const articles = {dog:'el',cat:'el',car:'el',train:'el',house:'la',apple:'la',water:'el',milk:'la',sun:'el',nose:'la',book:'el',bread:'el',cheese:'el',table:'la',chair:'la',bed:'la',door:'la',egg:'el',spoon:'la',soup:'la',window:'la',snow:'la',rain:'la',cloud:'la',lemon:'el',umbrella:'el',lamp:'la',head:'la',cake:'el',pencil:'el'};
/* Guided video call. {0} {1} {2} are the three words of the chosen topic in the caller's language; {0a} adds the Spanish article. */
const callSteps = [
  ['hand','Hola y ¡cucú!','Привет и ку-ку!',
   'Saluda por su nombre. Tápate la cara, espera a que te busque y aparece despacio.',
   'Поздоровайтесь, назовите малыша по имени. Закройте лицо, подождите, пока он вас ищет, и медленно появитесь.',
   '¿Dónde estoy? … ¡Cucú! ¡Aquí estoy!','Где я? … Ку-ку! Я здесь!'],
  ['eye','Muestra: {0}','Покажите: {0}',
   'Acerca la tarjeta o el juguete a la cámara. Di la palabra dos veces, despacio, y espera. Si mira, señala o hace un sonido, es su turno: respóndele.',
   'Поднесите карточку или игрушку к камере. Скажите слово два раза, медленно, и подождите. Если малыш смотрит, показывает или издаёт звук — это его ход, ответьте ему.',
   '¡{0}! Mira: {0a}.','{0}! Смотри: {0}.'],
  ['pointer','¿Dónde está {1a}?','Где {1}?',
   'El adulto de allá pone dos tarjetas frente a él. Pregunta una vez y espera. Si señala cualquiera, nómbrala con alegría.',
   'Взрослый рядом кладёт перед малышом две карточки. Спросите один раз и подождите. Если малыш покажет любую, радостно назовите её.',
   '¿Dónde está {1a}? … ¡Sí, {1a}!','Где {1}? … Да, {1}!'],
  ['blocks','Con el objeto real: {2}','С настоящим предметом: {2}',
   'Cada casa con su {2} (o algo parecido). Haz que el tuyo se mueva o suene. Después imita lo que él haga con el suyo y añade una palabra.',
   'В каждом доме свой предмет: {2} или похожий. Пусть ваш двигается или звучит. Потом повторите то, что малыш делает со своим, и добавьте одно слово.',
   '¡{2}! Tu {2} y mi {2}.','{2}! У тебя {2}, и у меня {2}.'],
  ['audio-lines','Canción con pausa','Песенка с паузой',
   'Canten una canción que ya conozca, con gestos. Para antes de la última palabra y espera. Cualquier sonido cuenta: termínala tú.',
   'Спойте знакомую песенку с движениями. Остановитесь перед последним словом и подождите. Любой звук засчитывается — допойте сами.',
   '',''],
  ['heart','Adiós','До свидания',
   'Despídanse siempre igual. Repite las palabras de hoy y di cuándo vuelves a llamar.',
   'Прощайтесь всегда одинаково. Повторите слова дня и скажите, когда позвоните снова.',
   '¡Adiós, {0}! ¡Adiós, {1}! ¡Hasta pronto!','Пока, {0}! Пока, {1}! До скорого!']
];
/* Message for the adult next to the child. {words} is the list in the reader's language. */
const callNote = {
  es:'Videollamada corta hoy, de 5 a 10 minutos.\nTengan a mano: {words} (tarjetas o juguetes).\nSiéntate junto a él y pon el teléfono fijo, a la altura de sus ojos.\nCuando se diga una palabra, señala la tarjeta o el juguete y repítela.\nNo contestes por él: espera unos segundos.\nSi se cansa, nos despedimos. ¡Gracias!',
  ru:'Сегодня короткий видеозвонок, 5–10 минут.\nПриготовьте: {words} (карточки или игрушки).\nСядьте рядом с малышом и поставьте телефон неподвижно, на уровне его глаз.\nКогда звучит слово, покажите на карточку или игрушку и повторите его.\nНе отвечайте за малыша — подождите несколько секунд.\nЕсли он устанет, прощаемся. Спасибо!'
};

