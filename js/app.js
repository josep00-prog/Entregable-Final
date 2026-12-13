// Ingeniería de Sistemas - app.js

// Utilidades
function normalizar(texto) {
  return texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
}

function leerGuardado(clave, porDefecto) {
  try {
    const dato = localStorage.getItem(clave);
    return dato === null ? porDefecto : JSON.parse(dato);
  } catch (e) {
    return porDefecto;
  }
}

function guardarDato(clave, valor) {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
  } catch (e) {
    // sin almacenamiento
  }
}

// Avisos
function avisar(mensaje) {
  const zona = document.getElementById('zona-avisos');
  if (!zona || typeof bootstrap === 'undefined') return;
  const aviso = document.createElement('div');
  aviso.className = 'toast align-items-center text-bg-dark border-0';
  aviso.setAttribute('role', 'status');
  aviso.setAttribute('aria-live', 'polite');
  aviso.setAttribute('aria-atomic', 'true');
  aviso.innerHTML = '<div class="d-flex"><div class="toast-body"></div>' +
    '<button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Cerrar aviso"></button></div>';
  aviso.querySelector('.toast-body').textContent = mensaje;
  zona.appendChild(aviso);
  aviso.addEventListener('hidden.bs.toast', () => aviso.remove());
  new bootstrap.Toast(aviso, { delay: 4000 }).show();
}

// Accesibilidad
const TAM_MIN = 90;
const TAM_MAX = 140;
let tamTexto = leerGuardado('ef-tam-texto', 100);
let altoContraste = leerGuardado('ef-contraste', false);

function aplicarTamTexto() {
  document.documentElement.style.fontSize = tamTexto + '%';
}

function aplicarContraste() {
  const html = document.documentElement;
  if (altoContraste) {
    html.setAttribute('data-bs-theme', 'dark');
  } else {
    html.removeAttribute('data-bs-theme');
  }
  const boton = document.getElementById('btn-contraste');
  if (boton) boton.setAttribute('aria-pressed', String(altoContraste));
}

function iniciarAccesibilidad() {
  aplicarTamTexto();
  aplicarContraste();

  const menos = document.getElementById('txt-menos');
  const mas = document.getElementById('txt-mas');
  const contraste = document.getElementById('btn-contraste');

  if (menos) menos.addEventListener('click', () => {
    tamTexto = Math.max(TAM_MIN, tamTexto - 10);
    aplicarTamTexto();
    guardarDato('ef-tam-texto', tamTexto);
    avisar('Tamaño del texto: ' + tamTexto + '%');
  });

  if (mas) mas.addEventListener('click', () => {
    tamTexto = Math.min(TAM_MAX, tamTexto + 10);
    aplicarTamTexto();
    guardarDato('ef-tam-texto', tamTexto);
    avisar('Tamaño del texto: ' + tamTexto + '%');
  });

  if (contraste) contraste.addEventListener('click', () => {
    altoContraste = !altoContraste;
    aplicarContraste();
    guardarDato('ef-contraste', altoContraste);
    avisar(altoContraste ? 'Alto contraste activado' : 'Alto contraste desactivado');
  });
}

// Buscador de cursos
function iniciarBuscador() {
  const campo = document.getElementById('buscar-curso');
  if (!campo) return;
  const ciclos = document.querySelectorAll('.ciclo');
  const estado = document.getElementById('buscar-estado');
  const sinResultados = document.getElementById('sin-resultados');
  const abiertoInicial = 'ciclo1';

  function filtrar() {
    const texto = normalizar(campo.value);
    let total = 0;

    ciclos.forEach((ciclo) => {
      const cursos = ciclo.querySelectorAll('.curso');
      const panel = ciclo.querySelector('.accordion-collapse');
      let coincidencias = 0;

      cursos.forEach((curso) => {
        const coincide = texto === '' || normalizar(curso.textContent).includes(texto);
        curso.hidden = !coincide;
        if (coincide) coincidencias++;
      });

      ciclo.hidden = coincidencias === 0;
      total += coincidencias;

      const instancia = bootstrap.Collapse.getOrCreateInstance(panel, { toggle: false });
      if (texto !== '' && coincidencias > 0) {
        instancia.show();
      } else if (texto === '') {
        if (panel.id === abiertoInicial) instancia.show(); else instancia.hide();
      }
    });

    if (texto === '') {
      estado.textContent = '';
      sinResultados.hidden = true;
    } else {
      estado.textContent = total === 1 ? '1 curso encontrado.' : total + ' cursos encontrados.';
      sinResultados.hidden = total !== 0;
    }
  }

  campo.addEventListener('input', filtrar);
}

// Formulario
const MENSAJES = {
  nombres: { valueMissing: 'Escribe tus nombres.', tooShort: 'Escribe al menos 2 letras.' },
  apellidos: { valueMissing: 'Escribe tus apellidos.', tooShort: 'Escribe al menos 2 letras.' },
  dni: { valueMissing: 'Escribe tu DNI.', patternMismatch: 'El DNI debe tener exactamente 8 números.' },
  telefono: { valueMissing: 'Escribe tu número de celular.', patternMismatch: 'El celular debe tener 9 números y empezar con 9.' },
  correo: { valueMissing: 'Escribe tu correo electrónico.', typeMismatch: 'Escribe un correo válido, por ejemplo nombre@correo.com.' },
  modalidad: { valueMissing: 'Selecciona una modalidad de ingreso.' },
  acepto: { valueMissing: 'Debes aceptar para poder enviar el formulario.' }
};

