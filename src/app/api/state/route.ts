import { NextRequest, NextResponse } from "next/server";
import { readStore } from "@/lib/store";
import { filterGoalsForViewer, getRelationshipTier } from "@/lib/privacy";
import { computeOverlapMatches } from "@/lib/matching";

export async function GET(req: NextRequest) {
  const viewerId = req.nextUrl.searchParams.get("viewerId") || "maya";
  const store = readStore();

  const visibleGoals = filterGoalsForViewer(
    viewerId,
    store.goals,
    store.friendships
  );

  const overlaps = computeOverlapMatches(
    viewerId,
    visibleGoals,
    store.friendships
  );

  const pendingCoCompletions = visibleGoals.flatMap((goal) =>
    goal.updates
      .filter((u) =>
        u.coCompletedWith.some(
          (c) => c.userId === viewerId && c.status === "pending"
        )
      )
      .map((u) => ({
        goalId: goal.id,
        goalTitle: goal.title,
        authorId: goal.authorId,
        updateId: u.id,
        reflection: u.reflection,
        photos: u.photos,
        createdAt: u.createdAt,
      }))
  );

  const chats =
    viewerId === "public_visitor"
      ? []
      : store.chats
          .filter((c) => c.participantIds.includes(viewerId))
          .sort(
            (a, b) =>
              new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
          );

  // Build Monthly Pulse Digest for friends the viewer hasn't caught up with recently
  const driftingFriends =
    viewerId === "public_visitor"
      ? []
      : store.users
          .filter((u) => {
            if (u.id === viewerId || u.isPublicCreator) return false;
            const tier = getRelationshipTier(viewerId, u.id, store.friendships);
            return tier === "friend" || tier === "close_friend";
          })
          .map((friend) => {
            const activeGoals = visibleGoals.filter(
              (g) => g.authorId === friend.id && g.status !== "achieved"
            );
            const recentMilestones = visibleGoals.filter(
              (g) => g.authorId === friend.id && g.status === "achieved"
            );
            return {
              friend,
              activeGoals,
              recentMilestones,
            };
          })
          .sort(
            (a, b) =>
              b.friend.lastCaughtUpDaysAgo - a.friend.lastCaughtUpDaysAgo
          );

  return NextResponse.json({
    viewerId,
    users: store.users,
    friendships: store.friendships,
    visibleGoals,
    overlaps,
    pendingCoCompletions,
    chats,
    driftingFriends,
  });
}
