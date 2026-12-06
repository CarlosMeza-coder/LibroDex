<?php

function responder(mixed $datos, int $codigo = 200): never
{
    http_response_code($codigo);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($datos, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit;
}

function leerJson(): array
{
    $datos = json_decode(file_get_contents('php://input'), true);

    if (is_array($datos)) {
        return $datos;
    } else {
        return [];
    }
}

function iniciarSesion(): void
{
    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }
}

function requerirRol(array $rolesPermitidos): array
{
    iniciarSesion();
    if (!isset($_SESSION['usuario'])) {
        responder(['error' => 'Debes iniciar sesión para realizar esta acción'], 401);
    }
    if (!in_array($_SESSION['usuario']['rol'], $rolesPermitidos, true)) {
        responder(['error' => 'No tienes permisos suficientes'], 403);
    }
    return $_SESSION['usuario'];
}