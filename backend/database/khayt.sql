-- ============================================================
-- قاعدة بيانات متجر خيط (Khayt)
-- ============================================================

CREATE DATABASE IF NOT EXISTS Khayt CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE Khayt;

CREATE TABLE IF NOT EXISTS User_Account (
    user_id INT AUTO_INCREMENT,
    fname VARCHAR(50) NOT NULL,
    lname VARCHAR(50) NOT NULL,
    Email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    PRIMARY KEY (user_id)
);

CREATE TABLE IF NOT EXISTS Role (
    role_id INT AUTO_INCREMENT,
    role_name VARCHAR(50) NOT NULL UNIQUE,
    PRIMARY KEY (role_id)
);

CREATE TABLE IF NOT EXISTS Category (
    category_id INT AUTO_INCREMENT,
    category_name VARCHAR(100) NOT NULL UNIQUE,
    PRIMARY KEY (category_id)
);

CREATE TABLE IF NOT EXISTS Admin (
    admin_id INT AUTO_INCREMENT,
    user_id INT NOT NULL UNIQUE,
    PRIMARY KEY (admin_id),
    FOREIGN KEY (user_id) REFERENCES User_Account(user_id)
);

CREATE TABLE IF NOT EXISTS Customer (
    customer_id INT AUTO_INCREMENT,
    user_id INT NOT NULL UNIQUE,
    city VARCHAR(50),
    street VARCHAR(100),
    PRIMARY KEY (customer_id),
    FOREIGN KEY (user_id) REFERENCES User_Account(user_id)
);

CREATE TABLE IF NOT EXISTS Product (
    product_id INT AUTO_INCREMENT,
    price DECIMAL(10,2) NOT NULL,
    description VARCHAR(255),
    category_id INT NOT NULL,
    PRIMARY KEY (product_id),
    FOREIGN KEY (category_id) REFERENCES Category(category_id),
    CHECK (price >= 0)
);

CREATE TABLE IF NOT EXISTS User_Role (
    user_id INT NOT NULL,
    role_id INT NOT NULL,
    Start DATE,
    End DATE,
    PRIMARY KEY (user_id, role_id),
    FOREIGN KEY (user_id) REFERENCES User_Account(user_id),
    FOREIGN KEY (role_id) REFERENCES Role(role_id),
    CHECK (End IS NULL OR Start IS NULL OR End >= Start)
);

CREATE TABLE IF NOT EXISTS Orders (
    order_id INT AUTO_INCREMENT,
    customer_id INT NOT NULL,
    order_date DATE NOT NULL,
    shipping VARCHAR(255) NOT NULL,
    PRIMARY KEY (order_id),
    FOREIGN KEY (customer_id) REFERENCES Customer(customer_id)
);

CREATE TABLE IF NOT EXISTS Order_Details (
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    PRIMARY KEY (order_id, product_id),
    FOREIGN KEY (order_id) REFERENCES Orders(order_id),
    FOREIGN KEY (product_id) REFERENCES Product(product_id),
    CHECK (quantity > 0),
    CHECK (unit_price >= 0)
);

-- ============================================================
-- بيانات أولية اختيارية (الأدوار + حسابات تجريبية)
-- ============================================================
INSERT IGNORE INTO Role (role_name) VALUES ('admin'), ('customer');
