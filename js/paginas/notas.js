import { Lata } from '../lata/lata.js';
import { crearAzar, trazarRamas, trazarRayo } from '../rayo/trazo.js';

const RADIANES = Math.PI / 180;

async function prepararGiro(demo) {
  const lata = await Lata.crear(demo.querySelector('[data-lata]'), 'mango-loco');
  const control = demo.querySelector('input');
  const lectura = demo.querySelector('output');
  const girar = () => {
    lata.giro = control.valueAsNumber * RADIANES;
    lectura.value = `${control.value}°`;
  };
  control.addEventListener('input', girar);
  girar();
}

function prepararRayo(demo) {
  const canvas = demo.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const control = demo.querySelector('input');
  const lectura = demo.querySelector('output');
  let semilla = 20;

  const dibujar = () => {
    const niveles = control.valueAsNumber;
    const { clientWidth: ancho, clientHeight: alto } = canvas;
    const escala = Math.min(window.devicePixelRatio, 2);
    canvas.width = ancho * escala;
    canvas.height = alto * escala;
    ctx.scale(escala, escala);
    ctx.strokeStyle = getComputedStyle(canvas).color;
    ctx.lineJoin = 'bevel';

    const azar = crearAzar(semilla);
    const tronco = trazarRayo({ x: 0, y: alto * 0.3 }, { x: ancho, y: alto * 0.7 }, { niveles, desvio: 0.2, azar });
    trazar(ctx, tronco, 5);
    if (niveles >= 5) {
      trazarRamas(tronco, { cantidad: 6, largo: ancho * 0.25, azar }).forEach((rama) => trazar(ctx, rama, 1.75));
    }
    lectura.value = `${tronco.length - 1} ${tronco.length === 2 ? 'tramo' : 'tramos'}`;
  };

  control.addEventListener('input', dibujar);
  demo.querySelector('button').addEventListener('click', () => {
    semilla += 1;
    dibujar();
  });
  new ResizeObserver(dibujar).observe(canvas);
}

function trazar(ctx, puntos, grosor) {
  ctx.lineWidth = grosor;
  ctx.beginPath();
  puntos.forEach(({ x, y }) => ctx.lineTo(x, y));
  ctx.stroke();
}

prepararRayo(document.querySelector('[data-demo="rayo"]'));

const demoGiro = document.querySelector('[data-demo="giro"]');
prepararGiro(demoGiro).catch((error) => {
  console.warn(error);
  demoGiro.hidden = true;
});
