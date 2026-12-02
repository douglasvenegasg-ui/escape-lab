# Escape del Lab · Fscience

Juego cooperativo web para el cierre de semestre del grupo de TFG. Las jugadoras se mueven por una sala, hablan con NPCs y responden preguntas sobre los proyectos del grupo para reunir las piezas del código que abre la puerta. Cada jugadora recibe solo algunas piezas, así que tienen que hablar en la mesa para completar el código.

## Archivos
| Archivo | Qué es |
|---|---|
| `data.js` | **Todo el contenido**: NPCs, frases, muletillas, preguntas, DOIs, piezas, premio. Es el único archivo que hay que editar. |
| `game.js` | Motor del juego (movimiento, diálogos, reparto de piezas, guardado). |
| `index.html`, `style.css` | Página e interfaz móvil. |

## Publicar en GitHub Pages
1. Cree un repositorio nuevo, por ejemplo `escape-lab`. Puede ser público o privado si su plan permite Pages en repos privados.
2. Suba los 4 archivos a la raíz, ya sea con *Add file → Upload files* o con git.
3. Vaya a **Settings → Pages → Build and deployment → Source: Deploy from a branch**, elija `main` / `(root)` y guarde.
4. En 1–2 minutos el juego queda en `https://SU-USUARIO.github.io/escape-lab/`.
5. Genere el QR de esa URL. Sirve cualquier generador o, desde R, `qrcode::qr_code("URL")`.

Modo de prueba con todas las piezas: agregue `?profe` al final de la URL (`.../escape-lab/?profe`). Este botón no aparece en la URL normal.

## Cómo editar el contenido (`data.js`)
- **Muletillas**: en cada `npc.muletillas: [...]`. En cualquier texto, `{m}` inserta una muletilla al azar y `{jugador}` el nombre de quien juega.
- **Artículos**: llene `article.doi` con el DOI (`"10.1016/..."`) o una URL completa. Si se deja vacío, el botón no aparece.
- **Preguntas**: `quiz.question`, `options`, `correct` (índice desde 0). Las opciones se barajan solas.
- **Claves**: en `codes` hay 3 palabras (POSTRE, HELADO, CAFECITO). Cada una tiene una pieza por estación y su propio texto de premio.
- **Ausentes**: `absent: ["Cata", "Camille"]`. Aparecen en gris con 💀 y su estación dice `absentLines`.
- **Profe**: en `profe` se editan sus frases (intro, wrong, win). Él es quien pide la clave.
- **Premio real**: `codes[].prize` (uno por clave) y `prize.text`.
- **Posiciones**: el mapa es de 11×15 casillas; el interior va de x 1–9 y y 1–13.

## Reparto actual (6 jugadoras, 3 claves)
| Grupo / clave | Jugadora | Piezas que recibe |
|---|---|---|
| POSTRE | Karina | 🍄 1, 📦 3, ❓ 5 |
| POSTRE | Victoria | 🍫 2, 🌸 4 |
| HELADO | Isabel | 🍄 1, 🌸 4, ❓ 5 |
| HELADO | Andrea | 🍫 2, 📦 3 |
| CAFECITO | Jimena | 🍫 2, 📦 3, ❓ 5 |
| CAFECITO | Mariana | 🍄 1, 🌸 4 |

Nadie recibe la pieza de su propio proyecto y cada pareja tiene una palabra distinta. Los NPC solo dicen "ya se la di a X", así que cada una tiene que encontrar a su pareja hablando. Si cambia `absent` o `members`, el reparto se recalcula solo (en la consola: `__lab.players`).

El progreso solo sobrevive a recargar la misma pestaña. Cada vez que alguien abre el enlace, empieza de cero.
