// Public reference material. Links open only from the adult guide.
const evidence = [
  ['La pantalla a esta edad','Экран в этом возрасте',
   'La OMS desaconseja el tiempo sedentario de pantalla al año. A los 2 años recomienda como máximo una hora diaria en total, cuanto menos mejor. La AAP indica que, de los 18 a los 24 meses, si se usa, sea contenido de calidad, siempre acompañado y nunca a solas; la videollamada con la familia es la excepción incluso antes de los 18 meses. Jueguen juntos y paren antes si pierde interés. El límite de dos minutos de esta app es una decisión de diseño.',
   'ВОЗ не рекомендует сидеть перед экраном в возрасте одного года. В два года предел составляет один час в день суммарно, чем меньше, тем лучше. По мнению AAP, с 18 до 24 месяцев экран допустим только с качественным содержанием, всегда вместе со взрослым и никогда в одиночку; видеозвонки с семьёй допустимы даже до 18 месяцев. Играйте вместе и останавливайтесь, если интерес пропал. Две минуты — настройка приложения.',
   ['OMS / ВОЗ','https://www.who.int/es/news/item/24-04-2019-to-grow-up-healthy-children-need-to-sit-less-and-play-more'],
   ['AAP','https://www.healthychildren.org/English/family-life/Media/Pages/Why-Co-Viewing-Is-Important-Tips-to-Share-Screen-Time-With-Your-Kids.aspx'],
   ['AAP · 18–24','https://healthychildren.org/English/family-life/Media/Pages/Healthy-Digital-Media-Use-Habits-for-Babies-Toddlers-Preschoolers.aspx']],
  ['Videos y videollamadas','Видео и видеозвонки',
   'Antes de los 2 años los niños aprenden pocas palabras de un video grabado, aunque lo vean muchas veces. Por videollamada es distinto: niños de 22 a 25 meses aprendieron palabras nuevas por FaceTime, pero no con el mismo contenido grabado. Ayuda que un adulto junto al niño señale, repita y espere. Por eso la guía de llamada pide las mismas tarjetas o juguetes en las dos casas.',
   'До двух лет дети запоминают мало слов из записанного видео, даже если смотрят его много раз. С видеозвонком иначе: дети 22–25 месяцев выучили новые слова по FaceTime, но не по той же записи. Помогает взрослый рядом, который показывает, повторяет и ждёт. Поэтому в звонке нужны одинаковые карточки или игрушки в обоих домах.',
   ['DeLoache et al. · 2010','https://doi.org/10.1177/0956797610384145'],
   ['Myers et al. · 2017','https://doi.org/10.1111/desc.12430'],
   ['Roseberry et al. · 2014','https://doi.org/10.1111/cdev.12166'],
   ['Troseth et al. · 2018','https://doi.org/10.3389/fpsyg.2018.02195'],
   ['Strouse et al. · 2018','https://pubmed.ncbi.nlm.nih.gov/28992611/'],
   ['McClure et al. · 2018','https://doi.org/10.1111/cdev.12833']],
  ['Videos de casa y animación','Домашние видео и анимация',
   'Entre los 15 y 18 meses, los niños pasan mejor una palabra del libro al objeto real con fotos o dibujos realistas que con caricaturas; por eso los videos de casa muestran el objeto de verdad. En videos grabados, ver a un familiar ayudó a imitar acciones, pero en palabras el efecto fue menor; repetir el mismo video ayudó más. En cuentos digitales, las imágenes que se mueven al ritmo del relato ayudaron a niños de 3 a 10 años, y los juegos o botones extra distrajeron. Por eso cada dibujo se mueve una sola vez, cuando suena su palabra, y no hay premios.',
   'В 15–18 месяцев дети лучше переносят слово из книжки на настоящий предмет, если картинка реалистичная (фото или точный рисунок), а не мультяшная. Поэтому в домашних видео — настоящие предметы. В записанных видео знакомый человек помогал повторять действия, но для слов эффект был меньше; больше помогал повтор того же видео. В электронных книжках движение в такт рассказу помогало детям 3–10 лет, а игры и лишние кнопки отвлекали. Поэтому каждая картинка двигается один раз, когда звучит слово, и в приложении нет наград.',
   ['Ganea et al. · 2008','https://doi.org/10.1080/15248370701836592'],
   ['Krcmar · 2010','https://doi.org/10.1080/15213260903562917'],
   ['Takacs et al. · 2015','https://doi.org/10.3102/0034654314566989']],
  ['Comodidad visual','Зрительный комфорт',
   'Prefiere una pantalla grande a cierta distancia, a la altura de los ojos y con luz ambiental sin reflejos. AAPOS sugiere unos 63 cm o más. Puede señalar y tú tocar. Si se frota los ojos o se aleja, terminen. Salgan a jugar al aire libre. La app no controla el brillo ni la distancia y no previene la miopía.',
   'Лучше выбрать большой экран на уровне глаз, без бликов и при хорошем освещении. AAPOS советует расстояние примерно от 63 см. Пусть малыш покажет, а вы нажмите. Если он трёт глаза или отворачивается, остановитесь. Гуляйте на улице. Приложение не регулирует яркость и расстояние и не предотвращает близорукость.',
   ['AAPOS','https://aapos.org/glossary/screen-time-and-online-learning']],
  ['Dos idiomas en familia','Два языка в семье',
   'Habla como te resulte natural. Acepta gestos y palabras en cualquiera de los dos idiomas. Mezclarlos es habitual. El diario suma formas habladas en ambos idiomas. Perro y собака suman dos palabras para un mismo concepto. No uses el total como prueba de desarrollo.',
   'Говорите на том языке, на котором вам удобно. Принимайте жесты и слова на обоих языках. Смешивать их нормально. Дневник суммирует слова из двух языков. Perro и собака — два слова для одного понятия. Итог не оценивает развитие.',
   ['AAP / ASHA','https://www.healthychildren.org/Spanish/ages-stages/gradeschool/Paginas/7-Myths-Facts-Bilingual-Children-Learning-Language.aspx'],
   ['ASHA','https://www.asha.org/public/developmental-milestones/communication-milestones-19-to-24-months/']],
  ['Conversar y compartir cuentos','Общение и чтение',
   'La formación de cuidadores se asocia con mejoras en comunicación y lenguaje. Los estudios de lectura compartida muestran beneficios modestos en comprensión y expresión. Sigue su mirada, espera y amplía lo que diga. Si dice «agua», prueba «más agua».',
   'Обучение взрослых связано с улучшением общения и речи детей. Совместное чтение приносит небольшую пользу пониманию и речи. Следите за взглядом малыша, подождите и дополните его слова. Если он говорит «вода», ответьте «ещё воды».',
   ['Roberts et al. · 2019','https://pubmed.ncbi.nlm.nih.gov/31107508/'],
   ['Dowdall et al. · 2020','https://pubmed.ncbi.nlm.nih.gov/30737957/']],
  ['Del dibujo al objeto','От картинки к предмету',
   'Reconocer un dibujo no garantiza reconocer el objeto. Busquen lo mismo en casa o en un cuento. El uso compartido se asocia con mejores resultados que el uso en solitario en algunos estudios. Estos datos no demuestran que esta aplicación mejore el lenguaje, la memoria o la inteligencia.',
   'Если ребёнок узнал картинку, он не обязательно узнает предмет. Найдите его дома или в книге. В некоторых исследованиях совместное использование экрана связано с лучшими результатами. Это не доказывает, что приложение улучшает речь, память или интеллект.',
   ['Strouse & Ganea · 2017','https://pubmed.ncbi.nlm.nih.gov/28068550/'],
   ['Madigan et al. · 2020','https://pubmed.ncbi.nlm.nih.gov/32202633/'],
   ['Mallawaarachchi et al. · 2024','https://pubmed.ncbi.nlm.nih.gov/39102255/']],
  ['La consulta de los 2 años','К приёму в два года',
   'Los CDC incluyen señalar imágenes y unir dos palabras. ASHA describe también el uso y comprensión de al menos 50 palabras en el periodo de 19 a 24 meses. Son referencias distintas. Si pierde habilidades, no responde a sonidos o te preocupa su desarrollo, consulta pronto al pediatra y pregunta por una revisión de audición y lenguaje.',
   'Среди ориентиров CDC — показывать картинки и соединять два слова. ASHA также описывает понимание и употребление не менее 50 слов в возрасте 19–24 месяцев. Это разные ориентиры. Если малыш утрачивает навыки, не реагирует на звуки или вас что-то беспокоит, вскоре обратитесь к педиатру и обсудите проверку слуха и речи.',
   ['CDC','https://www.cdc.gov/act-early/milestones/2-years.html'],
   ['ASHA','https://www.asha.org/public/developmental-milestones/communication-milestones-19-to-24-months/'],
   ['AAP','https://www.healthychildren.org/Spanish/ages-stages/toddler/Paginas/language-delay.aspx']]
];
const sourceBase='https://github.com/KDE/gcompris-data/blob/5cfd4e4a4236701ec5e9d04a1796b6837d945403/';
const voiceSource='https://github.com/AhmedNasr289/russian-intensive/blob/48ba305d401ea33f687ac898a68df7c7e5e3fcab/public/audio/ATTRIBUTION.md';
const recordings=[
 [
  "dog",
  "собака",
  "The Shtooka Project",
  "CC BY 2.0 fr",
  "https://creativecommons.org/licenses/by/2.0/fr/deed.en",
  "https://commons.wikimedia.org/wiki/File:Ru-%D1%81%D0%BE%D0%B1%D0%B0%D0%BA%D0%B0.ogg"
 ],
 [
  "cat",
  "кошка",
  "The Shtooka Project",
  "CC BY 2.0 fr",
  "https://creativecommons.org/licenses/by/2.0/fr/deed.en",
  "https://commons.wikimedia.org/wiki/File:Ru-%D0%BA%D0%BE%D1%88%D0%BA%D0%B0.ogg"
 ],
 [
  "car",
  "машина",
  "Сергей Сахно, Vion Nicolas",
  "CC BY 3.0 us",
  "https://creativecommons.org/licenses/by/3.0/us/deed.en",
  "https://commons.wikimedia.org/wiki/File:Ru-%D0%BC%D0%B0%D1%88%D0%B8%D0%BD%D0%B0.ogg"
 ],
 [
  "train",
  "поезд",
  "The Shtooka Project",
  "CC BY 2.0 fr",
  "https://creativecommons.org/licenses/by/2.0/fr/deed.en",
  "https://commons.wikimedia.org/wiki/File:Ru-%D0%BF%D0%BE%D0%B5%D0%B7%D0%B4.ogg"
 ],
 [
  "house",
  "дом",
  "Gulnara Streit",
  "CC BY 2.0 fr",
  "https://creativecommons.org/licenses/by/2.0/fr/deed.en",
  "https://commons.wikimedia.org/wiki/File:Ru-%D0%B4%D0%BE%D0%BC.ogg"
 ],
 [
  "apple",
  "яблоко",
  "The Shtooka Project",
  "CC BY 2.0 fr",
  "https://creativecommons.org/licenses/by/2.0/fr/deed.en",
  "https://commons.wikimedia.org/wiki/File:Ru-%D1%8F%D0%B1%D0%BB%D0%BE%D0%BA%D0%BE.ogg"
 ],
 [
  "water",
  "вода",
  "Alexander Mikhalenko",
  "CC BY-SA 3.0",
  "https://creativecommons.org/licenses/by-sa/3.0",
  "https://commons.wikimedia.org/wiki/File:Ru-%D0%B2%D0%BE%D0%B4%D0%B0.ogg"
 ],
 [
  "milk",
  "молоко",
  "The Shtooka Project",
  "CC BY 2.0 fr",
  "https://creativecommons.org/licenses/by/2.0/fr/deed.en",
  "https://commons.wikimedia.org/wiki/File:Ru-%D0%BC%D0%BE%D0%BB%D0%BE%D0%BA%D0%BE.ogg"
 ],
 [
  "sun",
  "солнце",
  "Gulnara Streit",
  "CC BY 2.0 fr",
  "https://creativecommons.org/licenses/by/2.0/fr/deed.en",
  "https://commons.wikimedia.org/wiki/File:Ru-%D1%81%D0%BE%D0%BB%D0%BD%D1%86%D0%B5.ogg"
 ],
 [
  "nose",
  "нос",
  "The Shtooka Project",
  "CC BY 2.0 fr",
  "https://creativecommons.org/licenses/by/2.0/fr/deed.en",
  "https://commons.wikimedia.org/wiki/File:Ru-%D0%BD%D0%BE%D1%81.ogg"
 ],
 [
  "book",
  "книга",
  "Сергей Сахно, Vion Nicolas",
  "CC BY 3.0 us",
  "https://creativecommons.org/licenses/by/3.0/us/deed.en",
  "https://commons.wikimedia.org/wiki/File:Ru-%D0%BA%D0%BD%D0%B8%D0%B3%D0%B0.ogg"
 ],
 [
  "bread",
  "хлеб",
  "The Shtooka Project",
  "CC BY 2.0 fr",
  "https://creativecommons.org/licenses/by/2.0/fr/deed.en",
  "https://commons.wikimedia.org/wiki/File:Ru-%D1%85%D0%BB%D0%B5%D0%B1.ogg"
 ],
 [
  "cheese",
  "сыр",
  "The Shtooka Project",
  "CC BY 2.0 fr",
  "https://creativecommons.org/licenses/by/2.0/fr/deed.en",
  "https://commons.wikimedia.org/wiki/File:Ru-%D1%81%D1%8B%D1%80.ogg"
 ],
 [
  "table",
  "стол",
  "The Shtooka Project",
  "CC BY 2.0 fr",
  "https://creativecommons.org/licenses/by/2.0/fr/deed.en",
  "https://commons.wikimedia.org/wiki/File:Ru-%D1%81%D1%82%D0%BE%D0%BB.ogg"
 ],
 [
  "chair",
  "стул",
  "The Shtooka Project",
  "CC BY 2.0 fr",
  "https://creativecommons.org/licenses/by/2.0/fr/deed.en",
  "https://commons.wikimedia.org/wiki/File:Ru-%D1%81%D1%82%D1%83%D0%BB.ogg"
 ],
 [
  "bed",
  "кровать",
  "The Shtooka Project",
  "CC BY 2.0 fr",
  "https://creativecommons.org/licenses/by/2.0/fr/deed.en",
  "https://commons.wikimedia.org/wiki/File:Ru-%D0%BA%D1%80%D0%BE%D0%B2%D0%B0%D1%82%D1%8C.ogg"
 ],
 [
  "door",
  "дверь",
  "Сергей Сахно, Vion Nicolas",
  "CC BY 3.0 us",
  "https://creativecommons.org/licenses/by/3.0/us/deed.en",
  "https://commons.wikimedia.org/wiki/File:Ru-%D0%B4%D0%B2%D0%B5%D1%80%D1%8C.ogg"
 ],
 [
  "egg",
  "яйцо",
  "The Shtooka Project",
  "CC BY 2.0 fr",
  "https://creativecommons.org/licenses/by/2.0/fr/deed.en",
  "https://commons.wikimedia.org/wiki/File:Ru-%D1%8F%D0%B9%D1%86%D0%BE.ogg"
 ],
 [
  "spoon",
  "ложка",
  "The Shtooka Project",
  "CC BY 2.0 fr",
  "https://creativecommons.org/licenses/by/2.0/fr/deed.en",
  "https://commons.wikimedia.org/wiki/File:Ru-%D0%BB%D0%BE%D0%B6%D0%BA%D0%B0.ogg"
 ],
 [
  "soup",
  "суп",
  "Сергей Сахно, Vion Nicolas",
  "CC BY 3.0 us",
  "https://creativecommons.org/licenses/by/3.0/us/deed.en",
  "https://commons.wikimedia.org/wiki/File:Ru-%D1%81%D1%83%D0%BF.ogg"
 ],
 [
  "window",
  "окно",
  "The Shtooka Project",
  "CC BY 2.0 fr",
  "https://creativecommons.org/licenses/by/2.0/fr/deed.en",
  "https://commons.wikimedia.org/wiki/File:Ru-%D0%BE%D0%BA%D0%BD%D0%BE.ogg"
 ],
 [
  "snow",
  "снег",
  "The Shtooka Project",
  "CC BY 2.0 fr",
  "https://creativecommons.org/licenses/by/2.0/fr/deed.en",
  "https://commons.wikimedia.org/wiki/File:Ru-%D1%81%D0%BD%D0%B5%D0%B3.ogg"
 ],
 [
  "rain",
  "дождь",
  "The Shtooka Project",
  "CC BY 2.0 fr",
  "https://creativecommons.org/licenses/by/2.0/fr/deed.en",
  "https://commons.wikimedia.org/wiki/File:Ru-%D0%B4%D0%BE%D0%B6%D0%B4%D1%8C.ogg"
 ],
 [
  "cloud",
  "облако",
  "The Shtooka Project",
  "CC BY 2.0 fr",
  "https://creativecommons.org/licenses/by/2.0/fr/deed.en",
  "https://commons.wikimedia.org/wiki/File:Ru-%D0%BE%D0%B1%D0%BB%D0%B0%D0%BA%D0%BE.ogg"
 ],
 [
  "lemon",
  "лимон",
  "The Shtooka Project",
  "CC BY 2.0 fr",
  "https://creativecommons.org/licenses/by/2.0/fr/deed.en",
  "https://commons.wikimedia.org/wiki/File:Ru-%D0%BB%D0%B8%D0%BC%D0%BE%D0%BD.ogg"
 ],
 [
  "umbrella",
  "зонт",
  "The Shtooka Project",
  "CC BY 2.0 fr",
  "https://creativecommons.org/licenses/by/2.0/fr/deed.en",
  "https://commons.wikimedia.org/wiki/File:Ru-%D0%B7%D0%BE%D0%BD%D1%82.ogg"
 ],
 [
  "lamp",
  "лампа",
  "Сергей Сахно, Vion Nicolas",
  "CC BY 3.0 us",
  "https://creativecommons.org/licenses/by/3.0/us/deed.en",
  "https://commons.wikimedia.org/wiki/File:Ru-%D0%BB%D0%B0%D0%BC%D0%BF%D0%B0.ogg"
 ],
 [
  "head",
  "голова",
  "The Shtooka Project",
  "CC BY 2.0 fr",
  "https://creativecommons.org/licenses/by/2.0/fr/deed.en",
  "https://commons.wikimedia.org/wiki/File:Ru-%D0%B3%D0%BE%D0%BB%D0%BE%D0%B2%D0%B0.ogg"
 ],
 [
  "cake",
  "торт",
  "The Shtooka Project",
  "CC BY 2.0 fr",
  "https://creativecommons.org/licenses/by/2.0/fr/deed.en",
  "https://commons.wikimedia.org/wiki/File:Ru-%D1%82%D0%BE%D1%80%D1%82.ogg"
 ],
 [
  "pencil",
  "карандаш",
  "Gulnara Streit",
  "CC BY 2.0 fr",
  "https://creativecommons.org/licenses/by/2.0/fr/deed.en",
  "https://commons.wikimedia.org/wiki/File:Ru-%D0%BA%D0%B0%D1%80%D0%B0%D0%BD%D0%B4%D0%B0%D1%88.ogg"
 ]
];

