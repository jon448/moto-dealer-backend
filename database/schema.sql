CREATE DATABASE IF NOT EXISTS moto_dealer
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE moto_dealer;

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(254) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS motors (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(150) NOT NULL,
  brand VARCHAR(100) NOT NULL,
  year SMALLINT UNSIGNED NOT NULL,
  price DECIMAL(14, 2) NOT NULL,
  description TEXT NOT NULL,
  image TEXT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_motors_brand_name (brand, name),
  INDEX idx_motors_brand (brand),
  INDEX idx_motors_year (year)
) ENGINE=InnoDB
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
