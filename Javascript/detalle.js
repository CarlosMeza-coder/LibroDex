import { configurarNavegacion } from "./sesion.js";
import { mostrarAvisoFavorito, mostrarToast } from "./alertas.js";

const API_LIBROS = "api/libros.php";
const API_FAVORITOS = "api/favoritos.php";

document.addEventListener("DOMContentLoaded", async () => {
  const usuario = await configurarNavegacion("");
  const contenedor = document.getElementById("contenedorDetalle");
  const params = new URLSearchParams(window.location.search);
  const id = Number(params.get("id"));

  if (!id) {
    contenedor.innerHTML = `
      <div class="estado-vacio">
        <h2>Obra no especificada</h2>
        <p>Selecciona un libro desde el catálogo principal para ver su ficha completa.</p>
      </div>
    `;
    return;
  }

  try {
    const res = await fetch(`${API_LIBROS}?id=${id}`);
    if (!res.ok) throw new Error();
    const libro = await res.json();

    const autorNombre =
      libro.autor ?? libro.autor_nombre ?? "Autor desconocido";
    const generoNombre = libro.genero ?? libro.genero_nombre ?? "Literatura";

    document.title = `LibroDex | ${libro.titulo}`;

    let esFavorito = false;
    if (usuario) {
      const resFav = await fetch(API_FAVORITOS);
      if (resFav.ok) {
        const favs = await resFav.json();
        esFavorito = favs.some(
          (f) => Number(f.id_libro ?? f.libro_id ?? f.id) === id,
        );
      }
    }

    const portadaHTML = libro.portada_url
      ? `<img src="${libro.portada_url}" alt="Portada de ${libro.titulo}" style="width:100%;border-radius:10px;border:1px solid var(--color-borde);" />`
      : `<div class="libro-tarjeta__portada" style="height:320px;font-size:1.3rem;">${libro.titulo}</div>`;

    contenedor.innerHTML = `
      <article class="detalle-contenedor">
        <div id="portadaDetalleContenedor">${portadaHTML}</div>
        <div style="display:flex;flex-direction:column;gap:16px;">
          <div>
            <span class="etiqueta">${generoNombre}</span>
            <h2 style="font-size:2.2rem;margin-top:8px;">${libro.titulo}</h2>
            <p class="autor-tarjeta__datos" style="font-size:1rem;">Escrito por <strong>${autorNombre}</strong></p>
          </div>

          <div class="detalle-ficha">
            <div><strong>Año de publicación:</strong><br>${libro.anio_publicacion}</div>
            <div><strong>Género:</strong><br>${generoNombre}</div>
            <div><strong>Editorial:</strong><br>${libro.editorial || "No registrada"}</div>
            <div><strong>Páginas:</strong><br>${libro.paginas || "—"}</div>
            <div><strong>ISBN:</strong><br>${libro.isbn || "No registrado"}</div>
          </div>

          <div>
            <h3 style="margin-bottom:8px;">Sinopsis</h3>
            <p style="line-height:1.7;">${libro.sinopsis || "Sin descripción disponible."}</p>
          </div>

          <div>
            <button type="button" id="btnFavoritoDetalle" class="btn-primario">
              ${esFavorito ? "En tus favoritos ★" : "Guardar en favoritos"}
            </button>
          </div>
        </div>
      </article>
    `;

    const imgDetalle = document.querySelector("#portadaDetalleContenedor img");
    if (imgDetalle) {
      imgDetalle.addEventListener("error", () => {
        document.getElementById("portadaDetalleContenedor").innerHTML =
          `<div class="libro-tarjeta__portada" style="height:320px;font-size:1.3rem;">${libro.titulo}</div>`;
      });
    }

    const btnFav = document.getElementById("btnFavoritoDetalle");
    btnFav.addEventListener("click", async () => {
      if (!usuario) {
        mostrarToast("Inicia sesión para guardar favoritos", "info");
        setTimeout(() => (window.location.href = "login.html"), 1100);
        return;
      }

      btnFav.disabled = true;
      try {
        const resp = await fetch(
          esFavorito ? `${API_FAVORITOS}?libro_id=${id}` : API_FAVORITOS,
          {
            method: esFavorito ? "DELETE" : "POST",
            headers: { "Content-Type": "application/json" },
            body: esFavorito ? null : JSON.stringify({ libro_id: id }),
          },
        );
        if (!resp.ok) throw new Error();
        esFavorito = !esFavorito;
        btnFav.textContent = esFavorito
          ? "En tus favoritos ★"
          : "Guardar en favoritos";
        mostrarAvisoFavorito(libro.titulo, esFavorito);
      } catch {
        mostrarToast("No se pudo actualizar favoritos", "error");
      } finally {
        btnFav.disabled = false;
      }
    });
  } catch {
    contenedor.innerHTML = `
      <div class="estado-vacio">
        <h2>No se encontró la obra</h2>
        <p>El libro solicitado no existe o fue retirado del archivo.</p>
      </div>
    `;
  }
});
