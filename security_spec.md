# Security Specification - Mr Mustard

## Data Invariants
1. A photo document must have a valid `userId` matching the authenticated user.
2. `moderationStatus` must default to `pending` on creation.
3. Users cannot approve their own photos (only System/Admin can change status).
4. `createdAt` must be the server time of creation.
5. In progress photos, `dayCount` should be provided and non-negative.
6. Community gallery photos are only readable by others if `moderationStatus == 'approved'`.

## The Dirty Dozen Payloads (Rejection Targets)
1. **Identity Spoofing**: Creating a photo with someone else's `userId`.
2. **Privilege Escalation**: Creating a photo with `moderationStatus: 'approved'`.
3. **Shadow Update**: Adding a field `isAdmin: true` to a photo.
4. **Invalid Type**: Sending `dayCount: "seven"` (string instead of number).
5. **Path Variable Mismatch**: Uploading to `/users/abc/progress_photos/xyz` where `auth.uid` is `def`.
6. **Bypassing Moderation**: Updating `moderationStatus` from client SDK.
7. **Orphaned Writes**: Creating a photo without a `userId` or `imageUrl`.
8. **Malicious ID**: Using a 1MB string as a document ID.
9. **Tampering**: Changing `createdAt` on update.
10. **Public Leak**: Reading a rejected community photo as an unauthenticated user or another member.
11. **Excessive Content**: Sending a 1MB caption string.
12. **Status Shortcut**: Moving a photo from `rejected` back to `pending` without removing the image.

## Test Runner (Logic Summary)
The rules will enforce `isValidUserPhoto(incoming())` which checks types, sizes, and immutable fields. `allow list` will be filtered by `moderationStatus == 'approved'` for the public gallery.
