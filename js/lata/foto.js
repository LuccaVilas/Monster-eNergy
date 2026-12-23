const BASE = new URL('../../img/latas/', import.meta.url);
const cargas = new Map();

/** Carga la foto de un sabor y mide su silueta. Cada sabor se carga una vez. */
export function cargarFoto(sabor) {
  if (!cargas.has(sabor)) cargas.set(sabor, leer(sabor));
  return cargas.get(sabor);
}

async function leer(sabor) {
  const imagen = new Image();
  imagen.src = new URL(`${sabor}.webp`, BASE);
  await imagen.decode();
  return { sabor, imagen, perfil: medirPerfil(imagen) };
}

/**
 * Radio de la lata en cada fila, relativo al ancho de la foto. Cada valor
 * ocupa dos bytes (rojo y verde) porque con uno solo el borde queda escalonado.
 */
function medirPerfil(imagen) {
  const { naturalWidth: ancho, naturalHeight: alto } = imagen;
  const canvas = new OffscreenCanvas(ancho, alto);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(imagen, 0, 0);
  const { data } = ctx.getImageData(0, 0, ancho, alto);

  const perfil = new Uint8Array(alto * 4);
  for (let y = 0; y < alto; y += 1) {
    let cobertura = 0;
    for (let x = 0; x < ancho; x += 1) cobertura += data[(y * ancho + x) * 4 + 3];
    const radio = Math.round((cobertura / 255 / 2 / ancho) * 65535);
    perfil.set([radio >> 8, radio & 255, 0, 255], y * 4);
  }
  return perfil;
}
