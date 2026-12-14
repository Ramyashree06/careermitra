"""Customer features: resume analyzer, job matcher, interview prep, history. Every record is owned by the caller."""

import io
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from pypdf import PdfReader
from starlette.concurrency import run_in_threadpool

from lib.ai import as_int, as_list, ask_json
from lib.auth import current_member
from lib.db import db
from models.career import (
    AnswerFeedback, History, InterviewAnswers, InterviewCreate, InterviewSession,
    MatchCreate, MatchResult, Me, ResumeAnalysis,
)

router = APIRouter()

MAX_PDF_BYTES = 5 * 1024 * 1024
MAX_AI_CHARS = 20000
NO_ID = {"_id": 0}


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _extract_pdf_text(data: bytes) -> str:
    reader = PdfReader(io.BytesIO(data))
    return "\n".join((page.extract_text() or "") for page in reader.pages).strip()


async def load_history(user_id: str) -> History:
    q = {"user_id": user_id}
    resumes = await db.resumes.find(q, {**NO_ID, "text": 0}).sort("created_at", -1).to_list(200)
    matches = await db.matches.find(q, {**NO_ID, "job_description": 0}).sort("created_at", -1).to_list(200)
    interviews = await db.interviews.find(q, NO_ID).sort("created_at", -1).to_list(200)
    return History(
        resumes=[ResumeAnalysis(**r) for r in resumes],
        matches=[MatchResult(**m) for m in matches],
        interviews=[InterviewSession(**i) for i in interviews],
    )


@router.get("/me", response_model=Me)
async def me(member: dict = Depends(current_member)):
    return Me(**member)


@router.post("/resumes", response_model=ResumeAnalysis)
async def analyze_resume(file: UploadFile = File(...), member: dict = Depends(current_member)):
    filename = file.filename or "resume.pdf"
    if not filename.lower().endswith(".pdf") and file.content_type != "application/pdf":
        raise HTTPException(status_code=400, detail="Please upload a PDF file.")
    data = await file.read()
    if not data:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")
    if len(data) > MAX_PDF_BYTES:
        raise HTTPException(status_code=400, detail="The PDF is larger than 5 MB.")
    try:
        text = await run_in_threadpool(_extract_pdf_text, data)
    except Exception:
        raise HTTPException(status_code=400, detail="This PDF could not be read. Please upload a valid PDF.")
    if len(text) < 50:
        raise HTTPException(status_code=422, detail="No readable text found in this PDF. Scanned images are not supported.")

    result = await ask_json(
        "You are an expert recruiter and ATS (applicant tracking system) specialist reviewing resumes.",
        "Analyze this resume. Return JSON with keys: "
        '"ats_score" (integer 0-100, how well it would parse and rank in an ATS), '
        '"summary" (2-3 sentence overall feedback), "strengths" (3-5 short strings), '
        '"weaknesses" (3-5 short strings), "improvements" (4-6 specific, actionable suggestions).\n\n'
        f"RESUME:\n{text[:MAX_AI_CHARS]}",
    )
    doc = {
        "id": str(uuid.uuid4()),
        "user_id": member["user_id"],
        "filename": filename,
        "text": text,
        "ats_score": as_int(result.get("ats_score"), 0, 100),
        "summary": str(result.get("summary", "")).strip(),
        "strengths": as_list(result.get("strengths")),
        "weaknesses": as_list(result.get("weaknesses")),
        "improvements": as_list(result.get("improvements")),
        "created_at": _now(),
    }
    await db.resumes.insert_one(dict(doc))
    return ResumeAnalysis(**doc)


@router.get("/resumes/latest", response_model=ResumeAnalysis | None)
async def latest_resume(member: dict = Depends(current_member)):
    doc = await db.resumes.find_one({"user_id": member["user_id"]}, {**NO_ID, "text": 0}, sort=[("created_at", -1)])
    return ResumeAnalysis(**doc) if doc else None


