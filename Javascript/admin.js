import { configurarNavegacion } from "./sesion.js";
import {
  Swal,
  coloresTema,
  confirmarEliminacion,
  mostrarError,
  mostrarToast,
} from "./alertas.js";

const API_LIBROS = "api/libros.php";
const API_AUTORES = "api/autores.php";
const API_GENEROS = "api/generos.php";

let cacheAutores = [];
let cacheGeneros = [];

async function refrescarCatalogosBase() {
  const [resA, resG] = await Promise.all([
    fetch(API_AUTORES),
    fetch(API_GENEROS),
  ]);
  if (resA.ok) cacheAutores = await resA.json();
  if (resG.ok) cacheGeneros = await resG.json();
}

function activarTab(botonActivo) {
  ["tabAdminLibros", "tabAdminAutores", "tabAdminGeneros"].forEach((id) => {
    const btn = document.getElementById(id);
    const activo = id === botonActivo;
    btn.className = activo
      ? "btn-primario btn-pequeno"
      : "btn-secundario btn-pequeno";
    btn.setAttribute("aria-selected", String(activo));
  });
}

async function modalLibroAdmin(libro = null) {
  await refrescarCatalogosBase();
  const esEdicion = Boolean(libro);
  const idLibro = libro?.id_libro ?? libro?.id;

  const opcionesAutores = cacheAutores
    .map((a) => {
      const idAutor = a.id ?? a.id_autor;
      const seleccionado =
        Number(idAutor) === Number(libro?.id_autor ?? libro?.autor_id) ||
        a.nombre === libro?.autor;
      return `<option value="${idAutor}" ${seleccionado ? "selected" : ""}>${a.nombre}</option>`;
    })
    .join("");

  const opcionesGeneros = cacheGeneros
    .map((g) => {
      const idGenero = g.id ?? g.id_genero;
      const seleccionado =
        Number(idGenero) === Number(libro?.id_genero ?? libro?.genero_id) ||
        g.nombre === libro?.genero;
      return `<option value="${idGenero}" ${seleccionado ? "selected" : ""}>${g.nombre}</option>`;
    })
    .join("");

  const { value: datos } = await Swal.fire({
    ...coloresTema(),
    title: esEdicion ? "Editar libro" : "Registrar nuevo libro",
    html: `
      <div style="text-align:left;display:flex;flex-direction:column;gap:8px;">
        <label for="admLibroTitulo"><strong>Título *</strong></label>
        <input id="admLibroTitulo" class="swal2-input" style="margin:0;width:100%;" value="${libro?.titulo || ""}" />

        <label for="admLibroAutor"><strong>Autor *</strong></label>
        <select id="admLibroAutor" class="swal2-select" style="margin:0;width:100%;">${opcionesAutores}</select>

        <label for="admLibroGenero"><strong>Género *</strong></label>
        <select id="admLibroGenero" class="swal2-select" style="margin:0;width:100%;">${opcionesGeneros}</select>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <div>
            <label for="admLibroAnio"><strong>Año *</strong></label>
            <input id="admLibroAnio" type="number" class="swal2-input" style="margin:0;width:100%;" value="${libro?.anio_publicacion || 2000}" />
          </div>
          <div>
            <label for="admLibroPaginas"><strong>Páginas *</strong></label>
            <input id="admLibroPaginas" type="number" min="1" class="swal2-input" style="margin:0;width:100%;" value="${libro?.paginas || 150}" />
          </div>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <div>
            <label for="admLibroEditorial"><strong>Editorial</strong></label>
            <input id="admLibroEditorial" class="swal2-input" style="margin:0;width:100%;" value="${libro?.editorial || ""}" />
          </div>
          <div>
            <label for="admLibroIsbn"><strong>ISBN</strong></label>
            <input id="admLibroIsbn" class="swal2-input" style="margin:0;width:100%;" value="${libro?.isbn || ""}" />
          </div>
        </div>

        <label for="admLibroPortada"><strong>URL de portada</strong></label>
        <input id="admLibroPortada" type="url" class="swal2-input" style="margin:0;width:100%;" value="${libro?.portada_url || ""}" />

        <label for="admLibroSinopsis"><strong>Sinopsis *</strong></label>
        <textarea id="admLibroSinopsis" class="swal2-textarea" style="margin:0;width:100%;height:80px;">${libro?.sinopsis || ""}</textarea>
      </div>
    `,
    showCancelButton: true,
    confirmButtonText: "Guardar",
    cancelButtonText: "Cancelar",
    preConfirm: () => {
      const titulo = document.getElementById("admLibroTitulo").value.trim();
      const paginas = Number(document.getElementById("admLibroPaginas").value);
      const sinopsis = document.getElementById("admLibroSinopsis").value.trim();
      if (titulo.length < 2) {
        Swal.showValidationMessage("El título es obligatorio.");
        return false;
      }
      if (!paginas || paginas < 1) {
        Swal.showValidationMessage("El número de páginas debe ser mayor a 0.");
        return false;
      }
      if (!sinopsis) {
        Swal.showValidationMessage("La sinopsis es obligatoria.");
        return false;
      }
      return {
        titulo,
        id_autor: Number(document.getElementById("admLibroAutor").value),
        id_genero: Number(document.getElementById("admLibroGenero").value),
        anio_publicacion: Number(document.getElementById("admLibroAnio").value),
        paginas,
        editorial: document.getElementById("admLibroEditorial").value.trim(),
        isbn: document.getElementById("admLibroIsbn").value.trim(),
        portada_url: document.getElementById("admLibroPortada").value.trim(),
        sinopsis,
      };
    },
  });

  if (!datos) return;

  const res = await fetch(
    esEdicion ? `${API_LIBROS}?id=${idLibro}` : API_LIBROS,
    {
      method: esEdicion ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    },
  );
  const respData = await res.json();

  if (!res.ok) {
    await mostrarError(
      "No se pudo guardar",
      respData.error || "Verifica los campos.",
    );
    return;
  }

  mostrarToast(esEdicion ? "Libro actualizado" : "Libro registrado", "success");
  vistaLibros();
}

