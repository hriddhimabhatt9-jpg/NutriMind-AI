"""
============================================================
  NutriMind AI - Smart Food & Health Assistant  (v2.0)
  Backend: Flask (Python)
  Run    : py -3 app.py
============================================================
  Routes:
    GET  /            -> Main UI
    POST /recommend   -> Smart food recommendations
    POST /thirty_sec  -> "What Should I Eat Now?" instant pick
    POST /scan        -> Food Scanner (text-based)
    POST /scan-camera -> Food Scanner (camera capture simulation)
    POST /check       -> "Is This Healthy?" quick checker
    POST /analyze     -> Habit Intelligence + Diet DNA
    GET  /profile     -> Fetch user profile
    POST /profile     -> Save / update user profile
    POST /chat        -> AI Chatbot response
    GET  /hospitals   -> Nearby hospital finder
============================================================
"""

from flask import Flask, render_template, request, jsonify
import json, os, random, math, re
from datetime import datetime

# -------------------------------------------
# App Configuration
# -------------------------------------------
app = Flask(__name__)
BASE = os.path.dirname(__file__)
DATA_FILE      = os.path.join(BASE, 'data.json')
USER_FILE      = os.path.join(BASE, 'user.json')
HOSPITAL_FILE  = os.path.join(BASE, 'hospitals.json')


# -------------------------------------------
# Helper: Load / Save JSON
# -------------------------------------------
def load_json(path, default=None):
    if default is None:
        default = {}
    if not os.path.exists(path):
        return default
    with open(path, 'r', encoding='utf-8') as f:
        return json.load(f)

def save_json(path, data):
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

def load_data():
    return load_json(DATA_FILE, {"foods": [], "history": []})

def save_data(data):
    save_json(DATA_FILE, data)

def load_user():
    return load_json(USER_FILE, {})

def save_user(profile):
    save_json(USER_FILE, profile)


# -------------------------------------------
# Helper: Compute contextual health score
# -------------------------------------------
def compute_score(food, mood='', goal=''):
    base = food.get('health_score', 50)
    mood_bonus = 5 if mood in food.get('mood_tags', []) else 0
    goal_bonus = 5 if goal in food.get('goal_tags', []) else 0
    return min(100, base + mood_bonus + goal_bonus)


# -------------------------------------------
# Helper: Detect hidden ingredients
# -------------------------------------------
def detect_hidden_ingredients(food):
    detections = []
    warnings = [w.lower() for w in food.get('warnings', [])]
    if food['macros']['carbs'] > 35 and food.get('health_score', 100) < 50:
        detections.append("High Sugar Content Detected")
    if any('salt' in w or 'sodium' in w for w in warnings):
        detections.append("High Sodium / Salt Detected")
    if any('preserv' in w or 'tbhq' in w or 'msg' in w for w in warnings):
        detections.append("Preservatives / Additives Detected")
    if any('trans' in w for w in warnings):
        detections.append("Trans Fats Detected")
    if any('artificial' in w for w in warnings):
        detections.append("Artificial Flavors / Sweeteners")
    return detections


# -------------------------------------------
# Helper: Haversine distance (km)
# -------------------------------------------
def haversine(lat1, lon1, lat2, lon2):
    R = 6371
    d_lat = math.radians(lat2 - lat1)
    d_lon = math.radians(lon2 - lon1)
    a = (math.sin(d_lat / 2) ** 2 +
         math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) *
         math.sin(d_lon / 2) ** 2)
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


# =============================================
#  ROUTE: Main Page
# =============================================
@app.route('/')
def index():
    return render_template('index.html')


# =============================================
#  ROUTE: User Profile
# =============================================
@app.route('/profile', methods=['GET'])
def get_profile():
    """Return stored user profile."""
    profile = load_user()
    return jsonify(profile)


