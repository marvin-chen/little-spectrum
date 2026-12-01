import Link from "next/link";
import { redirect } from "next/navigation";
import { PlainShell } from "@/components/shell/AppShell";
import { Wordmark } from "@/components/shell/Brand";
import { getCurrentUser } from "@/lib/auth";
import { safeNextPath } from "@/lib/paths";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { randomAvatar } from "@/lib/avatars";
import { ProfileForm } from "./ProfileForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Welcome" };

export default async function WelcomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  if (!isSupabaseConfigured()) redirect("/");
  const params = await searchParams;
  const next = safeNextPath(params.next, "/start");
  const editing = params.edit === "1";
  const user = await getCurrentUser();
  if (user && !editing) redirect(next);

  return (
    <PlainShell wide>
      <div className="flex flex-1 flex-col justify-center gap-8 py-6 lg:gap-10">
        <Wordmark />
        <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start lg:gap-x-14 lg:gap-y-6">
          <div className="lg:col-start-1">
            <h1 className="font-display text-title-1 font-bold text-ink lg:text-large-title">
              {editing ? "Update your look" : "Who's playing?"}
            </h1>
            <p className="mt-2 text-callout text-ink-2 lg:text-body">
              {editing
                ? "Change the name and avatar your friends see."
                : "Pick a name and an avatar. Your friends will see these in the garden."}
            </p>
          </div>

          <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:rounded-group lg:bg-surface lg:p-6 lg:shadow-card lg:ring-1 lg:ring-line">
            <ProfileForm
              next={next}
              initialName={user?.displayName ?? ""}
              initialAvatar={user?.avatar ?? randomAvatar()}
              submitLabel={editing ? "Save changes" : "Continue"}
            />
          </div>

          {!editing ? (
            <p className="text-footnote text-ink-3 lg:col-start-1">
              No email or password to start. Your gardens stay in this browser. Save a recovery code in Settings to get
              back in on a new phone. Without one, clearing browsing data loses them.{" "}
              <Link href={`/signin?next=${encodeURIComponent(next)}`} className="font-semibold text-tint">
                Already saved a code or kept an email? Sign in
              </Link>
            </p>
          ) : null}
        </div>
      </div>
    </PlainShell>
  );
}
