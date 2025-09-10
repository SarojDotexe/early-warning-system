# Smart Health Surveillance & Early Warning System
## For North East India Rural & Tribal Communities

A comprehensive web-based MVP designed to address water-borne diseases (Diarrhea, Cholera, Typhoid, Hepatitis A) common in NE rural belts, especially during monsoons.

## 🌍 System Context

- **Target Diseases**: Water-borne diseases prevalent in NE India
- **Target Users**: Rural and tribal communities with limited internet access
- **Key Features**: Offline-first data entry, multilingual support, AI-powered early warning
- **Deployment**: Optimized for low-connectivity environments

## 🏗️ Architecture

```
├── frontend/          # React.js + TailwindCSS web application
├── backend/           # Node.js/Express API server
├── ai-service/        # Python Flask ML service
├── database/          # PostgreSQL schema and migrations
└── docs/              # Documentation and deployment guides
```

## 🎯 Key Features

### 1. Public Dashboard (Households)
- QR/Barcode household login
- Health survey forms in tribal languages
- Village risk status (Green/Orange/Red)
- Early warning notifications
- Hygiene tips and precautions

### 2. ASHA Worker Dashboard
- Mobile-optimized data collection
- Offline-first with sync capability
- Household and individual health tracking
- Water quality data entry
- Multilingual interface

### 3. Health Officer Dashboard
- Interactive NE India map (district → village drill-down)
- Real-time outbreak risk visualization
- Resource planning tools
- CSV export for health departments
- Early warning alert management

## 🤖 AI/ML Integration

- **MVP**: Dummy predictions with sample NE datasets
- **Future**: Random Forest/Logistic Regression models
- **Features**: Illness patterns, water quality, seasonal factors
- **Endpoints**: `/train` and `/predict` for model management

## 🌐 Technical Stack

- **Frontend**: React.js, TailwindCSS, PWA support
- **Backend**: Node.js, Express, PostgreSQL
- **AI Service**: Python, Flask/FastAPI, scikit-learn
- **Maps**: Leaflet.js for NE terrain visualization
- **Offline**: Service Workers, IndexedDB
- **i18n**: Support for Assamese, Bengali, Hindi, English

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.8+
- PostgreSQL 13+

### Installation

1. **Clone and setup**
   ```bash
   cd smart-health-surveillance-ne
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   npm run setup-db
   npm start
   ```

3. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   npm start
   ```

4. **AI Service Setup**
   ```bash
   cd ai-service
   pip install -r requirements.txt
   python app.py
   ```

## 📱 Mobile Support

- Progressive Web App (PWA) capabilities
- Offline-first architecture
- Touch-optimized interfaces
- QR code scanning support

## 🌏 Localization

Supports major languages of North East India:
- **Assamese** (Primary)
- **Bengali** 
- **Hindi**
- **English**

## 🔒 Security & Privacy

- Role-based access control
- Household data anonymization
- Secure API endpoints
- GDPR-compliant data handling

## 📊 Sample Data

The system includes sample datasets representing:
- NE India districts and villages
- Common water-borne disease patterns
- Monsoon seasonal variations
- Tribal community demographics

## 🎨 Design Principles

- **Radical Simplicity**: Low-tech user friendly
- **Accessibility**: Works with limited literacy
- **Cultural Sensitivity**: Tribal language support
- **Resilience**: Offline-first architecture

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in this repository
- Contact: [health.surveillance.ne@example.com]

---

**Built with ❤️ for North East India's rural communities**
