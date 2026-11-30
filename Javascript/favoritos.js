import { configurarNavegacion } from "./sesion.js";
import { mostrarAvisoFavorito, mostrarToast } from "./alertas.js";

const API_FAVORITOS = "api/favoritos.php";

function renderizarVacio(zona) {
  zona.innerHTML = `
    <div class="estado-vacio">
      <p><strong>Tu lista de favoritos está vacía</strong></p>
      <p>Explora el catálogo y guarda las obras que quieras conservar aquí.</p>
      <a href="index.html" class="btn-primario btn-pequeno" style="display:inline-flex;margin-top:12px;">
        Ir al catálogo
      </a>
    </div>
  `;
}

document.addEventListener("DOMContentLoaded", async () => {
  const usuario = await configurarNavegacion("favoritos");
  const zona = document.getElementById("zonaFavoritos");

  if (!usuario) {
    zona.innerHTML = `
      <div class="estado-vacio">
        <p><strong>Sesión requerida</strong></p>
        <p>Inicia sesión para consultar tus libros favoritos.</p>
      </div>
    `;
    mostrarToast("Inicia sesión para ver tus libros favoritos", "info");
    setTimeout(() => {
      window.location.href = "login.html";
    }, 1100);
    return;
  }

  try {
    const res = await fetch(API_FAVORITOS);
    if (!res.ok) throw new Error();
    const favoritos = await res.json();

    if (favoritos.length === 0) {
      renderizarVacio(zona);
      return;
    }

    zona.innerHTML = `
      <p id="estadoFavoritos" style="margin-bottom:16px;">Tienes ${favoritos.length} obra(s) guardada(s).</p>
      <ul id="listaFavoritos" class="libros__grid"></ul>
    `;

    const lista = document.getElementById("listaFavoritos");
    const estado = document.getElementById("estadoFavoritos");

    favoritos.forEach((libro) => {
      const libroId = Number(libro.id_libro ?? libro.libro_id ?? libro.id);
      const autorNombre =
        libro.autor ?? libro.autor_nombre ?? "Autor desconocido";
      const generoNombre =
        libro.genero ?? libro.genero_nombre ?? "Obra guardada";

      const li = document.createElement("li");
      li.className = "libro-tarjeta";
      li.innerHTML = `
        <span class="etiqueta">${generoNombre}</span>
        <h3>${libro.titulo}</h3>
        <p class="autor-tarjeta__datos">${autorNombre} · ${libro.anio_publicacion}</p>
        <div class="libro-tarjeta__acciones">
          <a href="detalle.html?id=${libroId}" class="btn-primario btn-pequeno" style="display:inline-flex;align-items:center;border-radius:8px;font-weight:700;">
            Ver ficha
          </a>
          <button type="button" class="btn-peligro btn-pequeno btn-quitar-fav">
            Quitar
          </button>
        </div>
      `;

      const btnQuitar = li.querySelector(".btn-quitar-fav");
      btnQuitar.addEventListener("click", async () => {
        btnQuitar.disabled = true;
        try {
          const resp = await fetch(`${API_FAVORITOS}?id_libro=${libroId}`, {
            method: "DELETE",
          });
          if (!resp.ok) throw new Error();

          li.remove();
          mostrarAvisoFavorito(libro.titulo, false);

          const restantes = lista.querySelectorAll(".libro-tarjeta").length;
          if (restantes === 0) {
            renderizarVacio(zona);
          } else {
            estado.textContent = `Tienes ${restantes} obra(s) guardada(s).`;
          }
        } catch {
          mostrarToast("No se pudo quitar el libro de favoritos", "error");
          btnQuitar.disabled = false;
        }
      });

      lista.appendChild(li);
    });
  } catch {
    zona.innerHTML = `
      <div class="estado-vacio">
        <p><strong>No se pudieron cargar tus favoritos</strong></p>
        <p>Verifica tu conexión con el servidor e intenta recargar la página.</p>
      </div>
    `;
  }
});
