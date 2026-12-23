import { animar, frenar, movimientoReducido } from '../movimiento.js';
import { crearAzar, trazarRamas, trazarRayo } from './trazo.js';

const DURACION = 950;
const GOLPE = 0.16; // parte de la animación en la que solo se ve el rayo

/**
 * Fondo de color de una escena. Para cambiar de color cae un rayo y el
 * color nuevo entra por la grieta, abriéndose hacia los dos lados.
 */
export class Telon {
  #canvas;
  #ctx;
  #color;
  #cortar = null;
  #ancho = 0;
  #alto = 0;

  constructor(canvas, color) {
    this.#canvas = canvas;
    this.#ctx = canvas.getContext('2d', { alpha: false });
    this.#color = color;
    new ResizeObserver(() => this.#medir()).observe(canvas);
    this.#medir();
  }

  /** @param {{campo: string, tinta: string}} sabor @param {number} x de 0 a 1 */
  rasgar({ campo, tinta }, x = 0.5) {
    this.#cortar?.();
    const anterior = this.#color;
    this.#color = campo;

    if (movimientoReducido()) {
      this.#pintarFondo(campo);
      return;
    }

    const grieta = this.#abrirGrieta(x);
    this.#cortar = animar(
      DURACION,
      (avance) => this.#pintarGrieta(grieta, avance, { anterior, campo, tinta }),
      () => this.#pintarFondo(campo),
    );
  }

  #medir() {
    const escala = Math.min(window.devicePixelRatio, 2);
    this.#ancho = this.#canvas.clientWidth;
    this.#alto = this.#canvas.clientHeight;
    this.#canvas.width = Math.round(this.#ancho * escala);
    this.#canvas.height = Math.round(this.#alto * escala);
    this.#ctx.setTransform(escala, 0, 0, escala, 0, 0);
    this.#pintarFondo(this.#color);
  }

  #pintarFondo(color) {
    this.#ctx.fillStyle = color;
    this.#ctx.fillRect(0, 0, this.#ancho, this.#alto);
  }

  #abrirGrieta(x) {
    const azar = crearAzar(Math.random() * 2 ** 32);
    const centro = x * this.#ancho;
    const deriva = this.#ancho * 0.12;
    const arriba = { x: centro + (azar() - 0.5) * deriva, y: -20 };
    const abajo = { x: centro + (azar() - 0.5) * deriva, y: this.#alto + 20 };
    const tronco = trazarRayo(arriba, abajo, { niveles: 8, desvio: 0.13, azar });
    const ramas = trazarRamas(tronco, { cantidad: 7, largo: this.#alto * 0.32, azar });
    const alcance = Math.max(centro, this.#ancho - centro) + this.#alto * 0.35;
    return { tronco, ramas, alcance };
  }

  #pintarGrieta({ tronco, ramas, alcance }, avance, { anterior, campo, tinta }) {
    const ctx = this.#ctx;
    this.#pintarFondo(anterior);

    const apertura = avance < GOLPE ? 0 : frenar((avance - GOLPE) / (1 - GOLPE)) * alcance;
    if (apertura > 0) {
      ctx.beginPath();
      tronco.forEach(({ x, y }) => ctx.lineTo(x - apertura, y));
      tronco.toReversed().forEach(({ x, y }) => ctx.lineTo(x + apertura, y));
      ctx.closePath();
      ctx.fillStyle = campo;
      ctx.fill();
    }

    // El rayo baja, queda un instante y se afina hasta desaparecer.
    const bajada = Math.min(avance / (GOLPE * 0.6), 1);
    const grosor = 1 - Math.max(0, (avance - GOLPE) / 0.3);
    if (grosor <= 0) return;

    ctx.strokeStyle = apertura > 0 ? tinta : campo;
    ctx.lineJoin = 'bevel';
    this.#trazar(tronco, bajada, 7 * grosor);
    ramas.forEach((rama) => this.#trazar(rama, bajada, 2.5 * grosor));
  }

  #trazar(puntos, fraccion, grosor) {
    const ctx = this.#ctx;
    ctx.lineWidth = grosor;
    ctx.beginPath();
    puntos
      .slice(0, Math.ceil(puntos.length * fraccion))
      .forEach(({ x, y }) => ctx.lineTo(x, y));
    ctx.stroke();
  }
}
