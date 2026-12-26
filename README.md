# Primeras palabras / Первые слова

Aplicación familiar en español y ruso. Las actividades proponen mirar juntos, escuchar una palabra, responder a un gesto y pasar a un objeto o a una conversación. No se ha validado clínicamente y no evalúa el desarrollo.

## Para empezar

- **Antes de los 2 años**, lee «Cómo jugar» y aparta el dispositivo. Hay siete actividades presenciales y tres guiones para una videollamada familiar.
- **Desde los 2 años**, si se decide usar pantalla, el adulto elige una de las tres actividades, el idioma y un tema. Puede escuchar las tres palabras antes de empezar. La confirmación de edad y acompañamiento es local. No se solicita la fecha de nacimiento.
- **Toca y escucha** reproduce la voz cuando se toca el dibujo. El adulto puede repetir el nombre, ampliarlo y esperar un gesto.
- **¿Dónde está?** presenta dos dibujos y una palabra hablada. Tocar cualquiera permite oír su nombre. Se puede responder señalando y dejar que el adulto toque.
- **Mira y recuerda** permite mirar la imagen, ocultarla y volver a identificarla entre dos opciones, con posibilidad de volver a verla. Es una actividad de reconocimiento, sin calificaciones.
- La sesión termina al completar tres turnos, a los dos minutos, al ocultar la página o al tocar «Terminar». El final sugiere una actividad fuera de pantalla. Una suma sencilla evita regresos accidentales al menú, pero no es un control parental seguro.
- ES y RU cambian el menú. El selector con altavoz elige el idioma de las grabaciones por separado. Las frases son modelos de lectura para el adulto. El audio está disponible para las 30 tarjetas, no para cada frase ni para palabras añadidas. El diario conserva «carro» y la voz dice «coche».

**Для семьи.** До двух лет выберите игру без экрана и отложите устройство. С двух лет, если решите использовать экран, играйте вместе. Выберите язык, тему и одну из трёх игр. Ребёнок может показать картинку, а взрослый нажать. Через три хода или две минуты отложите экран и продолжите игру с настоящими предметами. Записи дневника остаются только в этом браузере.

## Ejecutar y probar

Abre `index.html` con la carpeta completa o inicia un servidor local con `python3 -m http.server 8000 --bind 127.0.0.1`. Las imágenes, la tipografía y las grabaciones están en el repositorio. Para crear una edición de un solo archivo usa `python3 build.py ../First-Words.html`. No hace peticiones a terceros durante el juego. Los enlaces de la guía se abren solo cuando un adulto los sigue.

El diario usa las claves originales `pp-data`, `pp-ui` y `pp-sp`. La continuidad depende de conservar el navegador, el perfil y el origen. Un HTML descargado en otra ubicación puede tener almacenamiento separado. Las notas no se sincronizan ni se cifran. No compartas un dispositivo desbloqueado con datos sensibles ni subas registros personales al repositorio. El botón «Ver resumen» permite revisar el texto antes de copiarlo. El borrado local elimina también la antigua cola de sincronización del navegador.

Con Node 20+ y LinkeDOM instalado para desarrollo, ejecuta `node tests/check.mjs` y `node tests/check.mjs ../First-Words.html`. Las pruebas usan un diario ficticio y simulan el árbol del documento, el reloj y el reproductor. Cubren los 12 temas, 3 juegos y 2 idiomas, así como silencio, cierre, registro manual y resumen. No simulan el motor de diseño, los permisos de archivos o el audio de un dispositivo real.

Al validar en un teléfono o tableta, abre el archivo en el navegador, desactiva la conexión y prueba ambas voces a volumen bajo. Comprueba que las imágenes no se corten al girar el equipo y que una sesión inactiva se cierre al cabo de dos minutos. El volumen efectivo depende del dispositivo.

## Fundamento científico y límites

La [revisión de evidencia](EVIDENCIA.md) distingue recomendaciones, estudios observacionales, intervenciones y decisiones de producto. La guía de la aplicación contiene referencias en español y ruso. Los toques nunca registran por sí solos una palabra como aprendida.

## Autoría de los recursos

Consulta [créditos y licencias](RECURSOS.md). Se usan ilustraciones existentes de Art4Apps y grabaciones humanas de Smart4Kids y Wikimedia Commons. No hay síntesis de voz, generación de imágenes, cámara, micrófono, publicidad ni marcadores de rendimiento infantil.
