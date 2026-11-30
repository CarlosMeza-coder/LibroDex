import { configurarNavegacion } from "./sesion.js";
import { mostrarError, mostrarToast } from "./alertas.js";

const API_AUTH = "api/auth.php";

function marcarError(grupoId, tieneError) {
  const grupo = document.getElementById(grupoId);
  if (!grupo) return;
  grupo.classList.toggle("con-error", tieneError);
}

function redirigirPorRol(rol) {
  if (rol === "admin") window.location.href = "admin.html";
  else if (rol === "escritor") window.location.href = "escritor.html";
  else window.location.href = "index.html";
}

async function iniciarSesionApi(correo, password) {
  const res = await fetch(`${API_AUTH}?accion=login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ correo, password }),
  });
  const data = await res.json();
  return { ok: res.ok, data };
}

document.addEventListener("DOMContentLoaded", async () => {
  const usuarioActivo = await configurarNavegacion("login");
  if (usuarioActivo) {
    redirigirPorRol(usuarioActivo.rol);
    return;
  }

  const tabLogin = document.getElementById("tabLogin");
  const tabRegistro = document.getElementById("tabRegistro");
  const formLogin = document.getElementById("formLogin");
  const formRegistro = document.getElementById("formRegistro");
  const selectRol = document.getElementById("regRol");
  const camposEscritor = document.getElementById("camposEscritor");

  tabLogin.addEventListener("click", () => {
    formLogin.hidden = false;
    formRegistro.hidden = true;
    tabLogin.className = "btn-primario btn-pequeno";
    tabRegistro.className = "btn-secundario btn-pequeno";
    tabLogin.setAttribute("aria-selected", "true");
    tabRegistro.setAttribute("aria-selected", "false");
  });

  tabRegistro.addEventListener("click", () => {
    formLogin.hidden = true;
    formRegistro.hidden = false;
    tabRegistro.className = "btn-primario btn-pequeno";
    tabLogin.className = "btn-secundario btn-pequeno";
    tabRegistro.setAttribute("aria-selected", "true");
    tabLogin.setAttribute("aria-selected", "false");
  });

  selectRol.addEventListener("change", () => {
    camposEscritor.hidden = selectRol.value !== "escritor";
  });

  formLogin.addEventListener("submit", async (e) => {
    e.preventDefault();
    const correo = document.getElementById("loginCorreo").value.trim();
    const password = document.getElementById("loginPass").value;

    const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);
    marcarError("grupoLoginCorreo", !correoValido);
    marcarError("grupoLoginPass", password.length === 0);
    if (!correoValido || !password) return;

    const btn = document.getElementById("btnSubmitLogin");
    btn.disabled = true;
    btn.textContent = "Verificando credenciales...";

    try {
      const { ok, data } = await iniciarSesionApi(correo, password);

      if (!ok) {
        await mostrarError(
          "No se pudo iniciar sesión",
          data.error || "Verifica tu correo y contraseña.",
        );
        return;
      }

      mostrarToast(`Bienvenido, ${data.usuario.nombre_usuario}`, "success");
      setTimeout(() => redirigirPorRol(data.usuario.rol), 900);
    } catch {
      await mostrarError(
        "Sin conexión",
        "No fue posible contactar con el servidor.",
      );
    } finally {
      btn.disabled = false;
      btn.textContent = "Iniciar Sesión";
    }
  });

  formRegistro.addEventListener("submit", async (e) => {
    e.preventDefault();
    const nombre_usuario = document.getElementById("regUsuario").value.trim();
    const correo = document.getElementById("regCorreo").value.trim();
    const telefono = document.getElementById("regTelefono").value.trim();
    const password = document.getElementById("regPass").value;
    const rol = selectRol.value;

    const nombre_autor = document.getElementById("regAutorNombre").value.trim();
    const nacionalidad = document.getElementById("regAutorNac").value.trim();
    const anio_nacimiento = Number(
      document.getElementById("regAutorAnio").value,
    );
    const biografia = document.getElementById("regAutorBio").value.trim();

    const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);
    const esEscritor = rol === "escritor";

    marcarError("grupoRegUsuario", nombre_usuario.length < 3);
    marcarError("grupoRegCorreo", !correoValido);
    marcarError("grupoRegPass", password.length < 6);
    marcarError("grupoAutorNombre", esEscritor && nombre_autor.length < 3);
    marcarError("grupoAutorNac", esEscritor && nacionalidad === "");
    marcarError(
      "grupoAutorAnio",
      esEscritor && (!anio_nacimiento || anio_nacimiento < 1000),
    );
    marcarError("grupoAutorBio", esEscritor && biografia === "");

    if (
      nombre_usuario.length < 3 ||
      !correoValido ||
      password.length < 6 ||
      (esEscritor &&
        (nombre_autor.length < 3 ||
          !nacionalidad ||
          anio_nacimiento < 1000 ||
          !biografia))
    ) {
      return;
    }

    const btn = document.getElementById("btnSubmitRegistro");
    btn.disabled = true;
    btn.textContent = "Creando cuenta...";

    try {
      const accionUrl = esEscritor ? "registro_escritor" : "registro";
      const payload = esEscritor
        ? {
            nombre_usuario,
            correo,
            telefono,
            password,
            nombre_autor,
            nacionalidad,
            anio_nacimiento,
            biografia,
          }
        : { nombre_usuario, correo, telefono, password };

      const res = await fetch(`${API_AUTH}?accion=${accionUrl}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        await mostrarError(
          "Error en el registro",
          data.error || "Revisa los datos capturados.",
        );
        return;
      }

      const sesion = await iniciarSesionApi(correo, password);
      mostrarToast(data.mensaje || "Cuenta creada correctamente", "success");

      if (sesion.ok) {
        setTimeout(() => redirigirPorRol(sesion.data.usuario.rol), 900);
      } else {
        tabLogin.click();
      }
    } catch {
      await mostrarError(
        "Sin conexión",
        "No se pudo completar el registro. Intenta de nuevo.",
      );
    } finally {
      btn.disabled = false;
      btn.textContent = "Crear Cuenta";
    }
  });
});
