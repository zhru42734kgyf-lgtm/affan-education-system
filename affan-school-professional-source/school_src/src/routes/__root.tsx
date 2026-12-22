import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRoute,
} from "@tanstack/react-router";
import { useState } from "react";
import { BookOpenCheck, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { NotFoundPage } from "@/components/error-pages";
import { SchoolProvider, useSchool } from "@/lib/school-store";
import { supabaseReady } from "@/lib/supabase";

import "../styles.css";

const siteName = "Affan Education System";
const siteDescription =
  "Affan Education System ka online class register: students ki details aur roz ki hazri ek jagah.";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      {
        title: siteName,
      },
      {
        name: "description",
        content: siteDescription,
      },
      {
        property: "og:title",
        content: siteName,
      },
      {
        property: "og:description",
        content: siteDescription,
      },
      {
        property: "og:type",
        content: "website",
      },
      {
        name: "twitter:card",
        content: "summary_large_image",
      },
    ],
    links: [
      {
        rel: "icon",
        type: "image/svg+xml",
        href: "/favicon.svg",
      },
    ],
  }),
  shellComponent: RootDocument,
  component: RootComponent,
  notFoundComponent: NotFoundPage,
});

function RootComponent() {
  return (
    <SchoolProvider>
      <ProtectedApplication />
    </SchoolProvider>
  );
}

