DROP DATABASE IF EXISTS librodex;
CREATE DATABASE librodex;
USE librodex;

CREATE TABLE usuarios (
    id_usuario INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    nombre_usuario VARCHAR(50) NOT NULL UNIQUE,
    correo VARCHAR(120) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    telefono_cifrado VARBINARY(255) NULL,
    rol ENUM('admin', 'escritor', 'lector') NOT NULL DEFAULT 'lector',
    fecha_registro TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE autores (
    id_autor INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NULL UNIQUE,
    iniciales VARCHAR(4) NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    nacionalidad VARCHAR(60) NOT NULL,
    anio_nacimiento INT NOT NULL,
    anio_fallecimiento INT NULL,
    insignia VARCHAR(100) NOT NULL,
    biografia TEXT NOT NULL,
    CONSTRAINT fk_autores_usuario FOREIGN KEY (id_usuario)
        REFERENCES usuarios(id_usuario) ON UPDATE CASCADE ON DELETE SET NULL
);

CREATE TABLE generos (
    id_genero INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE,
    descripcion VARCHAR(255) NOT NULL
);

CREATE TABLE libros (
    id_libro INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    id_autor INT NOT NULL,
    id_genero INT NOT NULL,
    titulo VARCHAR(150) NOT NULL,
    anio_publicacion INT NOT NULL,
    editorial VARCHAR(100) NULL,
    paginas INT NOT NULL,
    isbn VARCHAR(20) NULL UNIQUE,
    sinopsis TEXT NOT NULL,
    portada_url VARCHAR(255) NULL,
    CONSTRAINT fk_libros_autor FOREIGN KEY (id_autor)
        REFERENCES autores(id_autor) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_libros_genero FOREIGN KEY (id_genero)
        REFERENCES generos(id_genero) ON UPDATE CASCADE ON DELETE RESTRICT
);

CREATE TABLE favoritos (
    id_favorito INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    id_libro INT NOT NULL,
    fecha_guardado TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_favoritos_usuario FOREIGN KEY (id_usuario)
        REFERENCES usuarios(id_usuario) ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_favoritos_libro FOREIGN KEY (id_libro)
        REFERENCES libros(id_libro) ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT uq_usuario_libro UNIQUE (id_usuario, id_libro)
);

CREATE TABLE auditoria_libros (
    id_auditoria INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    id_libro INT NOT NULL,
    accion ENUM('INSERT', 'UPDATE', 'DELETE') NOT NULL,
    detalle VARCHAR(255) NOT NULL,
    fecha_evento TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE VIEW vw_catalogo_libros AS
SELECT 
    l.id_libro,
    l.titulo,
    l.anio_publicacion,
    l.editorial,
    l.paginas,
    l.isbn,
    l.sinopsis,
    l.portada_url,
    a.id_autor,
    a.nombre AS autor,
    a.iniciales AS autor_iniciales,
    g.id_genero,
    g.nombre AS genero
FROM libros l
INNER JOIN autores a ON l.id_autor = a.id_autor
INNER JOIN generos g ON l.id_genero = g.id_genero;

CREATE VIEW vw_autores_cuentas AS
SELECT 
    a.id_autor AS id,
    a.id_usuario,
    a.iniciales,
    a.nombre,
    a.nacionalidad,
    a.anio_nacimiento,
    a.anio_fallecimiento,
    a.insignia,
    a.biografia,
    u.nombre_usuario
FROM autores a
LEFT JOIN usuarios u ON a.id_usuario = u.id_usuario;

DELIMITER //

CREATE TRIGGER trg_libro_insert
AFTER INSERT ON libros
FOR EACH ROW
BEGIN
    INSERT INTO auditoria_libros (id_libro, accion, detalle)
    VALUES (NEW.id_libro, 'INSERT', NEW.titulo);
END //

CREATE TRIGGER trg_libro_update
AFTER UPDATE ON libros
FOR EACH ROW
BEGIN
    INSERT INTO auditoria_libros (id_libro, accion, detalle)
    VALUES (NEW.id_libro, 'UPDATE', NEW.titulo);
END //

CREATE TRIGGER trg_libro_delete
AFTER DELETE ON libros
FOR EACH ROW
BEGIN
    INSERT INTO auditoria_libros (id_libro, accion, detalle)
    VALUES (OLD.id_libro, 'DELETE', OLD.titulo);
END //

CREATE PROCEDURE sp_registrar_usuario(
    IN p_nombre_usuario VARCHAR(50),
    IN p_correo VARCHAR(120),
    IN p_password_plano VARCHAR(100),
    IN p_telefono VARCHAR(20),
    IN p_rol ENUM('admin', 'escritor', 'lector'),
    IN p_llave_aes VARCHAR(64)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;
        IF p_telefono IS NULL OR p_telefono = '' THEN
            INSERT INTO usuarios (nombre_usuario, correo, password_hash, telefono_cifrado, rol)
            VALUES (p_nombre_usuario, p_correo, SHA2(p_password_plano, 256), NULL, p_rol);
        ELSE
            INSERT INTO usuarios (nombre_usuario, correo, password_hash, telefono_cifrado, rol)
            VALUES (p_nombre_usuario, p_correo, SHA2(p_password_plano, 256), AES_ENCRYPT(p_telefono, p_llave_aes), p_rol);
        END IF;
    COMMIT;
END //

CREATE PROCEDURE sp_registrar_escritor(
    IN p_nombre_usuario VARCHAR(50),
    IN p_correo VARCHAR(120),
    IN p_password_plano VARCHAR(100),
    IN p_telefono VARCHAR(20),
    IN p_llave_aes VARCHAR(64),
    IN p_iniciales VARCHAR(4),
    IN p_nombre_autor VARCHAR(100),
    IN p_nacionalidad VARCHAR(60),
    IN p_anio_nacimiento INT,
    IN p_biografia TEXT,
    OUT p_id_autor_generado INT
)
BEGIN
    DECLARE v_id_usuario INT;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;
        IF p_telefono IS NULL OR p_telefono = '' THEN
            INSERT INTO usuarios (nombre_usuario, correo, password_hash, telefono_cifrado, rol)
            VALUES (p_nombre_usuario, p_correo, SHA2(p_password_plano, 256), NULL, 'escritor');
        ELSE
            INSERT INTO usuarios (nombre_usuario, correo, password_hash, telefono_cifrado, rol)
            VALUES (p_nombre_usuario, p_correo, SHA2(p_password_plano, 256), AES_ENCRYPT(p_telefono, p_llave_aes), 'escritor');
        END IF;

        SET v_id_usuario = LAST_INSERT_ID();

        INSERT INTO autores (
            id_usuario, iniciales, nombre, nacionalidad, 
            anio_nacimiento, anio_fallecimiento, insignia, biografia
        ) VALUES (
            v_id_usuario, p_iniciales, p_nombre_autor, p_nacionalidad, 
            p_anio_nacimiento, NULL, 'Autor independiente', p_biografia
        );

        SET p_id_autor_generado = LAST_INSERT_ID();
    COMMIT;
END //

CREATE PROCEDURE sp_registrar_libro(
    IN p_id_autor INT,
    IN p_id_genero INT,
    IN p_titulo VARCHAR(150),
    IN p_anio_publicacion INT,
    IN p_editorial VARCHAR(100),
    IN p_paginas INT,
    IN p_isbn VARCHAR(20),
    IN p_sinopsis TEXT,
    IN p_portada_url VARCHAR(255),
    OUT p_id_libro_generado INT
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;
        INSERT INTO libros (
            id_autor, id_genero, titulo, anio_publicacion,
            editorial, paginas, isbn, sinopsis, portada_url
        ) VALUES (
            p_id_autor, p_id_genero, p_titulo, p_anio_publicacion,
            p_editorial, p_paginas, p_isbn, p_sinopsis, p_portada_url
        );

        SET p_id_libro_generado = LAST_INSERT_ID();
    COMMIT;
END //

DELIMITER ;

CALL sp_registrar_usuario('admin_librodex', 'admin@librodex.com', 'Admin1234!', '6121002030', 'admin', 'ClaveSecretaLibroDex2026');
CALL sp_registrar_usuario('lector_demo', 'lector@librodex.com', 'Lector1234!', '6129876543', 'lector', 'ClaveSecretaLibroDex2026');

INSERT INTO autores (id_usuario, iniciales, nombre, nacionalidad, anio_nacimiento, anio_fallecimiento, insignia, biografia) VALUES
(NULL, 'AD', 'Alexandre Dumas', 'Francia', 1802, 1870, '18 tomos archivados', 'Novelista y dramaturgo francés célebre por sus novelas históricas de aventuras como El conde de Montecristo y Los tres mosqueteros.'),
(NULL, 'JA', 'Jane Austen', 'Reino Unido', 1775, 1817, '7 obras canónicas', 'Novelista británica cuya aguda ironía social y retrato de la nobleza rural definieron la novela moderna inglesa.'),
(NULL, 'EP', 'Edgar Allan Poe', 'Estados Unidos', 1809, 1849, '14 cuentos y poemas', 'Escritor, poeta y crítico estadounidense considerado maestro del relato corto gótico y precursor de la narrativa detectivesca.'),
(NULL, 'MS', 'Mary Shelley', 'Reino Unido', 1797, 1851, '9 volúmenes', 'Narradora y ensayista inglesa reconocida mundialmente por Frankenstein, obra fundacional de la ciencia ficción moderna.'),
(NULL, 'HPL', 'H. P. Lovecraft', 'Estados Unidos', 1890, 1937, '64 relatos cósmicos', 'Escritor estadounidense creador de los Mitos de Cthulhu y principal exponente del horror cósmico del siglo XX.'),
(NULL, 'GGM', 'Gabriel García Márquez', 'Colombia', 1927, 2014, '15 obras mayores', 'Escritor y periodista colombiano, Premio Nobel de Literatura 1982 y figura central del realismo mágico latinoamericano.');

SET @nuevo_autor_id = 0;
CALL sp_registrar_escritor(
    'escritor_demo', 'escritor@librodex.com', 'Escritor1234!', '6125550199', 'ClaveSecretaLibroDex2026',
    'CM', 'Carlos Meza', 'México', 2006,
    'Escritor contemporáneo de ficción oscura y misterio digital que publica sus obras de forma independiente en LibroDex.',
    @nuevo_autor_id
);

INSERT INTO generos (nombre, descripcion) VALUES
('Novela Histórica', 'Relatos ambientados en épocas pasadas con personajes y sucesos de gran escala.'),
('Romance Clásico', 'Obras centradas en las relaciones humanas, costumbres sociales y conflictos sentimentales.'),
('Terror Gótico', 'Narrativa enfocada en el misterio, lo macabro, la psicología oscura y lo sobrenatural.'),
('Ciencia Ficción', 'Historias basadas en el impacto de la ciencia, la tecnología y experimentos extremos.'),
('Horror Cósmico', 'Relatos sobre lo desconocido, entidades primigenias y la insignificancia humana ante el cosmos.'),
('Realismo Mágico', 'Corriente literaria donde lo insólito y fantástico forma parte natural de la realidad cotidiana.');

SET @id_libro_tmp = 0;
CALL sp_registrar_libro(1, 1, 'El conde de Montecristo', 1844, 'Clásicos Universales', 1276, '978-8491051329', 'Edmundo Dantés es encarcelado injustamente en el castillo de If y tras escapar dedica su fortuna a ejecutar una meticulosa venganza.', 'img/portadas/montecristo.jpg', @id_libro_tmp);
CALL sp_registrar_libro(2, 2, 'Orgullo y prejuicio', 1813, 'Penguin Clásicos', 448, '978-8491051336', 'La historia de Elizabeth Bennet y Fitzwilliam Darcy explora el orgullo, los prejuicios de clase y el matrimonio en la Inglaterra regencia.', 'img/portadas/orgullo.jpg', @id_libro_tmp);
CALL sp_registrar_libro(3, 3, 'Narraciones extraordinarias', 1845, 'Alianza Editorial', 512, '978-8420674209', 'Antología esencial que reúne relatos emblemáticos como El gato negro, El corazón delator y La caída de la Casa Usher.', 'img/portadas/poe.jpg', @id_libro_tmp);
CALL sp_registrar_libro(4, 4, 'Frankenstein o el moderno Prometeo', 1818, 'Valdemar', 352, '978-8477027256', 'El joven científico Víctor Frankenstein logra dar vida a una criatura ensamblada con restos humanos, desatando una tragedia moral.', 'img/portadas/frankenstein.jpg', @id_libro_tmp);
CALL sp_registrar_libro(5, 5, 'La llamada de Cthulhu', 1928, 'Valdemar', 240, '978-8477026853', 'A través de manuscritos y recortes de prensa, se revela la existencia de un culto ancestral dedicado a una entidad dormida en R''lyeh.', 'img/portadas/cthulhu.jpg', @id_libro_tmp);
CALL sp_registrar_libro(6, 6, 'Cien años de soledad', 1967, 'Debolsillo', 496, '978-8497592208', 'Crónica de siete generaciones de la familia Buendía en el mítico pueblo de Macondo, entre guerras, milagros y soledad.', 'img/portadas/macondo.jpg', @id_libro_tmp);
CALL sp_registrar_libro(@nuevo_autor_id, 3, 'Ecos en la Niebla del Pacífico', 2026, NULL, 185, NULL, 'Relato independiente de suspenso atmosférico ambientado en una costa desierta donde los registros antiguos comienzan a reescribirse solos.', NULL, @id_libro_tmp);

INSERT INTO favoritos (id_usuario, id_libro) VALUES (2, 5), (2, 7);

CREATE USER IF NOT EXISTS 'librodex_user'@'localhost' IDENTIFIED BY 'LibroDex2026!';
CREATE USER IF NOT EXISTS 'librodex_user'@'127.0.0.1' IDENTIFIED BY 'LibroDex2026!';

GRANT SELECT, INSERT, UPDATE, DELETE, EXECUTE ON librodex.* TO 'librodex_user'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE, EXECUTE ON librodex.* TO 'librodex_user'@'127.0.0.1';
FLUSH PRIVILEGES;