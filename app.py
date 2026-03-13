import os
import json
import urllib.request
from flask import Flask, render_template, request, jsonify, session
from flask_cors import CORS

app = Flask(__name__, static_folder='frontend/dist', static_url_path='/')
CORS(app)
app.secret_key = 'tradeconnect_secret_2024'

EXPORTER_PROFILES = [
    {"id": 1, "name": "Rajesh Kumar", "company": "GoldenGrain Exports", "product": "Basmati Rice",
     "category": "agriculture", "license": "LIC****1234", "state": "Punjab", "rating": 4.8,
     "avatar": "RK", "speciality": "Paddy - Basmati", "password": "password123",
     "email": "rajesh@gmail.com", "phone": "+91 98765 43210"},
    {"id": 2, "name": "Priya Sharma", "company": "SpiceRoute Ltd", "product": "Spices",
     "category": "agriculture", "license": "LIC****5678", "state": "Kerala", "rating": 4.6,
     "avatar": "PS", "speciality": "Spices - Turmeric", "password": "password123",
     "email": "priya@gmail.com", "phone": "+91 91234 56789"},
    {"id": 3, "name": "Mohammed Ali", "company": "TechExport Co", "product": "Mobile Phones",
     "category": "manufacture", "license": "LIC****9012", "state": "Maharashtra", "rating": 4.7,
     "avatar": "MA", "speciality": "Mobiles - Samsung", "password": "password123",
     "email": "mohammed@gmail.com", "phone": "+91 87654 32109"},
    {"id": 4, "name": "Sunita Patel", "company": "CleanCare Exports", "product": "Soaps",
     "category": "manufacture", "license": "LIC****3456", "state": "Gujarat", "rating": 4.5,
     "avatar": "SP", "speciality": "Soaps - Herbal", "password": "password123",
     "email": "sunita@gmail.com", "phone": "+91 76543 21098"},
]

MOCK_ORDERS = [
    {"id": 1, "product": "Basmati Rice", "qty": "500 tons", "destination": "USA", "status": "Shipped", "date": "2025-01-15"},
    {"id": 2, "product": "Soaps", "qty": "10,000 units", "destination": "Canada", "status": "Pending", "date": "2025-02-01"},
    {"id": 3, "product": "Cotton", "qty": "200 tons", "destination": "Australia", "status": "Confirmed", "date": "2025-02-10"},
]

IMPORTER_PROFILES = [
    {"id": 1, "name": "Global Traders Inc", "email": "global@gmail.com", "role": "importer",
     "password": "password123", "phone": "+1 415 555 0101"},
]

IMPORT_REQUESTS = [
    # Schema: id, importer_id, exporter_id, product, qty, status, date, importer_name, exporter_name
]

MEETINGS = [
    # Schema: id, request_id, importer_id, exporter_id, importer_name, exporter_name, date, time, notes
]

SHIPMENTS = [
    # Schema: id, exporter_id, current_step, status, order{}, iec{}, documents{}, customs{}, logistics{}, payment{}
]

