"""
FHIR R4 Vitals Dashboard - Main Application
REST API for Patient Registry and Vitals Management
"""

import os
import json
from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from datetime import datetime, timezone
from fhir.resources.patient import Patient
from fhir.resources.observation import Observation, ObservationComponent
from fhir.resources.humanname import HumanName
from fhir.resources.identifier import Identifier
from fhir.resources.codeableconcept import CodeableConcept
from fhir.resources.coding import Coding
from fhir.resources.quantity import Quantity
from fhir.resources.reference import Reference
import uuid

# ============================================
# FLASK APP CONFIGURATION
# ============================================
# Serve React build folder in production
FRONTEND_BUILD_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'frontend', 'build')

app = Flask(__name__, static_folder=FRONTEND_BUILD_PATH, static_url_path='')
CORS(app)

# Custom JSON encoder for datetime to ensure ISO 8601 format
class FHIRJSONEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, datetime):
            return obj.strftime('%Y-%m-%dT%H:%M:%SZ')
        return super().default(obj)

# ============================================
# JSON FILE STORAGE CONFIGURATION
# ============================================
DATA_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data')
PATIENTS_FILE = os.path.join(DATA_DIR, 'patients.json')
OBSERVATIONS_FILE = os.path.join(DATA_DIR, 'observations.json')
FHIR_OBSERVATIONS_FILE = os.path.join(DATA_DIR, 'fhir_observations.json')

# Ensure data directory exists
os.makedirs(DATA_DIR, exist_ok=True)

def load_json_file(filepath):
    """Load data from a JSON file, return empty dict if file doesn't exist"""
    if os.path.exists(filepath):
        try:
            with open(filepath, 'r', encoding='utf-8') as f:
                return json.load(f)
        except (json.JSONDecodeError, IOError):
            return {}
    return {}

def save_json_file(filepath, data):
    """Save data to a JSON file"""
    try:
        with open(filepath, 'w', encoding='utf-8') as f:
            json.dump(data, f, indent=2, ensure_ascii=False, cls=FHIRJSONEncoder)
    except IOError as e:
        print(f"Error saving to {filepath}: {e}")

def save_all_data():
    """Save all databases to JSON files"""
    save_json_file(PATIENTS_FILE, patients_db)
    save_json_file(OBSERVATIONS_FILE, observations_db)
    save_json_file(FHIR_OBSERVATIONS_FILE, fhir_observations_db)

# ============================================
# LOAD DATA FROM JSON FILES ON STARTUP
# ============================================
patients_db = load_json_file(PATIENTS_FILE)
observations_db = load_json_file(OBSERVATIONS_FILE)
fhir_observations_db = load_json_file(FHIR_OBSERVATIONS_FILE)  # Stores FHIR R4 Observation resources

print(f"Loaded {len(patients_db)} patients from storage")

# ============================================
# LOINC CODES FOR VITAL SIGNS (FHIR R4 Standard)
# ============================================
LOINC_CODES = {
    "vital_signs_panel": {"code": "85353-1", "display": "Vital signs, weight, height, head circumference, oxygen saturation and BMI panel"},
    "height": {"code": "8302-2", "display": "Body height"},
    "weight": {"code": "29463-7", "display": "Body weight"},
    "bmi": {"code": "39156-5", "display": "Body mass index (BMI)"},
    "systolic_bp": {"code": "8480-6", "display": "Systolic blood pressure"},
    "diastolic_bp": {"code": "8462-4", "display": "Diastolic blood pressure"}
}

# Units of Measure
UNITS = {
    "height": {"unit": "cm", "system": "http://unitsofmeasure.org", "code": "cm"},
    "weight": {"unit": "kg", "system": "http://unitsofmeasure.org", "code": "kg"},
    "bmi": {"unit": "kg/m2", "system": "http://unitsofmeasure.org", "code": "kg/m2"},
    "blood_pressure": {"unit": "mmHg", "system": "http://unitsofmeasure.org", "code": "mm[Hg]"}
}

