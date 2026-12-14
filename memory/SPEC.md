# CareerMitra – SPEC

AI career toolkit: public landing, customer dashboard (Resume Analyzer, Job Matcher, Interview Prep, History), admin dashboard.

## Auth
- Emergent-managed Clerk, email + password. Pages: `/sign-in`, `/sign-up` (→ `/dashboard`), separate admin login `/admin/sign-in` (→ `/admin`).
- Frontend sends `Authorization: Bearer <Clerk token>` via `lib/api.ts` (AuthBridge registers getter).
- Roles: `admin` | `member` (code list in `backend/lib/auth.py`). Role stored in `users` collection; first-sign-in admin if verified email in `ADMIN_EMAIL` (ramyashree.ramya147@gmail.com). Admin routes guarded by `require_role("admin")` → 403 for members.

## Data (Mongo)
- users: user_id, name, email, role, env, created_at (ISO str)
- resumes: id, user_id, filename, text, ats_score, summary, strengths[], weaknesses[], improvements[], created_at
- matches: id, user_id, resume_filename, job_description, job_title, match_percentage, matched_skills[], missing_skills[], suggestions[], created_at
- interviews: id, user_id, role, questions[5], answers[5], feedback[5] (null | {score 1-10, feedback, tip}), created_at

## API (/api)
- GET /me · POST /resumes (multipart `file`, PDF ≤5MB; pypdf extraction; 400/422 on bad PDF) · GET /resumes/latest
- POST /matches {job_description ≥50 chars} – uses latest resume, 400 if none
- POST /interviews {role} → 5 questions · POST /interviews/{id}/answers {answers: [5 strings]} → feedback for non-empty answers (404 if not owner)
- GET /history · Admin: GET /admin/stats, /admin/users, /admin/users/{user_id}
- POST /chat {messages: [{role: user|assistant, content}] 1-40} → SSE stream (`data: {"delta"}` … `{"done":true}` or `{"error"}`). Signed-in only (401 otherwise). Personalised with the user's latest resume analysis, job match and interview. Nothing stored (fresh chat every page load).

## CareerMitra Assistant (chatbot)
- Floating button (bottom-right) on Landing and Dashboard (`components/ChatWidget.tsx`). Signed-out visitors see a login/sign-up prompt in the panel. Closing the panel keeps the conversation; reloading resets it.
- AI: Claude Sonnet 5.5 (`claude-sonnet-5-5`) via EMERGENT_LLM_KEY, JSON output; failures → 502 with message.

## Test assets
- Sample PDF: /app/tests/fixtures/sample_resume.pdf
