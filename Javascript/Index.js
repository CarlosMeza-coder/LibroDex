import { configurarNavegacion } from "./sesion.js";
import { mostrarAvisoFavorito, mostrarToast } from "./alertas.js";

const API_LIBROS = "api/libros.php";
const API_AUTORES = "api/autores.php";
const API_GENEROS = "api/generos.php";
const API_FAVORITOS = "api/favoritos.php";

let usuarioActual = null;
let idsFavoritos = new Set();

async function cargarIdsFavoritos() {
  if (!usuarioActual) {
    idsFavoritos.clear();
    return;
  }
  try {
    const res = await fetch(API_FAVORITOS);
    if (!res.ok) return;
    const lista = await res.json();
    idsFavoritos = new Set(
      lista.map((item) => Number(item.id_libro ?? item.libro_id ?? item.id)),
    );
  } catch {
    idsFavoritos.clear();
  }
}

async function alternarFavoritoEnServidor(libro, boton) {
  if (!usuarioActual) {
    mostrarToast("Inicia sesión para guardar libros en tus favoritos", "info");
    setTimeout(() => {
      window.location.href = "login.html";
    }, 1100);
    return;
  }

  const libroId = Number(libro.id_libro ?? libro.id);
  const yaEsFavorito = idsFavoritos.has(libroId);
  boton.disabled = true;

  try {
    const res = await fetch(
      yaEsFavorito ? `${API_FAVORITOS}?libro_id=${libroId}` : API_FAVORITOS,
      {
        method: yaEsFavorito ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: yaEsFavorito ? null : JSON.stringify({ libro_id: libroId }),
      },
    );

    if (!res.ok) throw new Error("No se pudo actualizar favoritos");

    if (yaEsFavorito) {
      idsFavoritos.delete(libroId);
      boton.textContent = "Guardar en favoritos";
      boton.setAttribute("aria-pressed", "false");
    } else {
      idsFavoritos.add(libroId);
      boton.textContent = "En favoritos ★";
      boton.setAttribute("aria-pressed", "true");
    }

    mostrarAvisoFavorito(libro.titulo, !yaEsFavorito);
  } catch {
    mostrarToast("Error de conexión al actualizar favoritos", "error");
  } finally {
    boton.disabled = false;
  }
}

function crearTarjetaLibro(libro) {
  const li = document.createElement("li");
  li.className = "libro-tarjeta";

  const libroId = Number(libro.id_libro ?? libro.id);
  const autorNombre = libro.autor ?? libro.autor_nombre ?? "Autor desconocido";
  const generoNombre = libro.genero ?? libro.genero_nombre ?? "General";
  const esFav = idsFavoritos.has(libroId);

  const portadaHTML = libro.portada_url
    ? `<img src="${libro.portada_url}" alt="Portada de ${libro.titulo}" loading="lazy" />`
    : `<span>${libro.titulo}</span>`;

  li.innerHTML = `
    <div class="libro-tarjeta__portada">${portadaHTML}</div>
    <span class="etiqueta">${generoNombre}</span>
    <h3>${libro.titulo}</h3>
    <p class="autor-tarjeta__datos">${autorNombre} · ${libro.anio_publicacion}</p>
    <p>${(libro.sinopsis || "").slice(0, 110)}${(libro.sinopsis || "").length > 110 ? "..." : ""}</p>
    <div class="libro-tarjeta__acciones">
      <a href="detalle.html?id=${libroId}" class="btn-primario btn-pequeno" style="display:inline-flex;align-items:center;border-radius:8px;font-weight:700;">
        Ver ficha
      </a>
      <button type="button" class="btn-secundario btn-pequeno btn-fav-libro" aria-pressed="${esFav}">
        ${esFav ? "En favoritos ★" : "Guardar en favoritos"}
      </button>
    </div>
  `;

  const imgPortada = li.querySelector(".libro-tarjeta__portada img");
  if (imgPortada) {
    imgPortada.addEventListener("error", () => {
      li.querySelector(".libro-tarjeta__portada").innerHTML =
        `<span>${libro.titulo}</span>`;
    });
  }

  const btnFav = li.querySelector(".btn-fav-libro");
  btnFav.addEventListener("click", () =>
    alternarFavoritoEnServidor(libro, btnFav),
  );

  return li;
}

