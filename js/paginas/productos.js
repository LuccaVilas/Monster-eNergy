import { Escena } from '../escena.js';
import { limitar } from '../movimiento.js';

const GIRO_POR_SCROLL = 0.55;

const recorrido = document.querySelector('[data-recorrido]');
const productos = [...recorrido.querySelectorAll('[data-producto]')];
const enlaces = [...recorrido.querySelectorAll('[data-indice] a')];

/** Producto que cruza el centro de la pantalla y cuánto avanzó, de -0,5 a 0,5. */
function ubicar() {
  const centro = window.innerHeight / 2;
  const posicion = productos.findLastIndex((producto) => producto.getBoundingClientRect().top <= centro);
  const indice = Math.max(posicion, 0);
  const { top, height } = productos[indice].getBoundingClientRect();
  return { indice, avance: limitar((centro - top) / height, 0, 1) - 0.5 };
}

function marcar(indice) {
  enlaces.forEach((enlace, i) => {
    if (i === indice) enlace.setAttribute('aria-current', 'true');
    else enlace.removeAttribute('aria-current');
  });
}

try {
  let { indice: actual } = ubicar();
  const escena = await Escena.crear(recorrido.querySelector('[data-escena]'), productos[actual].id);
  // Los textos toman la tinta del sabor que está en escena, no la propia.
  recorrido.dataset.sabor = productos[actual].id;
  marcar(actual);

  let pendiente = false;
  const actualizar = () => {
    pendiente = false;
    const { indice, avance } = ubicar();
    escena.reposo = -avance * GIRO_POR_SCROLL;
    if (indice === actual) return;
    escena.mostrar(productos[indice].id, indice > actual ? 1 : -1);
    recorrido.dataset.sabor = productos[indice].id;
    marcar(indice);
    actual = indice;
  };

  const alMoverse = () => {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(actualizar);
  };
  window.addEventListener('scroll', alMoverse, { passive: true });
  window.addEventListener('resize', alMoverse);

  // Al activarse la escena cambian los altos: se vuelve al ancla pedida.
  if (window.location.hash) document.querySelector(window.location.hash)?.scrollIntoView({ behavior: 'instant' });
  actualizar();
} catch (error) {
  // Sin WebGL quedan las fotos fijas, cada una sobre su color.
  console.warn(error);
}
