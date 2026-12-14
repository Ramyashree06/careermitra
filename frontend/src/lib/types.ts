// Hand-written mirrors of backend/models/career.py — keep in sync.
export interface Me {
  user_id: string;
  name: string;
  email: string;
  role: string;
  created_at: string;
}

export interface ResumeAnalysis {
  id: string;
  filename: string;
  ats_score: number;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  improvements: string[];
  created_at: string;
}

export interface MatchResult {
  id: string;
  resume_filename: string;
  job_title: string;
  match_percentage: number;
  matched_skills: string[];
  missing_skills: string[];
  suggestions: string[];
  created_at: string;
}

export interface AnswerFeedback {
  score: number;
  feedback: string;
  tip: string;
}

export interface InterviewSession {
  id: string;
  role: string;
  questions: string[];
  answers: string[];
  feedback: (AnswerFeedback | null)[];
  created_at: string;
}

export interface History {
  resumes: ResumeAnalysis[];
  matches: MatchResult[];
  interviews: InterviewSession[];
}

export interface AdminStats {
  total_users: number;
  total_resumes: number;
  total_matches: number;
}

export interface AdminUser {
  user_id: string;
  name: string;
  email: string;
  role: string;
  created_at: string;
}

export interface AdminUserDetail {
  profile: AdminUser;
  history: History;
}

// Mirrors backend/routers/chat.py ChatMessage
export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}
