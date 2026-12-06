<?php
require __DIR__ . '/helpers.php';
require __DIR__ . '/db.php';

function validarAutor(array $entrada): array
{
    if (isset($entrada['nombre'])) {
        $nombre = trim($entrada['nombre']);
    } else {
        $nombre = '';
    }

    if (isset($entrada['iniciales'])) {
        $iniciales = strtoupper(trim($entrada['iniciales']));
    } else {
        $iniciales = '';
    }

    if (isset($entrada['nacionalidad'])) {
        $nacionalidad = trim($entrada['nacionalidad']);
    } else {
        $nacionalidad = '';
    }

    if (isset($entrada['anio_nacimiento'])) {
        $anioNac = (int) $entrada['anio_nacimiento'];
    } else {
        $anioNac = 0;
    }

    if (isset($entrada['anio_fallecimiento']) && $entrada['anio_fallecimiento'] !== '') {
        $anioFall = (int) $entrada['anio_fallecimiento'];
    } else {
        $anioFall = null;
    }

    if (isset($entrada['insignia'])) {
        $insignia = trim($entrada['insignia']);
    } else {
        $insignia = 'Autor registrado';
    }

    if (isset($entrada['biografia'])) {
        $biografia = trim($entrada['biografia']);
    } else {
        $biografia = '';
    }

    if ($nombre === '' || mb_strlen($nombre) < 3 || $nacionalidad === '' || $anioNac < 1 || $biografia === '') {
        responder(['error' => 'Nombre, nacionalidad, año de nacimiento y biografía son obligatorios'], 422);
    }

    if ($iniciales === '') {
        $palabras = preg_split('/\s+/', $nombre);
        $primerasTres = array_slice($palabras, 0, 3);
        foreach ($primerasTres as $p) {
            $iniciales .= mb_strtoupper(mb_substr($p, 0, 1));
        }
    } elseif (mb_strlen($iniciales) < 2 || mb_strlen($iniciales) > 4) {
        responder(['error' => 'Las iniciales deben tener entre 2 y 4 caracteres'], 422);
    }

    return [$iniciales, $nombre, $nacionalidad, $anioNac, $anioFall, $insignia, $biografia];
}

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
            if ($id !== null) {
                $stmt = $pdo->prepare('SELECT * FROM vw_autores_cuentas WHERE id = :id');
                $stmt->execute(['id' => $id]);
                $autor = $stmt->fetch();

                if (!$autor) {
                    responder(['error' => 'No se encontró el autor'], 404);
                }
                responder($autor, 200);
            }

            if (isset($_GET['buscar'])) {
                $buscar = trim($_GET['buscar']);
            } else {
                $buscar = '';
            }

            $stmt = $pdo->prepare(
                'SELECT * FROM vw_autores_cuentas WHERE nombre LIKE :buscar1 OR nacionalidad LIKE :buscar2 ORDER BY id'
            );
            $stmt->execute([
                'buscar1' => "%$buscar%",
                'buscar2' => "%$buscar%",
            ]);
            responder($stmt->fetchAll(), 200);

        case 'POST':
            requerirRol(['admin']);
            $entrada = leerJson();
            $datos   = validarAutor($entrada);

            $stmt = $pdo->prepare(
                'INSERT INTO autores (iniciales, nombre, nacionalidad, anio_nacimiento, anio_fallecimiento, insignia, biografia)
                 VALUES (:iniciales, :nombre, :nacionalidad, :anio_nac, :anio_fall, :insignia, :biografia)'
            );
            $stmt->execute([
                'iniciales'    => $datos[0],
                'nombre'       => $datos[1],
                'nacionalidad' => $datos[2],
                'anio_nac'     => $datos[3],
                'anio_fall'    => $datos[4],
                'insignia'     => $datos[5],
                'biografia'    => $datos[6],
            ]);

            responder([
                'id'      => (int) $pdo->lastInsertId(),
                'mensaje' => 'Autor creado correctamente',
            ], 201);

        case 'PUT':
            $usuario = requerirRol(['admin', 'escritor']);
            if ($id === null) {
                responder(['error' => 'Falta el id'], 400);
            }

            if ($usuario['rol'] === 'escritor' && $usuario['id_autor'] !== $id) {
                responder(['error' => 'Solo puedes editar tu propio perfil de autor'], 403);
            }

            $entrada = leerJson();
            $datos   = validarAutor($entrada);

            $stmt = $pdo->prepare(
                'UPDATE autores
                 SET iniciales = :iniciales, nombre = :nombre, nacionalidad = :nacionalidad,
                     anio_nacimiento = :anio_nac, anio_fallecimiento = :anio_fall,
                     insignia = :insignia, biografia = :biografia
                 WHERE id_autor = :id'
            );
            $stmt->execute([
                'iniciales'    => $datos[0],
                'nombre'       => $datos[1],
                'nacionalidad' => $datos[2],
                'anio_nac'     => $datos[3],
                'anio_fall'    => $datos[4],
                'insignia'     => $datos[5],
                'biografia'    => $datos[6],
                'id'           => $id,
            ]);

            if ($stmt->rowCount() === 0) {
                responder(['error' => 'No se encontró el autor o no hubo cambios'], 404);
            }

            responder(['mensaje' => 'Autor actualizado correctamente'], 200);

        case 'DELETE':
            requerirRol(['admin']);
            if ($id === null) {
                responder(['error' => 'Falta el id'], 400);
            }

            $stmt = $pdo->prepare('DELETE FROM autores WHERE id_autor = :id');
            $stmt->execute(['id' => $id]);

            if ($stmt->rowCount() === 0) {
                responder(['error' => 'No se encontró el autor'], 404);
            }

            http_response_code(204);
            exit;

        default:
            responder(['error' => 'Método no permitido'], 405);
    }
} catch (PDOException $e) {
    if ($e->getCode() === '23000') {
        responder(['error' => 'No se puede eliminar un autor que tiene libros registrados'], 409);
    }
    responder(['error' => 'Error interno del servidor'], 500);
}