from typing import List, Optional

from pydantic import BaseModel, Field


class Me(BaseModel):
    user_id: str
    name: str
    email: str
    role: str
    created_at: str


class ResumeAnalysis(BaseModel):
    id: str
    filename: str
    ats_score: int
    summary: str
    strengths: List[str]
    weaknesses: List[str]
    improvements: List[str]
    created_at: str


class MatchCreate(BaseModel):
    job_description: str = Field(min_length=50, max_length=15000)


class MatchResult(BaseModel):
    id: str
    resume_filename: str
    job_title: str
    match_percentage: int
    matched_skills: List[str]
    missing_skills: List[str]
    suggestions: List[str]
    created_at: str


class InterviewCreate(BaseModel):
    role: str = Field(min_length=2, max_length=100)


class InterviewAnswers(BaseModel):
    answers: List[str] = Field(min_length=5, max_length=5)


class AnswerFeedback(BaseModel):
    score: int
    feedback: str
    tip: str


class InterviewSession(BaseModel):
    id: str
    role: str
    questions: List[str]
    answers: List[str]
    feedback: List[Optional[AnswerFeedback]]
    created_at: str


class History(BaseModel):
    resumes: List[ResumeAnalysis]
    matches: List[MatchResult]
    interviews: List[InterviewSession]


class AdminStats(BaseModel):
    total_users: int
    total_resumes: int
    total_matches: int


class AdminUser(BaseModel):
    user_id: str
    name: str
    email: str
    role: str
    created_at: str


class AdminUserDetail(BaseModel):
    profile: AdminUser
    history: History
