import { Lata } from './lata/lata.js';
import { Telon } from './rayo/telon.js';

/** Los colores viven en Sass, en un solo lugar. Acá solo se leen. */
export function leerColores(sabor) {
  const muestra = document.createElement('i');
  muestra.dataset.sabor = sabor;
  muestra.hidden = true;
  document.body.append(muestra);
  const estilo = getComputedStyle(muestra);
  const colores = {
    campo: estilo.getPropertyValue('--campo').trim(),
    tinta: estilo.getPropertyValue('--tinta').trim(),
  };
  muestra.remove();
  return colores;
}

/** Une el telón y la lata: los dos cambian de sabor al mismo tiempo. */
export class Escena {
  #raiz;
  #telon;
  #lata;

  static async crear(raiz, sabor) {
    const lata = await Lata.crear(raiz.querySelector('[data-lata]'), sabor);
    lata.habilitarArrastre();
    const telon = new Telon(raiz.querySelector('[data-telon]'), leerColores(sabor).campo);
    raiz.dataset.sabor = sabor;
    document.documentElement.classList.add('con-escena');
    return new Escena(raiz, telon, lata);
  }

  constructor(raiz, telon, lata) {
    this.#raiz = raiz;
    this.#telon = telon;
    this.#lata = lata;
  }

  get sabor() {
    return this.#raiz.dataset.sabor;
  }

  set reposo(angulo) {
    this.#lata.reposo = angulo;
  }

  mostrar(sabor, sentido) {
    if (sabor === this.sabor) return;
    const caja = this.#raiz.querySelector('[data-lata]').getBoundingClientRect();
    const x = (caja.left + caja.width / 2) / window.innerWidth;
    this.#raiz.dataset.sabor = sabor;
    this.#telon.rasgar(leerColores(sabor), x);
    this.#lata.cambiar(sabor, sentido);
  }
}
