"use client";

import { useState } from "react";
import {
  BookmarkPlus,
  Camera,
  CheckCircle2,
  Compass,
  Globe,
  Heart,
  Lock,
  MapPin,
  MessageCircle,
  Send,
  Sparkles,
  Users,
} from "lucide-react";
import { User, VisibleGoal } from "@/lib/types";
import { formatAudienceLabel } from "@/lib/privacy";
import { Avatar } from "./Avatar";

interface GoalCardProps {
  goal: VisibleGoal;
  viewerId: string;
  usersById: Record<string, User>;
  isExplore?: boolean;
  onJoin: (goal: VisibleGoal) => void;
  onCheer: (goalId: string) => void;
  onComment: (goalId: string, text: string) => Promise<void>;
  onReactUpdate: (
    goalId: string,
    updateId: string,
    emoji: "🎉" | "💛" | "🙌"
  ) => void;
  onOpenAddUpdate: (goal: VisibleGoal) => void;
  onOpenProfile: (user: User) => void;
  onOpenGuide: (goal: VisibleGoal) => void;
  onSaveToMyList?: (goal: VisibleGoal) => void;
}

function getCoverVisual(goal: VisibleGoal): {
  photo?: string;
  gradient: string;
  accentText: string;
} {
  // 1. Prefer an actual reflection photo if present
  const firstUpdatePhoto = goal.updates.find((u) => u.photos.length > 0)
    ?.photos[0];
  if (firstUpdatePhoto) {
    return {
      photo: firstUpdatePhoto,
      gradient: "",
      accentText: "text-white",
    };
  }

  // 2. Match atmospheric cover postcards for dreaming/in-progress visual goals
  const text = `${goal.title} ${goal.location ?? ""}`.toLowerCase();
  if (text.includes("kyoto") || text.includes("japan") || text.includes("tokyo")) {
    return {
      photo: "/photos/kyoto-autumn.svg",
      gradient: "",
      accentText: "text-white",
    };
  }
  if (text.includes("dolomites") || text.includes("alps")) {
    return {
      photo: "/photos/dolomites.svg",
      gradient: "",
      accentText: "text-white",
    };
  }
  if (text.includes("boulder") || text.includes("climb")) {
    return {
      photo: "/photos/bouldering.svg",
      gradient: "",
      accentText: "text-white",
    };
  }
  if (text.includes("scotland") || text.includes("highlands")) {
    return {
      photo: "/photos/scotland-train.svg",
      gradient: "",
      accentText: "text-white",
    };
  }
  if (text.includes("marathon") || text.includes("21k")) {
    return {
      photo: "/photos/half-marathon.svg",
      gradient: "",
      accentText: "text-white",
    };
  }

  // 3. Stylish warm editorial mood card for text/milestone posts
  if (goal.intent === "solo_milestone") {
    return {
      gradient: "from-[#2F4736] via-[#3F5D47] to-[#56735B]",
      accentText: "text-[#FAF7F2]",
    };
  }
  return {
    gradient: "from-[#8F4329] via-[#B45635] to-[#D48358]",
    accentText: "text-[#FAF7F2]",
  };
}

