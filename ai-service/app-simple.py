#!/usr/bin/env python3
"""
Smart Health Surveillance AI/ML Service - SIMPLIFIED VERSION
Quick demo without complex ML dependencies
"""

import os
import logging
import random
import json
from datetime import datetime
from flask import Flask, request, jsonify
from flask_cors import CORS

# Initialize Flask app
app = Flask(__name__)
CORS(app, origins=['http://localhost:3000', 'http://localhost:5000'])

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Simple prediction logic (replaces ML model for demo)
def generate_mock_prediction(features=None):
    """Generate mock outbreak prediction for demo purposes"""
    
    # Mock risk calculation based on simple rules
    risk_factors = features or {}
    
    risk_score = 0.0
    
    # Water quality factors
    if risk_factors.get('coliform_present', 0):
        risk_score += 0.3
    if risk_factors.get('ph_level', 7.0) < 6.5 or risk_factors.get('ph_level', 7.0) > 8.5:
        risk_score += 0.2
    if risk_factors.get('turbidity', 0) > 5:
        risk_score += 0.2
        
    # Environmental factors  
    if risk_factors.get('monsoon_season', 0):
        risk_score += 0.2
    if risk_factors.get('flooding_recent', 0):
        risk_score += 0.15
    if risk_factors.get('mosquito_breeding', 0):
        risk_score += 0.1
        
    # Health factors
    illness_count = risk_factors.get('recent_illness_count', 0)
    if illness_count > 3:
        risk_score += 0.25
    elif illness_count > 1:
        risk_score += 0.1
        
    # Add some randomness for demo variety
    risk_score += random.uniform(-0.1, 0.1)
    risk_score = max(0.0, min(1.0, risk_score))
    
    # Determine risk level
    if risk_score < 0.3:
        risk_level = 'green'
    elif risk_score < 0.7:
        risk_level = 'orange'  
    else:
        risk_level = 'red'
        
    return {
        "risk_level": risk_level,
        "risk_score": round(risk_score, 3),
        "probabilities": {
            "green": round(max(0, 1 - risk_score), 3),
            "orange": round(min(risk_score * 2, 1 - risk_score), 3),
            "red": round(max(0, risk_score - 0.5) * 2, 3)
        },
        "contributing_factors": {
            "water_quality": 0.4 if risk_factors.get('coliform_present') else 0.1,
            "environmental": 0.3 if risk_factors.get('monsoon_season') else 0.1,
            "health_indicators": 0.3 if illness_count > 2 else 0.1
        },
        "model_version": "demo-v1.0"
    }

# API Routes
@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        "status": "healthy",
        "service": "Smart Health Surveillance AI Service (Demo)",
        "version": "demo-v1.0",
        "timestamp": datetime.utcnow().isoformat(),
        "model_status": "mock_ready"
    })

@app.route('/predict', methods=['POST'])
def predict():
    """Predict outbreak risk for household/village"""
    try:
        if not request.json:
            return jsonify({
                "status": "error",
                "message": "No JSON data provided"
            }), 400
        
        features = request.json.get('features', {})
        
        # Generate mock prediction
        prediction_result = generate_mock_prediction(features)
        
        return jsonify({
            "status": "success",
            "message": "Prediction successful (mock)",
            "data": prediction_result,
            "timestamp": datetime.utcnow().isoformat()
        })
        
    except Exception as e:
        logger.error(f"Prediction failed: {str(e)}")
        return jsonify({
            "status": "error",
            "message": f"Prediction failed: {str(e)}"
        }), 500

@app.route('/demo-prediction', methods=['GET'])
def demo_prediction():
    """Demo prediction for NE India rural household"""
    try:
        # Sample household from rural NE India during monsoon
        demo_features = {
            'village_population': 800,
            'family_size': 6,
            'age_avg': 32,
            'children_under_5': 2,
            'elderly_over_65': 1,
            'water_source_quality': 2,  # Poor quality
            'water_storage_type': 1,    # Open storage
            'drainage_status': 1,       # Poor drainage
            'toilet_facility': 2,       # Basic facility
            'monsoon_season': 1,        # During monsoon
            'flooding_recent': 1,       # Recent flooding
            'mosquito_breeding': 1,     # Breeding sites present
            'recent_illness_count': 4,  # High illness count
            'vaccination_coverage': 0.4, # Low coverage
            'distance_to_health_center': 25,
            'ph_level': 6.2,           # Slightly acidic
            'turbidity': 8.5,          # High turbidity
            'coliform_present': 1,     # Coliform detected
            'chlorine_residual': 0.1   # Low chlorine
        }
        
        prediction = generate_mock_prediction(demo_features)
        
        return jsonify({
            "status": "success",
            "message": "Demo prediction for NE India rural household",
            "data": {
                "scenario": "Rural household in NE India during monsoon season with poor water quality",
                "input_features": demo_features,
                "prediction": prediction
            }
        })
        
    except Exception as e:
        logger.error(f"Demo prediction failed: {str(e)}")
        return jsonify({
            "status": "error",
            "message": f"Demo prediction failed: {str(e)}"
        }), 500

@app.route('/train', methods=['POST'])
def train_model():
    """Mock model training endpoint"""
    return jsonify({
        "status": "success",
        "message": "Mock training completed (no actual ML model)",
        "model_metadata": {
            "version": "demo-v1.0",
            "trained_at": datetime.utcnow().isoformat(),
            "accuracy": 0.85,
            "note": "This is a demo version without real ML training"
        }
    })

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5001))
    logger.info(f"Starting AI service on port {port} (DEMO MODE - no real ML)")
    app.run(host='0.0.0.0', port=port, debug=True)
