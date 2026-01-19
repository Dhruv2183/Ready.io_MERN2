# 🚨 Emergency Dispatch Dashboard

A full-stack MERN application to coordinate emergency response units with AI-driven incident severity classification.

![Dashboard Preview](https://via.placeholder.com/800x400?text=Emergency+Dispatch+Dashboard)

## ✨ Features

- **Live Map View** - Leaflet map showing real-time unit locations and incidents
- **AI Severity Classification** - Automatic incident classification (low/medium/high) using OpenAI
- **Smart Dispatch** - Suggest nearest available units for quick response
- **Response Time Tracking** - Monitor dispatch-to-resolution times
- **Performance Metrics** - Visual analytics and statistics dashboard

## 🛠️ Tech Stack

- **Frontend**: React 19, Vite, Leaflet.js
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Geospatial Queries
- **AI**: OpenAI API (with fallback classifier)

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- OpenAI API key (optional - fallback classifier available)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Ready.io_MERN2
   ```

2. **Setup Backend**
   ```bash
   cd server
   npm install
   
   # Configure environment
   cp .env.example .env
   # Edit .env with your MongoDB URI and OpenAI key
   ```

3. **Setup Frontend**
   ```bash
   cd ../client
   npm install
   ```

4. **Generate Sample Data**
   ```bash
   cd ..
   node scripts/generateData.js
   ```

5. **Start the Application**
   ```bash
   # Terminal 1: Start backend
   cd server
   npm run dev
   
   # Terminal 2: Start frontend
   cd client
   npm run dev
   ```

6. Open http://localhost:5173 in your browser

## 📁 Project Structure

```
Ready.io_MERN2/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   │   ├── Map.jsx
│   │   │   ├── IncidentPanel.jsx
│   │   │   ├── DispatchPanel.jsx
│   │   │   └── MetricsPanel.jsx
│   │   ├── services/       # API client
│   │   ├── App.jsx
│   │   └── App.css
│   └── package.json
├── server/                 # Express backend
│   ├── config/             # Database config
│   ├── models/             # MongoDB schemas
│   ├── routes/             # API routes
│   ├── services/           # AI classifier
│   └── server.js
├── scripts/
│   └── generateData.js     # Sample data generator
└── README.md
```

## 🎮 Usage

1. **View Incidents** - The map displays all active incidents with color-coded severity markers
2. **Dispatch Units** - Click "Dispatch" on a pending incident to assign a unit
3. **Resolve Incidents** - Click "Resolve" when an incident is complete
4. **Monitor Metrics** - Track response times and performance in real-time

## 📡 API Endpoints

### Incidents
- `GET /api/incidents` - List all incidents
- `POST /api/incidents` - Create incident (AI auto-classifies severity)
- `PUT /api/incidents/:id/dispatch` - Dispatch unit to incident
- `PUT /api/incidents/:id/resolve` - Mark incident as resolved

### Units
- `GET /api/units` - List all units
- `GET /api/units/nearby/:incidentId` - Find nearest available units
- `PUT /api/units/:id/status` - Update unit status

## 🎨 UI Features

- Modern dark theme with glassmorphism effects
- Responsive layout with smooth animations
- Real-time data refresh (10s interval)
- Interactive map markers with popups
- Filter incidents by status and severity

## 📝 License

MIT License - feel free to use for any purpose.
