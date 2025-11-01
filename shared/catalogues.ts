// Central catalogues for People & Roles module
// All dropdown options, role definitions, and classification systems

export const ROLES = [
  { id: 'GP_PARTNER', label: 'GP Partner', category: 'Clinical' },
  { id: 'GP_SALARIED', label: 'GP Salaried', category: 'Clinical' },
  { id: 'GP_LOCUM', label: 'GP Locum', category: 'Clinical' },
  { id: 'GP_TRAINEE', label: 'GP Trainee', category: 'Clinical' },
  { id: 'ANP', label: 'Advanced Nurse Practitioner', category: 'Clinical' },
  { id: 'NURSE_PRESCRIBER', label: 'Nurse Prescriber', category: 'Clinical' },
  { id: 'PRACTICE_NURSE', label: 'Practice Nurse', category: 'Clinical' },
  { id: 'HCA', label: 'Healthcare Assistant', category: 'Clinical' },
  { id: 'PARAMEDIC', label: 'Paramedic', category: 'Clinical' },
  { id: 'PHARMACIST', label: 'Pharmacist (Clinical)', category: 'Clinical' },
  { id: 'PHARMACY_TECH', label: 'Pharmacy Technician', category: 'Clinical' },
  { id: 'PHYSICIAN_ASSOCIATE', label: 'Physician Associate', category: 'Clinical' },
  { id: 'PHLEBOTOMIST', label: 'Phlebotomist', category: 'Clinical' },
  { id: 'PHYSIO', label: 'Physiotherapist', category: 'Clinical' },
  { id: 'MENTAL_HEALTH_PRAC', label: 'Mental Health Practitioner', category: 'Clinical' },
  { id: 'SOCIAL_PRESCRIBER', label: 'Social Prescriber', category: 'Clinical' },
  { id: 'CARE_COORDINATOR', label: 'Care Coordinator', category: 'Non-Clinical' },
  { id: 'PRACTICE_MANAGER', label: 'Practice Manager', category: 'Non-Clinical' },
  { id: 'OPERATIONS_MANAGER', label: 'Operations Manager', category: 'Non-Clinical' },
  { id: 'ADMIN_LEAD', label: 'Admin Lead', category: 'Non-Clinical' },
  { id: 'RECEPTIONIST', label: 'Receptionist', category: 'Non-Clinical' },
  { id: 'MEDICAL_SECRETARY', label: 'Medical Secretary', category: 'Non-Clinical' },
  { id: 'DATA_QUALITY', label: 'Data Quality Officer', category: 'Non-Clinical' },
  { id: 'IT_SUPPORT', label: 'IT Support', category: 'Non-Clinical' },
] as const;