function ProtectedApplication() {
  const {
    status,
    user,
    error,
    passwordRecovery,
    signIn,
    signOut,
    sendPasswordReset,
    updatePassword,
    initializeSchool,
    refresh,
  } = useSchool();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [schoolName, setSchoolName] = useState("");
  const [fullName, setFullName] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [resetMode, setResetMode] = useState(false);

  async function submit(action: () => Promise<void>, success?: string) {
    setBusy(true);
    setMessage("");
    try {
      await action();
      if (success) setMessage(success);
    } catch (actionError) {
      setMessage(
        actionError instanceof Error
          ? actionError.message
          : "Request poori nahi hui. Dobara koshish karein.",
      );
    } finally {
      setBusy(false);
    }
  }

  if (passwordRecovery) {
    return (
      <main className="grid min-h-svh place-items-center bg-background px-4 py-8">
        <form
          className="w-full max-w-md space-y-4 rounded-xl border bg-card p-6 shadow-lg sm:p-8"
          onSubmit={(event) => {
            event.preventDefault();
            if (newPassword.length < 8) {
              setMessage("Password kam az kam 8 characters ka hona chahiye.");
              return;
            }
            if (newPassword !== confirmPassword) {
              setMessage("Dono passwords match nahi karte.");
              return;
            }
            void submit(() => updatePassword(newPassword));
          }}
        >
          <h1 className="text-2xl font-bold">Naya password set karein</h1>
          <p className="text-sm text-muted-foreground">
            Naya password kam az kam 8 characters ka rakhein.
          </p>
          <Label htmlFor="new-password">Naya password</Label>
          <Input
            id="new-password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
          />
          <Label htmlFor="confirm-password">Password dobara likhein</Label>
          <Input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
          />
          {message && (
            <p role="alert" className="text-sm text-destructive">
              {message}
            </p>
          )}
          <Button className="w-full" disabled={busy} type="submit">
            {busy ? "Password update ho raha hai..." : "Password update karein"}
          </Button>
        </form>
      </main>
    );
  }

  if (status === "loading") {
    return (
      <main className="grid min-h-svh place-items-center px-5">
        <div
          className="flex items-center gap-3 text-muted-foreground"
          role="status"
        >
          <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
          Account aur school data check ho raha hai...
        </div>
      </main>
    );
  }

  if (status === "ready") return <Outlet />;

  return (
    <main className="grid min-h-svh place-items-center bg-background px-4 py-8">
      <section className="w-full max-w-md rounded-xl border bg-card p-6 shadow-lg sm:p-8">
        <div className="flex items-center gap-3">
          <span className="grid size-12 place-items-center rounded-xl bg-primary text-primary-foreground">
            <BookOpenCheck aria-hidden="true" className="size-6" />
          </span>
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-primary">
              Affan Education System
            </p>
            <h1 className="text-2xl font-bold text-foreground">
              {status === "setup" && user
                ? "School setup"
                : !supabaseReady
                  ? "Database setup"
                  : resetMode
                    ? "Password reset"
                    : "Teacher login"}
            </h1>
          </div>
        </div>

        {!supabaseReady ? (
          <div className="mt-6 space-y-3 text-sm leading-6 text-muted-foreground">
            <p>
              Asli student records ke liye Supabase configuration zaroori hai.
              Abhi app data access nahi kar rahi.
            </p>
            <p>
              <code>VITE_SUPABASE_URL</code> aur{" "}
              <code>VITE_SUPABASE_ANON_KEY</code> ko Netlify environment
              variables mein set karke redeploy karein.
            </p>
            <p>
              Poore steps README ke “Supabase aur authentication setup” section
              mein hain.
            </p>
          </div>
        ) : status === "error" ? (
          <div className="mt-6 space-y-4">
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
            <div className="flex gap-3">
              <Button className="flex-1" onClick={() => void submit(refresh)}>
                Dobara koshish
              </Button>
              {user && (
                <Button variant="outline" onClick={() => void submit(signOut)}>
                  Sign out
                </Button>
              )}
            </div>
          </div>
        ) : status === "setup" && user ? (
          <form
            className="mt-6 space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              void submit(() => initializeSchool(schoolName, fullName));
            }}
          >
            <p className="text-sm text-muted-foreground">
              Is account ka school profile abhi bana hua nahi. Naya school set
              up hoga aur is account ko admin access milega. Yeh setup existing
              school mein join nahi karta.
            </p>
            <div className="space-y-1.5">
              <Label htmlFor="school-name">School ka naam</Label>
              <Input
                id="school-name"
                required
                minLength={2}
                maxLength={120}
                value={schoolName}
                onChange={(event) => setSchoolName(event.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="teacher-name">Aapka poora naam</Label>
              <Input
                id="teacher-name"
                required
                minLength={2}
                maxLength={120}
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
              />
            </div>
            {message && (
              <p role="alert" className="text-sm text-destructive">
                {message}
              </p>
            )}
            <Button className="w-full" disabled={busy} type="submit">
              {busy ? "School set up ho raha hai..." : "School setup karein"}
            </Button>
          </form>
        ) : (
          <form
            className="mt-6 space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              if (resetMode) {
                void submit(
                  () => sendPasswordReset(email),
                  "Agar yeh email account se match karta hai, reset link bhej diya gaya hai.",
                );
              } else {
                void submit(() => signIn(email, password));
              }
            }}
          >
            <p className="text-sm text-muted-foreground">
              School staff account se sign in karein. Students ka data protected
              hai.
            </p>
            <div className="space-y-1.5">
              <Label htmlFor="login-email">Email address</Label>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
            {!resetMode && (
              <div className="space-y-1.5">
                <Label htmlFor="login-password">Password</Label>
                <Input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </div>
            )}
            {message && (
              <p role="status" className="text-sm text-muted-foreground">
                {message}
              </p>
            )}
            <Button className="w-full" disabled={busy} type="submit">
              {busy
                ? "Please wait..."
                : resetMode
                  ? "Reset link bhejein"
                  : "Sign in"}
            </Button>
            <button
              type="button"
              className="w-full text-sm font-medium text-primary underline underline-offset-4"
              onClick={() => {
                setResetMode((active) => !active);
                setMessage("");
              }}
            >
              {resetMode ? "Login par wapas jayein" : "Password bhool gaye?"}
            </button>
            <p className="text-center text-xs text-muted-foreground">
              Staff accounts Supabase project admin banata hai. Public signup
              disabled hai.
            </p>
          </form>
        )}
      </section>
    </main>
  );
}

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hi-Latn">
      <head>
        <HeadContent />
      </head>
      <body>
        <TooltipProvider>{children}</TooltipProvider>
        <Toaster />
        <Scripts />
      </body>
    </html>
  );
}
