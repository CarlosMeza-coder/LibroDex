import { mostrarToast } from "./alertas.js";

const API_AUTH = "api/auth.php";

export function inicializarInterfazBase() {
  const btnMenu = document.getElementById("btnMenu");
  const nav = document.getElementById("nav");
  if (btnMenu && nav) {
    btnMenu.addEventListener("click", () => {
      const abierto = nav.classList.toggle("abierto");
      btnMenu.setAttribute("aria-expanded", String(abierto));
    });
  }

  const btnTema = document.getElementById("btnTema");
  if (localStorage.getItem("tema") === "oscuro") {
    document.body.classList.add("oscuro");
  }
  if (btnTema) {
    btnTema.addEventListener("click", () => {
      const oscuro = document.body.classList.toggle("oscuro");
      localStorage.setItem("tema", oscuro ? "oscuro" : "claro");
    });
  }
}

export async function obtenerSesion() {
  try {
    const res = await fetch(API_AUTH);
    const data = await res.json();
    return data.autenticado ? data.usuario : null;
  } catch {
    return null;
  }
}

export async function cerrarSesion() {
  await fetch(API_AUTH, { method: "DELETE" });
  mostrarToast("Sesión cerrada correctamente", "info");
  setTimeout(() => {
    window.location.href = "index.html";
  }, 800);
}

export async function configurarNavegacion(paginaActual = "") {
  inicializarInterfazBase();
  const usuario = await obtenerSesion();

  const listaNav = document.querySelector(".navbar__lista");
  const listaSidebar = document.querySelector(".sidebar__lista");

  if (listaNav) {
    let enlaces = `
      <li><a href="index.html" class="navbar__enlace ${paginaActual === "inicio" ? "navbar__enlace--activo" : ""}">Catálogo</a></li>
      <li><a href="favoritos.html" class="navbar__enlace ${paginaActual === "favoritos" ? "navbar__enlace--activo" : ""}">Favoritos</a></li>
    `;

    if (usuario?.rol === "escritor") {
      enlaces += `<li><a href="escritor.html" class="navbar__enlace ${paginaActual === "escritor" ? "navbar__enlace--activo" : ""}">Mi Estudio</a></li>`;
    }
    if (usuario?.rol === "admin") {
      enlaces += `<li><a href="admin.html" class="navbar__enlace ${paginaActual === "admin" ? "navbar__enlace--activo" : ""}">Panel Admin</a></li>`;
    }

    if (!usuario) {
      enlaces += `<li><a href="login.html" class="navbar__enlace ${paginaActual === "login" ? "navbar__enlace--activo" : ""}">Iniciar Sesión</a></li>`;
    } else {
      enlaces += `<li><button type="button" id="btnCerrarSesion" class="btn-secundario btn-pequeno">Salir (${usuario.nombre_usuario})</button></li>`;
    }

    listaNav.innerHTML = enlaces;
  }

  if (listaSidebar) {
    let accesos = `
      <li><a href="index.html#seccion-libros" class="sidebar__enlace">Explorar Obras</a></li>
      <li><a href="index.html#seccion-autores" class="sidebar__enlace">Autores Canónicos</a></li>
      <li><a href="favoritos.html" class="sidebar__enlace">Mis Favoritos</a></li>
    `;

    if (usuario?.rol === "escritor") {
      accesos += `<li><a href="escritor.html" class="sidebar__enlace">Publicar Obra</a></li>`;
    } else if (usuario?.rol === "admin") {
      accesos += `<li><a href="admin.html" class="sidebar__enlace">Administrar Archivo</a></li>`;
    } else if (!usuario) {
      accesos += `<li><a href="login.html" class="sidebar__enlace">Crear Cuenta</a></li>`;
    }

    listaSidebar.innerHTML = accesos;
  }

  const btnSalir = document.getElementById("btnCerrarSesion");
  if (btnSalir) {
    btnSalir.addEventListener("click", cerrarSesion);
  }

  return usuario;
}
