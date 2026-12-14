// ----- Pestañas -----
const listaTabs = document.querySelector(".nav__lista");
const pestanas = listaTabs.querySelectorAll('[role="tab"]');
// const pestanas = [...document.querySelectorAll('[role="tab"]')];

function activarPestana(pestanaSeleccionada) {
  pestanas.forEach((tab) => {
    const esActiva = tab === pestanaSeleccionada;

    // 1. Actualiza el estado (esto dispara el cambio de color naranja en CSS)
    tab.setAttribute("aria-selected", esActiva);

    // 2. Muestra u oculta el <section> vinculado
    const panel = document.getElementById(tab.getAttribute("aria-controls"));
    if (panel) panel.hidden = !esActiva;
  });
}

// Un solo listener para toda la barra de navegación
listaTabs.addEventListener("click", (e) => {
  const boton = e.target.closest('[role="tab"]');
  if (boton) activarPestana(boton);
});

// NUEVO CÓDIGO PARA LA VISTA DE CREAR

document.addEventListener("DOMContentLoaded", () => {
  const formCrear = document.getElementById("form-crear-sala");
  const selectTematica = document.getElementById("tematica");
  const grupoJuego = document.getElementById("grupo-juego");
  const inputBuscarJuego = document.getElementById("buscar-juego");
  const selectJuego = document.getElementById("juego");
  const grupoOtroJuego = document.getElementById("grupo-otro-juego");
  const inputOtroJuego = document.getElementById("otro-juego");
  const inputTituloSala = document.getElementById("titulo-sala");
  const listaRequisitos = document.getElementById("lista-requisitos");

  const resultadoSala = document.getElementById("resultado-sala");
  const codigoGeneradoEl = document.getElementById("codigo-generado");
  const btnCopiarCodigo = document.getElementById("btn-copiar-codigo");
  const resumenSalaEl = document.getElementById("resumen-sala-creada");

  // Guardamos las opciones originales del select de juegos para poder filtrarlas
  const opcionesJuegosOriginales = Array.from(selectJuego.options).map(
    (opt) => ({
      value: opt.value,
      text: opt.text,
    }),
  );

  // Configuración dinámica por cada una de las 6 temáticas
  const configTematicas = {
    videojuegos: {
      placeholderTitulo: "Ej. Jugando clasificatoria con seguidores",
      requisitos: [
        { id: "req_id_juego", label: "ID del juego", checked: true },
        {
          id: "req_nick_juego",
          label: "Nombre / Nick dentro del juego",
          checked: true,
        },
        { id: "req_rango", label: "Rango / Nivel actual", checked: true },
        { id: "req_rol", label: "Rol o posición preferida", checked: false },
        { id: "req_pais", label: "País / Servidor", checked: false },
      ],
    },
    deportes: {
      placeholderTitulo: "Ej. Reacción Alianza Lima vs Universitario",
      requisitos: [
        { id: "req_equipo", label: "Equipo / Hincha", checked: true },
        {
          id: "req_pronostico",
          label: "Pronóstico o tema a comentar",
          checked: true,
        },
      ],
    },
    revisiones: {
      placeholderTitulo: "Ej. Revisando cuentas de TikTok y setups",
      requisitos: [
        {
          id: "req_enlace",
          label: "Enlace o usuario a revisar",
          checked: true,
        },
        {
          id: "req_nota",
          label: "Contexto o qué deseas que evalúe",
          checked: true,
        },
      ],
    },
    musica: {
      placeholderTitulo: "Ej. Peticiones musicales y karaoke en vivo",
      requisitos: [
        {
          id: "req_cancion",
          label: "Canción / Artista (o talento)",
          checked: true,
        },
        {
          id: "req_dedicatoria",
          label: "Dedicatoria o nota breve",
          checked: false,
        },
      ],
    },
    clases: {
      placeholderTitulo: "Ej. Práctica de inglés conversacional",
      requisitos: [
        {
          id: "req_nivel",
          label: "Nivel actual (Básico / Intermedio / Avanzado)",
          checked: true,
        },
        { id: "req_pregunta", label: "Pregunta o tema puntual", checked: true },
      ],
    },
    debates: {
      placeholderTitulo: "Ej. Debate abierto y trivia con el chat",
      requisitos: [
        {
          id: "req_postura",
          label: "Postura (A favor / En contra)",
          checked: true,
        },
        {
          id: "req_opinion",
          label: "Opinión breve para entrar",
          checked: true,
        },
      ],
    },
  };

  // Renderiza los checkboxes según la temática seleccionada
  function actualizarVistaPorTematica() {
    const tematica = selectTematica.value;
    const config = configTematicas[tematica];

    // 1. Mostrar u ocultar bloque de videojuegos
    if (tematica === "videojuegos") {
      grupoJuego.classList.remove("hidden");
      selectJuego.required = true;
      verificarOtroJuego();
    } else {
      grupoJuego.classList.add("hidden");
      grupoOtroJuego.classList.add("hidden");
      selectJuego.required = false;
      inputOtroJuego.required = false;
    }

    // 2. Actualizar placeholder del título
    inputTituloSala.placeholder = config.placeholderTitulo;

    // 3. Renderizar checklist de requisitos
    listaRequisitos.innerHTML = "";
    config.requisitos.forEach((req) => {
      const label = document.createElement("label");
      label.className = "requisito-item";
      label.innerHTML = `
        <input type="checkbox" name="requisitos" value="${req.id}" ${
          req.checked ? "checked" : ""
        } />
        <span>${req.label}</span>
      `;
      listaRequisitos.appendChild(label);
    });
  }

  // Muestra el input de texto si el usuario marca "Otro juego"
  function verificarOtroJuego() {
    if (
      selectTematica.value === "videojuegos" &&
      selectJuego.value === "otro"
    ) {
      grupoOtroJuego.classList.remove("hidden");
      inputOtroJuego.required = true;
    } else {
      grupoOtroJuego.classList.add("hidden");
      inputOtroJuego.required = false;
      inputOtroJuego.value = "";
    }
  }

  // Filtro buscador para el select de juegos
  inputBuscarJuego.addEventListener("input", () => {
    const termino = inputBuscarJuego.value.toLowerCase().trim();
    const valorActual = selectJuego.value;

    selectJuego.innerHTML = "";

    const filtrados = opcionesJuegosOriginales.filter(
      (opt) => opt.text.toLowerCase().includes(termino) || opt.value === "otro",
    );

    filtrados.forEach((opt) => {
      const optionEl = document.createElement("option");
      optionEl.value = opt.value;
      optionEl.textContent = opt.text;
      selectJuego.appendChild(optionEl);
    });

    // Mantener selección previa si sigue en la lista; si no, seleccionar la primera coincidencia
    if (filtrados.some((opt) => opt.value === valorActual)) {
      selectJuego.value = valorActual;
    } else if (filtrados.length > 0) {
      selectJuego.value = filtrados[0].value;
    }

    verificarOtroJuego();
  });

  // Generar código numérico de 6 dígitos
  function generarCodigoSala() {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Eventos de cambio
  selectTematica.addEventListener("change", actualizarVistaPorTematica);
  selectJuego.addEventListener("change", verificarOtroJuego);

  // Envío del formulario
  formCrear.addEventListener("submit", (e) => {
    e.preventDefault();

    const requisitosSeleccionados = Array.from(
      formCrear.querySelectorAll('input[name="requisitos"]:checked'),
    ).map((cb) => cb.value);

    const nombreJuego =
      selectTematica.value === "videojuegos"
        ? selectJuego.value === "otro"
          ? inputOtroJuego.value.trim()
          : selectJuego.options[selectJuego.selectedIndex].text
        : null;

    const nuevaSala = {
      codigo: generarCodigoSala(),
      tematica: selectTematica.value,
      juego: nombreJuego,
      titulo: inputTituloSala.value.trim(),
      anfitrion: document.getElementById("anfitrion").value.trim(),
      limiteInvitados: Number(
        document.getElementById("limite-invitados").value,
      ),
      requisitosObligatorios: ["nombre", "plataforma", "usuario_plataforma"],
      requisitosExtra: requisitosSeleccionados,
      regla: document.getElementById("regla-sala").value.trim(),
      creadaEn: Date.now(),
      expiraEn: Date.now() + 24 * 60 * 60 * 1000, // 24 horas en milisegundos
      invitados: [],
    };

    // Guardado temporal local para pruebas (luego lo conectas a tu backend)
    localStorage.setItem(
      `milobby_sala_${nuevaSala.codigo}`,
      JSON.stringify(nuevaSala),
    );

    // Mostrar resultado en pantalla
    codigoGeneradoEl.textContent = nuevaSala.codigo;
    resumenSalaEl.textContent = `Sala "${nuevaSala.titulo}" lista para hasta ${nuevaSala.limiteInvitados} invitados.`;
    resultadoSala.classList.remove("hidden");
    resultadoSala.scrollIntoView({ behavior: "smooth" });
  });

  // Botón para copiar código al portapapeles
  btnCopiarCodigo.addEventListener("click", async () => {
    const codigo = codigoGeneradoEl.textContent;
    try {
      await navigator.clipboard.writeText(codigo);
      btnCopiarCodigo.textContent = "¡Copiado!";
      setTimeout(() => (btnCopiarCodigo.textContent = "Copiar"), 2000);
    } catch {
      btnCopiarCodigo.textContent = "Error al copiar";
    }
  });

  // Inicializar estado al cargar la página
  actualizarVistaPorTematica();
});
