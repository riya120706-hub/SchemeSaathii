import type {
  EligibilityConditionFinding,
  EligibilityEvaluationResult,
  EligibilityInput,
  EligibilityOutcome,
  JourneyChecklistTask,
  JourneyStage,
  LanguageCode,
  QuickCategory,
  SchemeRecord,
} from '../types/scheme';

export const QUICK_CATEGORIES: {
  id: QuickCategory;
  shortLabel: string;
  description: string;
}[] = [
  {
    id: 'Education',
    shortLabel: 'Education',
    description: 'Scholarships, tuition fee & maintenance support',
  },
  {
    id: 'Housing',
    shortLabel: 'Housing',
    description: 'Home construction & urban shelter support',
  },
  {
    id: 'Healthcare',
    shortLabel: 'Healthcare',
    description: 'Cashless hospital care & medical coverage',
  },
  {
    id: 'Agriculture',
    shortLabel: 'Agriculture',
    description: 'Crop investment & farmer income support',
  },
  {
    id: 'Employment',
    shortLabel: 'Employment',
    description: 'Self-employment units & skill training',
  },
  {
    id: 'Women and Child Welfare',
    shortLabel: 'Women & Child',
    description: 'Maternity, marriage & family welfare',
  },
  {
    id: 'Pension and Senior Citizens',
    shortLabel: 'Pension & Seniors',
    description: 'Monthly social security & elderly support',
  },
  {
    id: 'Disability Assistance',
    shortLabel: 'Disability Support',
    description: 'Disability pensions & assistive devices',
  },
  {
    id: 'Financial Assistance',
    shortLabel: 'Financial Assistance',
    description: 'Direct benefit transfers & micro-enterprise credit',
  },
];

export const JOURNEY_STAGES: JourneyStage[] = [
  'Exploring',
  'Checking Eligibility',
  'Collecting Documents',
  'Ready to Apply',
  'Application Submitted',
  'Completed',
];

export const INDIAN_STATES = [
  'Telangana',
  'Andhra Pradesh',
  'Karnataka',
  'Maharashtra',
  'Tamil Nadu',
  'Other Indian State / UT',
];

export const AGE_GROUPS = [
  'Under 18 years',
  '18–25 years (Youth / Student)',
  '26–45 years (Adult)',
  '46–59 years',
  '60 years or above (Senior Citizen)',
];

export const BENEFICIARY_GROUPS = [
  'SC',
  'ST',
  'BC',
  'EBC',
  'Minority',
  'Persons with Disabilities',
  'General / EWS',
  'Prefer not to say / Unsure',
];

export const OCCUPATIONS = [
  'Student',
  'Farmer / Cultivator',
  'Unemployed / Job Seeker',
  'Self-Employed / Small Business',
  'Daily Wage / Informal Worker',
  'Salaried / Other',
];

export const HOUSING_STATUS_OPTIONS = [
  'Houseless / Living in rented or temporary shelter',
  'Living in Kutcha / dilapidated house',
  'Own residential plot, need support to build a house',
  'Already own a Pucca house',
];

export const EDUCATION_LEVELS = [
  'Undergraduate (B.Tech / B.E. / Degree)',
  'Postgraduate / Professional Master’s',
  'Diploma / Polytechnic',
  'Intermediate (Class 11–12)',
  'Below Class 11 (School)',
  'Not currently enrolled',
];

export const INCOME_RANGES = [
  'Below ₹1,00,000',
  '₹1,00,000 – ₹2,00,000',
  '₹2,00,000 – ₹5,00,000',
  'Above ₹5,00,000',
  'Not sure / Need to verify',
];

export const ADMISSION_STATUS_OPTIONS = [
  'Admitted via Convenor / Merit Counseling',
  'Admitted via Management / Spot Quota',
  'Currently Enrolled / Renewal Student',
  'Waiting for Admission / Counseling',
  'Not enrolled in an institution',
];

export const DEFAULT_JOURNEY_TASKS: JourneyChecklistTask[] = [
  {
    id: 'read-guidelines',
    label: 'Read official eligibility guidelines.',
    helperText: 'Confirm current rules directly on the scheme portal.',
  },
  {
    id: 'confirm-course',
    label: 'Verify scheme-specific conditions.',
    helperText: 'Double-check unconfirmed ceilings, quotas, or local office rules.',
  },
  {
    id: 'prepare-documents',
    label: 'Collect required scheme documents.',
    helperText: 'Use the document checklist to track every required paper.',
  },
  {
    id: 'visit-portal',
    label: 'Visit the official government portal.',
    helperText: 'Verify the browser URL ends with an official government domain.',
  },
  {
    id: 'complete-application',
    label: 'Submit the application on the official portal.',
    helperText: 'SchemeSaathi never submits applications automatically.',
  },
  {
    id: 'keep-copy',
    label: 'Save your official acknowledgement copy.',
    helperText: 'Keep the application number and PDF receipt safe.',
  },
];

