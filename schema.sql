-- ================================================
-- ArenaRush Database Schema
-- Run this ONLY if you want to manually create the DB
-- Spring Boot will auto-create tables via JPA
-- ================================================

CREATE DATABASE IF NOT EXISTS arenarush_db;
USE arenarush_db;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(15),
    role ENUM('USER', 'ADMIN') NOT NULL DEFAULT 'USER',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Sports table
CREATE TABLE IF NOT EXISTS sports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description VARCHAR(300),
    image_url VARCHAR(500),
    price_per_hour DOUBLE DEFAULT 400.0,
    total_slots INT DEFAULT 12,
    active BOOLEAN DEFAULT TRUE
);

-- Bookings table
CREATE TABLE IF NOT EXISTS bookings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    sport_id BIGINT NOT NULL,
    booking_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    amount DOUBLE DEFAULT 400.0,
    status ENUM('PENDING','CONFIRMED','CANCELLED','REFUNDED') DEFAULT 'PENDING',
    razorpay_order_id VARCHAR(100),
    razorpay_payment_id VARCHAR(100),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (sport_id) REFERENCES sports(id),
    UNIQUE KEY unique_slot (sport_id, booking_date, start_time)
);

-- Index for faster slot lookups
CREATE INDEX idx_bookings_slot ON bookings(sport_id, booking_date, start_time);
CREATE INDEX idx_bookings_user ON bookings(user_id);
