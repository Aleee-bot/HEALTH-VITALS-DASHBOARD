/**
 * Patient Detail Modal Component
 * Displays detailed patient information with FHIR resource view
 */

import React from 'react';

const PatientDetailModal = ({ patient, onClose }) => {
  if (!patient) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>👤 Patient Details</h2>
          <button className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="modal-body">
          {/* Patient Info Card */}
          <div
            style={{
              background: '#f8f9fa',
              borderRadius: '12px',
              padding: '20px',
              marginBottom: '20px',
            }}
          >
            <h3 style={{ marginBottom: '15px', color: '#2c3e50' }}>
              {patient.firstName} {patient.lastName}
            </h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div>
                <strong>Patient ID:</strong>
                <div>{patient.patientId}</div>
              </div>
              <div>
                <strong>Gender:</strong>
                <div style={{ textTransform: 'capitalize' }}>{patient.gender || 'N/A'}</div>
              </div>
              <div>
                <strong>Date of Birth:</strong>
                <div>{patient.birthDate || 'N/A'}</div>
              </div>
              <div>
                <strong>Last Recorded:</strong>
                <div>
                  {patient.recordedAt
                    ? new Date(patient.recordedAt).toLocaleString()
                    : 'N/A'}
                </div>
              </div>
            </div>
          </div>

          {/* Vitals Summary */}
          <h3 style={{ marginBottom: '15px', color: '#2c3e50' }}>Vital Signs</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '15px' }}>
            {/* Weight */}
            <div
              style={{
                background: 'white',
                border: '1px solid #eee',
                borderRadius: '8px',
                padding: '15px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '12px', color: '#666', marginBottom: '5px' }}>
                WEIGHT
              </div>
              <div style={{ fontSize: '24px', fontWeight: '600' }}>
                {patient.weight ? `${patient.weight} kg` : 'N/A'}
              </div>
            </div>

            {/* Height */}
            <div
              style={{
                background: 'white',
                border: '1px solid #eee',
                borderRadius: '8px',
                padding: '15px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '12px', color: '#666', marginBottom: '5px' }}>
                HEIGHT
              </div>
              <div style={{ fontSize: '24px', fontWeight: '600' }}>
                {patient.height ? `${patient.height} cm` : 'N/A'}
              </div>
            </div>

            {/* BMI */}
            <div
              style={{
                background:
                  patient.bmi?.color === 'green'
                    ? '#d4edda'
                    : patient.bmi?.color === 'orange'
                    ? '#fff3cd'
                    : patient.bmi?.color === 'red'
                    ? '#f8d7da'
                    : patient.bmi?.color === 'blue'
                    ? '#d1ecf1'
                    : 'white',
                border: '1px solid #eee',
                borderRadius: '8px',
                padding: '15px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '12px', color: '#666', marginBottom: '5px' }}>
                BMI
              </div>
              <div
                style={{
                  fontSize: '24px',
                  fontWeight: '600',
                  color:
                    patient.bmi?.color === 'green'
                      ? '#27ae60'
                      : patient.bmi?.color === 'orange'
                      ? '#f39c12'
                      : patient.bmi?.color === 'red'
                      ? '#e74c3c'
                      : patient.bmi?.color === 'blue'
                      ? '#3498db'
                      : '#333',
                }}
              >
                {patient.bmi?.value || 'N/A'}
              </div>
              <div style={{ fontSize: '12px', fontWeight: '600', marginTop: '5px' }}>
                {patient.bmi?.category || ''}
              </div>
            </div>

            {/* Blood Pressure */}
            <div
              style={{
                background:
                  patient.bloodPressure?.color === 'green'
                    ? '#d4edda'
                    : patient.bloodPressure?.color === 'orange'
                    ? '#fff3cd'
                    : patient.bloodPressure?.color === 'red'
                    ? '#f8d7da'
                    : 'white',
                border: '1px solid #eee',
                borderRadius: '8px',
                padding: '15px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '12px', color: '#666', marginBottom: '5px' }}>
                BLOOD PRESSURE
              </div>
              <div
                style={{
                  fontSize: '24px',
                  fontWeight: '600',
                  color:
                    patient.bloodPressure?.color === 'green'
                      ? '#27ae60'
                      : patient.bloodPressure?.color === 'orange'
                      ? '#f39c12'
                      : patient.bloodPressure?.color === 'red'
                      ? '#e74c3c'
                      : '#333',
                }}
              >
                {patient.bloodPressure?.systolic && patient.bloodPressure?.diastolic
                  ? `${patient.bloodPressure.systolic}/${patient.bloodPressure.diastolic}`
                  : 'N/A'}
              </div>
              <div style={{ fontSize: '12px', fontWeight: '600', marginTop: '5px' }}>
                {patient.bloodPressure?.status || ''}
              </div>
            </div>
          </div>

          {/* Health Alerts */}
          {(patient.bmi?.category === 'Obese' ||
            patient.bloodPressure?.status === 'Hypertension') && (
            <div style={{ marginTop: '20px' }}>
              <h3 style={{ marginBottom: '15px', color: '#e74c3c' }}>⚠️ Health Alerts</h3>
              
              {patient.bmi?.category === 'Obese' && (
                <div className="alert alert-danger">
                  <strong>Obesity Alert:</strong> Patient's BMI of {patient.bmi.value} indicates
                  obesity. Recommended interventions: dietary counseling, exercise program, and
                  regular monitoring.
                </div>
              )}
              
              {patient.bloodPressure?.status === 'Hypertension' && (
                <div className="alert alert-danger">
                  <strong>Hypertension Alert:</strong> Blood pressure of{' '}
                  {patient.bloodPressure.systolic}/{patient.bloodPressure.diastolic} mmHg exceeds
                  normal range. Medical evaluation recommended.
                </div>
              )}
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default PatientDetailModal;
