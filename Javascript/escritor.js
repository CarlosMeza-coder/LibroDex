import { configurarNavegacion } from "./sesion.js";
import {
  Swal,
  coloresTema,
  confirmarEliminacion,
  mostrarError,
  mostrarToast,
} from "./alertas.js";

const API_LIBROS = "api/libros.php";
const API_GENEROS = "api/generos.php";

let generosDisponibles = [];
let usuarioActual = null;

async function cargarGeneros() {
  const res = await fetch(API_GENEROS);
  if (res.ok) generosDisponibles = await res.json();
}

function opcionesGenerosHTML(seleccionadoId = "") {
  return generosDisponibles
    .map((g) => {
      const id = g.id_genero ?? g.id;
      return `<option value="${id}" ${Number(id) === Number(seleccionadoId) ? "selected" : ""}>${g.nombre}</option>`;
    })
    .join("");
}

async function abrirModalLibro(libroExistente = null) {
  const esEdicion = Boolean(libroExistente);
  const idAutorActual = Number(
    usuarioActual.id_autor ?? usuarioActual.autor_id ?? 0,
  );

  if (!idAutorActual && usuarioActual.rol !== "admin") {
    await mostrarError(
      "Perfil de autor no vinculado",
      "Tu cuenta no tiene un registro de autor asociado en la base de datos.",
    );
    return;
  }

  const { value: formValues } = await Swal.fire({
    ...coloresTema(),
    title: esEdicion ? "Editar obra" : "Publicar nueva obra",
    html: `
      <div style="text-align:left;display:flex;flex-direction:column;gap:10px;">
        <label for="swalTitulo"><strong>Título de la obra *</strong></label>
        <input id="swalTitulo" class="swal2-input" style="margin:0;width:100%;" value="${libroExistente?.titulo || ""}" />

        <label for="swalGenero"><strong>Género literario *</strong></label>
        <select id="swalGenero" class="swal2-select" style="margin:0;width:100%;">
          ${opcionesGenerosHTML(libroExistente?.id_genero ?? libroExistente?.genero_id)}
        </select>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div>
            <label for="swalAnio"><strong>Año de publicación *</strong></label>
            <input id="swalAnio" type="number" class="swal2-input" style="margin:0;width:100%;" value="${libroExistente?.anio_publicacion || new Date().getFullYear()}" />
          </div>
          <div>
            <label for="swalPaginas"><strong>Número de páginas *</strong></label>
            <input id="swalPaginas" type="number" min="1" class="swal2-input" style="margin:0;width:100%;" value="${libroExistente?.paginas || ""}" placeholder="Ej. 220" />
          </div>
        </div>

        <label for="swalEditorial"><strong>Editorial (Opcional)</strong></label>
        <input id="swalEditorial" class="swal2-input" style="margin:0;width:100%;" value="${libroExistente?.editorial || ""}" placeholder="Ej. Editorial Independiente" />

        <label for="swalIsbn"><strong>ISBN (Opcional)</strong></label>
        <input id="swalIsbn" class="swal2-input" style="margin:0;width:100%;" value="${libroExistente?.isbn || ""}" placeholder="Ej. 978-8497592208" />

        <label for="swalPortada"><strong>URL de portada (Opcional)</strong></label>
        <input id="swalPortada" type="url" class="swal2-input" style="margin:0;width:100%;" value="${libroExistente?.portada_url || ""}" placeholder="https://..." />

        <label for="swalSinopsis"><strong>Sinopsis *</strong></label>
        <textarea id="swalSinopsis" class="swal2-textarea" style="margin:0;width:100%;height:90px;">${libroExistente?.sinopsis || ""}</textarea>
      </div>
    `,
    focusConfirm: false,
    showCancelButton: true,
    confirmButtonText: esEdicion ? "Guardar cambios" : "Publicar obra",
    cancelButtonText: "Cancelar",
    preConfirm: () => {
      const titulo = document.getElementById("swalTitulo").value.trim();
      const id_genero = Number(document.getElementById("swalGenero").value);
      const anio_publicacion = Number(
        document.getElementById("swalAnio").value,
      );
      const paginas = Number(document.getElementById("swalPaginas").value);
      const editorial = document.getElementById("swalEditorial").value.trim();
      const isbn = document.getElementById("swalIsbn").value.trim();
      const portada_url = document.getElementById("swalPortada").value.trim();
      const sinopsis = document.getElementById("swalSinopsis").value.trim();

      if (titulo.length < 2) {
        Swal.showValidationMessage(
          "El título debe tener al menos 2 caracteres.",
        );
        return false;
      }
      if (!id_genero) {
        Swal.showValidationMessage("Selecciona un género literario.");
        return false;
      }
      if (
        !anio_publicacion ||
        anio_publicacion < 1000 ||
        anio_publicacion > 2100
      ) {
        Swal.showValidationMessage("Ingresa un año de publicación válido.");
        return false;
      }
      if (!paginas || paginas < 1) {
        Swal.showValidationMessage(
          "Ingresa un número de páginas válido (mayor a 0).",
        );
        return false;
      }
      if (sinopsis.length < 5) {
        Swal.showValidationMessage(
          "Escribe una sinopsis de al menos 5 caracteres.",
        );
        return false;
      }

      return {
        titulo,
        id_genero,
        genero_id: id_genero,
        id_autor: idAutorActual,
        autor_id: idAutorActual,
        anio_publicacion,
        paginas,
        editorial,
        isbn,
        portada_url,
        sinopsis,
      };
    },
  });

  if (!formValues) return;

  try {
    const idLibro = libroExistente?.id_libro ?? libroExistente?.id;
    const url = esEdicion ? `${API_LIBROS}?id=${idLibro}` : API_LIBROS;
    const res = await fetch(url, {
      method: esEdicion ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formValues),
    });
    const data = await res.json();

    if (!res.ok) {
      await mostrarError(
        "No se pudo guardar la obra",
        data.error || "Revisa los datos capturados.",
      );
      return;
    }

    mostrarToast(
      esEdicion ? "Obra actualizada" : "Obra publicada en el catálogo",
      "success",
    );
    await cargarMisLibros();
  } catch {
    await mostrarError("Error de red", "No se pudo conectar con el servidor.");
  }
}

