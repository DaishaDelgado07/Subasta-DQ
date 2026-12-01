// =========================================================================
// 1. APLICACIÓN VUE.JS 3: CATÁLOGO REACTIVO, FILTROS Y LISTA DE PUJA (#app-subastas)
// =========================================================================
const contenedorVueSubastas = document.querySelector('#app-subastas');

if (contenedorVueSubastas && typeof Vue !== 'undefined') {
  const { createApp, ref, computed, onMounted } = Vue;

  createApp({
    setup() {
      // Estado reactivo para almacenar el catálogo obtenido desde /api/menu
      const productos = ref([]);
      const cargando = ref(true);
      const errorCarga = ref('');

      // Estados reactivos vinculados a los controles de búsqueda, filtro y ordenamiento
      const textoBusqueda = ref('');
      const filtroEstado = ref('todos');
      const ordenPrecio = ref('defecto');

      // Estado reactivo para los lotes que el usuario preselecciona para pujar
      const seleccionados = ref([]);

      // Función asíncrona que consulta la API de Express (/api/menu?todos=true)
      const cargarCatalogo = async () => {
        cargando.value = true;
        errorCarga.value = '';
        try {
          const respuesta = await fetch('/api/menu?todos=true');
          if (!respuesta.ok) {
            throw new Error(`Error HTTP: ${respuesta.status}`);
          }
          productos.value = await respuesta.json();
        } catch (error) {
          console.error('Error al cargar subastas con Vue:', error);
          errorCarga.value = 'No se pudo cargar el catálogo de subastas desde el servidor.';
        } finally {
          cargando.value = false;
        }
      };

      // Determina si un producto tiene la subasta activa según su descripción
      const esSubastaActiva = (producto) => {
        return producto.descripcion.toLowerCase().includes('subasta activa');
      };

      // Propiedad computada: filtra y ordena automáticamente los lotes cuando cambia cualquier control
      const productosFiltrados = computed(() => {
        const termino = textoBusqueda.value.toLowerCase();

        let resultado = productos.value.filter((producto) => {
          const coincideTexto =
            producto.nombre.toLowerCase().includes(termino) ||
            producto.descripcion.toLowerCase().includes(termino);

          const activa = esSubastaActiva(producto);
          const coincideEstado =
            filtroEstado.value === 'todos' ||
            (filtroEstado.value === 'activa' && activa) ||
            (filtroEstado.value === 'proximamente' && !activa);

          return coincideTexto && coincideEstado;
        });

        // Aplicar ordenamiento por precio sin mutar el arreglo original
        if (ordenPrecio.value === 'asc') {
          resultado = [...resultado].sort((a, b) => a.precio - b.precio);
        } else if (ordenPrecio.value === 'desc') {
          resultado = [...resultado].sort((a, b) => b.precio - a.precio);
        }

        return resultado;
      });

      // Propiedad computada: indica si hay algún filtro o búsqueda aplicada
      const hayFiltrosActivos = computed(() => {
        return (
          textoBusqueda.value !== '' ||
          filtroEstado.value !== 'todos' ||
          ordenPrecio.value !== 'defecto'
        );
      });

      // Propiedad computada: calcula la suma total de los precios base de los lotes seleccionados
      const totalInversion = computed(() => {
        return seleccionados.value.reduce((acumulado, item) => acumulado + item.precio, 0);
      });

      // Verifica si un lote ya está en la lista de puja del usuario
      const estaSeleccionado = (id) => {
        return seleccionados.value.some((item) => item.id === id);
      };

      // Agrega o quita un lote de la lista de puja
      const alternarSeleccion = (producto) => {
        const indice = seleccionados.value.findIndex((item) => item.id === producto.id);
        if (indice === -1) {
          seleccionados.value.push(producto);
        } else {
          seleccionados.value.splice(indice, 1);
        }
      };

      // Restablece los controles de filtro a sus valores iniciales
      const limpiarFiltros = () => {
        textoBusqueda.value = '';
        filtroEstado.value = 'todos';
        ordenPrecio.value = 'defecto';
      };

      // Vacía todos los lotes preseleccionados
      const vaciarSeleccion = () => {
        seleccionados.value = [];
      };

      // Al montar el componente en el DOM, cargamos los datos de la API
      onMounted(() => {
        cargarCatalogo();
      });

      // Exponer variables y funciones al template HTML
      return {
        productos,
        cargando,
        errorCarga,
        textoBusqueda,
        filtroEstado,
        ordenPrecio,
        seleccionados,
        productosFiltrados,
        hayFiltrosActivos,
        totalInversion,
        esSubastaActiva,
        estaSeleccionado,
        alternarSeleccion,
        limpiarFiltros,
        vaciarSeleccion
      };
    }
  }).mount('#app-subastas');
}

// =========================================================================
// 2. VENTANA MODAL CON DETALLE DEL PRODUCTO (#modalProducto)
// =========================================================================
const modalProducto = document.querySelector('#modalProducto');

