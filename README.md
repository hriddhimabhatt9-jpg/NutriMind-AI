# NutriMind AI – Smart Food & Health Assistant

**NutriMind AI** is a lightweight, full-stack health & food assistant built with Python (Flask), HTML, CSS, and Vanilla JavaScript. It leverages an advanced "Luminescent Laboratory" design system with deep cosmic obsidian backgrounds, glassmorphism, and neon accents.

## Features

- **Smart Food Recommendations**: Get context-aware food suggestions based on your diet type, mood, and health goals.
- **"What Should I Eat Now?" (30s AI)**: A one-click feature that gives you instant, healthy food suggestions with a dynamic health score.
- **AI Food Scanner**: Simulate scanning food items to retrieve nutritional data, detect hidden ingredients (like sugar, salt, and preservatives), and find healthier alternatives. Features a simulated camera viewport.
- **Habit Intelligence & Diet DNA**: Tracks your eating history to analyze your habits and classify your diet into profiles (Healthy Eater, Balanced Eater, Junk Food Lover).
- **"Is This Healthy?" Quick Checker**: Instantly verify if a specific food is healthy, why, and what you could eat instead.
- **AI Chatbot Agent**: A built-in, rule-based NLP chatbot that gives personalized advice and answers nutrition-related queries.
- **Nearby Hospital Finder**: Uses Geolocation API to find hospitals and clinics near you.
- **User Profile System**: Onboarding modal to collect user data (Age, BMI, Diet, Goals) for personalized AI advice and tracking.
- **Premium UI/UX**: Tonal layering, glowing elements, BENTO grids, and fluid animations for a stunning experience.

## Tech Stack

- **Backend**: Python (Flask 3.0.0)
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Database/Storage**: Lightweight JSON storage (`data.json`, `user.json`, `hospitals.json`) for <1MB fast execution.
- **Design System**: Luminescent Laboratory (Space Grotesk + Inter fonts).

## Running the Project

### Prerequisites
- Python 3.8+ installed.

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/hriddhimabhatt9-jpg/NutriMind-AI.git
   cd NutriMind-AI
   ```

2. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Run the server:**
   ```bash
   python app.py
   ```

4. **Access the application:**
   Open your browser and navigate to `http://127.0.0.1:5000`

## Project Structure

- `app.py`: Flask backend, routing, and logic.
- `data.json`: Comprehensive food database with macros, health scores, warnings, and alternatives. Also stores user history.
- `user.json`: Persistent user profile data.
- `hospitals.json`: Sample dataset of nearby healthcare facilities.
- `templates/index.html`: The main single-page application structure.
- `static/style.css`: All the UI styling and animations.
- `static/script.js`: Frontend logic for interacting with the backend, managing state, camera access, and chatbot features.

## Future Roadmap

- Integrate a real OCR library (e.g., Tesseract) for live label scanning.
- Replace lightweight JSON storage with a scalable SQL/NoSQL DB when project size constraints are lifted.
- Full deployment on Vercel/Render.

## License

This project is licensed under the MIT License.
