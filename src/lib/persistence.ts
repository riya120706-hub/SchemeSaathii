import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import type { CitizenProfile, JourneyStage, SavedSchemeJourney } from '../types/scheme';

export const DEFAULT_CITIZEN_PROFILE: CitizenProfile = {
  displayName: 'Citizen',
  preferredLanguage: 'en',
  state: '',
  beneficiaryGroup: '',
  annualIncomeRange: '',
  educationLevel: '',
  course: '',
  institutionType: '',
  admissionStatus: '',
  occupation: '',
  housingStatus: '',
  ageGroup: '',
  recentlyViewedSchemeIds: [],
};

const VALID_STAGES = new Set<JourneyStage>([
  'Exploring',
  'Checking Eligibility',
  'Collecting Documents',
  'Ready to Apply',
  'Application Submitted',
  'Completed',
]);

const VALID_TASK_IDS = new Set([
  'read-guidelines',
  'confirm-course',
  'prepare-documents',
  'visit-portal',
  'complete-application',
  'keep-copy',
]);

function sanitizeProfile(profile: CitizenProfile): CitizenProfile {
  const lang =
    profile.preferredLanguage === 'hi' || profile.preferredLanguage === 'te'
      ? profile.preferredLanguage
      : 'en';
  const recent = Array.isArray(profile.recentlyViewedSchemeIds)
    ? Array.from(
        new Set(
          profile.recentlyViewedSchemeIds.filter(
            (id) => typeof id === 'string' && id.trim().length > 0
          )
        )
      ).slice(0, 8)
    : [];

  return {
    displayName: (profile.displayName || 'Citizen').trim().slice(0, 100) || 'Citizen',
    preferredLanguage: lang,
    state: (profile.state || '').trim().slice(0, 60),
    beneficiaryGroup: (profile.beneficiaryGroup || '').trim().slice(0, 60),
    annualIncomeRange: (profile.annualIncomeRange || '').trim().slice(0, 60),
    educationLevel: (profile.educationLevel || '').trim().slice(0, 80),
    course: (profile.course || '').trim().slice(0, 120),
    institutionType: (profile.institutionType || '').trim().slice(0, 120),
    admissionStatus: (profile.admissionStatus || '').trim().slice(0, 60),
    occupation: (profile.occupation || '').trim().slice(0, 80),
    housingStatus: (profile.housingStatus || '').trim().slice(0, 80),
    ageGroup: (profile.ageGroup || '').trim().slice(0, 40),
    recentlyViewedSchemeIds: recent,
  };
}

function sanitizeJourney(journey: SavedSchemeJourney): SavedSchemeJourney {
  const stage: JourneyStage = VALID_STAGES.has(journey.stage)
    ? journey.stage
    : 'Exploring';
  const collectedDocIds = Array.from(
    new Set(
      (journey.collectedDocumentIds || []).filter(
        (id) => typeof id === 'string' && id.trim().length > 0 && id.length <= 80
      )
    )
  ).slice(0, 15);
  const completedTasks = Array.from(
    new Set((journey.completedTaskIds || []).filter((id) => VALID_TASK_IDS.has(id)))
  ).slice(0, 10);

  return {
    schemeId: journey.schemeId.trim().slice(0, 100),
    schemeName: journey.schemeName.trim().slice(0, 200),
    stage,
    collectedDocumentIds: collectedDocIds,
    completedTaskIds: completedTasks,
    latestEligibilityOutcome: journey.latestEligibilityOutcome || '',
    latestEligibilitySummary: (journey.latestEligibilitySummary || '').slice(0, 600),
    notes: (journey.notes || '').slice(0, 2000),
    savedAt: journey.savedAt,
    updatedAt: journey.updatedAt,
  };
}

