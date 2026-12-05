import {
  AudienceLevel,
  AudienceRule,
  Friendship,
  Goal,
  GoalUpdate,
  VisibleGoal,
} from "./types";

const AUDIENCE_RANK: Record<AudienceLevel, number> = {
  public: 0,
  friends: 1,
  close_friends: 2,
  custom: 3,
  only_me: 4,
};

export function getRelationshipTier(
  viewerId: string,
  ownerId: string,
  friendships: Friendship[]
): "self" | "close_friend" | "friend" | "public" {
  if (viewerId === ownerId) return "self";
  if (viewerId === "public_visitor") return "public";

  const found = friendships.find(
    (f) =>
      (f.userA === viewerId && f.userB === ownerId) ||
      (f.userB === viewerId && f.userA === ownerId)
  );
  if (!found) return "public";
  return found.tier;
}

export function canViewAudience(
  viewerId: string,
  ownerId: string,
  rule: AudienceRule,
  friendships: Friendship[]
): boolean {
  if (viewerId === ownerId) return true;
  if (rule.level === "only_me") return false;
  if (rule.level === "public") return true;

  const tier = getRelationshipTier(viewerId, ownerId, friendships);
  if (rule.level === "friends") {
    return tier === "friend" || tier === "close_friend";
  }
  if (rule.level === "close_friends") {
    return tier === "close_friend";
  }
  if (rule.level === "custom") {
    return Boolean(rule.allowedUserIds?.includes(viewerId));
  }
  return false;
}

/**
 * Ensures an update's audience is never looser than its parent goal's audience.
 */
export function clampUpdateAudience(
  goalAudience: AudienceRule,
  requestedUpdateAudience: AudienceRule
): AudienceRule {
  if (
    AUDIENCE_RANK[requestedUpdateAudience.level] <
    AUDIENCE_RANK[goalAudience.level]
  ) {
    return { ...goalAudience };
  }
  return requestedUpdateAudience;
}

export function canViewUpdate(
  viewerId: string,
  goal: Goal,
  update: GoalUpdate,
  friendships: Friendship[]
): boolean {
  // Co-completers who were tagged can always view the update they're part of
  if (update.coCompletedWith.some((c) => c.userId === viewerId)) {
    return true;
  }
  // Must satisfy BOTH goal audience AND update audience (two-layer privacy)
  const canSeeGoal = canViewAudience(
    viewerId,
    goal.authorId,
    goal.audience,
    friendships
  );
  if (!canSeeGoal) return false;

  return canViewAudience(viewerId, update.authorId, update.audience, friendships);
}

export function filterGoalsForViewer(
  viewerId: string,
  goals: Goal[],
  friendships: Friendship[]
): VisibleGoal[] {
  const result: VisibleGoal[] = [];

  for (const goal of goals) {
    const isCoCompleter = goal.updates.some((u) =>
      u.coCompletedWith.some((c) => c.userId === viewerId)
    );
    const canSeeGoal =
      canViewAudience(viewerId, goal.authorId, goal.audience, friendships) ||
      isCoCompleter;

    if (!canSeeGoal) continue;

    const visibleUpdates = goal.updates.filter((u) =>
      canViewUpdate(viewerId, goal, u, friendships)
    );
    const hiddenUpdatesCount = goal.updates.length - visibleUpdates.length;
    const sharedWithMeApproved = goal.updates.some((u) =>
      u.coCompletedWith.some(
        (c) => c.userId === viewerId && c.status === "approved"
      )
    );

    result.push({
      ...goal,
      updates: visibleUpdates,
      hiddenUpdatesCount,
      sharedWithMeApproved,
    });
  }

  return result;
}

export function formatAudienceLabel(rule: AudienceRule): string {
  switch (rule.level) {
    case "public":
      return "Public (Explore)";
    case "friends":
      return "All Friends";
    case "close_friends":
      return "Close Friends";
    case "custom": {
      const count = rule.allowedUserIds?.length ?? 0;
      return count > 0 ? `Custom (${count})` : "Custom";
    }
    case "only_me":
      return "Only Me";
  }
}