@app.route('/profile', methods=['POST'])
def save_profile():
    """Save or update user profile."""
    data = request.json
    profile = {
        "name":       data.get('name', '').strip(),
        "age":        data.get('age', 0),
        "gender":     data.get('gender', ''),
        "height":     data.get('height', 0),
        "weight":     data.get('weight', 0),
        "diet":       data.get('diet', 'vegetarian'),
        "goal":       data.get('goal', 'maintenance'),
        "allergies":  data.get('allergies', ''),
        "created_at": datetime.now().strftime("%Y-%m-%d %H:%M")
    }
    # Calculate BMI
    h_m = profile['height'] / 100 if profile['height'] > 0 else 1
    profile['bmi'] = round(profile['weight'] / (h_m * h_m), 1) if profile['weight'] > 0 else 0
    if profile['bmi'] < 18.5:
        profile['bmi_category'] = 'Underweight'
    elif profile['bmi'] < 25:
        profile['bmi_category'] = 'Normal'
    elif profile['bmi'] < 30:
        profile['bmi_category'] = 'Overweight'
    else:
        profile['bmi_category'] = 'Obese'
    save_user(profile)
    return jsonify({"status": "saved", "profile": profile})


# =============================================
#  ROUTE: Smart Food Recommendations
# =============================================
@app.route('/recommend', methods=['POST'])
def recommend():
    req   = request.json
    diet  = req.get('diet', '').lower()
    mood  = req.get('mood', '').lower()
    goal  = req.get('goal', '').lower()

    # Override with profile if available
    profile = load_user()
    if profile.get('diet'):
        diet = diet or profile['diet']
    if profile.get('goal'):
        goal = goal or profile['goal']

    data  = load_data()
    foods = data.get('foods', [])

    # Filter by diet
    pool = [f for f in foods if f['type'] == 'vegetarian'] if diet == 'vegetarian' else list(foods)

    # Filter out allergens
    allergies = [a.strip().lower() for a in profile.get('allergies', '').split(',') if a.strip()]
    if allergies:
        pool = [f for f in pool if not any(a in f['name'].lower() for a in allergies)]

    # Score and sort
    scored = [{**f, '_score': compute_score(f, mood, goal)} for f in pool]
    scored.sort(key=lambda x: x['_score'], reverse=True)

    mood_picks = [f for f in scored if mood in f.get('mood_tags', [])]
    goal_picks = [f for f in scored if goal in f.get('goal_tags', [])]

    seen = set()
    recs = []
    for f in mood_picks + goal_picks + scored:
        if f['name'] not in seen:
            seen.add(f['name'])
            recs.append(f)
        if len(recs) >= 4:
            break
    while len(recs) < 3 and scored:
        pick = scored.pop(0)
        if pick['name'] not in seen:
            recs.append(pick)
            seen.add(pick['name'])
    for r in recs:
        r.pop('_score', None)
    return jsonify({"recommendations": recs})


# =============================================
#  ROUTE: "What Should I Eat Now?"
# =============================================
@app.route('/thirty_sec', methods=['POST'])
def thirty_sec():
    data  = load_data()
    foods = data.get('foods', [])
    healthy = [f for f in foods if f.get('health_score', 0) >= 80]
    if not healthy:
        healthy = foods
    pick = random.choice(healthy)
    return jsonify({
        "suggestion":   pick['name'],
        "reason":       pick['reason'],
        "health_score": pick['health_score'],
        "calories":     pick['calories'],
        "type":         pick['type'],
        "image":        pick.get('image'),
        "emoji":        pick.get('emoji', '')
    })


# =============================================
#  ROUTE: Food Scanner (text input)
# =============================================
@app.route('/scan', methods=['POST'])
def scan():
    req       = request.json
    item_name = req.get('food_name', '').strip().lower()
    data      = load_data()
    foods     = data.get('foods', [])

    found = None
    for f in foods:
        if f['name'].lower() == item_name:
            found = f; break
    if not found:
        for f in foods:
            if item_name in f['name'].lower() or f['name'].lower() in item_name:
                found = f; break
    if not found:
        found = {
            "name": item_name.title() or "Unknown Food",
            "calories": random.randint(120, 500),
            "macros": {"protein": random.randint(2,25), "carbs": random.randint(10,55), "fat": random.randint(2,25)},
            "type": "unknown", "health_score": random.randint(25,65),
            "warnings": ["Simulated -- not in database"],
            "alternative": "Try a whole fruit or vegetable",
            "category": "unknown", "mood_tags": [], "goal_tags": [],
            "reason": "This item is not in our database. Results are simulated.",
            "image": None, "emoji": "\U0001f37d"
        }

    hidden = detect_hidden_ingredients(found)
    data['history'].append({
        "name": found['name'], "calories": found['calories'],
        "health_score": found.get('health_score', 50),
        "category": found.get('category', 'unknown'),
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M")
    })
    save_data(data)
    return jsonify({"result": found, "hidden_ingredients": hidden})


