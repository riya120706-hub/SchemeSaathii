/**
 * Phase 0 Security Test Specification Runner for SchemeSaathi Firestore Rules.
 * Verifies that all 12 Dirty Dozen adversarial payloads fail validation / rule invariants.
 */

export interface AdversarialTestCase {
  id: number;
  name: string;
  path: string;
  auth: { uid: string; email_verified: boolean } | null;
  operation: 'get' | 'list' | 'create' | 'update';
  payload?: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: AdversarialTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated read on user profile',
    path: '/users/userA',
    auth: null,
    operation: 'get',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Cross-user profile read',
    path: '/users/userB',
    auth: { uid: 'userA', email_verified: true },
    operation: 'get',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Cross-user saved scheme write',
    path: '/users/userB/savedSchemes/telangana-post-matric-scholarships',
    auth: { uid: 'userA', email_verified: true },
    operation: 'create',
    payload: {
      uid: 'userB',
      schemeId: 'telangana-post-matric-scholarships',
      schemeName: 'Telangana Post-Matric Scholarships',
      completedTaskIds: [],
      notes: '',
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Unverified email user write',
    path: '/users/userA',
    auth: { uid: 'userA', email_verified: false },
    operation: 'create',
    payload: { uid: 'userA', displayName: 'Asha', preferredLanguage: 'en', state: 'Telangana' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Spoofed uid inside profile payload',
    path: '/users/userA',
    auth: { uid: 'userA', email_verified: true },
    operation: 'create',
    payload: { uid: 'userB', displayName: 'Asha', preferredLanguage: 'en', state: 'Telangana' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Shadow field injection (isAdmin)',
    path: '/users/userA',
    auth: { uid: 'userA', email_verified: true },
    operation: 'create',
    payload: {
      uid: 'userA',
      displayName: 'Asha',
      preferredLanguage: 'en',
      state: 'Telangana',
      isAdmin: true,
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Oversized notes field (> 2000 chars)',
    path: '/users/userA/savedSchemes/telangana-post-matric-scholarships',
    auth: { uid: 'userA', email_verified: true },
    operation: 'update',
    payload: {
      notes: 'x'.repeat(2005),
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Invalid task ID in completedTaskIds',
    path: '/users/userA/savedSchemes/telangana-post-matric-scholarships',
    auth: { uid: 'userA', email_verified: true },
    operation: 'update',
    payload: {
      completedTaskIds: ['fake-official-approval'],
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Unsupported language enum injection',
    path: '/users/userA',
    auth: { uid: 'userA', email_verified: true },
    operation: 'update',
    payload: { preferredLanguage: 'fr' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Client-forged createdAt timestamp',
    path: '/users/userA',
    auth: { uid: 'userA', email_verified: true },
    operation: 'create',
    payload: {
      uid: 'userA',
      displayName: 'Asha',
      preferredLanguage: 'en',
      state: 'Telangana',
      createdAt: '2020-01-01T00:00:00Z',
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Immutable schemeId mutation on update',
    path: '/users/userA/savedSchemes/telangana-post-matric-scholarships',
    auth: { uid: 'userA', email_verified: true },
    operation: 'update',
    payload: { schemeId: 'other-scheme' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Blanket list query on /users',
    path: '/users',
    auth: { uid: 'userA', email_verified: true },
    operation: 'list',
    expectedResult: 'PERMISSION_DENIED',
  },
];
