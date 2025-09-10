#!/usr/bin/env python3
"""
Smart Health Surveillance AI/ML Service
Designed for North East India Rural & Tribal Communities
"""

import os
import logging
from datetime import datetime
from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score
import joblib
import json

# Initialize Flask app
app = Flask(__name__)
CORS(app, origins=['http://localhost:3000', 'http://localhost:5000'])

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Global variables for model and scaler
current_model = None
current_scaler = None
model_version = "v1.0"
model_metadata = {
    "version": model_version,
    "trained_at": None,
    "accuracy": None,
    "features": []
}

# Sample NE India health surveillance data for MVP
def generate_sample_data():
    """Generate sample data representing NE India health surveillance scenarios"""
    np.random.seed(42)  # For reproducible results
    
    # Generate 1000 sample records
    n_samples = 1000
    
    data = {
        # Demographics
        'village_population': np.random.randint(100, 2000, n_samples),
        'family_size': np.random.randint(2, 10, n_samples),
        'age_avg': np.random.normal(35, 15, n_samples),
        'children_under_5': np.random.randint(0, 3, n_samples),
        'elderly_over_65': np.random.randint(0, 2, n_samples),
        
        # Water and Sanitation
        'water_source_quality': np.random.randint(1, 5, n_samples),  # 1=poor, 5=excellent
        'water_storage_type': np.random.randint(1, 4, n_samples),   # 1=open, 4=covered
        'drainage_status': np.random.randint(1, 4, n_samples),      # 1=none, 4=good
        'toilet_facility': np.random.randint(1, 4, n_samples),      # 1=open defecation, 4=flush
        
        # Environmental factors
        'monsoon_season': np.random.choice([0, 1], n_samples, p=[0.6, 0.4]),
        'flooding_recent': np.random.choice([0, 1], n_samples, p=[0.8, 0.2]),
        'mosquito_breeding': np.random.choice([0, 1], n_samples, p=[0.7, 0.3]),
        
        # Health indicators
        'recent_illness_count': np.random.poisson(2, n_samples),
        'vaccination_coverage': np.random.uniform(0.3, 0.9, n_samples),
        'distance_to_health_center': np.random.exponential(15, n_samples),
        
        # Water quality tests
        'ph_level': np.random.normal(7.0, 1.0, n_samples),
        'turbidity': np.random.exponential(5, n_samples),
        'coliform_present': np.random.choice([0, 1], n_samples, p=[0.6, 0.4]),
        'chlorine_residual': np.random.exponential(0.5, n_samples),
    }
    
    # Create target variable (outbreak risk)
    # Higher risk when:
    # - Poor water quality + monsoon + poor sanitation + recent illness
    risk_score = (
        (5 - data['water_source_quality']) * 0.3 +
        data['monsoon_season'] * 0.2 +
        (4 - data['drainage_status']) * 0.15 +
        data['coliform_present'] * 0.2 +
        (data['recent_illness_count'] > 3).astype(int) * 0.15
    )
    
    # Convert to risk levels: 0=green, 1=orange, 2=red
    data['risk_level'] = np.where(risk_score < 1.0, 0, 
                         np.where(risk_score < 2.0, 1, 2))
    
    return pd.DataFrame(data)

def train_outbreak_prediction_model():
    """Train the outbreak prediction model with sample NE India data"""
    global current_model, current_scaler, model_metadata
    
    logger.info("Training outbreak prediction model...")
    
    # Generate sample data
    df = generate_sample_data()
    
    # Select features for training
    feature_columns = [
        'village_population', 'family_size', 'age_avg', 'children_under_5', 'elderly_over_65',
        'water_source_quality', 'water_storage_type', 'drainage_status', 'toilet_facility',
        'monsoon_season', 'flooding_recent', 'mosquito_breeding',
        'recent_illness_count', 'vaccination_coverage', 'distance_to_health_center',
        'ph_level', 'turbidity', 'coliform_present', 'chlorine_residual'
    ]
    
    X = df[feature_columns]
    y = df['risk_level']
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    # Scale features
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    # Train Random Forest model
    model = RandomForestClassifier(
        n_estimators=100,
        random_state=42,
        max_depth=10,
        min_samples_split=5,
        min_samples_leaf=2
    )
    
    model.fit(X_train_scaled, y_train)
    
    # Evaluate model
    y_pred = model.predict(X_test_scaled)
    accuracy = accuracy_score(y_test, y_pred)
    
    logger.info(f"Model trained successfully. Accuracy: {accuracy:.3f}")
    logger.info("Classification Report:")
    logger.info(classification_report(y_test, y_pred, target_names=['Green', 'Orange', 'Red']))
    
    # Update global variables
    current_model = model
    current_scaler = scaler
    model_metadata.update({
        "trained_at": datetime.utcnow().isoformat(),
        "accuracy": float(accuracy),
        "features": feature_columns,
        "training_samples": len(X_train),
        "test_samples": len(X_test)
    })
    
    return model, scaler, accuracy

