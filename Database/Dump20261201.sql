-- MySQL dump 10.13  Distrib 8.0.44, for Win64 (x86_64)
--
-- Host: localhost    Database: librodex
-- ------------------------------------------------------
-- Server version	8.0.45

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `auditoria_libros`
--

DROP TABLE IF EXISTS `auditoria_libros`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `auditoria_libros` (
  `id_auditoria` int NOT NULL AUTO_INCREMENT,
  `id_libro` int NOT NULL,
  `accion` enum('INSERT','UPDATE','DELETE') NOT NULL,
  `detalle` varchar(255) NOT NULL,
  `fecha_evento` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_auditoria`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `auditoria_libros`
--

LOCK TABLES `auditoria_libros` WRITE;
/*!40000 ALTER TABLE `auditoria_libros` DISABLE KEYS */;
INSERT INTO `auditoria_libros` VALUES (1,1,'INSERT','El conde de Montecristo','2026-11-29 18:06:29'),(2,2,'INSERT','Orgullo y prejuicio','2026-11-29 18:06:29'),(3,3,'INSERT','Narraciones extraordinarias','2026-11-29 18:06:29'),(4,4,'INSERT','Frankenstein o el moderno Prometeo','2026-11-29 18:06:29'),(5,5,'INSERT','La llamada de Cthulhu','2026-11-29 18:06:29'),(6,6,'INSERT','Cien años de soledad','2026-11-29 18:06:29'),(7,7,'INSERT','Ecos en la Niebla del Pacífico','2026-11-29 18:06:29'),(8,8,'INSERT','cocinaconmadero','2026-11-30 00:06:52'),(9,8,'UPDATE','cocinaconmaderoAuuuu','2026-11-30 00:08:28'),(10,8,'DELETE','cocinaconmaderoAuuuu','2026-11-30 00:08:34'),(11,7,'DELETE','Ecos en la Niebla del Pacífico','2026-11-30 06:29:54'),(12,6,'UPDATE','Cien años de soledad','2026-11-30 06:35:53'),(13,9,'INSERT','maderomadera','2026-12-01 17:18:33');
/*!40000 ALTER TABLE `auditoria_libros` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `autores`
--

DROP TABLE IF EXISTS `autores`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `autores` (
  `id_autor` int NOT NULL AUTO_INCREMENT,
  `id_usuario` int DEFAULT NULL,
  `iniciales` varchar(4) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `nacionalidad` varchar(60) NOT NULL,
  `anio_nacimiento` int NOT NULL,
  `anio_fallecimiento` int DEFAULT NULL,
  `insignia` varchar(100) NOT NULL,
  `biografia` text NOT NULL,
  PRIMARY KEY (`id_autor`),
  UNIQUE KEY `id_usuario` (`id_usuario`),
  CONSTRAINT `fk_autores_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `autores`
--

LOCK TABLES `autores` WRITE;
/*!40000 ALTER TABLE `autores` DISABLE KEYS */;
INSERT INTO `autores` VALUES (1,NULL,'AD','Alexandre Dumas','Francia',1802,1870,'18 tomos archivados','Novelista y dramaturgo francés célebre por  novelas históricas de aventuras como El conde de Montecristo y Los tres mosqueteros. peruuuuuuuu'),(2,NULL,'JA','Jane Austen','Reino Unido',1775,1817,'7 obras canónicas','Novelista británica cuya aguda ironía social y retrato de la nobleza rural definieron la novela moderna inglesa.'),(3,NULL,'EP','Edgar Allan Poe','Estados Unidos',1809,1849,'14 cuentos y poemas','Escritor, poeta y crítico estadounidense considerado maestro del relato corto gótico y precursor de la narrativa detectivesca.'),(4,NULL,'MS','Mary Shelley','Reino Unido',1797,1851,'9 volúmenes','Narradora y ensayista inglesa reconocida mundialmente por Frankenstein, obra fundacional de la ciencia ficción moderna.'),(5,NULL,'HPL','H. P. Lovecraft','Estados Unidos',1890,1937,'64 relatos cósmicos','Escritor estadounidense creador de los Mitos de Cthulhu y principal exponente del horror cósmico del siglo XX.'),(6,NULL,'GGM','Gabriel García Márquez','Colombia',1927,2014,'15 obras mayores','Escritor y periodista colombiano, Premio Nobel de Literatura 1982 y figura central del realismo mágico latinoamericano.'),(7,3,'CM','Carlos Meza','México',2006,NULL,'Autor independiente','Escritor contemporáneo de ficción oscura y misterio digital que publica sus obras de forma independiente en LibroDex.'),(8,6,'M','MD14','Mexicano',2006,NULL,'Autor independiente','madero uabcs');
/*!40000 ALTER TABLE `autores` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `favoritos`
--

DROP TABLE IF EXISTS `favoritos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `favoritos` (
  `id_favorito` int NOT NULL AUTO_INCREMENT,
  `id_usuario` int NOT NULL,
  `id_libro` int NOT NULL,
  `fecha_guardado` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_favorito`),
  UNIQUE KEY `uq_usuario_libro` (`id_usuario`,`id_libro`),
  KEY `fk_favoritos_libro` (`id_libro`),
  CONSTRAINT `fk_favoritos_libro` FOREIGN KEY (`id_libro`) REFERENCES `libros` (`id_libro`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_favoritos_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `favoritos`
--

LOCK TABLES `favoritos` WRITE;
/*!40000 ALTER TABLE `favoritos` DISABLE KEYS */;
INSERT INTO `favoritos` VALUES (1,2,5,'2026-11-29 18:06:29'),(9,6,9,'2026-12-01 17:19:37'),(10,4,6,'2026-12-01 18:37:34');
/*!40000 ALTER TABLE `favoritos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `generos`
--

DROP TABLE IF EXISTS `generos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `generos` (
  `id_genero` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(50) NOT NULL,
  `descripcion` varchar(255) NOT NULL,
  PRIMARY KEY (`id_genero`),
  UNIQUE KEY `nombre` (`nombre`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `generos`
--

LOCK TABLES `generos` WRITE;
/*!40000 ALTER TABLE `generos` DISABLE KEYS */;
INSERT INTO `generos` VALUES (1,'Novela Histórica','Relatos ambientados en épocas pasadas con personajes y sucesos de gran escala.'),(2,'Romance Clásico','Obras centradas en las relaciones humanas, costumbres sociales y conflictos sentimentales.'),(3,'Terror Gótico','Narrativa enfocada en el misterio, lo macabro, la psicología oscura y lo sobrenatural.'),(4,'Ciencia Ficción','Historias basadas en el impacto de la ciencia, la tecnología y experimentos extremos.'),(5,'Horror Cósmico','Relatos sobre lo desconocido, entidades primigenias y la insignificancia humana ante el cosmos.'),(6,'Realismo Mágico','Corriente literaria donde lo insólito y fantástico forma parte natural de la realidad cotidiana.');
/*!40000 ALTER TABLE `generos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `libros`
--

DROP TABLE IF EXISTS `libros`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `libros` (
  `id_libro` int NOT NULL AUTO_INCREMENT,
  `id_autor` int NOT NULL,
  `id_genero` int NOT NULL,
  `titulo` varchar(150) NOT NULL,
  `anio_publicacion` int NOT NULL,
  `editorial` varchar(100) DEFAULT NULL,
  `paginas` int NOT NULL,
  `isbn` varchar(20) DEFAULT NULL,
  `sinopsis` text NOT NULL,
  `portada_url` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id_libro`),
  UNIQUE KEY `isbn` (`isbn`),
  KEY `fk_libros_autor` (`id_autor`),
  KEY `fk_libros_genero` (`id_genero`),
  CONSTRAINT `fk_libros_autor` FOREIGN KEY (`id_autor`) REFERENCES `autores` (`id_autor`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_libros_genero` FOREIGN KEY (`id_genero`) REFERENCES `generos` (`id_genero`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `libros`
--

LOCK TABLES `libros` WRITE;
/*!40000 ALTER TABLE `libros` DISABLE KEYS */;
INSERT INTO `libros` VALUES (1,1,1,'El conde de Montecristo',1844,'Clásicos Universales',1276,'978-8491051329','Edmundo Dantés es encarcelado injustamente en el castillo de If y tras escapar dedica su fortuna a ejecutar una meticulosa venganza.','img/portadas/montecristo.jpg'),(2,2,2,'Orgullo y prejuicio',1813,'Penguin Clásicos',448,'978-8491051336','La historia de Elizabeth Bennet y Fitzwilliam Darcy explora el orgullo, los prejuicios de clase y el matrimonio en la Inglaterra regencia.','img/portadas/orgullo.jpg'),(3,3,3,'Narraciones extraordinarias',1845,'Alianza Editorial',512,'978-8420674209','Antología esencial que reúne relatos emblemáticos como El gato negro, El corazón delator y La caída de la Casa Usher.','img/portadas/poe.jpg'),(4,4,4,'Frankenstein o el moderno Prometeo',1818,'Valdemar',352,'978-8477027256','El joven científico Víctor Frankenstein logra dar vida a una criatura ensamblada con restos humanos, desatando una tragedia moral.','img/portadas/frankenstein.jpg'),(5,5,5,'La llamada de Cthulhu',1928,'Valdemar',240,'978-8477026853','A través de manuscritos y recortes de prensa, se revela la existencia de un culto ancestral dedicado a una entidad dormida en R\'lyeh.','img/portadas/cthulhu.jpg'),(6,6,6,'Cien años de soledad',1967,'Debolsillo',496,'978-8497592208','Crónica de siete generaciones de la familia Buendía en el mítico pueblo de Macondo, entre guerras, milagros y soledad. peruuu','img/portadas/macondo.jpg'),(9,8,4,'maderomadera',2026,NULL,320,NULL,'Un madero 2 maderos',NULL);
/*!40000 ALTER TABLE `libros` ENABLE KEYS */;
UNLOCK TABLES;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_unicode_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 */ /*!50003 TRIGGER `trg_libro_insert` AFTER INSERT ON `libros` FOR EACH ROW BEGIN
    INSERT INTO auditoria_libros (id_libro, accion, detalle)
    VALUES (NEW.id_libro, 'INSERT', NEW.titulo);
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_unicode_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 */ /*!50003 TRIGGER `trg_libro_update` AFTER UPDATE ON `libros` FOR EACH ROW BEGIN
    INSERT INTO auditoria_libros (id_libro, accion, detalle)
    VALUES (NEW.id_libro, 'UPDATE', NEW.titulo);
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_unicode_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 */ /*!50003 TRIGGER `trg_libro_delete` AFTER DELETE ON `libros` FOR EACH ROW BEGIN
    INSERT INTO auditoria_libros (id_libro, accion, detalle)
    VALUES (OLD.id_libro, 'DELETE', OLD.titulo);
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `usuarios`
--

DROP TABLE IF EXISTS `usuarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuarios` (
  `id_usuario` int NOT NULL AUTO_INCREMENT,
  `nombre_usuario` varchar(50) NOT NULL,
  `correo` varchar(120) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `telefono_cifrado` varbinary(255) DEFAULT NULL,
  `rol` enum('admin','escritor','lector') NOT NULL DEFAULT 'lector',
  `fecha_registro` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_usuario`),
  UNIQUE KEY `nombre_usuario` (`nombre_usuario`),
  UNIQUE KEY `correo` (`correo`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuarios`
--

LOCK TABLES `usuarios` WRITE;
/*!40000 ALTER TABLE `usuarios` DISABLE KEYS */;
INSERT INTO `usuarios` VALUES (1,'admin_librodex','admin@librodex.com','70dc129d49604ad9b4795a0f1eb84f6881ea80328d008da9a65267f180e01ad7',_binary 'kҫ0��\��\��n\�	+','admin','2026-11-29 18:06:29'),(2,'lector_demo','lector@librodex.com','c1630172948ac044b8e942cf213d2858f1759b4867cc9c80589fc45d279bfbab',_binary '\�mq�6<�䐿9pǇ','lector','2026-11-29 18:06:29'),(3,'escritor_demo','escritor@librodex.com','a837a82dcd053ee975c22cebc62b8c80db5f7e976d5a81e170b09813583f25e5',_binary '_��sb0C�\�2u��e','escritor','2026-11-29 18:06:29'),(4,'Madero','madero@uabcs.mx','70dc129d49604ad9b4795a0f1eb84f6881ea80328d008da9a65267f180e01ad7',_binary '(yzG��b\�a\�\���','lector','2026-11-29 19:27:08'),(6,'Madero2','madero2@uabcs.mx','1d87d0d2ba9f01dd07e743be26fc9ef31db056909d523846db42ad44a5e34d7b',NULL,'escritor','2026-11-29 19:29:10');
/*!40000 ALTER TABLE `usuarios` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Temporary view structure for view `vw_autores_cuentas`
--

DROP TABLE IF EXISTS `vw_autores_cuentas`;
/*!50001 DROP VIEW IF EXISTS `vw_autores_cuentas`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `vw_autores_cuentas` AS SELECT 
 1 AS `id`,
 1 AS `id_usuario`,
 1 AS `iniciales`,
 1 AS `nombre`,
 1 AS `nacionalidad`,
 1 AS `anio_nacimiento`,
 1 AS `anio_fallecimiento`,
 1 AS `insignia`,
 1 AS `biografia`,
 1 AS `nombre_usuario`*/;
SET character_set_client = @saved_cs_client;

--
-- Temporary view structure for view `vw_catalogo_libros`
--

DROP TABLE IF EXISTS `vw_catalogo_libros`;
/*!50001 DROP VIEW IF EXISTS `vw_catalogo_libros`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `vw_catalogo_libros` AS SELECT 
 1 AS `id_libro`,
 1 AS `titulo`,
 1 AS `anio_publicacion`,
 1 AS `editorial`,
 1 AS `paginas`,
 1 AS `isbn`,
 1 AS `sinopsis`,
 1 AS `portada_url`,
 1 AS `id_autor`,
 1 AS `autor`,
 1 AS `autor_iniciales`,
 1 AS `id_genero`,
 1 AS `genero`*/;
SET character_set_client = @saved_cs_client;

--
-- Dumping routines for database 'librodex'
--
/*!50003 DROP PROCEDURE IF EXISTS `sp_registrar_escritor` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_unicode_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE PROCEDURE `sp_registrar_escritor`(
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
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `sp_registrar_libro` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_unicode_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE PROCEDURE `sp_registrar_libro`(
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
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `sp_registrar_usuario` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_unicode_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE PROCEDURE `sp_registrar_usuario`(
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
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Final view structure for view `vw_autores_cuentas`
--

/*!50001 DROP VIEW IF EXISTS `vw_autores_cuentas`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_unicode_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 SQL SECURITY DEFINER */
/*!50001 VIEW `vw_autores_cuentas` AS select `a`.`id_autor` AS `id`,`a`.`id_usuario` AS `id_usuario`,`a`.`iniciales` AS `iniciales`,`a`.`nombre` AS `nombre`,`a`.`nacionalidad` AS `nacionalidad`,`a`.`anio_nacimiento` AS `anio_nacimiento`,`a`.`anio_fallecimiento` AS `anio_fallecimiento`,`a`.`insignia` AS `insignia`,`a`.`biografia` AS `biografia`,`u`.`nombre_usuario` AS `nombre_usuario` from (`autores` `a` left join `usuarios` `u` on((`a`.`id_usuario` = `u`.`id_usuario`))) */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `vw_catalogo_libros`
--

/*!50001 DROP VIEW IF EXISTS `vw_catalogo_libros`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_unicode_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 SQL SECURITY DEFINER */
/*!50001 VIEW `vw_catalogo_libros` AS select `l`.`id_libro` AS `id_libro`,`l`.`titulo` AS `titulo`,`l`.`anio_publicacion` AS `anio_publicacion`,`l`.`editorial` AS `editorial`,`l`.`paginas` AS `paginas`,`l`.`isbn` AS `isbn`,`l`.`sinopsis` AS `sinopsis`,`l`.`portada_url` AS `portada_url`,`a`.`id_autor` AS `id_autor`,`a`.`nombre` AS `autor`,`a`.`iniciales` AS `autor_iniciales`,`g`.`id_genero` AS `id_genero`,`g`.`nombre` AS `genero` from ((`libros` `l` join `autores` `a` on((`l`.`id_autor` = `a`.`id_autor`))) join `generos` `g` on((`l`.`id_genero` = `g`.`id_genero`))) */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-01 11:56:48