if (modalProducto) {
  modalProducto.addEventListener('show.bs.modal', (evento) => {
    const boton = evento.relatedTarget;
    if (!boton) return;
    document.querySelector('#modal-titulo').textContent = boton.dataset.nombre;
    document.querySelector('#modal-texto').textContent = boton.dataset.descripcion;
  });
}

// =========================================================================
// 3. FORMULARIO DE CONTACTO CON VALIDACIÓN VISUAL, CARGA Y SONIDO
// =========================================================================
const formContacto = document.querySelector('#form-contacto');

// Sonido de confirmación con Web Audio API (Lab 7)
function reproducirSonido(exito = true) {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    const audioCtx = new AudioContext();
    const oscilador = audioCtx.createOscillator();
    const ganancia = audioCtx.createGain();

    oscilador.type = 'sine';
    oscilador.frequency.setValueAtTime(exito ? 523.25 : 200, audioCtx.currentTime);
    if (exito) {
      oscilador.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.1);
    }

    ganancia.gain.setValueAtTime(0.08, audioCtx.currentTime);
    ganancia.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.25);

    oscilador.connect(ganancia);
    ganancia.connect(audioCtx.destination);

    oscilador.start();
    oscilador.stop(audioCtx.currentTime + 0.25);
  } catch (e) {
    // Continuar si el audio no está disponible
  }
}

if (formContacto) {
  // Función para marcar cada campo válido o inválido con clases de Bootstrap
  function marcarCampo(selector, valido) {
    const campo = document.querySelector(selector);
    if (!campo) return;

    if (valido) {
      campo.classList.remove('is-invalid');
      campo.classList.add('is-valid');
    } else {
      campo.classList.remove('is-valid');
      campo.classList.add('is-invalid');
    }
  }

  formContacto.addEventListener('submit', async (evento) => {
    evento.preventDefault();

    const btnEnviar = document.querySelector('#btn-enviar');
    const mensajeEstado = document.querySelector('#mensaje-estado');

    const nombre = document.querySelector('#nombre').value;
    const correo = document.querySelector('#correo').value;
    const asunto = document.querySelector('#asunto').value;
    const mensajeTexto = document.querySelector('#mensaje').value;
    const preferenciaEl = document.querySelector('input[name="preferencia"]:checked');
    const preferencia = preferenciaEl ? preferenciaEl.value : 'correo';

    // Estado de carga en el botón
    const textoOriginal = btnEnviar.textContent;
    btnEnviar.disabled = true;
    btnEnviar.textContent = 'Enviando...';
    mensajeEstado.textContent = '';
    mensajeEstado.className = 'mt-3 fw-bold';

    // Validación individual de cada campo obligatorio
    const nombreOk = nombre.trim() !== '';
    const correoOk = correo.includes('@') && correo.includes('.');
    const mensajeOk = mensajeTexto.trim() !== '';

    marcarCampo('#nombre', nombreOk);
    marcarCampo('#correo', correoOk);
    marcarCampo('#mensaje', mensajeOk);

    if (!nombreOk || !correoOk || !mensajeOk) {
      mensajeEstado.textContent = 'Por favor completa correctamente los campos marcados en rojo.';
      mensajeEstado.classList.add('text-danger');
      reproducirSonido(false);
      btnEnviar.disabled = false;
      btnEnviar.textContent = textoOriginal;
      return;
    }

    try {
      const respuesta = await fetch('/api/contacto', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          nombre,
          correo,
          asunto,
          preferencia,
          mensaje: mensajeTexto
        })
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || 'No se pudo enviar la consulta.');
      }

      mensajeEstado.textContent = datos.mensaje;
      mensajeEstado.classList.add('text-success');
      reproducirSonido(true);

      formContacto.reset();
      ['#nombre', '#correo', '#mensaje'].forEach((sel) => {
        const el = document.querySelector(sel);
        if (el) el.classList.remove('is-valid', 'is-invalid');
      });
    } catch (error) {
      mensajeEstado.textContent = error.message || 'Error de conexión con el servidor.';
      mensajeEstado.classList.add('text-danger');
      reproducirSonido(false);
    } finally {
      btnEnviar.disabled = false;
      btnEnviar.textContent = textoOriginal;
    }
  });
}

// =========================================================================
// 4. GRÁFICO DE PRECIOS CON CHART.JS (#grafico-precios)
// =========================================================================
const lienzoPrecios = document.querySelector('#grafico-precios');

if (lienzoPrecios) {
  const dibujarGrafico = async () => {
    try {
      const respuesta = await fetch('/api/menu?todos=true');
      if (!respuesta.ok) {
        throw new Error(`Respuesta ${respuesta.status}`);
      }

      const menu = await respuesta.json();

      new Chart(lienzoPrecios, {
        type: 'bar',
        data: {
          labels: menu.map((p) => p.nombre),
          datasets: [
            {
              label: 'Precio ($)',
              data: menu.map((p) => p.precio),
              backgroundColor: '#c98b2e'
            }
          ]
        },
        options: {
          scales: {
            y: {
              beginAtZero: true
            }
          }
        }
      });
    } catch (error) {
      console.error('No se pudo cargar el gráfico:', error);
    }
  };

  dibujarGrafico();
}
