import sqlite3
import json
import os

db = sqlite3.connect('brain.db')
c = db.cursor()

# Table 1: products
c.execute('''
CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT CHECK(type IN ('physical', 'digital', 'service')),
    price REAL,
    description TEXT,
    quantity INTEGER,
    CHECK(type IN ('digital', 'service') OR (type = 'physical' AND quantity IS NOT NULL))
)
''')

# Table 2: customers
c.execute('''
CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    phone TEXT UNIQUE,
    zalo TEXT UNIQUE,
    registration_date TEXT
)
''')

# Table 3: orders
c.execute('''
CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER,
    product_id INTEGER,
    amount REAL,
    status TEXT,
    purchase_date TEXT,
    FOREIGN KEY(customer_id) REFERENCES customers(id),
    FOREIGN KEY(product_id) REFERENCES products(id)
)
''')

waitlist_path = 'waitlist.json'
count = 0

if os.path.exists(waitlist_path):
    with open(waitlist_path, 'r', encoding='utf-8') as f:
        try:
            data = json.load(f)
            for row in data:
                name = row.get('name')
                phone = row.get('phone')
                zalo = row.get('zalo')
                reg_date = row.get('registration_date')
                
                try:
                    c.execute('INSERT OR IGNORE INTO customers (name, phone, zalo, registration_date) VALUES (?, ?, ?, ?)', (name, phone, zalo, reg_date))
                    count += 1
                except sqlite3.Error:
                    pass
        except json.JSONDecodeError:
            print("waitlist.json is not a valid JSON file.")
    print(f'Tables created successfully. Imported {count} customers from waitlist.json')
else:
    print('Tables created successfully. Note: waitlist.json not found in the current directory, so no data was imported.')

db.commit()
db.close()