async function vistaLibros() {
  activarTab("tabAdminLibros");
  const panel = document.getElementById("panelAdminContenido");
  const res = await fetch(API_LIBROS);
  const libros = res.ok ? await res.json() : [];

  panel.innerHTML = `
    <div style="margin-bottom: 1rem;">
      <button type="button" id="btnNuevoLibroAdmin" class="btn-primario">+ Nuevo Libro</button>
    </div>
    <div class="tabla-responsiva">
      <table class="tabla-datos">
        <thead>
          <tr>
            <th>Título</th>
            <th>Autor</th>
            <th>Género</th>
            <th>Año</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody id="tbodyLibros"></tbody>
      </table>
    </div>
  `;

  document
    .getElementById("btnNuevoLibroAdmin")
    .addEventListener("click", () => modalLibroAdmin());

  const tbody = document.getElementById("tbodyLibros");
  libros.forEach((libro) => {
    const idLibro = libro.id_libro ?? libro.id;
    const autorNombre = libro.autor ?? libro.autor_nombre ?? "-";
    const generoNombre = libro.genero ?? libro.genero_nombre ?? "-";

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${libro.titulo}</strong></td>
      <td>${autorNombre}</td>
      <td>${generoNombre}</td>
      <td>${libro.anio_publicacion}</td>
      <td style="display:flex;gap:8px;">
        <button type="button" class="btn-secundario btn-pequeno btn-ed">Editar</button>
        <button type="button" class="btn-peligro btn-pequeno btn-del">Eliminar</button>
      </td>
    `;

    tr.querySelector(".btn-ed").addEventListener("click", () =>
      modalLibroAdmin(libro),
    );
    tr.querySelector(".btn-del").addEventListener("click", async () => {
      if (!(await confirmarEliminacion(libro.titulo))) return;
      const delRes = await fetch(`${API_LIBROS}?id=${idLibro}`, {
        method: "DELETE",
      });
      if (delRes.ok) {
        mostrarToast("Libro eliminado", "info");
        vistaLibros();
      } else {
        const err = await delRes.json().catch(() => ({}));
        await mostrarError(
          "No se pudo eliminar",
          err.error || "Error al eliminar el libro.",
        );
      }
    });

    tbody.appendChild(tr);
  });
}

async function modalAutorAdmin(autor = null) {
  const esEdicion = Boolean(autor);
  const idAutor = autor?.id ?? autor?.id_autor;

  const { value: datos } = await Swal.fire({
    ...coloresTema(),
    title: esEdicion ? "Editar autor" : "Archivar nuevo autor",
    html: `
      <div style="text-align:left;display:flex;flex-direction:column;gap:8px;">
        <label for="admAutNombre"><strong>Nombre completo *</strong></label>
        <input id="admAutNombre" class="swal2-input" style="margin:0;width:100%;" value="${autor?.nombre || ""}" />

        <div style="display:grid;grid-template-columns:1fr 2fr;gap:8px;">
          <div>
            <label for="admAutIniciales"><strong>Iniciales</strong></label>
            <input id="admAutIniciales" maxlength="4" class="swal2-input" style="margin:0;width:100%;" value="${autor?.iniciales || ""}" placeholder="Auto" />
          </div>
          <div>
            <label for="admAutNacionalidad"><strong>Nacionalidad *</strong></label>
            <input id="admAutNacionalidad" class="swal2-input" style="margin:0;width:100%;" value="${autor?.nacionalidad || ""}" placeholder="Ej. México" />
          </div>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <div>
            <label for="admAutNac"><strong>Año nacimiento *</strong></label>
            <input id="admAutNac" type="number" class="swal2-input" style="margin:0;width:100%;" value="${autor?.anio_nacimiento || 1950}" />
          </div>
          <div>
            <label for="admAutFall"><strong>Año fallecimiento</strong></label>
            <input id="admAutFall" type="number" class="swal2-input" style="margin:0;width:100%;" value="${autor?.anio_fallecimiento ?? ""}" placeholder="Opcional" />
          </div>
        </div>

        <label for="admAutInsignia"><strong>Insignia de obra</strong></label>
        <input id="admAutInsignia" class="swal2-input" style="margin:0;width:100%;" value="${autor?.insignia || "Autor registrado"}" placeholder="Ej. Cuento y novela" />

        <label for="admAutBio"><strong>Biografía *</strong></label>
        <textarea id="admAutBio" class="swal2-textarea" style="margin:0;width:100%;height:80px;">${autor?.biografia || ""}</textarea>
      </div>
    `,
    showCancelButton: true,
    confirmButtonText: "Guardar",
    cancelButtonText: "Cancelar",
    preConfirm: () => {
      const nombre = document.getElementById("admAutNombre").value.trim();
      const nacionalidad = document
        .getElementById("admAutNacionalidad")
        .value.trim();
      const anio_nacimiento = Number(
        document.getElementById("admAutNac").value,
      );
      const biografia = document.getElementById("admAutBio").value.trim();

      if (
        nombre.length < 3 ||
        !nacionalidad ||
        anio_nacimiento < 1 ||
        !biografia
      ) {
        Swal.showValidationMessage(
          "Nombre, nacionalidad, año de nacimiento y biografía son obligatorios.",
        );
        return false;
      }

      return {
        nombre,
        iniciales: document.getElementById("admAutIniciales").value.trim(),
        nacionalidad,
        anio_nacimiento,
        anio_fallecimiento: document.getElementById("admAutFall").value.trim(),
        insignia:
          document.getElementById("admAutInsignia").value.trim() ||
          "Autor registrado",
        biografia,
      };
    },
  });

  if (!datos) return;

  const res = await fetch(
    esEdicion ? `${API_AUTORES}?id=${idAutor}` : API_AUTORES,
    {
      method: esEdicion ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    },
  );
  const respData = await res.json();

  if (!res.ok) {
    await mostrarError(
      "Error al guardar autor",
      respData.error || "Verifica los campos.",
    );
    return;
  }

  mostrarToast(esEdicion ? "Autor actualizado" : "Autor archivado", "success");
  vistaAutores();
}

async function vistaAutores() {
  activarTab("tabAdminAutores");
  const panel = document.getElementById("panelAdminContenido");
  await refrescarCatalogosBase();

  panel.innerHTML = `
    <div style="margin-bottom: 1rem;">
      <button type="button" id="btnNuevoAutorAdmin" class="btn-primario">+ Nuevo Autor</button>
    </div>
    <div class="tabla-responsiva">
      <table class="tabla-datos">
        <thead>
          <tr>
            <th>Iniciales</th>
            <th>Nombre</th>
            <th>País y Época</th>
            <th>Insignia</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody id="tbodyAutores"></tbody>
      </table>
    </div>
  `;

  document
    .getElementById("btnNuevoAutorAdmin")
    .addEventListener("click", () => modalAutorAdmin());

  const tbody = document.getElementById("tbodyAutores");
  cacheAutores.forEach((autor) => {
    const idAutor = autor.id ?? autor.id_autor;
    const epoca = autor.anio_fallecimiento
      ? `${autor.anio_nacimiento}–${autor.anio_fallecimiento}`
      : `${autor.anio_nacimiento}–Presente`;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><span class="etiqueta">${autor.iniciales || "-"}</span></td>
      <td><strong>${autor.nombre}</strong></td>
      <td>${autor.nacionalidad || "-"} · ${epoca}</td>
      <td>${autor.insignia || "-"}</td>
      <td style="display:flex;gap:8px;">
        <button type="button" class="btn-secundario btn-pequeno btn-ed">Editar</button>
        <button type="button" class="btn-peligro btn-pequeno btn-del">Eliminar</button>
      </td>
    `;

    tr.querySelector(".btn-ed").addEventListener("click", () =>
      modalAutorAdmin(autor),
    );
    tr.querySelector(".btn-del").addEventListener("click", async () => {
      if (!(await confirmarEliminacion(autor.nombre))) return;
      const delRes = await fetch(`${API_AUTORES}?id=${idAutor}`, {
        method: "DELETE",
      });
      if (delRes.ok) {
        mostrarToast("Autor eliminado", "info");
        vistaAutores();
      } else {
        const err = await delRes.json().catch(() => ({}));
        await mostrarError(
          "No se puede eliminar",
          err.error || "El autor tiene libros registrados.",
        );
      }
    });

    tbody.appendChild(tr);
  });
}

