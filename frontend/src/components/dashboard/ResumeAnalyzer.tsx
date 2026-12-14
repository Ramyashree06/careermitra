import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FileText, Loader2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorNote, ResultList, ScoreMeter } from "@/components/Results";
import { apiGet, apiUpload, errorMessage } from "@/lib/api";
import { formatDate } from "@/lib/hooks";
import type { ResumeAnalysis } from "@/lib/types";

export function ResumeResult({ r }: { r: ResumeAnalysis }) {
  return (
    <div className="space-y-5" data-testid="resume-result">
      <ScoreMeter value={r.ats_score} label="ATS compatibility score" testId="ats-score-display" />
      <p className="text-sm leading-relaxed" data-testid="resume-summary">{r.summary}</p>
      <div className="grid gap-5 md:grid-cols-2">
        <ResultList title="Strengths" items={r.strengths} tone="good" testId="resume-strengths" />
        <ResultList title="Weaknesses" items={r.weaknesses} tone="bad" testId="resume-weaknesses" />
      </div>
      <ResultList title="Suggested improvements" items={r.improvements} tone="tip" testId="resume-improvements" />
    </div>
  );
}

export default function ResumeAnalyzer() {
  const qc = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const latest = useQuery({ queryKey: ["resume-latest"], queryFn: () => apiGet<ResumeAnalysis | null>("/resumes/latest") });

  const analyze = useMutation({
    mutationFn: (f: File) => {
      const form = new FormData();
      form.append("file", f);
      return apiUpload<ResumeAnalysis>("/resumes", form);
    },
    onSuccess: () => {
      toast.success("Resume analyzed");
      setFile(null);
      if (inputRef.current) inputRef.current.value = "";
      qc.invalidateQueries({ queryKey: ["resume-latest"] });
      qc.invalidateQueries({ queryKey: ["history"] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const pick = (f: File | undefined) => {
    if (!f) return;
    if (!f.name.toLowerCase().endsWith(".pdf")) {
      toast.error("Please choose a PDF file.");
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      toast.error("The PDF must be 5 MB or smaller.");
      return;
    }
    setFile(f);
  };

  const shown = analyze.data ?? (latest.isError ? null : latest.data);

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Upload your resume</CardTitle>
          <CardDescription>PDF only, up to 5 MB. We extract the text and score it with AI.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <label
            htmlFor="resume-file"
            className="flex min-h-40 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-blue-200 bg-accent/60 p-6 text-center transition-colors hover:border-brand"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              pick(e.dataTransfer.files[0]);
            }}
            data-testid="resume-dropzone"
          >
            <UploadCloud className="size-8 text-brand" />
            <span className="text-sm font-medium">Click to choose or drop a PDF</span>
            {file && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground" data-testid="resume-selected-file">
                <FileText className="size-3.5" /> {file.name}
              </span>
            )}
          </label>
          <input
            id="resume-file"
            ref={inputRef}
            type="file"
            accept="application/pdf,.pdf"
            className="sr-only"
            onChange={(e) => pick(e.target.files?.[0])}
            data-testid="resume-file-input"
          />
          <Button
            className="h-11 w-full"
            disabled={!file || analyze.isPending}
            onClick={() => file && analyze.mutate(file)}
            data-testid="resume-analyze-button"
          >
            {analyze.isPending ? <><Loader2 className="animate-spin" /> Analyzing…</> : "Analyze resume"}
          </Button>
          {analyze.isError && <ErrorNote message={errorMessage(analyze.error)} testId="resume-error" />}
        </CardContent>
      </Card>

      <Card className="lg:col-span-3">
        <CardHeader>
          <CardTitle>AI feedback</CardTitle>
          <CardDescription data-testid="resume-result-file">
            {shown ? `${shown.filename} · ${formatDate(shown.created_at)}` : "Your analysis will appear here."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {analyze.isPending ? (
            <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" /> Reading your resume — this takes about 20 seconds.</p>
          ) : shown ? (
            <ResumeResult r={shown} />
          ) : (
            <p className="text-sm text-muted-foreground" data-testid="resume-empty">No resume analyzed yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
