# DMS Solution Security Specification

## 1. Data Invariants
1. Only the verified administrator (`sohel901190@gmail.com` with `email_verified == true` or registered UID in `/admins`) can read `draft` documents (`profile/draft`, `socialLinks/draft`, `settings/draft`, `contactInformation/draft`), unpublished portfolio items, media records, or visitor contact messages.
2. Public visitors can only read `published` singleton documents (`profile/published`, `socialLinks/published`, `settings/published`, `contactInformation/published`) and list items (`skills`, `services`, `projects`, `experiences`, `achievements`, `testimonials`) where `isPublished == true`.
3. Public visitors can create `/messages/{messageId}` documents only with `status == 'unread'`, validated field sizes, and server-verified `createdAt == request.time`, and can never read, list, update, or delete messages.
4. Every document ID must match `^[a-zA-Z0-9_-]+$` and `<= 128` chars.
5. Every string and array enforces strict `.size()` bounds; no shadow/unknown keys are allowed on any create or update.
6. Immutable fields (`createdAt`, `uploadedBy`) cannot be altered after creation.

## 2. The Dirty Dozen Adversarial Payloads
1. **Unauthenticated Draft Read**: Anonymous user attempts `get(/profile/draft)` or `get(/settings/draft)` -> `PERMISSION_DENIED`.
2. **Email Spoofing Admin Bypass**: User with `email == 'sohel901190@gmail.com'` and `email_verified == false` attempts to write `/settings/published` -> `PERMISSION_DENIED`.
3. **Public List of Unpublished Projects/Experiences**: Visitor queries `/projects` or `/experiences` without `where('isPublished', '==', true)` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection on Contact Message**: Visitor creates `/messages/m1` with extra key `isAdminReply: true` -> `PERMISSION_DENIED`.
5. **Pre-Marked Read Status on Contact Message**: Visitor creates `/messages/m2` with `status: 'read'` -> `PERMISSION_DENIED`.
6. **Client-Spoofed Timestamp on Message**: Visitor creates `/messages/m3` with backdated `createdAt` (`!= request.time`) -> `PERMISSION_DENIED`.
7. **PII Scraping of Visitor Messages**: Non-admin authenticated user lists `/messages` -> `PERMISSION_DENIED`.
8. **ID Poisoning on Project Creation**: Attacker sends 200-char or `/` containing `projectId` -> `PERMISSION_DENIED`.
9. **Array Overflow on Project Technologies**: Payload includes 50 technology strings (`> 25`) -> `PERMISSION_DENIED`.
10. **Non-Admin Privilege Escalation**: Signed-in non-admin tries to create `/admins/{uid}` -> `PERMISSION_DENIED`.
11. **Oversized String DoS on Achievement/Skill Description**: Payload includes 5,000-char description -> `PERMISSION_DENIED`.
12. **Immutable `createdAt` Tampering on Update**: Update attempts to change `createdAt` on an existing project/experience -> `PERMISSION_DENIED`.
