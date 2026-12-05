-- ============================================================================
-- Alexandria Bookshop Automation System - MySQL Schema Reference Script
-- Compatible with MySQL 8.0+ and MariaDB 10.6+
-- ============================================================================

CREATE DATABASE IF NOT EXISTS alexandria_bookshop
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE alexandria_bookshop;

CREATE TABLE IF NOT EXISTS categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(80) NOT NULL UNIQUE,
    description VARCHAR(500)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS books (
    id VARCHAR(64) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255) NOT NULL,
    isbn VARCHAR(32) NOT NULL UNIQUE,
    price DECIMAL(10, 2) NOT NULL,
    original_price DECIMAL(10, 2),
    category_id BIGINT NOT NULL,
    cover VARCHAR(500),
    rating DOUBLE NOT NULL DEFAULT 5.0,
    review_count INT NOT NULL DEFAULT 0,
    stock INT NOT NULL DEFAULT 0,
    low_stock_threshold INT NOT NULL DEFAULT 3,
    description TEXT,
    synopsis TEXT,
    sample_excerpt TEXT,
    publisher VARCHAR(255),
    format VARCHAR(64) NOT NULL DEFAULT 'Hardcover',
    featured BOOLEAN NOT NULL DEFAULT FALSE,
    bestseller BOOLEAN NOT NULL DEFAULT FALSE,
    new_release BOOLEAN NOT NULL DEFAULT FALSE,
    shelf_location VARCHAR(120) NOT NULL,
    supplier_cost DECIMAL(10, 2) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_books_category FOREIGN KEY (category_id) REFERENCES categories(id),
    INDEX idx_books_title (title),
    INDEX idx_books_author (author),
    INDEX idx_books_stock (stock)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS customers (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(180) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    avatar VARCHAR(500),
    phone VARCHAR(40),
    address VARCHAR(300),
    city VARCHAR(100),
    zip_code VARCHAR(20),
    bio TEXT,
    favorite_genres VARCHAR(500),
    reading_goal INT DEFAULT 25,
    membership_credits DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    joined_date VARCHAR(64),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_customers_email (email)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS employees (
    id VARCHAR(64) PRIMARY KEY,
    employee_role VARCHAR(32) NOT NULL,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(180) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    avatar VARCHAR(500),
    phone VARCHAR(40),
    staff_title VARCHAR(150),
    vendor_company VARCHAR(255),
    joined_date VARCHAR(64),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_employees_email (email),
    INDEX idx_employees_role (employee_role)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS orders (
    id VARCHAR(64) PRIMARY KEY,
    invoice_number VARCHAR(64) NOT NULL UNIQUE,
    customer_id VARCHAR(64),
    customer_name VARCHAR(150) NOT NULL,
    customer_email VARCHAR(180) NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    credits_used DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    tax DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    total DECIMAL(10, 2) NOT NULL,
    credits_earned DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    status VARCHAR(40) NOT NULL,
    handled_by_role VARCHAR(64) NOT NULL,
    handled_by_employee_id VARCHAR(64),
    created_at_label VARCHAR(64),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_orders_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL,
    CONSTRAINT fk_orders_employee FOREIGN KEY (handled_by_employee_id) REFERENCES employees(id) ON DELETE SET NULL,
    INDEX idx_orders_customer (customer_id),
    INDEX idx_orders_created_at (created_at),
    INDEX idx_orders_status (status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS order_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id VARCHAR(64) NOT NULL,
    book_id VARCHAR(64) NOT NULL,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255) NOT NULL,
    isbn VARCHAR(32) NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    quantity INT NOT NULL,
    line_total DECIMAL(10, 2) NOT NULL,
    CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    CONSTRAINT fk_order_items_book FOREIGN KEY (book_id) REFERENCES books(id),
    INDEX idx_order_items_book (book_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS payments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id VARCHAR(64) NOT NULL UNIQUE,
    payment_method VARCHAR(40) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(32) NOT NULL,
    transaction_reference VARCHAR(120) NOT NULL UNIQUE,
    payment_details VARCHAR(255),
    processed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_payments_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS inventory_transactions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    book_id VARCHAR(64) NOT NULL,
    transaction_type VARCHAR(40) NOT NULL,
    quantity_delta INT NOT NULL,
    previous_stock INT NOT NULL,
    new_stock INT NOT NULL,
    reference_id VARCHAR(64),
    notes VARCHAR(500),
    performed_by VARCHAR(120),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_inv_tx_book FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
    INDEX idx_inv_tx_book (book_id),
    INDEX idx_inv_tx_created_at (created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS customer_demands (
    id VARCHAR(64) PRIMARY KEY,
    customer_id VARCHAR(64) NOT NULL,
    customer_name VARCHAR(150) NOT NULL,
    customer_email VARCHAR(180) NOT NULL,
    customer_phone VARCHAR(40),
    book_title VARCHAR(255) NOT NULL,
    book_author VARCHAR(255) NOT NULL,
    isbn VARCHAR(32),
    genre VARCHAR(80),
    notes TEXT,
    urgency VARCHAR(40) NOT NULL,
    status VARCHAR(64) NOT NULL,
    vendor_po_number VARCHAR(64),
    created_at_label VARCHAR(64),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS vendor_orders (
    id VARCHAR(64) PRIMARY KEY,
    order_number VARCHAR(64) NOT NULL UNIQUE,
    placed_by_role VARCHAR(32) NOT NULL,
    placed_by_name VARCHAR(150) NOT NULL,
    placed_by_id VARCHAR(64) NOT NULL,
    vendor_id VARCHAR(64) NOT NULL,
    vendor_company VARCHAR(255) NOT NULL,
    total_quantity INT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(64) NOT NULL,
    priority VARCHAR(40) NOT NULL,
    order_date VARCHAR(32) NOT NULL,
    expected_delivery_date VARCHAR(32),
    confirmed_date VARCHAR(32),
    dispatch_date VARCHAR(32),
    delivered_date VARCHAR(32),
    carrier VARCHAR(120),
    tracking_number VARCHAR(120),
    notes TEXT,
    vendor_notes TEXT,
    linked_demand_id VARCHAR(64)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS vendor_order_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    vendor_order_id VARCHAR(64) NOT NULL,
    book_id VARCHAR(64) NOT NULL,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255) NOT NULL,
    isbn VARCHAR(32) NOT NULL,
    quantity INT NOT NULL,
    unit_wholesale_price DECIMAL(10, 2) NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    CONSTRAINT fk_vo_items_order FOREIGN KEY (vendor_order_id) REFERENCES vendor_orders(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS supply_shipments (
    id VARCHAR(64) PRIMARY KEY,
    vendor_id VARCHAR(64) NOT NULL,
    vendor_company VARCHAR(255) NOT NULL,
    total_wholesale_value DECIMAL(10, 2) NOT NULL,
    status VARCHAR(64) NOT NULL,
    tracking_number VARCHAR(120) NOT NULL,
    carrier VARCHAR(120),
    dispatch_date VARCHAR(64) NOT NULL,
    estimated_delivery_date VARCHAR(64),
    received_date VARCHAR(64),
    notes TEXT,
    purchase_order_id VARCHAR(64)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS supply_shipment_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    shipment_id VARCHAR(64) NOT NULL,
    book_id VARCHAR(64) NOT NULL,
    book_title VARCHAR(255) NOT NULL,
    isbn VARCHAR(32) NOT NULL,
    quantity INT NOT NULL,
    unit_wholesale_cost DECIMAL(10, 2) NOT NULL,
    CONSTRAINT fk_ship_items_ship FOREIGN KEY (shipment_id) REFERENCES supply_shipments(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS reviews (
    id VARCHAR(64) PRIMARY KEY,
    book_id VARCHAR(64),
    book_title VARCHAR(255),
    customer_id VARCHAR(64) NOT NULL,
    customer_name VARCHAR(150) NOT NULL,
    rating INT NOT NULL,
    comment TEXT NOT NULL,
    verified_purchase BOOLEAN NOT NULL DEFAULT TRUE,
    created_at_label VARCHAR(64) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