# ============================================
# HELPER FUNCTIONS
# ============================================

def calculate_bmi(weight_kg: float, height_cm: float) -> dict:
    """Calculate BMI and return category with color coding"""
    if height_cm <= 0 or weight_kg <= 0:
        return {"value": 0, "category": "Invalid", "color": "gray"}
    
    height_m = height_cm / 100
    bmi = round(weight_kg / (height_m ** 2), 1)
    
    if bmi < 18.5:
        return {"value": bmi, "category": "Underweight", "color": "blue"}
    elif 18.5 <= bmi < 25:
        return {"value": bmi, "category": "Normal", "color": "green"}
    elif 25 <= bmi < 30:
        return {"value": bmi, "category": "Overweight", "color": "orange"}
    else:
        return {"value": bmi, "category": "Obese", "color": "red"}

def get_bp_status(systolic: int, diastolic: int) -> dict:
    """Evaluate blood pressure and return status with color coding"""
    if systolic >= 140 or diastolic >= 90:
        return {"status": "Hypertension", "color": "red"}
    elif systolic >= 120 or diastolic >= 80:
        return {"status": "Elevated", "color": "orange"}
    else:
        return {"status": "Normal", "color": "green"}

def create_fhir_patient(data: dict) -> Patient:
    """Create a FHIR R4 compliant Patient resource"""
    patient_id = data.get('patientId') or f"PAT-{str(uuid.uuid4())[:8].upper()}"
    
    patient = Patient(
        id=patient_id,
        identifier=[
            Identifier(
                use="official",
                system="http://hospital.example.org/patients",
                value=patient_id
            )
        ],
        active=True,
        name=[
            HumanName(
                use="official",
                family=data.get('lastName', ''),
                given=[data.get('firstName', '')]
            )
        ],
        gender=data.get('gender', 'unknown'),
        birthDate=data.get('birthDate')
    )
    return patient

