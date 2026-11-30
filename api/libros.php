<?php
require __DIR__ . '/helpers.php';
require __DIR__ . '/db.php';

function validarLibro(array $entrada, array $usuario): array
{
    $idAutor   = $usuario['rol'] === 'escritor'
        ? (int) ($usuario['id_autor'] ?? 0)
        : (int) ($entrada['id_autor'] ?? 0);
    $idGenero  = (int) ($entrada['id_genero'] ?? 0);
    $titulo    = trim($entrada['titulo'] ?? '');
    $anio      = (int) ($entrada['anio_publicacion'] ?? 0);
    $editorial = trim($entrada['editorial'] ?? '');
    $paginas   = (int) ($entrada['paginas'] ?? 0);
    $isbn      = trim($entrada['isbn'] ?? '');
    $sinopsis  = trim($entrada['sinopsis'] ?? '');
    $portada   = trim($entrada['portada_url'] ?? '');

    if ($idAutor <= 0 || $idGenero <= 0 || mb_strlen($titulo) < 2 || $anio < 1 || $paginas <= 0 || $sinopsis === '') {
        responder(['error' => 'Autor, género, título, año, páginas y sinopsis son obligatorios'], 422);
    }

    return [
        $idAutor,
        $idGenero,
        $titulo,
        $anio,
        $editorial === '' ? null : $editorial,
        $paginas,
        $isbn === '' ? null : $isbn,
        $sinopsis,
        $portada === '' ? null : $portada,
    ];
}

try {
    $pdo    = conectar();
    $metodo = $_SERVER['REQUEST_METHOD'];
    $id     = isset($_GET['id']) ? (int) $_GET['id'] : null;

    switch ($metodo) {
        case 'GET':
            if ($id !== null) {
                $stmt = $pdo->prepare('SELECT * FROM vw_catalogo_libros WHERE id_libro = :id');
                $stmt->execute(['id' => $id]);
                $libro = $stmt->fetch();

                if (!$libro) {
                    responder(['error' => 'No se encontró el libro'], 404);
                }
                responder($libro, 200);
            }

            $buscar   = trim($_GET['buscar'] ?? '');
            $idGenero = isset($_GET['id_genero']) && $_GET['id_genero'] !== '' ? (int) $_GET['id_genero'] : null;
            $idAutor  = isset($_GET['id_autor']) && $_GET['id_autor'] !== '' ? (int) $_GET['id_autor'] : null;

            $sql = 'SELECT * FROM vw_catalogo_libros WHERE (titulo LIKE :buscar1 OR autor LIKE :buscar2)';
            $params = [
                'buscar1' => "%$buscar%",
                'buscar2' => "%$buscar%",
            ];

            if ($idGenero !== null) {
                $sql .= ' AND id_genero = :id_genero';
                $params['id_genero'] = $idGenero;
            }
            if ($idAutor !== null) {
                $sql .= ' AND id_autor = :id_autor';
                $params['id_autor'] = $idAutor;
            }

            $sql .= ' ORDER BY id_libro DESC';
            $stmt = $pdo->prepare($sql);
            $stmt->execute($params);
            responder($stmt->fetchAll(), 200);

        case 'POST':
            $usuario = requerirRol(['admin', 'escritor']);
            [$idAutor, $idGenero, $titulo, $anio, $editorial, $paginas, $isbn, $sinopsis, $portada] = validarLibro(leerJson(), $usuario);

            $stmt = $pdo->prepare(
                'CALL sp_registrar_libro(:id_autor, :id_genero, :titulo, :anio, :editorial, :paginas, :isbn, :sinopsis, :portada, @id_libro)'
            );
            $stmt->execute([
                'id_autor'  => $idAutor,
                'id_genero' => $idGenero,
                'titulo'    => $titulo,
                'anio'      => $anio,
                'editorial' => $editorial,
                'paginas'   => $paginas,
                'isbn'      => $isbn,
                'sinopsis'  => $sinopsis,
                'portada'   => $portada,
            ]);
            $stmt->closeCursor();

            $nuevoId = (int) $pdo->query('SELECT @id_libro AS id')->fetch()['id'];

            responder([
                'id_libro' => $nuevoId,
                'mensaje'  => 'Libro registrado correctamente',
            ], 201);

        case 'PUT':
            $usuario = requerirRol(['admin', 'escritor']);
            if ($id === null) {
                responder(['error' => 'Falta el id'], 400);
            }

            $check = $pdo->prepare('SELECT id_autor FROM libros WHERE id_libro = :id');
            $check->execute(['id' => $id]);
            $actual = $check->fetch();

            if (!$actual) {
                responder(['error' => 'No se encontró el libro'], 404);
            }
            if ($usuario['rol'] === 'escritor' && (int) $actual['id_autor'] !== $usuario['id_autor']) {
                responder(['error' => 'Solo puedes editar tus propias obras'], 403);
            }

            [$idAutor, $idGenero, $titulo, $anio, $editorial, $paginas, $isbn, $sinopsis, $portada] = validarLibro(leerJson(), $usuario);

            $stmt = $pdo->prepare(
                'UPDATE libros
                 SET id_autor = :id_autor, id_genero = :id_genero, titulo = :titulo,
                     anio_publicacion = :anio, editorial = :editorial, paginas = :paginas,
                     isbn = :isbn, sinopsis = :sinopsis, portada_url = :portada
                 WHERE id_libro = :id'
            );
            $stmt->execute([
                'id_autor'  => $idAutor,
                'id_genero' => $idGenero,
                'titulo'    => $titulo,
                'anio'      => $anio,
                'editorial' => $editorial,
                'paginas'   => $paginas,
                'isbn'      => $isbn,
                'sinopsis'  => $sinopsis,
                'portada'   => $portada,
                'id'        => $id,
            ]);

            responder(['mensaje' => 'Libro actualizado correctamente'], 200);

        case 'DELETE':
            $usuario = requerirRol(['admin', 'escritor']);
            if ($id === null) {
                responder(['error' => 'Falta el id'], 400);
            }

            $check = $pdo->prepare('SELECT id_autor FROM libros WHERE id_libro = :id');
            $check->execute(['id' => $id]);
            $actual = $check->fetch();

            if (!$actual) {
                responder(['error' => 'No se encontró el libro'], 404);
            }
            if ($usuario['rol'] === 'escritor' && (int) $actual['id_autor'] !== $usuario['id_autor']) {
                responder(['error' => 'Solo puedes eliminar tus propias obras'], 403);
            }

            $stmt = $pdo->prepare('DELETE FROM libros WHERE id_libro = :id');
            $stmt->execute(['id' => $id]);

            http_response_code(204);
            exit;

        default:
            responder(['error' => 'Método no permitido'], 405);
    }
} catch (PDOException $e) {
    responder(['error' => 'Error interno del servidor'], 500);
}