import { FileText, MessageSquare, Target } from "lucide-react";
import { ResumeResult } from "@/components/dashboard/ResumeAnalyzer";
import { MatchResultView } from "@/components/dashboard/JobMatcher";
import { FeedbackBox } from "@/components/dashboard/InterviewPrep";
import { formatDate } from "@/lib/hooks";
import type { History } from "@/lib/types";

function Section({ icon: Icon, title, count, children, testId }: { icon: typeof FileText; title: string; count: number; children: React.ReactNode; testId: string }) {
  return (
    <section className="space-y-3" data-testid={testId}>
      <h3 className="flex items-center gap-2 text-sm font-semibold">
        <Icon className="size-4 text-brand" /> {title} <span className="text-muted-foreground">({count})</span>
      </h3>
      {count === 0 ? <p className="text-sm text-muted-foreground">Nothing yet.</p> : <div className="space-y-2">{children}</div>}
    </section>
  );
}

function Row({ title, meta, badge, children, testId }: { title: string; meta: string; badge: string; children: React.ReactNode; testId: string }) {
  return (
    <details className="group rounded-xl border bg-card p-4 [&_summary::-webkit-details-marker]:hidden" data-testid={testId}>
      <summary className="flex cursor-pointer items-center justify-between gap-3">
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium">{title}</span>
          <span className="text-xs text-muted-foreground">{meta}</span>
        </span>
        <span className="shrink-0 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">{badge}</span>
      </summary>
      <div className="mt-4 border-t pt-4">{children}</div>
    </details>
  );
}

export default function HistoryList({ history }: { history: History }) {
  return (
    <div className="space-y-8">
      <Section icon={FileText} title="Resume analyses" count={history.resumes.length} testId="history-resumes">
        {history.resumes.map((r) => (
          <Row key={r.id} title={r.filename} meta={formatDate(r.created_at)} badge={`ATS ${r.ats_score}`} testId={`history-resume-${r.id}`}>
            <ResumeResult r={r} />
          </Row>
        ))}
      </Section>
      <Section icon={Target} title="Job matches" count={history.matches.length} testId="history-matches">
        {history.matches.map((m) => (
          <Row key={m.id} title={m.job_title} meta={`${m.resume_filename} · ${formatDate(m.created_at)}`} badge={`${m.match_percentage}% match`} testId={`history-match-${m.id}`}>
            <MatchResultView m={m} />
          </Row>
        ))}
      </Section>
      <Section icon={MessageSquare} title="Interview practice" count={history.interviews.length} testId="history-interviews">
        {history.interviews.map((s) => {
          const answered = s.feedback.filter(Boolean).length;
          return (
            <Row key={s.id} title={s.role} meta={formatDate(s.created_at)} badge={`${answered}/5 reviewed`} testId={`history-interview-${s.id}`}>
              <ol className="space-y-4">
                {s.questions.map((q, i) => (
                  <li key={i} className="space-y-2 text-sm">
                    <p className="font-medium"><span className="text-brand">Q{i + 1}.</span> {q}</p>
                    {s.answers[i] && <p className="whitespace-pre-wrap text-muted-foreground">{s.answers[i]}</p>}
                    {s.feedback[i] && <FeedbackBox f={s.feedback[i]!} index={i} />}
                  </li>
                ))}
              </ol>
            </Row>
          );
        })}
      </Section>
    </div>
  );
}
