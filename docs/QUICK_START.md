# Quick Start Guide - Smart Health Surveillance System

This guide will help you get the Smart Health Surveillance & Early Warning System running quickly for demonstration and development purposes.

## 🚀 System Overview

The system consists of 4 main components:
1. **Database** - PostgreSQL with health surveillance schema
2. **Backend API** - Node.js/Express with authentication & data management
3. **AI/ML Service** - Python Flask with outbreak prediction models
4. **Frontend Web App** - React.js with 3 role-based dashboards

## 📋 Prerequisites

Before starting, ensure you have:
- **Node.js** 18+ and npm/yarn
- **Python** 3.8+ and pip
- **PostgreSQL** 13+ (optional - can run without DB for demo)
- **Git** for version control

## ⚡ Quick Demo (No Database Required)

For a quick demonstration without database setup:

### 1. Start AI/ML Service (5 minutes)
```bash
cd ai-service

# Install Python dependencies
pip install -r requirements.txt

# Start AI service
python app.py
```
✅ **AI Service** running at http://localhost:5001

### 2. Start Backend API (3 minutes)
```bash
cd backend

# Install Node.js dependencies
npm install

# Start backend (will use mock data)
npm run dev
```
✅ **Backend API** running at http://localhost:5000

### 3. Start Frontend (3 minutes)
```bash
cd frontend

# Install React dependencies
npm install

# Start React development server
npm start
```
✅ **Frontend App** running at http://localhost:3000

## 🎯 Test the System

### Demo User Credentials
- **Admin User**: `admin` / `admin123`
- **ASHA Worker**: `asha001` / `asha123`
- **Household Code**: `HH001` (for QR login demo)

### Key Demo Features

1. **Visit Frontend**: http://localhost:3000
2. **Login with Demo Credentials**
3. **Try AI Predictions**: http://localhost:5001/demo-prediction
4. **Check Backend API**: http://localhost:5000/api/docs

### API Testing Examples

#### Test AI Prediction
```bash
curl -X GET http://localhost:5001/demo-prediction
```

#### Test Backend Authentication
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}'
```

#### Generate Household QR Code
```bash
curl -X GET http://localhost:5000/api/auth/generate-household-qr/HH001
```

## 📱 Frontend Dashboards (MVP Features)

### 1. Public Dashboard (Households)
- QR/Barcode household login
- Health survey forms (multilingual)
- Village risk status display
- Hygiene tips based on risk level

### 2. ASHA Worker Dashboard  
- Mobile-optimized data collection
- Household registration
- Health surveys for families
- Water quality data entry
- Offline-first with sync

### 3. Health Officer Dashboard
- Interactive map of NE India villages
- Outbreak risk visualization
- Early warning alert management
- CSV export for reports

## 🤖 AI/ML Features (MVP)

- **Dummy Prediction Model** trained on sample NE India data
- **Risk Factors**: Water quality, monsoon season, sanitation, illness patterns
- **Output**: Green/Orange/Red risk levels with confidence scores
- **REST API** for integration with frontend/backend

## 🌐 Multilingual Support

The system supports:
- **English** - Primary interface
- **Bengali** - For West Bengal, Tripura
- **Assamese** - For Assam
- **Hindi** - Universal fallback

## 📱 Offline-First Architecture

- **Service Workers** for caching
- **Local Storage** for offline data
- **Background Sync** when connectivity returns
- **PWA** capabilities for mobile app-like experience

## 🗃️ Database Setup (Optional)

If you want to set up the full database:

```bash
# Create PostgreSQL database
createdb health_surveillance_ne

# Run schema setup
psql health_surveillance_ne -f database/schema.sql

# Update backend .env with database credentials
# Then restart backend with: npm run dev
```

## 🚨 Early Warning System

The AI model predicts outbreak risk based on:
- **Water Quality**: pH, turbidity, coliform presence
- **Environmental**: Monsoon season, flooding, mosquito breeding
- **Health Indicators**: Recent illness counts, vaccination coverage
- **Infrastructure**: Drainage, toilet facilities, water storage

Risk thresholds trigger automatic alerts for households, ASHA workers, and health officers.

## 📊 Sample Data Context

The system includes realistic sample data for:
- **NE India Geography**: Assam, Manipur, Meghalaya, etc.
- **Water-borne Diseases**: Diarrhea, Cholera, Typhoid, Hepatitis A
- **Seasonal Patterns**: Monsoon-related disease spikes
- **Rural Demographics**: Family sizes, age distributions, tribal communities

## 🔧 Development Commands

### Backend
```bash
npm run dev          # Start with auto-reload
npm run lint         # Check code quality
npm run test         # Run API tests
```

### Frontend  
```bash
npm start            # Development server
npm run build        # Production build
npm run lint         # Check React components
```

### AI Service
```bash
python app.py        # Start AI service
pytest               # Run ML model tests
```

## 📈 Next Steps

After the demo, you can:
1. **Integrate Real Database** - Use PostgreSQL with actual NE India data
2. **Deploy to Cloud** - AWS, Azure, or Google Cloud
3. **Add Real ML Training** - Train models with actual health department data  
4. **Implement SMS/Email** - Real alert notifications
5. **Add More Languages** - Support for more NE tribal languages

## 🆘 Troubleshooting

### Common Issues

**Port Already in Use**
```bash
# Kill processes on ports
npx kill-port 3000 5000 5001
```

**Python Dependencies Issues**
```bash
# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

**Node.js Memory Issues**
```bash
# Increase Node.js memory limit
export NODE_OPTIONS="--max_old_space_size=4096"
```

## 📞 Support

For questions or issues:
- Check the API documentation at http://localhost:5000/api/docs
- Review the database schema in `database/schema.sql`
- Test AI endpoints at http://localhost:5001/health

---

**System Status Check**: Visit http://localhost:5000/health and http://localhost:5001/health to ensure all services are running properly.

**Built for North East India's rural and tribal communities** 🏔️🌿
