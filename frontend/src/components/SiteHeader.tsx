import { Link } from "react-router-dom";
import { Show, UserButton } from "@clerk/react";
import { buttonVariants } from "@/components/ui/button";
import { useMe } from "@/lib/hooks";
import { cn } from "@/lib/utils";

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2" data-testid="nav-logo-link">
      <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-brand to-brand-purple text-sm font-extrabold text-white">
        CM
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-base font-extrabold tracking-tight">CareerMitra</span>
        <span className="hidden text-[11px] font-medium text-muted-foreground sm:block">Your Smart Career Partner</span>
      </span>
    </Link>
  );
}

function SignedInLinks() {
  const { data: me } = useMe();
  return (
    <>
      <Link to="/dashboard" className={buttonVariants({ variant: "ghost", size: "sm" })} data-testid="nav-dashboard-link">
        Dashboard
      </Link>
      {me?.role === "admin" && (
        <Link to="/admin" className={buttonVariants({ variant: "ghost", size: "sm" })} data-testid="nav-admin-link">
          Admin
        </Link>
      )}
      <span data-testid="nav-user-button" className="ml-1 flex items-center">
        <UserButton />
      </span>
    </>
  );
}

export function SiteHeader({ landing = false }: { landing?: boolean }) {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Logo />
        {landing && (
          <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex">
            <a href="#features" className="transition-colors hover:text-foreground" data-testid="nav-features-link">Features</a>
            <a href="#how" className="transition-colors hover:text-foreground" data-testid="nav-how-link">How it works</a>
          </nav>
        )}
        <div className="flex items-center gap-1 sm:gap-2">
          <Show when="signed-out">
            <Link to="/sign-in" className={buttonVariants({ variant: "ghost", size: "sm" })} data-testid="nav-login-button">
              Login
            </Link>
            <Link to="/sign-up" className={cn(buttonVariants({ size: "sm" }), "px-3")} data-testid="nav-signup-button">
              Sign Up
            </Link>
          </Show>
          <Show when="signed-in">
            <SignedInLinks />
          </Show>
        </div>
      </div>
    </header>
  );
}
