-- Clear existing data
TRUNCATE TABLE corrections, basket_items, scans, product_aliases, products CASCADE;

-- Insert 15 Core Products
INSERT INTO products (name, brand, pack_size_value, pack_size_unit, barcode, price_inr) VALUES
('Amul Taaza Toned Milk', 'Amul', 500, 'ml', '8901160200123', 27.00),
('Heritage Toned Milk', 'Heritage', 500, 'ml', '8901626100456', 26.00),
('Tata Salt Iodised', 'Tata', 1, 'kg', '8901725180012', 28.00),
('Aashirvaad Superior MP Atta', 'Aashirvaad', 5, 'kg', '8901725181234', 245.00),
('India Gate Basmati Rice', 'India Gate', 1, 'kg', '8901626105678', 120.00),
('Saffola Gold Refined Oil', 'Saffola', 1, 'litre', '8901626109876', 165.00),
('Maggi 2-Minute Noodles Masala', 'Maggi', 70, 'g', '8901058001234', 14.00),
('Britannia Good Day Butter Cookies', 'Britannia', 100, 'g', '8901063001234', 30.00),
('Parle-G Gold Biscuits', 'Parle', 200, 'g', '8901626103456', 40.00),
('Nestle Everyday Dairy Whitener', 'Nestle', 400, 'g', '8901058005678', 115.00),
('Sunfeast Dark Fantasy Choco Fills', 'Sunfeast', 300, 'g', '8901725185678', 90.00),
('Haldiram Aloo Bhujia', 'Haldiram', 200, 'g', '8901626107890', 65.00),
('Patanjali Dant Kanti Toothpaste', 'Patanjali', 100, 'g', '8901626108901', 60.00),
('Surf Excel Matic Liquid', 'Surf Excel', 1, 'litre', '8901058009012', 220.00),
('Colgate Strong Teeth Toothpaste', 'Colgate', 150, 'g', '8901063005678', 75.00);

-- Insert Aliases for Amul Milk
INSERT INTO product_aliases (product_id, alias_text, language, source, usage_count)
SELECT id, 'Amul Taaza Milk', 'en', 'seed', 0 FROM products WHERE name = 'Amul Taaza Toned Milk';

INSERT INTO product_aliases (product_id, alias_text, language, source, usage_count)
SELECT id, 'Amul doodh', 'hi', 'seed', 0 FROM products WHERE name = 'Amul Taaza Toned Milk';

INSERT INTO product_aliases (product_id, alias_text, language, source, usage_count)
SELECT id, 'Amul paalu', 'te', 'seed', 0 FROM products WHERE name = 'Amul Taaza Toned Milk';

INSERT INTO product_aliases (product_id, alias_text, language, source, usage_count)
SELECT id, 'Amul paal', 'ta', 'seed', 0 FROM products WHERE name = 'Amul Taaza Toned Milk';

-- Insert Aliases for Tata Salt
INSERT INTO product_aliases (product_id, alias_text, language, source, usage_count)
SELECT id, 'Tata namak', 'hi', 'seed', 0 FROM products WHERE name = 'Tata Salt Iodised';

INSERT INTO product_aliases (product_id, alias_text, language, source, usage_count)
SELECT id, 'Tata uppu', 'te', 'seed', 0 FROM products WHERE name = 'Tata Salt Iodised';

INSERT INTO product_aliases (product_id, alias_text, language, source, usage_count)
SELECT id, 'Tata uppu', 'ta', 'seed', 0 FROM products WHERE name = 'Tata Salt Iodised';

-- Insert Aliases for Aashirvaad Atta
INSERT INTO product_aliases (product_id, alias_text, language, source, usage_count)
SELECT id, 'Aashirvaad atta', 'hi', 'seed', 0 FROM products WHERE name = 'Aashirvaad Superior MP Atta';

INSERT INTO product_aliases (product_id, alias_text, language, source, usage_count)
SELECT id, 'Aashirvaad pindi', 'te', 'seed', 0 FROM products WHERE name = 'Aashirvaad Superior MP Atta';

INSERT INTO product_aliases (product_id, alias_text, language, source, usage_count)
SELECT id, 'Aashirvaad maavu', 'ta', 'seed', 0 FROM products WHERE name = 'Aashirvaad Superior MP Atta';

-- Insert Aliases for Maggi
INSERT INTO product_aliases (product_id, alias_text, language, source, usage_count)
SELECT id, 'Maggi noodles', 'en', 'seed', 0 FROM products WHERE name = 'Maggi 2-Minute Noodles Masala';

INSERT INTO product_aliases (product_id, alias_text, language, source, usage_count)
SELECT id, 'Maggi', 'hi', 'seed', 0 FROM products WHERE name = 'Maggi 2-Minute Noodles Masala';

-- Insert Aliases for Rice
INSERT INTO product_aliases (product_id, alias_text, language, source, usage_count)
SELECT id, 'Rice', 'en', 'seed', 0 FROM products WHERE name = 'India Gate Basmati Rice';

INSERT INTO product_aliases (product_id, alias_text, language, source, usage_count)
SELECT id, 'Chawal', 'hi', 'seed', 0 FROM products WHERE name = 'India Gate Basmati Rice';

INSERT INTO product_aliases (product_id, alias_text, language, source, usage_count)
SELECT id, 'Biyyam', 'te', 'seed', 0 FROM products WHERE name = 'India Gate Basmati Rice';

INSERT INTO product_aliases (product_id, alias_text, language, source, usage_count)
SELECT id, 'Arisi', 'ta', 'seed', 0 FROM products WHERE name = 'India Gate Basmati Rice';