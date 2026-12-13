export type LanguageCode = 'en' | 'hi' | 'te';

export type NavSection =
  | 'login'
  | 'register'
  | 'home'
  | 'discover'
  | 'eligibility'
  | 'journey'
  | 'assistant'
  | 'profile';

export type QuickCategory =
  | 'Education'
  | 'Housing'
  | 'Healthcare'
  | 'Agriculture'
  | 'Employment'
  | 'Women and Child Welfare'
  | 'Pension and Senior Citizens'
  | 'Disability Assistance'
  | 'Financial Assistance';

export type GovernmentLevel = 'State Government' | 'Central Government';

export type RuleVerificationStatus = 'verified_in_record' | 'listed_in_record' | 'not_confirmed';

export type JourneyStage =
  | 'Exploring'
  | 'Checking Eligibility'
  | 'Collecting Documents'
  | 'Ready to Apply'
  | 'Application Submitted'
  | 'Completed';

export interface SchemeBenefit {
  title: string;
  detail: string;
  confirmed: boolean;
}

export interface SchemeDocumentRequirement {
  id: string;
  label: string;
  whyRequired: string;
  status: 'Confirmed in Official Guidelines' | 'Needs Confirmation on Portal';
  note: string;
}

export type EligibilityFieldKey =
  | 'state'
  | 'ageGroup'
  | 'beneficiaryGroup'
  | 'annualIncomeRange'
  | 'occupation'
  | 'educationLevel'
  | 'course'
  | 'institutionType'
  | 'admissionStatus'
  | 'housingStatus';

export interface SchemeEligibilityRule {
  id: string;
  label: string;
  requirementText: string;
  status: RuleVerificationStatus;
  field: EligibilityFieldKey | 'domicile';
  allowedValues?: string[];
  confirmationNote: string;
}

export interface SchemeRecord {
  id: string;
  officialName: string;
  state: string;
  governmentLevel: GovernmentLevel;
  department: string;
  departmentConfirmed: boolean;
  category: QuickCategory;
  quickCategories: QuickCategory[];
  academicYear?: string;
  shortDescription: string;
  description: string;
  targetBeneficiaries: string[];
  benefits: SchemeBenefit[];
  relevantQuestionFields: EligibilityFieldKey[];
  eligibilityRules: SchemeEligibilityRule[];
  requiredDocuments: SchemeDocumentRequirement[];
  applicationSteps: string[];
  officialApplicationUrl: string;
  sourceUrl: string;
  lastVerifiedDate: string;
  verificationStatus: string;
  ruleConfidence: 'Official Portal Verified' | 'Needs Official Confirmation';
  keywords: string[];
}

export interface EligibilityInput {
  state: string;
  ageGroup: string;
  beneficiaryGroup: string;
  annualIncomeRange: string;
  occupation: string;
  educationLevel: string;
  course: string;
  institutionType: string;
  admissionStatus: string;
  housingStatus: string;
}

export type EligibilityOutcome =
  | 'Potential Match'
  | 'More Information Needed'
  | 'Potentially Not Eligible';

export interface EligibilityConditionFinding {
  id: string;
  label: string;
  explanation: string;
}

export interface EligibilityEvaluationResult {
  schemeId: string;
  schemeName: string;
  outcome: EligibilityOutcome;
  summary: string;
  matchedConditions: EligibilityConditionFinding[];
  unmetConditions: EligibilityConditionFinding[];
  missingInformation: EligibilityConditionFinding[];
  officialConfirmationRequired: EligibilityConditionFinding[];
}

export interface JourneyChecklistTask {
  id:
    | 'read-guidelines'
    | 'confirm-course'
    | 'prepare-documents'
    | 'visit-portal'
    | 'complete-application'
    | 'keep-copy';
  label: string;
  helperText: string;
}

export interface SavedSchemeJourney {
  schemeId: string;
  schemeName: string;
  stage: JourneyStage;
  collectedDocumentIds: string[];
  completedTaskIds: JourneyChecklistTask['id'][];
  latestEligibilityOutcome?: EligibilityOutcome | '';
  latestEligibilitySummary?: string;
  notes: string;
  savedAt: string;
  updatedAt: string;
}

export interface CitizenProfile {
  displayName: string;
  preferredLanguage: LanguageCode;
  state: string;
  beneficiaryGroup: string;
  annualIncomeRange: string;
  educationLevel: string;
  course: string;
  institutionType: string;
  admissionStatus: string;
  occupation: string;
  housingStatus: string;
  ageGroup: string;
  recentlyViewedSchemeIds: string[];
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  language: LanguageCode;
  officialLinks?: { label: string; url: string }[];
  matchedSchemeIds?: string[];
  usedFallback?: boolean;
  fallbackNotice?: string;
  timestamp: string;
}
