const DESTINO = 'luccavilas@hotmail.com';

const formulario = document.querySelector('[data-formulario]');
const estado = formulario.querySelector('[data-estado]');

const MENSAJES = {
  nombre: 'Escribí tu nombre.',
  email: 'Escribí un correo válido, por ejemplo ana@empresa.com.',
  mensaje: 'Escribí el mensaje.',
};

function revisar(campo) {
  const error = document.getElementById(`${campo.id}-error`);
  const valido = campo.value.trim() !== '' && campo.checkValidity();
  campo.setAttribute('aria-invalid', String(!valido));
  error.textContent = valido ? '' : MENSAJES[campo.name];
  return valido;
}

// La validación propia reemplaza a la del navegador solo si hay JavaScript.
formulario.noValidate = true;
const campos = Object.keys(MENSAJES).map((nombre) => formulario.elements[nombre]);

campos.forEach((campo) => {
  campo.addEventListener('blur', () => {
    if (campo.value) revisar(campo);
  });
  campo.addEventListener('input', () => {
    if (campo.getAttribute('aria-invalid') === 'true') revisar(campo);
  });
});

formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();
  const fallidos = campos.filter((campo) => !revisar(campo));
  if (fallidos.length > 0) {
    fallidos[0].focus();
    return;
  }

  const [nombre, email, mensaje] = campos.map((campo) => campo.value.trim());
  const asunto = encodeURIComponent(`Mensaje de ${nombre} desde la web`);
  const cuerpo = encodeURIComponent(`${mensaje}\n\n${nombre}\n${email}`);
  window.location.href = `mailto:${DESTINO}?subject=${asunto}&body=${cuerpo}`;
  estado.textContent = `Se abrió tu programa de correo con el mensaje listo para enviar. Si no pasó nada, escribime a ${DESTINO}.`;
});