def create_fhir_vital_signs_observation(patient_id: str, height_cm: float, weight_kg: float, 
                                         systolic: int, diastolic: int, patient_name: str = None) -> Observation:
    """
    Create a FHIR R4 compliant Observation resource for Vital Signs Panel
    Uses LOINC code 85353-1 with component array for all vitals
    """
    # Calculate BMI
    bmi_value = 0
    if height_cm > 0 and weight_kg > 0:
        height_m = height_cm / 100
        bmi_value = round(weight_kg / (height_m ** 2), 1)
    
    # Build component array
    components = []
    
    # Height component
    if height_cm > 0:
        components.append(
            ObservationComponent(
                code=CodeableConcept(
                    coding=[
                        Coding(
                            system="http://loinc.org",
                            code=LOINC_CODES["height"]["code"],
                            display=LOINC_CODES["height"]["display"]
                        )
                    ],
                    text=LOINC_CODES["height"]["display"]
                ),
                valueQuantity=Quantity(
                    value=height_cm,
                    unit=UNITS["height"]["unit"],
                    system=UNITS["height"]["system"],
                    code=UNITS["height"]["code"]
                )
            )
        )
    
    # Weight component
    if weight_kg > 0:
        components.append(
            ObservationComponent(
                code=CodeableConcept(
                    coding=[
                        Coding(
                            system="http://loinc.org",
                            code=LOINC_CODES["weight"]["code"],
                            display=LOINC_CODES["weight"]["display"]
                        )
                    ],
                    text=LOINC_CODES["weight"]["display"]
                ),
                valueQuantity=Quantity(
                    value=weight_kg,
                    unit=UNITS["weight"]["unit"],
                    system=UNITS["weight"]["system"],
                    code=UNITS["weight"]["code"]
                )
            )
        )
    
    # BMI component
    if bmi_value > 0:
        components.append(
            ObservationComponent(
                code=CodeableConcept(
                    coding=[
                        Coding(
                            system="http://loinc.org",
                            code=LOINC_CODES["bmi"]["code"],
                            display=LOINC_CODES["bmi"]["display"]
                        )
                    ],
                    text=LOINC_CODES["bmi"]["display"]
                ),
                valueQuantity=Quantity(
                    value=bmi_value,
                    unit=UNITS["bmi"]["unit"],
                    system=UNITS["bmi"]["system"],
                    code=UNITS["bmi"]["code"]
                )
            )
        )
    
    # Systolic BP component
    if systolic > 0:
        components.append(
            ObservationComponent(
                code=CodeableConcept(
                    coding=[
                        Coding(
                            system="http://loinc.org",
                            code=LOINC_CODES["systolic_bp"]["code"],
                            display=LOINC_CODES["systolic_bp"]["display"]
                        )
                    ],
                    text=LOINC_CODES["systolic_bp"]["display"]
                ),
                valueQuantity=Quantity(
                    value=systolic,
                    unit=UNITS["blood_pressure"]["unit"],
                    system=UNITS["blood_pressure"]["system"],
                    code=UNITS["blood_pressure"]["code"]
                )
            )
        )
    
    # Diastolic BP component
    if diastolic > 0:
        components.append(
            ObservationComponent(
                code=CodeableConcept(
                    coding=[
                        Coding(
                            system="http://loinc.org",
                            code=LOINC_CODES["diastolic_bp"]["code"],
                            display=LOINC_CODES["diastolic_bp"]["display"]
                        )
                    ],
                    text=LOINC_CODES["diastolic_bp"]["display"]
                ),
                valueQuantity=Quantity(
                    value=diastolic,
                    unit=UNITS["blood_pressure"]["unit"],
                    system=UNITS["blood_pressure"]["system"],
                    code=UNITS["blood_pressure"]["code"]
                )
            )
        )
    
    # Create the Observation resource with Vital Signs Panel code (LOINC 85353-1)
    observation = Observation(
        id=str(uuid.uuid4()),
        status="final",
        category=[
            CodeableConcept(
                coding=[
                    Coding(
                        system="http://terminology.hl7.org/CodeSystem/observation-category",
                        code="vital-signs",
                        display="Vital Signs"
                    )
                ],
                text="Vital Signs"
            )
        ],
        code=CodeableConcept(
            coding=[
                Coding(
                    system="http://loinc.org",
                    code=LOINC_CODES["vital_signs_panel"]["code"],
                    display=LOINC_CODES["vital_signs_panel"]["display"]
                )
            ],
            text="Vital Signs Panel"
        ),
        subject=Reference(
            reference=f"Patient/{patient_id}",
            display=patient_name
        ),
        effectiveDateTime=datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'),
        issued=datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'),
        component=components if components else None
    )
    
    return observation

def parse_fhir_observation(observation_dict: dict) -> dict:
    """Parse a FHIR Observation resource and extract vital values"""
    result = {
        "height": None,
        "weight": None,
        "bmi": None,
        "systolic": None,
        "diastolic": None
    }
    
    components = observation_dict.get("component", [])
    for comp in components:
        code = comp.get("code", {}).get("coding", [{}])[0].get("code", "")
        value = comp.get("valueQuantity", {}).get("value")
        
        if code == LOINC_CODES["height"]["code"]:
            result["height"] = value
        elif code == LOINC_CODES["weight"]["code"]:
            result["weight"] = value
        elif code == LOINC_CODES["bmi"]["code"]:
            result["bmi"] = value
        elif code == LOINC_CODES["systolic_bp"]["code"]:
            result["systolic"] = value
        elif code == LOINC_CODES["diastolic_bp"]["code"]:
            result["diastolic"] = value
    
    return result

# ============================================
# REST API ENDPOINTS
# ============================================

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({"status": "healthy", "message": "FHIR Vitals Dashboard API is running"})

