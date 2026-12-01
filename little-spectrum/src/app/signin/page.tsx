import Link from "next/link";
import { redirect } from "next/navigation";
import { PlainShell } from "@/components/shell/AppShell";
import { Wordmark } from "@/components/shell/Brand";
import { getCurrentUser } from "@/lib/auth";
import { safeNextPath } from "@/lib/paths";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { RecoveryCodeForm } from "./RecoveryCodeForm";
import { SignInForm } from "./SignInForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sign in" };

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  if (!isSupabaseConfigured()) redirect("/");
  const params = await searchParams;
  const next = safeNextPath(params.next, "/");
  const user = await getCurrentUser();
  if (user && !user.isAnonymous) redirect(next);
  const emailSignIn = process.env.EMAIL_SIGN_IN_ENABLED === "1";

  return (
    <PlainShell narrow>
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[40vh]"
        style={{
          background:
            "linear-gradient(180deg, color-mix(in srgb, var(--color-blue-soft) 55%, transparent) 0%, transparent 100%)",
        }}
      />
      <div className="flex flex-1 flex-col justify-center gap-6 py-8">
        <Wordmark />
        <div className="anim-rise">
          <h1 className="font-display text-large-title font-bold text-ink">Welcome back</h1>
          <p className="mt-2 text-callout text-ink-2">
            {emailSignIn
              ? "Enter the email you attached to your account and we will send a sign-in link. Your gardens come with it."
              : "Sign back in to your gardens with the recovery code you saved in Settings."}
          </p>
        </div>

        <div
          className="anim-rise flex flex-col gap-6 rounded-group bg-surface p-6 shadow-card ring-1 ring-line"
          style={{ "--i": 1 } as React.CSSProperties}
        >
          {emailSignIn ? (
            <SignInForm
              next={next}
              initialError={
                params.error === "link" ? "That link has expired or was already used. Request a new one." : undefined
              }
            />
          ) : null}
          <div className={emailSignIn ? "flex flex-col gap-4 border-t border-line pt-6" : "flex flex-col gap-4"}>
            <div>
              <p className="text-title-3 font-semibold">Have a recovery code?</p>
              <p className="mt-1 text-callout text-ink-2">
                Enter it to open your gardens on this device. This replaces any guest gardens already on it.
              </p>
            </div>
            <RecoveryCodeForm next={next} />
          </div>
        </div>

        <p className="text-center text-footnote text-ink-3">
          New here?{" "}
          <Link href="/welcome" transitionTypes={["nav-forward"]} className="font-semibold text-tint">
            Start as a guest
          </Link>
          , no email needed.
        </p>
      </div>
    </PlainShell>
  );
}
