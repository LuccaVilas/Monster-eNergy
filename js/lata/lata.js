import { animar, frenar, limitar, movimientoReducido } from '../movimiento.js';
import { cargarFoto } from './foto.js';
import { Pintor } from './pintor.js';

const PROPORCION = 1000 / 480;
const DURACION_CAMBIO = 1300;
const ROCE = 0.94;
const VUELTA_A_CASA = 0.012;

let pintor;

/** Lata que se arrastra para girarla y que cambia de sabor dando una vuelta. */
export class Lata {
  #canvas;
  #ctx;
  #frente;
  #dorso;
  #pedida;
  #giro = 0;
  #reposo = 0;
  #velocidad = 0;
  #luz = -0.5;
  #luzDestino = -0.5;
  #arrastre = null;
  #cortarCambio = null;
  #cuadro = 0;

  static async crear(canvas, sabor) {
    pintor ??= new Pintor();
    return new Lata(canvas, await cargarFoto(sabor));
  }

  constructor(canvas, foto) {
    this.#canvas = canvas;
    this.#ctx = canvas.getContext('2d');
    this.#frente = foto;
    this.#dorso = foto;
    this.#pedida = foto.sabor;
    new ResizeObserver(() => this.#medir()).observe(canvas);
    this.#medir();
  }

  /** Permite girar la lata con el dedo o el mouse, y que la luz siga al puntero. */
  habilitarArrastre() {
    const canvas = this.#canvas;
    canvas.addEventListener('pointerdown', (evento) => {
      if (this.#cortarCambio) return;
      canvas.setPointerCapture(evento.pointerId);
      this.#arrastre = evento.clientX;
      this.#velocidad = 0;
    });
    canvas.addEventListener('pointermove', (evento) => {
      if (this.#arrastre === null) return;
      this.#velocidad = ((evento.clientX - this.#arrastre) / canvas.clientWidth) * 3;
      this.#arrastre = evento.clientX;
      this.#giro += this.#velocidad;
      this.#pedirCuadro();
    });
    const soltar = () => {
      this.#arrastre = null;
      if (movimientoReducido()) this.#velocidad = 0;
      this.#pedirCuadro();
    };
    canvas.addEventListener('pointerup', soltar);
    canvas.addEventListener('pointercancel', soltar);

    window.addEventListener('pointermove', ({ clientX }) => {
      const caja = canvas.getBoundingClientRect();
      const lado = (clientX - caja.left - caja.width / 2) / window.innerWidth;
      this.#luzDestino = limitar(lado * 2.2, -1, 1);
      this.#pedirCuadro();
    });
  }

  /** Ángulo, en radianes, en el que la lata queda quieta. */
  set reposo(angulo) {
    this.#reposo = angulo;
    if (movimientoReducido()) this.#giro = angulo;
    this.#pedirCuadro();
  }

  /** Fija el giro sin animación. */
  set giro(angulo) {
    this.#reposo = angulo;
    this.#giro = angulo;
    this.#velocidad = 0;
    this.#pintar(0);
  }

  async cambiar(sabor, sentido = 1) {
    if (sabor === this.#pedida) return;
    this.#pedida = sabor;
    const foto = await cargarFoto(sabor);
    if (this.#pedida !== sabor) return; // mientras cargaba se eligió otro

    if (movimientoReducido()) {
      this.#frente = foto;
      this.#dorso = foto;
      this.#pintar(0);
      return;
    }
    this.#girarHasta(foto, sentido);
  }

  /** Vuelta y media: la foto nueva entra por el dorso y termina al frente. */
  #girarHasta(foto, sentido) {
    if (this.#cortarCambio) {
      this.#cortarCambio();
      this.#frente = this.#dorso;
    }
    this.#dorso = foto;
    this.#velocidad = 0;

    const inicio = Math.atan2(Math.sin(this.#giro), Math.cos(this.#giro));
    const recorrido = sentido * Math.PI * 3 - inicio;
    let anterior = inicio;
    this.#cortarCambio = animar(
      DURACION_CAMBIO,
      (avance) => {
        this.#giro = inicio + recorrido * frenar(avance);
        if (Math.abs(this.#giro) >= Math.PI) this.#frente = foto;
        this.#pintar(this.#giro - anterior);
        anterior = this.#giro;
      },
      () => {
        this.#cortarCambio = null;
        this.#giro = 0;
        this.#pedirCuadro();
      },
    );
  }

  #medir() {
    const escala = Math.min(window.devicePixelRatio, 2);
    const ancho = Math.round(this.#canvas.clientWidth * escala);
    if (!ancho) return;
    this.#canvas.width = ancho;
    this.#canvas.height = Math.round(ancho * PROPORCION);
    this.#pintar(0);
  }

  #pintar(estela) {
    pintor.pintar(this.#ctx, {
      frente: this.#frente,
      dorso: this.#dorso,
      giro: this.#giro,
      estela: limitar(estela, -0.5, 0.5),
      luz: this.#luz,
    });
  }

  #pedirCuadro() {
    if (this.#cortarCambio || this.#cuadro) return;
    this.#cuadro = requestAnimationFrame(() => {
      this.#cuadro = 0;
      this.#avanzar();
    });
  }

  // La inercia frena por roce y un resorte lleva la etiqueta de vuelta al
  // frente. Cuando todo se aquieta deja de pedir cuadros.
  #avanzar() {
    if (this.#cortarCambio) return;
    this.#luz += (this.#luzDestino - this.#luz) * 0.12;

    if (this.#arrastre === null) {
      const media = Math.PI;
      const casa = Math.round((this.#giro - this.#reposo) / media) * media + this.#reposo;
      this.#velocidad = (this.#velocidad + (casa - this.#giro) * VUELTA_A_CASA) * ROCE;
      this.#giro += this.#velocidad;
    }
    this.#pintar(this.#arrastre === null ? this.#velocidad : 0);

    const quieta = Math.abs(this.#velocidad) < 0.0004 && Math.abs(this.#luzDestino - this.#luz) < 0.002;
    if (!quieta) this.#pedirCuadro();
  }
}
