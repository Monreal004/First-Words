# Primeras palabras / Первые слова

App bilingüe (ruso y español) para que los adultos ayuden a un niño pequeño a empezar a hablar.
La usa el adulto, no el niño. No diagnostica ni sustituye a un pediatra o logopeda.

## Cómo abrirla
Es un solo archivo, `index.html`, sin dependencias que instalar ni paso de compilación.
Ábrelo en el navegador, o sirve la carpeta con `python3 -m http.server` y entra a http://localhost:8000

## Secciones
- **Hoy:** palabras de la semana, contador de repeticiones, pausa de 10 segundos.
- **Jugar:** juegos con guion y tarjetas ilustradas (aviso a los 5 minutos).
- **Palabras:** diario de lo que entiende y dice, y resumen para el especialista.
- **Guía:** técnicas, lista para el pediatra y fuentes.

## Dónde está cada cosa en el código
| Qué | Nombre en `index.html` |
|---|---|
| Vocabulario y frases | `W` |
| Dibujos (SVG) | `A` |
| Técnicas | `tips` |
| Juegos | `games` |
| Preguntas para el pediatra | `checks` |
| Guardado | `put`, `sub` |
| Voz | `speak` |

## Datos
Colecciones: `words/{id}` (ru, es: 0 no, 1 entiende, 2 dice), `reps/{fecha}_{id}` (d, n),
`meta/plan` (targets) y `check/{id}` (a: y, n, q).

## Fuera de Claude
La versión original corre como artefacto de Claude, que aporta la base de datos compartida y la voz.
Fuera de Claude:
- El diario se guarda solo en `localStorage`, en cada dispositivo. Para sincronizarlo falta
  conectar una base de datos con acceso restringido (por ejemplo Supabase).
- El botón «Oír» usa la voz del dispositivo, si hay una del idioma.

## Privacidad
No subas al repositorio nombres, palabras registradas ni respuestas médicas de ningún niño.

## Criterios al editar
- Los textos van en ruso y en español.
- Los datos médicos o de desarrollo llevan fuente.
- Nada que anime a dejar al niño solo frente a la pantalla.
