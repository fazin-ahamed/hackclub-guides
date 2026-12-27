---
title: "Taller invertido: Arte Generativo"
description: "utiliza un conjunto de ejemplos para componer obras de arte dinámicas"
lang: "es-419"
source: "https://workshops.hackclub.com/reverse_workshop_generative_art/es-xl/"
authors:
  - { name: "leomcelroy", github: "leomcelroy" }
---

Vamos a crear algo así:

![Objetivo del taller](https://cdn.hackclub.com/019c5a99-b5df-7cb6-94cb-13f9ffc23412/gif1.gif)

En este taller invertido vas a combinar fragmentos de código para crear tu propio dibujo. El GIF es solo un punto de partida. Si diriges el taller, muestra primero cómo unir dos ideas y luego deja que cada pareja elija qué quiere probar.

Algunos tips:

- Dile a tus compañeros que solo pueden tener **una** función `draw` (dibujar) así que tendrás que tomar trozos de cada ejemplo y unirlos.
- Como líder del club, empieza la reunión demostrando cómo unir dos fragmentos de código.
- Anima a tus compañeros a leer cada línea de los fragmentos de código que están intentando combinar. A menudo pueden "desatascarse" simplemente prestando más atención a los detalles. 

## Plantilla

Abre el [editor en vivo](https://hackclub.github.io/live-editor/) o crea un archivo `index.html` y ábrelo en el navegador. Pega este ejemplo para empezar.

```html
<canvas width="400" height="400"></canvas>
<script>
  const ctx = document.querySelector("canvas").getContext("2d")
  let t = 0
  function draw() {
    ctx.clearRect(0, 0, 400, 400)
    const x = 200 + 130 * Math.cos(t)
    const y = 200 + 130 * Math.sin(t)
    ctx.fillStyle = "tomato"
    ctx.beginPath()
    ctx.arc(x, y, 12, 0, Math.PI * 2)
    ctx.fill()
    t += 0.02
    requestAnimationFrame(draw)
  }
  draw()
</script>
```

Deberías ver un punto rojo que gira alrededor del centro. Prueba quitar `clearRect`. ¿Por qué queda un anillo? Ahora cambia una sola línea dentro de `draw` para que el punto cambie de color mientras gira.

```js
ctx.fillStyle = `hsl(${t * 60}, 80%, 50%)`
```

El mismo valor `t` controla la posición y el tono. Prueba cambiar el 60 sin cambiar la velocidad del punto. Antes de ejecutar el código, intenta predecir qué pasará.

## Ejemplos

Elige un efecto de los [ejemplos de Canvas](https://hackclub.github.io/js-canvas-examples/). Copia las variables que deban conservar su valor fuera de `draw` y coloca las instrucciones de dibujo dentro, antes de `requestAnimationFrame`. Si desaparece lo que habías dibujado, busca una segunda llamada que borre el lienzo.

<img width="1185" alt="Pagina de Ejemplos" src="https://cdn.hackclub.com/01a294f2-93b8-70e9-b634-e1af3fb40c8a/141502874-ae243edd-2c53-46bf-a31c-d437d1a343ae.png">

## Comparte tu descubrimiento

Intercambia tu dibujo con otra pareja. Quiten un efecto a la vez y expliquen qué hacía cada fragmento. ¿Qué cambio les sorprendió más?
