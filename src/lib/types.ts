export type AudienceLevel =
  | "public"
  | "friends"
  | "close_friends"
  | "custom"
  | "only_me";

export interface AudienceRule {
  level: AudienceLevel;
  allowedUserIds?: string[];
}

export type GoalBoard = "2026" | "someday";
export type GoalIntent = "looking_for_company" | "solo_milestone";
export type GoalStatus = "dreaming" | "in_progress" | "achieved";

export const GOAL_CATEGORIES = [
  "Travel",
  "Fitness",
  "Outdoors",
  "Food & Craft",
  "Career",
  "Culture",
  "Home & Life",
  "Wellness",
] as const;

export type GoalCategory = (typeof GOAL_CATEGORIES)[number];

export interface User {
  id: string;
  name: string;
  handle: string;
  initials: string;
  avatarBg: string;
  avatarText: string;
  bio: string;
  city: string;
  lastCaughtUpDaysAgo: number;
  isPublicCreator?: boolean;
}

export interface Friendship {
  userA: string;
  userB: string;
  tier: "close_friend" | "friend";
}

export interface CoCompletionTag {
  userId: string;
  status: "pending" | "approved" | "declined";
}

export interface ReactionGroup {
  emoji: "🎉" | "💛" | "🙌";
  userIds: string[];
}

export interface GoalUpdate {
  id: string;
  goalId: string;
  authorId: string;
  kind: "milestone_achieved" | "progress_note";
  reflection: string;
  photos: string[];
  audience: AudienceRule;
  coCompletedWith: CoCompletionTag[];
  reactions: ReactionGroup[];
  createdAt: string;
}

export interface GoalComment {
  id: string;
  authorId: string;
  text: string;
  createdAt: string;
}

export interface GoalGuideStep {
  id: string;
  title: string;
  detail: string;
  done: boolean;
}

export interface GoalGuide {
  programTitle: string;
  programSummary: string;
  prepItems: string[];
  steps: GoalGuideStep[];
  socialTip: string;
  generatedAt: string;
}

export interface Goal {
  id: string;
  authorId: string;
  title: string;
  note: string;
  board: GoalBoard;
  intent: GoalIntent;
  status: GoalStatus;
  tags: string[];
  location?: string;
  timeframe?: string;
  audience: AudienceRule;
  interestedUserIds: string[];
  cheersUserIds: string[];
  updates: GoalUpdate[];
  comments: GoalComment[];
  guide?: GoalGuide;
  createdAt: string;
  achievedAt?: string;
  savedFromGoalId?: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  createdAt: string;
  kind?: "nudge" | "text";
}

export interface ChatThread {
  id: string;
  goalId?: string;
  goalTitle?: string;
  participantIds: string[];
  messages: ChatMessage[];
  updatedAt: string;
}

export interface OverlapMatch {
  id: string;
  myGoalId: string;
  myGoalTitle: string;
  friendGoalId: string;
  friendGoalTitle: string;
  friendId: string;
  score: number;
  reason: string;
  sharedTags: string[];
}

export interface KindredStore {
  users: User[];
  friendships: Friendship[];
  goals: Goal[];
  chats: ChatThread[];
}

export interface VisibleGoal extends Goal {
  hiddenUpdatesCount: number;
  sharedWithMeApproved?: boolean;
}
