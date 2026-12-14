import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ErrorNote } from "@/components/Results";
import { apiPost, errorMessage } from "@/lib/api";
import type { AnswerFeedback, InterviewSession } from "@/lib/types";

const ROLES = [
  "Software Engineer",
  "Frontend Developer",
  "Backend Developer",
  "Data Analyst",
  "Data Scientist",
  "Product Manager",
  "UI/UX Designer",
  "Digital Marketing Executive",
  "Business Development Executive",
  "HR Executive",
  "Customer Support Executive",
];
const CUSTOM = "__custom__";

export function FeedbackBox({ f, index }: { f: AnswerFeedback; index: number }) {
  return (
    <div className="space-y-1 rounded-lg bg-secondary/60 p-3 text-sm" data-testid={`interview-feedback-${index}`}>
      <p className="font-semibold text-secondary-foreground">Score: {f.score}/10</p>
      <p>{f.feedback}</p>
      {f.tip && <p className="text-muted-foreground"><strong>Tip:</strong> {f.tip}</p>}
    </div>
  );
}

export default function InterviewPrep() {
  const qc = useQueryClient();
  const [choice, setChoice] = useState("");
  const [custom, setCustom] = useState("");
  const [session, setSession] = useState<InterviewSession | null>(null);
  const [answers, setAnswers] = useState<string[]>(["", "", "", "", ""]);

  const role = (choice === CUSTOM ? custom : choice).trim();

  const generate = useMutation({
    mutationFn: () => apiPost<InterviewSession>("/interviews", { role }),
    onSuccess: (s) => {
      setSession(s);
      setAnswers(["", "", "", "", ""]);
      toast.success("5 interview questions ready");
      qc.invalidateQueries({ queryKey: ["history"] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const submit = useMutation({
    mutationFn: (id: string) => apiPost<InterviewSession>(`/interviews/${id}/answers`, { answers }),
    onSuccess: (s) => {
      setSession(s);
      toast.success("Feedback ready");
      qc.invalidateQueries({ queryKey: ["history"] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const hasAnswer = answers.some((a) => a.trim());

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Choose a job role</CardTitle>
          <CardDescription>AI generates five relevant questions for the role you pick.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1 space-y-2">
            <Label>Job role</Label>
            <Select value={choice} onValueChange={(v: string) => setChoice(v)}>
              <SelectTrigger className="h-11 w-full" data-testid="interview-role-select">
                <SelectValue placeholder="Select a role">{(v) => (v === CUSTOM ? "Other role" : (v as string) || "Select a role")}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {ROLES.map((r) => (
                  <SelectItem key={r} value={r} data-testid={`interview-role-option-${r.toLowerCase().replace(/[^a-z]+/g, "-")}`}>{r}</SelectItem>
                ))}
                <SelectItem value={CUSTOM} data-testid="interview-role-option-custom">Other role…</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {choice === CUSTOM && (
            <div className="flex-1 space-y-2">
              <Label htmlFor="custom-role">Your role</Label>
              <Input id="custom-role" className="h-11" value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="e.g. Cloud Architect" maxLength={100} data-testid="interview-custom-role-input" />
            </div>
          )}
          <Button className="h-11" disabled={role.length < 2 || generate.isPending} onClick={() => generate.mutate()} data-testid="interview-generate-button">
            {generate.isPending ? <><Loader2 className="animate-spin" /> Generating…</> : "Generate questions"}
          </Button>
        </CardContent>
        {generate.isError && <CardContent><ErrorNote message={errorMessage(generate.error)} testId="interview-error" /></CardContent>}
      </Card>

      {session && (
        <Card data-testid="interview-session">
          <CardHeader>
            <CardTitle>{session.role} interview</CardTitle>
            <CardDescription>Answer as many questions as you like, then submit for AI feedback.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {session.questions.map((q, i) => (
              <div key={i} className="space-y-2">
                <Label htmlFor={`answer-${i}`} className="leading-snug" data-testid={`interview-question-${i}`}>
                  <span className="mr-1 text-brand">Q{i + 1}.</span> {q}
                </Label>
                <Textarea
                  id={`answer-${i}`}
                  rows={4}
                  value={answers[i]}
                  onChange={(e) => setAnswers((prev) => prev.map((a, j) => (j === i ? e.target.value : a)))}
                  placeholder="Type your answer…"
                  maxLength={5000}
                  data-testid={`interview-answer-${i}`}
                />
                {session.feedback[i] && <FeedbackBox f={session.feedback[i]!} index={i} />}
              </div>
            ))}
            <Button className="h-11 w-full sm:w-auto" disabled={!hasAnswer || submit.isPending} onClick={() => submit.mutate(session.id)} data-testid="interview-submit-button">
              {submit.isPending ? <><Loader2 className="animate-spin" /> Reviewing answers…</> : "Submit answers for feedback"}
            </Button>
            {submit.isError && <ErrorNote message={errorMessage(submit.error)} testId="interview-submit-error" />}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
