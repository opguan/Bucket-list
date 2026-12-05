"use client";

import { Clock, MessageSquareHeart, Sparkles, X } from "lucide-react";
import { User, VisibleGoal } from "@/lib/types";
import { Avatar } from "./Avatar";

interface DriftingFriendEntry {
  friend: User;
  activeGoals: VisibleGoal[];
  recentMilestones: VisibleGoal[];
}

interface PulseDigestModalProps {
  open: boolean;
  onClose: () => void;
  driftingFriends: DriftingFriendEntry[];
  onStartReconnectChat: (
    friend: User,
    goal?: VisibleGoal
  ) => Promise<void>;
}

export function PulseDigestModal({
  open,
  onClose,
  driftingFriends,
  onStartReconnectChat,
}: PulseDigestModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#26231F]/45 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="bg-[#FAF7F2] w-full max-w-lg rounded-3xl border border-[#E6DDD0] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 py-5 bg-gradient-to-br from-[#F7E7D8] via-[#FAF2E8] to-[#ECF2EC] border-b border-[#E8DFD2] flex items-start justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#9A4E31]">
              <Sparkles className="w-3.5 h-3.5" />
              December Monthly Pulse
            </span>
            <h2 className="font-serif-editorial text-2xl text-[#26231F] mt-1">
              Friends you haven&apos;t caught up with lately
            </h2>
            <p className="text-xs text-[#686056] mt-1">
              Life gets busy—here&apos;s what your circle is hoping to do next so
              you have an easy reason to reach out.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-[#686056] hover:bg-white/70 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto flex-1">
          {driftingFriends.length === 0 ? (
            <p className="text-sm text-[#7A7166]">
              Switch to a friend account (like Maya) to see your personalized
              Monthly Pulse.
            </p>
          ) : (
            driftingFriends.map(({ friend, activeGoals, recentMilestones }) => {
              const months = Math.max(
                1,
                Math.round(friend.lastCaughtUpDaysAgo / 30)
              );
              const featuredGoal = activeGoals[0];

              return (
                <div
                  key={friend.id}
                  className="bg-white rounded-2xl border border-[#EAE1D5] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Avatar user={friend} />
                      <div>
                        <div className="font-semibold text-sm text-[#26231F]">
                          {friend.name}
                        </div>
                        <div className="inline-flex items-center gap-1 text-xs text-[#9A5B3F]">
                          <Clock className="w-3 h-3" />
                          {friend.lastCaughtUpDaysAgo > 40
                            ? `Haven't caught up in ~${months} months`
                            : `Last caught up ${friend.lastCaughtUpDaysAgo} days ago`}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={async () => {
                        await onStartReconnectChat(friend, featuredGoal);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#C8603C] text-white hover:bg-[#B25130] cursor-pointer"
                    >
                      <MessageSquareHeart className="w-3.5 h-3.5" />
                      Say hi
                    </button>
                  </div>

                  {featuredGoal && (
                    <div className="rounded-xl bg-[#FAF7F2] px-3.5 py-2.5 border border-[#EFE7DB]">
                      <span className="text-[11px] font-medium text-[#8C8377]">
                        Currently dreaming of:
                      </span>
                      <p className="font-serif-editorial text-sm text-[#26231F] mt-0.5">
                        {featuredGoal.title}
                      </p>
                    </div>
                  )}

                  {recentMilestones.length > 0 && (
                    <p className="text-xs text-[#4D6E55]">
                      🎉 Recently achieved:{" "}
                      <span className="font-medium">
                        {recentMilestones[0].title}
                      </span>
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