# --------------------------------------------
# FHIR R4 OBSERVATION ENDPOINTS (Primary API)
# Using LOINC 85353-1 Vital Signs Panel with component array
# --------------------------------------------

@app.route('/api/fhir/observation', methods=['POST'])
def create_fhir_observation_endpoint():
    """
    POST /api/fhir/observation
    Receive and save a FHIR R4 Vital Signs Observation record.
    
    Accepts either:
    1. A valid FHIR R4 Observation resource with component array
    2. Simple JSON with vitals data (will be converted to FHIR)
    
    The Observation uses LOINC code 85353-1 (Vital Signs Panel) with components:
    - Height (8302-2)
    - Weight (29463-7)
    - BMI (39156-5)
    - Systolic BP (8480-6)
    - Diastolic BP (8462-4)
    """
    data = request.get_json()
    
    if not data:
        return jsonify({"error": "Request body is required"}), 400
    
    # Check if it's already a FHIR Observation resource
    if data.get('resourceType') == 'Observation':
        # Validate and store the FHIR resource directly
        observation_dict = data
        
        # Extract patient ID from subject reference
        subject_ref = observation_dict.get('subject', {}).get('reference', '')
        patient_id = subject_ref.replace('Patient/', '') if subject_ref else str(uuid.uuid4())[:8]
        
        # Parse vitals from components
        vitals = parse_fhir_observation(observation_dict)
        
    else:
        # Convert simple JSON to FHIR Observation
        patient_id = data.get('patientId') or f"PAT-{str(uuid.uuid4())[:8].upper()}"
        height = float(data.get('height', 0))
        weight = float(data.get('weight', 0))
        systolic = int(data.get('systolic', 0))
        diastolic = int(data.get('diastolic', 0))
        
        # Create patient if doesn't exist
        if patient_id not in patients_db:
            patients_db[patient_id] = {
                "firstName": data.get('firstName', ''),
                "lastName": data.get('lastName', ''),
                "gender": data.get('gender', 'unknown'),
                "birthDate": data.get('birthDate')
            }
        
        patient_name = f"{data.get('firstName', '')} {data.get('lastName', '')}".strip() or None
        
        # Create FHIR R4 Observation with component array
        observation = create_fhir_vital_signs_observation(
            patient_id=patient_id,
            height_cm=height,
            weight_kg=weight,
            systolic=systolic,
            diastolic=diastolic,
            patient_name=patient_name
        )
        observation_dict = observation.dict()
        
        vitals = {
            "height": height,
            "weight": weight,
            "bmi": calculate_bmi(weight, height)["value"] if height > 0 and weight > 0 else None,
            "systolic": systolic,
            "diastolic": diastolic
        }
    
    # Calculate BMI result and BP status for internal storage
    bmi_result = calculate_bmi(vitals.get('weight', 0), vitals.get('height', 0))
    bp_result = get_bp_status(vitals.get('systolic', 0) or 0, vitals.get('diastolic', 0) or 0)
    bp_result['systolic'] = vitals.get('systolic')
    bp_result['diastolic'] = vitals.get('diastolic')
    
    # Store in databases
    observation_id = observation_dict.get('id', str(uuid.uuid4()))
    fhir_observations_db[observation_id] = {
        "patientId": patient_id,
        "observation": observation_dict,
        "recordedAt": datetime.now().isoformat()
    }
    
    # Also update the simplified observations_db for quick access
    observations_db[patient_id] = {
        "weight": vitals.get('weight'),
        "height": vitals.get('height'),
        "bmi": bmi_result,
        "bloodPressure": bp_result,
        "recordedAt": datetime.now().isoformat(),
        "fhirObservationId": observation_id
    }
    
    # Save to JSON files
    save_all_data()
    
    return jsonify({
        "message": "FHIR Observation created successfully",
        "observationId": observation_id,
        "patientId": patient_id,
        "bmi": bmi_result,
        "bloodPressure": bp_result,
        "fhirResource": observation_dict
    }), 201