def predict_outbreak_risk(features_dict):
    """Predict outbreak risk for given household/village features"""
    global current_model, current_scaler
    
    if current_model is None or current_scaler is None:
        raise ValueError("Model not trained. Please train the model first.")
    
    # Convert features to DataFrame
    features_df = pd.DataFrame([features_dict])
    
    # Ensure all required features are present
    required_features = model_metadata["features"]
    for feature in required_features:
        if feature not in features_df.columns:
            # Set default values for missing features
            if 'population' in feature:
                features_df[feature] = 500
            elif 'quality' in feature or 'status' in feature or 'facility' in feature:
                features_df[feature] = 2
            elif 'season' in feature or 'recent' in feature or 'breeding' in feature or 'present' in feature:
                features_df[feature] = 0
            else:
                features_df[feature] = 0
    
    # Select and order features
    features_df = features_df[required_features]
    
    # Scale features
    features_scaled = current_scaler.transform(features_df)
    
    # Make prediction
    risk_level = current_model.predict(features_scaled)[0]
    risk_probabilities = current_model.predict_proba(features_scaled)[0]
    
    # Get feature importance
    feature_importance = dict(zip(required_features, current_model.feature_importances_))
    
    # Map risk level to text
    risk_level_map = {0: 'green', 1: 'orange', 2: 'red'}
    risk_text = risk_level_map[risk_level]
    
    return {
        "risk_level": risk_text,
        "risk_score": float(np.max(risk_probabilities)),
        "probabilities": {
            "green": float(risk_probabilities[0]),
            "orange": float(risk_probabilities[1]),
            "red": float(risk_probabilities[2])
        },
        "contributing_factors": feature_importance,
        "model_version": model_version
    }

# API Routes

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        "status": "healthy",
        "service": "Smart Health Surveillance AI Service",
        "version": model_version,
        "timestamp": datetime.utcnow().isoformat(),
        "model_status": "trained" if current_model is not None else "not_trained"
    })

@app.route('/train', methods=['POST'])
def train_model():
    """Train the outbreak prediction model"""
    try:
        model, scaler, accuracy = train_outbreak_prediction_model()
        
        return jsonify({
            "status": "success",
            "message": "Model trained successfully",
            "model_metadata": model_metadata,
            "accuracy": accuracy
        })
        
    except Exception as e:
        logger.error(f"Training failed: {str(e)}")
        return jsonify({
            "status": "error",
            "message": f"Model training failed: {str(e)}"
        }), 500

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
        if not features:
            return jsonify({
                "status": "error",
                "message": "No features provided"
            }), 400
        
        # Make prediction
        prediction_result = predict_outbreak_risk(features)
        
        return jsonify({
            "status": "success",
            "message": "Prediction successful",
            "data": prediction_result,
            "timestamp": datetime.utcnow().isoformat()
        })
        
    except ValueError as e:
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 400
        
    except Exception as e:
        logger.error(f"Prediction failed: {str(e)}")
        return jsonify({
            "status": "error",
            "message": f"Prediction failed: {str(e)}"
        }), 500

@app.route('/predict/batch', methods=['POST'])
def predict_batch():
    """Predict outbreak risk for multiple households/villages"""
    try:
        if not request.json or 'batch' not in request.json:
            return jsonify({
                "status": "error",
                "message": "No batch data provided"
            }), 400
        
        batch_features = request.json['batch']
        if not isinstance(batch_features, list):
            return jsonify({
                "status": "error",
                "message": "Batch data must be a list"
            }), 400
        
        results = []
        for i, features in enumerate(batch_features):
            try:
                prediction = predict_outbreak_risk(features)
                results.append({
                    "index": i,
                    "prediction": prediction
                })
            except Exception as e:
                results.append({
                    "index": i,
                    "error": str(e)
                })
        
        return jsonify({
            "status": "success",
            "message": f"Batch prediction completed for {len(batch_features)} items",
            "data": results,
            "timestamp": datetime.utcnow().isoformat()
        })
        
    except Exception as e:
        logger.error(f"Batch prediction failed: {str(e)}")
        return jsonify({
            "status": "error",
            "message": f"Batch prediction failed: {str(e)}"
        }), 500

@app.route('/model/info', methods=['GET'])
def model_info():
    """Get current model information"""
    return jsonify({
        "status": "success",
        "data": model_metadata,
        "is_trained": current_model is not None
    })

@app.route('/sample-data', methods=['GET'])
def get_sample_data():
    """Generate and return sample data for testing"""
    try:
        sample_df = generate_sample_data()
        
        # Return first 10 rows as sample
        sample_records = sample_df.head(10).to_dict('records')
        
        return jsonify({
            "status": "success",
            "message": "Sample data generated",
            "data": {
                "sample_records": sample_records,
                "total_generated": len(sample_df),
                "features": list(sample_df.columns)
            }
        })
        
    except Exception as e:
        logger.error(f"Sample data generation failed: {str(e)}")
        return jsonify({
            "status": "error",
            "message": f"Failed to generate sample data: {str(e)}"
        }), 500

@app.route('/demo-prediction', methods=['GET'])
def demo_prediction():
    """Demonstrate prediction with sample NE India scenario"""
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
        
        if current_model is None:
            # Train model if not already trained
            train_outbreak_prediction_model()
        
        prediction = predict_outbreak_risk(demo_features)
        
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

if __name__ == '__main__':
    # Train initial model on startup
    logger.info("Starting Smart Health Surveillance AI Service...")
    
    try:
        train_outbreak_prediction_model()
        logger.info("Initial model training completed")
    except Exception as e:
        logger.error(f"Initial model training failed: {e}")
    
    # Start Flask app
    port = int(os.environ.get('PORT', 5001))
    debug = os.environ.get('FLASK_ENV') == 'development'
    
    logger.info(f"Starting AI service on port {port}")
    app.run(host='0.0.0.0', port=port, debug=debug)
