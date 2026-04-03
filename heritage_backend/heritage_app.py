from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
from textblob import TextBlob
import sqlite3
import os

app = Flask(__name__, template_folder='templates')
CORS(app)

DB_PATH = 'heritage.db'

# Initial baseline configurations
raw_db = {
    "Hyderabad": {
        "places": [
            { "name": "Charminar", "rating": 4.8, "img": "https://upload.wikimedia.org/wikipedia/commons/c/c8/Charminar_Summer_evening.jpg", "desc": "Global icon of Hyderabad, built in 1591.", "highlights": { "buy": ["Bangles", "Pearls"], "eat": ["Irani Chai", "Biryani"] } },
            { "name": "Golconda Fort", "rating": 4.6, "img": "https://upload.wikimedia.org/wikipedia/commons/e/eb/Golconda_Fort_Hyderabad.jpg", "desc": "Medieval fort known for acoustics.", "highlights": { "buy": ["Artifacts"], "eat": ["Mandi"] } },
            { "name": "Birla Mandir", "rating": 4.9, "img": "https://upload.wikimedia.org/wikipedia/commons/f/ff/Birla_Mandir%2C_Hyderabad.jpg", "desc": "White marble temple on a hill.", "highlights": { "buy": ["Idols"], "eat": ["Prasadam"] } }
        ],
        "restaurants": [
            { "name": "Paradise Biryani", "rating": 4.7, "cuisine": "Hyderabadi", "menu": [{"i":"Chicken Biryani", "p":"350"}, {"i":"Mutton Biryani", "p":"450"}, {"i":"Double Ka Meetha", "p":"120"}] },
            { "name": "Bawarchi", "rating": 4.5, "cuisine": "Mughlai", "menu": [{"i":"Bawarchi Special", "p":"380"}, {"i":"Tandoori Chicken", "p":"250"}] },
            { "name": "Chutneys", "rating": 4.8, "cuisine": "South Indian", "menu": [{"i":"MLA Pesarattu", "p":"180"}, {"i":"Guntur Idli", "p":"140"}, {"i":"Filter Coffee", "p":"60"}] },
            { "name": "Shah Ghouse", "rating": 4.6, "cuisine": "Non-Veg", "menu": [{"i":"Haleem (Seasonal)", "p":"220"}, {"i":"Paya", "p":"300"}] }
        ]
    },
    "Delhi": {
        "places": [
            { "name": "Red Fort", "rating": 4.5, "img": "https://images.unsplash.com/photo-1598556776374-1b1b1b1b1b1b?w=800", "desc": "Mughal residence and fort.", "highlights": { "buy": ["Shawls"], "eat": ["Chaat"] } },
            { "name": "Qutub Minar", "rating": 4.7, "img": "https://images.unsplash.com/photo-1545231494-82ce132973f0?w=800", "desc": "Tallest brick minaret.", "highlights": { "buy": ["Souvenirs"], "eat": ["Kulfi"] } }
        ],
        "restaurants": [
            { "name": "Karim's", "rating": 4.9, "cuisine": "Mughlai", "menu": [{"i":"Mutton Korma", "p":"550"}, {"i":"Seekh Kebab", "p":"300"}, {"i":"Khameeri Roti", "p":"50"}] },
            { "name": "Bukhara", "rating": 4.8, "cuisine": "North Indian", "menu": [{"i":"Dal Bukhara", "p":"900"}, {"i":"Naan", "p":"200"}] },
            { "name": "Saravana Bhavan", "rating": 4.4, "cuisine": "South Indian", "menu": [{"i":"Mini Tiffin", "p":"250"}, {"i":"Dosa", "p":"180"}] }
        ]
    }
}

