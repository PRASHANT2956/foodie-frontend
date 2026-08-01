CREATE DATABASE IF NOT EXISTS foodie CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE foodie;

CREATE TABLE IF NOT EXISTS users (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    phone VARCHAR(30) DEFAULT NULL,
    email VARCHAR(190) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'customer',
    created_at DATETIME NOT NULL,
    updated_at DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS menu_items (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    category VARCHAR(50) NOT NULL,
    description TEXT DEFAULT NULL,
    price INT UNSIGNED NOT NULL,
    image_path VARCHAR(255) DEFAULT NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME NOT NULL,
    updated_at DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS bookings (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED DEFAULT NULL,
    name VARCHAR(120) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    email VARCHAR(190) NOT NULL,
    persons INT UNSIGNED NOT NULL,
    booking_date DATE NOT NULL,
    booking_time TIME NOT NULL,
    notes TEXT DEFAULT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    created_at DATETIME NOT NULL,
    CONSTRAINT fk_bookings_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS orders (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    subtotal INT UNSIGNED NOT NULL,
    tax INT UNSIGNED NOT NULL,
    delivery_charges INT UNSIGNED NOT NULL,
    total_amount INT UNSIGNED NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'placed',
    created_at DATETIME NOT NULL,
    CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS order_items (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    order_id INT UNSIGNED NOT NULL,
    item_name VARCHAR(150) NOT NULL,
    price INT UNSIGNED NOT NULL,
    quantity INT UNSIGNED NOT NULL,
    line_total INT UNSIGNED NOT NULL,
    CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

INSERT INTO menu_items (name, category, description, price, image_path, created_at) VALUES
('Farm Villa Pizza', 'pizza', 'The freshness of capsicum, tomatoes, with paneer and red paprika.', 195, 'images/f1.png', NOW()),
('Mcveggie Burger', 'burger', 'A classic veggie burger with a crisp patty and creamy sauces.', 150, 'images/f2.png', NOW()),
('Cheezy-7 Pizza', 'pizza', 'A rich blend of seven cheeses for the ultimate melt.', 235, 'images/f3.png', NOW()),
('French Fries', 'fries', 'Golden fries seasoned with a light salt finish.', 95, 'images/f4.png', NOW()),
('Pasta Alfredo', 'pasta', 'Creamy white sauce pasta with herbs and parmesan.', 180, 'images/f5.png', NOW()),
('Paneer Burger', 'burger', 'Grilled paneer burger with fresh vegetables.', 165, 'images/f6.png', NOW())
ON DUPLICATE KEY UPDATE name = VALUES(name);
