"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bell,
  BookOpen,
  CalendarHeart,
  Camera,
  Check,
  Compass,
  Eye,
  HeartHandshake,
  Home,
  MessageCircleHeart,
  Plus,
  RotateCcw,
  Send,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import {
  AudienceRule,
  ChatThread,
  Friendship,
  GoalBoard,
  GoalIntent,
  OverlapMatch,
  User,
  VisibleGoal,
} from "@/lib/types";
import { getRelationshipTier } from "@/lib/privacy";
import { Avatar } from "./Avatar";
import { GoalCard } from "./GoalCard";
import { CreateGoalModal } from "./CreateGoalModal";
import { AddUpdateModal } from "./AddUpdateModal";
import { PulseDigestModal } from "./PulseDigestModal";
import { YearInReviewModal } from "./YearInReviewModal";
import { StoryViewerModal } from "./StoryViewerModal";
import { FriendProfileModal } from "./FriendProfileModal";
import { GoalGuideModal } from "./GoalGuideModal";

interface PendingCoCompletion {
  goalId: string;
  goalTitle: string;
  authorId: string;
  updateId: string;
  reflection: string;
  photos: string[];
  createdAt: string;
}

interface DriftingFriendEntry {
  friend: User;
  activeGoals: VisibleGoal[];
  recentMilestones: VisibleGoal[];
}

interface StateResponse {
  viewerId: string;
  users: User[];
  friendships: Friendship[];
  visibleGoals: VisibleGoal[];
  overlaps: OverlapMatch[];
  pendingCoCompletions: PendingCoCompletion[];
  chats: ChatThread[];
  driftingFriends: DriftingFriendEntry[];
}

type MainTab = "circle" | "board" | "chats" | "explore";

const PERSPECTIVES = [
  { id: "maya", label: "Maya (You)" },
  { id: "daniel", label: "Daniel (Close Friend)" },
  { id: "priya", label: "Priya (All Friends)" },
  { id: "public_visitor", label: "Public" },
] as const;