function mensajeDe(campo) {
  const reglas = MENSAJES[campo.name] || {};
  for (const tipo in reglas) {
    if (campo.validity[tipo]) return reglas[tipo];
  }
  return 'Revisa este campo.';
}

function etiquetaDe(campo) {
  if (campo.dataset.nombre) return campo.dataset.nombre;
  const etiqueta = document.querySelector('label[for="' + campo.id + '"]');
  return etiqueta ? etiqueta.textContent.replace('*', '').trim() : campo.name;
}

function marcarCampo(campo) {
  const error = document.getElementById(campo.id + '-error');
  if (campo.validity.valid) {
    campo.removeAttribute('aria-invalid');
    if (error) error.textContent = '';
  } else {
    campo.setAttribute('aria-invalid', 'true');
    if (error) error.textContent = mensajeDe(campo);
  }
}

function iniciarFormulario() {
  const form = document.getElementById('form-admision');
  if (!form) return;
  const campos = form.querySelectorAll('input[required], select[required], input[pattern]');
  const resumen = document.getElementById('resumen-errores');
  const resumenTitulo = document.getElementById('resumen-titulo');
  const resumenLista = document.getElementById('resumen-lista');
  const exito = document.getElementById('exito');
  const consulta = document.getElementById('consulta');
  const cuenta = document.getElementById('consulta-cuenta');

  // Borrador guardado
  const borrador = leerGuardado('ef-borrador', {});
  ['nombres', 'apellidos', 'modalidad'].forEach((nombre) => {
    if (borrador[nombre]) form.elements[nombre].value = borrador[nombre];
  });

  function guardarBorrador() {
    guardarDato('ef-borrador', {
      nombres: form.elements.nombres.value,
      apellidos: form.elements.apellidos.value,
      modalidad: form.elements.modalidad.value
    });
  }

  // Solo números en DNI y celular
  ['dni', 'telefono'].forEach((nombre) => {
    form.elements[nombre].addEventListener('input', (e) => {
      e.target.value = e.target.value.replace(/[^0-9]/g, '');
    });
  });

  // Contador de caracteres
  consulta.addEventListener('input', () => { cuenta.textContent = consulta.value.length; });

  // Validación al salir de cada campo
  campos.forEach((campo) => {
    campo.addEventListener('blur', () => {
      if (form.classList.contains('was-validated') || campo.value !== '') marcarCampo(campo);
    });
    campo.addEventListener('input', () => {
      if (campo.hasAttribute('aria-invalid')) marcarCampo(campo);
    });
    campo.addEventListener('change', () => {
      if (campo.hasAttribute('aria-invalid')) marcarCampo(campo);
    });
  });

  form.elements.nombres.addEventListener('input', guardarBorrador);
  form.elements.apellidos.addEventListener('input', guardarBorrador);
  form.elements.modalidad.addEventListener('change', guardarBorrador);

  // Envío
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    exito.hidden = true;
    form.classList.add('was-validated');

    const invalidos = [];
    campos.forEach((campo) => {
      marcarCampo(campo);
      if (!campo.validity.valid) invalidos.push(campo);
    });

    if (invalidos.length > 0) {
      resumenTitulo.textContent = invalidos.length === 1
        ? 'Hay 1 campo por corregir:'
        : 'Hay ' + invalidos.length + ' campos por corregir:';
      resumenLista.innerHTML = '';
      invalidos.forEach((campo) => {
        const item = document.createElement('li');
        const enlace = document.createElement('a');
        enlace.href = '#' + campo.id;
        enlace.textContent = etiquetaDe(campo) + ': ' + mensajeDe(campo);
        enlace.addEventListener('click', (ev) => { ev.preventDefault(); campo.focus(); });
        item.appendChild(enlace);
        resumenLista.appendChild(item);
      });
      resumen.hidden = false;
      resumen.focus();
      return;
    }

    resumen.hidden = true;
    const codigo = 'PRE-' + Date.now().toString().slice(-6);
    const nombre = form.elements.nombres.value.trim();
    form.reset();
    campos.forEach((campo) => marcarCampo(campo));
    exito.textContent = 'Listo, ' + nombre +
      '. Tu pre-inscripción fue registrada con el código ' + codigo + '. Revisa tu correo para ver los siguientes pasos.';
    exito.hidden = false;
    exito.focus();
    avisar('Pre-inscripción enviada');
  });

  // Limpiar
  form.addEventListener('reset', () => {
    form.classList.remove('was-validated');
    resumen.hidden = true;
    exito.hidden = true;
    cuenta.textContent = '0';
    guardarDato('ef-borrador', {});
    setTimeout(() => campos.forEach((campo) => {
      campo.removeAttribute('aria-invalid');
      const error = document.getElementById(campo.id + '-error');
      if (error) error.textContent = '';
    }), 0);
  });
}

// Progreso y botón subir
function iniciarDesplazamiento() {
  const barra = document.getElementById('progreso-barra');
  const subir = document.getElementById('btn-subir');

  function actualizar() {
    const alto = document.documentElement.scrollHeight - window.innerHeight;
    const avance = alto > 0 ? (window.scrollY / alto) * 100 : 0;
    if (barra) barra.style.width = avance + '%';
    if (subir) subir.hidden = window.scrollY < 400;
  }

  window.addEventListener('scroll', actualizar, { passive: true });
  actualizar();

  if (subir) subir.addEventListener('click', () => {
    window.scrollTo({ top: 0 });
    const principal = document.getElementById('contenido');
    if (principal) principal.focus();
  });
}

// Inicio
document.addEventListener('DOMContentLoaded', () => {
  iniciarAccesibilidad();
  iniciarBuscador();
  iniciarFormulario();
  iniciarDesplazamiento();
});