export function GoalCard({
  goal,
  viewerId,
  usersById,
  isExplore = false,
  onJoin,
  onCheer,
  onComment,
  onReactUpdate,
  onOpenAddUpdate,
  onOpenProfile,
  onOpenGuide,
  onSaveToMyList,
}: GoalCardProps) {
  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [showAllComments, setShowAllComments] = useState(false);

  const author = usersById[goal.authorId];
  const isOwner = goal.authorId === viewerId;
  const isPublicVisitor = viewerId === "public_visitor";
  const hasJoined = goal.interestedUserIds.includes(viewerId);
  const hasCheered = goal.cheersUserIds.includes(viewerId);

  const latestUpdate = goal.updates[0];
  const visual = getCoverVisual(goal);

  const approvedCo =
    latestUpdate?.coCompletedWith
      .filter((c) => c.status === "approved")
      .map((c) => usersById[c.userId]?.name)
      .filter(Boolean) ?? [];

  const pendingCo =
    latestUpdate?.coCompletedWith
      .filter((c) => c.status === "pending")
      .map((c) => usersById[c.userId]?.name)
      .filter(Boolean) ?? [];

  const tighterPrivacy =
    latestUpdate && latestUpdate.audience.level !== goal.audience.level;

  const visibleComments = showAllComments
    ? goal.comments
    : goal.comments.slice(-2);

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || submittingComment) return;
    setSubmittingComment(true);
    try {
      await onComment(goal.id, commentText.trim());
      setCommentText("");
    } finally {
      setSubmittingComment(false);
    }
  };

  return (
    <article className="bg-white rounded-3xl border border-[#EAE1D5] shadow-[0_2px_14px_rgba(38,35,31,0.04)] overflow-hidden">
      {/* Social Post Header */}
      <div className="px-4 py-3.5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => author && onOpenProfile(author)}
          className="flex items-center gap-3 min-w-0 text-left group cursor-pointer"
        >
          <Avatar
            user={author}
            ring={goal.status === "achieved" || goal.updates.length > 0}
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-semibold text-sm text-[#26231F] group-hover:underline truncate">
                {author?.name ?? "Friend"}
              </span>
              {approvedCo.length > 0 && (
                <span className="text-xs text-[#686056]">
                  with{" "}
                  <span className="font-semibold text-[#26231F]">
                    {approvedCo.map((n) => n.split(" ")[0]).join(", ")}
                  </span>
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-[#8C8377] mt-0.5">
              {goal.location ? (
                <span className="inline-flex items-center gap-0.5">
                  <MapPin className="w-3 h-3" />
                  {goal.location}
                </span>
              ) : (
                <span>{author?.city}</span>
              )}
              <span>•</span>
              <span>
                {goal.board === "2026" ? "2026 Board" : "Someday List"}
              </span>
              {goal.timeframe && (
                <>
                  <span>•</span>
                  <span>{goal.timeframe}</span>
                </>
              )}
            </div>
          </div>
        </button>

        {/* Audience pill */}
        <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#FAF7F2] border border-[#EAE1D5] text-[#686056]">
          {goal.audience.level === "public" ? (
            <Globe className="w-3 h-3" />
          ) : (
            <Lock className="w-3 h-3" />
          )}
          {formatAudienceLabel(goal.audience)}
        </span>
      </div>

      {/* Full-Bleed Visual Media / Editorial Mood Card */}
      <div className="relative w-full overflow-hidden">
        {visual.photo ? (
          <div className="relative w-full h-72 sm:h-80 bg-[#EFE9DF]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={visual.photo}
              alt={goal.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/20" />

            {/* Floating top-left status/intent badge */}
            <div className="absolute top-3.5 left-3.5 flex items-center gap-1.5 flex-wrap">
              {goal.status === "achieved" ? (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-[#2F593A]/90 backdrop-blur-xs text-white shadow-xs">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Achieved
                </span>
              ) : goal.intent === "looking_for_company" ? (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-[#C8603C]/95 backdrop-blur-xs text-white shadow-xs">
                  <Users className="w-3.5 h-3.5" />
                  Looking for company
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-[#26231F]/80 backdrop-blur-xs text-white">
                  <Sparkles className="w-3.5 h-3.5" />
                  Solo milestone
                </span>
              )}
            </div>

            {/* Bottom headline overlay */}
            <div className="absolute bottom-4 inset-x-4 text-white">
              <h3 className="font-serif-editorial text-2xl sm:text-[26px] leading-tight drop-shadow-xs">
                {goal.title}
              </h3>
              <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                {goal.tags.map((t) => (
                  <span
                    key={t}
                    className="px-2 py-0.5 rounded-full text-[11px] bg-white/20 backdrop-blur-xs text-white"
                  >
                    #{t.toLowerCase().replace(/\s+/g, "")}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div
            className={`w-full min-h-[210px] p-6 bg-gradient-to-br ${visual.gradient} ${visual.accentText} flex flex-col justify-between`}
          >
            <div className="flex items-center justify-between gap-2">
              {goal.status === "achieved" ? (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-white/20 backdrop-blur-xs">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Milestone Achieved
                </span>
              ) : goal.intent === "looking_for_company" ? (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-white/20 backdrop-blur-xs">
                  <Users className="w-3.5 h-3.5" />
                  Looking for company
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-white/20 backdrop-blur-xs">
                  <Sparkles className="w-3.5 h-3.5" />
                  Solo milestone
                </span>
              )}
              <span className="text-[11px] opacity-80 uppercase tracking-widest">
                {goal.board === "2026" ? "2026" : "Someday"}
              </span>
            </div>

            <div className="my-4">
              <h3 className="font-serif-editorial text-2xl sm:text-[26px] leading-snug">
                {goal.title}
              </h3>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {goal.tags.map((t) => (
                <span
                  key={t}
                  className="px-2.5 py-0.5 rounded-full text-[11px] bg-white/15"
                >
                  #{t.toLowerCase().replace(/\s+/g, "")}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Social Engagement Action Row */}
      <div className="px-4 pt-3 pb-2 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 flex-wrap">
          {!isPublicVisitor && (
            <button
              type="button"
              onClick={() => onCheer(goal.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                hasCheered
                  ? "bg-[#FCECE6] text-[#C8603C]"
                  : "hover:bg-[#F5EFE6] text-[#4A433B]"
              }`}
            >
              <Heart
                className={`w-4 h-4 ${hasCheered ? "fill-current" : ""}`}
              />
              {goal.cheersUserIds.length > 0 ? goal.cheersUserIds.length : "Cheer"}
            </button>
          )}

          {/* Quick emoji reactions on latest reflection */}
          {latestUpdate &&
            (["🎉", "💛", "🙌"] as const).map((emoji) => {
              const group = latestUpdate.reactions.find(
                (r) => r.emoji === emoji
              );
              const count = group?.userIds.length ?? 0;
              const active = group?.userIds.includes(viewerId) ?? false;
              return (
                <button
                  key={emoji}
                  type="button"
                  disabled={isPublicVisitor}
                  onClick={() => onReactUpdate(goal.id, latestUpdate.id, emoji)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs transition-colors border cursor-pointer ${
                    active
                      ? "bg-[#FCECE6] border-[#E8B8A5] text-[#9A4021] font-semibold"
                      : "bg-[#FAF7F2] border-[#ECE4D8] text-[#686056] hover:bg-[#F3ECE1]"
                  } disabled:opacity-60`}
                >
                  <span>{emoji}</span>
                  {count > 0 && <span>{count}</span>}
                </button>
              );
            })}

          {!isOwner &&
            !isExplore &&
            !isPublicVisitor &&
            goal.intent === "looking_for_company" &&
            goal.status !== "achieved" && (
              <button
                type="button"
                onClick={() => onJoin(goal)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ml-1 ${
                  hasJoined
                    ? "bg-[#E6EFE8] text-[#2F593A] hover:bg-[#DAE8DD]"
                    : "bg-[#C8603C] text-white hover:bg-[#B25130] shadow-xs"
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                {hasJoined ? "I'm in! Chat" : "I'm in!"}
              </button>
            )}
        </div>

        <div className="flex items-center gap-1.5">
          {goal.status !== "achieved" && (
            <button
              type="button"
              onClick={() => onOpenGuide(goal)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#FAF7F2] border border-[#E5DCCF] text-[#4A433B] hover:bg-[#F2EBE0] cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5 text-[#C8603C]" />
              {goal.guide
                ? `Plan (${goal.guide.steps.filter((s) => s.done).length}/${goal.guide.steps.length})`
                : "How to start"}
            </button>
          )}

          {isOwner && (
            <button
              type="button"
              onClick={() => onOpenAddUpdate(goal)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#26231F] text-[#FAF7F2] hover:bg-[#3A352E] cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
              {goal.status === "achieved" ? "Add photo" : "Post update"}
            </button>
          )}

          {isExplore && !isOwner && !isPublicVisitor && onSaveToMyList && (
            <button
              type="button"
              onClick={() => onSaveToMyList(goal)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#4D6E55] text-white hover:bg-[#3F5C46] cursor-pointer"
            >
              <BookmarkPlus className="w-3.5 h-3.5" />
              Save to my list
            </button>
          )}
        </div>
      </div>

      {/* Social Caption & Reflection */}
      <div className="px-4 pb-3 space-y-2.5">
        {goal.interestedUserIds.length > 0 && (
          <div className="flex items-center gap-2 text-xs text-[#686056]">
            <div className="flex -space-x-1.5">
              {goal.interestedUserIds.slice(0, 3).map((uid) => (
                <Avatar key={uid} user={usersById[uid]} size="sm" />
              ))}
            </div>
            <span>
              <span className="font-semibold text-[#26231F]">
                {goal.interestedUserIds
                  .map((uid) =>
                    uid === viewerId
                      ? "You"
                      : usersById[uid]?.name.split(" ")[0] ?? "A friend"
                  )
                  .join(", ")}
              </span>{" "}
              want{goal.interestedUserIds.length === 1 &&
              goal.interestedUserIds[0] !== viewerId
                ? "s"
                : ""}{" "}
              to do this together
            </span>
          </div>
        )}

        {/* Reflection quote OR goal note */}
        {latestUpdate ? (
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => author && onOpenProfile(author)}
                className="font-semibold text-sm text-[#26231F] hover:underline cursor-pointer"
              >
                {author?.handle}
              </button>
              {tighterPrivacy && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#F2EAE0] text-[#5F5447]">
                  <Lock className="w-3 h-3" />
                  {formatAudienceLabel(latestUpdate.audience)}
                </span>
              )}
              {isOwner && pendingCo.length > 0 && (
                <span className="text-[11px] text-[#9A5B3F] italic">
                  • Waiting on {pendingCo.join(", ")} to approve co-memory
                </span>
              )}
            </div>
            <p className="font-serif-editorial text-[15px] leading-relaxed text-[#332E29]">
              “{latestUpdate.reflection}”
            </p>
          </div>
        ) : (
          goal.note && (
            <p className="text-sm leading-relaxed text-[#464038]">
              <button
                type="button"
                onClick={() => author && onOpenProfile(author)}
                className="font-semibold text-[#26231F] mr-1.5 hover:underline cursor-pointer"
              >
                {author?.handle}
              </button>
              {goal.note}
            </p>
          )
        )}

        {/* Two-layer privacy notice */}
        {goal.hiddenUpdatesCount > 0 && (
          <div className="px-3 py-2 rounded-xl bg-[#FAF7F2] border border-dashed border-[#DFD4C3] flex items-center gap-2 text-xs text-[#73695D]">
            <Lock className="w-3.5 h-3.5 shrink-0 text-[#9A8A76]" />
            <span>
              {goal.hiddenUpdatesCount} personal reflection
              {goal.hiddenUpdatesCount > 1 ? "s" : ""} & photo update
              {goal.hiddenUpdatesCount > 1 ? "s" : ""} shared with a closer
              circle
            </span>
          </div>
        )}

        {/* Inline Comments */}
        {goal.comments.length > 0 && (
          <div className="pt-1 space-y-1.5">
            {goal.comments.length > 2 && !showAllComments && (
              <button
                type="button"
                onClick={() => setShowAllComments(true)}
                className="text-xs text-[#8C8377] hover:text-[#26231F] cursor-pointer"
              >
                View all {goal.comments.length} comments
              </button>
            )}
            {visibleComments.map((c) => {
              const cAuthor = usersById[c.authorId];
              return (
                <div key={c.id} className="text-xs leading-relaxed text-[#464038]">
                  <button
                    type="button"
                    onClick={() => cAuthor && onOpenProfile(cAuthor)}
                    className="font-semibold text-[#26231F] mr-1.5 hover:underline cursor-pointer"
                  >
                    {cAuthor?.name.split(" ")[0]}
                  </button>
                  {c.text}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Always-accessible inline comment bar (Instagram/Threads feel) */}
      {!isPublicVisitor && (
        <form
          onSubmit={handleCommentSubmit}
          className="px-4 py-2.5 border-t border-[#F2EBE0] bg-[#FCFBF8] flex items-center gap-2.5"
        >
          <MessageCircle className="w-4 h-4 text-[#A49B8E] shrink-0" />
          <input
            type="text"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Add a comment or ask about plans..."
            className="flex-1 bg-transparent text-xs text-[#26231F] placeholder:text-[#9E9588] focus:outline-none"
          />
          {commentText.trim() && (
            <button
              type="submit"
              disabled={submittingComment}
              className="text-xs font-semibold text-[#C8603C] hover:text-[#A44829] flex items-center gap-1 cursor-pointer"
            >
              Post
              <Send className="w-3 h-3" />
            </button>
          )}
        </form>
      )}
    </article>
  );
}
