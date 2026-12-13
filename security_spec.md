# SchemeSaathi Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Owner-Only Isolation**: Every `/users/{userId}` document and `/users/{userId}/savedSchemes/{schemeId}` subcollection document belongs exclusively to `request.auth.uid == userId` with `request.auth.token.email_verified == true`.
2. **Identity Integrity**: `uid` inside `UserProfile` and `SavedSchemeJourney` must strictly equal `request.auth.uid` on creation and remain immutable on update.
3. **No PII Leakage**: Sensitive identity credentials (Aadhaar, PAN, phone, passwords, bank PINs) are never stored in Firestore.
4. **Strict Payload Boundaries**: All strings enforce `.size()` bounds matching `firebase-blueprint.json`, `completedTaskIds` is bounded to `<= 10` items from the fixed task allowlist, and `createdAt`/`updatedAt` must equal `request.time`.
5. **No Shadow Fields**: `keys().hasAll(...) && keys().hasOnly(...)` on `create`, and `affectedKeys().hasOnly(...)` on `update`.

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated read on `/users/userA`.
2. Cross-user read on `/users/userB` while authenticated as `userA`.
3. Cross-user write on `/users/userB/savedSchemes/telangana-post-matric-scholarships` as `userA`.
4. Unverified email user (`email_verified: false`) attempting write on `/users/userA`.
5. Spoofed `uid` inside payload (`uid: "userB"`) on `/users/userA`.
6. Shadow field injection (`isAdmin: true` or `verifiedOfficial: true`) on `UserProfile` create.
7. Oversized `notes` (> 2000 chars) on `SavedSchemeJourney`.
8. Unbounded/invalid `completedTaskIds` array (`> 10` items or unknown task IDs).
9. Invalid `preferredLanguage` (e.g., `"fr"` instead of `en`/`hi`/`te`).
10. Client-forged `createdAt` or `updatedAt` timestamp not equal to `request.time`.
11. Mutating immutable `createdAt` or `uid` or `schemeId` during `update`.
12. Collection group or blanket `list` attempt across `/users` by non-owner.
