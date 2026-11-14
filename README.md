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
- **Código final**: es la concatenación de `piece` de cada proyecto en orden (por defecto `PO+S+T+R+E = POSTRE`). No distingue mayúsculas ni tildes.
- **Premio real**: `prize.title` y `prize.text`.
- **Posiciones**: el mapa es de 11×15 casillas; el interior va de x 1–9 y y 1–13.

## Reparto de piezas (por defecto, 2 por jugadora)
Nadie recibe la pieza de su propio proyecto, y cada pieza la tienen al menos 3 personas. Cuando a una jugadora no le toca una pieza, el NPC le dice quién la tiene.

| Jugadora | Piezas |
|---|---|
| Jimena | 🍫 2, 📦 3 |
| Karina | 🌸 4, ❓ 5 |
| Cata | 🍄 1, 📦 3 |
| Victoria | 🌸 4, ❓ 5 |
| Isabel | 🍄 1, 🍫 2 |
| Andrea | 📦 3, ❓ 5 |
| Camille | 🍄 1, 🍫 2 |
| Mariana | 📦 3, 🌸 4 |

Si cambia `members` o `piecesPerPlayer`, el reparto se recalcula solo. Puede verlo en la consola del navegador con `__lab.players`.

El progreso se guarda en el celular, así que si cierran la pestaña pueden continuar.
