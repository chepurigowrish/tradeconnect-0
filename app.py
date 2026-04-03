import os
from dotenv import load_dotenv
load_dotenv()
import json
import urllib.request
import datetime
import firebase_admin
from firebase_admin import credentials, firestore
from flask import Flask, request, jsonify, session
from flask_cors import CORS

app = Flask(__name__, static_folder='frontend/dist', static_url_path='/')
CORS(app)
app.secret_key = os.environ.get('SECRET_KEY', 'change-me-in-production')

# --- FIREBASE INITIALIZATION ---
try:
    cred = credentials.Certificate(os.environ.get('FIREBASE_SERVICE_ACCOUNT_PATH', 'frontend/serviceAccountKey.json'))
    firebase_admin.initialize_app(cred)
    db = firestore.client()
    print("Firebase Admin Initialized Successfully")
except Exception as e:
    print(f"Error initializing Firebase: {e}")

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
    uid = data.get('uid')
    role = data.get('role')
    
    user_ref = db.collection('users').document(str(uid)).get()
    
    if user_ref.exists:
        user_data = user_ref.to_dict()
        if user_data.get('role') == role:
            user_data['id'] = user_ref.id
            if 'password' in user_data: del user_data['password']
            session['user'] = user_data
            return jsonify({"success": True, "user": user_data})
            
    return jsonify({"success": False, "message": "Invalid role or user not found"}), 401

@app.route('/api/register', methods=['POST'])
def register():
    data = request.json
    uid = data.get('uid')
    role = data.get('role')
    
    users_ref = db.collection('users').document(str(uid))
    if users_ref.get().exists:
        return jsonify({"success": False, "message": "User already exists"}), 400

    new_profile = {
        "name": data.get('name'),
        "company": data.get('company'),
        "email": data.get('email'),
        "role": role
    }

    if role == 'exporter':
        avatar = "".join([n[0] for n in data.get('name', 'User').split() if n]).upper()[:2]
        new_profile.update({
            "product": "Various",
            "category": "agriculture",
            "license": data.get('license'),
            "state": data.get('state'),
            "rating": 5.0,
            "avatar": avatar,
            "speciality": "New Exporter",
            "phone": data.get('mobile', '')
        })
    elif role == 'importer':
        new_profile.update({
            "phone": data.get('mobile', ''),
            "license": data.get('license')
        })

    users_ref.set(new_profile)
    new_profile['id'] = uid

    session['user'] = new_profile
    return jsonify({"success": True, "user": new_profile})

@app.route('/api/exporters')
def get_exporters():
    category = request.args.get('category', 'agriculture')
    users_ref = db.collection('users')
    query = users_ref.where('role', '==', 'exporter').where('category', '==', category).stream()
    
    exporters = []
    for doc in query:
        data = doc.to_dict()
        data['id'] = doc.id
        if 'password' in data: del data['password']
        exporters.append(data)
        
    return jsonify(exporters)

@app.route('/api/orders')
def get_orders():
    orders_ref = db.collection('orders')
    orders = []
    for doc in orders_ref.stream():
        data = doc.to_dict()
        data['id'] = doc.id
        orders.append(data)
    return jsonify(orders)

@app.route('/api/stats')
def get_stats():
    return jsonify(STATS_DATA)

@app.route('/api/import_request', methods=['POST'])
def import_request():
    data = request.json
    
    exporter_id = str(data.get('exporterId'))
    exporter_doc = db.collection('users').document(exporter_id).get()
    exporter_name = exporter_doc.to_dict().get('name') if exporter_doc.exists else f'Exporter #{exporter_id}'
    
    new_req = {
        "importer_id": str(data.get('importerId')),
        "exporter_id": exporter_id,
        "importer_name": data.get('importerName'),
        "exporter_name": exporter_name,
        "product": data.get('product'),
        "qty": data.get('qty'),
        "status": "Pending",
        "date": datetime.datetime.now().strftime("%Y-%m-%d")
    }
    
    doc_ref = db.collection('import_requests').document()
    new_req['id'] = doc_ref.id
    doc_ref.set(new_req)
    
    return jsonify({"success": True, "message": "Import request sent successfully!"})

@app.route('/api/import_requests/exporter/<exporter_id>')
def get_exporter_requests(exporter_id):
    docs = db.collection('import_requests').where('exporter_id', '==', str(exporter_id)).stream()
    return jsonify([{**d.to_dict(), 'id': d.id} for d in docs])

@app.route('/api/import_requests/importer/<importer_id>')
def get_importer_requests(importer_id):
    docs = db.collection('import_requests').where('importer_id', '==', str(importer_id)).stream()
    return jsonify([{**d.to_dict(), 'id': d.id} for d in docs])

@app.route('/api/import_request/<req_id>/status', methods=['PUT'])
def update_request_status(req_id):
    new_status = request.json.get('status')
    req_ref = db.collection('import_requests').document(str(req_id))
    if req_ref.get().exists:
        req_ref.update({'status': new_status})
        return jsonify({"success": True, "message": f"Request {new_status}"})
    return jsonify({"success": False, "message": "Request not found"}), 404

