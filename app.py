from flask import Flask, render_template, request, jsonify, session
from flask_cors import CORS

app = Flask(__name__)
CORS(app)
app.secret_key = 'tradeconnect_secret_2024'

EXPORTER_PROFILES = [
    {"id": 1, "name": "Rajesh Kumar", "company": "GoldenGrain Exports", "product": "Basmati Rice",
     "category": "agriculture", "license": "LIC****1234", "state": "Punjab", "rating": 4.8,
     "avatar": "RK", "speciality": "Paddy - Basmati"},
    {"id": 2, "name": "Priya Sharma", "company": "SpiceRoute Ltd", "product": "Spices",
     "category": "agriculture", "license": "LIC****5678", "state": "Kerala", "rating": 4.6,
     "avatar": "PS", "speciality": "Spices - Turmeric"},
    {"id": 3, "name": "Mohammed Ali", "company": "TechExport Co", "product": "Mobile Phones",
     "category": "manufacture", "license": "LIC****9012", "state": "Maharashtra", "rating": 4.7,
     "avatar": "MA", "speciality": "Mobiles - Samsung"},
    {"id": 4, "name": "Sunita Patel", "company": "CleanCare Exports", "product": "Soaps",
     "category": "manufacture", "license": "LIC****3456", "state": "Gujarat", "rating": 4.5,
     "avatar": "SP", "speciality": "Soaps - Herbal"},
]

MOCK_ORDERS = [
    {"id": 1, "product": "Basmati Rice", "qty": "500 tons", "destination": "USA", "status": "Shipped", "date": "2025-01-15"},
    {"id": 2, "product": "Soaps", "qty": "10,000 units", "destination": "Canada", "status": "Pending", "date": "2025-02-01"},
    {"id": 3, "product": "Cotton", "qty": "200 tons", "destination": "Australia", "status": "Confirmed", "date": "2025-02-10"},
]

IMPORTER_PROFILES = [
    {"id": 1, "name": "Global Traders Inc", "email": "global@gmail.com", "role": "importer"},
]

IMPORT_REQUESTS = [
    # Schema: id, importer_id, exporter_id, product, qty, status, date, importer_name
]

STATS_DATA = {
    "years": [2020, 2021, 2022, 2023, 2024, 2025],
    "USA": [120, 145, 160, 178, 195, 210],
    "Canada": [80, 92, 105, 118, 130, 142],
    "Australia": [60, 72, 85, 91, 103, 115],
    "goods": {
        "labels": ["Basmati Rice", "Spices", "Cotton", "Mobiles", "Soaps", "Batteries"],
        "USA": [40, 25, 20, 35, 15, 10],
        "Canada": [30, 18, 15, 20, 12, 8],
        "Australia": [20, 15, 12, 18, 10, 6],
    }
}

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    email = data.get('email')
    role = data.get('role')
    
    if role == 'exporter':
        # Find exporter by company or name instead of email since we didn't store email originally
        user = next((p for p in EXPORTER_PROFILES if p.get('name', '').lower() == email.split('@')[0].lower() or data.get('company', '').lower() == p.get('company', '').lower()), None)
        if user:
            session['user'] = {**user, 'role': 'exporter'}
            return jsonify({"success": True, "user": session['user']})
            
    elif role == 'importer':
        user = next((p for p in IMPORTER_PROFILES if p.get('email') == email), None)
        if user:
            session['user'] = user
            return jsonify({"success": True, "user": user})
            
    return jsonify({"success": False, "message": "User not found or role mismatch"}), 401

