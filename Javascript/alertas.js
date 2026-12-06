import Swal from "https://cdn.jsdelivr.net/npm/sweetalert2@11/+esm";

function coloresTema() {
  const esOscuro =
    document.documentElement.getAttribute("data-theme") === "dark" ||
    document.body.classList.contains("oscuro");

  return {
    background: esOscuro ? "#1e1b18" : "#ffffff",
    color: esOscuro ? "#f7f3eb" : "#1e1b18",
    confirmButtonColor: "#2e4f3e",
    cancelButtonColor: "#a83232",
    customClass: { popup: "librodex-toast" },
  };
}

export function mostrarToast(titulo, icono = "success") {
  Swal.fire({
    ...coloresTema(),
    toast: true,
    position: "top-end",
    icon: icono,
    title: titulo,
    showConfirmButton: false,
    timer: 2400,
    timerProgressBar: true,
  });
}

export function mostrarAvisoFavorito(nombreItem, fueAgregado) {
  mostrarToast(
    fueAgregado
      ? `"${nombreItem}" añadido a tus favoritos`
      : `"${nombreItem}" retirado de favoritos`,
    fueAgregado ? "success" : "info",
  );
}

export function mostrarError(titulo, mensaje) {
  return Swal.fire({
    ...coloresTema(),
    icon: "error",
    title: titulo,
    text: mensaje,
    confirmButtonText: "Entendido",
  });
}

export function mostrarExito(titulo, mensaje) {
  return Swal.fire({
    ...coloresTema(),
    icon: "success",
    title: titulo,
    text: mensaje,
    confirmButtonText: "Continuar",
  });
}

export async function confirmarEliminacion(nombreElemento) {
  const resultado = await Swal.fire({
    ...coloresTema(),
    icon: "warning",
    title: "¿Confirmar eliminación?",
    text: `Se eliminará "${nombreElemento}". Esta acción no se puede deshacer.`,
    showCancelButton: true,
    confirmButtonText: "Sí, eliminar",
    cancelButtonText: "Cancelar",
    focusCancel: true,
  });
  return resultado.isConfirmed;
}

export { Swal, coloresTema };
