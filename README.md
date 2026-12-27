# First Words - Demi

Aplicación familiar en español y ruso. Las actividades proponen mirar juntos, escuchar una palabra, responder a un gesto y pasar a un objeto o a una conversación. No se ha validado clínicamente y no evalúa el desarrollo.

## Para empezar

- **Sin pantalla**, «Cómo jugar» propone siete actividades presenciales. Son la base a cualquier edad.
- **91 tarjetas en 32 temas y tres niveles.** Animales, comida, juguetes, ropa, el baño, vehículos, sonidos de casa, naturaleza y fiestas, con dibujos realistas existentes (Art4Apps) y voz humana cuando hay grabación.
- **En pantalla, siempre juntos.** El adulto elige una de las cuatro actividades, el idioma y un tema (agrupados por nivel), y puede escuchar las tres palabras antes de empezar. Ya no se pide confirmar la edad: la OMS no recomienda pantalla sedentaria antes de los 2 años y la AAP acepta, de 18 a 24 meses, contenido de calidad usado juntos. Cada sesión sigue limitada a tres turnos o dos minutos.
- **Movimiento.** Cada dibujo se mueve una vez cuando suena su palabra: el perro salta, el carro avanza, cae la lluvia. No hay premios ni efectos ajenos a la palabra. Si el sistema pide reducir el movimiento, no se anima nada.
- **Fotos y videos de casa.** La pestaña Fotos permite poner en cada tarjeta la foto del objeto real de la casa (reemplaza al dibujo en todos los juegos) y grabar o elegir un video corto por palabra e idioma. Dentro de Claude se guardan en la app (fotos JPEG reducidas y sin ubicación; videos MP4 o WebM hasta 32 MB) y los ve quien tenga acceso. Fuera de Claude, o en otros formatos, quedan en ese navegador. Los juegos usan el video y la palabra de la familia («carro») en lugar de la grabación. Hay filtros para ver las palabras sin voz grabada.
- **Sonidos con la voz de la familia.** En la pestaña Fotos, el filtro «Sonidos» muestra las 26 tarjetas con sonido; «Grabar sonido» abre la grabadora del teléfono. La grabación («¡Muu!» en español, «Му-у!» en ruso) suena antes del nombre en «¿Cómo hace…?» y en «Toca y escucha». Se guarda solo en ese dispositivo, porque el almacenamiento compartido de la app dentro de Claude no acepta audio. Se usa voz humana y no sonidos reales de animales: lo que los estudios encontraron útil es la onomatopeya dicha por una persona, que el niño puede imitar.
- **«Dilo tú».** 12 palabras no tienen grabación en español y 46 en ruso. En ellas la app no usa voz sintética: muestra «Dilo tú: «oso»» para que lo diga el adulto, o usa el video de la familia.
- **Siguiente paso y avance por niveles.** En la pestaña Semana, la app propone tres palabras nuevas según el diario (primero las que ya entiende, luego las que empiezan con sonidos que ya dice) y muestra, por nivel y tema, qué palabras entiende o dice. Un tema se puede jugar o elegir como palabras de la semana.
- **Videollamada guiada.** Seis pasos con reloj, espera de 5 segundos y contador de turnos, más un mensaje en ruso o en español para el adulto que está con el niño. La última hoja del PDF de tarjetas trae los mismos pasos.
- **Toca y escucha** reproduce la voz cuando se toca el dibujo. El adulto puede repetir el nombre, ampliarlo y esperar un gesto.
- **¿Dónde está?** presenta dos dibujos y una palabra hablada. Tocar cualquiera permite oír su nombre. Se puede responder señalando y dejar que el adulto toque.
- **Mira y recuerda** permite mirar la imagen, ocultarla y volver a identificarla entre dos opciones, con posibilidad de volver a verla. Es una actividad de reconocimiento, sin calificaciones.
- **¿Cómo hace…?** pregunta por el sonido de un animal o una cosa («¿Cómo hace la vaca?» / «Как говорит корова?»), espera cinco segundos con una barra silenciosa y después muestra el sonido en un globo y dice el nombre. Los sonidos son distintos en cada idioma y cuentan como palabras en el diario.
- La sesión termina al completar tres turnos, a los dos minutos, al ocultar la página o al tocar «Terminar». El final sugiere una actividad fuera de pantalla. Una suma sencilla evita regresos accidentales al menú, pero no es un control parental seguro.
- ES y RU cambian el menú. El selector con altavoz elige el idioma de las grabaciones por separado. Las frases son modelos de lectura para el adulto. El audio está disponible para 79 tarjetas en español y 45 en ruso, no para cada frase ni para palabras añadidas. El diario conserva «carro» y la voz dice «coche».

