# Issue Ledger

Severity definitions: **critical** = security/data-loss risk; **high** = core flow unusable or materially unsafe; **medium** = degraded behavior or maintainability; **low** = polish.

## Backend

| ID | Severity | Effort | Issue |
|---|---|---|---|
| BE-01 | Critical | Low | Public registration accepts a `role` value and maps `ADMIN` to an admin account. **Fixed:** registration now has a dedicated schema and ignores client role; all public users are non-admin. |
| BE-02 | Critical | Low | Product create/update/buy routes do not consistently require an authenticated admin for mutations. **Fixed:** create/update routes now enforce `user.admin`; buy remains customer authentication. |
| BE-03 | High | Low | Refund route calls `user.get("role")` on a `User` model, causing refunds to fail with a runtime attribute error. **Fixed:** refund now checks `user.admin`. |
| BE-04 | High | Medium | Google callback stores a Google access token where application JWT/auth cookies should be issued. |
| BE-05 | High | Low | JWT lifetime is 3000 minutes, and password defaults are weak/hard-coded. |
| BE-06 | High | Low | Docker and database configuration commit a database password and admin credentials/default secret. |
| BE-07 | High | Medium | Order creation and stock decrements are not locked atomically, allowing overselling under concurrency. |
| BE-08 | Medium | Low | `echo=True` SQL logging is enabled in all environments and can expose sensitive query data/performance noise. |
| BE-09 | Medium | Low | Product creation/update lacks consistent positive price and non-negative stock constraints. |
| BE-10 | Medium | Low | `ProductService.add_product` can reference an uninitialized `category` variable for a missing/nullable category. |
| BE-11 | Medium | Low | Routes use `dict` request bodies, print payloads/user objects/tokens, and lack consistent Pydantic/error handling. |
| BE-12 | Medium | Medium | There is no conventional pytest suite; only manual `.http` workflows exist. |
| BE-13 | Medium | Medium | Cart items and order items cause repeated product queries and N+1 database access. |
| BE-14 | Medium | Low | CORS is restricted to a hard-coded localhost origin and has no environment override. |
| BE-15 | Medium | Low | Cookie configuration is always `secure=False` and is not environment-aware. |
| BE-16 | Low | Low | Passlib configuration contains a misspelled `bcrype__min_rounds` option and unused imports/dead fields exist. |

## Frontend/UI

| ID | Severity | Effort | Issue |
|---|---|---|---|
| UI-01 | High | Low | Cart server action calls async `getSessionToken()` without awaiting it, so token handling may break. **Fixed.** |
| UI-02 | High | Low | Checkout double-enforces Stripe configuration inconsistently and card confirmation can run after order placement. |
| UI-03 | Medium | Low | Login, register, and admin fields do not consistently associate labels with controls. |
| UI-04 | Medium | Medium | Navigation is a multi-link desktop row with no dedicated mobile menu, risking overflow. |
| UI-05 | Medium | Low | Order status chips use pale text on pale backgrounds and may fail contrast checks. |
| UI-06 | Medium | Low | Minus quantity is disabled at 1 instead of offering remove behavior; out-of-stock products can still show add buttons. **Fixed:** minus at 1 removes the line and add buttons disable for unavailable stock. |
| UI-07 | Medium | Medium | Catalog has no working search or category filter, despite the project goal. **Fixed:** product API now accepts search/category query parameters and the catalog UI provides both controls. |
| UI-08 | Medium | Medium | Cart fetches every product individually; catalog and detail pages silently hide backend failures as empty states. |
| UI-09 | Medium | Low | Admin pages rely on cookie-derived user data for UI gating but do not consistently render loading/error states. |
| UI-10 | Low | Low | Category chips are non-interactive spans and collections are display cards with no navigation. |
| UI-11 | Low | Low | Toasts are not announced or exposed as live regions for assistive technology. |
| UI-12 | Low | Low | Several iconless buttons lack explicit accessible names and keyboard focus styles are inconsistent. |

## Engineering Hygiene

| ID | Severity | Effort | Issue |
|---|---|---|---|
| EH-01 | High | Medium | No CI workflow exists. |
| EH-02 | High | Low | No root README, `PROJECT_UNDERSTANDING.md`, issue/progress/roadmap docs, or `.env.example` files exist. |
| EH-03 | Medium | Medium | Frontend build/lint scripts and dependencies are incomplete; baseline build cannot find Next dependencies. **In progress:** lint script now uses TypeScript and Stripe dependencies are upgraded. |
| EH-04 | Medium | Low | No test dependencies or test-runner configuration exist in backend or frontend. **Fixed for backend:** pytest and focused tests added. |
| EH-05 | Medium | Low | Duplicate Passlib dependency and placeholder `description` metadata are present in backend packaging. |
| EH-06 | Medium | Low | Frontend uses `as any` for order status and `as any`/casts in category response handling. |
| EH-07 | Low | Low | Backend and frontend READMEs are framework boilerplate or incomplete, not repository onboarding. |
| EH-08 | High | Medium | Frontend is pinned to Next.js 15.3.3, which npm identified as containing a known security vulnerability. The upgrade to a patched 15.x release remains unresolved pending an approved dependency change. |
