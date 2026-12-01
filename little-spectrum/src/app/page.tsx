import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Flower2, Images, Sparkles } from "lucide-react";
import { LandingGardenPreview, LandingPetals } from "@/components/garden/LandingGardenPreview";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PlainShell } from "@/components/shell/AppShell";
import { Wordmark } from "@/components/shell/Brand";
import { getCurrentUser } from "@/lib/auth";
import { listGardens } from "@/lib/data/gardens";
import { DEMO_GARDEN, DEMO_GROWTH } from "@/lib/demo";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  if (isSupabaseConfigured()) {
    const user = await getCurrentUser();
    if (user) {
      const gardens = await listGardens(user.id);
      if (gardens.length === 0) redirect("/start");
      const last = (await cookies()).get("ls_garden")?.value;
      const target = gardens.find((g) => g.id === last) ?? gardens[0];
      redirect(`/g/${target.id}`);
    }
  }
  const configured = isSupabaseConfigured();

  return (
    <PlainShell wide>
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 z-0 h-[46vh]"
        style={{
          background:
            "linear-gradient(180deg, color-mix(in srgb, var(--color-blue-soft) 70%, transparent) 0%, transparent 100%)",
        }}
      />
      <LandingPetals />
      <div className="relative z-10 flex flex-1 flex-col justify-between gap-12 py-6 lg:py-10">
        <header className="flex items-center justify-between">
          <Wordmark />
          {configured ? (
            <Link
              href="/signin"
              transitionTypes={["nav-forward"]}
              className="pressable inline-flex h-10 items-center rounded-capsule px-4 text-callout font-semibold text-ink-2 hover:bg-fill hover:text-ink"
            >
              Sign in
            </Link>
          ) : null}
        </header>

        <div className="flex flex-col gap-10 lg:grid lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-center lg:gap-14">
          <div className="anim-rise flex flex-col gap-6">
            <div>
              <h1 className="font-display text-large-title font-bold lowercase text-ink lg:text-[3rem] lg:leading-[1.06] lg:tracking-[-0.03em]">
                A little color. A little closer.
              </h1>
              <p className="mt-4 max-w-md text-body text-ink-2">
                A private place for far-apart friends to play short games, swap moments from the day, and grow a garden
                together.
              </p>
            </div>
            {configured ? (
              <div className="flex flex-col items-start gap-3">
                <ButtonLink
                  href="/welcome"
                  size="lg"
                  transitionTypes={["nav-forward"]}
                  className="w-full sm:w-auto sm:px-8"
                >
                  Get started
                </ButtonLink>
                <p className="text-footnote text-ink-3">
                  No email needed. Your gardens live in this browser until you save a recovery code.
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-start gap-4">
                <ButtonLink
                  href="/demo"
                  size="lg"
                  transitionTypes={["nav-forward"]}
                  className="w-full sm:w-auto sm:px-8"
                >
                  Explore the demo garden
                </ButtonLink>
                <Card className="w-full p-4">
                  <p className="text-callout font-semibold">Demo mode</p>
                  <p className="mt-1 text-footnote text-ink-2">
                    No backend is configured, so this copy runs as a read-only sample. Add Supabase keys to{" "}
                    <code>.env.local</code> to play for real. The demo explains how.
                  </p>
                </Card>
              </div>
            )}
          </div>

          <LandingGardenPreview theme={DEMO_GARDEN.theme} items={DEMO_GROWTH.rewards} />
        </div>

        <ul
          className="anim-rise grid gap-6 border-t border-line pt-8 lg:grid-cols-3 lg:gap-8"
          style={{ "--i": 2 } as React.CSSProperties}
        >
          {[
            { Icon: Sparkles, title: "Six short games", body: "Play on your own time. Reveal together." },
            { Icon: Flower2, title: "A garden that grows", body: "Three moments a week unlock something new." },
            { Icon: Images, title: "Private memories", body: "Only the people in a round can see it." },
          ].map(({ Icon, title, body }) => (
            <li key={title} className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-control bg-fill text-ink-2">
                <Icon className="size-5" strokeWidth={1.6} aria-hidden />
              </span>
              <span>
                <span className="block text-body font-semibold text-ink">{title}</span>
                <span className="mt-0.5 block text-footnote text-ink-2">{body}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </PlainShell>
  );
}