export const SCHEMES_DATABASE: SchemeRecord[] = [
  // 1. EDUCATION — Telangana
  {
    id: 'telangana-post-matric-scholarships',
    officialName: 'Telangana Post-Matric Scholarships',
    state: 'Telangana',
    governmentLevel: 'State Government',
    department: 'Telangana SC / ST / BC / EBC / Minority / Disabled Welfare Departments (via ePASS)',
    departmentConfirmed: true,
    category: 'Education',
    quickCategories: ['Education', 'Financial Assistance'],
    academicYear: '2026-27',
    shortDescription:
      'Tuition fee reimbursement and maintenance fee support for eligible students in Telangana pursuing post-secondary education.',
    description:
      'State scholarship programme administered through Telangana ePASS providing financial assistance for eligible students pursuing Intermediate, Diploma, Undergraduate (including B.Tech), and Postgraduate courses, subject to official eligibility and current Government Orders.',
    targetBeneficiaries: ['SC', 'ST', 'BC', 'EBC', 'Minority', 'Persons with Disabilities'],
    benefits: [
      {
        title: 'Tuition Fee Reimbursement (RTF)',
        detail: 'Reimbursement of eligible tuition fees paid to the institution, subject to eligibility.',
        confirmed: true,
      },
      {
        title: 'Maintenance Fee Support (MTF)',
        detail: 'Maintenance allowance support for eligible day scholars and hostellers.',
        confirmed: true,
      },
      {
        title: 'Exact Income Slabs & Fee Caps',
        detail: 'Not confirmed in this record — verify current 2026-27 caps on Telangana ePASS.',
        confirmed: false,
      },
    ],
    relevantQuestionFields: [
      'state',
      'beneficiaryGroup',
      'educationLevel',
      'course',
      'institutionType',
      'annualIncomeRange',
      'admissionStatus',
    ],
    eligibilityRules: [
      {
        id: 'ts-pms-state',
        label: 'State & Telangana Domicile Context',
        requirementText: 'Scheme applies to Telangana students; local/domicile status must match official guidelines.',
        status: 'verified_in_record',
        field: 'state',
        allowedValues: ['Telangana'],
        confirmationNote: 'Confirm exact local candidate / nativity rules on Telangana ePASS.',
      },
      {
        id: 'ts-pms-edu',
        label: 'Post-Secondary (Post-Matric) Education Level',
        requirementText: 'Must be pursuing Intermediate, Diploma, Degree/B.Tech, or Postgraduate education.',
        status: 'verified_in_record',
        field: 'educationLevel',
        allowedValues: [
          'Undergraduate (B.Tech / B.E. / Degree)',
          'Postgraduate / Professional Master’s',
          'Diploma / Polytechnic',
          'Intermediate (Class 11–12)',
        ],
        confirmationNote: 'Verify your specific college code and course on ePASS.',
      },
      {
        id: 'ts-pms-group',
        label: 'Beneficiary Group Listed',
        requirementText: 'Groups listed: SC, ST, BC, EBC, Minority, and Persons with Disabilities.',
        status: 'listed_in_record',
        field: 'beneficiaryGroup',
        allowedValues: ['SC', 'ST', 'BC', 'EBC', 'Minority', 'Persons with Disabilities'],
        confirmationNote: 'Group listing alone does not guarantee approval.',
      },
      {
        id: 'ts-pms-income',
        label: 'Annual Family Income Ceiling',
        requirementText: 'Exact 2026-27 income ceiling by category is Not confirmed in this record.',
        status: 'not_confirmed',
        field: 'annualIncomeRange',
        confirmationNote: 'Check category-specific income limits directly on telanganaepass.cgg.gov.in.',
      },
      {
        id: 'ts-pms-admission',
        label: 'Admission Quota & Attendance Rules',
        requirementText: 'Convenor quota vs. management quota and minimum attendance rules must be verified.',
        status: 'not_confirmed',
        field: 'admissionStatus',
        confirmationNote: 'Confirm admission mode eligibility with your college scholarship cell and ePASS.',
      },
    ],
    requiredDocuments: [
      {
        id: 'doc-pms-bonafide',
        label: 'College Bonafide / Study Certificate',
        whyRequired: 'Proves current enrollment in an eligible post-secondary course and institution.',
        status: 'Confirmed in Official Guidelines',
        note: 'Obtain from your college office for the 2026-27 academic year.',
      },
      {
        id: 'doc-pms-marksheet',
        label: 'Previous Qualifying Exam Memo / Marksheet',
        whyRequired: 'Verifies academic promotion from SSC / Intermediate / previous semester.',
        status: 'Confirmed in Official Guidelines',
        note: 'Keep SSC memo and latest qualifying exam results ready.',
      },
      {
        id: 'doc-pms-income',
        label: 'Valid Income Certificate',
        whyRequired: 'Used to verify family income against category thresholds.',
        status: 'Needs Confirmation on Portal',
        note: 'Confirm validity window and issuing authority norms on Telangana ePASS.',
      },
      {
        id: 'doc-pms-caste',
        label: 'Caste / Community / Minority / Disability Certificate',
        whyRequired: 'Routes your scholarship application to the applicable Telangana welfare department.',
        status: 'Confirmed in Official Guidelines',
        note: 'Required for SC/ST/BC/EBC/Minority/PwD applicants as applicable.',
      },
      {
        id: 'doc-pms-allotment',
        label: 'CET Admission Allotment Order',
        whyRequired: 'Confirms admission through recognised counseling (e.g., TG EAPCET/ECET).',
        status: 'Needs Confirmation on Portal',
        note: 'Confirm whether your admission quota requires a CET allotment order.',
      },
      {
        id: 'doc-pms-bank',
        label: 'Student Active Bank Account Passbook',
        whyRequired: 'Needed for direct transfer of eligible maintenance fee support.',
        status: 'Confirmed in Official Guidelines',
        note: 'Ensure the account is active and in the student’s name.',
      },
    ],
    applicationSteps: [
      'Review current 2026-27 guidelines and deadlines on the Telangana ePASS portal.',
      'Confirm with your college that your institution and course are registered on ePASS.',
      'Collect and verify all required certificates before starting the form.',
      'Submit your online application directly at https://telanganaepass.cgg.gov.in/.',
      'Print and keep your ePASS acknowledgement number for personal records.',
    ],
    officialApplicationUrl: 'https://telanganaepass.cgg.gov.in/',
    sourceUrl: 'https://telanganaepass.cgg.gov.in/',
    lastVerifiedDate: '2026-12-12',
    verificationStatus: 'Official portal verified; detailed 2026-27 rules need confirmation.',
    ruleConfidence: 'Needs Official Confirmation',
    keywords: [
      'b.tech', 'btech', 'engineering', 'student', 'college', 'tuition', 'fees', 'fee',
      'scholarship', 'post-matric', 'education', 'degree', 'diploma', 'intermediate',
      'hostel', 'epass', 'telangana', 'study', 'విద్యార్థి', 'ఫీజు', 'छात्र', 'फीस', 'छात्रवृत्ति',
    ],
  },

  // 2. HOUSING — Telangana
  {
    id: 'telangana-indiramma-indlu',
    officialName: 'Indiramma Indlu (Telangana Housing Scheme)',
    state: 'Telangana',
    governmentLevel: 'State Government',
    department: 'Telangana Housing Corporation Limited, Government of Telangana',
    departmentConfirmed: true,
    category: 'Housing',
    quickCategories: ['Housing', 'Financial Assistance'],
    shortDescription:
      'Telangana state housing assistance programme supporting houseless and economically weaker families to build a pucca house.',
    description:
      'State housing initiative in Telangana aimed at helping eligible houseless families or residents in kutcha houses construct a permanent pucca home, subject to phase-wise guidelines and local verification.',
    targetBeneficiaries: ['Houseless families', 'Economically weaker households in Telangana', 'SC / ST / BC / Minority / Women-headed households'],
    benefits: [
      {
        title: 'House Construction Financial Assistance',
        detail: 'Phased financial support for constructing a pucca house for selected beneficiaries.',
        confirmed: true,
      },
      {
        title: 'Exact Sanction Amount & Phase Criteria',
        detail: 'Not confirmed in this record — confirm latest phase norms on the official Indiramma Indlu portal.',
        confirmed: false,
      },
    ],
    relevantQuestionFields: ['state', 'ageGroup', 'housingStatus', 'annualIncomeRange', 'beneficiaryGroup'],
    eligibilityRules: [
      {
        id: 'ind-state',
        label: 'Telangana Residence',
        requirementText: 'Applicant household must reside in Telangana.',
        status: 'verified_in_record',
        field: 'state',
        allowedValues: ['Telangana'],
        confirmationNote: 'Confirm Gram Sabha / Municipal ward verification rules on the official portal.',
      },
      {
        id: 'ind-housing',
        label: 'Housing Need Status',
        requirementText: 'Intended for families without a pucca house (houseless, kutcha house, or owning only a house site).',
        status: 'verified_in_record',
        field: 'housingStatus',
        allowedValues: [
          'Houseless / Living in rented or temporary shelter',
          'Living in Kutcha / dilapidated house',
          'Own residential plot, need support to build a house',
        ],
        confirmationNote: 'Families already owning a pucca house are typically excluded; confirm exact criteria.',
      },
      {
        id: 'ind-income',
        label: 'Household Income & Priority Rules',
        requirementText: 'Exact income ceiling and Gram Sabha / Ward priority criteria are Not confirmed.',
        status: 'not_confirmed',
        field: 'annualIncomeRange',
        confirmationNote: 'Verify current phase rules on indirammaindlu.telangana.gov.in.',
      },
    ],
    requiredDocuments: [
      {
        id: 'doc-ind-ration',
        label: 'Telangana Food Security (Ration) Card / Household Proof',
        whyRequired: 'Establishes family unit and Telangana residence.',
        status: 'Needs Confirmation on Portal',
        note: 'Confirm acceptable household proofs on indirammaindlu.telangana.gov.in.',
      },
      {
        id: 'doc-ind-plot',
        label: 'Residential Plot / House Site Ownership Document (if applicable)',
        whyRequired: 'Confirms legal land possession when applying to construct on your own site.',
        status: 'Needs Confirmation on Portal',
        note: 'Required for own-site construction phases; confirm rules if houseless.',
      },
      {
        id: 'doc-ind-income',
        label: 'Income & Residence Proof',
        whyRequired: 'Demonstrates economically weaker household eligibility.',
        status: 'Needs Confirmation on Portal',
        note: 'Verify exact certificate requirements at your Mandal / Municipal office.',
      },
      {
        id: 'doc-ind-bank',
        label: 'Applicant Identity & Bank Account Details',
        whyRequired: 'Needed for beneficiary verification and stage-wise construction payments.',
        status: 'Confirmed in Official Guidelines',
        note: 'Applications typically prioritize the woman head of the household; confirm locally.',
      },
    ],
    applicationSteps: [
      'Check current phase announcements and eligibility guidelines on the official Indiramma Indlu portal.',
      'Verify whether applications are collected via Praja Palana / Gram Sabha / Municipal Ward or online.',
      'Prepare household, residence, and plot documents (if building on own site).',
      'Visit https://indirammaindlu.telangana.gov.in/ or your local Mandal/Municipal office for official submission.',
      'Save your application/acknowledgement ID for local verification follow-up.',
    ],
    officialApplicationUrl: 'https://indirammaindlu.telangana.gov.in/',
    sourceUrl: 'https://indirammaindlu.telangana.gov.in/',
    lastVerifiedDate: '2026-12-12',
    verificationStatus: 'Official portal verified; phase-specific thresholds need confirmation.',
    ruleConfidence: 'Needs Official Confirmation',
    keywords: [
      'house', 'home', 'housing', 'build', 'construction', 'indiramma', 'shelter', 'plot',
      'telangana', 'pucca', 'rent', 'ఇల్లు', 'గృహ', 'घर', 'मकान', 'आवास',
    ],
  },

  // 3. HOUSING — Central
  {
    id: 'central-pmay-urban',
    officialName: 'Pradhan Mantri Awas Yojana – Urban (PMAY-U)',
    state: 'All India (including Telangana)',
    governmentLevel: 'Central Government',
    department: 'Ministry of Housing and Urban Affairs (MoHUA), Government of India',
    departmentConfirmed: true,
    category: 'Housing',
    quickCategories: ['Housing', 'Financial Assistance'],
    shortDescription:
      'Central urban housing assistance for EWS, LIG, and MIG families without a pucca house to construct, purchase, or enhance a home.',
    description:
      'Central Government mission supporting eligible urban families who do not own a pucca house anywhere in India through beneficiary-led construction, affordable housing, or interest subsidy verticals, subject to current PMAY-U 2.0 guidelines.',
    targetBeneficiaries: ['Urban EWS / LIG / MIG families without a pucca house'],
    benefits: [
      {
        title: 'Central Assistance / Interest Subsidy',
        detail: 'Financial assistance or interest subsidy depending on the eligible PMAY-U vertical.',
        confirmed: true,
      },
      {
        title: 'Current 2.0 Income Caps & Subsidy Figures',
        detail: 'Confirm latest PMAY-U 2.0 income slabs and state norms on pmaymis.gov.in.',
        confirmed: false,
      },
    ],
    relevantQuestionFields: ['state', 'ageGroup', 'housingStatus', 'annualIncomeRange'],
    eligibilityRules: [
      {
        id: 'pmayu-housing',
        label: 'No Existing Pucca House',
        requirementText: 'Family must not own a pucca house anywhere in India.',
        status: 'verified_in_record',
        field: 'housingStatus',
        allowedValues: [
          'Houseless / Living in rented or temporary shelter',
          'Living in Kutcha / dilapidated house',
          'Own residential plot, need support to build a house',
        ],
        confirmationNote: 'Owning a pucca house disqualifies eligibility under PMAY-U.',
      },
      {
        id: 'pmayu-income',
        label: 'Urban Income Category (EWS / LIG / MIG)',
        requirementText: 'Exact household income slabs for PMAY-U 2.0 verticals must be confirmed on the portal.',
        status: 'not_confirmed',
        field: 'annualIncomeRange',
        confirmationNote: 'Verify current income slabs on pmaymis.gov.in.',
      },
    ],
    requiredDocuments: [
      {
        id: 'doc-pmayu-nopucca',
        label: 'Self-Declaration / Affidavit of No Pucca House',
        whyRequired: 'Confirms no family member owns a pucca house in India.',
        status: 'Confirmed in Official Guidelines',
        note: 'Confirm official format on PMAY-U portal or Urban Local Body.',
      },
      {
        id: 'doc-pmayu-income',
        label: 'Family Income Proof',
        whyRequired: 'Determines EWS, LIG, or MIG eligibility vertical.',
        status: 'Confirmed in Official Guidelines',
        note: 'Verify acceptable income proof documents for your city/ULB.',
      },
      {
        id: 'doc-pmayu-land',
        label: 'Land Ownership / Sale Agreement (for BLC or Purchase)',
        whyRequired: 'Proves legal title or purchase agreement for the housing unit.',
        status: 'Needs Confirmation on Portal',
        note: 'Required if applying for Beneficiary-Led Construction or Interest Subsidy.',
      },
      {
        id: 'doc-pmayu-bank',
        label: 'Bank Account & Urban Residence Details',
        whyRequired: 'Required for subsidy credit and municipal verification.',
        status: 'Confirmed in Official Guidelines',
        note: 'Ensure active bank account details match applicant ID.',
      },
    ],
    applicationSteps: [
      'Check PMAY-U 2.0 eligibility and urban local body (ULB) availability on pmaymis.gov.in.',
      'Confirm your income category and vertical (BLC, AHP, or ISS).',
      'Gather land/income/self-declaration documents.',
      'Apply online at https://pmaymis.gov.in/ or through your Municipal Corporation / ULB.',
      'Save your assessment ID for tracking on the official portal.',
    ],
    officialApplicationUrl: 'https://pmaymis.gov.in/',
    sourceUrl: 'https://pmaymis.gov.in/',
    lastVerifiedDate: '2026-12-12',
    verificationStatus: 'Official MoHUA portal verified; current PMAY-U 2.0 slabs need confirmation.',
    ruleConfidence: 'Needs Official Confirmation',
    keywords: ['house', 'home', 'housing', 'urban', 'pmay', 'build', 'loan', 'subsidy', 'ghar', 'makan'],
  },

  // 4. HEALTHCARE — Telangana
  {
    id: 'telangana-rajiv-aarogyasri',
    officialName: 'Rajiv Aarogyasri Health Insurance Scheme',
    state: 'Telangana',
    governmentLevel: 'State Government',
    department: 'Aarogyasri Health Care Trust, Government of Telangana',
    departmentConfirmed: true,
    category: 'Healthcare',
    quickCategories: ['Healthcare', 'Financial Assistance'],
    shortDescription:
      'Cashless hospitalisation coverage for secondary and tertiary medical treatments at empanelled hospitals in Telangana.',
    description:
      'Flagship Telangana health protection scheme managed by Aarogyasri Health Care Trust, providing cashless inpatient medical and surgical care for eligible families at empanelled network hospitals.',
    targetBeneficiaries: ['Eligible Telangana families with Food Security / White Ration Card'],
    benefits: [
      {
        title: 'Cashless Empanelled Hospital Treatment',
        detail: 'Covers listed secondary and tertiary inpatient procedures without upfront payment at network hospitals.',
        confirmed: true,
      },
      {
        title: 'Coverage Limit & Covered Procedures',
        detail: 'Confirm current family coverage cap and exact procedure packages on aarogyasri.telangana.gov.in.',
        confirmed: false,
      },
    ],
    relevantQuestionFields: ['state', 'annualIncomeRange', 'beneficiaryGroup'],
    eligibilityRules: [
      {
        id: 'aas-state',
        label: 'Telangana Resident Family',
        requirementText: 'Scheme is for eligible families residing in Telangana.',
        status: 'verified_in_record',
        field: 'state',
        allowedValues: ['Telangana'],
        confirmationNote: 'Confirm ration card / family eligibility lookup on Aarogyasri portal.',
      },
      {
        id: 'aas-card',
        label: 'Food Security / Income Eligibility',
        requirementText: 'Typically linked to Telangana Food Security (White Ration) Card; confirm exact income/card rules.',
        status: 'not_confirmed',
        field: 'annualIncomeRange',
        confirmationNote: 'Verify card eligibility and procedure coverage on aarogyasri.telangana.gov.in.',
      },
    ],
    requiredDocuments: [
      {
        id: 'doc-aas-card',
        label: 'Telangana Food Security (White Ration) / Aarogyasri Card',
        whyRequired: 'Primary family eligibility credential checked at the empanelled hospital.',
        status: 'Confirmed in Official Guidelines',
        note: 'Confirm your card status on the Aarogyasri portal or with the hospital Aarogyasri Mitra.',
      },
      {
        id: 'doc-aas-diagnosis',
        label: 'Doctor Consultation & Clinical Diagnosis Summary',
        whyRequired: 'Establishes the medical condition and whether the treatment falls under covered packages.',
        status: 'Confirmed in Official Guidelines',
        note: 'Issued by the treating doctor or primary referral hospital.',
      },
      {
        id: 'doc-aas-reports',
        label: 'Diagnostic & Lab Investigation Reports',
        whyRequired: 'Required for online pre-authorization approval by the Aarogyasri Trust.',
        status: 'Confirmed in Official Guidelines',
        note: 'Keep blood tests, X-ray, MRI/CT, or biopsy reports ready.',
      },
      {
        id: 'doc-aas-id',
        label: 'Patient Photo Identity Proof',
        whyRequired: 'Verifies the patient matches the family member listed on the card.',
        status: 'Confirmed in Official Guidelines',
        note: 'Present at the hospital Aarogyasri helpdesk.',
      },
    ],
    applicationSteps: [
      'Check empanelled network hospitals and covered treatments on aarogyasri.telangana.gov.in.',
      'Visit an empanelled hospital and meet the on-site Aarogyasri Mitra helpdesk.',
      'Submit clinical reports and family Food Security/Aarogyasri card for pre-authorization.',
      'Receive cashless treatment once pre-authorization is approved by the Trust.',
    ],
    officialApplicationUrl: 'https://aarogyasri.telangana.gov.in/',
    sourceUrl: 'https://aarogyasri.telangana.gov.in/',
    lastVerifiedDate: '2026-12-12',
    verificationStatus: 'Official Trust portal verified; annual cap and latest package list need confirmation.',
    ruleConfidence: 'Needs Official Confirmation',
    keywords: [
      'health', 'medical', 'hospital', 'treatment', 'surgery', 'doctor', 'illness',
      'aarogyasri', 'insurance', 'medicine', 'వైద్యం', 'ఆరోగ్య', 'ఆసుపత్రి', 'इलाज', 'अस्पताल', 'चिकित्सा',
    ],
  },

  // 5. HEALTHCARE — Central
  {
    id: 'central-ab-pmjay',
    officialName: 'Ayushman Bharat – Pradhan Mantri Jan Arogya Yojana (AB-PMJAY)',
    state: 'All India (including Telangana)',
    governmentLevel: 'Central Government',
    department: 'National Health Authority (NHA), Ministry of Health & Family Welfare',
    departmentConfirmed: true,
    category: 'Healthcare',
    quickCategories: ['Healthcare'],
    shortDescription:
      'National public health assurance scheme providing hospitalisation cover for eligible vulnerable households and senior citizens (70+).',
    description:
      'Central health assurance scheme operated by the National Health Authority offering cashless secondary and tertiary hospitalisation cover at empanelled public and private hospitals across India, subject to official beneficiary eligibility.',
    targetBeneficiaries: ['Eligible SECC / State-converged families', 'Senior citizens aged 70+ (under Vaya Vandana norms)'],
    benefits: [
      {
        title: 'Cashless Hospitalisation Cover',
        detail: 'Covers eligible inpatient procedures, diagnostics, and follow-up at empanelled hospitals.',
        confirmed: true,
      },
      {
        title: 'Household Inclusion Check',
        detail: 'Exact family inclusion in NHA database must be verified on beneficiary.nha.gov.in.',
        confirmed: false,
      },
    ],
    relevantQuestionFields: ['state', 'ageGroup', 'annualIncomeRange'],
    eligibilityRules: [
      {
        id: 'pmjay-age',
        label: 'Age / Senior Citizen (70+) or Household Inclusion',
        requirementText: 'Either listed in eligible SECC/converged family database or aged 70+ under Vaya Vandana norms.',
        status: 'listed_in_record',
        field: 'ageGroup',
        allowedValues: ['60 years or above (Senior Citizen)'],
        confirmationNote: 'Check exact eligibility status on beneficiary.nha.gov.in using mobile/ration details.',
      },
      {
        id: 'pmjay-income',
        label: 'Database Inclusion & State Convergence',
        requirementText: 'Household database inclusion must be verified directly on the official NHA portal.',
        status: 'not_confirmed',
        field: 'annualIncomeRange',
        confirmationNote: 'Verify your family record at https://beneficiary.nha.gov.in/.',
      },
    ],
    requiredDocuments: [
      {
        id: 'doc-pmjay-id',
        label: 'Government Photo ID / Ayushman Card',
        whyRequired: 'Verifies beneficiary identity during e-KYC and hospital admission.',
        status: 'Confirmed in Official Guidelines',
        note: 'Generate or download your card via beneficiary.nha.gov.in if eligible.',
      },
      {
        id: 'doc-pmjay-family',
        label: 'Ration Card / Family Identification Record',
        whyRequired: 'Helps look up household inclusion in the NHA beneficiary registry.',
        status: 'Needs Confirmation on Portal',
        note: 'Confirm exact accepted family documents for your state on NHA portal.',
      },
      {
        id: 'doc-pmjay-med',
        label: 'Doctor Referral & Diagnostic Reports',
        whyRequired: 'Needed by the hospital Ayushman Mitra for cashless treatment authorization.',
        status: 'Confirmed in Official Guidelines',
        note: 'Provided after clinical examination at an empanelled hospital.',
      },
    ],
    applicationSteps: [
      'Visit https://beneficiary.nha.gov.in/ and check if your household or senior citizen profile is eligible.',
      'Complete e-KYC on the official portal or at a nearby CSC / empanelled hospital.',
      'Download your Ayushman Card and present it at any PMJAY empanelled hospital.',
    ],
    officialApplicationUrl: 'https://beneficiary.nha.gov.in/',
    sourceUrl: 'https://beneficiary.nha.gov.in/',
    lastVerifiedDate: '2026-12-12',
    verificationStatus: 'Official NHA portal verified; household inclusion requires live portal lookup.',
    ruleConfidence: 'Needs Official Confirmation',
    keywords: ['ayushman', 'pmjay', 'health', 'medical', 'treatment', 'hospital', 'senior', '70+'],
  },

  // 6. AGRICULTURE — Telangana
  {
    id: 'telangana-rythu-bharosa',
    officialName: 'Rythu Bharosa (Telangana Farmer Investment Support)',
    state: 'Telangana',
    governmentLevel: 'State Government',
    department: 'Department of Agriculture, Government of Telangana',
    departmentConfirmed: true,
    category: 'Agriculture',
    quickCategories: ['Agriculture', 'Financial Assistance'],
    shortDescription:
      'Seasonal agricultural investment support for eligible landholding farmers in Telangana to assist with crop input expenses.',
    description:
      'Telangana State Government agricultural support programme providing seasonal financial investment assistance per acre of cultivable agricultural land to eligible farmers, subject to official land record verification and current state guidelines.',
    targetBeneficiaries: ['Eligible landholding / cultivating farmers in Telangana'],
    benefits: [
      {
        title: 'Seasonal Crop Input Investment Support',
        detail: 'Direct bank transfer assistance per eligible acre during agricultural seasons.',
        confirmed: true,
      },
      {
        title: 'Current Per-Acre Rate & Exclusions',
        detail: 'Exact seasonal amount, land ceiling, and cultivability checks must be confirmed on official Telangana portals.',
        confirmed: false,
      },
    ],
    relevantQuestionFields: ['state', 'occupation', 'annualIncomeRange'],
    eligibilityRules: [
      {
        id: 'rb-state',
        label: 'Telangana Agricultural Land Location',
        requirementText: 'Applies to eligible cultivable agricultural land in Telangana.',
        status: 'verified_in_record',
        field: 'state',
        allowedValues: ['Telangana'],
        confirmationNote: 'Land record must be updated in Telangana official land records.',
      },
      {
        id: 'rb-occ',
        label: 'Farmer / Cultivator Status',
        requirementText: 'Applicant must be an eligible farmer / pattadar landholder.',
        status: 'verified_in_record',
        field: 'occupation',
        allowedValues: ['Farmer / Cultivator'],
        confirmationNote: 'Confirm tenant farmer / non-cultivable land exclusions on the official portal.',
      },
      {
        id: 'rb-land',
        label: 'Land Extent & Exclusion Norms',
        requirementText: 'Specific acre ceilings, non-agricultural land exclusions, and seasonal cut-offs are Not confirmed.',
        status: 'not_confirmed',
        field: 'annualIncomeRange',
        confirmationNote: 'Verify current guidelines with your local Agriculture Extension Officer (AEO) or official portal.',
      },
    ],
    requiredDocuments: [
      {
        id: 'doc-rb-pattadar',
        label: 'Pattadar Passbook / Updated Telangana Land Record',
        whyRequired: 'Verifies agricultural land ownership and eligible cultivable acreage.',
        status: 'Confirmed in Official Guidelines',
        note: 'Confirm your survey numbers are correctly reflected in official Telangana land records.',
      },
      {
        id: 'doc-rb-bank',
        label: 'Active Bank Account Passbook (DBT-enabled)',
        whyRequired: 'Seasonal investment assistance is transferred directly to the farmer’s bank account.',
        status: 'Confirmed in Official Guidelines',
        note: 'Ensure bank account is active and free of DBT linkage issues.',
      },
      {
        id: 'doc-rb-id',
        label: 'Farmer Identity Proof',
        whyRequired: 'Confirms applicant identity matching the Pattadar passbook.',
        status: 'Confirmed in Official Guidelines',
        note: 'Verify during registration or update with your local AEO.',
      },
      {
        id: 'doc-rb-crop',
        label: 'Seasonal Cultivation / AEO Verification (if applicable)',
        whyRequired: 'Confirms land is under active cultivation as per current state rules.',
        status: 'Needs Confirmation on Portal',
        note: 'Check with your Mandal Agriculture Officer if seasonal field verification is required.',
      },
    ],
    applicationSteps: [
      'Ensure your agricultural land record and Pattadar passbook details are up to date.',
      'Check current seasonal Rythu Bharosa notifications on https://rythubharosa.telangana.gov.in/.',
      'Contact your local Agriculture Extension Officer (AEO) if new passbook enrollment or bank correction is needed.',
      'Verify direct bank credit notifications once disbursed by the department.',
    ],
    officialApplicationUrl: 'https://rythubharosa.telangana.gov.in/',
    sourceUrl: 'https://rythubharosa.telangana.gov.in/',
    lastVerifiedDate: '2026-12-12',
    verificationStatus: 'Official Telangana portal verified; seasonal rates and exclusion rules need confirmation.',
    ruleConfidence: 'Needs Official Confirmation',
    keywords: [
      'farmer', 'agriculture', 'crop', 'land', 'rythu', 'bharosa', 'seeds', 'farming',
      'రైతు', 'వ్యవసాయం', 'పంట', 'किसान', 'खेती', 'कृषि',
    ],
  },

  // 7. AGRICULTURE — Central
  {
    id: 'central-pm-kisan',
    officialName: 'Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)',
    state: 'All India (including Telangana)',
    governmentLevel: 'Central Government',
    department: 'Ministry of Agriculture and Farmers Welfare, Government of India',
    departmentConfirmed: true,
    category: 'Agriculture',
    quickCategories: ['Agriculture', 'Financial Assistance'],
    shortDescription:
      'Central income-support scheme providing direct financial transfers in annual instalments to eligible landholding farmer families.',
    description:
      'Central Sector scheme offering income support to eligible landholding farmer families across India, subject to land ownership records, e-KYC completion, and official exclusion criteria.',
    targetBeneficiaries: ['Eligible landholding farmer families'],
    benefits: [
      {
        title: 'Direct Income Support Instalments',
        detail: 'Annual financial assistance transferred directly to eligible farmers’ bank accounts in instalments.',
        confirmed: true,
      },
      {
        title: 'Exclusion & e-KYC Rules',
        detail: 'Institutional landholders, income tax payers, and specified higher-income categories are excluded; confirm full list on pmkisan.gov.in.',
        confirmed: false,
      },
    ],
    relevantQuestionFields: ['state', 'occupation', 'annualIncomeRange'],
    eligibilityRules: [
      {
        id: 'pmk-occ',
        label: 'Landholding Farmer Family',
        requirementText: 'Applicant family must hold cultivable agricultural land as per state land records.',
        status: 'verified_in_record',
        field: 'occupation',
        allowedValues: ['Farmer / Cultivator'],
        confirmationNote: 'Land ownership and non-exclusion status must be confirmed on pmkisan.gov.in.',
      },
      {
        id: 'pmk-excl',
        label: 'Official Exclusion Criteria & e-KYC',
        requirementText: 'Tax-payer and institutional exclusions must be verified on the PM-KISAN portal.',
        status: 'not_confirmed',
        field: 'annualIncomeRange',
        confirmationNote: 'Check complete exclusion list and e-KYC status at https://pmkisan.gov.in/.',
      },
    ],
    requiredDocuments: [
      {
        id: 'doc-pmk-land',
        label: 'Cultivable Land Ownership Record (RoR / Pattadar Passbook)',
        whyRequired: 'Establishes agricultural landholding status of the farmer family.',
        status: 'Confirmed in Official Guidelines',
        note: 'Must match state revenue records.',
      },
      {
        id: 'doc-pmk-bank',
        label: 'DBT-Enabled Bank Account Passbook',
        whyRequired: 'All PM-KISAN instalments are credited via Direct Benefit Transfer.',
        status: 'Confirmed in Official Guidelines',
        note: 'Confirm NPCI/DBT seeding with your bank.',
      },
      {
        id: 'doc-pmk-ekyc',
        label: 'Official PM-KISAN e-KYC Completion',
        whyRequired: 'Mandatory on the PM-KISAN portal before instalments are released.',
        status: 'Confirmed in Official Guidelines',
        note: 'Complete e-KYC directly on pmkisan.gov.in or at a CSC.',
      },
    ],
    applicationSteps: [
      'Visit https://pmkisan.gov.in/ and check existing beneficiary status or New Farmer Registration.',
      'Ensure your land records are seeded and verified by the state nodal office.',
      'Complete e-KYC directly on the official PM-KISAN portal.',
      'Track instalment status directly through the official Beneficiary Status tab.',
    ],
    officialApplicationUrl: 'https://pmkisan.gov.in/',
    sourceUrl: 'https://pmkisan.gov.in/',
    lastVerifiedDate: '2026-12-12',
    verificationStatus: 'Official PM-KISAN portal verified; exclusion checks need confirmation.',
    ruleConfidence: 'Needs Official Confirmation',
    keywords: ['pm-kisan', 'pm kisan', 'farmer', 'agriculture', 'kisan', 'crop', 'farming'],
  },

  // 8. EMPLOYMENT — Telangana
  {
    id: 'telangana-rajiv-yuva-vikasam',
    officialName: 'Rajiv Yuva Vikasam (Telangana Youth Self-Employment Support)',
    state: 'Telangana',
    governmentLevel: 'State Government',
    department: 'Telangana Welfare Corporations (SC / ST / BC / Minority / EBC), Govt. of Telangana',
    departmentConfirmed: true,
    category: 'Employment',
    quickCategories: ['Employment', 'Financial Assistance'],
    shortDescription:
      'Self-employment subsidy and livelihood support scheme for unemployed youth in Telangana to establish small enterprises or trades.',
    description:
      'Telangana State self-employment financial assistance initiative implemented through OBMMS welfare corporations to help eligible unemployed youth start micro-businesses, service units, or livelihood activities.',
    targetBeneficiaries: ['Unemployed youth in Telangana (SC, ST, BC, EBC, Minority, as per round guidelines)'],
    benefits: [
      {
        title: 'Self-Employment Unit Subsidy Support',
        detail: 'Subsidy assistance linked to approved micro-enterprise or livelihood unit costs.',
        confirmed: true,
      },
      {
        title: 'Unit Cost Slabs, Age Limits & Round Dates',
        detail: 'Exact subsidy percentages, unit caps, and active application windows must be confirmed on tgobmms.cgg.gov.in.',
        confirmed: false,
      },
    ],
    relevantQuestionFields: ['state', 'ageGroup', 'occupation', 'beneficiaryGroup', 'annualIncomeRange'],
    eligibilityRules: [
      {
        id: 'ryv-state',
        label: 'Telangana Resident',
        requirementText: 'Applicant must be a resident of Telangana.',
        status: 'verified_in_record',
        field: 'state',
        allowedValues: ['Telangana'],
        confirmationNote: 'Verify Telangana domicile norms on OBMMS.',
      },
      {
        id: 'ryv-occ',
        label: 'Unemployed / Self-Employment Seeker',
        requirementText: 'Designed for unemployed youth or livelihood seekers setting up a self-employment unit.',
        status: 'verified_in_record',
        field: 'occupation',
        allowedValues: ['Unemployed / Job Seeker', 'Self-Employed / Small Business', 'Daily Wage / Informal Worker'],
        confirmationNote: 'Salaried government/regular employees are generally ineligible; confirm exact rules.',
      },
      {
        id: 'ryv-age-income',
        label: 'Age Bracket & Family Income Limits',
        requirementText: 'Specific age limits and annual family income ceilings vary by corporation and must be confirmed.',
        status: 'not_confirmed',
        field: 'annualIncomeRange',
        confirmationNote: 'Check current notification on https://tgobmms.cgg.gov.in/.',
      },
    ],
    requiredDocuments: [
      {
        id: 'doc-ryv-proposal',
        label: 'Self-Employment Unit / Trade Proposal',
        whyRequired: 'Specifies the business activity, equipment/setup requirement, and unit category.',
        status: 'Needs Confirmation on Portal',
        note: 'Confirm eligible trades and unit cost slabs on tgobmms.cgg.gov.in.',
      },
      {
        id: 'doc-ryv-income',
        label: 'Telangana Residence & Income Certificate',
        whyRequired: 'Confirms Telangana residence and family income eligibility.',
        status: 'Confirmed in Official Guidelines',
        note: 'Ensure certificate validity matches current round rules.',
      },
      {
        id: 'doc-ryv-caste',
        label: 'Caste / Community Certificate (if applying under SC/ST/BC/Minority)',
        whyRequired: 'Routes your application to the corresponding Telangana Welfare Corporation.',
        status: 'Confirmed in Official Guidelines',
        note: 'Required for community-corporation verticals.',
      },
      {
        id: 'doc-ryv-age',
        label: 'Age & Educational Qualification Proof',
        whyRequired: 'Verifies applicant age eligibility and trade readiness.',
        status: 'Confirmed in Official Guidelines',
        note: 'SSC memo, birth certificate, or trade skill certificate where applicable.',
      },
      {
        id: 'doc-ryv-bank',
        label: 'Bank Account & Ration Card Details',
        whyRequired: 'Used for bank-linked unit processing and household verification.',
        status: 'Needs Confirmation on Portal',
        note: 'Confirm whether bank consent or non-bank-linked options apply.',
      },
    ],
    applicationSteps: [
      'Check active notification windows and corporation guidelines on https://tgobmms.cgg.gov.in/.',
      'Select an eligible self-employment trade/unit category within the notified slab.',
      'Prepare residence, income, caste/community, and age documents.',
      'Submit your application online on OBMMS and attend Mandal/Municipal screening if scheduled.',
    ],
    officialApplicationUrl: 'https://tgobmms.cgg.gov.in/',
    sourceUrl: 'https://tgobmms.cgg.gov.in/',
    lastVerifiedDate: '2026-12-12',
    verificationStatus: 'Official OBMMS portal verified; round-specific slabs and dates need confirmation.',
    ruleConfidence: 'Needs Official Confirmation',
    keywords: [
      'unemployed', 'employment', 'job', 'self-employment', 'business', 'youth', 'startup',
      'livelihood', 'rajiv yuva vikasam', 'obmms', 'skill', 'ఉద్యోగం', 'నిరుద్యోగ', 'बेरोजगार', 'रोजगार',
    ],
  },

  // 9. EMPLOYMENT — Central
  {
    id: 'central-pmkvy-skill-india',
    officialName: 'Pradhan Mantri Kaushal Vikas Yojana (PMKVY / Skill India Digital)',
    state: 'All India (including Telangana)',
    governmentLevel: 'Central Government',
    department: 'Ministry of Skill Development and Entrepreneurship (MSDE)',
    departmentConfirmed: true,
    category: 'Employment',
    quickCategories: ['Employment', 'Education'],
    shortDescription:
      'Central skill development programme offering free short-term industry training, certification, and placement assistance.',
    description:
      'Flagship skill development initiative accessed via Skill India Digital Hub, enabling youth and unemployed job seekers to enrol in accredited vocational courses and obtain recognized skill certification.',
    targetBeneficiaries: ['Unemployed youth, school/college dropouts, and job seekers'],
    benefits: [
      {
        title: 'Industry-Aligned Skill Training & Certification',
        detail: 'Access to recognized vocational training batches and assessment certificates.',
        confirmed: true,
      },
      {
        title: 'Batch Availability & Stipend Norms',
        detail: 'Course-specific stipends or travel support depend on the selected batch; confirm on Skill India Digital.',
        confirmed: false,
      },
    ],
    relevantQuestionFields: ['state', 'ageGroup', 'occupation', 'educationLevel'],
    eligibilityRules: [
      {
        id: 'pmkvy-occ',
        label: 'Employment & Training Readiness',
        requirementText: 'Open to unemployed youth, job seekers, and workers seeking recognized skill certification.',
        status: 'verified_in_record',
        field: 'occupation',
        allowedValues: ['Unemployed / Job Seeker', 'Student', 'Daily Wage / Informal Worker', 'Self-Employed / Small Business'],
        confirmationNote: 'Individual course prerequisites vary by job role.',
      },
      {
        id: 'pmkvy-course',
        label: 'Course-Specific Prerequisites',
        requirementText: 'Minimum education or age prerequisites vary by training sector and must be confirmed per course.',
        status: 'not_confirmed',
        field: 'educationLevel',
        confirmationNote: 'Check course details on https://www.skillindiadigital.gov.in/.',
      },
    ],
    requiredDocuments: [
      {
        id: 'doc-pmkvy-id',
        label: 'Government Photo ID for Skill India Registration',
        whyRequired: 'Creates your verified Skill India Digital candidate profile and certificate record.',
        status: 'Confirmed in Official Guidelines',
        note: 'Used during training center enrollment.',
      },
      {
        id: 'doc-pmkvy-edu',
        label: 'Educational Qualification Certificate (if required by course)',
        whyRequired: 'Some technical job roles require Class 10, Class 12, or ITI/Diploma completion.',
        status: 'Needs Confirmation on Portal',
        note: 'Check the specific course prerequisites on Skill India Digital.',
      },
      {
        id: 'doc-pmkvy-bank',
        label: 'Bank Account Details',
        whyRequired: 'Required if the selected scheme component includes assessment fee or travel reimbursement.',
        status: 'Needs Confirmation on Portal',
        note: 'Verify with the accredited training centre.',
      },
    ],
    applicationSteps: [
      'Visit https://www.skillindiadigital.gov.in/ and browse available PMKVY courses near your district in Telangana.',
      'Check prerequisites and training centre schedule for your chosen job role.',
      'Register and enrol directly via Skill India Digital.',
    ],
    officialApplicationUrl: 'https://www.skillindiadigital.gov.in/',
    sourceUrl: 'https://www.skillindiadigital.gov.in/',
    lastVerifiedDate: '2026-12-12',
    verificationStatus: 'Official MSDE portal verified; local batch availability changes continuously.',
    ruleConfidence: 'Needs Official Confirmation',
    keywords: ['skill', 'training', 'job', 'employment', 'unemployed', 'pmkvy', 'course', 'placement'],
  },

  // 10. WOMEN AND CHILD WELFARE — Telangana
  {
    id: 'telangana-kalyana-lakshmi',
    officialName: 'Kalyana Lakshmi / Shaadi Mubarak (Telangana)',
    state: 'Telangana',
    governmentLevel: 'State Government',
    department: 'Telangana SC / ST / BC / EBC / Minority Welfare Departments (via ePASS)',
    departmentConfirmed: true,
    category: 'Women and Child Welfare',
    quickCategories: ['Women and Child Welfare', 'Financial Assistance'],
    shortDescription:
      'One-time financial assistance for marriage expenses for eligible brides from economically weaker families in Telangana.',
    description:
      'Telangana welfare assistance scheme administered via Telangana ePASS providing one-time financial support to eligible brides aged 18 or above from SC, ST, BC, EBC, and Minority families in Telangana.',
    targetBeneficiaries: ['Unmarried/newlywed eligible brides (18+) from Telangana SC, ST, BC, EBC, Minority families'],
    benefits: [
      {
        title: 'One-Time Marriage Financial Assistance',
        detail: 'Direct financial support transferred to support household marriage expenses.',
        confirmed: true,
      },
      {
        title: 'Current Grant Amount & Income Ceiling',
        detail: 'Confirm current official grant amount and parental income limit on Telangana ePASS.',
        confirmed: false,
      },
    ],
    relevantQuestionFields: ['state', 'ageGroup', 'beneficiaryGroup', 'annualIncomeRange'],
    eligibilityRules: [
      {
        id: 'kl-state',
        label: 'Telangana Residence',
        requirementText: 'Bride must be a resident of Telangana.',
        status: 'verified_in_record',
        field: 'state',
        allowedValues: ['Telangana'],
        confirmationNote: 'Confirm residence certificate requirements on ePASS.',
      },
      {
        id: 'kl-age',
        label: 'Minimum Age (18+ Years)',
        requirementText: 'Bride must have completed 18 years of age at the time of marriage.',
        status: 'verified_in_record',
        field: 'ageGroup',
        allowedValues: ['18–25 years (Youth / Student)', '26–45 years (Adult)'],
        confirmationNote: 'Age below 18 is strictly ineligible.',
      },
      {
        id: 'kl-income',
        label: 'Parental Annual Income Ceiling',
        requirementText: 'Exact parental income thresholds (rural/urban) must be confirmed on Telangana ePASS.',
        status: 'not_confirmed',
        field: 'annualIncomeRange',
        confirmationNote: 'Verify current income limit at telanganaepass.cgg.gov.in.',
      },
    ],
    requiredDocuments: [
      {
        id: 'doc-kl-age',
        label: 'Bride’s Age / Birth Proof (SSC Memo or Birth Certificate)',
        whyRequired: 'Confirms the bride completed 18 years of age at marriage.',
        status: 'Confirmed in Official Guidelines',
        note: 'Mandatory statutory proof.',
      },
      {
        id: 'doc-kl-income-res',
        label: 'Parental Income & Residence Certificates',
        whyRequired: 'Verifies Telangana domicile and family income eligibility.',
        status: 'Confirmed in Official Guidelines',
        note: 'Confirm issuing authority and validity date on ePASS.',
      },
      {
        id: 'doc-kl-caste',
        label: 'Caste / Community Certificate (for SC/ST/BC/Minority)',
        whyRequired: 'Determines welfare department and Kalyana Lakshmi vs. Shaadi Mubarak track.',
        status: 'Confirmed in Official Guidelines',
        note: 'Keep digitally signed MeeSeva certificate ready if required.',
      },
      {
        id: 'doc-kl-marriage',
        label: 'Marriage Confirmation Proof / Invitation & Declaration',
        whyRequired: 'Establishes date and proof of marriage.',
        status: 'Needs Confirmation on Portal',
        note: 'Confirm exact accepted marriage proof list on Telangana ePASS.',
      },
      {
        id: 'doc-kl-bank',
        label: 'Bride & Mother Bank Passbooks',
        whyRequired: 'Used for direct financial assistance transfer as per scheme norms.',
        status: 'Needs Confirmation on Portal',
        note: 'Check ePASS portal instructions on account holder rules.',
      },
    ],
    applicationSteps: [
      'Open the Kalyana Lakshmi / Shaadi Mubarak section on Telangana ePASS.',
      'Confirm age, income ceiling, and post-marriage application deadline rules.',
      'Collect age, residence, income, caste, and marriage proof documents.',
      'Submit the application on https://telanganaepass.cgg.gov.in/KalyanaLakshmiLinks.do.',
    ],
    officialApplicationUrl: 'https://telanganaepass.cgg.gov.in/KalyanaLakshmiLinks.do',
    sourceUrl: 'https://telanganaepass.cgg.gov.in/KalyanaLakshmiLinks.do',
    lastVerifiedDate: '2026-12-12',
    verificationStatus: 'Official ePASS portal verified; current income ceiling & deadline rules need confirmation.',
    ruleConfidence: 'Needs Official Confirmation',
    keywords: ['women', 'bride', 'marriage', 'kalyana lakshmi', 'shaadi mubarak', 'woman', 'girl', 'महिला', 'మహిళ'],
  },

  // 11. WOMEN AND CHILD WELFARE — Central
  {
    id: 'central-pmmvy',
    officialName: 'Pradhan Mantri Matru Vandana Yojana (PMMVY)',
    state: 'All India (including Telangana)',
    governmentLevel: 'Central Government',
    department: 'Ministry of Women and Child Development, Government of India',
    departmentConfirmed: true,
    category: 'Women and Child Welfare',
    quickCategories: ['Women and Child Welfare', 'Healthcare'],
    shortDescription:
      'Central maternity benefit programme providing cash support to eligible pregnant women and lactating mothers.',
    description:
      'Centrally sponsored maternity benefit scheme supporting nutrition, antenatal care, and partial wage-loss compensation for eligible pregnant women and lactating mothers via Anganwadi centres and the PMMVY portal.',
    targetBeneficiaries: ['Eligible pregnant women and lactating mothers'],
    benefits: [
      {
        title: 'Maternity Cash Benefit Support',
        detail: 'Financial support disbursed in instalments linked to maternal and child health milestones.',
        confirmed: true,
      },
      {
        title: 'Eligible Child Order & Income Criteria',
        detail: 'Confirm current PMMVY 2.0 eligibility categories and second-girl-child norms on pmmvy.wcd.gov.in.',
        confirmed: false,
      },
    ],
    relevantQuestionFields: ['state', 'ageGroup', 'annualIncomeRange'],
    eligibilityRules: [
      {
        id: 'pmmvy-age',
        label: 'Adult Eligibility (19+ / Statutory Age)',
        requirementText: 'Confirm maternal age and category rules with your Anganwadi Worker or PMMVY portal.',
        status: 'not_confirmed',
        field: 'ageGroup',
        confirmationNote: 'Verify current PMMVY 2.0 guidelines at https://pmmvy.wcd.gov.in/.',
      },
    ],
    requiredDocuments: [
      {
        id: 'doc-pmmvy-mcp',
        label: 'Mother and Child Protection (MCP) Card',
        whyRequired: 'Documents pregnancy registration and antenatal/immunization milestones.',
        status: 'Confirmed in Official Guidelines',
        note: 'Issued at your local Anganwadi centre or PHC.',
      },
      {
        id: 'doc-pmmvy-id-bank',
        label: 'Mother’s Identity & Bank / Post Office Account Details',
        whyRequired: 'Maternity benefit is transferred directly to the mother’s account.',
        status: 'Confirmed in Official Guidelines',
        note: 'Confirm DBT linkage.',
      },
      {
        id: 'doc-pmmvy-elig',
        label: 'Category / Income / Ration Proof (as applicable)',
        whyRequired: 'Verifies inclusion under PMMVY 2.0 socio-economic criteria.',
        status: 'Needs Confirmation on Portal',
        note: 'Confirm exact qualifying document with your Anganwadi Worker.',
      },
    ],
    applicationSteps: [
      'Register pregnancy at your nearest Anganwadi Centre / health facility to receive an MCP Card.',
      'Verify eligibility rules on https://pmmvy.wcd.gov.in/.',
      'Submit the application via your Anganwadi Worker or directly on the PMMVY citizen portal.',
    ],
    officialApplicationUrl: 'https://pmmvy.wcd.gov.in/',
    sourceUrl: 'https://pmmvy.wcd.gov.in/',
    lastVerifiedDate: '2026-12-12',
    verificationStatus: 'Official WCD portal verified; PMMVY 2.0 criteria need confirmation.',
    ruleConfidence: 'Needs Official Confirmation',
    keywords: ['mother', 'pregnant', 'maternity', 'child', 'women', 'woman', 'pmmvy', 'nutrition'],
  },

  // 12. PENSION AND SENIOR CITIZENS + DISABILITY — Telangana
  {
    id: 'telangana-cheyutha-pensions',
    officialName: 'Cheyutha Pensions (Aasara Social Security Pensions, Telangana)',
    state: 'Telangana',
    governmentLevel: 'State Government',
    department: 'SERP / MEPMA, Panchayat Raj & Rural Development, Govt. of Telangana',
    departmentConfirmed: true,
    category: 'Pension and Senior Citizens',
    quickCategories: ['Pension and Senior Citizens', 'Disability Assistance', 'Financial Assistance'],
    shortDescription:
      'Monthly social security pension support for eligible senior citizens, widows, persons with disabilities, and vulnerable groups in Telangana.',
    description:
      'Telangana State social protection pension programme providing monthly financial assistance to eligible elderly citizens, persons with disabilities, widows, single women, and traditional occupational groups, subject to official verification.',
    targetBeneficiaries: ['Senior citizens', 'Persons with disabilities (SADAREM)', 'Widows & vulnerable households in Telangana'],
    benefits: [
      {
        title: 'Monthly Social Security Pension',
        detail: 'Regular monthly financial assistance transferred directly to eligible beneficiaries.',
        confirmed: true,
      },
      {
        title: 'Current Monthly Pension Rates & Age Cut-offs',
        detail: 'Confirm latest monthly pension amount and age criteria on official Telangana portals.',
        confirmed: false,
      },
    ],
    relevantQuestionFields: ['state', 'ageGroup', 'beneficiaryGroup', 'annualIncomeRange'],
    eligibilityRules: [
      {
        id: 'chey-state',
        label: 'Telangana Resident',
        requirementText: 'Applicant must reside in Telangana.',
        status: 'verified_in_record',
        field: 'state',
        allowedValues: ['Telangana'],
        confirmationNote: 'Verified through local Gram Panchayat / Municipal office.',
      },
      {
        id: 'chey-age-cat',
        label: 'Senior Citizen Age or Eligible Vulnerability Category',
        requirementText: 'Applies to eligible senior citizens (60+ / notified age cut-off) or persons with benchmark disability / widow categories.',
        status: 'listed_in_record',
        field: 'ageGroup',
        allowedValues: ['60 years or above (Senior Citizen)'],
        confirmationNote: 'Disability/widow categories have no senior age bar; confirm category rules on portal.',
      },
      {
        id: 'chey-income',
        label: 'Household Income & BPL Rules',
        requirementText: 'Exact household income limits and Food Security card linkage must be confirmed.',
        status: 'not_confirmed',
        field: 'annualIncomeRange',
        confirmationNote: 'Verify current guidelines at https://www.aasara.telangana.gov.in/.',
      },
    ],
    requiredDocuments: [
      {
        id: 'doc-chey-age',
        label: 'Age / Date of Birth Proof (for Old-Age Pension)',
        whyRequired: 'Confirms eligibility under the senior citizen age threshold.',
        status: 'Confirmed in Official Guidelines',
        note: 'Voter ID, school record, or official birth proof.',
      },
      {
        id: 'doc-chey-sadarem',
        label: 'SADAREM Disability Certificate (for Disability Pension)',
        whyRequired: 'Certifies benchmark disability percentage assessed by an authorized medical board.',
        status: 'Confirmed in Official Guidelines',
        note: 'Required specifically for PwD pension applicants.',
      },
      {
        id: 'doc-chey-death',
        label: 'Spouse Death Certificate (for Widow Pension)',
        whyRequired: 'Verifies eligibility under the widow pension category.',
        status: 'Confirmed in Official Guidelines',
        note: 'Required specifically for widow pension applicants.',
      },
      {
        id: 'doc-chey-bank',
        label: 'Bank / Post Office Account & Residence Proof',
        whyRequired: 'Used for monthly pension credit and local verification.',
        status: 'Confirmed in Official Guidelines',
        note: 'Confirm accepted local proofs at your Gram Panchayat or Municipal office.',
      },
    ],
    applicationSteps: [
      'Review pension category details on https://www.aasara.telangana.gov.in/.',
      'Gather category-specific proof (Age proof, SADAREM certificate, or Death certificate).',
      'Submit your application through your local Gram Panchayat / Mandal Praja Parishad or Municipal office / Praja Palana counter.',
      'Track local verification and sanction confirmation through the concerned Mandal/Municipal office.',
    ],
    officialApplicationUrl: 'https://www.aasara.telangana.gov.in/',
    sourceUrl: 'https://www.aasara.telangana.gov.in/',
    lastVerifiedDate: '2026-12-12',
    verificationStatus: 'Official Telangana pension portal verified; current rates and cut-offs need confirmation.',
    ruleConfidence: 'Needs Official Confirmation',
    keywords: [
      'pension', 'senior', 'elderly', 'old age', 'widow', 'disability', 'disabled', 'handicapped',
      'sadarem', 'aasara', 'cheyutha', 'పెన్షన్', 'వృద్ధాప్య', 'దివ్యాంగ', 'पेंशन', 'बुजुर्ग', 'दिव्यांग',
    ],
  },

  // 13. DISABILITY ASSISTANCE — Central
  {
    id: 'central-adip-scheme',
    officialName: 'ADIP Scheme (Assistance to Disabled Persons for Aids & Appliances)',
    state: 'All India (including Telangana)',
    governmentLevel: 'Central Government',
    department: 'Department of Empowerment of Persons with Disabilities (DEPwD), Govt. of India',
    departmentConfirmed: true,
    category: 'Disability Assistance',
    quickCategories: ['Disability Assistance', 'Healthcare'],
    shortDescription:
      'Central assistance helping persons with benchmark disabilities obtain assistive devices such as wheelchairs, hearing aids, and prosthetics.',
    description:
      'Central Government programme implemented through ALIMCO and authorized centres to help eligible persons with disabilities access durable, scientifically manufactured assistive aids and appliances.',
    targetBeneficiaries: ['Persons with benchmark disabilities (40% or above, subject to official rules)'],
    benefits: [
      {
        title: 'Assistive Aids & Appliances Support',
        detail: 'Subsidized or free assistive devices (tricycles, wheelchairs, hearing aids, visual/learning aids) depending on income slab.',
        confirmed: true,
      },
      {
        title: 'Income Slabs & Device Eligibility Caps',
        detail: 'Confirm current monthly income limits for 100% vs. 50% subsidy on disabilityaffairs.gov.in.',
        confirmed: false,
      },
    ],
    relevantQuestionFields: ['state', 'beneficiaryGroup', 'annualIncomeRange'],
    eligibilityRules: [
      {
        id: 'adip-group',
        label: 'Benchmark Disability Status',
        requirementText: 'Applicant must hold a valid Disability Certificate / UDID card confirming eligible disability percentage.',
        status: 'listed_in_record',
        field: 'beneficiaryGroup',
        allowedValues: ['Persons with Disabilities'],
        confirmationNote: 'Minimum 40% disability norm must be verified with UDID / medical certificate.',
      },
      {
        id: 'adip-income',
        label: 'Monthly / Annual Income Slab',
        requirementText: 'Exact income limits for full vs. partial assistance must be confirmed on disabilityaffairs.gov.in.',
        status: 'not_confirmed',
        field: 'annualIncomeRange',
        confirmationNote: 'Verify current ADIP income norms on https://disabilityaffairs.gov.in/.',
      },
    ],
    requiredDocuments: [
      {
        id: 'doc-adip-udid',
        label: 'UDID Card / Official Disability Certificate',
        whyRequired: 'Certifies type and percentage of disability (typically >=40%).',
        status: 'Confirmed in Official Guidelines',
        note: 'Apply for UDID at swavlambancard.gov.in if you do not have one yet.',
      },
      {
        id: 'doc-adip-income',
        label: 'Income Certificate',
        whyRequired: 'Determines whether the assistive device is provided at 100% or 50% subsidy.',
        status: 'Confirmed in Official Guidelines',
        note: 'Confirm validity and threshold on disabilityaffairs.gov.in.',
      },
      {
        id: 'doc-adip-id',
        label: 'Identity & Residence Proof',
        whyRequired: 'Required during assessment camp or implementing agency registration.',
        status: 'Confirmed in Official Guidelines',
        note: 'Present at ALIMCO / District Disability Welfare camp.',
      },
    ],
    applicationSteps: [
      'Check ADIP guidelines and implementing agencies on https://disabilityaffairs.gov.in/.',
      'Keep your UDID / Disability Certificate and Income Certificate ready.',
      'Register at an official District Disability Welfare Office or ALIMCO assessment camp.',
    ],
    officialApplicationUrl: 'https://disabilityaffairs.gov.in/',
    sourceUrl: 'https://disabilityaffairs.gov.in/',
    lastVerifiedDate: '2026-12-12',
    verificationStatus: 'Official DEPwD source verified; income ceilings and camp schedules need confirmation.',
    ruleConfidence: 'Needs Official Confirmation',
    keywords: ['disability', 'disabled', 'wheelchair', 'hearing aid', 'udid', 'adip', 'divyang', 'assistive'],
  },

  // 14. FINANCIAL ASSISTANCE — Central
  {
    id: 'central-pm-mudra',
    officialName: 'Pradhan Mantri Mudra Yojana (PMMY)',
    state: 'All India (including Telangana)',
    governmentLevel: 'Central Government',
    department: 'Department of Financial Services, Ministry of Finance, Govt. of India',
    departmentConfirmed: true,
    category: 'Financial Assistance',
    quickCategories: ['Financial Assistance', 'Employment'],
    shortDescription:
      'Collateral-free institutional micro-credit support for non-farm small businesses, vendors, artisans, and service units.',
    description:
      'Central micro-enterprise financing programme enabling eligible non-corporate, non-farm income-generating businesses to seek collateral-free loans from banks, RRBs, MFIs, and NBFCs, subject to lender assessment.',
    targetBeneficiaries: ['Small business owners, shopkeepers, artisans, and non-farm micro-entrepreneurs'],
    benefits: [
      {
        title: 'Collateral-Free Institutional Business Credit',
        detail: 'Access to institutional credit across Shishu, Kishore, and Tarun loan categories.',
        confirmed: true,
      },
      {
        title: 'Interest Rates & Lender Approval Rules',
        detail: 'Interest rates and sanction amounts are decided by participating banks/lenders; not guaranteed by SchemeSaathi.',
        confirmed: false,
      },
    ],
    relevantQuestionFields: ['state', 'ageGroup', 'occupation'],
    eligibilityRules: [
      {
        id: 'mudra-occ',
        label: 'Non-Farm Income-Generating Activity',
        requirementText: 'Applicant should have a viable non-farm micro/small business or self-employment plan.',
        status: 'verified_in_record',
        field: 'occupation',
        allowedValues: ['Self-Employed / Small Business', 'Unemployed / Job Seeker', 'Daily Wage / Informal Worker'],
        confirmationNote: 'Bank underwriting and credit assessment determine final loan sanction.',
      },
    ],
    requiredDocuments: [
      {
        id: 'doc-mudra-plan',
        label: 'Business Activity Plan / Machinery or Stock Quotation',
        whyRequired: 'Shows the bank how the loan funds will be used for income generation.',
        status: 'Confirmed in Official Guidelines',
        note: 'Prepare a simple cost estimate for equipment or inventory.',
      },
      {
        id: 'doc-mudra-kyc',
        label: 'Applicant Identity & Address Proof (Bank KYC)',
        whyRequired: 'Standard regulatory KYC required by any participating bank or NBFC.',
        status: 'Confirmed in Official Guidelines',
        note: 'Submit directly at your bank branch or via JanSamarth / Mudra partner.',
      },
      {
        id: 'doc-mudra-bank',
        label: 'Bank Statement / Existing Business Proof (if applicable)',
        whyRequired: 'Helps the lender evaluate cash flow for Kishore/Tarun categories.',
        status: 'Needs Confirmation on Portal',
        note: 'Confirm exact checklist with your lending bank branch.',
      },
    ],
    applicationSteps: [
      'Review PMMY loan categories and participating lenders at https://www.mudra.org.in/.',
      'Prepare a simple business plan and cost estimate for your micro-enterprise.',
      'Apply directly at a participating commercial bank, RRB, or official JanSamarth portal.',
    ],
    officialApplicationUrl: 'https://www.mudra.org.in/',
    sourceUrl: 'https://www.mudra.org.in/',
    lastVerifiedDate: '2026-12-12',
    verificationStatus: 'Official Mudra portal verified; bank-specific underwriting rules apply.',
    ruleConfidence: 'Needs Official Confirmation',
    keywords: ['loan', 'credit', 'business', 'shop', 'mudra', 'financial', 'capital', 'microenterprise'],
  },
];

