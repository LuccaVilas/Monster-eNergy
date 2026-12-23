/**
 * Generador pseudoaleatorio con semilla (mulberry32).
 * La misma semilla devuelve siempre el mismo rayo, así se puede redibujar
 * en cada cuadro sin guardar los puntos y se puede probar.
 */
export function crearAzar(semilla) {
  let estado = semilla >>> 0;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Traza un rayo entre dos puntos por desplazamiento del punto medio:
 * parte cada tramo en dos, corre el punto nuevo hacia un costado y repite
 * con la mitad del desplazamiento.
 *
 * @returns {{x: number, y: number}[]} 2^niveles + 1 puntos, extremos incluidos.
 */
export function trazarRayo(desde, hasta, { niveles = 7, desvio = 0.16, azar = Math.random } = {}) {
  let puntos = [desde, hasta];
  let amplitud = Math.hypot(hasta.x - desde.x, hasta.y - desde.y) * desvio;

  for (let nivel = 0; nivel < niveles; nivel += 1) {
    const siguiente = [puntos[0]];
    for (let i = 1; i < puntos.length; i += 1) {
      siguiente.push(correrPuntoMedio(puntos[i - 1], puntos[i], amplitud, azar), puntos[i]);
    }
    puntos = siguiente;
    amplitud /= 2;
  }
  return puntos;
}

function correrPuntoMedio(a, b, amplitud, azar) {
  const largo = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const corrimiento = (azar() * 2 - 1) * amplitud;
  return {
    x: (a.x + b.x) / 2 - ((b.y - a.y) / largo) * corrimiento,
    y: (a.y + b.y) / 2 + ((b.x - a.x) / largo) * corrimiento,
  };
}

/** Ramas que salen del tronco y se abren hacia el lado en que venía girando. */
export function trazarRamas(tronco, { cantidad = 5, largo = 160, azar = Math.random } = {}) {
  return Array.from({ length: cantidad }, () => {
    const i = Math.floor((0.1 + azar() * 0.7) * (tronco.length - 1));
    const origen = tronco[i];
    const proximo = tronco[Math.min(i + 4, tronco.length - 1)];
    const lado = azar() < 0.5 ? -1 : 1;
    const angulo = Math.atan2(proximo.y - origen.y, proximo.x - origen.x) + lado * (0.4 + azar() * 0.5);
    const alcance = largo * (0.4 + azar() * 0.6);
    const punta = {
      x: origen.x + Math.cos(angulo) * alcance,
      y: origen.y + Math.sin(angulo) * alcance,
    };
    return trazarRayo(origen, punta, { niveles: 5, desvio: 0.18, azar });
  });
}
