import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ErrorNote, ResultList, ScoreMeter, SkillPills } from "@/components/Results";
import { apiGet, apiPost, errorMessage } from "@/lib/api";
import type { MatchResult, ResumeAnalysis } from "@/lib/types";

export function MatchResultView({ m }: { m: MatchResult }) {
  return (
    <div className="space-y-5" data-testid="match-result">
      <ScoreMeter value={m.match_percentage} label={`Match for ${m.job_title}`} testId="match-percentage-display" />
      <div>
        <h4 className="mb-2 text-sm font-semibold">Missing skills</h4>
        <SkillPills items={m.missing_skills} tone="bad" testId="match-missing-skills" />
      </div>
      <div>
        <h4 className="mb-2 text-sm font-semibold">Matched skills</h4>
        <SkillPills items={m.matched_skills} tone="good" testId="match-matched-skills" />
      </div>
      <ResultList title="How to improve your match" items={m.suggestions} tone="tip" testId="match-suggestions" />
    </div>
  );
}

export default function JobMatcher() {
  const qc = useQueryClient();
  const [jd, setJd] = useState("");
  const latest = useQuery({ queryKey: ["resume-latest"], queryFn: () => apiGet<ResumeAnalysis | null>("/resumes/latest") });
  const resume = latest.isError ? null : latest.data;

  const match = useMutation({
    mutationFn: () => apiPost<MatchResult>("/matches", { job_description: jd.trim() }),
    onSuccess: () => {
      toast.success("Job match calculated");
      qc.invalidateQueries({ queryKey: ["history"] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const tooShort = jd.trim().length < 50;

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Paste a job description</CardTitle>
          <CardDescription>We compare it with your latest uploaded resume.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2 rounded-lg bg-muted p-3 text-sm" data-testid="match-resume-info">
            <FileText className="size-4 shrink-0 text-brand" />
            {latest.isLoading ? "Checking your resume…" : resume ? (
              <span>Comparing with <strong>{resume.filename}</strong></span>
            ) : (
              <span className="text-muted-foreground">No resume yet — upload one in Resume Analyzer first.</span>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="jd">Job description</Label>
            <Textarea
              id="jd"
              rows={10}
              value={jd}
              onChange={(e) => setJd(e.target.value)}
              placeholder="Paste the full job description here (at least 50 characters)…"
              maxLength={15000}
              data-testid="match-jd-textarea"
            />
          </div>
          <Button
            className="h-11 w-full"
            disabled={!resume || tooShort || match.isPending}
            onClick={() => match.mutate()}
            data-testid="match-calculate-button"
          >
            {match.isPending ? <><Loader2 className="animate-spin" /> Comparing…</> : "Check match"}
          </Button>
          {match.isError && <ErrorNote message={errorMessage(match.error)} testId="match-error" />}
        </CardContent>
      </Card>

      <Card className="lg:col-span-3">
        <CardHeader>
          <CardTitle>Match result</CardTitle>
          <CardDescription>Matching percentage, missing skills and tailoring tips.</CardDescription>
        </CardHeader>
        <CardContent>
          {match.isPending ? (
            <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" /> Comparing your resume with the job…</p>
          ) : match.data ? (
            <MatchResultView m={match.data} />
          ) : (
            <p className="text-sm text-muted-foreground" data-testid="match-empty">Your result will appear here.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
