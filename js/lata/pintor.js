import { FRAGMENTOS, VERTICES } from './sombreadores.js';

const UNIFORMES = [
  'frente', 'dorso', 'perfilFrente', 'perfilDorso',
  'giro', 'estela', 'luz', 'pixel', 'mezclaPerfil',
];

/**
 * Un solo contexto WebGL para toda la página. Pinta fuera de pantalla y copia
 * el resultado al canvas 2D de cada lata.
 */
export class Pintor {
  #lienzo = document.createElement('canvas');
  #gl;
  #uniformes;
  #texturas = new Map();

  constructor() {
    this.#gl = this.#lienzo.getContext('webgl', { premultipliedAlpha: true });
    if (!this.#gl) throw new Error('WebGL no está disponible');
    this.#preparar();
  }

  pintar(destino, { frente, dorso, giro, estela, luz }) {
    const gl = this.#gl;
    const { width, height } = destino.canvas;
    if (this.#lienzo.width !== width || this.#lienzo.height !== height) {
      this.#lienzo.width = width;
      this.#lienzo.height = height;
    }
    gl.viewport(0, 0, width, height);
    gl.clear(gl.COLOR_BUFFER_BIT);

    const caraFrente = this.#subir(frente);
    const caraDorso = this.#subir(dorso);
    [caraFrente.foto, caraDorso.foto, caraFrente.perfil, caraDorso.perfil].forEach((textura, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, textura);
    });

    const u = this.#uniformes;
    gl.uniform1f(u.giro, giro);
    gl.uniform1f(u.estela, estela);
    gl.uniform1f(u.luz, luz);
    gl.uniform1f(u.pixel, 1 / width);
    gl.uniform1f(u.mezclaPerfil, (1 - Math.cos(giro)) / 2);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    destino.clearRect(0, 0, width, height);
    destino.drawImage(this.#lienzo, 0, 0);
  }

  #preparar() {
    const gl = this.#gl;
    const programa = gl.createProgram();
    gl.attachShader(programa, this.#compilar(gl.VERTEX_SHADER, VERTICES));
    gl.attachShader(programa, this.#compilar(gl.FRAGMENT_SHADER, FRAGMENTOS));
    gl.linkProgram(programa);
    if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(programa));
    }
    gl.useProgram(programa);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const esquina = gl.getAttribLocation(programa, 'esquina');
    gl.enableVertexAttribArray(esquina);
    gl.vertexAttribPointer(esquina, 2, gl.FLOAT, false, 0, 0);

    this.#uniformes = Object.fromEntries(
      UNIFORMES.map((nombre) => [nombre, gl.getUniformLocation(programa, nombre)]),
    );
    UNIFORMES.slice(0, 4).forEach((nombre, i) => gl.uniform1i(this.#uniformes[nombre], i));
  }

  #compilar(tipo, codigo) {
    const gl = this.#gl;
    const sombreador = gl.createShader(tipo);
    gl.shaderSource(sombreador, codigo);
    gl.compileShader(sombreador);
    if (!gl.getShaderParameter(sombreador, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(sombreador));
    }
    return sombreador;
  }

  #subir({ sabor, imagen, perfil }) {
    if (!this.#texturas.has(sabor)) {
      const gl = this.#gl;
      gl.activeTexture(gl.TEXTURE0);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      const foto = this.#crearTextura(gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imagen);

      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      const silueta = this.#crearTextura(gl.NEAREST);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, perfil.length / 4, 0, gl.RGBA, gl.UNSIGNED_BYTE, perfil);
      this.#texturas.set(sabor, { foto, perfil: silueta });
    }
    return this.#texturas.get(sabor);
  }

  #crearTextura(filtro) {
    const gl = this.#gl;
    const textura = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, textura);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filtro);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filtro);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return textura;
  }
}
