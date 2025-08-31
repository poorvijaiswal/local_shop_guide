# Local Shopping Guide - Generative AI Project

A beautiful, responsive web application that provides AI-powered local shopping recommendations using Google's Gemini API.

## Features

🔥 **Modern UI/UX**
- Responsive design with gradient backgrounds
- Smooth animations and hover effects
- Card-based shopping interface
- Mobile-friendly design

🤖 **AI-Powered Recommendations**
- Google Gemini API integration
- Natural language query processing
- Structured shop recommendations
- Shopping itinerary generation

⚡ **Interactive Features**
- Real-time chat interface
- Category-based browsing
- Quick action buttons
- Regenerate suggestions

## Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Python, Flask
- **AI**: Google Gemini API
- **Styling**: Custom CSS with Flexbox/Grid

## Setup Instructions

### 1. Get Gemini API Key
1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Copy the API key for configuration

### 2. Backend Setup
```bash
# Navigate to project directory
cd "c:\Users\Poorvi\Desktop\local shop guide"

# Install Python dependencies
pip install -r requirements.txt

# Configure environment variables
# Edit .env file and add your Gemini API key:
GEMINI_API_KEY=your_actual_api_key_here

# Start Flask server
cd backend
python app.py
```

### 3. Frontend Setup
```bash
# Open frontend/index.html in your browser
# Or use a local server:
cd frontend
python -m http.server 8000
# Then visit: http://localhost:8000
```

## Usage

1. **Search**: Type queries like "Best electronics stores in Mumbai"
2. **Categories**: Click category cards for quick recommendations
3. **Quick Actions**: Use floating buttons for common queries
4. **Regenerate**: Click regenerate for new suggestions
5. **Itineraries**: Ask for shopping itineraries like "1-day shopping trip in Delhi"

## API Endpoints

- `POST /ask` - Send shopping queries
- `GET /health` - Health check
- `GET /` - API information

## Example Queries

- "Best fashion boutiques in Delhi"
- "Cheap electronics markets in Mumbai"
- "1-day shopping itinerary for Bangalore"
- "Local handicraft shops near me"
- "Best street food vendors in Kolkata"

## Project Structure
```
local shop guide/
├── frontend/
│   ├── index.html
│   ├── styles.css
│   └── script.js
├── backend/
│   └── app.py
├── .env
├── requirements.txt
└── README.md
```

## Customization

- **Styling**: Modify `frontend/styles.css` for visual changes
- **Categories**: Update category cards in `index.html`
- **API Logic**: Enhance `backend/app.py` for more features
- **Prompts**: Customize prompts in `create_shopping_prompt()` function

## Troubleshooting

1. **CORS Issues**: Ensure Flask-CORS is installed and configured
2. **API Key**: Verify Gemini API key is correctly set in .env
3. **Port Conflicts**: Change Flask port if 5000 is busy
4. **Dependencies**: Run `pip install -r requirements.txt`

## License

MIT License - Feel free to use and modify!