**Для семьи.** До двух лет выберите игру без экрана и отложите устройство. С двух лет, если решите использовать экран, играйте вместе. Выберите язык, тему и одну из четырёх игр, в том числе «Кто как говорит?» со звуками животных. Если у слова нет записи, приложение просит сказать его самим. На вкладке «Фото» можно поставить на карточку фото настоящего предмета из дома. Ребёнок может показать картинку, а взрослый нажать. Через три хода или две минуты отложите экран и продолжите игру с настоящими предметами. Записи дневника остаются только в этом браузере.

## Ejecutar y probar

Abre `index.html` con la carpeta completa o inicia un servidor local con `python3 -m http.server 8000 --bind 127.0.0.1`. Las imágenes, la tipografía y las grabaciones están en el repositorio. Para crear una edición de un solo archivo usa `python3 build.py ../First-Words.html`. No hace peticiones a terceros durante el juego. Los enlaces de la guía se abren solo cuando un adulto los sigue.

El diario usa las claves originales `pp-data`, `pp-ui` y `pp-sp`. La continuidad depende de conservar el navegador, el perfil y el origen. Un HTML descargado en otra ubicación puede tener almacenamiento separado. Las notas no se sincronizan ni se cifran. No compartas un dispositivo desbloqueado con datos sensibles ni subas registros personales al repositorio. El botón «Ver resumen» permite revisar el texto antes de copiarlo. El borrado local elimina también la antigua cola de sincronización del navegador.

Las tarjetas para imprimir salen de `python3 tools/tarjetas.py ../First-Words-Tarjetas.pdf` (necesita reportlab, fonttools, pillow y cairosvg): 11 hojas con un tema por fila, el sonido bajo el nombre, y una hoja con la videollamada guiada. Imprime dos juegos, uno para cada casa.

Con Node 20+ y LinkeDOM instalado para desarrollo, ejecuta `node tests/check.mjs` y `node tests/check.mjs ../First-Words.html`. Las pruebas usan un diario ficticio y simulan el árbol del documento, el reloj y el reproductor. Cubren los 32 temas, 4 juegos y 2 idiomas (256 sesiones), así como palabras sin grabación, sonidos en ambos idiomas, siguiente paso, niveles, fotos de casa, filtros, silencio, cierre, registro manual, resumen, movimiento, videollamada guiada y palabras de los videos de casa. No simulan el motor de diseño, los permisos de archivos o el audio de un dispositivo real.

Al validar en un teléfono o tableta, abre el archivo en el navegador, desactiva la conexión y prueba ambas voces a volumen bajo. Comprueba que las imágenes no se corten al girar el equipo y que una sesión inactiva se cierre al cabo de dos minutos. El volumen efectivo depende del dispositivo.

## Fundamento científico y límites

La [revisión de evidencia](EVIDENCIA.md) distingue recomendaciones, estudios observacionales, intervenciones y decisiones de producto. La guía de la aplicación contiene referencias en español y ruso. Los toques nunca registran por sí solos una palabra como aprendida.

## Autoría de los recursos

Consulta [créditos y licencias](RECURSOS.md). Se usan ilustraciones existentes de Art4Apps (87 tarjetas), cuatro dibujos propios (leche, lluvia, nieve y nube) y grabaciones humanas de Smart4Kids y Wikimedia Commons. No hay síntesis de voz, generación de imágenes, acceso directo a cámara o micrófono, publicidad ni marcadores de rendimiento infantil. Las fotos y los videos de casa entran por el selector de archivos del teléfono.

## Instalar como app en una tablet o teléfono (sin conexión y sin cuenta de Claude)

La carpeta del repositorio ya es una app web instalable: `manifest.webmanifest` (nombre e ícono), `sw.js` (guarda una copia de los 231 archivos para usarla sin internet) y los íconos en `media/icon/`. Solo necesita una dirección https.

1. **Abrir la dirección.** <https://monreal004.github.io/First-Words/> (GitHub Pages, rama `main`, carpeta raíz).
2. **Instalarla.** Al final de la página hay un botón «Instalar» (enlace directo: <https://monreal004.github.io/First-Words/#instalar>). Si el navegador no abre su ventana de instalación, el botón muestra los pasos: en Android, con Chrome o Samsung Internet: esperar a que cargue por completo con internet y elegir en el menú «Instalar app» o «Agregar a pantalla de inicio». En iPhone o iPad, con Safari: Compartir → «Agregar a inicio», y abrirla una vez desde el ícono con internet. Aparece el ícono del perro.
3. **Usarla sin internet.** Desde el ícono funciona sin conexión: dibujos, voces, juegos y diario. El diario, las fotos y los videos de casa quedan en esa tablet (no se comparten con otras ni con la versión dentro de Claude).

Cada vez que cambien archivos hay que correr `python3 tools/pwa.py` antes de subir; la tablet recibe la versión nueva la próxima vez que abra la app con internet.
