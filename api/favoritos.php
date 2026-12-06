<?php
require __DIR__ . '/helpers.php';
require __DIR__ . '/db.php';

try {
    $usuario = requerirRol(['admin', 'escritor', 'lector']);
    $pdo     = conectar();
    $metodo  = $_SERVER['REQUEST_METHOD'];

    switch ($metodo) {
        case 'GET':
            $stmt = $pdo->prepare(
                'SELECT v.*, f.fecha_guardado
                 FROM favoritos f
                 INNER JOIN vw_catalogo_libros v ON f.id_libro = v.id_libro
                 WHERE f.id_usuario = :id_usuario
                 ORDER BY f.fecha_guardado DESC'
            );
            $stmt->execute(['id_usuario' => $usuario['id_usuario']]);
            responder($stmt->fetchAll(), 200);

        case 'POST':
            $entrada = leerJson();

            if (isset($entrada['id_libro'])) {
                $idLibro = (int) $entrada['id_libro'];
            } elseif (isset($entrada['libro_id'])) {
                $idLibro = (int) $entrada['libro_id'];
            } else {
                $idLibro = 0;
            }

            if ($idLibro <= 0) {
                responder(['error' => 'ID de libro no válido'], 422);
            }

            $stmt = $pdo->prepare('INSERT INTO favoritos (id_usuario, id_libro) VALUES (:id_usuario, :id_libro)');
            $stmt->execute([
                'id_usuario' => $usuario['id_usuario'],
                'id_libro'   => $idLibro,
            ]);

            responder(['mensaje' => 'Agregado a favoritos'], 201);

        case 'DELETE':
            if (isset($_GET['id_libro'])) {
                $idLibro = (int) $_GET['id_libro'];
            } elseif (isset($_GET['libro_id'])) {
                $idLibro = (int) $_GET['libro_id'];
            } else {
                $idLibro = 0;
            }

            if ($idLibro <= 0) {
                responder(['error' => 'Falta el id_libro'], 400);
            }

            $stmt = $pdo->prepare('DELETE FROM favoritos WHERE id_usuario = :id_usuario AND id_libro = :id_libro');
            $stmt->execute([
                'id_usuario' => $usuario['id_usuario'],
                'id_libro'   => $idLibro,
            ]);

            http_response_code(204);
            exit;

        default:
            responder(['error' => 'Método no permitido'], 405);
    }
} catch (PDOException $e) {
    if ($e->getCode() === '23000') {
        responder(['error' => 'El libro ya está en tus favoritos o no existe'], 409);
    }
    responder(['error' => 'Error interno del servidor'], 500);
}