# =============================================
#  ROUTE: Camera Scanner (simulated detection)
# =============================================
@app.route('/scan-camera', methods=['POST'])
def scan_camera():
    """
    Simulate food detection from a camera capture.
    In a real app this would use ML/OCR. Here we pick a random food
    from the DB to demonstrate the flow.
    """
    data  = load_data()
    foods = data.get('foods', [])
    pick  = random.choice(foods) if foods else None
    if not pick:
        return jsonify({"error": "No food data available"}), 400

    hidden = detect_hidden_ingredients(pick)
    data['history'].append({
        "name": pick['name'], "calories": pick['calories'],
        "health_score": pick.get('health_score', 50),
        "category": pick.get('category', 'unknown'),
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M")
    })
    save_data(data)
    return jsonify({"result": pick, "hidden_ingredients": hidden, "detected": True})


# =============================================
#  ROUTE: "Is This Healthy?" Quick Checker
# =============================================
@app.route('/check', methods=['POST'])
def check():
    req       = request.json
    item_name = req.get('food_name', '').strip().lower()
    data      = load_data()
    foods     = data.get('foods', [])

    found = None
    for f in foods:
        if f['name'].lower() == item_name:
            found = f; break
    if not found:
        for f in foods:
            if item_name in f['name'].lower() or f['name'].lower() in item_name:
                found = f; break
    if not found:
        return jsonify({
            "status": "Unknown", "health_score": None,
            "reason": "This food is not in our database. Check the label for sugar, sodium, and preservatives.",
            "alternative": "Swap for a whole fruit or vegetable.", "warnings": []
        })
    status = "Healthy" if found['health_score'] >= 65 else "Not Healthy"
    return jsonify({
        "status": status, "health_score": found['health_score'],
        "reason": found.get('reason', ''),
        "alternative": found.get('alternative') or "No swap needed -- this is already a great choice!",
        "warnings": found.get('warnings', [])
    })


