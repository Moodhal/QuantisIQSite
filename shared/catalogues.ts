// Central catalogues for People & Roles module
// Generated from catalogue_master.json - DO NOT EDIT MANUALLY
// All dropdown options, role definitions, and classification systems

export const ROLES = [
  { id: 'gp_partner', label: 'Partner GP', category: 'Clinical' },
  { id: 'gp_salaried', label: 'Salaried GP', category: 'Clinical' },
  { id: 'gp_locum', label: 'Locum GP', category: 'Clinical' },
  { id: 'staff_grade_doctor', label: 'Staff‑Grade Doctor', category: 'Clinical' },
  { id: 'gp_registrar', label: 'GP Registrar (ST1–3)', category: 'Clinical' },
  { id: 'fy2', label: 'Foundation Doctor (FY2)', category: 'Clinical' },
  { id: 'anp', label: 'Advanced Nurse Practitioner (ANP)', category: 'Clinical' },
  { id: 'nurse_practitioner', label: 'Nurse Practitioner', category: 'Clinical' },
  { id: 'practice_nurse', label: 'Practice Nurse', category: 'Clinical' },
  { id: 'dsn', label: 'Diabetes Specialist Nurse', category: 'Clinical' },
  { id: 'resp_nurse', label: 'Respiratory Nurse (Asthma/COPD)', category: 'Clinical' },
  { id: 'ltc_nurse', label: 'Long‑Term Conditions Nurse', category: 'Clinical' },
  { id: 'sexual_health_nurse', label: 'Sexual Health Nurse', category: 'Clinical' },
  { id: 'treatment_room_nurse', label: 'Treatment Room Nurse', category: 'Clinical' },
  { id: 'paramedic_uc', label: 'Paramedic Practitioner (Urgent Care)', category: 'AHP' },
  { id: 'physician_associate', label: 'Physician Associate', category: 'Clinical' },
  { id: 'clinical_pharmacist', label: 'Clinical Pharmacist', category: 'Clinical' },
  { id: 'pharmacy_technician', label: 'Pharmacy Technician', category: 'Clinical' },
  { id: 'fcp_physio', label: 'First Contact Practitioner (MSK)', category: 'AHP' },
  { id: 'dietitian', label: 'Dietitian', category: 'AHP' },
  { id: 'occupational_therapist', label: 'Occupational Therapist', category: 'AHP' },
  { id: 'podiatrist', label: 'Podiatrist', category: 'AHP' },
  { id: 'mh_practitioner', label: 'Mental Health Practitioner', category: 'AHP' },
  { id: 'counsellor_cbt_iapt', label: 'Counsellor / CBT / IAPT', category: 'AHP' },
  { id: 'social_prescriber', label: 'Social Prescriber / Link Worker', category: 'AHP' },
  { id: 'care_coordinator', label: 'Care Coordinator', category: 'AHP' },
  { id: 'health_coach', label: 'Health Coach', category: 'AHP' },
  { id: 'hca', label: 'Health Care Assistant (HCA)', category: 'Clinical' },
  { id: 'phlebotomist', label: 'Phlebotomist', category: 'Clinical' },
  { id: 'vaccinator', label: 'Vaccinator', category: 'Clinical' },
  { id: 'community_midwife', label: 'Community Midwife (attached)', category: 'Clinical' },
  { id: 'health_visitor', label: 'Health Visitor (attached)', category: 'Clinical' },
  { id: 'receptionist', label: 'Receptionist', category: 'Admin' },
  { id: 'call_handler', label: 'Call Handler', category: 'Admin' },
  { id: 'care_navigator', label: 'Care Navigator', category: 'Admin' },
  { id: 'workflow_admin', label: 'Workflow Admin (Documents)', category: 'Admin' },
  { id: 'results_admin', label: 'Results Admin (Pathology)', category: 'Admin' },
  { id: 'referrals_coordinator', label: 'Referrals Coordinator', category: 'Admin' },
  { id: 'recall_admin', label: 'Recall Admin', category: 'Admin' },
  { id: 'registration_admin', label: 'Registration Admin', category: 'Admin' },
  { id: 'summariser_coder', label: 'Summariser / Coder', category: 'Admin' },
  { id: 'medical_pa', label: 'Medical Secretary / PA', category: 'Admin' },
  { id: 'rota_coordinator', label: 'Rota Coordinator', category: 'Admin' },
  { id: 'practice_manager', label: 'Practice Manager', category: 'Leadership' },
  { id: 'asst_practice_manager', label: 'Assistant Practice Manager', category: 'Leadership' },
  { id: 'operations_lead', label: 'Operations Lead / Director', category: 'Leadership' },
  { id: 'business_manager', label: 'Business / Finance Manager', category: 'Leadership' },
  { id: 'data_reporting_lead', label: 'Data & Reporting Lead', category: 'Leadership' },
  { id: 'it_digital_lead', label: 'IT / Digital Lead (Practice)', category: 'Leadership' },
  { id: 'pcn_manager', label: 'PCN Manager / Programme Manager', category: 'Leadership' },
] as const;

