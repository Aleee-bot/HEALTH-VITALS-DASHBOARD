/**
 * Vitals Entry Form Component
 * Real-time BMI calculation with dynamic categorization and visual alerts
 */

import React, { useState, useEffect } from 'react';
import { recordVitals } from '../api';

const VitalsEntryForm = ({ onClose, onSuccess, editPatient }) => {
  // Form state
  const [formData, setFormData] = useState({
    patientId: '',
    firstName: '',
    lastName: '',
    gender: 'unknown',
    birthDate: '',
    weight: '',
    height: '',
    systolic: '',
    diastolic: '',
  });

  // Real-time calculation state
  const [bmiResult, setBmiResult] = useState(null);
  const [bpResult, setBpResult] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Pre-fill form if editing
  useEffect(() => {
    if (editPatient) {
      setFormData({
        patientId: editPatient.patientId || '',
        firstName: editPatient.firstName || '',
        lastName: editPatient.lastName || '',
        gender: editPatient.gender || 'unknown',
        birthDate: editPatient.birthDate || '',
        weight: editPatient.weight || '',
        height: editPatient.height || '',
        systolic: editPatient.bloodPressure?.systolic || '',
        diastolic: editPatient.bloodPressure?.diastolic || '',
      });
    }
  }, [editPatient]);

  // Real-time BMI calculation
  useEffect(() => {
    calculateBMIRealTime();
  }, [formData.weight, formData.height]);

  // Real-time BP evaluation
  useEffect(() => {
    evaluateBPRealTime();
  }, [formData.systolic, formData.diastolic]);

  // Update alerts based on BMI and BP
  useEffect(() => {
    updateAlerts();
  }, [bmiResult, bpResult]);

  const calculateBMIRealTime = () => {
    const weight = parseFloat(formData.weight) || 0;
    const height = parseFloat(formData.height) || 0;

    if (weight > 0 && height > 0) {
      const heightM = height / 100;
      const bmi = weight / (heightM * heightM);
      const bmiRounded = Math.round(bmi * 10) / 10;

      let category, color;
      if (bmi < 18.5) {
        category = 'Underweight';
        color = 'blue';
      } else if (bmi >= 18.5 && bmi < 25) {
        category = 'Normal';
        color = 'green';
      } else if (bmi >= 25 && bmi < 30) {
        category = 'Overweight';
        color = 'orange';
      } else {
        category = 'Obese';
        color = 'red';
      }

      setBmiResult({ value: bmiRounded, category, color });
    } else {
      setBmiResult(null);
    }
  };

  const evaluateBPRealTime = () => {
    const systolic = parseInt(formData.systolic) || 0;
    const diastolic = parseInt(formData.diastolic) || 0;

    if (systolic > 0 && diastolic > 0) {
      let status, color;
      if (systolic >= 140 || diastolic >= 90) {
        status = 'Hypertension';
        color = 'red';
      } else if (systolic >= 120 || diastolic >= 80) {
        status = 'Elevated';
        color = 'orange';
      } else {
        status = 'Normal';
        color = 'green';
      }

      setBpResult({ systolic, diastolic, status, color });
    } else {
      setBpResult(null);
    }
  };

  const updateAlerts = () => {
    const newAlerts = [];

    // BMI alerts
    if (bmiResult) {
      if (bmiResult.category === 'Obese') {
        newAlerts.push({
          type: 'danger',
          message: `⚠️ ALERT: BMI ${bmiResult.value} indicates Obesity (BMI ≥ 30). Immediate intervention recommended.`,
        });
      } else if (bmiResult.category === 'Overweight') {
        newAlerts.push({
          type: 'warning',
          message: `⚡ WARNING: BMI ${bmiResult.value} indicates Overweight. Consider lifestyle modifications.`,
        });
      }
    }

    // BP alerts
    if (bpResult) {
      if (bpResult.status === 'Hypertension') {
        newAlerts.push({
          type: 'danger',
          message: `⚠️ ALERT: Blood Pressure ${bpResult.systolic}/${bpResult.diastolic} indicates Hypertension (≥140/90). Medical attention required.`,
        });
      } else if (bpResult.status === 'Elevated') {
        newAlerts.push({
          type: 'warning',
          message: `⚡ WARNING: Blood Pressure ${bpResult.systolic}/${bpResult.diastolic} is elevated. Monitor closely.`,
        });
      }
    }

    setAlerts(newAlerts);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      // Validate required fields
      if (!formData.weight || !formData.height) {
        throw new Error('Weight and Height are required');
      }

      await recordVitals({
        patientId: formData.patientId || undefined,
        firstName: formData.firstName,
        lastName: formData.lastName,
        gender: formData.gender,
        birthDate: formData.birthDate,
        weight: parseFloat(formData.weight),
        height: parseFloat(formData.height),
        systolic: parseInt(formData.systolic) || 0,
        diastolic: parseInt(formData.diastolic) || 0,
      });

      onSuccess();
    } catch (err) {
      setError(err.message || 'Failed to save vitals. Please try again.');
      console.error('Error saving vitals:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{editPatient ? '✏️ Update Patient Vitals' : '➕ Add New Patient Record'}</h2>
          <button className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="modal-body">
          {error && (
            <div className="alert alert-danger">
              ❌ {error}
            </div>
          )}

          {/* Clinical Alerts */}
          {alerts.map((alert, index) => (
            <div key={index} className={`alert alert-${alert.type}`}>
              {alert.message}
            </div>
          ))}

          <form onSubmit={handleSubmit}>
            {/* Patient Information */}
            <h3 style={{ marginBottom: '15px', color: '#2c3e50' }}>Patient Information</h3>
            
            <div className="form-row">
              <div className="form-group">
                <label>Patient ID (auto-generated if empty)</label>
                <input
                  type="text"
                  name="patientId"
                  value={formData.patientId}
                  onChange={handleChange}
                  placeholder="e.g., PAT-001"
                  disabled={editPatient}
                />
              </div>
              <div className="form-group">
                <label>Gender</label>
                <select name="gender" value={formData.gender} onChange={handleChange}>
                  <option value="unknown">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>First Name</label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  placeholder="Enter first name"
                />
              </div>
              <div className="form-group">
                <label>Last Name</label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  placeholder="Enter last name"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Date of Birth</label>
              <input
                type="date"
                name="birthDate"
                value={formData.birthDate}
                onChange={handleChange}
              />
            </div>

            {/* Vitals Section */}
            <h3 style={{ marginTop: '30px', marginBottom: '15px', color: '#2c3e50' }}>
              Vital Signs
            </h3>

            <div className="form-row">
              <div className="form-group">
                <label>Weight (kg) *</label>
                <input
                  type="number"
                  name="weight"
                  value={formData.weight}
                  onChange={handleChange}
                  placeholder="e.g., 70"
                  step="0.1"
                  min="0"
                  required
                />
              </div>
              <div className="form-group">
                <label>Height (cm) *</label>
                <input
                  type="number"
                  name="height"
                  value={formData.height}
                  onChange={handleChange}
                  placeholder="e.g., 175"
                  step="0.1"
                  min="0"
                  required
                />
              </div>
            </div>

            {/* Real-time BMI Display */}
            {bmiResult && (
              <div className={`bmi-display ${bmiResult.color}`}>
                <div className={`bmi-value ${bmiResult.color}`}>{bmiResult.value}</div>
                <div className="bmi-category">{bmiResult.category}</div>
                <div style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
                  BMI = kg/m² (calculated in real-time)
                </div>
              </div>
            )}

            <div className="form-row">
              <div className="form-group">
                <label>Systolic BP (mmHg)</label>
                <input
                  type="number"
                  name="systolic"
                  value={formData.systolic}
                  onChange={handleChange}
                  placeholder="e.g., 120"
                  min="0"
                  max="300"
                />
              </div>
              <div className="form-group">
                <label>Diastolic BP (mmHg)</label>
                <input
                  type="number"
                  name="diastolic"
                  value={formData.diastolic}
                  onChange={handleChange}
                  placeholder="e.g., 80"
                  min="0"
                  max="200"
                />
              </div>
            </div>

            {/* Real-time BP Display */}
            {bpResult && (
              <div
                style={{
                  padding: '12px 20px',
                  borderRadius: '8px',
                  backgroundColor:
                    bpResult.color === 'green'
                      ? '#d4edda'
                      : bpResult.color === 'orange'
                      ? '#fff3cd'
                      : '#f8d7da',
                  border: `2px solid ${
                    bpResult.color === 'green'
                      ? '#27ae60'
                      : bpResult.color === 'orange'
                      ? '#f39c12'
                      : '#e74c3c'
                  }`,
                  textAlign: 'center',
                  marginTop: '10px',
                }}
              >
                <span style={{ fontSize: '18px', fontWeight: '600' }}>
                  {bpResult.systolic}/{bpResult.diastolic} mmHg
                </span>
                <span
                  style={{
                    marginLeft: '15px',
                    fontWeight: '600',
                    color:
                      bpResult.color === 'green'
                        ? '#27ae60'
                        : bpResult.color === 'orange'
                        ? '#f39c12'
                        : '#e74c3c',
                  }}
                >
                  {bpResult.status}
                </span>
              </div>
            )}
          </form>
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button
            className="btn btn-success"
            onClick={handleSubmit}
            disabled={submitting || !formData.weight || !formData.height}
          >
            {submitting ? 'Saving...' : '💾 Save Record'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default VitalsEntryForm;