export const HATS = [
  // Clinical Assessment & Diagnosis
  { id: 'CLINICAL_ASSESSMENT', label: 'Clinical Assessment', category: 'Clinical Assessment' },
  { id: 'ACUTE_ILLNESS', label: 'Acute Illness Management', category: 'Clinical Assessment' },
  { id: 'CHRONIC_DISEASE', label: 'Chronic Disease Management', category: 'Clinical Assessment' },
  { id: 'MENTAL_HEALTH', label: 'Mental Health', category: 'Clinical Assessment' },
  { id: 'CHILD_HEALTH', label: 'Child Health', category: 'Clinical Assessment' },
  { id: 'WOMENS_HEALTH', label: "Women's Health", category: 'Clinical Assessment' },
  { id: 'MENS_HEALTH', label: "Men's Health", category: 'Clinical Assessment' },
  { id: 'ELDERLY_CARE', label: 'Elderly Care', category: 'Clinical Assessment' },
  
  // Diagnostics & Procedures
  { id: 'PRESCRIBING', label: 'Prescribing', category: 'Clinical Procedures' },
  { id: 'MINOR_SURGERY', label: 'Minor Surgery', category: 'Clinical Procedures' },
  { id: 'PHLEBOTOMY', label: 'Phlebotomy', category: 'Clinical Procedures' },
  { id: 'IMMUNISATIONS', label: 'Immunisations', category: 'Clinical Procedures' },
  { id: 'WOUND_CARE', label: 'Wound Care', category: 'Clinical Procedures' },
  { id: 'ECG', label: 'ECG Performance', category: 'Clinical Procedures' },
  { id: 'SPIROMETRY', label: 'Spirometry', category: 'Clinical Procedures' },
  
  // Screening & Prevention
  { id: 'HEALTH_CHECKS', label: 'NHS Health Checks', category: 'Prevention' },
  { id: 'SCREENING', label: 'Screening Programmes', category: 'Prevention' },
  { id: 'HEALTH_PROMOTION', label: 'Health Promotion', category: 'Prevention' },
  
  // Medicines Management
  { id: 'MEDICINES_REVIEW', label: 'Medicines Review', category: 'Medicines' },
  { id: 'MEDICINES_RECONCILIATION', label: 'Medicines Reconciliation', category: 'Medicines' },
  { id: 'REPEAT_PRESCRIBING', label: 'Repeat Prescribing', category: 'Medicines' },
  
  // Care Coordination
  { id: 'CARE_PLANNING', label: 'Care Planning', category: 'Coordination' },
  { id: 'MDT_COORDINATION', label: 'MDT Coordination', category: 'Coordination' },
  { id: 'DISCHARGE_PLANNING', label: 'Discharge Planning', category: 'Coordination' },
  { id: 'REFERRALS', label: 'Referral Management', category: 'Coordination' },
  
  // Patient Support
  { id: 'SOCIAL_PRESCRIBING', label: 'Social Prescribing', category: 'Patient Support' },
  { id: 'HEALTH_COACHING', label: 'Health Coaching', category: 'Patient Support' },
  { id: 'SIGNPOSTING', label: 'Signposting', category: 'Patient Support' },
  
  // Admin & Operations
  { id: 'APPOINTMENT_BOOKING', label: 'Appointment Booking', category: 'Administration' },
  { id: 'PATIENT_REGISTRATION', label: 'Patient Registration', category: 'Administration' },
  { id: 'RECORDS_MANAGEMENT', label: 'Records Management', category: 'Administration' },
  { id: 'CODING_SUMMARISING', label: 'Coding & Summarising', category: 'Administration' },
  { id: 'DATA_ENTRY', label: 'Data Entry', category: 'Administration' },
  { id: 'QUERIES_ADMIN', label: 'Administrative Queries', category: 'Administration' },
] as const;

export const LEVELS = [
  { id: 'L0', label: 'L0 - No capability', color: 'grey' },
  { id: 'L1', label: 'L1 - Training / Supervised', color: 'amber' },
  { id: 'L2', label: 'L2 - Competent / Independent', color: 'green' },
] as const;

export const SPECIAL_STATUS = [
  { id: 'None', label: 'None' },
  { id: 'Special Interest (unaccredited)', label: 'Special Interest (unaccredited)' },
  { id: 'Accredited GPwER / ARRS-advanced role', label: 'Accredited GPwER / ARRS-advanced role' },
] as const;

// Helper lookup objects
export const ROLE_BY_ID = Object.fromEntries(
  ROLES.map(r => [r.id, r])
) as Record<typeof ROLES[number]['id'], typeof ROLES[number]>;

export const HAT_BY_ID = Object.fromEntries(
  HATS.map(h => [h.id, h])
) as Record<typeof HATS[number]['id'], typeof HATS[number]>;

export const LEVEL_BY_ID = Object.fromEntries(
  LEVELS.map(l => [l.id, l])
) as Record<typeof LEVELS[number]['id'], typeof LEVELS[number]>;

export const SPECIAL_STATUS_BY_ID = Object.fromEntries(
  SPECIAL_STATUS.map(s => [s.id, s])
) as Record<typeof SPECIAL_STATUS[number]['id'], typeof SPECIAL_STATUS[number]>;

// Type exports
export type RoleId = typeof ROLES[number]['id'];
export type HatId = typeof HATS[number]['id'];
export type LevelId = typeof LEVELS[number]['id'];
export type SpecialStatusId = typeof SPECIAL_STATUS[number]['id'];