async function cargarLibros({
  busqueda = "",
  generoId = "",
  autorId = "",
} = {}) {
  const contenedor = document.getElementById("listaLibros");
  const estado = document.getElementById("estadoLibros");
  const btnBuscar = document.getElementById("btnBuscarHero");

  estado.textContent = "Cargando obras del catálogo...";
  if (btnBuscar) btnBuscar.disabled = true;

  try {
    const params = new URLSearchParams();
    if (busqueda) params.set("buscar", busqueda);
    if (generoId) params.set("id_genero", generoId);
    if (autorId) params.set("id_autor", autorId);

    const url = params.toString() ? `${API_LIBROS}?${params}` : API_LIBROS;
    const res = await fetch(url);
    if (!res.ok) throw new Error();

    const libros = await res.json();
    contenedor.innerHTML = "";

    if (libros.length === 0) {
      estado.textContent = "No se encontraron obras con esos criterios.";
      contenedor.innerHTML = `
        <li class="estado-vacio" style="grid-column: 1 / -1;">
          <p><strong>Sin resultados</strong></p>
          <p>Intenta con otro título, autor o limpia los filtros activos.</p>
        </li>
      `;
      return;
    }

    estado.textContent = `Mostrando ${libros.length} obra(s) del archivo.`;
    libros.forEach((libro) => contenedor.appendChild(crearTarjetaLibro(libro)));
  } catch {
    estado.textContent = "No se pudo conectar con el catálogo de libros.";
  } finally {
    if (btnBuscar) btnBuscar.disabled = false;
  }
}

async function cargarGeneros() {
  const select = document.getElementById("filtroGenero");
  try {
    const res = await fetch(API_GENEROS);
    if (!res.ok) return;
    const generos = await res.json();
    generos.forEach((g) => {
      const opt = document.createElement("option");
      opt.value = g.id_genero ?? g.id;
      opt.textContent = g.nombre;
      select.appendChild(opt);
    });
  } catch {
    // Mantiene la opción por defecto
  }
}

async function cargarAutores() {
  const contenedor = document.getElementById("listaAutores");
  contenedor.innerHTML = `<p>Cargando autores...</p>`;

  try {
    const res = await fetch(API_AUTORES);
    if (!res.ok) throw new Error();
    const autores = await res.json();

    contenedor.innerHTML = "";
    autores.forEach((autor) => {
      const autorId = autor.id_autor ?? autor.id;
      const datosAutor =
        autor.datos ??
        `${autor.nacionalidad || ""}${autor.anio_nacimiento ? ` · ${autor.anio_nacimiento}` : ""}`;

      const li = document.createElement("li");
      li.className = "autor-tarjeta";
      li.innerHTML = `
        <article>
          <div class="autor-tarjeta__foto" aria-hidden="true">${autor.iniciales}</div>
          <h3>${autor.nombre}</h3>
          <p class="autor-tarjeta__datos">${datosAutor}</p>
          <p class="autor-tarjeta__insignia">${autor.insignia || "Autor registrado"}</p>
          <button type="button" class="btn-secundario btn-pequeno btn-filtrar-autor">
            Ver sus libros
          </button>
          <div class="autor-tarjeta__estanteria" aria-hidden="true">
            <span class="autor-tarjeta__lomo"></span>
            <span class="autor-tarjeta__lomo"></span>
            <span class="autor-tarjeta__lomo"></span>
          </div>
        </article>
      `;

      li.querySelector(".btn-filtrar-autor").addEventListener("click", () => {
        document.getElementById("buscador").value = "";
        document.getElementById("filtroGenero").value = "";
        cargarLibros({ autorId });
        document
          .getElementById("seccion-libros")
          .scrollIntoView({ behavior: "smooth" });
      });

      contenedor.appendChild(li);
    });
  } catch {
    contenedor.innerHTML = `<p>No se pudieron cargar los autores registrados.</p>`;
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  usuarioActual = await configurarNavegacion("inicio");
  await cargarIdsFavoritos();
  await Promise.all([cargarGeneros(), cargarLibros(), cargarAutores()]);

  const formBuscador = document.getElementById("formBuscadorHero");
  const inputBuscador = document.getElementById("buscador");
  const selectGenero = document.getElementById("filtroGenero");

  formBuscador.addEventListener("submit", (e) => {
    e.preventDefault();
    cargarLibros({
      busqueda: inputBuscador.value.trim(),
      generoId: selectGenero.value,
    });
    document
      .getElementById("seccion-libros")
      .scrollIntoView({ behavior: "smooth" });
  });

  selectGenero.addEventListener("change", () => {
    cargarLibros({
      busqueda: inputBuscador.value.trim(),
      generoId: selectGenero.value,
    });
  });

  document.getElementById("btnLimpiarFiltros").addEventListener("click", () => {
    inputBuscador.value = "";
    selectGenero.value = "";
    cargarLibros();
  });

  document.querySelectorAll(".tendencias__enlace").forEach((btn) => {
    btn.addEventListener("click", () => {
      const termino = btn.dataset.termino;
      inputBuscador.value = termino;
      selectGenero.value = "";
      cargarLibros({ busqueda: termino });
      document
        .getElementById("seccion-libros")
        .scrollIntoView({ behavior: "smooth" });
    });
  });
});
