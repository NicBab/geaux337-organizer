import Link from "next/link";
import { ArrowLeft, LogIn, UserPlus, Mail, Facebook } from "lucide-react";
import { GoogleIcon } from "./GoogleIcon";

export function AuthEntry({ mode }: { mode: "login" | "register" }) {
  const register = mode === "register";
  const Icon = register ? UserPlus : LogIn;
  const button =
    "flex h-12 w-full items-center justify-center gap-2 rounded-md border border-border bg-background text-sm font-medium disabled:opacity-60";
  return (
    <div className="relative flex min-h-dvh items-center justify-center bg-background px-4 py-8 text-foreground">
      <Link
        href="/"
        className="absolute left-5 top-5 flex items-center gap-2 text-[13px] font-medium text-muted-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Organizer dashboard
      </Link>
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary">
            <Icon className="h-7 w-7 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">
            {register ? "Create your organizer account" : "Organizer sign in"}
          </h1>
          <p className="mt-2 text-muted-foreground">
            {register ? "Sign up to get started" : "Log in to your account"}
          </p>
        </div>
        <div className="space-y-3 rounded-2xl border border-border bg-card p-8 text-card-foreground shadow-sm">
          <button type="button" disabled className={button}>
            <GoogleIcon />
            Continue with Google
          </button>
          <button type="button" disabled className={button}>
            <Facebook className="h-5 w-5 text-blue-600" />
            Continue with Facebook
          </button>
          <button type="button" disabled className={button}>
            <Mail className="h-5 w-5" />
            Continue with email
          </button>
          <p
            role="status"
            className="pt-2 text-center text-xs leading-relaxed text-muted-foreground"
          >
            Account creation and social login will be enabled during Clerk
            integration.
          </p>
          <p className="pt-3 text-center text-sm text-muted-foreground">
            {register ? "Already have an account?" : "Don't have an account?"}{" "}
            <Link
              href={register ? "/login" : "/register"}
              className="font-medium text-primary hover:underline"
            >
              {register ? "Log in" : "Create one"}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
