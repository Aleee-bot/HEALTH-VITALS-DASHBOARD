/**
 * API Service for FHIR Vitals Dashboard
 * Simplified API client for patient vitals management
 */

import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// ============================================
// PATIENT API
// ============================================

/**
 * Get all patients with optional search and filter
 */
export const getPatients = async (search = '', filter = 'All') => {
  const response = await api.get('/patients', { params: { search, filter } });
  return response.data;
};

/**
 * Delete a patient by ID
 */
export const deletePatient = async (patientId) => {
  const response = await api.delete(`/patients/${patientId}`);
  return response.data;
};

// ============================================
// VITALS API (Using FHIR R4 Observation)
// ============================================

/**
 * Record patient vitals
 */
export const recordVitals = async (vitalsData) => {
  const response = await api.post('/fhir/observation', vitalsData);
  return response.data;
};

export default api;