export interface SituationAnalysis {
  matchedCategories: QuickCategory[];
  detectedState: string | null;
  detectedEducation: string | null;
  detectedOccupation: string | null;
  detectedHousing: string | null;
  followUpQuestions: string[];
  explanation: string;
}

export function analyzeCitizenQuery(
  rawQuery: string,
  language: LanguageCode = 'en'
): SituationAnalysis {
  const q = rawQuery.toLowerCase().trim();
  const matchedCategories = new Set<QuickCategory>();
  let detectedState: string | null = null;
  let detectedEducation: string | null = null;
  let detectedOccupation: string | null = null;
  let detectedHousing: string | null = null;
  const followUpQuestions: string[] = [];

  if (!q) {
    return {
      matchedCategories: [],
      detectedState: null,
      detectedEducation: null,
      detectedOccupation: null,
      detectedHousing: null,
      followUpQuestions: [],
      explanation: 'Showing all verified government schemes.',
    };
  }

  // Education (EN + HI + TE) — word-boundary safe for ASCII
  if (
    /\b(?:b\.?tech|b\.?e\.?|m\.?tech|student|students|college|colleges|university|tuition|scholarship|scholarships|degree|diploma|polytechnic|intermediate|school|study|hostel|post-matric|postmatric|education|epass)\b/i.test(
      q
    ) ||
    /(విద్యార్థి|ఫీజు|చదువు|స్కాలర్|छात्र|फीस|पढ़ाई|छात्रवृत्ति|कॉलेज)/i.test(q)
  ) {
    matchedCategories.add('Education');
    detectedOccupation = 'Student';
  }

  // Housing (EN + HI + TE)
  if (
    /\b(?:house|home|homes|housing|build|building|construction|construct|indiramma|pmay|pmay-u|pucca|kutcha|shelter|plot|rent|rented)\b/i.test(
      q
    ) ||
    /(ఇల్లు|గృహ|घर|मकान|आवास)/i.test(q)
  ) {
    matchedCategories.add('Housing');
    detectedHousing = 'Need support to build or secure a house';
  }

  // Healthcare (EN + HI + TE)
  if (
    /\b(?:health|healthcare|hospital|hospitals|medical|medicine|medicines|doctor|surgery|illness|treatment|clinic|aarogyasri|ayushman|pmjay)\b/i.test(
      q
    ) ||
    /(వైద్యం|ఆరోగ్య|ఆసుపత్రి|చికిత్స|इलाज|अस्पताल|चिकित्सा|दवा|स्वास्थ्य)/i.test(q)
  ) {
    matchedCategories.add('Healthcare');
  }

  // Agriculture (EN + HI + TE)
  if (
    /\b(?:farmer|farmers|farm|farming|crop|crops|agriculture|agricultural|kisan|rythu|tractor|irrigation|seeds?|cultivat(?:e|or|ing|ion)|land|pattadar)\b/i.test(
      q
    ) ||
    /(రైతు|వ్యవసాయం|పంట|భూమి|किसान|खेती|कृषि|फसल)/i.test(q)
  ) {
    matchedCategories.add('Agriculture');
    detectedOccupation = 'Farmer / Cultivator';
  }

  // Employment (EN + HI + TE)
  if (
    /\b(?:job|jobs|employ|employed|employment|unemployed|jobless|skill|skills|training|apprentice|internship|career|startup|business|self-employ(?:ed|ment)?|livelihood|shop|pmkvy|vikasam|obmms)\b/i.test(
      q
    ) ||
    /(ఉద్యోగం|నిరుద్యోగ|వ్యాపారం|बेरोजगार|रोजगार|नौकरी|व्यापार|कौशल)/i.test(q)
  ) {
    matchedCategories.add('Employment');
    if (/\b(?:unemployed|jobless)\b/i.test(q) || /(నిరుద్యోగ|बेरोजगार)/i.test(q)) {
      detectedOccupation = 'Unemployed / Job Seeker';
    }
  }

  // Women & Child (EN + HI + TE)
  if (
    /\b(?:woman|women|girl|girls|mother|mothers|maternity|pregnant|widow|widows|child|children|daughter|marriage|kalyana|lakshmi|shaadi|mubarak|pmmvy)\b/i.test(
      q
    ) ||
    /(మహిళ|గర్భిణి|పెళ్లి|महिला|माता|गर्भवती|विवाह|शादी)/i.test(q)
  ) {
    matchedCategories.add('Women and Child Welfare');
  }

  // Pension & Senior Citizens (EN + HI + TE)
  if (
    /\b(?:pension|pensions|senior|seniors|elderly|old\s+age|retired|aasara|cheyutha)\b/i.test(q) ||
    /(?:^|\W)60\+(?:\W|$)/.test(q) ||
    /(పెన్షన్|వృద్ధాప్య|పింఛన్|पेंशन|बुजुर्ग|वृद्धावस्था)/i.test(q)
  ) {
    matchedCategories.add('Pension and Senior Citizens');
  }

  // Disability (EN + HI + TE)
  if (
    /\b(?:disabled|disability|disabilities|handicap|handicapped|wheelchair|hearing\s+aid|blind|divyang|pwd|sadarem|udid|adip)\b/i.test(
      q
    ) ||
    /(దివ్యాంగ|వికలాంగ|दिव्यांग|विकलांग)/i.test(q)
  ) {
    matchedCategories.add('Disability Assistance');
  }

  // Financial Assistance
  if (
    /\b(?:financial|fee|fees|money|afford|income|aid|assistance|support|loan|loans|credit|stipend|reimbursement|mudra|subsidy|grant)\b/i.test(
      q
    ) ||
    /(ఆర్థిక|డబ్బు|సహాయం|आर्थिक|पैसा|मदद|सहायता|लोन)/i.test(q)
  ) {
    matchedCategories.add('Financial Assistance');
  }

  if (
    /\b(?:telangana|hyderabad|warangal|nizamabad|karimnagar|khammam|epass|rythu|indiramma|aarogyasri|cheyutha|aasara)\b/i.test(
      q
    ) ||
    /(తెలంగాణ|तेलंगाना)/i.test(q)
  ) {
    detectedState = 'Telangana';
  }

  if (/\b(?:b\.?tech|b\.?e\.?|engineering|undergraduate|degree)\b/i.test(q)) {
    detectedEducation = 'Undergraduate (B.Tech / B.E. / Degree)';
  } else if (/\b(?:diploma|polytechnic)\b/i.test(q)) {
    detectedEducation = 'Diploma / Polytechnic';
  } else if (/\b(?:m\.?tech|postgraduate|masters|mba|mca|pg)\b/i.test(q)) {
    detectedEducation = 'Postgraduate / Professional Master’s';
  }

  // Relevant follow-up questions only when useful
  if (!detectedState) {
    followUpQuestions.push(
      language === 'hi'
        ? 'क्या आप तेलंगाना के निवासी हैं या किसी अन्य राज्य से हैं?'
        : language === 'te'
          ? 'మీరు తెలంగాణ నివాసులా లేక ఇతర రాష్ట్రానికి చెందినవారా?'
          : 'Are you a resident of Telangana or another Indian state?'
    );
  }
  if (matchedCategories.size === 1 && matchedCategories.has('Financial Assistance')) {
    followUpQuestions.push(
      language === 'hi'
        ? 'आपको यह आर्थिक सहायता किस उद्देश्य के लिए चाहिए—शिक्षा, घर, चिकित्सा, खेती या व्यवसाय?'
        : language === 'te'
          ? 'మీకు ఆర్థిక సహాయం దేనికోసం కావాలి—చదువు, ఇల్లు, వైద్యం, వ్యవసాయం లేదా ఉపాధి?'
          : 'What is the main purpose you need financial support for—education, housing, medical care, farming, or starting work?'
    );
  } else if (matchedCategories.has('Education')) {
    followUpQuestions.push(
      language === 'hi'
        ? 'आप किस श्रेणी (SC/ST/BC/EBC/Minority/PwD) और प्रवेश मोड (कॉन्वेनर/मैनेजमेंट) में आते हैं?'
        : language === 'te'
          ? 'మీరు ఏ వర్గం (SC/ST/BC/EBC/Minority/PwD) మరియు ఏ అడ్మిషన్ విధానంలో ఉన్నారు?'
          : 'Which beneficiary group applies to you, and were you admitted via convenor counseling?'
    );
  } else if (matchedCategories.has('Housing')) {
    followUpQuestions.push(
      language === 'hi'
        ? 'क्या आपके पास खुद की आवासीय जमीन/प्लॉट है, और क्या आप शहरी या ग्रामीण क्षेत्र में रहते हैं?'
        : language === 'te'
          ? 'మీకు సొంత ఇంటి స్థలం ఉందా, మరియు మీరు పట్టణ ప్రాంతంలో ఉన్నారా లేక గ్రామీణ ప్రాంతంలో ఉన్నారా?'
          : 'Do you already own a residential plot to build on, and is your home in a rural or urban area?'
    );
  }

  const categories = Array.from(matchedCategories);
  const explanation =
    categories.length > 0
      ? `Identified relevant support categories: ${categories.join(', ')}.`
      : `Searched verified schemes for "${rawQuery.trim()}".`;

  return {
    matchedCategories: categories,
    detectedState,
    detectedEducation,
    detectedOccupation,
    detectedHousing,
    followUpQuestions: followUpQuestions.slice(0, 2),
    explanation,
  };
}

