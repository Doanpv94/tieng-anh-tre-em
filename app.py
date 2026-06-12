import os
import sqlite3
from flask import Flask, request, jsonify, render_template, send_from_directory

app = Flask(__name__, static_folder='.', static_url_path='')

DB_PATH = 'brain.db'

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

@app.route('/')
def index():
    return app.send_static_file('index.html')

@app.route('/admin')
def admin():
    return render_template('admin.html')

# --- PRODUCTS API ---
@app.route('/api/products', methods=['GET'])
def get_products():
    conn = get_db_connection()
    products = conn.execute('SELECT * FROM products').fetchall()
    conn.close()
    return jsonify([dict(p) for p in products])

@app.route('/api/products', methods=['POST'])
def add_product():
    data = request.json
    conn = get_db_connection()
    try:
        conn.execute('INSERT INTO products (name, type, price, description, quantity) VALUES (?, ?, ?, ?, ?)',
                     (data['name'], data['type'], data.get('price', 0), data.get('description', ''), data.get('quantity')))
        conn.commit()
    except Exception as e:
        conn.close()
        return jsonify({'error': str(e)}), 400
    conn.close()
    return jsonify({'success': True}), 201

@app.route('/api/products/<int:id>', methods=['DELETE'])
def delete_product(id):
    conn = get_db_connection()
    conn.execute('DELETE FROM products WHERE id = ?', (id,))
    conn.commit()
    conn.close()
    return jsonify({'success': True})

# --- CUSTOMERS API ---
@app.route('/api/customers', methods=['GET'])
def get_customers():
    conn = get_db_connection()
    customers = conn.execute('SELECT * FROM customers').fetchall()
    conn.close()
    return jsonify([dict(c) for c in customers])

@app.route('/api/customers', methods=['POST'])
def add_customer():
    data = request.json
    conn = get_db_connection()
    try:
        conn.execute('INSERT INTO customers (name, phone, zalo, registration_date) VALUES (?, ?, ?, ?)',
                     (data['name'], data.get('phone'), data.get('zalo'), data.get('registration_date')))
        conn.commit()
    except Exception as e:
        conn.close()
        return jsonify({'error': str(e)}), 400
    conn.close()
    return jsonify({'success': True}), 201

@app.route('/api/customers/<int:id>', methods=['DELETE'])
def delete_customer(id):
    conn = get_db_connection()
    conn.execute('DELETE FROM customers WHERE id = ?', (id,))
    conn.commit()
    conn.close()
    return jsonify({'success': True})

# --- ORDERS API ---
@app.route('/api/orders', methods=['GET'])
def get_orders():
    conn = get_db_connection()
    # Join with customers and products to get names
    query = '''
        SELECT o.id, o.amount, o.status, o.purchase_date,
               c.name as customer_name, p.name as product_name, p.type as product_type
        FROM orders o
        LEFT JOIN customers c ON o.customer_id = c.id
        LEFT JOIN products p ON o.product_id = p.id
    '''
    orders = conn.execute(query).fetchall()
    conn.close()
    return jsonify([dict(o) for o in orders])

@app.route('/api/orders', methods=['POST'])
def add_order():
    data = request.json
    conn = get_db_connection()
    try:
        product_id = data['product_id']
        # Lấy thông tin sản phẩm
        product = conn.execute('SELECT * FROM products WHERE id = ?', (product_id,)).fetchone()
        if not product:
            return jsonify({'error': 'Product not found'}), 404
        
        # Thêm order
        conn.execute('INSERT INTO orders (customer_id, product_id, amount, status, purchase_date) VALUES (?, ?, ?, ?, ?)',
                     (data['customer_id'], product_id, data.get('amount', 0), data.get('status', 'Pending'), data.get('purchase_date')))
        
        # Trừ tồn kho nếu là physical
        if product['type'] == 'physical':
            if product['quantity'] is not None and product['quantity'] > 0:
                conn.execute('UPDATE products SET quantity = quantity - 1 WHERE id = ?', (product_id,))
            else:
                # Có thể báo lỗi hết hàng nếu muốn, nhưng hiện tại cứ bỏ qua
                pass
        
        conn.commit()
    except Exception as e:
        conn.close()
        return jsonify({'error': str(e)}), 400
    conn.close()
    return jsonify({'success': True}), 201

@app.route('/api/orders/<int:id>', methods=['DELETE'])
def delete_order(id):
    conn = get_db_connection()
    conn.execute('DELETE FROM orders WHERE id = ?', (id,))
    conn.commit()
    conn.close()
    return jsonify({'success': True})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