@app.route('/api/register', methods=['POST'])
def register():
    data = request.json
    
    if data.get('role') == 'exporter':
        new_id = max([p['id'] for p in EXPORTER_PROFILES], default=0) + 1
        data['id'] = new_id # Assign id to user session
        avatar = "".join([n[0] for n in data.get('name', 'User').split() if n]).upper()[:2]
        new_profile = {
            "id": new_id,
            "name": data.get('name'),
            "company": data.get('company'),
            "email": data.get('email'),
            "product": "Various",
            "category": "agriculture",
            "license": data.get('license'),
            "state": data.get('state'),
            "rating": 5.0,
            "avatar": avatar,
            "speciality": "New Exporter"
        }
        EXPORTER_PROFILES.append(new_profile)

    if data.get('role') == 'importer':
        new_id = max([p['id'] for p in IMPORTER_PROFILES], default=0) + 1
        data['id'] = new_id
        new_profile = {
            "id": new_id,
            "name": data.get('name'),
            "company": data.get('company'),
            "email": data.get('email'),
            "role": "importer"
        }
        IMPORTER_PROFILES.append(new_profile)

    session['user'] = data
    return jsonify({"success": True, "user": data})

@app.route('/api/exporters')
def get_exporters():
    category = request.args.get('category', 'agriculture')
    filtered = [p for p in EXPORTER_PROFILES if p['category'] == category]
    return jsonify(filtered)

@app.route('/api/orders')
def get_orders():
    return jsonify(MOCK_ORDERS)

@app.route('/api/stats')
def get_stats():
    return jsonify(STATS_DATA)

@app.route('/api/submit_order', methods=['POST'])
def submit_order():
    data = request.json
    exporter_id = data.get('exporterId')
    product = data.get('product')
    qty = data.get('qty')
    destination = data.get('destination')
    category = data.get('category')
    
    # Update the exporter's profile with their latest category and product
    if exporter_id:
        for p in EXPORTER_PROFILES:
            if p['id'] == exporter_id:
                if category:
                    p['category'] = 'agriculture' if category == 'agri' else 'manufacture'
                p['product'] = product
                p['speciality'] = f"{product} - Verified Supplier"
                break
                
    # Add new order to global mock orders
    import datetime
    new_order_id = max([o['id'] for o in MOCK_ORDERS], default=0) + 1
    MOCK_ORDERS.append({
        "id": new_order_id,
        "product": product,
        "qty": qty,
        "destination": destination,
        "status": "Pending",
        "date": datetime.datetime.now().strftime("%Y-%m-%d")
    })
    
    return jsonify({"success": True, "message": f"Order for {product} submitted successfully!"})

@app.route('/api/import_request', methods=['POST'])
def import_request():
    data = request.json
    import datetime
    new_req_id = max([r['id'] for r in IMPORT_REQUESTS], default=0) + 1
    new_req = {
        "id": new_req_id,
        "importer_id": data.get('importerId'),
        "exporter_id": data.get('exporterId'),
        "importer_name": data.get('importerName'),
        "product": data.get('product'),
        "qty": data.get('qty'),
        "status": "Pending",
        "date": datetime.datetime.now().strftime("%Y-%m-%d")
    }
    IMPORT_REQUESTS.append(new_req)
    return jsonify({"success": True, "message": "Import request sent successfully!"})

@app.route('/api/import_requests/exporter/<int:exporter_id>')
def get_exporter_requests(exporter_id):
    filtered = [r for r in IMPORT_REQUESTS if r['exporter_id'] == exporter_id]
    return jsonify(filtered)

@app.route('/api/import_requests/importer/<int:importer_id>')
def get_importer_requests(importer_id):
    filtered = [r for r in IMPORT_REQUESTS if r['importer_id'] == importer_id]
    return jsonify(filtered)

@app.route('/api/import_request/<int:req_id>/status', methods=['PUT'])
def update_request_status(req_id):
    data = request.json
    new_status = data.get('status')
    
    for req in IMPORT_REQUESTS:
        if req['id'] == req_id:
            req['status'] = new_status
            return jsonify({"success": True, "message": f"Request {new_status}"})
            
    return jsonify({"success": False, "message": "Request not found"}), 404

if __name__ == '__main__':
    app.run(debug=True, port=5000)
