/**
 * Patient Registry Component
 * Displays list of patients with search, filters, and status badges
 */

import React, { useState, useEffect } from 'react';
import { getPatients, deletePatient } from '../api';

const PatientRegistry = ({ onAddVitals, onViewPatient, refreshTrigger }) => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [error, setError] = useState(null);

  // Filter options
  const filters = ['All', 'Normal', 'Overweight', 'Obese'];

  // Fetch patients when search, filter, or refreshTrigger changes
  useEffect(() => {
    fetchPatients();
  }, [searchTerm, activeFilter, refreshTrigger]);

  const fetchPatients = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getPatients(searchTerm, activeFilter);
      setPatients(data.entry || []);
    } catch (err) {
      setError('Failed to fetch patients. Make sure the backend is running.');
      console.error('Error fetching patients:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleFilterClick = (filter) => {
    setActiveFilter(filter);
  };

  const handleDelete = async (patientId) => {
    if (window.confirm(`Are you sure you want to delete patient ${patientId}?`)) {
      try {
        await deletePatient(patientId);
        fetchPatients();
      } catch (err) {
        alert('Failed to delete patient');
        console.error('Error deleting patient:', err);
      }
    }
  };

  // Get filter button class based on active state
  const getFilterBtnClass = (filter) => {
    if (activeFilter !== filter) return 'filter-btn';
    switch (filter) {
      case 'Normal': return 'filter-btn active-green';
      case 'Overweight': return 'filter-btn active-orange';
      case 'Obese': return 'filter-btn active-red';
      default: return 'filter-btn active';
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <h2>📋 Patient Registry</h2>
        <button className="btn btn-primary" onClick={() => onAddVitals()}>
          ➕ Add New Record
        </button>
      </div>

      {/* Search and Filter Bar */}
      <div className="search-filter-bar">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by Patient ID..."
            value={searchTerm}
            onChange={handleSearch}
          />
        </div>
        <div className="filter-buttons">
          {filters.map((filter) => (
            <button
              key={filter}
              className={getFilterBtnClass(filter)}
              onClick={() => handleFilterClick(filter)}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="alert alert-danger" style={{ marginTop: '20px' }}>
          ⚠️ {error}
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading patients...</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && patients.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">🔍</div>
          <h3>No patients found</h3>
          <p>
            {searchTerm || activeFilter !== 'All'
              ? 'Try adjusting your search or filter criteria.'
              : 'Click "Add New Record" to add your first patient.'}
          </p>
        </div>
      )}

      {/* Patient Table */}
      {!loading && patients.length > 0 && (
        <table className="patient-table" style={{ marginTop: '20px' }}>
          <thead>
            <tr>
              <th>Patient ID</th>
              <th>Name</th>
              <th>BMI</th>
              <th>Blood Pressure</th>
              <th>BMI Status</th>
              <th>BP Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {patients.map((patient) => (
              <tr key={patient.patientId}>
                <td>
                  <strong>{patient.patientId}</strong>
                </td>
                <td>
                  {patient.firstName} {patient.lastName}
                </td>
                <td>
                  <span className={`bp-value ${patient.bmi?.color || 'gray'}`}>
                    {patient.bmi?.value || 'N/A'}
                  </span>
                </td>
                <td>
                  <span className={`bp-value ${patient.bloodPressure?.color || 'gray'}`}>
                    {patient.bloodPressure?.systolic && patient.bloodPressure?.diastolic
                      ? `${patient.bloodPressure.systolic}/${patient.bloodPressure.diastolic}`
                      : 'N/A'}
                  </span>
                </td>
                <td>
                  <span className={`status-badge ${patient.bmi?.color || 'gray'}`}>
                    {patient.bmi?.category || 'N/A'}
                  </span>
                </td>
                <td>
                  <span className={`status-badge ${patient.bloodPressure?.color || 'gray'}`}>
                    {patient.bloodPressure?.status || 'N/A'}
                  </span>
                </td>
                <td>
                  <button
                    className="action-btn view"
                    onClick={() => onViewPatient(patient)}
                  >
                    👁️ View
                  </button>
                  <button
                    className="action-btn delete"
                    onClick={() => handleDelete(patient.patientId)}
                  >
                    🗑️ Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Summary Stats */}
      {!loading && patients.length > 0 && (
        <div style={{ marginTop: '20px', color: '#666', fontSize: '14px' }}>
          Showing {patients.length} patient(s)
          {activeFilter !== 'All' && ` with ${activeFilter} BMI status`}
          {searchTerm && ` matching "${searchTerm}"`}
        </div>
      )}
    </div>
  );
};

export default PatientRegistry;
