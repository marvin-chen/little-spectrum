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
    <PlainShell wide>
      <div className="flex flex-1 flex-col justify-center gap-8 py-6 lg:gap-10">
        <Wordmark />
        <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start lg:gap-x-14 lg:gap-y-6">
          <div className="anim-rise lg:col-start-1">
            <h1 className="font-display text-large-title font-bold text-ink">Welcome back</h1>
            <p className="mt-2 text-callout text-ink-2 lg:text-body">
              {emailSignIn
                ? "Enter the email you attached to your account and we will send a sign-in link. Your gardens come with it."
                : "Sign back in to your gardens with the recovery code you saved in Settings."}
            </p>
          </div>

          <div className="flex flex-col gap-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:rounded-group lg:bg-surface lg:p-6 lg:shadow-card lg:ring-1 lg:ring-line">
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

          <p className="text-footnote text-ink-3 lg:col-start-1">
            New here?{" "}
            <Link href="/welcome" className="font-semibold text-tint">
              Start as a guest
            </Link>
            , no email needed.
          </p>
        </div>
      </div>
    </PlainShell>
  );
}