export const HATS = [
  // Admin/Navigation
  { id: 'call_handling', label: 'Handle inbound calls', category: 'Admin/Navigation', roleTags: ['receptionist', 'call_handler', 'care_navigator', 'workflow_admin', 'results_admin', 'recall_admin', 'registration_admin', 'summariser_coder', 'medical_pa'] },
  { id: 'care_nav_signposting', label: 'Care navigation & signposting', category: 'Admin/Navigation', roleTags: ['receptionist', 'call_handler', 'care_navigator', 'workflow_admin', 'results_admin', 'recall_admin', 'registration_admin', 'summariser_coder', 'medical_pa'] },
  { id: 'appt_rules_apply', label: 'Apply appointment rules', category: 'Admin/Navigation', roleTags: ['receptionist', 'call_handler', 'care_navigator', 'workflow_admin', 'results_admin', 'recall_admin', 'registration_admin', 'summariser_coder', 'medical_pa'] },
  { id: 'id_proxy_requests', label: 'ID checks & proxy/NHS App linkage', category: 'Admin/Navigation', roleTags: ['receptionist', 'call_handler', 'care_navigator', 'workflow_admin', 'results_admin', 'recall_admin', 'registration_admin', 'summariser_coder', 'medical_pa'] },
  { id: 'queue_telephony_handle', label: 'Manage telephony queues & callbacks', category: 'Admin/Navigation', roleTags: ['receptionist', 'call_handler', 'care_navigator', 'workflow_admin', 'results_admin', 'recall_admin', 'registration_admin', 'summariser_coder', 'medical_pa'] },
  { id: 'online_request_submit', label: 'Submit online request for patient', category: 'Admin/Navigation', roleTags: ['receptionist', 'call_handler', 'care_navigator', 'workflow_admin', 'results_admin', 'recall_admin', 'registration_admin', 'summariser_coder', 'medical_pa'] },
  { id: 'accessibility_flags_capture', label: 'Record accessibility/carer/interpreter flags', category: 'Admin/Navigation', roleTags: ['receptionist', 'call_handler', 'care_navigator', 'workflow_admin', 'results_admin', 'recall_admin', 'registration_admin', 'summariser_coder', 'medical_pa'] },
  { id: 'scan_and_index_documents', label: 'Scan and index documents', category: 'Admin/Navigation', roleTags: ['receptionist', 'call_handler', 'care_navigator', 'workflow_admin', 'results_admin', 'recall_admin', 'registration_admin', 'summariser_coder', 'medical_pa'] },
  { id: 'coding_and_summarising', label: 'Coding & summarising', category: 'Admin/Navigation', roleTags: ['receptionist', 'call_handler', 'care_navigator', 'workflow_admin', 'results_admin', 'recall_admin', 'registration_admin', 'summariser_coder', 'medical_pa'] },
  { id: 'referrals_admin', label: 'Referrals admin (e-RS/IFR/2WW forms)', category: 'Admin/Navigation', roleTags: ['receptionist', 'call_handler', 'care_navigator', 'workflow_admin', 'results_admin', 'recall_admin', 'registration_admin', 'summariser_coder', 'medical_pa'] },
  { id: 'registration_admin', label: 'Patient registration admin', category: 'Admin/Navigation', roleTags: ['receptionist', 'call_handler', 'care_navigator', 'workflow_admin', 'results_admin', 'recall_admin', 'registration_admin', 'summariser_coder', 'medical_pa'] },
  { id: 'recall_list_build', label: 'Build recall lists (LTC/cancer/imms)', category: 'Admin/Navigation', roleTags: ['receptionist', 'call_handler', 'care_navigator', 'workflow_admin', 'results_admin', 'recall_admin', 'registration_admin', 'summariser_coder', 'medical_pa'] },
  { id: 'batch_messaging_send', label: 'Batch messaging with templates & exclusions', category: 'Admin/Navigation', roleTags: ['receptionist', 'call_handler', 'care_navigator', 'workflow_admin', 'results_admin', 'recall_admin', 'registration_admin', 'summariser_coder', 'medical_pa'] },
  { id: 'results_admin_pathways', label: 'Results admin & recall pathways', category: 'Admin/Navigation', roleTags: ['receptionist', 'call_handler', 'care_navigator', 'workflow_admin', 'results_admin', 'recall_admin', 'registration_admin', 'summariser_coder', 'medical_pa'] },
  { id: 'doc_routing_rules', label: 'Document routing rules', category: 'Admin/Navigation', roleTags: ['receptionist', 'call_handler', 'care_navigator', 'workflow_admin', 'results_admin', 'recall_admin', 'registration_admin', 'summariser_coder', 'medical_pa'] },
  { id: 'fitnote_simple_admin', label: 'Fit note admin rules', category: 'Admin/Navigation', roleTags: ['receptionist', 'call_handler', 'care_navigator', 'workflow_admin', 'results_admin', 'recall_admin', 'registration_admin', 'summariser_coder', 'medical_pa'] },
  { id: 'simple_rx_admin', label: 'Simple repeat prescribing admin', category: 'Admin/Navigation', roleTags: ['receptionist', 'call_handler', 'care_navigator', 'workflow_admin', 'results_admin', 'recall_admin', 'registration_admin', 'summariser_coder', 'medical_pa'] },
  
  // Operations/Digital
  { id: 'ehr_search_reports', label: 'EHR searches & reports', category: 'Operations/Digital', roleTags: ['it_digital_lead', 'practice_manager', 'operations_lead', 'data_reporting_lead'] },
  { id: 'ehr_template_build', label: 'EHR templates/build maintenance', category: 'Operations/Digital', roleTags: ['it_digital_lead', 'practice_manager', 'operations_lead', 'data_reporting_lead'] },
  { id: 'portal_admin', label: 'Portal user/role administration', category: 'Operations/Digital', roleTags: ['it_digital_lead', 'practice_manager', 'operations_lead', 'data_reporting_lead'] },
  { id: 'dashboard_refresh_share', label: 'Refresh & share dashboards', category: 'Operations/Digital', roleTags: ['it_digital_lead', 'practice_manager', 'operations_lead', 'data_reporting_lead'] },
  { id: 'release_go_live_checklist', label: 'Release/go‑live checklist', category: 'Operations/Digital', roleTags: ['it_digital_lead', 'practice_manager', 'operations_lead', 'data_reporting_lead'] },
  { id: 'hazard_log_maintain', label: 'Maintain hazard/risk log', category: 'Operations/Digital', roleTags: ['it_digital_lead', 'practice_manager', 'operations_lead', 'data_reporting_lead'] },
  
  // GP – General
  { id: 'gp_f2f_consults', label: 'GP face‑to‑face consultations', category: 'GP – General', roleTags: ['gp_partner', 'gp_salaried', 'gp_locum', 'staff_grade_doctor', 'gp_registrar', 'fy2'] },
  { id: 'gp_tel_consults', label: 'GP telephone consultations', category: 'GP – General', roleTags: ['gp_partner', 'gp_salaried', 'gp_locum', 'staff_grade_doctor', 'gp_registrar', 'fy2'] },
  { id: 'gp_video_consults', label: 'GP video consultations', category: 'GP – General', roleTags: ['gp_partner', 'gp_salaried', 'gp_locum', 'staff_grade_doctor', 'gp_registrar', 'fy2'] },
  { id: 'triage_clinical_decision', label: 'Clinical triage decision‑making', category: 'GP – General', roleTags: ['gp_partner', 'gp_salaried', 'gp_locum', 'staff_grade_doctor', 'gp_registrar', 'fy2'] },
  { id: 'acute_minor_illness_clinics', label: 'Acute minor illness clinics', category: 'GP – General', roleTags: ['gp_partner', 'gp_salaried', 'gp_locum', 'staff_grade_doctor', 'gp_registrar', 'fy2'] },
  { id: 'complex_multimorbidity_management', label: 'Complex multimorbidity management', category: 'GP – General', roleTags: ['gp_partner', 'gp_salaried', 'gp_locum', 'staff_grade_doctor', 'gp_registrar', 'fy2'] },
  { id: 'results_actioning_complex', label: 'Action complex results & med changes', category: 'GP – General', roleTags: ['gp_partner', 'gp_salaried', 'gp_locum', 'staff_grade_doctor', 'gp_registrar', 'fy2'] },
  { id: 'supervise_pa_anp', label: 'Supervise PA/ANP/ACP', category: 'GP – General', roleTags: ['gp_partner', 'gp_salaried', 'gp_locum', 'staff_grade_doctor', 'gp_registrar', 'fy2'] },
  
  // GP – Procedures/SI
  { id: 'minor_surgery_excisions', label: 'Minor surgery (excisions)', category: 'GP – Procedures/SI', roleTags: ['gp_partner', 'gp_salaried', 'gp_locum'] },
  { id: 'joint_injections', label: 'Joint injections', category: 'GP – Procedures/SI', roleTags: ['gp_partner', 'gp_salaried', 'gp_locum'] },
  { id: 'coil_fitting', label: 'Coil fitting (IUS/IUD)', category: 'GP – Procedures/SI', roleTags: ['gp_partner', 'gp_salaried', 'gp_locum'] },
  { id: 'implant_insertion_removal', label: 'Implant insertion/removal', category: 'GP – Procedures/SI', roleTags: ['gp_partner', 'gp_salaried', 'gp_locum'] },
  { id: 'dermatology_si', label: 'Dermatology (SI)', category: 'GP – Procedures/SI', roleTags: ['gp_partner', 'gp_salaried', 'gp_locum'] },
  { id: 'womens_health_si', label: 'Women\'s health (SI)', category: 'GP – Procedures/SI', roleTags: ['gp_partner', 'gp_salaried', 'gp_locum'] },
  { id: 'mens_health_si', label: 'Men\'s health (SI)', category: 'GP – Procedures/SI', roleTags: ['gp_partner', 'gp_salaried', 'gp_locum'] },
  { id: 'mental_health_si', label: 'Mental health (SI)', category: 'GP – Procedures/SI', roleTags: ['gp_partner', 'gp_salaried', 'gp_locum'] },
  { id: 'paediatrics_si', label: 'Paediatrics (SI)', category: 'GP – Procedures/SI', roleTags: ['gp_partner', 'gp_salaried', 'gp_locum'] },
  { id: 'geriatrics_frailty_si', label: 'Geriatrics & frailty (SI)', category: 'GP – Procedures/SI', roleTags: ['gp_partner', 'gp_salaried', 'gp_locum'] },
  { id: 'palliative_care_si', label: 'Palliative care (SI)', category: 'GP – Procedures/SI', roleTags: ['gp_partner', 'gp_salaried', 'gp_locum'] },
  
  // ANP/ACP/PA
  { id: 'triage_minor_illness', label: 'Triage minor illness', category: 'ANP/ACP/PA', roleTags: ['anp', 'nurse_practitioner', 'physician_associate'] },
  { id: 'urgent_same_day_clinics', label: 'Urgent same‑day clinics', category: 'ANP/ACP/PA', roleTags: ['anp', 'nurse_practitioner', 'physician_associate'] },
  { id: 'chronic_review_protocolised', label: 'Chronic disease review (protocolised)', category: 'ANP/ACP/PA', roleTags: ['anp', 'nurse_practitioner', 'physician_associate'] },
  { id: 'home_visits', label: 'Home visits', category: 'ANP/ACP/PA', roleTags: ['anp', 'nurse_practitioner', 'physician_associate'] },
  { id: 'pa_supervised_prescribing', label: 'PA supervised prescribing', category: 'ANP/ACP/PA', roleTags: ['anp', 'nurse_practitioner', 'physician_associate'] },
  
  // Paramedic
  { id: 'home_visits_urgent', label: 'Urgent home visits', category: 'Paramedic', roleTags: ['paramedic_uc'] },
  { id: 'minor_injury_management', label: 'Minor injury management', category: 'Paramedic', roleTags: ['paramedic_uc'] },
  { id: 'triage_paramedic_minor_illness', label: 'Triage minor illness (paramedic scope)', category: 'Paramedic', roleTags: ['paramedic_uc'] },
  { id: 'escalation_to_gp_rules', label: 'Escalation rules to GP', category: 'Paramedic', roleTags: ['paramedic_uc'] },
  
  // Clinical Pharmacist
  { id: 'meds_review_smr', label: 'Structured medication review (SMR)', category: 'Clinical Pharmacist', roleTags: ['clinical_pharmacist', 'pharmacy_technician'] },
  { id: 'repeat_prescribing_protocols', label: 'Repeat prescribing protocols', category: 'Clinical Pharmacist', roleTags: ['clinical_pharmacist', 'pharmacy_technician'] },
  { id: 'antibiotic_stewardship', label: 'Antibiotic stewardship', category: 'Clinical Pharmacist', roleTags: ['clinical_pharmacist', 'pharmacy_technician'] },
  { id: 'results_meds_monitoring', label: 'Results & medicines monitoring (DOAC etc.)', category: 'Clinical Pharmacist', roleTags: ['clinical_pharmacist', 'pharmacy_technician'] },
  { id: 'meds_safety_dozing_switches', label: 'Medicine safety & formulary switches', category: 'Clinical Pharmacist', roleTags: ['clinical_pharmacist', 'pharmacy_technician'] },
  { id: 'prescribing_ip', label: 'Independent prescribing (authorised)', category: 'Clinical Pharmacist', roleTags: ['clinical_pharmacist', 'pharmacy_technician'] },
  { id: 'diabetes_titration_protocol', label: 'Diabetes titration (protocolised)', category: 'Clinical Pharmacist', roleTags: ['clinical_pharmacist', 'pharmacy_technician'] },
  { id: 'hypertension_titration_protocol', label: 'Hypertension titration (protocolised)', category: 'Clinical Pharmacist', roleTags: ['clinical_pharmacist', 'pharmacy_technician'] },
  { id: 'asthma_inhaler_review_switching', label: 'Asthma inhaler review/switching', category: 'Clinical Pharmacist', roleTags: ['clinical_pharmacist', 'pharmacy_technician'] },
  { id: 'copd_inhaler_review_switching', label: 'COPD inhaler review/switching', category: 'Clinical Pharmacist', roleTags: ['clinical_pharmacist', 'pharmacy_technician'] },
  { id: 'af_anticoagulation_protocol', label: 'AF anticoagulation protocol', category: 'Clinical Pharmacist', roleTags: ['clinical_pharmacist', 'pharmacy_technician'] },
  { id: 'lipids_optimisation_protocol', label: 'Lipids optimisation protocol', category: 'Clinical Pharmacist', roleTags: ['clinical_pharmacist', 'pharmacy_technician'] },
  { id: 'thyroid_monitoring_protocol', label: 'Thyroid monitoring protocol', category: 'Clinical Pharmacist', roleTags: ['clinical_pharmacist', 'pharmacy_technician'] },
  { id: 'ckd_meds_optimisation', label: 'CKD medicines optimisation', category: 'Clinical Pharmacist', roleTags: ['clinical_pharmacist', 'pharmacy_technician'] },
  { id: 'smr_clinic_run', label: 'Run SMR clinic', category: 'Clinical Pharmacist', roleTags: ['clinical_pharmacist', 'pharmacy_technician'] },
  { id: 'polypharmacy_case_finding', label: 'Polypharmacy case finding', category: 'Clinical Pharmacist', roleTags: ['clinical_pharmacist', 'pharmacy_technician'] },
  { id: 'care_home_meds_rounds', label: 'Care home medicines rounds', category: 'Clinical Pharmacist', roleTags: ['clinical_pharmacist', 'pharmacy_technician'] },
  
  // Practice Nurse
  { id: 'imms_child', label: 'Childhood immunisations', category: 'Practice Nurse', roleTags: ['practice_nurse', 'treatment_room_nurse', 'resp_nurse', 'ltc_nurse', 'sexual_health_nurse', 'vaccinator'] },
  { id: 'imms_adult', label: 'Adult immunisations', category: 'Practice Nurse', roleTags: ['practice_nurse', 'treatment_room_nurse', 'resp_nurse', 'ltc_nurse', 'sexual_health_nurse', 'vaccinator'] },
  { id: 'imms_travel_pgds', label: 'Travel immunisations (PGDs)', category: 'Practice Nurse', roleTags: ['practice_nurse', 'treatment_room_nurse', 'resp_nurse', 'ltc_nurse', 'sexual_health_nurse', 'vaccinator'] },
  { id: 'asthma_ltc_review', label: 'Asthma review', category: 'Practice Nurse', roleTags: ['practice_nurse', 'treatment_room_nurse', 'resp_nurse', 'ltc_nurse', 'sexual_health_nurse', 'vaccinator'] },
  { id: 'copd_ltc_review', label: 'COPD review', category: 'Practice Nurse', roleTags: ['practice_nurse', 'treatment_room_nurse', 'resp_nurse', 'ltc_nurse', 'sexual_health_nurse', 'vaccinator'] },
  { id: 'diabetes_review_nurse', label: 'Diabetes review (nurse)', category: 'Practice Nurse', roleTags: ['practice_nurse', 'treatment_room_nurse', 'resp_nurse', 'ltc_nurse', 'sexual_health_nurse', 'vaccinator'] },
  { id: 'wound_care_dressing', label: 'Wound care & dressings', category: 'Practice Nurse', roleTags: ['practice_nurse', 'treatment_room_nurse', 'resp_nurse', 'ltc_nurse', 'sexual_health_nurse', 'vaccinator'] },
  { id: 'smears_cervical', label: 'Cervical screening (smears)', category: 'Practice Nurse', roleTags: ['practice_nurse', 'treatment_room_nurse', 'resp_nurse', 'ltc_nurse', 'sexual_health_nurse', 'vaccinator'] },
  { id: 'ecg_performance', label: 'ECG performance', category: 'Practice Nurse', roleTags: ['practice_nurse', 'treatment_room_nurse', 'resp_nurse', 'ltc_nurse', 'sexual_health_nurse', 'vaccinator'] },
  { id: 'spirometry', label: 'Spirometry', category: 'Practice Nurse', roleTags: ['practice_nurse', 'treatment_room_nurse', 'resp_nurse', 'ltc_nurse', 'sexual_health_nurse', 'vaccinator'] },
  { id: 'ear_irrigation', label: 'Ear irrigation', category: 'Practice Nurse', roleTags: ['practice_nurse', 'treatment_room_nurse', 'resp_nurse', 'ltc_nurse', 'sexual_health_nurse', 'vaccinator'] },
  { id: 'b12_injection', label: 'Vitamin B12 injection', category: 'Practice Nurse', roleTags: ['practice_nurse', 'treatment_room_nurse', 'resp_nurse', 'ltc_nurse', 'sexual_health_nurse', 'vaccinator'] },
  { id: 'contraceptive_injection', label: 'Contraceptive injection (Depo)', category: 'Practice Nurse', roleTags: ['practice_nurse', 'treatment_room_nurse', 'resp_nurse', 'ltc_nurse', 'sexual_health_nurse', 'vaccinator'] },
  
  // HCA/Phlebotomist
  { id: 'venepuncture', label: 'Venepuncture', category: 'HCA/Phlebotomist', roleTags: ['hca', 'phlebotomist'] },
  { id: 'bp_check', label: 'Blood pressure check', category: 'HCA/Phlebotomist', roleTags: ['hca', 'phlebotomist'] },
  { id: 'ecg_measure', label: 'ECG measurement', category: 'HCA/Phlebotomist', roleTags: ['hca', 'phlebotomist'] },
  { id: 'urinalysis', label: 'Urinalysis', category: 'HCA/Phlebotomist', roleTags: ['hca', 'phlebotomist'] },
  { id: 'anthropometrics_bmi', label: 'Anthropometrics & BMI', category: 'HCA/Phlebotomist', roleTags: ['hca', 'phlebotomist'] },
  { id: 'nhs_health_check_support', label: 'NHS Health Check support', category: 'HCA/Phlebotomist', roleTags: ['hca', 'phlebotomist'] },
  { id: 'diabetes_foot_check', label: 'Diabetic foot check', category: 'HCA/Phlebotomist', roleTags: ['hca', 'phlebotomist'] },
  { id: 'flu_vacc_hca', label: 'Flu vaccination (HCA, local policy)', category: 'HCA/Phlebotomist', roleTags: ['hca', 'phlebotomist'] },
  
  // FCP (MSK)
  { id: 'msk_first_contact', label: 'MSK first contact assessment', category: 'FCP (MSK)', roleTags: ['fcp_physio'] },
  { id: 'msk_stratify_refer', label: 'Stratify & refer to MSK pathways', category: 'FCP (MSK)', roleTags: ['fcp_physio'] },
  
  // Community Roles
  { id: 'mh_assessment_brief', label: 'Brief MH assessment & signposting', category: 'Community Roles', roleTags: ['mh_practitioner', 'social_prescriber', 'care_coordinator', 'health_coach'] },
  { id: 'mh_crisis_escalation', label: 'MH crisis escalation & safety net', category: 'Community Roles', roleTags: ['mh_practitioner', 'social_prescriber', 'care_coordinator', 'health_coach'] },
  { id: 'sp_assessment_signpost', label: 'Social prescribing assessment & signpost', category: 'Community Roles', roleTags: ['mh_practitioner', 'social_prescriber', 'care_coordinator', 'health_coach'] },
  { id: 'sp_link_worker_networks', label: 'Link worker – community networks', category: 'Community Roles', roleTags: ['mh_practitioner', 'social_prescriber', 'care_coordinator', 'health_coach'] },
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

// Helper function to get recommended capabilities for a role
export function getRecommendedCapabilitiesForRole(roleId: string): typeof HATS[number][] {
  return HATS.filter(hat => (hat.roleTags as readonly string[]).includes(roleId));
}

// Helper to get capability categories
export function getCapabilityCategories(): string[] {
  const categories = new Set(HATS.map(h => h.category));
  return Array.from(categories);
}

// Type exports
export type RoleId = typeof ROLES[number]['id'];
export type HatId = typeof HATS[number]['id'];
export type LevelId = typeof LEVELS[number]['id'];
export type SpecialStatusId = typeof SPECIAL_STATUS[number]['id'];
