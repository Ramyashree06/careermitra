import { SignIn, SignUp } from "@clerk/react";
import { Logo } from "@/components/SiteHeader";

type Mode = "sign-in" | "sign-up" | "admin";

const COPY: Record<Mode, string> = {
  "sign-in": "Welcome back. Log in to continue your career journey.",
  "sign-up": "Create your free account to start analyzing your resume.",
  admin: "Admin login — restricted to CareerMitra administrators.",
};

export default function AuthPage({ mode }: { mode: Mode }) {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-accent to-background">
      <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 lg:px-8">
        <Logo />
      </div>
      <main className="flex flex-1 flex-col items-center justify-center gap-5 px-4 pb-12">
        <p className="max-w-sm text-center text-sm text-muted-foreground" data-testid={`${mode}-page-copy`}>{COPY[mode]}</p>
        {mode === "sign-in" && <SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" withSignUp forceRedirectUrl="/dashboard" />}
        {mode === "sign-up" && <SignUp routing="path" path="/sign-up" signInUrl="/sign-in" forceRedirectUrl="/dashboard" />}
        {mode === "admin" && <SignIn routing="path" path="/admin/sign-in" forceRedirectUrl="/admin" />}
      </main>
    </div>
  );
}
