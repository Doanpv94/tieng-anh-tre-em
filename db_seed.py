import sqlite3

db = sqlite3.connect('brain.db')
c = db.cursor()

# Insert 3 products
products_data = [
    ('Khóa Tiếng Anh Mầm Non (1 Năm)', 'service', 1500000.0, 'Khóa học 1 năm cho bé 5-6 tuổi', None),
    ('Bộ Flashcard Tiếng Anh', 'physical', 150000.0, 'Bộ 500 thẻ flashcard học từ vựng', 100),
    ('Giáo trình Ebook Tiếng Anh', 'digital', 50000.0, 'Sách điện tử file PDF', None)
]
c.executemany("INSERT INTO products (name, type, price, description, quantity) VALUES (?, ?, ?, ?, ?)", products_data)

# Insert 3 customers
customers_data = [
    ('Nguyễn Văn A', '0901234567', 'zalo_0901234567', '2026-06-10'),
    ('Trần Thị B', '0912345678', 'zalo_0912345678', '2026-06-11'),
    ('Lê Văn C', '0987654321', 'zalo_0987654321', '2026-06-12')
]
c.executemany("INSERT INTO customers (name, phone, zalo, registration_date) VALUES (?, ?, ?, ?)", customers_data)

# Insert 2 orders
orders_data = [
    (1, 1, 1500000.0, 'Completed', '2026-06-11'),
    (2, 2, 150000.0, 'Pending', '2026-06-12')
]
c.executemany("INSERT INTO orders (customer_id, product_id, amount, status, purchase_date) VALUES (?, ?, ?, ?, ?)", orders_data)

db.commit()

# Query and print out to verify
print("--- Table: products ---")
for row in c.execute("SELECT * FROM products").fetchall():
    print(row)

print("\n--- Table: customers ---")
for row in c.execute("SELECT * FROM customers").fetchall():
    print(row)

print("\n--- Table: orders ---")
for row in c.execute("SELECT * FROM orders").fetchall():
    print(row)

db.close()