def init_db():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('''CREATE TABLE IF NOT EXISTS reviews
                 (id INTEGER PRIMARY KEY AUTOINCREMENT,
                  city TEXT, place_name TEXT, is_restaurant BOOLEAN,
                  user_name TEXT, rating INTEGER, text TEXT,
                  polarity REAL, impact REAL, new_place_score REAL)''')
                  
    c.execute('''CREATE TABLE IF NOT EXISTS modified_ratings
                 (city TEXT, place_name TEXT, is_restaurant BOOLEAN, current_rating REAL,
                  PRIMARY KEY (city, place_name, is_restaurant))''')
    conn.commit()
    conn.close()

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def get_hydrated_db():
    """Returns the in-memory dictionary hydrated calculating raw averages directly from SQLite."""
    import copy
    hydrated = copy.deepcopy(raw_db)
    
    conn = get_db_connection()
    
    stats = conn.execute('''
        SELECT city, place_name, is_restaurant, 
               COUNT(id) as cnt,
               AVG(rating) as avg_rating,
               SUM(CASE WHEN rating = 5 THEN 1 ELSE 0 END) as five_stars,
               AVG(impact) as avg_impact
        FROM reviews 
        GROUP BY city, place_name, is_restaurant
    ''').fetchall()
    
    stats_map = {}
    for r in stats:
        stats_map[(r['city'], r['place_name'], bool(r['is_restaurant']))] = r
        
    for city, data in hydrated.items():
        for place in data['places']:
            key = (city, place['name'], False)
            if key in stats_map:
                s = stats_map[key]
                calc = s['avg_rating'] + s['avg_impact']
                place['rating'] = round(max(1.0, min(5.0, calc)), 1)
                place['five_star_count'] = s['five_stars']
                place['review_count'] = s['cnt']
            else:
                place['rating'] = 0.0
                place['five_star_count'] = 0
                place['review_count'] = 0

        for rest in data['restaurants']:
            key = (city, rest['name'], True)
            if key in stats_map:
                s = stats_map[key]
                calc = s['avg_rating'] + s['avg_impact']
                rest['rating'] = round(max(1.0, min(5.0, calc)), 1)
                rest['five_star_count'] = s['five_stars']
                rest['review_count'] = s['cnt']
            else:
                rest['rating'] = 0.0
                rest['five_star_count'] = 0
                rest['review_count'] = 0
                
        # Must re-sort them based on strictly calculated dynamic ratings AND 5 star counts
        data['places'] = sorted(data['places'], key=lambda x: (x['rating'], x['five_star_count']), reverse=True)
        data['restaurants'] = sorted(data['restaurants'], key=lambda x: (x['rating'], x['five_star_count']), reverse=True)
        
    conn.close()
    return hydrated

def get_all_reviews():
    conn = get_db_connection()
    rows = conn.execute("SELECT * FROM reviews ORDER BY id ASC").fetchall()
    conn.close()
    return [dict(row) for row in rows]

init_db()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/data', methods=['GET'])
def get_data():
    return jsonify({"db": get_hydrated_db(), "reviews": get_all_reviews()})

@app.route('/api/review', methods=['POST'])
def add_review():
    data = request.json
    city = data.get('city')
    place_name = data.get('placeName')
    is_restaurant = data.get('isRestaurant', False)
    user_name = data.get('userName')
    rating = int(data.get('rating', 0))
    review_text = data.get('reviewText', '')

    analysis = TextBlob(review_text)
    polarity = analysis.sentiment.polarity
    impact = polarity * 0.5 

    # Need to fetch the current rating from DB or raw_db to calculate new
    current_db = get_hydrated_db()
    current_rating = 0
    if not is_restaurant:
        for p in current_db[city]['places']:
            if p['name'] == place_name: current_rating = p['rating']
    else:
        for r in current_db[city]['restaurants']:
            if r['name'] == place_name: current_rating = r['rating']

    new_rating = current_rating + impact
    new_rating = max(1.0, min(5.0, new_rating))
    new_rating_rounded = round(new_rating, 1)

    # Save to SQLite
    conn = get_db_connection()
    conn.execute('''INSERT OR REPLACE INTO modified_ratings (city, place_name, is_restaurant, current_rating) 
                    VALUES (?, ?, ?, ?)''', (city, place_name, is_restaurant, new_rating_rounded))
    
    conn.execute('''INSERT INTO reviews (city, place_name, is_restaurant, user_name, rating, text, polarity, impact, new_place_score)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)''', 
                 (city, place_name, is_restaurant, user_name, rating, review_text, round(polarity, 2), round(impact, 2), new_rating_rounded))
    conn.commit()
    
    # Fetch the newly inserted review to return identically
    last_review = conn.execute("SELECT * FROM reviews ORDER BY id DESC LIMIT 1").fetchone()
    conn.close()

    return jsonify({"success": True, "db": get_hydrated_db(), "review": dict(last_review)})

