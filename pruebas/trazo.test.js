import assert from 'node:assert/strict';
import { test } from 'node:test';
import { crearAzar, trazarRamas, trazarRayo } from '../js/rayo/trazo.js';

const ARRIBA = { x: 100, y: 0 };
const ABAJO = { x: 140, y: 800 };

test('cada nivel duplica los tramos', () => {
  for (const niveles of [0, 1, 4, 8]) {
    assert.equal(trazarRayo(ARRIBA, ABAJO, { niveles }).length, 2 ** niveles + 1);
  }
});

test('el rayo empieza y termina donde se le pide', () => {
  const rayo = trazarRayo(ARRIBA, ABAJO);
  assert.deepEqual(rayo.at(0), ARRIBA);
  assert.deepEqual(rayo.at(-1), ABAJO);
});

test('la misma semilla da el mismo rayo', () => {
  const trazar = (semilla) => trazarRayo(ARRIBA, ABAJO, { azar: crearAzar(semilla) });
  assert.deepEqual(trazar(7), trazar(7));
  assert.notDeepEqual(trazar(7), trazar(8));
});

test('sin desvío queda una línea recta', () => {
  const rayo = trazarRayo({ x: 0, y: 0 }, { x: 0, y: 10 }, { desvio: 0 });
  assert.ok(rayo.every(({ x }) => Math.abs(x) < 1e-9));
});

test('las ramas nacen sobre el tronco', () => {
  const tronco = trazarRayo(ARRIBA, ABAJO, { azar: crearAzar(3) });
  const ramas = trazarRamas(tronco, { cantidad: 6, azar: crearAzar(4) });
  assert.equal(ramas.length, 6);
  assert.ok(ramas.every(([origen]) => tronco.includes(origen)));
});
