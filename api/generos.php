<?php
require __DIR__ . '/helpers.php';
require __DIR__ . '/db.php';

try {
    $pdo    = conectar();
    $metodo = $_SERVER['REQUEST_METHOD'];

    if (isset($_GET['id'])) {
        $id = (int) $_GET['id'];
    } else {
        $id = null;
    }

    switch ($metodo) {
        case 'GET':
            $stmt = $pdo->query('SELECT id_genero AS id, nombre, descripcion FROM generos ORDER BY nombre');
            responder($stmt->fetchAll(), 200);

        case 'POST':
            requerirRol(['admin']);
            $entrada = leerJson();

            if (isset($entrada['nombre'])) {
                $nombre = trim($entrada['nombre']);
            } else {
                $nombre = '';
            }

            if (isset($entrada['descripcion'])) {
                $descripcion = trim($entrada['descripcion']);
            } else {
                $descripcion = '';
            }

            if (mb_strlen($nombre) < 3 || $descripcion === '') {
                responder(['error' => 'Nombre (mínimo 3 caracteres) y descripción son obligatorios'], 422);
            }

            $stmt = $pdo->prepare('INSERT INTO generos (nombre, descripcion) VALUES (:nombre, :descripcion)');
            $stmt->execute([
                'nombre'      => $nombre,
                'descripcion' => $descripcion,
            ]);

            responder([
                'id'          => (int) $pdo->lastInsertId(),
                'nombre'      => $nombre,
                'descripcion' => $descripcion,
            ], 201);

        case 'DELETE':
            requerirRol(['admin']);
            if ($id === null) {
                responder(['error' => 'Falta el id'], 400);
            }

            $stmt = $pdo->prepare('DELETE FROM generos WHERE id_genero = :id');
            $stmt->execute(['id' => $id]);

            if ($stmt->rowCount() === 0) {
                responder(['error' => 'No se encontró el género'], 404);
            }

            http_response_code(204);
            exit;

        default:
            responder(['error' => 'Método no permitido'], 405);
    }
} catch (PDOException $e) {
    if ($e->getCode() === '23000') {
        responder(['error' => 'El género ya existe o tiene libros asociados'], 409);
    }
    responder(['error' => 'Error interno del servidor'], 500);
}