export function KindredApp() {
  const [viewerId, setViewerId] = useState<string>("maya");
  const [data, setData] = useState<StateResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<MainTab>("circle");
  const [circleFilter, setCircleFilter] = useState<
    "all" | "company" | "achieved"
  >("all");
  const [boardSubTab, setBoardSubTab] = useState<"2026" | "someday" | "shared">(
    "2026"
  );
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState("");
  const [sendingChat, setSendingChat] = useState(false);

  // Modals & social overlays
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [updateTargetGoal, setUpdateTargetGoal] = useState<VisibleGoal | null>(
    null
  );
  const [showPulseModal, setShowPulseModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [storyFriend, setStoryFriend] = useState<User | null>(null);
  const [profileUser, setProfileUser] = useState<User | null>(null);
  const [guideGoalId, setGuideGoalId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const flashToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3200);
  }, []);

  const fetchState = useCallback(async (vId: string) => {
    const res = await fetch(`/api/state?viewerId=${encodeURIComponent(vId)}`, {
      cache: "no-store",
    });
    const json = (await res.json()) as StateResponse;
    setData(json);
    setLoading(false);
    return json;
  }, []);

  useEffect(() => {
    fetchState(viewerId);
  }, [viewerId, fetchState]);

  const usersById = useMemo(() => {
    const map: Record<string, User> = {};
    for (const u of data?.users ?? []) {
      map[u.id] = u;
    }
    return map;
  }, [data?.users]);

  const viewer = usersById[viewerId];
  const isPublicVisitor = viewerId === "public_visitor";

  const myFriends = useMemo(() => {
    if (!data || isPublicVisitor) return [];
    return data.users.filter((u) => {
      if (u.id === viewerId || u.isPublicCreator) return false;
      const tier = getRelationshipTier(viewerId, u.id, data.friendships);
      return tier === "close_friend" || tier === "friend";
    });
  }, [data, viewerId, isPublicVisitor]);

  const circleGoals = useMemo(() => {
    if (!data) return [];
    const friendIds = new Set(myFriends.map((f) => f.id));
    let list = data.visibleGoals.filter(
      (g) => g.authorId === viewerId || friendIds.has(g.authorId)
    );
    if (circleFilter === "company") {
      list = list.filter(
        (g) => g.intent === "looking_for_company" && g.status !== "achieved"
      );
    } else if (circleFilter === "achieved") {
      list = list.filter(
        (g) => g.status === "achieved" || g.updates.length > 0
      );
    }
    return list;
  }, [data, myFriends, viewerId, circleFilter]);

  const myBoardGoals = useMemo(() => {
    if (!data || isPublicVisitor) return [];
    if (boardSubTab === "shared") {
      return data.visibleGoals.filter(
        (g) =>
          g.sharedWithMeApproved ||
          (g.authorId === viewerId &&
            g.updates.some((u) =>
              u.coCompletedWith.some((c) => c.status === "approved")
            ))
      );
    }
    return data.visibleGoals.filter(
      (g) =>
        (g.authorId === viewerId || g.sharedWithMeApproved) &&
        g.board === boardSubTab
    );
  }, [data, viewerId, boardSubTab, isPublicVisitor]);

  const exploreGoals = useMemo(() => {
    if (!data) return [];
    return data.visibleGoals.filter((g) => g.audience.level === "public");
  }, [data]);

  const activeChat = useMemo(() => {
    if (!data || data.chats.length === 0) return null;
    return (
      data.chats.find((c) => c.id === selectedChatId) ?? data.chats[0] ?? null
    );
  }, [data, selectedChatId]);

  const storyGoals = useMemo(() => {
    if (!data || !storyFriend) return [];
    return data.visibleGoals.filter((g) => g.authorId === storyFriend.id);
  }, [data, storyFriend]);

  const activeGuideGoal = useMemo(() => {
    if (!data || !guideGoalId) return null;
    return data.visibleGoals.find((g) => g.id === guideGoalId) ?? null;
  }, [data, guideGoalId]);

  // Actions
  const handleCreateGoal = async (payload: {
    title: string;
    note: string;
    board: GoalBoard;
    intent: GoalIntent;
    tags: string[];
    location: string;
    timeframe: string;
    audience: AudienceRule;
    includeGuide: boolean;
  }) => {
    const res = await fetch("/api/goals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, authorId: viewerId }),
    });
    const json = await res.json();
    await fetchState(viewerId);
    if (payload.includeGuide && json.goal?.id) {
      setGuideGoalId(json.goal.id);
      flashToast("Shared to your circle + Starter Guide ready!");
    } else {
      flashToast("Shared to your circle!");
    }
  };

  const handleGenerateGuide = async (goalId: string) => {
    await fetch(`/api/goals/${goalId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "generate_guide", viewerId }),
    });
    await fetchState(viewerId);
    flashToast("Starter Guide generated!");
  };

  const handleToggleGuideStep = async (goalId: string, stepId: string) => {
    await fetch(`/api/goals/${goalId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle_guide_step", viewerId, stepId }),
    });
    await fetchState(viewerId);
  };

  const handleAddGuideStep = async (goalId: string, title: string) => {
    await fetch(`/api/goals/${goalId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "add_guide_step", viewerId, title }),
    });
    await fetchState(viewerId);
  };

  const handleJoinGoal = async (goal: VisibleGoal) => {
    const res = await fetch(`/api/goals/${goal.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "join", viewerId }),
    });
    const json = await res.json();
    await fetchState(viewerId);
    if (json.chat?.id) {
      setSelectedChatId(json.chat.id);
      setActiveTab("chats");
      flashToast(
        `Opened chat with ${usersById[goal.authorId]?.name ?? "friend"}!`
      );
    }
  };

  const handleStoryQuickReply = async (
    friend: User,
    goal: VisibleGoal,
    text: string
  ) => {
    const res = await fetch("/api/chats", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "start_thread",
        senderId: viewerId,
        recipientId: friend.id,
        goalId: goal.id,
        goalTitle: goal.title,
        initialMessage: `Replied to your story "${goal.title}": ${text}`,
      }),
    });
    const json = await res.json();
    await fetchState(viewerId);
    if (json.chat?.id) {
      setSelectedChatId(json.chat.id);
      setActiveTab("chats");
      flashToast(`Sent reply to ${friend.name}!`);
    }
  };

  const handlePlanOverlap = async (overlap: OverlapMatch) => {
    const friend = usersById[overlap.friendId];
    const res = await fetch("/api/chats", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "start_thread",
        senderId: viewerId,
        recipientId: overlap.friendId,
        goalId: overlap.friendGoalId,
        goalTitle: overlap.friendGoalTitle,
        initialMessage: `✨ Kindred noticed we both have "${overlap.friendGoalTitle}" / "${overlap.myGoalTitle}" on our list! Want to plan this together?`,
      }),
    });
    const json = await res.json();
    await fetchState(viewerId);
    if (json.chat?.id) {
      setSelectedChatId(json.chat.id);
      setActiveTab("chats");
      flashToast(`Started planning thread with ${friend?.name ?? "friend"}!`);
    }
  };

  const handleStartReconnectChat = async (
    friend: User,
    goal?: VisibleGoal
  ) => {
    const res = await fetch("/api/chats", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "start_thread",
        senderId: viewerId,
        recipientId: friend.id,
        goalId: goal?.id ?? `catchup_${friend.id}`,
        goalTitle: goal?.title ?? `Catching up with ${friend.name}`,
        initialMessage: goal
          ? `Hey ${friend.name.split(" ")[0]}! Saw "${goal.title}" on your board — it's been way too long. Would love to catch up or join you!`
          : `Hey ${friend.name.split(" ")[0]}! Been thinking of you — let's catch up soon!`,
      }),
    });
    const json = await res.json();
    await fetchState(viewerId);
    if (json.chat?.id) {
      setSelectedChatId(json.chat.id);
      setActiveTab("chats");
      flashToast(`Reached out to ${friend.name}!`);
    }
  };

  const handleCheer = async (goalId: string) => {
    await fetch(`/api/goals/${goalId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "cheer", viewerId }),
    });
    await fetchState(viewerId);
  };

  const handleComment = async (goalId: string, text: string) => {
    await fetch(`/api/goals/${goalId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "comment", viewerId, text }),
    });
    await fetchState(viewerId);
  };

  const handleAddUpdate = async (
    goalId: string,
    payload: {
      kind: "milestone_achieved" | "progress_note";
      reflection: string;
      photos: string[];
      audience: AudienceRule;
      coCompletedUserIds: string[];
    }
  ) => {
    await fetch(`/api/goals/${goalId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "add_update", viewerId, ...payload }),
    });
    await fetchState(viewerId);
    flashToast(
      payload.coCompletedUserIds.length > 0
        ? "Reflection posted & shared-memory invite sent!"
        : "Reflection posted to your journal!"
    );
  };

  const handleReactUpdate = async (
    goalId: string,
    updateId: string,
    emoji: "🎉" | "💛" | "🙌"
  ) => {
    await fetch(`/api/goals/${goalId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "react_update",
        viewerId,
        updateId,
        emoji,
      }),
    });
    await fetchState(viewerId);
  };

  const handleRespondCoCompletion = async (
    item: PendingCoCompletion,
    decision: "approved" | "declined"
  ) => {
    await fetch(`/api/goals/${item.goalId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "respond_co_completion",
        viewerId,
        updateId: item.updateId,
        decision,
      }),
    });
    await fetchState(viewerId);
    flashToast(
      decision === "approved"
        ? "Shared memory added to your timeline & Year in Review!"
        : "Declined shared memory tag."
    );
  };

  const handleSaveExploreGoal = async (goal: VisibleGoal) => {
    await fetch("/api/goals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        authorId: viewerId,
        title: goal.title,
        note: goal.note,
        board: "2026",
        intent: "looking_for_company",
        tags: goal.tags,
        location: goal.location ?? "",
        timeframe: goal.timeframe ?? "2026",
        audience: { level: "friends" },
        savedFromGoalId: goal.id,
      }),
    });
    await fetchState(viewerId);
    flashToast(`Saved "${goal.title}" to your 2026 Board!`);
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChat || !chatInput.trim() || sendingChat) return;
    setSendingChat(true);
    try {
      await fetch("/api/chats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "send_message",
          chatId: activeChat.id,
          senderId: viewerId,
          text: chatInput.trim(),
        }),
      });
      setChatInput("");
      await fetchState(viewerId);
    } finally {
      setSendingChat(false);
    }
  };

  const handleResetDemo = async () => {
    await fetch("/api/reset", { method: "POST" });
    setViewerId("maya");
    setActiveTab("circle");
    await fetchState("maya");
    flashToast("Demo data reset to fresh seeded state.");
  };

  if (loading || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF7F2]">
        <div className="text-center space-y-2">
          <div className="font-serif-editorial text-2xl text-[#26231F]">
            Kindred
          </div>
          <p className="text-xs text-[#8C8377]">Opening your circle...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#26231F] pb-20 md:pb-8">
      {/* Sleek Top App Bar with inline Perspective Switcher */}
      <header className="sticky top-0 z-40 bg-[#FAF7F2]/90 backdrop-blur-md border-b border-[#EAE1D5]">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#C8603C] to-[#A44628] text-white flex items-center justify-center font-serif-editorial text-lg font-semibold shadow-xs">
              K
            </div>
            <span className="font-serif-editorial text-xl tracking-tight text-[#26231F]">
              Kindred
            </span>
          </div>

          {/* Subtle Demo Perspective Switcher */}
          <div className="flex items-center gap-1.5 overflow-x-auto">
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-[#8C8377] mr-1">
              <Eye className="w-3.5 h-3.5" />
              View as:
            </span>
            <div className="flex items-center bg-[#EFE8DC] p-0.5 rounded-full">
              {PERSPECTIVES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setViewerId(p.id);
                    if (p.id === "public_visitor") {
                      setActiveTab("explore");
                    }
                  }}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    viewerId === p.id
                      ? "bg-white text-[#26231F] shadow-xs"
                      : "text-[#686056] hover:text-[#26231F]"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleResetDemo}
              title="Reset demo data"
              className="p-1.5 rounded-full text-[#8C8377] hover:bg-[#EFE8DC] hover:text-[#26231F] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* 3-Column Social Shell */}
      <div className="max-w-6xl mx-auto px-4 pt-5 grid grid-cols-1 md:grid-cols-[200px_1fr] lg:grid-cols-[200px_minmax(0,580px)_300px] gap-6 items-start justify-center">
        {/* LEFT NAV RAIL */}
        <aside className="hidden md:flex flex-col gap-5 sticky top-20">
          <nav className="space-y-1">
            {(
              [
                {
                  id: "circle",
                  label: "Home Feed",
                  icon: Home,
                  disabled: isPublicVisitor,
                },
                {
                  id: "explore",
                  label: "Explore",
                  icon: Compass,
                  disabled: false,
                },
                {
                  id: "chats",
                  label: "Messages",
                  icon: MessageCircleHeart,
                  badge: data.chats.length,
                  disabled: isPublicVisitor,
                },
                {
                  id: "board",
                  label: "My Profile",
                  icon: BookOpen,
                  disabled: isPublicVisitor,
                },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={item.disabled}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#26231F] text-[#FAF7F2]"
                      : "text-[#5C544B] hover:bg-[#EFE8DC]"
                  } disabled:opacity-40 disabled:cursor-not-allowed`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </span>
                  {"badge" in item && item.badge ? (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] ${
                        active
                          ? "bg-[#C8603C] text-white"
                          : "bg-[#FCECE6] text-[#B24E2B]"
                      }`}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          {!isPublicVisitor && (
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(true)}
                className="w-full py-2.5 px-4 rounded-full bg-[#C8603C] text-white text-sm font-semibold hover:bg-[#B25130] transition-colors flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                New Post
              </button>

              <button
                type="button"
                onClick={() => setShowReviewModal(true)}
                className="w-full py-2 px-4 rounded-full bg-white border border-[#E6DDD0] text-[#4A433B] text-xs font-semibold hover:bg-[#F4EEE4] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <CalendarHeart className="w-3.5 h-3.5 text-[#C8603C]" />
                2026 Wrapped
              </button>
            </div>
          )}
        </aside>

        {/* CENTER FEED COLUMN */}
        <main className="min-w-0 space-y-5">
          {/* Pending Co-Completion Approval Banner */}
          {!isPublicVisitor && data.pendingCoCompletions.length > 0 && (
            <section className="space-y-2.5">
              {data.pendingCoCompletions.map((item) => {
                const author = usersById[item.authorId];
                return (
                  <div
                    key={item.updateId}
                    className="rounded-3xl bg-gradient-to-r from-[#EBF3EC] to-[#F9F1E4] border border-[#CFE0D2] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
                  >
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-2xl bg-[#4D6E55] text-white shrink-0">
                        <HeartHandshake className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#2B4F34]">
                          {author?.name} tagged you in a shared memory
                        </p>
                        <p className="font-serif-editorial text-base text-[#26231F] mt-0.5">
                          “{item.goalTitle}”
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          handleRespondCoCompletion(item, "approved")
                        }
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#4D6E55] text-white hover:bg-[#3D5B44] cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleRespondCoCompletion(item, "declined")
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium bg-white border border-[#DFD5C6] text-[#686056] hover:bg-[#F5EFE6] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </section>
          )}

          {/* TAB 1: HOME SOCIAL FEED */}
          {activeTab === "circle" && !isPublicVisitor && (
            <div className="space-y-5">
              {/* Friend Stories Ring Strip */}
              <section className="bg-white rounded-3xl border border-[#EAE1D5] px-4 py-3.5 overflow-x-auto">
                <div className="flex items-center gap-4 min-w-max">
                  {/* Your Story / Add */}
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(true)}
                    className="flex flex-col items-center gap-1.5 group cursor-pointer"
                  >
                    <div className="relative p-[2.5px] rounded-full border-2 border-dashed border-[#C8603C]/60 group-hover:border-[#C8603C]">
                      <Avatar user={viewer} size="lg" />
                      <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#C8603C] text-white flex items-center justify-center ring-2 ring-white">
                        <Plus className="w-3 h-3" />
                      </span>
                    </div>
                    <span className="text-[11px] font-medium text-[#575047]">
                      Add Goal
                    </span>
                  </button>

                  {/* Friends' Story Rings */}
                  {myFriends.map((friend) => {
                    const friendGoalsCount = data.visibleGoals.filter(
                      (g) => g.authorId === friend.id
                    ).length;
                    if (friendGoalsCount === 0) return null;
                    return (
                      <button
                        key={friend.id}
                        type="button"
                        onClick={() => setStoryFriend(friend)}
                        className="flex flex-col items-center gap-1.5 group cursor-pointer"
                      >
                        <div className="p-[2.5px] rounded-full bg-gradient-to-tr from-[#C8603C] via-[#E39B5B] to-[#4D6E55] group-hover:scale-105 transition-transform">
                          <div className="p-0.5 rounded-full bg-white">
                            <Avatar user={friend} size="lg" />
                          </div>
                        </div>
                        <span className="text-[11px] font-medium text-[#26231F] max-w-[64px] truncate">
                          {friend.name.split(" ")[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Inline Social Composer */}
              <div className="bg-white rounded-3xl border border-[#EAE1D5] p-4 flex items-center gap-3 shadow-[0_2px_10px_rgba(38,35,31,0.03)]">
                <Avatar user={viewer} />
                <button
                  type="button"
                  onClick={() => setShowCreateModal(true)}
                  className="flex-1 text-left px-4 py-2.5 rounded-full bg-[#FAF7F2] hover:bg-[#F3ECE1] text-sm text-[#7A7166] transition-colors cursor-pointer"
                >
                  What&apos;s on your 2026 bucket list,{" "}
                  {viewer?.name.split(" ")[0]}?
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(true)}
                  className="p-2.5 rounded-full bg-[#FCECE6] text-[#C8603C] hover:bg-[#F8DFD6] cursor-pointer"
                  title="Share a goal or photo"
                >
                  <Camera className="w-4 h-4" />
                </button>
              </div>

              {/* Mobile/Tablet Compact Pulse + Overlaps CTA */}
              <div className="flex lg:hidden items-center gap-2 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setShowPulseModal(true)}
                  className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#F9ECE0] border border-[#EADBC9] text-xs font-semibold text-[#9A4E31]"
                >
                  <Bell className="w-3.5 h-3.5" />
                  December Pulse
                </button>
                {data.overlaps.slice(0, 2).map((ov) => (
                  <button
                    key={ov.id}
                    type="button"
                    onClick={() => handlePlanOverlap(ov)}
                    className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#EAE1D5] text-xs font-medium text-[#26231F]"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#C8603C]" />
                    Match with {usersById[ov.friendId]?.name.split(" ")[0]} →
                  </button>
                ))}
              </div>

              {/* Feed Filter Pills */}
              <div className="flex items-center gap-2">
                {(
                  [
                    { id: "all", label: "For You" },
                    { id: "company", label: "Open to Company" },
                    { id: "achieved", label: "Photo Memories" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setCircleFilter(f.id)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      circleFilter === f.id
                        ? "bg-[#26231F] text-[#FAF7F2]"
                        : "bg-white border border-[#E6DDD0] text-[#686056] hover:bg-[#F3ECE1]"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Photo-Forward Social Feed */}
              <div className="space-y-5">
                {circleGoals.map((goal) => (
                  <GoalCard
                    key={goal.id}
                    goal={goal}
                    viewerId={viewerId}
                    usersById={usersById}
                    onJoin={handleJoinGoal}
                    onCheer={handleCheer}
                    onComment={handleComment}
                    onReactUpdate={handleReactUpdate}
                    onOpenAddUpdate={setUpdateTargetGoal}
                    onOpenProfile={setProfileUser}
                    onOpenGuide={(g) => setGuideGoalId(g.id)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: MY PROFILE / BOARD */}
          {activeTab === "board" && !isPublicVisitor && viewer && (
            <div className="space-y-5">
              <div className="bg-white rounded-3xl border border-[#EAE1D5] overflow-hidden">
                <div className="h-24 bg-gradient-to-r from-[#EED7C5] via-[#DFEAE2] to-[#F3E3B8]" />
                <div className="px-6 pb-5 -mt-9">
                  <div className="flex items-end justify-between gap-3 flex-wrap">
                    <div className="p-1 rounded-full bg-white">
                      <Avatar user={viewer} size="lg" ring />
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowReviewModal(true)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-[#FAF7F2] border border-[#E2D8C8] text-[#4A433B] hover:bg-[#F2EBE0] cursor-pointer"
                      >
                        <CalendarHeart className="w-3.5 h-3.5 text-[#C8603C]" />
                        2026 Wrapped
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowCreateModal(true)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[#C8603C] text-white hover:bg-[#B25130] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        New Goal
                      </button>
                    </div>
                  </div>

                  <div className="mt-3">
                    <h1 className="font-serif-editorial text-2xl text-[#26231F]">
                      {viewer.name}
                    </h1>
                    <p className="text-xs text-[#7A7166]">
                      {viewer.handle} • {viewer.city}
                    </p>
                    <p className="text-sm text-[#575047] mt-1.5">{viewer.bio}</p>
                  </div>

                  <div className="flex items-center gap-2 mt-5 pt-4 border-t border-[#F0E8DC]">
                    {(
                      [
                        { id: "2026", label: "2026 Board" },
                        { id: "someday", label: "Someday List" },
                        { id: "shared", label: "Shared Memories" },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setBoardSubTab(t.id)}
                        className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                          boardSubTab === t.id
                            ? "bg-[#26231F] text-[#FAF7F2]"
                            : "bg-[#FAF7F2] text-[#686056] hover:bg-[#EFE7DB]"
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-5">
                {myBoardGoals.length === 0 ? (
                  <div className="bg-white rounded-3xl border border-[#EAE1D5] p-8 text-center space-y-2">
                    <p className="font-serif-editorial text-lg text-[#26231F]">
                      Nothing on this shelf yet
                    </p>
                    <p className="text-xs text-[#7A7166]">
                      Add a goal or approve a co-completed memory with a friend.
                    </p>
                  </div>
                ) : (
                  myBoardGoals.map((goal) => (
                    <GoalCard
                      key={goal.id}
                      goal={goal}
                      viewerId={viewerId}
                      usersById={usersById}
                      onJoin={handleJoinGoal}
                      onCheer={handleCheer}
                      onComment={handleComment}
                      onReactUpdate={handleReactUpdate}
                      onOpenAddUpdate={setUpdateTargetGoal}
                      onOpenProfile={setProfileUser}
                      onOpenGuide={(g) => setGuideGoalId(g.id)}
                    />
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 3: MESSAGES */}
          {activeTab === "chats" && !isPublicVisitor && (
            <div className="bg-white rounded-3xl border border-[#EAE1D5] overflow-hidden grid grid-cols-1 sm:grid-cols-[210px_1fr] min-h-[560px]">
              <div className="border-b sm:border-b-0 sm:border-r border-[#EFE7DB] bg-[#FCFBF8]">
                <div className="p-4 border-b border-[#EFE7DB]">
                  <h2 className="font-serif-editorial text-lg text-[#26231F]">
                    Messages
                  </h2>
                  <p className="text-[11px] text-[#8C8377]">
                    Plans & nudges with friends
                  </p>
                </div>
                <div className="divide-y divide-[#F2EBE0]">
                  {data.chats.length === 0 ? (
                    <p className="p-4 text-xs text-[#8C8377]">
                      Tap &ldquo;I&apos;m in!&rdquo; on a friend&apos;s post to
                      start planning together.
                    </p>
                  ) : (
                    data.chats.map((chat) => {
                      const otherId =
                        chat.participantIds.find((id) => id !== viewerId) ??
                        viewerId;
                      const other = usersById[otherId];
                      const active = activeChat?.id === chat.id;
                      return (
                        <button
                          key={chat.id}
                          type="button"
                          onClick={() => setSelectedChatId(chat.id)}
                          className={`w-full text-left p-3.5 flex items-start gap-2.5 transition-colors cursor-pointer ${
                            active ? "bg-[#F4ECE0]" : "hover:bg-[#FAF6F0]"
                          }`}
                        >
                          <Avatar user={other} size="sm" />
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-semibold text-[#26231F] truncate">
                              {other?.name}
                            </div>
                            <div className="text-[11px] text-[#9A4E31] truncate">
                              {chat.goalTitle}
                            </div>
                            {chat.messages[chat.messages.length - 1] && (
                              <p className="text-[11px] text-[#7A7166] truncate mt-0.5">
                                {chat.messages[chat.messages.length - 1].text}
                              </p>
                            )}
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="flex flex-col h-full">
                {activeChat ? (
                  <>
                    <div className="p-4 border-b border-[#EFE7DB] flex items-center justify-between gap-2 bg-white">
                      <div>
                        <div className="text-sm font-semibold text-[#26231F]">
                          {
                            usersById[
                              activeChat.participantIds.find(
                                (id) => id !== viewerId
                              ) ?? viewerId
                            ]?.name
                          }
                        </div>
                        <div className="inline-flex items-center gap-1 text-xs text-[#9A4E31]">
                          <Users className="w-3 h-3" />
                          Planning: {activeChat.goalTitle}
                        </div>
                      </div>
                    </div>

                    <div className="flex-1 p-4 space-y-3 overflow-y-auto bg-[#FAF7F2]">
                      {activeChat.messages.map((m) => {
                        const mine = m.senderId === viewerId;
                        return (
                          <div
                            key={m.id}
                            className={`flex ${
                              mine ? "justify-end" : "justify-start"
                            }`}
                          >
                            <div
                              className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                                mine
                                  ? "bg-[#C8603C] text-white rounded-br-sm"
                                  : "bg-white border border-[#EAE1D5] text-[#26231F] rounded-bl-sm"
                              }`}
                            >
                              {m.text}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <form
                      onSubmit={handleSendChat}
                      className="p-3 bg-white border-t border-[#EFE7DB] flex gap-2"
                    >
                      <input
                        type="text"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder="Suggest dates, share a link, or say hi..."
                        className="flex-1 px-4 py-2 rounded-full bg-[#FAF7F2] border border-[#E2D8C8] text-sm focus:outline-none focus:border-[#C8603C]"
                      />
                      <button
                        type="submit"
                        disabled={!chatInput.trim() || sendingChat}
                        className="px-4 py-2 rounded-full bg-[#26231F] text-white text-xs font-semibold hover:bg-[#3A352F] disabled:opacity-40 cursor-pointer flex items-center gap-1.5"
                      >
                        <Send className="w-3.5 h-3.5" />
                        Send
                      </button>
                    </form>
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-center p-8 text-center text-sm text-[#8C8377]">
                    Select a thread or tap &ldquo;I&apos;m in!&rdquo; on a
                    friend&apos;s post to start planning together.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: EXPLORE PUBLIC */}
          {activeTab === "explore" && (
            <div className="space-y-5">
              <div className="bg-white rounded-3xl border border-[#EAE1D5] p-5">
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#4D6E55]">
                  <Compass className="w-4 h-4" />
                  Explore Public Inspiration
                </div>
                <h1 className="font-serif-editorial text-2xl text-[#26231F] mt-1">
                  Bucket lists beyond your circle
                </h1>
                <p className="text-xs text-[#686056] mt-1">
                  Save any public idea to your own 2026 board to see which of
                  your friends want to do it with you.
                </p>
              </div>

              <div className="space-y-5">
                {exploreGoals.map((goal) => (
                  <GoalCard
                    key={goal.id}
                    goal={goal}
                    viewerId={viewerId}
                    usersById={usersById}
                    isExplore
                    onJoin={handleJoinGoal}
                    onCheer={handleCheer}
                    onComment={handleComment}
                    onReactUpdate={handleReactUpdate}
                    onOpenAddUpdate={setUpdateTargetGoal}
                    onOpenProfile={setProfileUser}
                    onOpenGuide={(g) => setGuideGoalId(g.id)}
                    onSaveToMyList={handleSaveExploreGoal}
                  />
                ))}
              </div>
            </div>
          )}
        </main>

        {/* RIGHT SOCIAL RAIL (Desktop) */}
        <aside className="hidden lg:flex flex-col gap-4 sticky top-20">
          {!isPublicVisitor && (
            <>
              {/* Overlap Radar */}
              {data.overlaps.length > 0 && (
                <section className="bg-white rounded-3xl border border-[#EAE1D5] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-[#C8603C]" />
                      <h2 className="font-serif-editorial text-base text-[#26231F]">
                        Overlap Radar
                      </h2>
                    </div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9A5B3F] bg-[#FCECE6] px-2 py-0.5 rounded-full">
                      {data.overlaps.length} matches
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {data.overlaps.slice(0, 3).map((ov) => {
                      const friend = usersById[ov.friendId];
                      return (
                        <div
                          key={ov.id}
                          className="rounded-2xl bg-[#FAF7F2] border border-[#EDE5D9] p-3 space-y-2"
                        >
                          <div className="flex items-center gap-2">
                            <div className="flex -space-x-2">
                              <Avatar user={viewer} size="sm" />
                              <Avatar user={friend} size="sm" />
                            </div>
                            <span className="text-xs font-semibold text-[#26231F] truncate">
                              You & {friend?.name.split(" ")[0]}
                            </span>
                          </div>
                          <p className="text-xs font-medium text-[#9A4E31] leading-snug">
                            {ov.reason}
                          </p>
                          <button
                            type="button"
                            onClick={() => handlePlanOverlap(ov)}
                            className="w-full py-1.5 rounded-full bg-white border border-[#E5D7C8] hover:bg-[#FCECE6] hover:border-[#E8B8A5] text-[#B24E2B] text-xs font-semibold transition-colors cursor-pointer"
                          >
                            Plan together →
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Monthly Pulse Card */}
              <section className="rounded-3xl bg-gradient-to-br from-[#F9ECE0] via-[#FAF4EB] to-[#EDF4EE] border border-[#EADBC9] p-4 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#9A4E31]">
                  <Bell className="w-3.5 h-3.5" />
                  December Pulse
                </div>
                <p className="text-xs text-[#575047] leading-relaxed">
                  {data.driftingFriends.filter(
                    (d) => d.friend.lastCaughtUpDaysAgo > 45
                  ).length}{" "}
                  friends you haven&apos;t caught up with in 2+ months shared
                  new bucket-list plans.
                </p>
                <button
                  type="button"
                  onClick={() => setShowPulseModal(true)}
                  className="w-full py-2 rounded-full bg-[#26231F] text-[#FAF7F2] text-xs font-semibold hover:bg-[#3A352E] cursor-pointer"
                >
                  Open Monthly Pulse
                </button>
              </section>

              {/* Your Circle Friend Directory */}
              <section className="bg-white rounded-3xl border border-[#EAE1D5] p-4 space-y-3">
                <h2 className="font-serif-editorial text-base text-[#26231F]">
                  Your Circle
                </h2>
                <div className="space-y-2.5">
                  {myFriends.map((friend) => {
                    const tier = getRelationshipTier(
                      viewerId,
                      friend.id,
                      data.friendships
                    );
                    return (
                      <button
                        key={friend.id}
                        type="button"
                        onClick={() => setProfileUser(friend)}
                        className="w-full flex items-center justify-between gap-2 p-1.5 -mx-1.5 rounded-2xl hover:bg-[#FAF7F2] transition-colors text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Avatar
                            user={friend}
                            size="sm"
                            ring={tier === "close_friend"}
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-[#26231F] truncate">
                              {friend.name}
                            </div>
                            <div className="text-[11px] text-[#8C8377] truncate">
                              {friend.city}
                            </div>
                          </div>
                        </div>
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#F5EFE6] text-[#686056]">
                          View
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            </>
          )}
        </aside>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-[#EAE1D5] px-2 py-2 flex justify-around z-40">
        {(
          [
            { id: "circle", label: "Home", icon: Home, disabled: isPublicVisitor },
            { id: "explore", label: "Explore", icon: Compass, disabled: false },
            { id: "chats", label: "Chats", icon: MessageCircleHeart, disabled: isPublicVisitor },
            { id: "board", label: "Profile", icon: BookOpen, disabled: isPublicVisitor },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              disabled={item.disabled}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] font-semibold ${
                active ? "text-[#C8603C]" : "text-[#7A7166]"
              } disabled:opacity-35`}
            >
              <Icon className="w-5 h-5" />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Modals & Social Overlays */}
      <CreateGoalModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        friends={myFriends}
        onCreate={handleCreateGoal}
      />

      <AddUpdateModal
        goal={updateTargetGoal}
        friends={myFriends}
        onClose={() => setUpdateTargetGoal(null)}
        onSubmit={handleAddUpdate}
      />

      <PulseDigestModal
        open={showPulseModal}
        onClose={() => setShowPulseModal(false)}
        driftingFriends={data.driftingFriends}
        onStartReconnectChat={handleStartReconnectChat}
      />

      <YearInReviewModal
        open={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        viewer={viewer}
        goals={data.visibleGoals}
        usersById={usersById}
      />

      <StoryViewerModal
        friend={storyFriend}
        goals={storyGoals}
        viewerId={viewerId}
        onClose={() => setStoryFriend(null)}
        onJoin={handleJoinGoal}
        onQuickReply={handleStoryQuickReply}
        onOpenProfile={setProfileUser}
      />

      <FriendProfileModal
        user={profileUser}
        relationshipTier={
          profileUser
            ? getRelationshipTier(viewerId, profileUser.id, data.friendships)
            : "public"
        }
        goals={data.visibleGoals}
        viewerId={viewerId}
        onClose={() => setProfileUser(null)}
        onMessage={handleStartReconnectChat}
        onJoin={handleJoinGoal}
      />

      <GoalGuideModal
        goal={activeGuideGoal}
        viewerId={viewerId}
        onClose={() => setGuideGoalId(null)}
        onGenerateGuide={handleGenerateGuide}
        onToggleStep={handleToggleGuideStep}
        onAddStep={handleAddGuideStep}
        onJoinGoal={handleJoinGoal}
      />

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 bg-[#26231F] text-[#FAF7F2] px-4 py-2.5 rounded-full text-xs font-medium shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
