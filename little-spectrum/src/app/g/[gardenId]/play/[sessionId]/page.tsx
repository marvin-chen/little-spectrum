import { GamePlay } from "@/components/games/GamePlay";
import { ProductionGameActions } from "@/components/games/ProductionGameActions";
import { notFound } from "next/navigation";
import { SessionFrame } from "@/components/session/SessionFrame";
import { ShareButton } from "@/components/ui/ShareButton";
import { requireUser } from "@/lib/auth";
import { getGardenContext } from "@/lib/data/gardens";
import { getSessionView } from "@/lib/data/sessions";
import { GAMES } from "@/lib/games";
import { getSiteUrl } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ gardenId: string; sessionId: string }> }) {
  const { gardenId, sessionId } = await params;
  const user = await requireUser(`/g/${gardenId}/play/${sessionId}`);
  const view = await getSessionView(sessionId, user.id);
  return { title: view ? GAMES[view.game].name : "Game" };
}

export default async function PlayPage({ params }: { params: Promise<{ gardenId: string; sessionId: string }> }) {
  const { gardenId, sessionId } = await params;
  const user = await requireUser(`/g/${gardenId}/play/${sessionId}`);
  const garden = await getGardenContext(gardenId, user.id);
  if (!garden) notFound();
  const view = await getSessionView(sessionId, user.id);
  if (!view || view.gardenId !== gardenId) notFound();
  const inviteUrl = garden.inviteToken ? `${getSiteUrl()}/join/${garden.inviteToken}` : null;
  const waitingForFirstFriend = view.status === "active" && view.participants.length < 2 && !view.turn.needsYou;

  return (
    <SessionFrame gardenId={gardenId} session={view}>
      <ProductionGameActions>
        <GamePlay session={view} userId={user.id} live />
      </ProductionGameActions>
      {waitingForFirstFriend && inviteUrl ? (
        <section className="anim-rise mt-5 rounded-group bg-surface p-5 shadow-card ring-1 ring-line">
          <p className="text-title-3 font-semibold">Your turn is locked in</p>
          <p className="mt-1 mb-3 text-callout text-ink-2">
            Send this link to a friend—they&apos;ll land straight on this round to play their side.
          </p>
          <p className="mb-3 break-all rounded-row bg-fill px-3 py-2 text-footnote text-ink-2 select-all">
            {inviteUrl}
          </p>
          <ShareButton url={inviteUrl} size="lg" full />
        </section>
      ) : null}
    </SessionFrame>
  );
}
