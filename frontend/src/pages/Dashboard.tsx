import { Navigate } from "react-router-dom";
import { Show } from "@clerk/react";
import { useQuery } from "@tanstack/react-query";
import { FileText, History as HistoryIcon, MessageSquare, Target } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import ChatWidget from "@/components/ChatWidget";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import ResumeAnalyzer from "@/components/dashboard/ResumeAnalyzer";
import JobMatcher from "@/components/dashboard/JobMatcher";
import InterviewPrep from "@/components/dashboard/InterviewPrep";
import HistoryList from "@/components/dashboard/HistoryList";
import { apiGet } from "@/lib/api";
import { useMe } from "@/lib/hooks";
import type { History } from "@/lib/types";

const TABS = [
  { value: "analyzer", label: "Resume Analyzer", icon: FileText },
  { value: "matcher", label: "Job Matcher", icon: Target },
  { value: "interview", label: "Interview Prep", icon: MessageSquare },
  { value: "history", label: "History", icon: HistoryIcon },
];

function HistoryTab() {
  const q = useQuery({ queryKey: ["history"], queryFn: () => apiGet<History>("/history") });
  return (
    <Card>
      <CardContent className="pt-2">
        {q.isLoading ? (
          <p className="text-sm text-muted-foreground">Loading history…</p>
        ) : q.isError || !q.data ? (
          <p className="text-sm text-muted-foreground" data-testid="history-error">History is unavailable right now.</p>
        ) : (
          <HistoryList history={q.data} />
        )}
      </CardContent>
    </Card>
  );
}

function DashboardBody() {
  const { data: me } = useMe();
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl" data-testid="dashboard-greeting">
        Hi{me ? `, ${me.name}` : ""} 👋
      </h1>
      <p className="mt-1 text-muted-foreground">Pick a tool to work on your next career move.</p>
      <Tabs defaultValue="analyzer" className="mt-6">
        <TabsList className="grid w-full grid-cols-2 gap-1 bg-white p-1 ring-1 ring-border group-data-horizontal/tabs:h-auto sm:inline-flex sm:w-auto">
          {TABS.map((t) => (
            <TabsTrigger key={t.value} value={t.value} className="h-10 px-3 data-active:bg-brand data-active:text-white" data-testid={`${t.value}-tab`}>
              <t.icon className="size-4" /> {t.label}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="analyzer" className="mt-6"><ResumeAnalyzer /></TabsContent>
        <TabsContent value="matcher" className="mt-6"><JobMatcher /></TabsContent>
        <TabsContent value="interview" className="mt-6"><InterviewPrep /></TabsContent>
        <TabsContent value="history" className="mt-6"><HistoryTab /></TabsContent>
      </Tabs>
    </main>
  );
}

export default function Dashboard() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <Show when="signed-in"><DashboardBody /><ChatWidget /></Show>
      <Show when="signed-out"><Navigate to="/sign-in" replace /></Show>
    </div>
  );
}