# =============================================
#  ROUTE: AI Chatbot
# =============================================
@app.route('/chat', methods=['POST'])
def chat():
    """
    Rule-based NLP chatbot with keyword matching.
    Uses the user profile for personalized responses.
    """
    req     = request.json
    message = req.get('message', '').strip().lower()
    profile = load_user()
    data    = load_data()
    foods   = data.get('foods', [])
    name    = profile.get('name', 'friend')

    if not message:
        return jsonify({"reply": "I didn't catch that. Could you try again?"})

    # ---- Greetings ----
    if re.search(r'\b(hi|hello|hey|yo|sup)\b', message):
        return jsonify({"reply": f"Hey {name}! I'm your NutriMind AI assistant. Ask me about food, nutrition, or health tips!"})

    # ---- What to eat / suggest food ----
    if re.search(r'(what should i eat|suggest|recommend|food for me|hungry)', message):
        goal   = profile.get('goal', 'maintenance')
        diet   = profile.get('diet', 'vegetarian')
        pool   = [f for f in foods if f.get('health_score', 0) >= 70]
        if diet == 'vegetarian':
            pool = [f for f in pool if f['type'] == 'vegetarian']
        if 'weight loss' in goal or 'lose' in message:
            pool = [f for f in pool if f['calories'] < 250] or pool
        elif 'muscle' in goal or 'gain' in message:
            pool = [f for f in pool if f['macros']['protein'] > 10] or pool
        picks = random.sample(pool, min(3, len(pool)))
        names = ', '.join(p['name'] for p in picks)
        cals  = ', '.join(f"{p['calories']}kcal" for p in picks)
        return jsonify({
            "reply": f"Based on your {goal} goal, I suggest: **{names}** ({cals}). All great choices for you, {name}!"
        })

    # ---- Is X healthy? ----
    if re.search(r'(is .+ healthy|healthy\?|good for me)', message):
        # Extract food name
        food_match = re.search(r'is\s+(.+?)\s+(healthy|good)', message)
        if food_match:
            query = food_match.group(1).strip()
            found = None
            for f in foods:
                if query in f['name'].lower() or f['name'].lower() in query:
                    found = f; break
            if found:
                if found['health_score'] >= 65:
                    return jsonify({"reply": f"Yes! **{found['name']}** is healthy with a score of {found['health_score']}/100. {found['reason']}"})
                else:
                    alt = found.get('alternative', 'a healthier option')
                    return jsonify({"reply": f"**{found['name']}** scores only {found['health_score']}/100. I'd suggest trying **{alt}** instead."})
        return jsonify({"reply": "I'm not sure about that food. Try asking about specific items like 'Is pizza healthy?'"})

    # ---- Weight loss ----
    if re.search(r'(weight loss|lose weight|slim|diet plan|low calorie)', message):
        low_cal = [f for f in foods if f['calories'] < 200 and f.get('health_score', 0) >= 75]
        picks   = random.sample(low_cal, min(3, len(low_cal))) if low_cal else []
        if picks:
            names = ', '.join(p['name'] for p in picks)
            return jsonify({"reply": f"For weight loss, try these low-calorie powerhouses: **{names}**. Stay consistent, {name}!"})
        return jsonify({"reply": "For weight loss, focus on lean proteins, vegetables, and whole grains. Avoid processed foods!"})

    # ---- Muscle gain ----
    if re.search(r'(muscle|protein|bulk|gain|strength)', message):
        high_p = [f for f in foods if f['macros']['protein'] > 15 and f.get('health_score', 0) >= 60]
        picks  = random.sample(high_p, min(3, len(high_p))) if high_p else []
        if picks:
            names = ', '.join(f"{p['name']} ({p['macros']['protein']}g protein)" for p in picks)
            return jsonify({"reply": f"For muscle gain, load up on: **{names}**. Pair with regular workouts!"})
        return jsonify({"reply": "Focus on high-protein foods like eggs, chicken, paneer, and lentils for muscle growth."})

    # ---- Stress eating ----
    if re.search(r'(stress|anxious|anxiety|nervous|overwhelmed)', message):
        calm = [f for f in foods if 'stressed' in f.get('mood_tags', []) and f.get('health_score', 0) >= 70]
        picks = random.sample(calm, min(3, len(calm))) if calm else []
        if picks:
            names = ', '.join(p['name'] for p in picks)
            return jsonify({"reply": f"When stressed, try: **{names}**. They contain nutrients that naturally calm you down."})
        return jsonify({"reply": "When stressed, try almonds, dark chocolate, or green tea. Avoid junk food -- it makes stress worse!"})

    # ---- BMI / body ----
    if re.search(r'(bmi|body mass|my weight|my health)', message):
        if profile.get('bmi'):
            return jsonify({
                "reply": f"Your BMI is **{profile['bmi']}** ({profile['bmi_category']}). "
                         f"{'Great shape!' if profile['bmi_category'] == 'Normal' else 'Let me suggest a personalized plan.'}"
            })
        return jsonify({"reply": "Set up your profile first so I can calculate your BMI and give personalized advice!"})

    # ---- Calories ----
    if re.search(r'(calorie|kcal|how many calories)', message):
        for f in foods:
            if any(word in message for word in f['name'].lower().split()):
                return jsonify({"reply": f"**{f['name']}** has {f['calories']} kcal per serving. Macros: {f['macros']['protein']}g protein, {f['macros']['carbs']}g carbs, {f['macros']['fat']}g fat."})
        return jsonify({"reply": "Tell me a specific food and I'll give you the calorie breakdown!"})

    # ---- Thank you ----
    if re.search(r'(thank|thanks|thx)', message):
        return jsonify({"reply": f"You're welcome, {name}! I'm always here to help with your nutrition goals. Stay healthy!"})

    # ---- Goodbye ----
    if re.search(r'(bye|goodbye|see you|cya)', message):
        return jsonify({"reply": f"Goodbye, {name}! Remember to eat smart and live better. See you soon!"})

    # ---- Help ----
    if re.search(r'(help|what can you do|features)', message):
        return jsonify({
            "reply": "I can help you with:\n"
                     "- **Food suggestions** based on your profile\n"
                     "- **Health checks** for any food\n"
                     "- **Calorie info** and macro breakdowns\n"
                     "- **Stress eating** advice\n"
                     "- **BMI analysis** and more!\n\n"
                     "Just ask me anything about nutrition!"
        })

    # ---- Fallback ----
    fallbacks = [
        f"Interesting question, {name}! I'm best at nutrition advice. Try asking 'What should I eat?' or 'Is pizza healthy?'",
        f"I'm not sure about that, but I can help with food recommendations, health checks, and diet planning!",
        f"Hmm, let me think... Try asking about specific foods, weight loss, or muscle gain tips!",
    ]
    return jsonify({"reply": random.choice(fallbacks)})