@app.route('/api/fhir/observation', methods=['GET'])
def get_fhir_observations():
    """
    GET /api/fhir/observation
    Retrieve FHIR R4 Observation records with search and obesity filter support.
    
    Query Parameters:
    - patient: Filter by patient ID
    - search: Search by patient ID (partial match)
    - filter: Filter by BMI category (All|Normal|Overweight|Obese|Underweight)
    
    Returns a FHIR R4 Bundle (searchset) containing matching Observation resources.
    """
    patient_filter = request.args.get('patient', '')
    search = request.args.get('search', '').upper()
    risk_filter = request.args.get('filter', 'All')
    
    matching_observations = []
    
    for obs_id, obs_data in fhir_observations_db.items():
        patient_id = obs_data.get('patientId', '')
        
        # Apply patient filter
        if patient_filter and patient_id != patient_filter:
            continue
        
        # Apply search filter
        if search and search not in patient_id.upper():
            continue
        
        # Apply risk/obesity filter
        if risk_filter != 'All':
            patient_vitals = observations_db.get(patient_id, {})
            bmi_category = patient_vitals.get('bmi', {}).get('category', '')
            if bmi_category != risk_filter:
                continue
        
        # Add patient info to observation for context
        patient_info = patients_db.get(patient_id, {})
        observation = obs_data.get('observation', {})
        
        matching_observations.append({
            "fullUrl": f"urn:uuid:{obs_id}",
            "resource": observation,
            "search": {
                "mode": "match"
            }
        })
    
    # Create FHIR Bundle (searchset)
    bundle = {
        "resourceType": "Bundle",
        "id": str(uuid.uuid4()),
        "type": "searchset",
        "timestamp": datetime.now().isoformat(),
        "total": len(matching_observations),
        "link": [
            {
                "relation": "self",
                "url": request.url
            }
        ],
        "entry": matching_observations
    }
    
    return jsonify(bundle)


@app.route('/api/fhir/observation/<observation_id>', methods=['GET'])
def get_fhir_observation_by_id(observation_id):
    """
    GET /api/fhir/observation/:id
    Retrieve a single FHIR R4 Observation by ID.
    """
    if observation_id not in fhir_observations_db:
        return jsonify({
            "resourceType": "OperationOutcome",
            "issue": [{
                "severity": "error",
                "code": "not-found",
                "diagnostics": f"Observation with id '{observation_id}' not found"
            }]
        }), 404
    
    return jsonify(fhir_observations_db[observation_id]["observation"])


@app.route('/api/fhir/observation/<observation_id>', methods=['DELETE'])
def delete_fhir_observation(observation_id):
    """
    DELETE /api/fhir/observation/:id
    Delete a FHIR R4 Observation by ID.
    """
    if observation_id not in fhir_observations_db:
        return jsonify({
            "resourceType": "OperationOutcome",
            "issue": [{
                "severity": "error",
                "code": "not-found",
                "diagnostics": f"Observation with id '{observation_id}' not found"
            }]
        }), 404
    
    del fhir_observations_db[observation_id]
    return jsonify({"message": "Observation deleted successfully"})

# --------------------------------------------
# PATIENT ENDPOINTS
# --------------------------------------------

