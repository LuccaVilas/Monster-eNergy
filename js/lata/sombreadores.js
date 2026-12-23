export const VERTICES = `
attribute vec2 esquina;
varying vec2 uv;

void main() {
  uv = vec2(esquina.x * 0.5 + 0.5, 0.5 - esquina.y * 0.5);
  gl_Position = vec4(esquina, 0.0, 1.0);
}`;

/**
 * No hay malla: cada píxel calcula qué punto del cilindro está mirando.
 *
 * 1. El perfil da el radio de la lata a esa altura (cuello, cuerpo, base).
 * 2. asin() convierte la posición horizontal en un ángulo sobre el cilindro.
 * 3. Se resta el giro y se vuelve a la foto con sin().
 *
 * La mitad de atrás lleva otra foto, así al girar aparece otro sabor.
 */
export const FRAGMENTOS = `
precision highp float;

varying vec2 uv;
uniform sampler2D frente;
uniform sampler2D dorso;
uniform sampler2D perfilFrente;
uniform sampler2D perfilDorso;
uniform float giro;
uniform float estela;
uniform float luz;
uniform float pixel;
uniform float mezclaPerfil;

const float FILAS = 1000.0;
const float PROPORCION = 480.0 / 1000.0;
const float MEDIO_GIRO = 3.14159265;
const int MUESTRAS = 12;

float leerFila(sampler2D perfil, float fila) {
  vec2 bytes = texture2D(perfil, vec2(0.5, (fila + 0.5) / FILAS)).rg;
  return (bytes.r * 255.0 * 256.0 + bytes.g * 255.0) / 65535.0;
}

float radio(sampler2D perfil, float altura) {
  float fila = clamp(altura * FILAS - 0.5, 0.0, FILAS - 1.0);
  float base = floor(fila);
  return mix(leerFila(perfil, base), leerFila(perfil, min(base + 1.0, FILAS - 1.0)), fila - base);
}

float sombra(float angulo) {
  return mix(0.5, 1.0, sqrt(abs(cos(angulo))));
}

vec3 leerCara(sampler2D foto, sampler2D perfil, float angulo, float visible, float t) {
  // Las líneas horizontales se curvan un poco más cerca de la base.
  float curva = mix(-0.002, 0.012, uv.y);
  float altura = uv.y + curva * (abs(cos(angulo)) - cos(visible));

  // Los costados de la foto casi no tienen píxeles. Cuando quedan de frente se
  // estiran, así que ahí las muestras se reparten también en vertical.
  float estiramiento = cos(visible) / max(abs(cos(angulo)), 0.01);
  float cuerpo = smoothstep(0.05, 0.13, uv.y) * (1.0 - smoothstep(0.87, 0.93, uv.y));
  altura += t * 0.045 * cuerpo * smoothstep(1.6, 4.0, estiramiento);

  float x = 0.5 + sin(angulo) * radio(perfil, altura) * 0.985;
  vec4 color = texture2D(foto, vec2(x, altura));
  return color.rgb / max(color.a, 0.001);
}

vec3 leerLata(float visible, float giroActual, float t) {
  float angulo = visible - giroActual;
  float cara = smoothstep(-0.05, 0.05, cos(angulo));
  vec3 color = mix(
    leerCara(dorso, perfilDorso, angulo + MEDIO_GIRO, visible, t),
    leerCara(frente, perfilFrente, angulo, visible, t),
    cara
  );
  // Se quita la sombra que traía la foto y se pone la de la posición nueva.
  return color * min(sombra(visible) / sombra(angulo), 1.6);
}

float radioMedio(float altura) {
  return mix(radio(perfilFrente, altura), radio(perfilDorso, altura), mezclaPerfil);
}

// Cuánto del píxel cae dentro de la lata. Se promedian cuatro alturas para que
// la tapa y la base, casi horizontales, no queden escalonadas.
float cobertura(float distancia) {
  float suma = 0.0;
  for (int i = 0; i < 4; i++) {
    float altura = uv.y + (float(i) - 1.5) * 0.4 * pixel * PROPORCION;
    suma += clamp((radioMedio(altura) - distancia) / pixel + 0.5, 0.0, 1.0);
  }
  return suma / 4.0;
}

// Ruido por píxel: cambia las franjas de la estela por un grano fino.
float ruido(vec2 punto) {
  return fract(52.9829189 * fract(dot(punto, vec2(0.06711056, 0.00583715))));
}

void main() {
  float distancia = abs(uv.x - 0.5);
  float alfa = cobertura(distancia);
  if (alfa <= 0.0) discard;

  float s = (uv.x - 0.5) / max(max(radioMedio(uv.y), distancia), 0.0001);

  float visible = asin(clamp(s, -0.999, 0.999));
  float corrimiento = ruido(gl_FragCoord.xy);
  vec3 color = vec3(0.0);
  for (int i = 0; i < MUESTRAS; i++) {
    float t = (float(i) + corrimiento) / float(MUESTRAS) - 0.5;
    color += leerLata(visible, giro + estela * t, t);
  }
  color /= float(MUESTRAS);

  float reflejo = pow(max(cos(visible - luz), 0.0), 90.0) * 0.2;
  float halo = pow(max(cos(visible - luz * 0.8), 0.0), 8.0) * 0.1;
  color += (reflejo + halo) * smoothstep(0.04, 0.16, uv.y) * (1.0 - smoothstep(0.84, 0.95, uv.y));

  gl_FragColor = vec4(color * alfa, alfa);
}`;