# =============================================
#  ROUTE: Nearby Hospitals
# =============================================
@app.route('/hospitals', methods=['GET'])
def hospitals():
    """
    Accept query params: lat, lng (user location)
    Returns hospitals sorted by distance.
    """
    user_lat = request.args.get('lat', type=float)
    user_lng = request.args.get('lng', type=float)

    hospital_list = load_json(HOSPITAL_FILE, [])

    results = []
    for h in hospital_list:
        if user_lat is not None and user_lng is not None:
            dist = haversine(user_lat, user_lng, h['lat'], h['lng'])
        else:
            dist = random.uniform(1.0, 15.0)
        results.append({
            "name":       h['name'],
            "type":       h['type'],
            "distance":   round(dist, 1),
            "phone":      h.get('phone', ''),
            "speciality": h.get('speciality', '')
        })

    results.sort(key=lambda x: x['distance'])
    return jsonify({"hospitals": results})


# =============================================
#  ROUTE: Habit Intelligence + Diet DNA
# =============================================
@app.route('/analyze', methods=['POST'])
def analyze():
    data    = load_data()
    history = data.get('history', [])

    if not history:
        return jsonify({
            "total_calories": 0, "items_tracked": 0, "healthy_count": 0,
            "junk_count": 0, "healthy_ratio": 0,
            "profile": "No Data Yet", "suggestions": "Start scanning food items to build your personal Diet DNA!",
            "patterns": []
        })

    total_calories = sum(i.get('calories', 0) for i in history)
    healthy_count  = sum(1 for i in history if i.get('health_score', 0) >= 65)
    junk_count     = len(history) - healthy_count
    ratio          = int((healthy_count / len(history)) * 100)

    if ratio >= 75:   profile_label = "Healthy Eater"
    elif ratio <= 35: profile_label = "Junk Food Lover"
    else:             profile_label = "Balanced Eater"

    patterns = []
    from collections import Counter
    junk_names = [h['name'] for h in history if h.get('category') == 'junk']
    if len(junk_names) >= 3:
        top = Counter(junk_names).most_common(1)
        if top:
            patterns.append(f"You've eaten \"{top[0][0]}\" {top[0][1]} time(s). Consider a healthier swap.")
    if junk_count > healthy_count:
        patterns.append("You eat more junk than healthy food. Replace one item per day with fruit or yogurt.")
    if len(history) >= 5 and ratio < 50:
        patterns.append("Your history shows stress-eating patterns. Try green tea or dark chocolate instead.")

    if ratio >= 75:   suggestion = "Outstanding! Your habits show consistent healthy choices. Keep this momentum!"
    elif ratio >= 50: suggestion = "Good balance, but there's room for improvement. Swap one daily treat for a healthier option."
    elif ratio >= 35: suggestion = "You're leaning towards junk food. Try prepping healthy snacks to resist cravings."
    else:             suggestion = "Health alert! Most choices are unhealthy. Start small -- add one fruit per day."

    return jsonify({
        "total_calories": total_calories, "items_tracked": len(history),
        "healthy_count": healthy_count, "junk_count": junk_count,
        "healthy_ratio": ratio, "profile": profile_label,
        "suggestions": suggestion, "patterns": patterns
    })


# -------------------------------------------
# Run
# -------------------------------------------
if __name__ == '__main__':
    print("\n  NutriMind AI v2.0 is running!")
    print("  -> Open http://127.0.0.1:5000 in your browser\n")
    app.run(debug=True, port=5000)
