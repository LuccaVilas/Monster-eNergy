import { Escena } from '../escena.js';
import { movimientoReducido } from '../movimiento.js';

const portada = document.querySelector('[data-escena]');
const nombre = portada.querySelector('[data-nombre-sabor]');
const nota = portada.querySelector('[data-nota-sabor]');
const enlace = portada.querySelector('[data-enlace-sabor]');
const selector = portada.querySelector('[data-selector]');
const opciones = [...selector.elements.sabor];

const elegida = () => opciones.find((opcion) => opcion.checked);

function escribir({ value, dataset }) {
  nombre.replaceChildren(
    ...dataset.nombre.split(' ').map((palabra) => {
      const renglon = document.createElement('span');
      renglon.className = 'portada__renglon';
      const texto = document.createElement('span');
      texto.textContent = `${palabra} `;
      renglon.append(texto);
      return renglon;
    }),
  );
  nota.textContent = dataset.nota;
  document.body.dataset.sabor = value; // la cabecera está fuera de la portada
  enlace.href = `html/productos.html#${value}`;
}

/** Trae el sabor elegido al centro de la fila, que en el celular se desplaza. */
function centrar({ offsetLeft, offsetWidth, parentElement: fila }) {
  const left = offsetLeft + offsetWidth / 2 - fila.clientWidth / 2;
  fila.scrollTo({ left, behavior: movimientoReducido() ? 'instant' : 'smooth' });
}

// El navegador puede recordar la opción marcada al recargar.
escribir(elegida());

try {
  const escena = await Escena.crear(portada, elegida().value);

  selector.addEventListener('change', () => {
    const opcion = elegida();
    const anterior = opciones.findIndex(({ value }) => value === escena.sabor);
    escena.mostrar(opcion.value, opciones.indexOf(opcion) > anterior ? 1 : -1);
    escribir(opcion);
    centrar(opcion.closest('label'));
  });
} catch (error) {
  // Sin WebGL queda la foto fija y el selector cambia foto y color.
  console.warn(error);
  const foto = portada.querySelector('[data-foto]');
  selector.addEventListener('change', () => {
    const opcion = elegida();
    portada.dataset.sabor = opcion.value;
    foto.src = `img/latas/${opcion.value}.webp`;
    escribir(opcion);
  });
}
