import { Link } from "react-router-dom";
import { Show } from "@clerk/react";
import { ArrowRight, FileText, MessageSquare, ShieldCheck, Target } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import ChatWidget from "@/components/ChatWidget";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const FEATURES = [
  {
    icon: FileText,
    title: "Resume Analyzer",
    text: "Upload your PDF resume and get an ATS compatibility score, honest AI feedback and clear suggestions to improve it.",
  },
  {
    icon: Target,
    title: "Job Matcher",
    text: "Paste any job description to see your matching percentage and the exact skills missing from your resume.",
  },
  {
    icon: MessageSquare,
    title: "Interview Preparation",
    text: "Pick a job role, practise five AI-generated interview questions and get feedback on every answer you write.",
  },
];

const STEPS = [
  "Create a free account in under a minute.",
  "Upload your resume and review the AI feedback.",
  "Match it against jobs and practise interviews.",
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">
      <SiteHeader landing />

      <main>
        <section className="bg-gradient-to-b from-accent to-white">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-2 lg:px-8">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
                AI-powered career toolkit
              </span>
              <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-[#1E3A8A] sm:text-5xl" data-testid="hero-heading">
                Your Next Career Move Starts Here.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg" data-testid="hero-intro">
                CareerMitra is your smart career partner. Get your resume scored for applicant tracking systems, see how well you fit a job, and walk into interviews prepared.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Show when="signed-out">
                  <Link to="/sign-up" className={cn(buttonVariants({ size: "lg" }), "h-12 px-6")} data-testid="hero-signup-button">
                    Sign Up Free <ArrowRight />
                  </Link>
                  <Link to="/sign-in" className={cn(buttonVariants({ size: "lg", variant: "outline" }), "h-12 bg-white px-6")} data-testid="hero-login-button">
                    Login
                  </Link>
                </Show>
                <Show when="signed-in">
                  <Link to="/dashboard" className={cn(buttonVariants({ size: "lg" }), "h-12 px-6")} data-testid="hero-dashboard-button">
                    Go to Dashboard <ArrowRight />
                  </Link>
                </Show>
              </div>
            </div>
            <div className="relative hidden lg:block">
              <img
                src="https://images.unsplash.com/photo-1758518730380-04c8e0d57b68?crop=entropy&cs=srgb&fm=jpg&q=80&w=1200"
                alt="Candidate in a job interview"
                className="aspect-[4/3] w-full rounded-3xl object-cover shadow-xl ring-1 ring-border"
              />
              <div className="absolute -bottom-6 -left-6 rounded-2xl bg-white p-4 shadow-lg ring-1 ring-border">
                <p className="text-xs font-medium text-muted-foreground">Powered by</p>
                <p className="text-sm font-bold text-brand-purple">Claude AI analysis</p>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Everything you need to land the job</h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">Three focused tools, one simple dashboard.</p>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {FEATURES.map((f, i) => (
              <div key={f.title} className="rounded-2xl border bg-white p-6 transition-shadow hover:shadow-md" data-testid={`feature-card-${i}`}>
                <span className={cn("grid size-11 place-items-center rounded-xl text-white", i === 1 ? "bg-brand-purple" : "bg-brand")}>
                  <f.icon className="size-5" />
                </span>
                <h3 className="mt-5 text-lg font-bold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="how" className="scroll-mt-20 bg-accent">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 sm:px-6 md:grid-cols-2 lg:px-8">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">How it works</h2>
              <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                <ShieldCheck className="size-4 text-brand" /> Your resumes and results are private to your account.
              </p>
            </div>
            <ol className="space-y-4">
              {STEPS.map((s, i) => (
                <li key={s} className="flex items-center gap-4 rounded-xl bg-white p-4 shadow-sm">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-sm font-bold text-white">{i + 1}</span>
                  <span className="text-sm font-medium">{s}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto max-w-6xl px-4 py-6 text-sm text-muted-foreground sm:px-6 lg:px-8">
          © {new Date().getFullYear()} CareerMitra – Your Smart Career Partner
        </div>
      </footer>
      <ChatWidget />
    </div>
  );
}
