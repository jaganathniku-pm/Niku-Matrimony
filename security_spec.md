# Niku Matrimony Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Profile Ownership & Non-PII Boundary**: `/profiles/{profileId}` can only be created when `profileId == request.auth.uid`, `ownerId == request.auth.uid`, `email_verified == true`, and contains no PII fields (`email`, `phone`, `address`).
2. **Private PII Isolation**: `/users/{userId}/private/{docId}` is strictly readable and writable only by `request.auth.uid == userId`.
3. **Shortlist Isolation**: `/users/{userId}/shortlists/{profileId}` is strictly scoped to `request.auth.uid == userId` with validated fields and server `createdAt`.
4. **Interest Integrity & Terminal State Locking**: `/interests/{interestId}` can only be created by `fromOwnerId == request.auth.uid` targeting an existing `/profiles/{toProfileId}` whose `ownerId == toOwnerId` (`fromOwnerId != toOwnerId`), starting with `status == 'pending'`. Once status leaves `'pending'` (`'accepted'`, `'declined'`, or `'withdrawn'`), no further updates are permitted.
5. **Query Enforcement**: Every `allow list` rule evaluates `resource.data` directly (`visibility == 'published' || ownerId == uid` for profiles; `fromOwnerId == uid || toOwnerId == uid` for interests).
6. **Temporal Integrity**: `createdAt` and `updatedAt` must equal `request.time` on creation, and `createdAt` is immutable on update while `updatedAt == request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. Unauthenticated profile create (`request.auth == null`).
2. Profile create with spoofed `ownerId` (`ownerId != request.auth.uid`).
3. Profile create with ghost PII/admin field (`{ ..., isVerified: true, email: "x@y.com" }`).
4. Profile create with oversized 2KB `about` string or 1.5KB `profileId` path variable.
5. Profile create with unverified email (`request.auth.token.email_verified == false`).
6. Profile update attempting to mutate immutable `ownerId` or `createdAt`.
7. Profile list query requesting hidden profiles of other users (`visibility == 'hidden'`).
8. Non-owner reading `/users/{otherUserId}/private/contact` PII document.
9. Non-owner writing to `/users/{otherUserId}/shortlists/{profileId}`.
10. Interest create targeting a non-existent `toProfileId` or self-targeting (`fromOwnerId == toOwnerId`).
11. Interest create bypassing initial state (`status: 'accepted'` directly on create).
12. Interest update by sender attempting to set `status: 'accepted'`, or updating an already `'accepted'`/`'declined'` interest (terminal state violation).