async function vistaGeneros() {
  activarTab("tabAdminGeneros");
  const panel = document.getElementById("panelAdminContenido");
  await refrescarCatalogosBase();

  panel.innerHTML = `
    <form id="formNuevoGenero" class="filtros-barra" style="flex-wrap:wrap;">
      <label for="inputNombreGenero"><strong>Nuevo género:</strong></label>
      <input type="text" id="inputNombreGenero" placeholder="Ej. Ciencia Ficción" required />
      <input type="text" id="inputDescGenero" placeholder="Descripción breve del género" required style="flex:1;min-width:220px;" />
      <button type="submit" class="btn-primario btn-pequeno">Agregar Género</button>
    </form>
    <div class="tabla-responsiva">
      <table class="tabla-datos">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre del Género</th>
            <th>Descripción</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody id="tbodyGeneros"></tbody>
      </table>
    </div>
  `;

  document
    .getElementById("formNuevoGenero")
    .addEventListener("submit", async (e) => {
      e.preventDefault();
      const inputNombre = document.getElementById("inputNombreGenero");
      const inputDesc = document.getElementById("inputDescGenero");
      const nombre = inputNombre.value.trim();
      const descripcion = inputDesc.value.trim();
      if (!nombre || !descripcion) return;

      const res = await fetch(API_GENEROS, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre, descripcion }),
      });
      const data = await res.json();

      if (!res.ok) {
        await mostrarError(
          "No se pudo agregar",
          data.error || "Verifica los datos del género.",
        );
        return;
      }

      mostrarToast(`Género "${nombre}" agregado`, "success");
      vistaGeneros();
    });

  const tbody = document.getElementById("tbodyGeneros");
  cacheGeneros.forEach((genero) => {
    const idGenero = genero.id ?? genero.id_genero;
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>#${idGenero}</td>
      <td><strong>${genero.nombre}</strong></td>
      <td>${genero.descripcion || "-"}</td>
      <td>
        <button type="button" class="btn-peligro btn-pequeno btn-del">Eliminar</button>
      </td>
    `;

    tr.querySelector(".btn-del").addEventListener("click", async () => {
      if (!(await confirmarEliminacion(genero.nombre))) return;
      const delRes = await fetch(`${API_GENEROS}?id=${idGenero}`, {
        method: "DELETE",
      });
      if (delRes.ok) {
        mostrarToast("Género eliminado", "info");
        vistaGeneros();
      } else {
        const err = await delRes.json().catch(() => ({}));
        await mostrarError(
          "No se puede eliminar",
          err.error || "Hay libros asociados a este género.",
        );
      }
    });

    tbody.appendChild(tr);
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  const usuario = await configurarNavegacion("admin");

  if (!usuario || usuario.rol !== "admin") {
    window.location.href = "login.html";
    return;
  }

  document
    .getElementById("tabAdminLibros")
    .addEventListener("click", vistaLibros);
  document
    .getElementById("tabAdminAutores")
    .addEventListener("click", vistaAutores);
  document
    .getElementById("tabAdminGeneros")
    .addEventListener("click", vistaGeneros);

  await vistaLibros();
});
