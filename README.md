# 🏥 FHIR Vitals Dashboard

A Full-Stack Vitals Dashboard that allows nurses to record patient vitals, calculate health risks (BMI) in real-time, and manage patient records using global healthcare standards (FHIR R4).

![FHIR R4](https://img.shields.io/badge/FHIR-R4-blue)
![Python](https://img.shields.io/badge/Python-3.10+-green)
![React](https://img.shields.io/badge/React-18.2-61DAFB)

---

## 📋 Table of Contents

- [Features](#-features)
- [Visual Demo](#-visual-demo)
- [Technical Stack](#-technical-stack)
- [Project Structure](#-project-structure)
- [Setup Instructions](#-setup-instructions)
- [API Documentation](#-api-documentation)
- [FHIR R4 Compliance](#-fhir-r4-compliance)

---

## ✨ Features

### Patient Registry Dashboard
- 🔍 **Search** - Find patients by Patient ID
- 🏷️ **Filter** - Quick-filter by risk levels: All | Normal | Overweight | Obese
- 📋 **Registry Table** - View Patient ID, BMI, Blood Pressure with color-coded Status Badges
- ❌ **Empty State** - Clear "No patient found" message when no results

### Vitals Entry Form (Clinical Decision Support)
- ⚡ **Real-time BMI Calculation** - BMI calculates instantly as you type Height and Weight
- 🎨 **Dynamic Categorization** - BMI category updates in real-time (Underweight, Normal, Overweight, Obese)
- 🚨 **Visual Alerts**:
  - 🔴 **Red Alert** - BMI ≥ 30 (Obese) or BP ≥ 140/90 (Hypertension)
  - 🟠 **Orange Warning** - Overweight or Elevated BP
  - 🟢 **Green** - Normal values

### FHIR R4 Compliance
- ✅ Valid FHIR R4 Observation Resource
- ✅ LOINC 85353-1 (Vital Signs Panel) as top-level code
- ✅ Component array with Height, Weight, BMI, Systolic BP, Diastolic BP

---

## 🎬 Visual Demo

### 📹 Video Demonstration
HERE
[![Watch Demo](https://img.shields.io/badge/▶️_Watch_Demo-Video-red?style=for-the-badge)](https://drive.google.com/file/d/1ynVcoCI2h2nROD9QPrSs5YYlYDSWqiaS/view?usp=sharing)

> **Demo showcases:**
> - ✅ Patient search by ID
> - ✅ Filter patients by BMI category (Normal/Overweight/Obese)
> - ✅ Real-time BMI calculation as you type
> - ✅ Color-coded health alerts (Red/Orange/Green)
> - ✅ Blood pressure status evaluation

<!-- 
TO ADD YOUR VIDEO:
1. Record your screen showing the app features
2. Upload to YouTube, Loom, or Google Drive
3. Replace YOUR_VIDEO_LINK_HERE with the actual link
-->

---

## 🛠️ Technical Stack

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| **Python** | 3.10+ | Runtime |
| **Flask** | 3.0.0 | REST API Framework |
| **Flask-CORS** | 4.0.0 | Cross-Origin Resource Sharing |
| **fhir.resources** | 8.1.0 | FHIR R4 Resource Models |
| **Pydantic** | 2.5.0 | Data Validation |

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| **React** | 18.2.0 | UI Framework |
| **Axios** | 1.6.2 | HTTP Client |
| **JavaScript (ES6+)** | - | Programming Language |
| **CSS3** | - | Styling |

### Healthcare Standards
| Standard | Code | Description |
|----------|------|-------------|
| **FHIR R4** | - | Healthcare Interoperability |
| **LOINC 85353-1** | Vital Signs Panel | Top-level observation code |
| **LOINC 8302-2** | Body Height | Height component |
| **LOINC 29463-7** | Body Weight | Weight component |
| **LOINC 39156-5** | BMI | BMI component |
| **LOINC 8480-6** | Systolic BP | Systolic blood pressure |
| **LOINC 8462-4** | Diastolic BP | Diastolic blood pressure |

---

## 📁 Project Structure

```
Health/
├── backend/
│   ├── app.py                 # Flask REST API with FHIR R4 endpoints
│   ├── requirements.txt       # Python dependencies
│   └── venv/                  # Python virtual environment
│
├── frontend/
│   ├── package.json           # React dependencies
│   ├── public/
│   │   └── index.html         # HTML template
│   └── src/
│       ├── index.js           # React entry point
│       ├── index.css          # Global styles
│       ├── App.js             # Main app component
│       ├── api.js             # API service with FHIR helpers
│       └── components/
│           ├── PatientRegistry.js     # Dashboard with search & filters
│           ├── VitalsEntryForm.js     # Form with real-time BMI
│           └── PatientDetailModal.js  # Patient details view
│
└── README.md
```

---

## 🚀 Setup Instructions

### Prerequisites

- **Python 3.10+** - [Download Python](https://www.python.org/downloads/)
- **Node.js 18+** - [Download Node.js](https://nodejs.org/)
- **npm** or **yarn** - Comes with Node.js

### Step 1: Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
cd YOUR_REPO_NAME
```

### Step 2: Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create Python virtual environment
python -m venv venv

# Activate virtual environment
# On Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# On Windows (Command Prompt):
.\venv\Scripts\activate.bat
# On macOS/Linux:
source venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt

# Start the Flask server
python app.py
```

The backend will start at: **http://localhost:5000**

### Step 3: Frontend Setup

Open a **new terminal** and run:

```bash
# Navigate to frontend directory
cd frontend

# Install npm dependencies
npm install

# Start the React development server
npm start
```

The frontend will start at: **http://localhost:3000**

### Step 4: Access the Application

Open your browser and navigate to: **http://localhost:3000**

---

## 📡 API Documentation

### Base URL
```
http://localhost:5000/api
```

### FHIR R4 Observation Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/fhir/observation` | Create a FHIR R4 Observation (Vital Signs Panel) |
| `GET` | `/fhir/observation` | Retrieve observations with search & filter |
| `GET` | `/fhir/observation/:id` | Get single observation by ID |
| `DELETE` | `/fhir/observation/:id` | Delete observation by ID |

#### Query Parameters for GET /fhir/observation

| Parameter | Type | Description |
|-----------|------|-------------|
| `search` | string | Search by Patient ID (partial match) |
| `filter` | string | Filter by BMI category: `All`, `Normal`, `Overweight`, `Obese` |
| `patient` | string | Filter by specific Patient ID |

### Patient Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/patients` | List all patients with vitals |
| `GET` | `/patients/:id` | Get single patient |
| `POST` | `/patients` | Create new patient |
| `DELETE` | `/patients/:id` | Delete patient |

### Utility Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | API health check |

---

## 🏥 FHIR R4 Compliance

### Observation Resource Structure

All vital signs are stored as a single FHIR R4 Observation resource using the **Vital Signs Panel** (LOINC 85353-1) with a component array:

```json
{
  "resourceType": "Observation",
  "status": "final",
  "category": [{
    "coding": [{
      "system": "http://terminology.hl7.org/CodeSystem/observation-category",
      "code": "vital-signs",
      "display": "Vital Signs"
    }]
  }],
  "code": {
    "coding": [{
      "system": "http://loinc.org",
      "code": "85353-1",
      "display": "Vital signs, weight, height, head circumference, oxygen saturation and BMI panel"
    }],
    "text": "Vital Signs Panel"
  },
  "subject": {
    "reference": "Patient/PAT-001",
    "display": "John Doe"
  },
  "effectiveDateTime": "2026-01-22T10:30:00Z",
  "component": [
    {
      "code": {"coding": [{"system": "http://loinc.org", "code": "8302-2", "display": "Body height"}]},
      "valueQuantity": {"value": 175, "unit": "cm", "system": "http://unitsofmeasure.org", "code": "cm"}
    },
    {
      "code": {"coding": [{"system": "http://loinc.org", "code": "29463-7", "display": "Body weight"}]},
      "valueQuantity": {"value": 70, "unit": "kg", "system": "http://unitsofmeasure.org", "code": "kg"}
    },
    {
      "code": {"coding": [{"system": "http://loinc.org", "code": "39156-5", "display": "Body mass index (BMI)"}]},
      "valueQuantity": {"value": 22.9, "unit": "kg/m2", "system": "http://unitsofmeasure.org", "code": "kg/m2"}
    },
    {
      "code": {"coding": [{"system": "http://loinc.org", "code": "8480-6", "display": "Systolic blood pressure"}]},
      "valueQuantity": {"value": 120, "unit": "mmHg", "system": "http://unitsofmeasure.org", "code": "mm[Hg]"}
    },
    {
      "code": {"coding": [{"system": "http://loinc.org", "code": "8462-4", "display": "Diastolic blood pressure"}]},
      "valueQuantity": {"value": 80, "unit": "mmHg", "system": "http://unitsofmeasure.org", "code": "mm[Hg]"}
    }
  ]
}
```

---

## 📊 BMI Categories & Color Coding

| BMI Range | Category | Color | Health Risk |
|-----------|----------|-------|-------------|
| < 18.5 | Underweight | 🔵 Blue | Moderate |
| 18.5 - 24.9 | Normal | 🟢 Green | Low |
| 25.0 - 29.9 | Overweight | 🟠 Orange | Increased |
| ≥ 30.0 | Obese | 🔴 Red | High |

## 🩺 Blood Pressure Categories

| BP Range | Status | Color |
|----------|--------|-------|
| < 120/80 | Normal | 🟢 Green |
| 120-139 / 80-89 | Elevated | 🟠 Orange |
| ≥ 140/90 | Hypertension | 🔴 Red |