@app.route('/api/schedule_meet', methods=['POST'])
def schedule_meet():
    data = request.json
    req_id = str(data.get('requestId'))
    
    req_doc = db.collection('import_requests').document(req_id).get()
    if not req_doc.exists or req_doc.to_dict().get('status') != 'Accepted':
        return jsonify({"success": False, "message": "Request not found or not accepted"}), 400

    req_data = req_doc.to_dict()
    meeting = {
        "request_id": req_id,
        "importer_id": req_data.get('importer_id'),
        "exporter_id": req_data.get('exporter_id'),
        "importer_name": req_data.get('importer_name'),
        "exporter_name": req_data.get('exporter_name'),
        "product": req_data.get('product'),
        "date": data.get('date'),
        "time": data.get('time'),
        "notes": data.get('notes', ''),
        "scheduled_on": datetime.datetime.now().strftime("%Y-%m-%d")
    }
    
    doc_ref = db.collection('meetings').document()
    meeting['id'] = doc_ref.id
    doc_ref.set(meeting)
    
    return jsonify({"success": True, "message": "Meeting scheduled successfully!", "meeting": meeting})

@app.route('/api/meetings/importer/<importer_id>')
def get_importer_meetings(importer_id):
    docs = db.collection('meetings').where('importer_id', '==', str(importer_id)).stream()
    meetings = []
    for d in docs:
        m = d.to_dict()
        m['id'] = d.id
        exp_doc = db.collection('users').document(m['exporter_id']).get()
        if exp_doc.exists:
            exp_data = exp_doc.to_dict()
            m['exporter_email'] = exp_data.get('email', 'N/A')
            m['exporter_phone'] = exp_data.get('phone', 'N/A')
        meetings.append(m)
    return jsonify(meetings)

@app.route('/api/meetings/exporter/<exporter_id>')
def get_exporter_meetings(exporter_id):
    docs = db.collection('meetings').where('exporter_id', '==', str(exporter_id)).stream()
    meetings = []
    for d in docs:
        m = d.to_dict()
        m['id'] = d.id
        imp_doc = db.collection('users').document(m['importer_id']).get()
        if imp_doc.exists:
            imp_data = imp_doc.to_dict()
            m['importer_email'] = imp_data.get('email', 'N/A')
            m['importer_phone'] = imp_data.get('phone', 'N/A')
        meetings.append(m)
    return jsonify(meetings)
@app.route('/api/chat', methods=['POST'])
def auto_chat():
    data = request.json
    user_message = data.get('message', '').strip()
    if not user_message:
        return jsonify({"success": False, "message": "No message provided"}), 400

    system_prompt = "Answer the user's questions directly, clearly, and extremely concisely (maximum 1 or 2 short sentences). Use lists and try to keep the answers under 100 words."

    payload = {
        "model": "tinyllama",
        "messages": [
            {"role": "system", "content": system_prompt},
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

        bot_reply = response_data.get('message', {}).get('content', "")

        # --- STEP 5: HARD CLEANUP (IMPORTANT FOR SMALL MODELS) ---
        if len(bot_reply.split()) > 1000:
            bot_reply = "Please ask a specific question about TradeConnect."

        return jsonify({"success": True, "reply": bot_reply.strip()})

    except Exception as e:
        print("Ollama Error:", str(e))
        return jsonify({"success": False, "message": "Failed to connect to Local AI model."}), 500

@app.route('/api/seed', methods=['POST'])
def seed_db():
    users_ref = db.collection('users')
    if len(list(users_ref.limit(1).stream())) > 0:
        return jsonify({"message": "DB already seeded"})
    
    EXPORTER_PROFILES = [
        {"name": "Rajesh Kumar", "company": "GoldenGrain Exports", "product": "Basmati Rice",
         "category": "agriculture", "license": "LIC****1234", "state": "Punjab", "rating": 4.8,
         "avatar": "RK", "speciality": "Paddy - Basmati", "password": "password123",
         "email": "rajesh@gmail.com", "phone": "+91 98765 43210", "role": "exporter"},
        {"name": "Priya Sharma", "company": "SpiceRoute Ltd", "product": "Spices",
         "category": "agriculture", "license": "LIC****5678", "state": "Kerala", "rating": 4.6,
         "avatar": "PS", "speciality": "Spices - Turmeric", "password": "password123",
         "email": "priya@gmail.com", "phone": "+91 91234 56789", "role": "exporter"},
        {"name": "Mohammed Ali", "company": "TechExport Co", "product": "Mobile Phones",
         "category": "manufacture", "license": "LIC****9012", "state": "Maharashtra", "rating": 4.7,
         "avatar": "MA", "speciality": "Mobiles - Samsung", "password": "password123",
         "email": "mohammed@gmail.com", "phone": "+91 87654 32109", "role": "exporter"},
        {"name": "Sunita Patel", "company": "CleanCare Exports", "product": "Soaps",
         "category": "manufacture", "license": "LIC****3456", "state": "Gujarat", "rating": 4.5,
         "avatar": "SP", "speciality": "Soaps - Herbal", "password": "password123",
         "email": "sunita@gmail.com", "phone": "+91 76543 21098", "role": "exporter"},
    ]
    IMPORTER_PROFILES = [
        {"name": "Global Traders Inc", "email": "global@gmail.com", "role": "importer",
         "password": "password123", "phone": "+1 415 555 0101", "company": "Global Traders Inc"},
    ]
    for p in EXPORTER_PROFILES + IMPORTER_PROFILES:
        doc = users_ref.document()
        p['id'] = doc.id
        doc.set(p)
        
    return jsonify({"message": "Seeded database successfully"})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