@app.route('/api/analyze', methods=['GET'])
def analyze_reviews():
    place = request.args.get('place')
    if not place:
        return jsonify({"error": "No place specified"}), 400
        
    conn = get_db_connection()
    rows = conn.execute("SELECT text FROM reviews WHERE place_name = ?", (place,)).fetchall()
    conn.close()
    
    if not rows:
        return jsonify({"summary": "Not enough reviews to analyze yet."})
        
    all_text = " ".join([r['text'] for r in rows])
    analysis = TextBlob(all_text)
    
    polarity = analysis.sentiment.polarity
    
    # Generic simple insight generator
    if polarity > 0.5:
        verdict = "extremely positive"
    elif polarity > 0.1:
        verdict = "generally positive"
    elif polarity > -0.1:
        verdict = "mixed or neutral"
    elif polarity > -0.5:
        verdict = "generally negative"
    else:
        verdict = "extremely negative"
        
    return jsonify({"summary": summary})

@app.route('/api/analyze_city', methods=['GET'])
def analyze_city_reviews():
    city = request.args.get('city')
    if not city:
        return jsonify({"error": "No city specified"}), 400
        
    current_db = get_hydrated_db()
    if city not in current_db:
        return jsonify({"error": "City not found"}), 404
        
    places = current_db[city]['places']
    if not places:
        return jsonify({"summary": "No places to analyze."})
        
    # Since they are automatically sorted by get_hydrated_db(), places[0] is the top preference
    top_place = places[0]
    
    conn = get_db_connection()
    rows = conn.execute("SELECT * FROM reviews WHERE city = ?", (city,)).fetchall()
    conn.close()
    
    if len(rows) == 0:
        return jsonify({"summary": f"There are currently no user reviews for {city}. Please leave a review to determine the top preference!"})
        
    all_text = " ".join([r['text'] for r in rows if r['text']])
    analysis = TextBlob(all_text)
    polarity = analysis.sentiment.polarity
    
    if polarity > 0.5:
        verdict = "extremely positive"
    elif polarity > 0.1:
        verdict = "generally positive"
    elif polarity > -0.1:
        verdict = "mixed or neutral"
    elif polarity > -0.5:
        verdict = "generally negative"
    else:
        verdict = "extremely negative"

    summary = f"Based on {len(rows)} reviews across {city}, the overall aggregated sentiment is {verdict} (polarity +{round(polarity, 2)}).\n\nAccording to user ratings and 5-star review counts, your top preference should definitely be **{top_place['name']}** (Rated: {top_place['rating']}⭐)! "
    
    return jsonify({"summary": summary})

@app.route('/api/analyze_restaurants', methods=['GET'])
def analyze_city_restaurants():
    city = request.args.get('city')
    if not city:
        return jsonify({"error": "No city specified"}), 400
        
    current_db = get_hydrated_db()
    if city not in current_db:
        return jsonify({"error": "City not found"}), 404
        
    rests = current_db[city]['restaurants']
    if not rests:
        return jsonify({"summary": "No restaurants to analyze."})
        
    top_rest = rests[0]
    
    conn = get_db_connection()
    rows = conn.execute("SELECT * FROM reviews WHERE city = ? AND is_restaurant = 1", (city,)).fetchall()
    conn.close()
    
    if len(rows) == 0:
        return jsonify({"summary": f"There are currently no dining reviews for {city}. Please post a review to establish the top recommendation!"})
        
    all_text = " ".join([r['text'] for r in rows if r['text']])
    analysis = TextBlob(all_text)
    polarity = analysis.sentiment.polarity
    
    if polarity > 0.5:
        verdict = "extremely positive"
    elif polarity > 0.1:
        verdict = "generally positive"
    elif polarity > -0.1:
        verdict = "mixed or neutral"
    elif polarity > -0.5:
        verdict = "generally negative"
    else:
        verdict = "extremely negative"

    summary = f"Based on {len(rows)} dining reviews across {city}, the overall sentiment is {verdict} (polarity +{round(polarity, 2)}).\n\nAccording to aggregated real-user ratings and 5-star review accumulations, the absolute top recommended restaurant is **{top_rest['name']}** (Rated: {top_rest['rating']}⭐)! "
    
    return jsonify({"summary": summary})

if __name__ == '__main__':
    app.run(port=5005, debug=True, use_reloader=False)
