-- FertiShop database schema
-- Run this once against your PostgreSQL database before starting the server:
--   psql "$DATABASE_URL" -f schema.sql

CREATE TABLE IF NOT EXISTS users (
    user_id        SERIAL PRIMARY KEY,
    full_name      VARCHAR(150) NOT NULL,
    email          VARCHAR(150) UNIQUE NOT NULL,
    mobile         VARCHAR(20),
    password       VARCHAR(255) NOT NULL,
    created_at     TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
    product_id      SERIAL PRIMARY KEY,
    product_name    VARCHAR(150) NOT NULL,
    brand           VARCHAR(100),
    price           NUMERIC(10, 2) NOT NULL,
    original_price  NUMERIC(10, 2),
    weight_size     VARCHAR(50),
    image_url       TEXT,
    tags            VARCHAR(100),
    is_bestseller   BOOLEAN DEFAULT FALSE,
    is_new          BOOLEAN DEFAULT FALSE,
    created_at      TIMESTAMP DEFAULT NOW()
);

-- Sample rows so /api/products returns something immediately after deploy.
INSERT INTO products (product_name, brand, price, original_price, weight_size, image_url, tags, is_bestseller, is_new)
VALUES
    ('NPK 19-19-19', 'GrowMax', 650.00, 799.00, '5 kg', '', 'Chemical', TRUE, FALSE),
    ('Organic Compost', 'NatureFarm', 1200.00, 1499.00, '25 kg', '', 'Organic', TRUE, FALSE),
    ('Liquid Nitro Boost', 'AquaGrow', 480.00, 560.00, '1 L', '', 'Liquid', FALSE, TRUE),
    ('Granular Potash', 'SoilKing', 890.00, 990.00, '10 kg', '', 'Granular', FALSE, FALSE),
    ('Vermicompost Mix', 'BioBloom', 540.00, 620.00, '8 kg', '', 'Organic', FALSE, TRUE),
    ('DAP Fertilizer', 'CropShield', 1650.00, 1899.00, '50 kg', '', 'Chemical', FALSE, FALSE)
ON CONFLICT DO NOTHING;
