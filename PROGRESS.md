# Progress

## 2026-12-19
- Completed initial repository audit and created this progress record.
- Created `PROJECT_UNDERSTANDING.md` and `ISSUES.md`.
- Closed BE-01, BE-02, BE-03, UI-01, UI-06, and UI-07.
- Added focused backend tests, backend pytest configuration, `.env.example` files, and root README setup guidance.
- Added catalog search/category filtering and improved form labels, stock behavior, status contrast, and toast announcements.
- API behavior change: `/v1/auth/register` no longer honors a client-supplied `role`; public registrations are always customer accounts. This closes the public admin-escalation path. Admin creation remains through configured bootstrap/admin provisioning.
