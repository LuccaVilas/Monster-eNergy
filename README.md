# Monster Energy

Diez latas de Monster Energy que giran en 3D a partir de una sola foto de cada una. Sin modelos 3D ni librerías en el navegador: HTML, Sass y JavaScript.

**[Ver el sitio](https://luccavilas.github.io/Monster-energy/)**

![Portada del sitio con la lata Mango Loco sobre fondo celeste](img/portada.jpg)

## Qué resuelve

**Girar una foto.** Un sombreador de WebGL calcula, para cada píxel, qué punto del cilindro queda a la vista después del giro y lo busca en la foto. La silueta de cada lata se mide al cargarla, así el cuello y la base giran con su propio radio. Está en [`js/lata`](js/lata).

**Cambiar de color con un rayo.** El rayo se traza por desplazamiento del punto medio, con una semilla para poder repetirlo. El color nuevo entra por la grieta. Está en [`js/rayo`](js/rayo).

**Funcionar siempre.** Sin JavaScript o sin WebGL quedan las fotos fijas. Con movimiento reducido no hay giros ni rayos. El selector de sabores se maneja con el teclado.

La página [Notas](https://luccavilas.github.io/Monster-energy/html/blog.html) explica los dos primeros con ejemplos para probar.

## Estructura

```
index.html        portada y selector de sabores
html/             productos, sobre mí, notas y contacto
sass/             estilos; los colores de cada sabor están en _sabores.scss
css/main.css      estilos compilados
js/lata/          giro de la lata en WebGL
js/rayo/          trazado del rayo y cambio de color
js/paginas/       un módulo por página
pruebas/          pruebas del trazado
```

## Cómo correrlo

Hace falta Node 22 o más nuevo.

```bash
npm install
npm run servir     # http://localhost:8080
npm run css        # compila Sass
npm test
```

Los módulos de JavaScript necesitan un servidor: abriendo `index.html` como archivo se ven solo las fotos fijas.

## Créditos

Proyecto personal, sin relación con Monster Energy Company, dueña de la marca y de los diseños. La tipografía es [Archivo](https://github.com/Omnibus-Type/Archivo), con licencia OFL.
