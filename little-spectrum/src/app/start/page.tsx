import Link from "next/link";
import { ChevronRight, Users } from "lucide-react";
import { PlainShell } from "@/components/shell/AppShell";
import { Wordmark } from "@/components/shell/Brand";
import { Avatar } from "@/components/ui/Avatar";
import { Group, RowLink, SectionLabel } from "@/components/ui/Card";
import { requireUser } from "@/lib/auth";
import { listGardens } from "@/lib/data/gardens";
import { CreateGardenForm } from "./CreateGardenForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Start a garden" };

export default async function StartPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const user = await requireUser("/start");
  const params = await searchParams;
  const gardens = await listGardens(user.id);

  return (
    <PlainShell wide>
      <div className="flex flex-1 flex-col justify-center gap-8 py-6 lg:gap-10">
        <div className="flex items-center justify-between">
          <Wordmark />
          <Link
            href="/welcome?edit=1&next=%2Fstart"
            className="pressable flex items-center gap-2 rounded-capsule py-1 pr-1 pl-3 text-callout font-semibold text-ink-2 hover:bg-fill"
          >
            {user.displayName}
            <Avatar avatar={user.avatar} name={user.displayName} size="sm" />
          </Link>
        </div>

        {params.missing ? (
          <p role="status" className="rounded-row bg-amber-soft px-4 py-3 text-callout text-amber-ink">
            That garden is not one you are part of. Ask for a fresh invite link or start your own.
          </p>
        ) : null}

        <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start lg:gap-x-14 lg:gap-y-6">
          <div className="flex flex-col gap-6 lg:col-start-1">
            <div>
              <h1 className="font-display text-title-1 font-bold text-ink lg:text-large-title">
                {gardens.length > 0 ? "Start another garden" : "Plant a garden"}
              </h1>
              <p className="mt-2 text-callout text-ink-2 lg:text-body">
                A garden is a private space for the people in it. You can invite friends with a link right after.
              </p>
            </div>

            {gardens.length > 0 ? (
              <section>
                <SectionLabel>Your gardens</SectionLabel>
                <Group>
                  {gardens.map((g) => (
                    <RowLink
                      key={g.id}
                      href={`/g/${g.id}`}
                      icon={<Users className="size-5 text-ink-2" strokeWidth={1.6} aria-hidden />}
                      label={g.name}
                      detail={`${g.memberCount} of ${g.capacity} ${g.capacity === 2 ? "spots" : "friends"}`}
                    />
                  ))}
                </Group>
              </section>
            ) : null}
          </div>

          <section className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:rounded-group lg:bg-surface lg:p-6 lg:shadow-card lg:ring-1 lg:ring-line">
            <CreateGardenForm />
          </section>

          <p className="flex items-center gap-1 text-footnote text-ink-3 lg:col-start-1">
            Got an invite link? Just open it.
            <ChevronRight className="size-4" strokeWidth={1.6} aria-hidden />
          </p>
        </div>
      </div>
    </PlainShell>
  );
}