async function cargarMisLibros() {
  const zona = document.getElementById("zonaObrasEscritor");
  const idAutorActual = Number(
    usuarioActual.id_autor ?? usuarioActual.autor_id ?? 0,
  );

  if (!idAutorActual && usuarioActual.rol !== "admin") {
    zona.innerHTML = `
      <div class="estado-vacio">
        <h3>Perfil de autor sin vincular</h3>
        <p style="margin-top:8px;">No se encontró un perfil de autor asociado a tu cuenta.</p>
      </div>
    `;
    return;
  }

  const filtro = idAutorActual ? `?id_autor=${idAutorActual}` : "";

  try {
    const res = await fetch(`${API_LIBROS}${filtro}`);
    if (!res.ok) throw new Error();
    const libros = await res.json();

    if (libros.length === 0) {
      zona.innerHTML = `
        <div class="estado-vacio">
          <h3>Aún no has publicado obras</h3>
          <p style="margin-top:8px;">Usa el botón "Publicar Nueva Obra" para añadir tu primer libro al catálogo.</p>
        </div>
      `;
      return;
    }

    const ul = document.createElement("ul");
    ul.className = "libros__lista";

    libros.forEach((libro) => {
      const idLibro = libro.id_libro ?? libro.id;
      const generoNombre = libro.genero ?? libro.genero_nombre ?? "General";

      const li = document.createElement("li");
      li.className = "libro-tarjeta";
      li.innerHTML = `
        <span class="etiqueta">${generoNombre}</span>
        <h3>${libro.titulo}</h3>
        <p class="autor-tarjeta__datos">Año: ${libro.anio_publicacion} · ${libro.paginas || "—"} págs.</p>
        <p>${(libro.sinopsis || "").slice(0, 100)}</p>
        <div class="libro-tarjeta__acciones">
          <button type="button" class="btn-secundario btn-pequeno btn-editar">Editar</button>
          <button type="button" class="btn-peligro btn-pequeno btn-eliminar">Eliminar</button>
        </div>
      `;

      li.querySelector(".btn-editar").addEventListener("click", () =>
        abrirModalLibro(libro),
      );
      li.querySelector(".btn-eliminar").addEventListener("click", async () => {
        if (!(await confirmarEliminacion(libro.titulo))) return;
        const resp = await fetch(`${API_LIBROS}?id=${idLibro}`, {
          method: "DELETE",
        });
        if (resp.ok) {
          mostrarToast(`"${libro.titulo}" eliminada`, "info");
          await cargarMisLibros();
        } else {
          await mostrarError(
            "Acción denegada",
            "No fue posible eliminar esta obra.",
          );
        }
      });

      ul.appendChild(li);
    });

    zona.innerHTML = "";
    zona.appendChild(ul);
  } catch {
    zona.innerHTML = `<div class="estado-vacio"><p>No se pudieron cargar tus publicaciones.</p></div>`;
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  usuarioActual = await configurarNavegacion("escritor");

  if (
    !usuarioActual ||
    (usuarioActual.rol !== "escritor" && usuarioActual.rol !== "admin")
  ) {
    window.location.href = "login.html";
    return;
  }

  await cargarGeneros();
  await cargarMisLibros();

  document
    .getElementById("btnNuevoLibroEscritor")
    .addEventListener("click", () => abrirModalLibro());
});
