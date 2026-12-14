PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS menu_items;
DROP TABLE IF EXISTS branches;
DROP TABLE IF EXISTS merchants;

CREATE TABLE merchants (
    merchant_id    INTEGER PRIMARY KEY,
    merchant_code  TEXT NOT NULL UNIQUE,
    name           TEXT NOT NULL
);

CREATE TABLE branches (
    branch_id    INTEGER PRIMARY KEY,
    merchant_id  INTEGER NOT NULL,
    branch_code  TEXT NOT NULL UNIQUE,
    name         TEXT NOT NULL,
    city         TEXT NOT NULL,
    is_active    INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
    FOREIGN KEY (merchant_id) REFERENCES merchants (merchant_id) ON DELETE RESTRICT
);

CREATE TABLE menu_items (
    item_id      INTEGER PRIMARY KEY,
    category     TEXT NOT NULL,
    name         TEXT NOT NULL,
    description  TEXT,
    image        TEXT NOT NULL DEFAULT '',
    price        INTEGER NOT NULL CHECK (price >= 0)
);

CREATE TABLE orders (
    order_id       INTEGER PRIMARY KEY AUTOINCREMENT,
    branch_id      INTEGER NOT NULL,
    customer_name  TEXT NOT NULL,
    phone          TEXT NOT NULL,
    order_status   TEXT NOT NULL DEFAULT 'placed'
                   CHECK (order_status IN ('placed', 'preparing', 'ready', 'completed', 'cancelled')),
    total_amount   INTEGER NOT NULL CHECK (total_amount >= 0),
    created_at     TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at     TEXT,
    FOREIGN KEY (branch_id) REFERENCES branches (branch_id) ON DELETE RESTRICT
);

CREATE TABLE order_items (
    order_item_id  INTEGER PRIMARY KEY,
    order_id       INTEGER NOT NULL,
    item_id        INTEGER NOT NULL,
    item_name      TEXT NOT NULL,
    unit_price     INTEGER NOT NULL CHECK (unit_price >= 0),
    quantity       INTEGER NOT NULL CHECK (quantity > 0),
    FOREIGN KEY (order_id) REFERENCES orders (order_id) ON DELETE CASCADE,
    FOREIGN KEY (item_id)  REFERENCES menu_items (item_id) ON DELETE RESTRICT
);

CREATE INDEX idx_orders_branch_status ON orders (branch_id, order_status);


INSERT INTO sqlite_sequence (name, seq) VALUES ('orders', 1000);