export async function fetchCloudProfile(uid: string): Promise<CitizenProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return sanitizeProfile({
      displayName: String(data.displayName ?? 'Citizen'),
      preferredLanguage: data.preferredLanguage ?? 'en',
      state: String(data.state ?? ''),
      beneficiaryGroup: String(data.beneficiaryGroup ?? ''),
      annualIncomeRange: String(data.annualIncomeRange ?? ''),
      educationLevel: String(data.educationLevel ?? ''),
      course: String(data.course ?? ''),
      institutionType: String(data.institutionType ?? ''),
      admissionStatus: String(data.admissionStatus ?? ''),
      occupation: String(data.occupation ?? ''),
      housingStatus: String(data.housingStatus ?? ''),
      ageGroup: String(data.ageGroup ?? ''),
      recentlyViewedSchemeIds: Array.isArray(data.recentlyViewedSchemeIds)
        ? data.recentlyViewedSchemeIds
        : [],
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function upsertCloudProfile(
  uid: string,
  profile: CitizenProfile
): Promise<CitizenProfile> {
  const clean = sanitizeProfile(profile);
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  try {
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        uid,
        ...clean,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        ...clean,
        updatedAt: serverTimestamp(),
      });
    }
    return clean;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchCloudJourneys(uid: string): Promise<SavedSchemeJourney[]> {
  const path = `users/${uid}/savedSchemes`;
  try {
    const q = query(
      collection(db, 'users', uid, 'savedSchemes'),
      where('uid', '==', uid),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return sanitizeJourney({
        schemeId: String(data.schemeId ?? d.id),
        schemeName: String(data.schemeName ?? ''),
        stage: (data.stage as JourneyStage) ?? 'Exploring',
        collectedDocumentIds: Array.isArray(data.collectedDocumentIds)
          ? data.collectedDocumentIds
          : [],
        completedTaskIds: Array.isArray(data.completedTaskIds) ? data.completedTaskIds : [],
        latestEligibilityOutcome: data.latestEligibilityOutcome ?? '',
        latestEligibilitySummary: String(data.latestEligibilitySummary ?? ''),
        notes: String(data.notes ?? ''),
        savedAt: data.createdAt?.toDate
          ? data.createdAt.toDate().toISOString()
          : new Date().toISOString(),
        updatedAt: data.updatedAt?.toDate
          ? data.updatedAt.toDate().toISOString()
          : new Date().toISOString(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertCloudJourney(
  uid: string,
  journey: SavedSchemeJourney,
  profileForEnsure: CitizenProfile
): Promise<SavedSchemeJourney> {
  const clean = sanitizeJourney(journey);
  const userPath = `users/${uid}`;
  const docPath = `users/${uid}/savedSchemes/${clean.schemeId}`;
  try {
    const userRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists()) {
      await setDoc(userRef, {
        uid,
        ...sanitizeProfile(profileForEnsure),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    const journeyRef = doc(db, 'users', uid, 'savedSchemes', clean.schemeId);
    const existing = await getDoc(journeyRef);
    if (!existing.exists()) {
      await setDoc(journeyRef, {
        uid,
        schemeId: clean.schemeId,
        schemeName: clean.schemeName,
        stage: clean.stage,
        collectedDocumentIds: clean.collectedDocumentIds,
        completedTaskIds: clean.completedTaskIds,
        latestEligibilityOutcome: clean.latestEligibilityOutcome ?? '',
        latestEligibilitySummary: clean.latestEligibilitySummary ?? '',
        notes: clean.notes,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(journeyRef, {
        schemeName: clean.schemeName,
        stage: clean.stage,
        collectedDocumentIds: clean.collectedDocumentIds,
        completedTaskIds: clean.completedTaskIds,
        latestEligibilityOutcome: clean.latestEligibilityOutcome ?? '',
        latestEligibilitySummary: clean.latestEligibilitySummary ?? '',
        notes: clean.notes,
        updatedAt: serverTimestamp(),
      });
    }
    return clean;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${userPath} | ${docPath}`);
  }
}

export async function deleteCloudJourney(uid: string, schemeId: string): Promise<void> {
  const path = `users/${uid}/savedSchemes/${schemeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'savedSchemes', schemeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteAllCloudUserData(uid: string): Promise<void> {
  const path = `users/${uid}`;
  try {
    const q = query(
      collection(db, 'users', uid, 'savedSchemes'),
      where('uid', '==', uid),
      limit(30)
    );
    const snap = await getDocs(q);
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    batch.delete(doc(db, 'users', uid));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