@router.post("/matches", response_model=MatchResult)
async def match_job(body: MatchCreate, member: dict = Depends(current_member)):
    resume = await db.resumes.find_one({"user_id": member["user_id"]}, NO_ID, sort=[("created_at", -1)])
    if not resume:
        raise HTTPException(status_code=400, detail="Upload a resume in Resume Analyzer first.")
    result = await ask_json(
        "You are an expert technical recruiter comparing a candidate's resume with a job description.",
        "Compare the resume with the job description. Return JSON with keys: "
        '"job_title" (short title inferred from the job description), '
        '"match_percentage" (integer 0-100), "matched_skills" (skills/requirements the resume shows), '
        '"missing_skills" (required skills/keywords absent from the resume), '
        '"suggestions" (3-5 specific ways to tailor the resume for this job).\n\n'
        f"RESUME:\n{resume['text'][:MAX_AI_CHARS]}\n\nJOB DESCRIPTION:\n{body.job_description}",
    )
    doc = {
        "id": str(uuid.uuid4()),
        "user_id": member["user_id"],
        "resume_filename": resume["filename"],
        "job_description": body.job_description,
        "job_title": str(result.get("job_title", "")).strip() or "Job",
        "match_percentage": as_int(result.get("match_percentage"), 0, 100),
        "matched_skills": as_list(result.get("matched_skills")),
        "missing_skills": as_list(result.get("missing_skills")),
        "suggestions": as_list(result.get("suggestions")),
        "created_at": _now(),
    }
    await db.matches.insert_one(dict(doc))
    return MatchResult(**doc)


@router.post("/interviews", response_model=InterviewSession)
async def create_interview(body: InterviewCreate, member: dict = Depends(current_member)):
    role = body.role.strip()
    result = await ask_json(
        "You are an experienced hiring manager preparing interview questions.",
        f'Write exactly 5 relevant interview questions for the job role "{role}", mixing technical/role-specific '
        'and behavioural questions. Return JSON: {"questions": ["...", "...", "...", "...", "..."]}',
    )
    questions = as_list(result.get("questions"))[:5]
    if len(questions) < 5:
        raise HTTPException(status_code=502, detail="The AI service returned incomplete questions. Please try again.")
    doc = {
        "id": str(uuid.uuid4()),
        "user_id": member["user_id"],
        "role": role,
        "questions": questions,
        "answers": ["", "", "", "", ""],
        "feedback": [None] * 5,
        "created_at": _now(),
    }
    await db.interviews.insert_one(dict(doc))
    return InterviewSession(**doc)


@router.post("/interviews/{interview_id}/answers", response_model=InterviewSession)
async def submit_answers(interview_id: str, body: InterviewAnswers, member: dict = Depends(current_member)):
    session = await db.interviews.find_one({"id": interview_id, "user_id": member["user_id"]}, NO_ID)
    if not session:
        raise HTTPException(status_code=404, detail="Interview session not found.")
    answers = [a.strip()[:5000] for a in body.answers]
    answered = [i for i, a in enumerate(answers) if a]
    if not answered:
        raise HTTPException(status_code=400, detail="Answer at least one question to get feedback.")
    qa = "\n\n".join(f"Q{i + 1}: {session['questions'][i]}\nA{i + 1}: {answers[i]}" for i in answered)
    result = await ask_json(
        "You are an experienced interviewer giving honest, constructive feedback to a candidate.",
        f'The candidate is interviewing for "{session["role"]}". Evaluate each answer below. Return JSON: '
        '{"feedback": [{"question": <question number>, "score": <integer 1-10>, '
        '"feedback": "<2-3 sentences on what was good and what was missing>", "tip": "<one concrete tip>"}]}\n\n'
        + qa,
    )
    items = [it for it in (result.get("feedback") or []) if isinstance(it, dict)]
    by_q = {as_int(it.get("question"), 0, 99) - 1: it for it in items}
    feedback: list[dict | None] = [None] * 5
    for pos, i in enumerate(answered):
        # Prefer the question number the AI echoed; fall back to response order.
        item = by_q.get(i) or (items[pos] if pos < len(items) else None)
        if item:
            feedback[i] = AnswerFeedback(
                score=as_int(item.get("score"), 1, 10),
                feedback=str(item.get("feedback", "")).strip(),
                tip=str(item.get("tip", "")).strip(),
            ).model_dump()
    if not any(feedback):
        raise HTTPException(status_code=502, detail="The AI service returned no feedback. Please try again.")
    await db.interviews.update_one(
        {"id": interview_id, "user_id": member["user_id"]},
        {"$set": {"answers": answers, "feedback": feedback}},
    )
    return InterviewSession(**{**session, "answers": answers, "feedback": feedback})


@router.get("/history", response_model=History)
async def history(member: dict = Depends(current_member)):
    return await load_history(member["user_id"])
