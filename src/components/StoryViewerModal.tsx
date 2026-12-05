"use client";

import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
  Send,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { User, VisibleGoal } from "@/lib/types";
import { Avatar } from "./Avatar";

interface StoryViewerModalProps {
  friend: User | null;
  goals: VisibleGoal[];
  viewerId: string;
  onClose: () => void;
  onJoin: (goal: VisibleGoal) => Promise<void>;
  onQuickReply: (friend: User, goal: VisibleGoal, text: string) => Promise<void>;
  onOpenProfile: (user: User) => void;
}

export function StoryViewerModal({
  friend,
  goals,
  viewerId,
  onClose,
  onJoin,
  onQuickReply,
  onOpenProfile,
}: StoryViewerModalProps) {
  const [index, setIndex] = useState(0);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);

  if (!friend || goals.length === 0) return null;

  const safeIndex = Math.min(index, goals.length - 1);
  const current = goals[safeIndex];
  const latestUpdate = current.updates[0];
  const heroPhoto = latestUpdate?.photos[0];
  const isOwner = friend.id === viewerId;

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || sending) return;
    setSending(true);
    try {
      await onQuickReply(friend, current, replyText.trim());
      setReplyText("");
      onClose();
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#181614]/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6">
      <div className="relative w-full max-w-[420px] h-[86vh] max-h-[760px] rounded-[2rem] overflow-hidden bg-[#26231F] text-white shadow-2xl flex flex-col border border-white/10">
        {/* Progress bars */}
        <div className="absolute top-3 inset-x-4 z-20 flex gap-1.5">
          {goals.map((g, i) => (
            <div
              key={g.id}
              className="h-1 flex-1 rounded-full bg-white/25 overflow-hidden"
            >
              <div
                className={`h-full rounded-full bg-white transition-all duration-300 ${
                  i < safeIndex
                    ? "w-full"
                    : i === safeIndex
                    ? "w-full"
                    : "w-0"
                }`}
              />
            </div>
          ))}
        </div>

        {/* Header */}
        <div className="absolute top-7 inset-x-4 z-20 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenProfile(friend);
            }}
            className="flex items-center gap-2.5 text-left cursor-pointer group"
          >
            <Avatar user={friend} size="sm" />
            <div>
              <div className="text-xs font-semibold text-white group-hover:underline">
                {friend.name}
              </div>
              <div className="text-[11px] text-white/75">
                {current.board === "2026" ? "2026 Board" : "Someday List"}
                {current.timeframe ? ` • ${current.timeframe}` : ""}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-black/30 hover:bg-black/50 text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Visual Backdrop */}
        <div className="relative flex-1 flex flex-col justify-end overflow-hidden">
          {heroPhoto ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={heroPhoto}
                alt={current.title}
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/45" />
            </>
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#6B3B2A] via-[#3F332C] to-[#26382C]" />
          )}

          {/* Left / Right tap zones */}
          {safeIndex > 0 && (
            <button
              type="button"
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
              className="absolute left-2 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/30 hover:bg-black/50 text-white cursor-pointer"
              aria-label="Previous"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
          {safeIndex < goals.length - 1 && (
            <button
              type="button"
              onClick={() => setIndex((i) => Math.min(goals.length - 1, i + 1))}
              className="absolute right-2 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/30 hover:bg-black/50 text-white cursor-pointer"
              aria-label="Next"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}

          {/* Story Content */}
          <div className="relative z-10 p-6 pb-5 space-y-3">
            <div className="flex items-center gap-2 flex-wrap">
              {current.intent === "looking_for_company" ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#C8603C] text-white">
                  <Users className="w-3.5 h-3.5" />
                  Looking for company
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#4D6E55] text-white">
                  <Sparkles className="w-3.5 h-3.5" />
                  Solo milestone
                </span>
              )}
              {current.location && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-white/15 backdrop-blur-xs text-white">
                  <MapPin className="w-3 h-3" />
                  {current.location}
                </span>
              )}
            </div>

            <h3 className="font-serif-editorial text-2xl leading-snug text-white">
              {current.title}
            </h3>

            {latestUpdate ? (
              <p className="font-serif-editorial text-sm leading-relaxed text-white/90 bg-black/30 backdrop-blur-xs rounded-2xl p-3.5 border border-white/10">
                “{latestUpdate.reflection}”
              </p>
            ) : (
              current.note && (
                <p className="text-sm leading-relaxed text-white/85">
                  {current.note}
                </p>
              )
            )}

            {!isOwner &&
              current.intent === "looking_for_company" &&
              current.status !== "achieved" && (
                <button
                  type="button"
                  onClick={async () => {
                    await onJoin(current);
                    onClose();
                  }}
                  className="w-full py-2.5 rounded-full bg-white text-[#26231F] text-xs font-bold hover:bg-[#FAF7F2] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Heart className="w-3.5 h-3.5 text-[#C8603C] fill-current" />
                  I&apos;m in! Let&apos;s do this together
                </button>
              )}
          </div>
        </div>

        {/* Bottom quick reply bar */}
        {!isOwner && viewerId !== "public_visitor" && (
          <form
            onSubmit={handleSendReply}
            className="p-3 bg-[#1C1917] border-t border-white/10 flex items-center gap-2"
          >
            <input
              type="text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder={`Reply to ${friend.name.split(" ")[0]}'s goal...`}
              className="flex-1 px-4 py-2 rounded-full bg-white/10 border border-white/15 text-xs text-white placeholder:text-white/50 focus:outline-none focus:border-white/40"
            />
            <button
              type="submit"
              disabled={!replyText.trim() || sending}
              className="p-2 rounded-full bg-[#C8603C] text-white disabled:opacity-40 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
