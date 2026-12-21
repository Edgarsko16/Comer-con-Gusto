/* =====================================================
   MENÚ MÓVIL ACCESIBLE
   ===================================================== */

const cabecera = document.querySelector(".cabecera-principal");
const botonMenu = document.querySelector(".boton-menu");
const menuPrincipal = document.querySelector("#menu-principal");
const textoBotonMenu = document.querySelector(".texto-boton-menu");
const consultaMovil = window.matchMedia("(max-width: 1200px)");

function menuEstaAbierto() {
  return botonMenu?.getAttribute("aria-expanded") === "true";
}

function abrirMenu() {
  botonMenu.setAttribute("aria-expanded", "true");
  botonMenu.setAttribute("aria-label", "Cerrar menú");
  menuPrincipal.classList.add("abierta");
  /* Con el menú a pantalla completa, el fondo no se desplaza */
  document.documentElement.classList.add("menu-abierto");

  /* Llevamos el foco al primer enlace del menú */
  const primerEnlace = menuPrincipal.querySelector("a");
  if (primerEnlace) {
    primerEnlace.focus();
  }
}

function cerrarMenu({ devolverFoco = false } = {}) {
  botonMenu.setAttribute("aria-expanded", "false");
  botonMenu.setAttribute("aria-label", "Abrir menú");
  menuPrincipal.classList.remove("abierta");
  document.documentElement.classList.remove("menu-abierto");

  if (devolverFoco) {
    botonMenu.focus();
  }
}

if (cabecera && botonMenu && menuPrincipal) {
  botonMenu.setAttribute("aria-label", "Abrir menú");

  botonMenu.addEventListener("click", () => {
    if (menuEstaAbierto()) {
      cerrarMenu({ devolverFoco: true });
    } else {
      abrirMenu();
    }
  });

  /* Escape cierra el menú y devuelve el foco al botón */
  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape" && menuEstaAbierto()) {
      cerrarMenu({ devolverFoco: true });
    }
  });

  /* Al elegir una sección, se cierra el menú */
  menuPrincipal.addEventListener("click", (evento) => {
    if (evento.target.closest("a") && consultaMovil.matches) {
      cerrarMenu();
    }
  });

  /* Si el foco sale de la cabecera (tabulando), se cierra */
  cabecera.addEventListener("focusout", (evento) => {
    if (
      menuEstaAbierto() &&
      evento.relatedTarget &&
      !cabecera.contains(evento.relatedTarget)
    ) {
      cerrarMenu();
    }
  });

  /* Clic fuera de la cabecera */
  document.addEventListener("click", (evento) => {
    if (menuEstaAbierto() && !cabecera.contains(evento.target)) {
      cerrarMenu();
    }
  });

  /* Al pasar a escritorio, se restablece el estado */
  consultaMovil.addEventListener("change", (evento) => {
    if (!evento.matches && menuEstaAbierto()) {
      cerrarMenu();
    }
  });
}

/* =====================================================
   NAVEGACIÓN: SECCIÓN ACTIVA
   ===================================================== */

const enlacesSeccion = document.querySelectorAll(
  '.enlaces-navegacion a[href^="#"]',
);

if ("IntersectionObserver" in window && enlacesSeccion.length) {
  const mapaEnlaces = new Map();

  enlacesSeccion.forEach((enlace) => {
    const seccion = document.querySelector(enlace.getAttribute("href"));
    if (seccion) {
      mapaEnlaces.set(seccion, enlace);
    }
  });

  const marcarActivo = (enlaceActivo) => {
    enlacesSeccion.forEach((enlace) => {
      if (enlace === enlaceActivo) {
        enlace.setAttribute("aria-current", "true");
      } else {
        enlace.removeAttribute("aria-current");
      }
    });
  };

  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
          marcarActivo(mapaEnlaces.get(entrada.target));
        }
      });
    },
    /* Una franja estrecha en el tercio superior de la pantalla */
    { rootMargin: "-30% 0px -65% 0px" },
  );

  mapaEnlaces.forEach((_, seccion) => observador.observe(seccion));

  /* En la portada no se marca ninguna sección */
  const portada = document.querySelector("#inicio");
  if (portada) {
    new IntersectionObserver(
      (entradas) => {
        if (entradas[0].isIntersecting) {
          marcarActivo(null);
        }
      },
      { rootMargin: "-30% 0px -65% 0px" },
    ).observe(portada);
  }
}
