const consulta = window.matchMedia('(prefers-reduced-motion: reduce)');

export const movimientoReducido = () => consulta.matches;

export const limitar = (valor, minimo, maximo) => Math.min(Math.max(valor, minimo), maximo);

export const frenar = (t) => 1 - (1 - t) ** 4;

/** Corre `cuadro(avance)` de 0 a 1 y devuelve una función para cortarlo. */
export function animar(duracion, cuadro, alTerminar) {
  const inicio = performance.now();
  let pedido = requestAnimationFrame(function paso(ahora) {
    const avance = limitar((ahora - inicio) / duracion, 0, 1);
    cuadro(avance);
    if (avance < 1) pedido = requestAnimationFrame(paso);
    else alTerminar?.();
  });
  return () => cancelAnimationFrame(pedido);
}