const SEARCH_STOPWORDS = new Set([
  'am', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'the', 'a', 'an', 'and', 'or', 'but', 'if', 'then',
  'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from', 'as', 'into', 'about',
  'me', 'my', 'we', 'our', 'you', 'your', 'they', 'their', 'it', 'this', 'that',
  'need', 'want', 'looking', 'look', 'find', 'search', 'show', 'get', 'give',
  'help', 'support', 'government', 'govt', 'scheme', 'schemes', 'program', 'programme',
  'yojana', 'benefit', 'benefits', 'assistance', 'financial', 'money', 'pay', 'paying',
  'telangana', 'india', 'indian', 'state', 'central', 'please', 'how', 'what', 'which', 'can',
]);

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hasWholeToken(text: string, token: string): boolean {
  if (!token) return false;
  if (/^[\x00-\x7F]+$/.test(token)) {
    return new RegExp(`\\b${escapeRegex(token)}\\b`, 'i').test(text);
  }
  return text.toLowerCase().includes(token.toLowerCase());
}

export function filterSchemes(
  schemes: SchemeRecord[],
  options: {
    query?: string;
    state?: string;
    governmentLevel?: string;
    category?: string;
    beneficiaryGroup?: string;
  }
): SchemeRecord[] {
  const queryText = (options.query ?? '').toLowerCase().trim();
  const analysis = queryText ? analyzeCitizenQuery(queryText) : null;

  const rawWords = queryText
    .split(/\s+/)
    .map((w) => w.replace(/[^a-z0-9.\-\u0900-\u097F\u0C00-\u0C7F]/g, ''))
    .filter((w) => w.length >= 2);

  const meaningfulWords = rawWords.filter((w) => !SEARCH_STOPWORDS.has(w));
  const nonFinancialCategories = (analysis?.matchedCategories ?? []).filter(
    (c) => c !== 'Financial Assistance'
  );

  const scored: { scheme: SchemeRecord; score: number }[] = [];

  for (const scheme of schemes) {
    if (options.state && options.state !== 'All') {
      if (options.state === 'Telangana') {
        if (scheme.state !== 'Telangana' && !scheme.state.includes('Telangana')) {
          continue;
        }
      } else if (scheme.state !== options.state) {
        continue;
      }
    }

    if (
      options.governmentLevel &&
      options.governmentLevel !== 'All' &&
      scheme.governmentLevel !== options.governmentLevel
    ) {
      continue;
    }

    if (options.category && options.category !== 'All') {
      const matchesCat =
        scheme.category === options.category ||
        scheme.quickCategories.includes(options.category as QuickCategory);
      if (!matchesCat) continue;
    }

    if (options.beneficiaryGroup && options.beneficiaryGroup !== 'All') {
      const groupMatch = scheme.targetBeneficiaries.some((g) =>
        g.toLowerCase().includes(options.beneficiaryGroup!.toLowerCase())
      );
      if (!groupMatch) continue;
    }

    if (!queryText) {
      scored.push({ scheme, score: 0 });
      continue;
    }

    const nameAndKeywordsText = [
      scheme.id,
      scheme.officialName,
      scheme.shortDescription,
      scheme.keywords.join(' '),
    ]
      .join(' ')
      .toLowerCase();

    const exactNameHit = scheme.officialName.toLowerCase().includes(queryText);
    const keywordTokenHits = meaningfulWords.filter((word) =>
      hasWholeToken(nameAndKeywordsText, word)
    ).length;

    const primaryCategoryMatch = nonFinancialCategories.some(
      (cat) => scheme.category === cat
    );
    const secondaryCategoryMatch =
      nonFinancialCategories.some((cat) => scheme.quickCategories.includes(cat)) &&
      keywordTokenHits > 0;

    const onlyFinancialIntent =
      nonFinancialCategories.length === 0 &&
      (analysis?.matchedCategories.includes('Financial Assistance') ?? false);

    let matches = false;
    if (nonFinancialCategories.length > 0) {
      matches = exactNameHit || primaryCategoryMatch || secondaryCategoryMatch;
    } else if (meaningfulWords.length > 0) {
      matches = exactNameHit || keywordTokenHits > 0;
    } else if (onlyFinancialIntent) {
      matches = scheme.quickCategories.includes('Financial Assistance');
    } else {
      // Fallback for single broad word like "telangana" or "central"
      const fullText = `${scheme.officialName} ${scheme.state} ${scheme.governmentLevel} ${scheme.category}`.toLowerCase();
      matches = rawWords.some((w) => hasWholeToken(fullText, w));
    }

    if (!matches) continue;

    let score = 0;
    if (exactNameHit) score += 20;
    if (primaryCategoryMatch) score += 10;
    if (secondaryCategoryMatch) score += 5;
    score += keywordTokenHits * 4;
    if (scheme.state === 'Telangana') score += 2;
    scored.push({ scheme, score });
  }

  if (queryText) {
    scored.sort((a, b) => b.score - a.score);
  }

  return scored.map((item) => item.scheme);
}

