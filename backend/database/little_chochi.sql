/*M!999999\- enable the sandbox mode */ 
-- MariaDB dump 10.19  Distrib 10.11.16-MariaDB, for Win64 (AMD64)
--
-- Host: localhost    Database: little_chochi
-- ------------------------------------------------------
-- Server version	10.11.16-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `little_chochi`
--

/*!40000 DROP DATABASE IF EXISTS `little_chochi`*/;

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `little_chochi` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */;

USE `little_chochi`;

--
-- Table structure for table `categorias`
--

DROP TABLE IF EXISTS `categorias`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `categorias` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  `slug` varchar(120) NOT NULL,
  `descripcion` varchar(500) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_categorias_slug` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categorias`
--

LOCK TABLES `categorias` WRITE;
/*!40000 ALTER TABLE `categorias` DISABLE KEYS */;
INSERT INTO `categorias` VALUES
(1,'Ropa de bebé','ropa-de-bebe','Prendas tejidas y confeccionadas a mano'),
(2,'Accesorios','accesorios','Complementos y accesorios para bebés'),
(3,'Juguetes','juguetes','Juguetes artesanales y de apego'),
(4,'Decoración','decoracion','Decoración para el cuarto del bebé');
/*!40000 ALTER TABLE `categorias` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `identidades_sociales`
--

DROP TABLE IF EXISTS `identidades_sociales`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `identidades_sociales` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `usuario_id` int(10) unsigned NOT NULL,
  `proveedor` varchar(50) NOT NULL,
  `social_id` varchar(190) NOT NULL,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_social_proveedor_id` (`proveedor`,`social_id`),
  KEY `idx_identidades_usuario` (`usuario_id`),
  CONSTRAINT `fk_identidad_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `identidades_sociales`
--

LOCK TABLES `identidades_sociales` WRITE;
/*!40000 ALTER TABLE `identidades_sociales` DISABLE KEYS */;
/*!40000 ALTER TABLE `identidades_sociales` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mensajes_contacto`
--

DROP TABLE IF EXISTS `mensajes_contacto`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `mensajes_contacto` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  `email` varchar(190) NOT NULL,
  `asunto` varchar(200) NOT NULL,
  `mensaje` text NOT NULL,
  `respuesta` text DEFAULT NULL,
  `respuesta_usuario` text DEFAULT NULL,
  `estado` varchar(20) NOT NULL DEFAULT 'nueva',
  `producto_id` int(10) unsigned DEFAULT NULL,
  `usuario_id` int(10) unsigned DEFAULT NULL,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_contacto_producto` (`producto_id`),
  KEY `idx_contacto_usuario` (`usuario_id`),
  KEY `idx_contacto_estado` (`estado`),
  CONSTRAINT `fk_contacto_producto` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_contacto_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mensajes_contacto`
--

LOCK TABLES `mensajes_contacto` WRITE;
/*!40000 ALTER TABLE `mensajes_contacto` DISABLE KEYS */;
INSERT INTO `mensajes_contacto` VALUES
(1,'Anónimo','anon@test.com','Consulta mayorista','¿Venden por mayor?',NULL,NULL,'nueva',1,NULL,'2026-11-30 00:57:28'),
(2,'Cliente Test','cliente@test.com','Consulta mayorista x3','Quiero saber precios por mayor','Hola! Te paso la lista de precios mayoristas.','Gracias! Tengo otra duda: ¿hacen envíos?','nueva',NULL,2,'2026-11-30 02:23:16'),
(3,'Administradora','admin@littlechochi.com','PRUEBA AUTO-REFRESH 1796252480526','test polling auto-refresh',NULL,NULL,'nueva',NULL,1,'2026-12-02 23:01:20');
/*!40000 ALTER TABLE `mensajes_contacto` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pedido_items`
--

DROP TABLE IF EXISTS `pedido_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `pedido_items` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `pedido_id` int(10) unsigned NOT NULL,
  `producto_id` int(10) unsigned NOT NULL,
  `cantidad` int(10) unsigned NOT NULL DEFAULT 1,
  `precio_unitario` decimal(12,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_items_pedido` (`pedido_id`),
  KEY `idx_items_producto` (`producto_id`),
  CONSTRAINT `fk_item_pedido` FOREIGN KEY (`pedido_id`) REFERENCES `pedidos` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_item_producto` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pedido_items`
--

LOCK TABLES `pedido_items` WRITE;
/*!40000 ALTER TABLE `pedido_items` DISABLE KEYS */;
INSERT INTO `pedido_items` VALUES
(1,1,1,2,4500.00),
(2,1,2,1,18500.00);
/*!40000 ALTER TABLE `pedido_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pedidos`
--

DROP TABLE IF EXISTS `pedidos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `pedidos` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `usuario_id` int(10) unsigned NOT NULL,
  `total` decimal(12,2) NOT NULL DEFAULT 0.00,
  `estado` varchar(20) NOT NULL DEFAULT 'confirmado',
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_pedidos_usuario` (`usuario_id`),
  CONSTRAINT `fk_pedido_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pedidos`
--

LOCK TABLES `pedidos` WRITE;
/*!40000 ALTER TABLE `pedidos` DISABLE KEYS */;
INSERT INTO `pedidos` VALUES
(1,2,27500.00,'confirmado','2026-11-30 00:57:28');
/*!40000 ALTER TABLE `pedidos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `productos`
--

DROP TABLE IF EXISTS `productos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `productos` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `nombre` varchar(150) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `precio` decimal(12,2) NOT NULL,
  `stock` int(10) unsigned NOT NULL DEFAULT 0,
  `imagen_url` varchar(500) DEFAULT NULL,
  `disponible` tinyint(1) NOT NULL DEFAULT 1,
  `es_ejemplo` tinyint(1) NOT NULL DEFAULT 0,
  `categoria_id` int(10) unsigned NOT NULL,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp(),
  `actualizado_en` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_productos_categoria` (`categoria_id`),
  CONSTRAINT `fk_producto_categoria` FOREIGN KEY (`categoria_id`) REFERENCES `categorias` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `productos`
--

LOCK TABLES `productos` WRITE;
/*!40000 ALTER TABLE `productos` DISABLE KEYS */;
INSERT INTO `productos` VALUES
(1,'Babero artesanal de algodón','Babero reversible de algodón peinado, con broche ajustable y estampado a mano. Producto de ejemplo.',4500.00,20,'https://picsum.photos/seed/chochi-babero/600/600',1,1,2,'2026-11-30 00:54:47','2026-11-30 00:57:28'),
(2,'Manta tejida a crochet','Manta suave tejida a mano en tonos pastel, ideal para cuna o cochecito. Producto de ejemplo.',18500.00,4,'https://picsum.photos/seed/chochi-manta/600/600',1,1,1,'2026-11-30 00:54:47','2026-11-30 00:57:28'),
(3,'Sonajero de apego','Sonajero de algodón orgánico con relleno hipoalergénico. Producto de ejemplo.',6200.00,9,'https://picsum.photos/seed/chochi-sonajero/600/600',1,1,3,'2026-11-30 00:54:47','2026-11-30 00:54:47'),
(4,'Guirnalda decorativa','Guirnalda de tela para decorar el cuarto del bebé, con banderines lavables. Producto de ejemplo.',3900.00,15,'https://picsum.photos/seed/chochi-guirnalda/600/600',1,1,4,'2026-11-30 00:54:47','2026-11-30 00:54:47'),
(5,'Gorrito tejido recién nacido','Gorrito de lana merino extra suave para recién nacidos. Producto de ejemplo.',5300.00,7,'https://picsum.photos/seed/chochi-gorrito/600/600',1,1,1,'2026-11-30 00:54:47','2026-11-30 00:54:47'),
(6,'Cojín nube para lactancia','Cojín con forma de nube para acompañar la lactancia y el descanso. Producto de ejemplo.',12400.00,8,'https://picsum.photos/seed/chochi-nube/600/600',1,1,4,'2026-11-30 00:54:47','2026-11-30 02:11:47');
/*!40000 ALTER TABLE `productos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `refresh_tokens`
--

DROP TABLE IF EXISTS `refresh_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `refresh_tokens` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `usuario_id` int(10) unsigned NOT NULL,
  `token_hash` varchar(128) NOT NULL,
  `expires_at` datetime NOT NULL,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_refresh_hash` (`token_hash`),
  KEY `idx_refresh_usuario` (`usuario_id`),
  CONSTRAINT `fk_refresh_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=26 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `refresh_tokens`
--

LOCK TABLES `refresh_tokens` WRITE;
/*!40000 ALTER TABLE `refresh_tokens` DISABLE KEYS */;
INSERT INTO `refresh_tokens` VALUES
(1,1,'66ce662ce7337350bc744a911f39cd926a5c19c6390d2074fea1940dc52ba3c6','2026-12-07 00:57:28','2026-11-30 00:57:28'),
(2,2,'bd6dd09dd639980254ec1b815525dce8eb6d0b8a2f4bc12c22c9a62e3e4903e3','2026-12-07 00:57:28','2026-11-30 00:57:28'),
(4,1,'ad075cd12b17ad5897be9a309b36474a1c25579496aec401f1139b0a996d39ee','2026-12-07 02:23:16','2026-11-30 02:23:16'),
(5,2,'51ae6825502f2b88b425e17591660efa59ecdbf64cbb2a16d67664256e60e0a7','2026-12-07 02:23:16','2026-11-30 02:23:16'),
(6,1,'f8fdfbf2828d66bf7aae7cb920673f1ba3afa645b1a7f089618f59336a7da994','2026-12-07 02:23:43','2026-11-30 02:23:43'),
(7,1,'65f992c2745090b24413e067d8dc1e34400f11b5a79149a5c0acf6cbd99bce77','2026-12-07 02:23:47','2026-11-30 02:23:47'),
(8,1,'082b3f6cb6507a3f324ef41e60eb376d70e080289ed056321fcdf216dd66cc1b','2026-12-07 02:24:47','2026-11-30 02:24:47'),
(10,2,'9cecf4df4e50ff77036ce183e3da82cb47489ebba63308eead089eebe0394734','2026-12-09 21:48:43','2026-12-02 21:48:43'),
(11,3,'6dde62cdd28e5a851ff20c552b12d15074cde3a7b85b288903ef625ee04d976e','2026-12-09 22:42:12','2026-12-02 22:42:12'),
(14,6,'ad52b7a9f5b80062cb7825271ee68e8c6a902bef2d1f26759d69770bdd1b677f','2026-12-09 22:45:33','2026-12-02 22:45:33'),
(17,7,'f329eff6ff0a8eaa77ac36aaa937eac86e5bea3796af1f80bc5264b2355f1ba3','2026-12-09 22:47:01','2026-12-02 22:47:01'),
(18,7,'d308e77786920316433afa20913baff90f5a839401ffd15565ebd48851316375','2026-12-09 22:47:01','2026-12-02 22:47:01'),
(19,7,'ca7da745acd896f508d780bb47dd85168768708aca08ca231b48db2bf0393066','2026-12-09 22:47:01','2026-12-02 22:47:01'),
(20,1,'23489021f1bbabd9eb7fcf1d2c4fb2d680e7b6d4d259f061e6aefbff503d60fa','2026-12-09 22:59:22','2026-12-02 22:59:22'),
(22,8,'3c8871f974ba77667d87dff14bddf5014ce0f1897f1e5eb3986fe2715b75c88c','2026-12-09 23:09:21','2026-12-02 23:09:21'),
(23,8,'c96bc3d612a003d2911799c227388ab518956a957a917c49302ecbf12ead6570','2026-12-09 23:09:22','2026-12-02 23:09:22'),
(24,9,'07a5bd33743898b719f688b4a97664aa8d5635bf065ac41613a52475bf512a7c','2026-12-09 23:29:11','2026-12-02 23:29:11'),
(25,1,'3048bc9b90563d8a78060fa6278e3c3366d18bfa1ef8c676103b73e5baf473e7','2026-12-09 23:37:44','2026-12-02 23:37:44');
/*!40000 ALTER TABLE `refresh_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `roles`
--

DROP TABLE IF EXISTS `roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `roles` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `nombre` varchar(50) NOT NULL,
  `descripcion` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_roles_nombre` (`nombre`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roles`
--

LOCK TABLES `roles` WRITE;
/*!40000 ALTER TABLE `roles` DISABLE KEYS */;
INSERT INTO `roles` VALUES
(1,'admin','Acceso total: gestiona usuarios y productos'),
(2,'editor','Gestiona productos y categorías'),
(3,'cliente','Cliente de la tienda: solo gestiona sus propios datos');
/*!40000 ALTER TABLE `roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuarios`
--

DROP TABLE IF EXISTS `usuarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuarios` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  `email` varchar(190) NOT NULL,
  `password_hash` varchar(255) DEFAULT NULL,
  `reset_token` varchar(120) DEFAULT NULL,
  `reset_expira` datetime DEFAULT NULL,
  `rol_id` int(10) unsigned NOT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp(),
  `actualizado_en` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_usuarios_email` (`email`),
  KEY `idx_usuarios_rol` (`rol_id`),
  CONSTRAINT `fk_usuarios_rol` FOREIGN KEY (`rol_id`) REFERENCES `roles` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuarios`
--

LOCK TABLES `usuarios` WRITE;
/*!40000 ALTER TABLE `usuarios` DISABLE KEYS */;
INSERT INTO `usuarios` VALUES
(1,'Administradora','admin@littlechochi.com','$2a$10$h5ZiCQSCedmRtYb4v0MmteDv5OjGSftqtT0F6Bfcgs96yO7Gj6jVG','448ae96f6296ccd4c03d755a4b6b6c4435ac8cd980b219df3121631338191f80','2026-12-02 22:48:43',1,1,'2026-11-30 00:54:47','2026-12-02 21:48:43'),
(2,'Cliente Test','cliente@test.com','$2a$10$AmAcgq7NJSW79mcvcR9dv.uT9NS9mKf18NOs0oEW0joTIFk7Rqhd.',NULL,NULL,3,1,'2026-11-30 00:57:28','2026-11-30 00:57:28'),
(3,'Prueba Reset','prueba.reset1796251331672@test.com','$2a$10$rVJQJV589jhc3N8D2qonTO0DivLI3UwppCE.s.o3y4Km9qBy6CviS',NULL,NULL,3,1,'2026-12-02 22:42:12','2026-12-02 22:42:12'),
(6,'P2','prueba2.reset1796251533149@test.com','$2a$10$/MDRbaz.GnKkUP3RsUOPEOhlf.Uc.Mx1glIk1SsOXP2L/5lLgQphK',NULL,NULL,3,1,'2026-12-02 22:45:33','2026-12-02 22:45:33'),
(7,'P2','prueba2.reset1796251621125@test.com','$2a$10$/4kjOOWy5vofY8m51FXhheyZGRRpNBal7tmsEETgqIKjg4j8D6yza',NULL,NULL,3,1,'2026-12-02 22:47:01','2026-12-02 22:47:01'),
(8,'FixTest','fix.test1796252961001@test.com','$2a$10$Cy62K7YLXmBa5SsIrt15TuZkhKbzcsi1F.lVJ7iiThWrp6aI9EECu',NULL,NULL,3,1,'2026-12-02 23:09:21','2026-12-02 23:09:22'),
(9,'Ezequiel','ezequielquilogran@gmail.com','$2a$10$All73xHfs/NcUUjnnLDGZewoJThkUNgXAlLbaIHhOdbugzX4NV6zq','976c6e12e107ffa7026bc4814b556485803dddaa4fccd25b3bdd697f9b24cd6c','2026-12-02 21:38:46',3,1,'2026-12-02 23:29:11','2026-12-02 23:38:46');
/*!40000 ALTER TABLE `usuarios` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-03 22:21:11
