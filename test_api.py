import json
import urllib.request
import urllib.error
import urllib.parse
import os

BASE_URL = 'http://127.0.0.1:5000/api'

def send_request(url, method='GET', data=None):
    headers = {'Content-Type': 'application/json'}
    req_data = json.dumps(data).encode('utf-8') if data else None
    req = urllib.request.Request(url, data=req_data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as response:
            return response.status, json.loads(response.read().decode('utf-8'))
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read().decode('utf-8'))
    except Exception as e:
        return None, str(e)

def run_tests():
    results = {}

    status, body = send_request(f"{BASE_URL}/login", 'POST', {"email": "global@gmail.com", "role": "importer"})
    results['importer_login'] = {"status": status, "body": body}
    
    status, body = send_request(f"{BASE_URL}/login", 'POST', {"email": "rajesh kumar@gmail.com", "role": "exporter"})
    results['exporter_login'] = {"status": status, "body": body}

    data = {
        "importerId": 1,
        "exporterId": 1,
        "importerName": "Global Traders",
        "product": "Basmati Rice",
        "qty": "100 tons"
    }
    status, body = send_request(f"{BASE_URL}/import_request", 'POST', data)
    results['create_import_request'] = {"status": status, "body": body}
    
    order_data = {
        "exporterId": 1,
        "product": "Basmati Rice Special",
        "qty": "5000 bags",
        "destination": "UK",
        "category": "agri"
    }
    status, body = send_request(f"{BASE_URL}/submit_order", 'POST', order_data)
    results['submit_order'] = {"status": status, "body": body}

    status, body = send_request(f"{BASE_URL}/import_requests/exporter/1", 'GET')
    results['get_exporter_requests'] = {"status": status, "body": body}

    status, body = send_request(f"{BASE_URL}/import_requests/importer/1", 'GET')
    results['get_importer_requests'] = {"status": status, "body": body}

    status, body = send_request(f"{BASE_URL}/import_request/1/status", 'PUT', {"status": "Accepted"})
    results['update_status'] = {"status": status, "body": body}

    with open('api_results.json', 'w') as f:
        json.dump(results, f, indent=2)

if __name__ == '__main__':
    run_tests()