IMPORT_SHIPMENTS = [
    {
        "id": 101,
        "importer_id": 1,
        "exporter_name": "Global Tech Exports Ltd.",
        "product": "Industrial Valves",
        "qty": "500 pcs",
        "port_of_origin": "Jawaharlal Nehru Port",
        "eta": "2026-04-15",
        "current_step": 1,
        "status": "Dispatched by Exporter",
        "documents": {"invoice": True, "packing_list": True, "bol": True, "coo": True},
        "tracking": {
            "location": "Jawaharlal Nehru Port",
            "status": "In Transit",
            "timeline": [{"status": "Dispatched", "date": "2026-03-10"}]
        },
        "customs": {},
        "duty": {},
        "release": {},
        "transport": {},
        "delivery": {}
    }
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

@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve(path):
    if path != "" and os.path.exists(app.static_folder + '/' + path):
        return app.send_static_file(path)
    else:
        return app.send_static_file('index.html')

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    email = data.get('email')
    password = data.get('password')
    role = data.get('role')
    
    if role == 'exporter':
        user = next((p for p in EXPORTER_PROFILES if p.get('email', '').lower() == email.lower()), None)
        if user and user.get('password') == password:
            # Create a copy without the password for the session
            safe_user = {k: v for k, v in user.items() if k != 'password'}
            session['user'] = {**safe_user, 'role': 'exporter'}
            return jsonify({"success": True, "user": session['user']})
            
    elif role == 'importer':
        user = next((p for p in IMPORTER_PROFILES if p.get('email', '').lower() == email.lower()), None)
        if user and user.get('password') == password:
            safe_user = {k: v for k, v in user.items() if k != 'password'}
            session['user'] = safe_user
            return jsonify({"success": True, "user": safe_user})
            
    return jsonify({"success": False, "message": "Invalid email or password"}), 401

@app.route('/api/register', methods=['POST'])
def register():
    data = request.json
    password = data.get('password', 'password123') # Default if not provided
    
    if data.get('role') == 'exporter':
        new_id = max([p['id'] for p in EXPORTER_PROFILES], default=0) + 1
        data['id'] = new_id # Assign id to user session
        avatar = "".join([n[0] for n in data.get('name', 'User').split() if n]).upper()[:2]
        new_profile = {
            "id": new_id,
            "name": data.get('name'),
            "company": data.get('company'),
            "email": data.get('email'),
            "password": password,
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
            "password": password,
            "role": "importer"
        }
        IMPORTER_PROFILES.append(new_profile)

    # Return safe user data without password
    safe_data = {k: v for k, v in data.items() if k != 'password'}
    session['user'] = safe_data
    return jsonify({"success": True, "user": safe_data})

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
    
    # Look up the exporter name for display
    exporter_id = data.get('exporterId')
    exporter = next((p for p in EXPORTER_PROFILES if p['id'] == exporter_id), None)
    exporter_name = exporter['name'] if exporter else f'Exporter #{exporter_id}'
    
    new_req = {
        "id": new_req_id,
        "importer_id": data.get('importerId'),
        "exporter_id": exporter_id,
        "importer_name": data.get('importerName'),
        "exporter_name": exporter_name,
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

@app.route('/api/schedule_meet', methods=['POST'])
def schedule_meet():
    data = request.json
    import datetime
    req_id = data.get('requestId')
    # Validate request is accepted
    req = next((r for r in IMPORT_REQUESTS if r['id'] == req_id), None)
    if not req or req['status'] != 'Accepted':
        return jsonify({"success": False, "message": "Request not found or not accepted"}), 400

    new_meet_id = max([m['id'] for m in MEETINGS], default=0) + 1
    meeting = {
        "id": new_meet_id,
        "request_id": req_id,
        "importer_id": req['importer_id'],
        "exporter_id": req['exporter_id'],
        "importer_name": req['importer_name'],
        "exporter_name": req['exporter_name'],
        "product": req['product'],
        "date": data.get('date'),
        "time": data.get('time'),
        "notes": data.get('notes', ''),
        "scheduled_on": datetime.datetime.now().strftime("%Y-%m-%d")
    }
    MEETINGS.append(meeting)
    return jsonify({"success": True, "message": "Meeting scheduled successfully!", "meeting": meeting})

@app.route('/api/meetings/importer/<int:importer_id>')
def get_importer_meetings(importer_id):
    filtered = [m for m in MEETINGS if m['importer_id'] == importer_id]
    # Attach exporter contact info
    for m in filtered:
        exp = next((p for p in EXPORTER_PROFILES if p['id'] == m['exporter_id']), {})
        m['exporter_email'] = exp.get('email', 'N/A')
        m['exporter_phone'] = exp.get('phone', 'N/A')
    return jsonify(filtered)

@app.route('/api/meetings/exporter/<int:exporter_id>')
def get_exporter_meetings(exporter_id):
    filtered = [m for m in MEETINGS if m['exporter_id'] == exporter_id]
    # Attach importer contact info
    for m in filtered:
        imp = next((p for p in IMPORTER_PROFILES if p['id'] == m['importer_id']), {})
        m['importer_email'] = imp.get('email', 'N/A')
        m['importer_phone'] = imp.get('phone', 'N/A')
    return jsonify(filtered)

@app.route('/api/shipments/exporter/<int:exporter_id>')
def get_exporter_shipments(exporter_id):
    filtered = [s for s in SHIPMENTS if s['exporter_id'] == exporter_id]
    return jsonify(filtered)

@app.route('/api/shipment/create-order', methods=['POST'])
def shipment_create_order():
    data = request.json
    new_id = max([s['id'] for s in SHIPMENTS] + [s['id'] for s in IMPORT_SHIPMENTS], default=0) + 1
    exporter_id = data.get('exporterId')
    order_data = data.get('orderData')
    
    shipment = {
        "id": new_id,
        "exporter_id": exporter_id,
        "current_step": 1,
        "status": "Order Confirmed",
        "order": order_data, # buyerName, country, product, qty, price, incoterms
        "iec": {}, "documents": {}, "customs": {}, "logistics": {}, "tracking": {}, "payment": {}
    }
    SHIPMENTS.append(shipment)
    
    # Auto-link to an importer (mock logic based on buyerName)
    buyer_name = order_data.get('buyerName', '').lower()
    importer_id = 1 # Default fallback
    for imp in IMPORTER_PROFILES:
        if imp.get('name', '').lower() in buyer_name or imp.get('company', '').lower() in buyer_name:
            importer_id = imp['id']
            break
            
    # Find exporter name
    exporter_name = "Various Exporter"
    for exp in EXPORTER_PROFILES:
        if exp['id'] == exporter_id:
            exporter_name = exp['name']
            break
            
    imp_shipment = {
        "id": new_id,
        "importer_id": importer_id,
        "exporter_name": exporter_name,
        "product": order_data.get('product'),
        "qty": order_data.get('qty'),
        "port_of_origin": "Pending",
        "eta": "Pending",
        "current_step": 1,
        "status": "Order Processing",
        "documents": {"invoice": False, "packing_list": False, "bol": False, "coo": False},
        "tracking": {"location": "Exporter Facility", "status": "Pending Dispatch", "timeline": []},
        "customs": {}, "duty": {}, "release": {}, "transport": {}, "delivery": {}
    }
    IMPORT_SHIPMENTS.append(imp_shipment)
    
    return jsonify({"success": True, "shipment": shipment})

@app.route('/api/shipment/<int:shipment_id>/verify-iec', methods=['POST'])
def shipment_verify_iec(shipment_id):
    data = request.json
    iec = data.get('iec', '')
    if len(iec) != 10:
        return jsonify({"success": False, "message": "IEC must be 10 digits"}), 400
    
    for s in SHIPMENTS:
        if s['id'] == shipment_id:
            s['iec'] = {"iec": iec, "pan": data.get('pan'), "company": data.get('companyName')}
            s['current_step'] = 2
            s['status'] = "IEC Verified"
            return jsonify({"success": True, "shipment": s})
    return jsonify({"success": False, "message": "Not found"}), 404

@app.route('/api/shipment/<int:shipment_id>/generate-documents', methods=['POST'])
def shipment_generate_docs(shipment_id):
    for s in SHIPMENTS:
        if s['id'] == shipment_id:
            # Simulate document generation
            s['documents'] = {
                "generated": True,
                "commercial_invoice": True,
                "packing_list": True,
                "certificate_of_origin": True,
                "insurance": True
            }
            s['current_step'] = 3
            s['status'] = "Documents Generated"
            return jsonify({"success": True, "shipment": s})
    return jsonify({"success": False, "message": "Not found"}), 404

@app.route('/api/shipment/<int:shipment_id>/file-customs', methods=['POST'])
def shipment_file_customs(shipment_id):
    data = request.json
    for s in SHIPMENTS:
        if s['id'] == shipment_id:
            s['customs'] = {
                "port": data.get('port'), "hs_code": data.get('hsCode'),
                "value": data.get('value'), "weight": data.get('weight'),
                "shipping_bill": f"SB{shipment_id}0099"
            }
            s['current_step'] = 4
            s['status'] = "Customs Filed"
            return jsonify({"success": True, "shipment": s})
    return jsonify({"success": False, "message": "Not found"}), 404

@app.route('/api/shipment/<int:shipment_id>/book-logistics', methods=['POST'])
def shipment_book_logistics(shipment_id):
    data = request.json
    form_data = data.get('logisticsData', {})
    for s in SHIPMENTS:
        if s['id'] == shipment_id:
            mode = form_data.get('mode', 'Sea')
            s['logistics'] = {
                "mode": mode,
                "company": form_data.get('company'),
                "departure": form_data.get('departure'),
                "destination": form_data.get('destination'),
                "eta": form_data.get('eta'),
                "bill_number": f"{'BOL' if mode == 'Sea' else 'AWB'}-{shipment_id}X"
            }
            s['tracking'] = {
                "location": form_data.get('departure'),
                "status": "In Transit",
                "timeline": [{"status": "Dispatched", "date": s['logistics']['eta']}]
            }
            s['current_step'] = 5
            s['status'] = "Logistics Booked"
            
            # Sync with the Importer's view
            for imp_s in IMPORT_SHIPMENTS:
                if imp_s['id'] == shipment_id:
                    imp_s['port_of_origin'] = s['logistics']['departure']
                    imp_s['eta'] = s['logistics']['eta']
                    imp_s['status'] = "Dispatched by Exporter"
                    imp_s['tracking'] = s['tracking']
                    imp_s['documents'] = {"invoice": True, "packing_list": True, "bol": True, "coo": True}
                    
            return jsonify({"success": True, "shipment": s})
    return jsonify({"success": False, "message": "Not found"}), 404

@app.route('/api/shipment/<int:shipment_id>/track-shipment', methods=['POST'])
def shipment_track(shipment_id):
    for s in SHIPMENTS:
        if s['id'] == shipment_id:
            s['tracking']['status'] = "Delivered"
            s['current_step'] = 6
            s['status'] = "Delivered"
            return jsonify({"success": True, "shipment": s})
    return jsonify({"success": False, "message": "Not found"}), 404

@app.route('/api/shipment/<int:shipment_id>/confirm-payment', methods=['POST'])
def shipment_confirm_payment(shipment_id):
    data = request.json
    for s in SHIPMENTS:
        if s['id'] == shipment_id:
            s['payment'] = {
                "method": data.get('method'),
                "bank": data.get('bank'),
                "transaction_id": data.get('transactionId'),
                "status": "Settled"
            }
            s['current_step'] = 7
            s['status'] = "Payment Settled"
            return jsonify({"success": True, "shipment": s})
    return jsonify({"success": False, "message": "Not found"}), 404

# --- IMPORTER SHIPMENT WORKFLOW APIs ---

@app.route('/api/import-shipments/importer/<int:importer_id>')
def get_import_shipments(importer_id):
    filtered = [s for s in IMPORT_SHIPMENTS if s['importer_id'] == importer_id]
    return jsonify(filtered)

@app.route('/api/import-shipment/<int:shipment_id>/verify-documents', methods=['POST'])
def import_verify_docs(shipment_id):
    for s in IMPORT_SHIPMENTS:
        if s['id'] == shipment_id:
            s['current_step'] = 3
            s['status'] = "Documents Approved"
            s['tracking']['timeline'].append({"status": "Arrived at Destination Port", "date": "2026-04-15"})
            s['tracking']['status'] = "Arrived at Destination Port"
            s['tracking']['location'] = "Destination Port"
            return jsonify({"success": True, "shipment": s})
    return jsonify({"success": False, "message": "Not found"}), 404

@app.route('/api/import-shipment/<int:shipment_id>/submit-customs', methods=['POST'])
def import_submit_customs(shipment_id):
    data = request.json
    for s in IMPORT_SHIPMENTS:
        if s['id'] == shipment_id:
            s['customs'] = {
                "hs_code": data.get('hsCode'),
                "description": data.get('description'),
                "value": data.get('value'),
                "country_of_origin": data.get('origin'),
                "bill_of_entry": f"BOE{shipment_id}88X",
                "status": "Cleared"
            }
            s['current_step'] = 4
            s['status'] = "Customs Cleared"
            s['tracking']['timeline'].append({"status": "Customs Cleared", "date": "2026-04-16"})
            return jsonify({"success": True, "shipment": s})
    return jsonify({"success": False, "message": "Not found"}), 404

@app.route('/api/import-shipment/<int:shipment_id>/pay-import-duty', methods=['POST'])
def import_pay_duty(shipment_id):
    data = request.json
    for s in IMPORT_SHIPMENTS:
        if s['id'] == shipment_id:
            s['duty'] = {
                "amount": data.get('dutyAmount'),
                "charges": data.get('charges'),
                "method": data.get('method'),
                "status": "Paid"
            }
            s['current_step'] = 5
            s['status'] = "Duty Paid"
            return jsonify({"success": True, "shipment": s})
    return jsonify({"success": False, "message": "Not found"}), 404

@app.route('/api/import-shipment/<int:shipment_id>/release-cargo', methods=['POST'])
def import_release_cargo(shipment_id):
    for s in IMPORT_SHIPMENTS:
        if s['id'] == shipment_id:
            s['release'] = {
                "delivery_order": f"DO-{shipment_id}-IND",
                "status": "Released"
            }
            s['current_step'] = 6
            s['status'] = "Cargo Released from Port"
            s['tracking']['status'] = "Ready for Pickup"
            return jsonify({"success": True, "shipment": s})
    return jsonify({"success": False, "message": "Not found"}), 404

@app.route('/api/import-shipment/<int:shipment_id>/arrange-transport', methods=['POST'])
def import_arrange_transport(shipment_id):
    data = request.json
    for s in IMPORT_SHIPMENTS:
        if s['id'] == shipment_id:
            s['transport'] = {
                "mode": data.get('mode'),
                "company": data.get('company'),
                "address": data.get('address'),
                "eta": data.get('eta'),
                "status": "Booked"
            }
            s['current_step'] = 7
            s['status'] = "Inland Transport Booked"
            s['tracking']['status'] = "Out for Delivery"
            s['tracking']['timeline'].append({"status": "Out for Delivery", "date": "2026-04-18"})
            return jsonify({"success": True, "shipment": s})
    return jsonify({"success": False, "message": "Not found"}), 404

@app.route('/api/import-shipment/<int:shipment_id>/confirm-delivery', methods=['POST'])
def import_confirm_delivery(shipment_id):
    data = request.json
    for s in IMPORT_SHIPMENTS:
        if s['id'] == shipment_id:
            s['delivery'] = {
                "qty_verified": data.get('qtyVerified'),
                "quality": data.get('quality'),
                "damage_report": data.get('damageReport', ''),
                "status": "Received"
            }
            s['current_step'] = 8
            s['status'] = "Shipment Completed"
            s['tracking']['status'] = "Delivered to Warehouse"
            s['tracking']['timeline'].append({"status": "Delivered", "date": "2026-04-20"})
            return jsonify({"success": True, "shipment": s})
    return jsonify({"success": False, "message": "Not found"}), 404

@app.route('/api/chat', methods=['POST'])
def auto_chat():
    data = request.json
    user_message = data.get('message', '')
    if not user_message:
        return jsonify({"success": False, "message": "No message provided"}), 400

    # Build RAG Context
    context_str = "You are TradeBot, an AI assistant for the TradeConnect platform. You help importers and exporters track shipments, find users, and understand the platform.\n\n"
    context_str += f"Current Exporters: {len(EXPORTER_PROFILES)}\n"
    context_str += f"Current Importers: {len(IMPORTER_PROFILES)}\n"
    context_str += "Here is a summary of the active shipments:\n"
    for s in SHIPMENTS:
        context_str += f"- Export Shipment #{s['id']}: Status='{s.get('status')}', Product='{s.get('order', {}).get('product')}'\n"
    for s in IMPORT_SHIPMENTS:
        context_str += f"- Import Shipment #{s['id']}: Status='{s.get('status')}', Product='{s.get('product')}'\n"
    
    context_str += "\nUse this context to answer the user's question clearly and concisely. You do not need to list all shipments unless asked. Be helpful and professional. IMPORTANT: Keep your answers very short, concise, and straight to the point. No more than 1-2 sentences."

    payload = {
        "model": "tinyllama",
        "messages": [
            {"role": "system", "content": context_str},
            {"role": "user", "content": user_message}
        ],
        "stream": False
    }

    try:
        req = urllib.request.Request(
            'http://localhost:11434/api/chat', 
            data=json.dumps(payload).encode('utf-8'),
            headers={'Content-Type': 'application/json'}
        )
        response = urllib.request.urlopen(req)
        response_data = json.loads(response.read().decode('utf-8'))
        bot_reply = response_data.get('message', {}).get('content', "Sorry, I am having trouble understanding right now.")
        return jsonify({"success": True, "reply": bot_reply})
    except Exception as e:
        print("Ollama Error:", str(e))
        return jsonify({"success": False, "message": "Failed to connect to Local AI model (tinyllama). Make sure Ollama is running and tinyllama is installed."}), 500


if __name__ == '__main__':
    app.run(debug=True, port=5000)