export function evaluateEligibility(
  scheme: SchemeRecord,
  input: EligibilityInput
): EligibilityEvaluationResult {
  const matchedConditions: EligibilityConditionFinding[] = [];
  const unmetConditions: EligibilityConditionFinding[] = [];
  const missingInformation: EligibilityConditionFinding[] = [];
  const officialConfirmationRequired: EligibilityConditionFinding[] = [];

  const relevant = new Set(scheme.relevantQuestionFields);

  // 1. State check
  if (relevant.has('state')) {
    if (!input.state.trim()) {
      missingInformation.push({
        id: 'state-missing',
        label: 'State of residence',
        explanation: 'Select your state of residence to verify regional applicability.',
      });
    } else if (
      scheme.governmentLevel === 'Central Government' ||
      input.state === scheme.state
    ) {
      matchedConditions.push({
        id: 'state-matched',
        label: `State of residence (${input.state})`,
        explanation:
          scheme.governmentLevel === 'Central Government'
            ? `This Central scheme is active across India, including ${input.state}.`
            : `Matches the scheme state (${scheme.state}). Domicile rules still require official confirmation.`,
      });
    } else {
      unmetConditions.push({
        id: 'state-unmet',
        label: `State of residence (${input.state})`,
        explanation: `${scheme.officialName} is a ${scheme.state} State scheme. Residents of ${input.state} generally apply under their own state schemes or Central schemes.`,
      });
    }
  }

  // 2. Age Group check (where relevant)
  if (relevant.has('ageGroup')) {
    const ageRule = scheme.eligibilityRules.find((r) => r.field === 'ageGroup');
    if (!input.ageGroup.trim()) {
      missingInformation.push({
        id: 'age-missing',
        label: 'Age group',
        explanation: 'Select your age bracket to check age-related scheme conditions.',
      });
    } else if (ageRule?.status === 'verified_in_record' && ageRule.allowedValues) {
      if (ageRule.allowedValues.includes(input.ageGroup)) {
        matchedConditions.push({
          id: 'age-matched',
          label: `Age group (${input.ageGroup})`,
          explanation: 'Appears to meet the known minimum age condition for this scheme.',
        });
      } else {
        unmetConditions.push({
          id: 'age-unmet',
          label: `Age group (${input.ageGroup})`,
          explanation: `This scheme requires ${ageRule.requirementText}`,
        });
      }
    } else {
      officialConfirmationRequired.push({
        id: 'age-confirm',
        label: `Age group (${input.ageGroup})`,
        explanation: ageRule?.confirmationNote ?? 'Confirm age eligibility on the official portal.',
      });
    }
  }

  // 3. Housing status (where relevant)
  if (relevant.has('housingStatus')) {
    const houseRule = scheme.eligibilityRules.find((r) => r.field === 'housingStatus');
    if (!input.housingStatus.trim()) {
      missingInformation.push({
        id: 'housing-missing',
        label: 'Current housing status',
        explanation: 'Select your current housing status to check housing scheme conditions.',
      });
    } else if (houseRule?.allowedValues?.includes(input.housingStatus)) {
      matchedConditions.push({
        id: 'housing-matched',
        label: `Housing status (${input.housingStatus})`,
        explanation: 'Matches the core housing-need condition (no existing pucca house).',
      });
    } else {
      unmetConditions.push({
        id: 'housing-unmet',
        label: `Housing status (${input.housingStatus})`,
        explanation: 'Families that already own a pucca house generally do not qualify for new house construction support.',
      });
    }
  }

  // 4. Occupation (where relevant)
  if (relevant.has('occupation')) {
    const occRule = scheme.eligibilityRules.find((r) => r.field === 'occupation');
    if (!input.occupation.trim()) {
      missingInformation.push({
        id: 'occupation-missing',
        label: 'Occupation / work status',
        explanation: 'Select your current occupation or employment status.',
      });
    } else if (occRule?.allowedValues?.includes(input.occupation)) {
      matchedConditions.push({
        id: 'occupation-matched',
        label: `Occupation (${input.occupation})`,
        explanation: 'Aligns with the target occupation/livelihood group for this scheme.',
      });
    } else {
      unmetConditions.push({
        id: 'occupation-unmet',
        label: `Occupation (${input.occupation})`,
        explanation: occRule?.requirementText ?? 'Your selected occupation may not match this scheme’s target group.',
      });
    }
  }

  // 5. Education level & course (where relevant)
  if (relevant.has('educationLevel')) {
    const eduRule = scheme.eligibilityRules.find((r) => r.field === 'educationLevel');
    if (!input.educationLevel.trim()) {
      missingInformation.push({
        id: 'education-missing',
        label: 'Education level',
        explanation: 'Select your current education level.',
      });
    } else if (eduRule?.status === 'verified_in_record' && eduRule.allowedValues) {
      if (eduRule.allowedValues.includes(input.educationLevel)) {
        matchedConditions.push({
          id: 'education-matched',
          label: `Education level (${input.educationLevel})`,
          explanation: 'Matches post-secondary education scope.',
        });
      } else {
        unmetConditions.push({
          id: 'education-unmet',
          label: `Education level (${input.educationLevel})`,
          explanation: 'Post-Matric Scholarships apply only to post-secondary education after Class 10.',
        });
      }
    } else {
      officialConfirmationRequired.push({
        id: 'education-confirm',
        label: `Education level (${input.educationLevel})`,
        explanation: eduRule?.confirmationNote ?? 'Confirm course prerequisites on the official portal.',
      });
    }
  }

  if (relevant.has('course')) {
    if (!input.course.trim()) {
      missingInformation.push({
        id: 'course-missing',
        label: 'Course / program name',
        explanation: 'Enter your course name (e.g., B.Tech CSE) for checklist guidance.',
      });
    } else {
      officialConfirmationRequired.push({
        id: 'course-confirm',
        label: `Course (${input.course.trim()})`,
        explanation: 'Confirm on the official portal that this specific course is covered for 2026-27.',
      });
    }
  }

  if (relevant.has('institutionType')) {
    if (!input.institutionType.trim()) {
      missingInformation.push({
        id: 'institution-missing',
        label: 'Institution type / name',
        explanation: 'Enter your college type or name.',
      });
    } else {
      officialConfirmationRequired.push({
        id: 'institution-confirm',
        label: `Institution (${input.institutionType.trim()})`,
        explanation: 'Confirm college recognition and ePASS registration directly with your college and the portal.',
      });
    }
  }

  if (relevant.has('admissionStatus')) {
    if (!input.admissionStatus.trim()) {
      missingInformation.push({
        id: 'admission-missing',
        label: 'Admission status',
        explanation: 'Select how you were admitted (e.g., Convenor counseling vs. Management quota).',
      });
    } else {
      officialConfirmationRequired.push({
        id: 'admission-confirm',
        label: `Admission quota (${input.admissionStatus})`,
        explanation: 'Admission quota and attendance rules must be confirmed on Telangana ePASS.',
      });
    }
  }

  // 6. Beneficiary group (where relevant)
  if (relevant.has('beneficiaryGroup')) {
    const groupRule = scheme.eligibilityRules.find((r) => r.field === 'beneficiaryGroup');
    if (!input.beneficiaryGroup.trim()) {
      missingInformation.push({
        id: 'group-missing',
        label: 'Beneficiary category / group',
        explanation: 'Select your category or choose "Prefer not to say / Unsure".',
      });
    } else if (input.beneficiaryGroup === 'Prefer not to say / Unsure') {
      missingInformation.push({
        id: 'group-unsure',
        label: 'Beneficiary category confirmation',
        explanation: 'Confirm which category applies to you on the official scheme portal.',
      });
    } else if (groupRule?.allowedValues) {
      if (groupRule.allowedValues.includes(input.beneficiaryGroup)) {
        matchedConditions.push({
          id: 'group-matched',
          label: `Beneficiary group (${input.beneficiaryGroup})`,
          explanation: `${input.beneficiaryGroup} is listed in this scheme record. Official rules still govern final eligibility.`,
        });
      } else {
        unmetConditions.push({
          id: 'group-unmet',
          label: `Beneficiary group (${input.beneficiaryGroup})`,
          explanation: `This record lists: ${groupRule.allowedValues.join(', ')}. Verify on the official portal if exceptions apply.`,
        });
      }
    } else {
      officialConfirmationRequired.push({
        id: 'group-confirm',
        label: `Category (${input.beneficiaryGroup})`,
        explanation: 'Confirm category-specific priority rules on the official portal.',
      });
    }
  }

  // 7. Annual family income (NEVER rejects on unconfirmed limits)
  if (relevant.has('annualIncomeRange')) {
    const incomeRule = scheme.eligibilityRules.find((r) => r.field === 'annualIncomeRange');
    if (!input.annualIncomeRange.trim() || input.annualIncomeRange === 'Not sure / Need to verify') {
      missingInformation.push({
        id: 'income-missing',
        label: 'Annual family income',
        explanation:
          'Provide your approximate annual family income range and verify the official ceiling on the government portal.',
      });
    } else {
      officialConfirmationRequired.push({
        id: 'income-confirm',
        label: `Annual family income (${input.annualIncomeRange})`,
        explanation:
          incomeRule?.confirmationNote ??
          'Exact official income ceilings are Not confirmed here — verify directly on the official portal.',
      });
    }
  }

  let outcome: EligibilityOutcome;
  let summary: string;

  if (unmetConditions.length > 0) {
    outcome = 'Potentially Not Eligible';
    summary =
      'One or more known conditions appear not to be satisfied based on your inputs. Unconfirmed rules were not used to reject you; final eligibility is decided by the concerned department.';
  } else if (missingInformation.length > 0) {
    outcome = 'More Information Needed';
    summary =
      'Some required information is missing or needs to be filled in above before completing your check. Confirm unverified rules on the official portal.';
  } else {
    outcome = 'Potential Match';
    summary =
      'Available information appears to satisfy the known conditions in our record. Final eligibility and approval are determined solely by the concerned government department.';
  }

  return {
    schemeId: scheme.id,
    schemeName: scheme.officialName,
    outcome,
    summary,
    matchedConditions,
    unmetConditions,
    missingInformation,
    officialConfirmationRequired,
  };
}
