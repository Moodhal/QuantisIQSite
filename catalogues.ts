// catalogues.ts
export type CatalogueItem = {
  id: string;          // stable slug for code
  label: string;       // human-readable
  category?: string;   // Clinical | AHP | Admin | Leadership | Governance | System | Workflow | Clinical Function
  sort?: number;
  active?: boolean;
};

// ---------- ROLES (what someone IS) ----------
export const ROLES: CatalogueItem[] = [
  { id: "gp_partner", label: "Partner GP", category: "Clinical", sort: 11 },
  { id: "gp_salaried", label: "Salaried GP", category: "Clinical", sort: 12 },
  { id: "gp_locum", label: "Locum GP", category: "Clinical", sort: 13 },
  { id: "staff_grade_doctor", label: "Staff-Grade Doctor", category: "Clinical", sort: 14 },
  { id: "gp_registrar", label: "GP Registrar (ST1–3)", category: "Clinical", sort: 15 },
  { id: "fy2", label: "FY2", category: "Clinical", sort: 16 },

  { id: "anp", label: "ANP", category: "Clinical", sort: 20 },
  { id: "nurse_practitioner", label: "Nurse Practitioner", category: "Clinical", sort: 21 },
  { id: "practice_nurse", label: "Practice Nurse", category: "Clinical", sort: 22 },
  { id: "dsn", label: "Diabetes Specialist Nurse (DSN)", category: "Clinical", sort: 23 },
  { id: "resp_nurse", label: "Respiratory / Asthma / COPD Nurse", category: "Clinical", sort: 24 },
  { id: "ltc_nurse", label: "Long-Term Conditions (LTC) Nurse", category: "Clinical", sort: 25 },
  { id: "sexual_health_nurse", label: "Sexual Health Nurse", category: "Clinical", sort: 26 },
  { id: "treatment_room_nurse", label: "Treatment Room Nurse", category: "Clinical", sort: 27 },

  { id: "physician_associate", label: "Physician Associate", category: "Clinical", sort: 30 },
  { id: "clinical_pharmacist", label: "Clinical Pharmacist", category: "Clinical", sort: 31 },
  { id: "pharmacy_technician", label: "Pharmacy Technician", category: "Clinical", sort: 32 },

  { id: "paramedic_uc", label: "Paramedic (Urgent Care)", category: "AHP", sort: 40 },
  { id: "fcp_physio", label: "FCP / Physiotherapist", category: "AHP", sort: 41 },
  { id: "dietitian", label: "Dietitian", category: "AHP", sort: 42 },
  { id: "occupational_therapist", label: "Occupational Therapist", category: "AHP", sort: 43 },
  { id: "podiatrist", label: "Podiatrist", category: "AHP", sort: 44 },
  { id: "mh_practitioner", label: "Mental Health Practitioner", category: "AHP", sort: 45 },
  { id: "counsellor_cbt_iapt", label: "Counsellor / CBT / IAPT Clinician", category: "AHP", sort: 46 },

  { id: "social_prescriber", label: "Social Prescriber / Link Worker", category: "AHP", sort: 50 },
  { id: "care_coordinator", label: "Care Coordinator", category: "AHP", sort: 51 },
  { id: "health_coach", label: "Health Coach", category: "AHP", sort: 52 },

  { id: "hca", label: "Health Care Assistant (HCA)", category: "Clinical", sort: 60 },
  { id: "phlebotomist", label: "Phlebotomist", category: "Clinical", sort: 61 },
  { id: "vaccinator", label: "Vaccinator", category: "Clinical", sort: 62 },

  { id: "community_midwife", label: "Community Midwife (attached)", category: "Clinical", sort: 70 },
  { id: "health_visitor", label: "Health Visitor (attached)", category: "Clinical", sort: 71 },

  { id: "receptionist", label: "Receptionist", category: "Admin", sort: 100 },
  { id: "call_handler", label: "Call Handler", category: "Admin", sort: 101 },
  { id: "care_navigator", label: "Care Navigator", category: "Admin", sort: 102 },
  { id: "workflow_admin", label: "Workflow Admin (Documents)", category: "Admin", sort: 110 },
  { id: "results_admin", label: "Results Admin (Pathology)", category: "Admin", sort: 111 },
  { id: "referrals_coordinator", label: "Referrals Coordinator", category: "Admin", sort: 112 },
  { id: "recall_admin", label: "Recall Admin", category: "Admin", sort: 113 },
  { id: "registration_admin", label: "Registration Admin", category: "Admin", sort: 114 },
  { id: "summariser_coder", label: "Summariser / Coder", category: "Admin", sort: 115 },
  { id: "medical_pa", label: "Medical Secretary / PA", category: "Admin", sort: 116 },
  { id: "rota_coordinator", label: "Rota Coordinator", category: "Admin", sort: 117 },

  { id: "practice_manager", label: "Practice Manager", category: "Leadership", sort: 150 },
  { id: "asst_practice_manager", label: "Assistant Practice Manager", category: "Leadership", sort: 151 },
  { id: "operations_lead", label: "Operations Lead / Director", category: "Leadership", sort: 152 },
  { id: "business_manager", label: "Business / Finance Manager", category: "Leadership", sort: 153 },
  { id: "data_reporting_lead", label: "Data & Reporting Lead", category: "Leadership", sort: 154 },
  { id: "it_digital_lead", label: "IT / Digital Lead (Practice)", category: "Leadership", sort: 155 },
  { id: "pcn_manager", label: "PCN Manager / Programme Manager", category: "Leadership", sort: 156 }
];

