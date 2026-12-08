-- SangreConnect - base de datos para XAMPP (MySQL / MariaDB)
-- Cómo importar: abre http://localhost/phpmyadmin -> pestaña "Importar" -> elige este archivo -> Continuar.

CREATE DATABASE IF NOT EXISTS sangreconnect CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE sangreconnect;

DROP TABLE IF EXISTS avisos;
DROP TABLE IF EXISTS solicitudes;
DROP TABLE IF EXISTS donantes;
DROP TABLE IF EXISTS hospitales;
DROP TABLE IF EXISTS zonas;

CREATE TABLE zonas (
  id     INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(60) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE hospitales (
  id     INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL UNIQUE,
  zona   VARCHAR(60) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE donantes (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  nombre     VARCHAR(80) NOT NULL,
  nac        DATE NULL,
  tel        CHAR(10) NOT NULL UNIQUE,
  sangre     VARCHAR(3) NOT NULL,
  zona       VARCHAR(60) NOT NULL,
  dias       VARCHAR(40) NOT NULL DEFAULT '',
  hora       VARCHAR(40) NOT NULL DEFAULT '',
  privacidad TINYINT(1) NOT NULL DEFAULT 0,
  token      VARCHAR(40) NULL,
  creado     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE solicitudes (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  paciente    VARCHAR(80) NOT NULL,
  sangre      VARCHAR(3) NOT NULL,          -- '?' si no se sabe; el hospital lo confirma
  hospital_id INT NOT NULL,
  zona        VARCHAR(60) NOT NULL,
  cant        INT NOT NULL,
  urg         VARCHAR(10) NOT NULL,         -- ahora / hoy / pronto
  tel         CHAR(10) NOT NULL,
  estado      VARCHAR(12) NOT NULL DEFAULT 'pendiente',   -- pendiente / confirmada
  ampliado    TINYINT(1) NOT NULL DEFAULT 0,
  creado      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (hospital_id) REFERENCES hospitales(id)
) ENGINE=InnoDB;

CREATE TABLE avisos (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  solicitud_id INT NOT NULL,
  donante_id   INT NOT NULL,
  resp         VARCHAR(2) NULL,             -- si / no / NULL (sin responder)
  UNIQUE KEY uq_aviso (solicitud_id, donante_id),
  FOREIGN KEY (solicitud_id) REFERENCES solicitudes(id) ON DELETE CASCADE,
  FOREIGN KEY (donante_id)   REFERENCES donantes(id)    ON DELETE CASCADE
) ENGINE=InnoDB;

INSERT INTO zonas (nombre) VALUES ('Centro'), ('Zona Hotelera'), ('Puerto Juárez'), ('Alfredo V. Bonfil');

INSERT INTO hospitales (nombre, zona) VALUES
 ('Hospital General de Cancún Jesús Kumate Rodríguez', 'Centro'),
 ('IMSS Hospital General de Especialidades No. 17', 'Centro');

-- Donantes de ejemplo (para la demostración)
INSERT INTO donantes (nombre, tel, sangre, zona, dias, hora, privacidad) VALUES
 ('Luis Martínez', '9980000001', 'O+', 'Centro', 'Lun,Mié', 'Mañana (8 am a 12 pm)', 1),
 ('Carla Ruiz',    '9980000002', 'A+', 'Zona Hotelera', 'Mar,Jue', 'Tarde (12 a 4 pm)', 1),
 ('Pedro Sosa',    '9980000003', 'O-', 'Puerto Juárez', 'Sáb,Dom', 'Mañana (8 am a 12 pm)', 1),
 ('Ana Torres',    '9980000004', 'B+', 'Alfredo V. Bonfil', 'Vie', 'Noche (4 a 8 pm)', 1);
