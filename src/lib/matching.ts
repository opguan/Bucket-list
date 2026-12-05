import { Friendship, OverlapMatch, VisibleGoal } from "./types";
import { getRelationshipTier } from "./privacy";

const SEMANTIC_CLUSTERS: Record<string, string[]> = {
  japan: [
    "japan",
    "tokyo",
    "kyoto",
    "osaka",
    "fuji",
    "hokkaido",
    "ramen",
    "shinkansen",
  ],
  running: [
    "marathon",
    "half marathon",
    "21k",
    "10k",
    "5k",
    "run",
    "running",
    "jog",
    "race",
  ],
  climbing: [
    "bouldering",
    "boulder",
    "climb",
    "climbing",
    "crag",
    "v4",
    "v5",
  ],
  pottery: ["pottery", "ceramics", "clay", "wheel", "kiln", "ceramic"],
  baking: ["sourdough", "bake", "baking", "bread", "pastry", "croissant"],
  hiking: ["hike", "hiking", "trail", "summit", "mountain", "trek", "backpacking"],
  italy: ["italy", "rome", "florence", "tuscany", "amalfi", "milan", "pasta"],
  music: ["piano", "guitar", "violin", "music", "jam", "concert"],
  photography: ["film", "camera", "35mm", "photography", "darkroom", "photo"],
  cycling: ["bike", "cycling", "century", "gravel", "bicycle"],
};

const STOP_WORDS = new Set([
  "the",
  "and",
  "for",
  "with",
  "this",
  "that",
  "year",
  "2026",
  "want",
  "learn",
  "trip",
  "into",
  "from",
  "over",
  "some",
  "more",
  "make",
  "take",
  "first",
]);

function normalize(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, " ");
}

function extractTokens(goal: VisibleGoal): Set<string> {
  const combined = `${goal.title} ${goal.note} ${goal.location ?? ""}`;
  const words = normalize(combined)
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
  return new Set(words);
}

function extractClusters(goal: VisibleGoal): Set<string> {
  const combined = normalize(`${goal.title} ${goal.note} ${goal.location ?? ""}`);
  const matched = new Set<string>();
  for (const [cluster, keywords] of Object.entries(SEMANTIC_CLUSTERS)) {
    if (keywords.some((kw) => combined.includes(kw))) {
      matched.add(cluster);
    }
  }
  return matched;
}

const CLUSTER_LABELS: Record<string, string> = {
  japan: "Japan travel",
  running: "running / race training",
  climbing: "bouldering & climbing",
  pottery: "pottery & ceramics",
  baking: "baking & sourdough",
  hiking: "hiking & trails",
  italy: "Italy travel",
  music: "music",
  photography: "photography",
  cycling: "cycling",
};

/**
 * Computes privacy-safe overlap matches for a given viewer.
 * Input `visibleGoals` MUST already be privacy-filtered for `viewerId`.
 */
export function computeOverlapMatches(
  viewerId: string,
  visibleGoals: VisibleGoal[],
  friendships: Friendship[]
): OverlapMatch[] {
  if (viewerId === "public_visitor") return [];

  const myActiveGoals = visibleGoals.filter(
    (g) => g.authorId === viewerId && g.status !== "achieved"
  );

  const friendActiveGoals = visibleGoals.filter((g) => {
    if (g.authorId === viewerId || g.status === "achieved") return false;
    const tier = getRelationshipTier(viewerId, g.authorId, friendships);
    return tier === "close_friend" || tier === "friend";
  });

  const matches: OverlapMatch[] = [];

  for (const myGoal of myActiveGoals) {
    const myTokens = extractTokens(myGoal);
    const myClusters = extractClusters(myGoal);

    for (const friendGoal of friendActiveGoals) {
      const friendTokens = extractTokens(friendGoal);
      const friendClusters = extractClusters(friendGoal);

      const sharedTags = myGoal.tags.filter((t) => friendGoal.tags.includes(t));
      const sharedClusters = [...myClusters].filter((c) =>
        friendClusters.has(c)
      );
      const sharedTokens = [...myTokens].filter((t) => friendTokens.has(t));

      let score = 0;
      if (sharedClusters.length > 0) score += 55 * sharedClusters.length;
      if (sharedTokens.length > 0) score += Math.min(30, sharedTokens.length * 14);
      if (sharedTags.length > 0) score += sharedTags.length * 12;

      const sameLocation =
        myGoal.location &&
        friendGoal.location &&
        normalize(myGoal.location) === normalize(friendGoal.location);
      if (sameLocation) score += 25;

      const sameTimeframe =
        myGoal.timeframe &&
        friendGoal.timeframe &&
        normalize(myGoal.timeframe) === normalize(friendGoal.timeframe);
      if (sameTimeframe) score += 10;

      if (friendGoal.intent === "looking_for_company") score += 10;
      if (myGoal.intent === "looking_for_company") score += 10;

      // Require semantic/keyword/location overlap (not just a single broad tag)
      const hasMeaningfulOverlap =
        sharedClusters.length > 0 ||
        sharedTokens.length >= 1 ||
        Boolean(sameLocation);

      if (!hasMeaningfulOverlap || score < 35) continue;

      let reason = "";
      if (sharedClusters.length > 0) {
        const label = CLUSTER_LABELS[sharedClusters[0]] ?? sharedClusters[0];
        reason = `Both have ${label} on your list`;
      } else if (sameLocation) {
        reason = `Both eyeing ${myGoal.location}`;
      } else if (sharedTokens.length > 0) {
        reason = `Similar goal around "${sharedTokens[0]}"`;
      }

      if (sameTimeframe && myGoal.timeframe) {
        reason += ` • ${myGoal.timeframe}`;
      } else if (sharedTags.length > 0) {
        reason += ` • ${sharedTags[0]}`;
      }

      matches.push({
        id: `${myGoal.id}__${friendGoal.id}`,
        myGoalId: myGoal.id,
        myGoalTitle: myGoal.title,
        friendGoalId: friendGoal.id,
        friendGoalTitle: friendGoal.title,
        friendId: friendGoal.authorId,
        score,
        reason,
        sharedTags,
      });
    }
  }

  return matches.sort((a, b) => b.score - a.score).slice(0, 6);
}