// ---------- HATS (what someone DOES / LEADS) ----------
export const HATS: CatalogueItem[] = [
  // Access & triage
  { id: "triage_lead", label: "Triage Lead", category: "Clinical Function", sort: 10 },
  { id: "triage_clin", label: "Triage Clinician", category: "Clinical Function", sort: 11 },
  { id: "triage_admin", label: "Triage Admin", category: "Clinical Function", sort: 12 },
  { id: "remote_consults", label: "Remote Consults", category: "Clinical Function", sort: 20 },
  { id: "f2f_consults", label: "Face-to-Face Consults", category: "Clinical Function", sort: 21 },
  { id: "home_visits", label: "Home Visits", category: "Clinical Function", sort: 22 },

  // Clinical scopes
  { id: "scope_adult", label: "Adult General", category: "Clinical Function", sort: 30 },
  { id: "scope_paeds", label: "Paediatrics", category: "Clinical Function", sort: 31 },
  { id: "scope_womens", label: "Women’s Health", category: "Clinical Function", sort: 32 },
  { id: "scope_obs", label: "Obstetrics / Maternity", category: "Clinical Function", sort: 33 },
  { id: "scope_mens", label: "Men’s Health", category: "Clinical Function", sort: 34 },
  { id: "scope_msk", label: "MSK / FCP", category: "Clinical Function", sort: 35 },
  { id: "scope_mh", label: "Mental Health (primary-care)", category: "Clinical Function", sort: 36 },
  { id: "scope_derm", label: "Dermatology (primary-care)", category: "Clinical Function", sort: 37 },
  { id: "scope_minor_illness", label: "Minor Illness (complex)", category: "Clinical Function", sort: 38 },
  { id: "scope_minor_procs", label: "Minor Procedures", category: "Clinical Function", sort: 39 },
  { id: "joint_inj", label: "Joint Injections", category: "Clinical Function", sort: 40 },
  { id: "skin_surgery", label: "Skin Surgery / Excision", category: "Clinical Function", sort: 41 },
  { id: "dermatoscopy", label: "Dermatoscopy", category: "Clinical Function", sort: 42 },
  { id: "pocus", label: "POCUS / Ultrasound (community)", category: "Clinical Function", sort: 43 },
  { id: "scope_wound", label: "Wound Care / Dressings", category: "Clinical Function", sort: 44 },
  { id: "scope_contraception", label: "Contraception (general)", category: "Clinical Function", sort: 45 },
  { id: "scope_larc", label: "LARC (implant/IUS/IUD)", category: "Clinical Function", sort: 46 },
  { id: "scope_smears", label: "Cervical Smears", category: "Clinical Function", sort: 47 },
  { id: "scope_sexhealth", label: "Sexual Health (PGDs)", category: "Clinical Function", sort: 48 },
  { id: "scope_resp", label: "Respiratory (asthma/COPD)", category: "Clinical Function", sort: 50 },
  { id: "scope_diabetes", label: "Diabetes (LTC)", category: "Clinical Function", sort: 51 },
  { id: "scope_cvmet", label: "Cardio-metabolic (HTN/Lipids)", category: "Clinical Function", sort: 52 },
  { id: "scope_anticoag", label: "Anticoagulation", category: "Clinical Function", sort: 53 },
  { id: "scope_medrev", label: "Medication Reviews", category: "Clinical Function", sort: 54 },
  { id: "scope_polypharm", label: "Polypharmacy Reviews", category: "Clinical Function", sort: 55 },
  { id: "scope_ld", label: "Learning Disability Health Checks", category: "Clinical Function", sort: 56 },
  { id: "scope_frailty", label: "Frailty / Care Homes", category: "Clinical Function", sort: 57 },
  { id: "scope_palliative", label: "Palliative / End-of-Life", category: "Clinical Function", sort: 58 },
  { id: "scope_immunisations", label: "Immunisations (adult/child)", category: "Clinical Function", sort: 59 },
  { id: "scope_travel", label: "Travel Health", category: "Clinical Function", sort: 60 },
  { id: "scope_smoking", label: "Smoking Cessation", category: "Clinical Function", sort: 61 },
  { id: "scope_weight", label: "Weight Management / Dietetics", category: "Clinical Function", sort: 62 },
  { id: "scope_nhs_healthcheck", label: "NHS Health Checks", category: "Clinical Function", sort: 63 },

  // Workflow capabilities
  { id: "results_reviewer", label: "Results Reviewer (pathology)", category: "Workflow", sort: 200 },
  { id: "results_safetynet", label: "Results Safety-Net (abnormals)", category: "Workflow", sort: 201 },
  { id: "doc_signoff", label: "Document Sign-off", category: "Workflow", sort: 202 },
  { id: "meds_mgmt", label: "Medicines Management (formulary/queries)", category: "Workflow", sort: 203 },
  { id: "ref_auth", label: "Referrals Authoriser (2WW/IFR/e-RS)", category: "Workflow", sort: 204 },
  { id: "ref_admin", label: "Referrals Coordinator (admin)", category: "Workflow", sort: 205 },
  { id: "fit_notes", label: "Fit Notes (per local policy)", category: "Workflow", sort: 206 },
  { id: "ltc_recall_owner", label: "LTC Recall Protocol Owner", category: "Workflow", sort: 207 },
  { id: "coding_auth", label: "Clinical Coding Authority", category: "Workflow", sort: 208 },

  // Leadership/Governance/Systems
  { id: "lead_clinical", label: "Clinical Lead (Practice)", category: "Leadership", sort: 300 },
  { id: "lead_medical_dir", label: "Medical Director (Practice/PCN)", category: "Leadership", sort: 301 },
  { id: "lead_qof", label: "QOF Lead", category: "Leadership", sort: 302 },
  { id: "lead_cancer", label: "Cancer Lead / 2WW Lead", category: "Leadership", sort: 303 },
  { id: "lead_screen_cervical", label: "Screening Lead – Cervical", category: "Leadership", sort: 304 },
  { id: "lead_screen_bowel", label: "Screening Lead – Bowel", category: "Leadership", sort: 305 },
  { id: "lead_screen_breast", label: "Screening Lead – Breast", category: "Leadership", sort: 306 },
  { id: "lead_ltc_resp", label: "LTC Lead – Respiratory", category: "Leadership", sort: 310 },
  { id: "lead_ltc_diab", label: "LTC Lead – Diabetes", category: "Leadership", sort: 311 },
  { id: "lead_ltc_cvd", label: "LTC Lead – CVD", category: "Leadership", sort: 312 },
  { id: "lead_ltc_ckd", label: "LTC Lead – CKD", category: "Leadership", sort: 313 },
  { id: "lead_ltc_rheum", label: "LTC Lead – Rheumatology", category: "Leadership", sort: 314 },
  { id: "lead_palliative", label: "Palliative / EOL Lead", category: "Leadership", sort: 315 },

  { id: "lead_sg_adults", label: "Safeguarding Lead (Adults)", category: "Governance", sort: 400 },
  { id: "lead_sg_children", label: "Safeguarding Lead (Children)", category: "Governance", sort: 401 },
  { id: "lead_sea", label: "Significant Events / Incidents Lead", category: "Governance", sort: 402 },
  { id: "lead_ipc", label: "IPC Lead", category: "Governance", sort: 403 },
  { id: "lead_research", label: "Research Lead", category: "Governance", sort: 404 },
  { id: "lead_training", label: "Training & Supervision Lead", category: "Governance", sort: 405 },
  { id: "lead_digital_data", label: "Digital & Data Lead (Practice/PCN)", category: "Governance", sort: 406 },
  { id: "lead_website", label: "Website / Patient Comms Lead", category: "Governance", sort: 407 },
  { id: "lead_business_cont", label: "Business Continuity Lead", category: "Governance", sort: 408 },
  { id: "lead_complaints", label: "Complaints Lead", category: "Governance", sort: 409 },
  { id: "lead_edi", label: "Equality, Diversity & Inclusion (EDI) Lead", category: "Governance", sort: 410 },

  { id: "teamlead_reception", label: "Reception Team Lead", category: "Leadership", sort: 450 },
  { id: "teamlead_call", label: "Call-Centre Team Lead", category: "Leadership", sort: 451 },
  { id: "teamlead_workflow", label: "Workflow Team Lead", category: "Leadership", sort: 452 },
  { id: "teamlead_recall", label: "Recall Team Lead", category: "Leadership", sort: 453 },
  { id: "teamlead_referrals", label: "Referrals Team Lead", category: "Leadership", sort: 454 },
  { id: "teamlead_registration", label: "Registration Team Lead", category: "Leadership", sort: 455 },
  { id: "teamlead_rota", label: "Rota Lead", category: "Leadership", sort: 456 },

  { id: "sys_emis_admin", label: "EMIS/S1 Local Administrator", category: "System", sort: 500 },
  { id: "sys_ers_admin", label: "eRS Administrator", category: "System", sort: 501 },
  { id: "sys_anima_admin", label: "Anima Administrator (org settings)", category: "System", sort: 502 },
  { id: "sys_anima_superuser", label: "Anima Superuser (queues/assignment)", category: "System", sort: 503 },
  { id: "sys_telephony_admin", label: "Telephony Administrator", category: "System", sort: 504 },
  { id: "sys_nhsmail_owner", label: "NHSmail Shared Mailbox Owner", category: "System", sort: 505 },

  { id: "digital_champion", label: "Digital Champion", category: "Culture", sort: 550 },
  { id: "supervisor_clinical", label: "Clinical Supervisor", category: "Leadership", sort: 560 },
  { id: "supervisor_educational", label: "Educational Supervisor", category: "Leadership", sort: 561 }
];

export const LEVELS = ["L0","L1","L2"] as const;
export const SPECIAL_STATUS = [
  "None",
  "Special Interest (unaccredited)",
  "Accredited GPwER / ARRS-advanced role"
] as const;

// Small helpers
export const HAT_BY_ID = Object.fromEntries(HATS.map(h => [h.id, h]));
export const ROLE_BY_ID = Object.fromEntries(ROLES.map(r => [r.id, r]));
