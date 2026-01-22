/**
 * FHIR Vitals Dashboard - Main App Component
 * Full-Stack Vitals Dashboard with FHIR R4 Compliance
 */

import React, { useState } from 'react';
import PatientRegistry from './components/PatientRegistry';
import VitalsEntryForm from './components/VitalsEntryForm';
import PatientDetailModal from './components/PatientDetailModal';

function App() {
  // Modal states
  const [showVitalsForm, setShowVitalsForm] = useState(false);
  const [showPatientDetail, setShowPatientDetail] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Open vitals form for new entry or editing
  const handleAddVitals = (patient = null) => {
    setSelectedPatient(patient);
    setShowVitalsForm(true);
  };

  // View patient details
  const handleViewPatient = (patient) => {
    setSelectedPatient(patient);
    setShowPatientDetail(true);
  };

  // Handle successful form submission
  const handleFormSuccess = () => {
    setShowVitalsForm(false);
    setSelectedPatient(null);
    // Trigger refresh of patient list
    setRefreshTrigger((prev) => prev + 1);
  };

  // Close modals
  const closeVitalsForm = () => {
    setShowVitalsForm(false);
    setSelectedPatient(null);
  };

  const closePatientDetail = () => {
    setShowPatientDetail(false);
    setSelectedPatient(null);
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header className="header">
        <h1>🏥 FHIR Vitals Dashboard</h1>
        <p>FHIR R4 Compliant Patient Vitals Management System</p>
      </header>

      {/* Main Content */}
      <main className="main-content">
        {/* Patient Registry */}
        <PatientRegistry
          onAddVitals={handleAddVitals}
          onViewPatient={handleViewPatient}
          refreshTrigger={refreshTrigger}
        />
      </main>

      {/* Vitals Entry Form Modal */}
      {showVitalsForm && (
        <VitalsEntryForm
          onClose={closeVitalsForm}
          onSuccess={handleFormSuccess}
          editPatient={selectedPatient}
        />
      )}

      {/* Patient Detail Modal */}
      {showPatientDetail && (
        <PatientDetailModal patient={selectedPatient} onClose={closePatientDetail} />
      )}

      {/* Footer */}
      <footer
        style={{
          textAlign: 'center',
          padding: '20px',
          color: '#666',
          fontSize: '14px',
        }}
      >
        <p>FHIR R4 Vitals Dashboard | Healthcare Interoperability Standards</p>
      </footer>
    </div>
  );
}

export default App;
