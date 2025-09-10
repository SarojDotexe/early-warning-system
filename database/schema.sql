-- Smart Health Surveillance System - Database Schema
-- Designed for North East India Rural & Tribal Communities

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==========================================
-- GEOGRAPHICAL HIERARCHY TABLES
-- ==========================================

-- States (Focus on North East India)
CREATE TABLE states (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE,
    code VARCHAR(10) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Districts within NE states
CREATE TABLE districts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    state_id UUID REFERENCES states(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(10) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(state_id, code)
);

-- Blocks within districts
CREATE TABLE blocks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    district_id UUID REFERENCES districts(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(10) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(district_id, code)
);

-- Panchayats within blocks
CREATE TABLE panchayats (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    block_id UUID REFERENCES blocks(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(10) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(block_id, code)
);

-- Villages within panchayats
CREATE TABLE villages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    panchayat_id UUID REFERENCES panchayats(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(10) NOT NULL,
    latitude DECIMAL(10,8),
    longitude DECIMAL(11,8),
    population INTEGER,
    tribal_community VARCHAR(100), -- Name of predominant tribal community
    primary_language VARCHAR(50), -- Assamese, Bengali, Hindi, etc.
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(panchayat_id, code)
);

-- ==========================================
-- USER MANAGEMENT TABLES
-- ==========================================

-- User roles: 'public', 'asha_worker', 'health_officer'
CREATE TYPE user_role AS ENUM ('public', 'asha_worker', 'health_officer');

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role user_role NOT NULL,
    full_name VARCHAR(150),
    phone VARCHAR(15),
    village_id UUID REFERENCES villages(id), -- For ASHA workers
    district_id UUID REFERENCES districts(id), -- For health officers
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- HOUSEHOLD MANAGEMENT
-- ==========================================

-- Water source types
CREATE TYPE water_source_type AS ENUM ('well', 'tube_well', 'piped', 'pond', 'tanker', 'other');

-- Storage types
CREATE TYPE storage_type AS ENUM ('covered_tank', 'open_tank', 'pot', 'bucket', 'other');

-- Drainage status
CREATE TYPE drainage_status AS ENUM ('good', 'poor', 'blocked', 'none');

-- Toilet facility types
CREATE TYPE toilet_type AS ENUM ('pit_latrine', 'flush_toilet', 'community', 'open_defecation', 'other');

-- Households
CREATE TABLE households (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    household_code VARCHAR(20) UNIQUE NOT NULL, -- QR/Barcode identifier
    village_id UUID REFERENCES villages(id) NOT NULL,
    family_size INTEGER NOT NULL,
    head_of_family VARCHAR(100),
    address TEXT,
    latitude DECIMAL(10,8),
    longitude DECIMAL(11,8),
    
    -- Water and sanitation
    water_source water_source_type NOT NULL,
    water_storage_type storage_type,
    drainage_status drainage_status,
    toilet_facility toilet_type,
    
    -- Environmental factors
    mosquito_breeding_sites BOOLEAN DEFAULT FALSE,
    
    -- Registration details
    registered_by UUID REFERENCES users(id), -- ASHA worker who registered
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- INDIVIDUAL HEALTH RECORDS
-- ==========================================

-- Gender types
CREATE TYPE gender_type AS ENUM ('male', 'female', 'other');

-- Vulnerable groups
CREATE TYPE vulnerable_group AS ENUM ('child', 'elderly', 'pregnant', 'none');

-- Individuals within households
CREATE TABLE individuals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    household_id UUID REFERENCES households(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    age INTEGER,
    gender gender_type,
    vulnerable_group vulnerable_group DEFAULT 'none',
    immunization_status JSONB, -- Store vaccination records
    pre_existing_conditions TEXT[],
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- WATER QUALITY TESTING
-- ==========================================

-- Water quality test results
CREATE TABLE water_quality_tests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    household_id UUID REFERENCES households(id) ON DELETE CASCADE,
    tested_by UUID REFERENCES users(id), -- ASHA worker
    test_date DATE NOT NULL,
    
    -- Physical parameters
    ph_level DECIMAL(3,2),
    turbidity DECIMAL(5,2), -- NTU
    tds DECIMAL(6,2), -- mg/L
    
    -- Chemical parameters
    residual_chlorine DECIMAL(4,2), -- mg/L
    heavy_metals JSONB, -- Store various heavy metal concentrations
    
    -- Biological parameters
    coliform_count INTEGER,
    ecoli_present BOOLEAN,
    
    -- Overall assessment
    is_safe_for_drinking BOOLEAN,
    remarks TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- HEALTH SURVEYS AND SYMPTOMS
-- ==========================================

-- Disease types (focus on water-borne)
CREATE TYPE disease_type AS ENUM ('diarrhea', 'cholera', 'typhoid', 'hepatitis_a', 'other');

-- Symptom types
CREATE TYPE symptom_type AS ENUM ('diarrhea', 'vomiting', 'fever', 'jaundice', 'abdominal_pain', 'nausea', 'none');

-- Detection methods
CREATE TYPE detection_method AS ENUM ('clinical_diagnosis', 'lab_test', 'rapid_test', 'community_report');

-- Health surveys (filled by households or ASHA workers)
CREATE TABLE health_surveys (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    household_id UUID REFERENCES households(id) ON DELETE CASCADE,
    individual_id UUID REFERENCES individuals(id) ON DELETE CASCADE,
    surveyed_by UUID REFERENCES users(id), -- ASHA worker or self-reported
    survey_date DATE NOT NULL,
    
    -- Previous diagnoses
    previously_diagnosed_diseases disease_type[],
    diagnosis_dates JSONB, -- Map of disease -> date
    detection_methods JSONB, -- Map of disease -> method
    
    -- Current symptoms
    current_symptoms symptom_type[],
    symptom_duration_days INTEGER,
    symptom_severity INTEGER CHECK (symptom_severity BETWEEN 1 AND 5), -- 1=mild, 5=severe
    
    -- Additional information
    recent_travel BOOLEAN DEFAULT FALSE,
    travel_destination TEXT,
    water_consumption_source water_source_type,
    additional_notes TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- OUTBREAK MANAGEMENT
-- ==========================================

-- Risk levels for villages/areas
CREATE TYPE risk_level AS ENUM ('green', 'orange', 'red');

-- Village risk status (updated by AI/ML or health officers)
CREATE TABLE village_risk_status (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    village_id UUID REFERENCES villages(id) ON DELETE CASCADE,
    risk_level risk_level NOT NULL,
    affected_diseases disease_type[],
    total_cases INTEGER DEFAULT 0,
    active_cases INTEGER DEFAULT 0,
    prediction_confidence DECIMAL(3,2), -- AI model confidence 0-1
    
    -- Risk factors
    water_quality_issues BOOLEAN DEFAULT FALSE,
    seasonal_factors BOOLEAN DEFAULT FALSE, -- Monsoon, etc.
    population_density_factor BOOLEAN DEFAULT FALSE,
    
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_by UUID REFERENCES users(id), -- Health officer or system
    remarks TEXT
);

-- Early warning alerts
CREATE TABLE early_warning_alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    village_id UUID REFERENCES villages(id) ON DELETE CASCADE,
    alert_type VARCHAR(50) NOT NULL, -- 'outbreak_risk', 'water_contamination', etc.
    severity VARCHAR(20) NOT NULL, -- 'low', 'medium', 'high'
    message_english TEXT NOT NULL,
    message_local TEXT, -- In local language
    
    -- Alert delivery
    sent_to_households BOOLEAN DEFAULT FALSE,
    sent_to_asha_workers BOOLEAN DEFAULT FALSE,
    sent_to_health_officers BOOLEAN DEFAULT FALSE,
    
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP
);

-- ==========================================
-- AI/ML PREDICTIONS
-- ==========================================

-- Store AI model predictions for households/villages
CREATE TABLE ai_predictions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    household_id UUID REFERENCES households(id),
    village_id UUID REFERENCES villages(id),
    model_version VARCHAR(20) NOT NULL,
    
    -- Prediction results
    risk_score DECIMAL(3,2) NOT NULL CHECK (risk_score BETWEEN 0 AND 1),
    predicted_risk_level risk_level NOT NULL,
    contributing_factors JSONB, -- Feature importance scores
    
    -- Model input features
    features_used JSONB NOT NULL,
    prediction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- SYSTEM CONFIGURATION
-- ==========================================

-- Multi-language content
CREATE TABLE translations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    key VARCHAR(100) NOT NULL,
    language VARCHAR(10) NOT NULL, -- 'en', 'as', 'bn', 'hi'
    translation TEXT NOT NULL,
    context VARCHAR(100), -- 'dashboard', 'forms', 'alerts'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(key, language)
);

-- System settings
CREATE TABLE system_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT,
    description TEXT,
    updated_by UUID REFERENCES users(id),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- INDICES FOR PERFORMANCE
-- ==========================================

-- Geographical indices
CREATE INDEX idx_villages_panchayat ON villages(panchayat_id);
CREATE INDEX idx_villages_location ON villages(latitude, longitude) WHERE latitude IS NOT NULL AND longitude IS NOT NULL;

-- Household indices
CREATE INDEX idx_households_village ON households(village_id);
CREATE INDEX idx_households_code ON households(household_code);
CREATE INDEX idx_households_location ON households(latitude, longitude) WHERE latitude IS NOT NULL AND longitude IS NOT NULL;

-- Health survey indices
CREATE INDEX idx_health_surveys_household ON health_surveys(household_id);
CREATE INDEX idx_health_surveys_date ON health_surveys(survey_date);
CREATE INDEX idx_health_surveys_symptoms ON health_surveys USING GIN (current_symptoms);
CREATE INDEX idx_health_surveys_diseases ON health_surveys USING GIN (previously_diagnosed_diseases);

-- Risk status indices
CREATE INDEX idx_village_risk_status_village ON village_risk_status(village_id);
CREATE INDEX idx_village_risk_status_level ON village_risk_status(risk_level);
CREATE INDEX idx_village_risk_status_updated ON village_risk_status(last_updated);

-- Water quality indices
CREATE INDEX idx_water_quality_household ON water_quality_tests(household_id);
CREATE INDEX idx_water_quality_date ON water_quality_tests(test_date);

-- User indices
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_village ON users(village_id) WHERE village_id IS NOT NULL;
CREATE INDEX idx_users_district ON users(district_id) WHERE district_id IS NOT NULL;

-- ==========================================
-- INITIAL DATA INSERTION
-- ==========================================

-- Insert NE states
INSERT INTO states (name, code) VALUES 
('Assam', 'AS'),
('Arunachal Pradesh', 'AR'),
('Manipur', 'MN'),
('Meghalaya', 'ML'),
('Mizoram', 'MZ'),
('Nagaland', 'NL'),
('Tripura', 'TR'),
('Sikkim', 'SK');

-- Sample districts for Assam (can be extended)
INSERT INTO districts (state_id, name, code) 
SELECT s.id, d.name, d.code FROM states s, (VALUES 
    ('Kamrup', 'KAM'),
    ('Dibrugarh', 'DIB'),
    ('Jorhat', 'JOR'),
    ('Golaghat', 'GOL'),
    ('Sivasagar', 'SIV')
) AS d(name, code) WHERE s.code = 'AS';

-- Basic system settings
INSERT INTO system_settings (setting_key, setting_value, description) VALUES
('app_version', '1.0.0', 'Current application version'),
('ai_model_version', 'v1.0', 'Current AI model version'),
('default_language', 'en', 'Default system language'),
('alert_retention_days', '30', 'Days to retain alert history'),
('sync_interval_minutes', '15', 'Offline sync interval');

-- Basic English translations (can be extended)
INSERT INTO translations (key, language, translation, context) VALUES
('welcome', 'en', 'Welcome to Health Surveillance System', 'dashboard'),
('login', 'en', 'Login', 'auth'),
('household_code', 'en', 'Household Code', 'forms'),
('symptoms', 'en', 'Symptoms', 'forms'),
('water_source', 'en', 'Water Source', 'forms'),
('submit', 'en', 'Submit', 'forms'),
('village_status_green', 'en', 'Safe - No immediate health risks', 'status'),
('village_status_orange', 'en', 'Caution - Monitor health closely', 'status'),
('village_status_red', 'en', 'Alert - Seek medical attention immediately', 'status');
