<?php
require __DIR__ . '/helpers.php';
require __DIR__ . '/db.php';

iniciarSesion();

try {
    $pdo    = conectar();
    $config = require __DIR__ . '/config.php';
    $metodo = $_SERVER['REQUEST_METHOD'];

    switch ($metodo) {
        case 'GET':
            if (!isset($_SESSION['usuario'])) {
                responder(['autenticado' => false], 200);
            }
            responder([
                'autenticado' => true,
                'usuario'     => $_SESSION['usuario'],
            ], 200);

        case 'POST':
            if (isset($_GET['accion'])) {
                $accion = $_GET['accion'];
            } else {
                $accion = 'login';
            }

            $entrada = leerJson();

            if ($accion === 'login') {
                if (isset($entrada['correo'])) {
                    $correo = trim($entrada['correo']);
                } else {
                    $correo = '';
                }

                if (isset($entrada['password'])) {
                    $password = $entrada['password'];
                } else {
                    $password = '';
                }

                if ($correo === '' || $password === '') {
                    responder(['error' => 'Correo y contraseña obligatorios'], 422);
                }

                $stmt = $pdo->prepare(
                    'SELECT u.id_usuario, u.nombre_usuario, u.correo, u.rol, a.id_autor
                     FROM usuarios u
                     LEFT JOIN autores a ON u.id_usuario = a.id_usuario
                     WHERE u.correo = :correo AND u.password_hash = SHA2(:password, 256)'
                );
                $stmt->execute([
                    'correo'   => $correo,
                    'password' => $password,
                ]);
                $usuario = $stmt->fetch();

                if (!$usuario) {
                    responder(['error' => 'Credenciales incorrectas'], 401);
                }

                if ($usuario['id_autor']) {
                    $idAutor = (int) $usuario['id_autor'];
                } else {
                    $idAutor = null;
                }

                $_SESSION['usuario'] = [
                    'id_usuario'     => (int) $usuario['id_usuario'],
                    'nombre_usuario' => $usuario['nombre_usuario'],
                    'correo'         => $usuario['correo'],
                    'rol'            => $usuario['rol'],
                    'id_autor'       => $idAutor,
                ];

                responder([
                    'mensaje' => 'Sesión iniciada',
                    'usuario' => $_SESSION['usuario'],
                ], 200);
            }

            if ($accion === 'registro') {
                if (isset($entrada['nombre_usuario'])) {
                    $usuario = trim($entrada['nombre_usuario']);
                } else {
                    $usuario = '';
                }

                if (isset($entrada['correo'])) {
                    $correo = trim($entrada['correo']);
                } else {
                    $correo = '';
                }

                if (isset($entrada['password'])) {
                    $password = $entrada['password'];
                } else {
                    $password = '';
                }

                if (isset($entrada['telefono'])) {
                    $telefono = trim($entrada['telefono']);
                } else {
                    $telefono = '';
                }

                if (mb_strlen($usuario) < 3 || !filter_var($correo, FILTER_VALIDATE_EMAIL) || mb_strlen($password) < 6) {
                    responder(['error' => 'Verifica usuario (mín. 3), correo válido y contraseña (mín. 6)'], 422);
                }

                if ($telefono === '') {
                    $telefonoFinal = null;
                } else {
                    $telefonoFinal = $telefono;
                }

                $stmt = $pdo->prepare('CALL sp_registrar_usuario(:usuario, :correo, :pass, :tel, :rol, :llave)');
                $stmt->execute([
                    'usuario' => $usuario,
                    'correo'  => $correo,
                    'pass'    => $password,
                    'tel'     => $telefonoFinal,
                    'rol'     => 'lector',
                    'llave'   => $config['aes_key'],
                ]);

                responder(['mensaje' => 'Cuenta de lector registrada correctamente'], 201);
            }

            if ($accion === 'registro_escritor') {
                if (isset($entrada['nombre_usuario'])) {
                    $usuario = trim($entrada['nombre_usuario']);
                } else {
                    $usuario = '';
                }

                if (isset($entrada['correo'])) {
                    $correo = trim($entrada['correo']);
                } else {
                    $correo = '';
                }

                if (isset($entrada['password'])) {
                    $password = $entrada['password'];
                } else {
                    $password = '';
                }

                if (isset($entrada['telefono'])) {
                    $telefono = trim($entrada['telefono']);
                } else {
                    $telefono = '';
                }

                if (isset($entrada['nombre_autor'])) {
                    $nombreAutor = trim($entrada['nombre_autor']);
                } else {
                    $nombreAutor = '';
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

                if (isset($entrada['biografia'])) {
                    $biografia = trim($entrada['biografia']);
                } else {
                    $biografia = '';
                }

                if (
                    mb_strlen($usuario) < 3 ||
                    !filter_var($correo, FILTER_VALIDATE_EMAIL) ||
                    mb_strlen($password) < 6 ||
                    mb_strlen($nombreAutor) < 3 ||
                    $nacionalidad === '' ||
                    $anioNac < 1000 ||
                    $biografia === ''
                ) {
                    responder(['error' => 'Completa todos los campos obligatorios del escritor'], 422);
                }

                if ($telefono === '') {
                    $telefonoFinal = null;
                } else {
                    $telefonoFinal = $telefono;
                }

                $iniciales = '';
                foreach (array_slice(preg_split('/\s+/', $nombreAutor), 0, 3) as $p) {
                    $iniciales .= mb_strtoupper(mb_substr($p, 0, 1));
                }

                $stmt = $pdo->prepare(
                    'CALL sp_registrar_escritor(:usuario, :correo, :pass, :tel, :llave, :ini, :nombre, :nac, :anio, :bio, @id_autor)'
                );
                $stmt->execute([
                    'usuario' => $usuario,
                    'correo'  => $correo,
                    'pass'    => $password,
                    'tel'     => $telefonoFinal,
                    'llave'   => $config['aes_key'],
                    'ini'     => $iniciales,
                    'nombre'  => $nombreAutor,
                    'nac'     => $nacionalidad,
                    'anio'    => $anioNac,
                    'bio'     => $biografia,
                ]);
                $stmt->closeCursor();

                $idAutor = (int) $pdo->query('SELECT @id_autor AS id')->fetch()['id'];

                responder([
                    'mensaje'  => 'Cuenta de escritor creada correctamente',
                    'id_autor' => $idAutor,
                ], 201);
            }

            responder(['error' => 'Acción no válida'], 400);

        case 'DELETE':
            session_destroy();
            responder(['mensaje' => 'Sesión cerrada'], 200);

        default:
            responder(['error' => 'Método no permitido'], 405);
    }
} catch (PDOException $e) {
    if ($e->getCode() === '23000') {
        responder(['error' => 'El nombre de usuario o correo ya está registrado'], 409);
    }
    responder(['error' => 'Error interno del servidor'], 500);
}