@app.route('/api/patients', methods=['GET'])
def get_patients():
    """
    GET /api/patients
    Query params: search (patient ID), filter (All|Normal|Overweight|Obese)
    Returns list of patients with their latest vitals
    """
    search = request.args.get('search', '').upper()
    risk_filter = request.args.get('filter', 'All')
    
    result = []
    
    for patient_id, patient_data in patients_db.items():
        # Apply search filter
        if search and search not in patient_id.upper():
            continue
        
        # Get latest vitals for this patient
        vitals = observations_db.get(patient_id, {})
        bmi_data = vitals.get('bmi', {"value": None, "category": "N/A", "color": "gray"})
        bp_data = vitals.get('bloodPressure', {"systolic": None, "diastolic": None, "status": "N/A", "color": "gray"})
        
        # Apply risk filter
        if risk_filter != 'All':
            if bmi_data.get('category') != risk_filter:
                continue
        
        patient_record = {
            "patientId": patient_id,
            "firstName": patient_data.get('firstName', ''),
            "lastName": patient_data.get('lastName', ''),
            "gender": patient_data.get('gender', ''),
            "birthDate": patient_data.get('birthDate', ''),
            "bmi": bmi_data,
            "bloodPressure": bp_data,
            "weight": vitals.get('weight'),
            "height": vitals.get('height'),
            "recordedAt": vitals.get('recordedAt')
        }
        result.append(patient_record)
    
    return jsonify({
        "resourceType": "Bundle",
        "type": "searchset",
        "total": len(result),
        "entry": result
    })

@app.route('/api/patients/<patient_id>', methods=['GET'])
def get_patient(patient_id):
    """GET /api/patients/:id - Get a single patient with vitals"""
    if patient_id not in patients_db:
        return jsonify({"error": "Patient not found"}), 404
    
    patient_data = patients_db[patient_id]
    vitals = observations_db.get(patient_id, {})
    
    return jsonify({
        "patientId": patient_id,
        "firstName": patient_data.get('firstName', ''),
        "lastName": patient_data.get('lastName', ''),
        "gender": patient_data.get('gender', ''),
        "birthDate": patient_data.get('birthDate', ''),
        "vitals": vitals
    })

@app.route('/api/patients', methods=['POST'])
def create_patient():
    """POST /api/patients - Create a new patient"""
    data = request.get_json()
    
    if not data:
        return jsonify({"error": "Request body is required"}), 400
    
    # Create FHIR Patient
    patient = create_fhir_patient(data)
    patient_id = patient.id
    
    # Store in database
    patients_db[patient_id] = {
        "firstName": data.get('firstName', ''),
        "lastName": data.get('lastName', ''),
        "gender": data.get('gender', 'unknown'),
        "birthDate": data.get('birthDate'),
        "fhirResource": patient.dict()
    }
    
    # Save to JSON files
    save_all_data()
    
    return jsonify({
        "message": "Patient created successfully",
        "patientId": patient_id,
        "fhirResource": patient.dict()
    }), 201

@app.route('/api/patients/<patient_id>', methods=['DELETE'])
def delete_patient(patient_id):
    """DELETE /api/patients/:id - Delete a patient"""
    if patient_id not in patients_db:
        return jsonify({"error": "Patient not found"}), 404
    
    del patients_db[patient_id]
    if patient_id in observations_db:
        del observations_db[patient_id]
    
    # Save to JSON files
    save_all_data()
    
    return jsonify({"message": "Patient deleted successfully"})

# ============================================
# SERVE REACT FRONTEND (Production)
# ============================================

@app.route('/')
def serve_react():
    """Serve the React app's index.html"""
    if os.path.exists(os.path.join(app.static_folder, 'index.html')):
        return send_from_directory(app.static_folder, 'index.html')
    return jsonify({
        "message": "FHIR Vitals Dashboard API",
        "status": "running",
        "note": "React build not found. Run 'npm run build' in frontend folder."
    })

@app.errorhandler(404)
def not_found(e):
    """Serve React app for client-side routing (SPA fallback)"""
    if os.path.exists(os.path.join(app.static_folder, 'index.html')):
        return send_from_directory(app.static_folder, 'index.html')
    return jsonify({"error": "Not found"}), 404

# ============================================
# RUN SERVER
# ============================================

if __name__ == '__main__':
    print("=" * 50)
    print("FHIR R4 Vitals Dashboard API")
    print("Server running at http://localhost:5000")
    print("=" * 50)
    app.run(debug=True, port=5000)
