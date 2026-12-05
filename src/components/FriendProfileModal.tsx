"use client";

import { useState } from "react";
import {
  Camera,
  CheckCircle2,
  MapPin,
  MessageCircleHeart,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { User, VisibleGoal } from "@/lib/types";
import { Avatar } from "./Avatar";

interface FriendProfileModalProps {
  user: User | null;
  relationshipTier: "self" | "close_friend" | "friend" | "public";
  goals: VisibleGoal[];
  viewerId: string;
  onClose: () => void;
  onMessage: (user: User, goal?: VisibleGoal) => Promise<void>;
  onJoin: (goal: VisibleGoal) => Promise<void>;
}

export function FriendProfileModal({
  user,
  relationshipTier,
  goals,
  viewerId,
  onClose,
  onMessage,
  onJoin,
}: FriendProfileModalProps) {
  const [tab, setTab] = useState<"photos" | "2026" | "someday">("2026");

  if (!user) return null;

  const userGoals = goals.filter(
    (g) =>
      g.authorId === user.id ||
      g.updates.some((u) =>
        u.coCompletedWith.some(
          (c) => c.userId === user.id && c.status === "approved"
        )
      )
  );
  const goals2026 = userGoals.filter((g) => g.board === "2026");
  const goalsSomeday = userGoals.filter((g) => g.board === "someday");
  const achievedCount = userGoals.filter((g) => g.status === "achieved").length;
  const photos = userGoals.flatMap((g) =>
    g.updates.flatMap((u) =>
      u.photos.map((photo) => ({
        photo,
        title: g.title,
        reflection: u.reflection,
      }))
    )
  );

  return (
    <div className="fixed inset-0 z-50 bg-[#26231F]/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#FAF7F2] w-full max-w-xl rounded-3xl border border-[#E6DDD0] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Cover Banner */}
        <div className="h-28 bg-gradient-to-r from-[#E6C5AE] via-[#D8E2D9] to-[#EBD8BC] relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3.5 right-3.5 p-1.5 rounded-full bg-white/80 hover:bg-white text-[#26231F] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Profile Header */}
        <div className="px-6 pb-4 -mt-10 relative">
          <div className="flex items-end justify-between gap-3">
            <div className="p-1 rounded-full bg-[#FAF7F2]">
              <Avatar
                user={user}
                size="lg"
                ring={relationshipTier === "close_friend"}
              />
            </div>

            {user.id !== viewerId && viewerId !== "public_visitor" && (
              <button
                type="button"
                onClick={async () => {
                  await onMessage(user, goals2026[0]);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#C8603C] text-white text-xs font-semibold hover:bg-[#B25130] cursor-pointer shadow-xs"
              >
                <MessageCircleHeart className="w-3.5 h-3.5" />
                Message
              </button>
            )}
          </div>

          <div className="mt-3">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-serif-editorial text-2xl text-[#26231F]">
                {user.name}
              </h2>
              {relationshipTier === "close_friend" && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E6EFE8] text-[#2F593A]">
                  Close Friend
                </span>
              )}
              {relationshipTier === "friend" && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F2EBE0] text-[#686056]">
                  Friend
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-[#7A7166] mt-0.5">
              <span>{user.handle}</span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {user.city}
              </span>
            </div>
            <p className="text-sm text-[#4D463E] mt-2 leading-relaxed">
              {user.bio}
            </p>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-3 gap-2 mt-4">
            <div className="bg-white rounded-2xl border border-[#EAE1D5] p-3 text-center">
              <div className="font-serif-editorial text-xl text-[#26231F]">
                {goals2026.length}
              </div>
              <div className="text-[11px] text-[#8C8377]">2026 Goals</div>
            </div>
            <div className="bg-white rounded-2xl border border-[#EAE1D5] p-3 text-center">
              <div className="font-serif-editorial text-xl text-[#2F593A]">
                {achievedCount}
              </div>
              <div className="text-[11px] text-[#8C8377]">Achieved</div>
            </div>
            <div className="bg-white rounded-2xl border border-[#EAE1D5] p-3 text-center">
              <div className="font-serif-editorial text-xl text-[#9A4E31]">
                {photos.length}
              </div>
              <div className="text-[11px] text-[#8C8377]">Photo Memories</div>
            </div>
          </div>

          {/* Profile Tabs */}
          <div className="flex items-center gap-1.5 mt-4 border-b border-[#EAE1D5] pb-3">
            {(
              [
                { id: "2026", label: "2026 Board" },
                { id: "photos", label: `Memories (${photos.length})` },
                { id: "someday", label: "Someday List" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  tab === t.id
                    ? "bg-[#26231F] text-[#FAF7F2]"
                    : "bg-white text-[#686056] hover:bg-[#F2EBE0]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Body */}
        <div className="px-6 pb-6 overflow-y-auto flex-1">
          {tab === "photos" ? (
            photos.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#8C8377] space-y-1">
                <Camera className="w-6 h-6 mx-auto opacity-50" />
                <p>No shared photo memories visible to you yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {photos.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl overflow-hidden bg-white border border-[#EAE1D5]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.photo}
                      alt={item.title}
                      className="w-full h-36 object-cover"
                    />
                    <div className="p-2.5">
                      <div className="text-xs font-semibold text-[#26231F] truncate">
                        {item.title}
                      </div>
                      <p className="text-[11px] text-[#7A7166] line-clamp-2 mt-0.5 italic">
                        “{item.reflection}”
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            <div className="space-y-2.5">
              {(tab === "2026" ? goals2026 : goalsSomeday).map((g) => (
                <div
                  key={g.id}
                  className="bg-white rounded-2xl border border-[#EAE1D5] p-4 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {g.status === "achieved" ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2F593A]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Achieved
                        </span>
                      ) : g.intent === "looking_for_company" ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#B24E2B]">
                          <Users className="w-3.5 h-3.5" />
                          Looking for company
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4D6E55]">
                          <Sparkles className="w-3.5 h-3.5" />
                          Solo milestone
                        </span>
                      )}
                      {g.timeframe && (
                        <span className="text-[11px] text-[#8C8377]">
                          • {g.timeframe}
                        </span>
                      )}
                    </div>
                    <h4 className="font-serif-editorial text-base text-[#26231F]">
                      {g.title}
                    </h4>
                    {g.note && (
                      <p className="text-xs text-[#686056] line-clamp-2">
                        {g.note}
                      </p>
                    )}
                  </div>

                  {g.authorId !== viewerId &&
                    viewerId !== "public_visitor" &&
                    g.intent === "looking_for_company" &&
                    g.status !== "achieved" && (
                      <button
                        type="button"
                        onClick={async () => {
                          await onJoin(g);
                          onClose();
                        }}
                        className="shrink-0 px-3 py-1.5 rounded-full bg-[#FCECE6] text-[#B24E2B] text-xs font-semibold hover:bg-[#F7DFD5] cursor-pointer"
                      >
                        I&apos;m in!
                      </button>
                    )}
                </div>
              ))}
              {(tab === "2026" ? goals2026 : goalsSomeday).length === 0 && (
                <p className="text-xs text-[#8C8377] py-6 text-center">
                  No goals visible on this list yet.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
