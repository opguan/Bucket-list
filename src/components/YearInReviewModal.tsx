"use client";

import { Award, CheckCircle2, HeartHandshake, Sparkles, X } from "lucide-react";
import { User, VisibleGoal } from "@/lib/types";

interface YearInReviewModalProps {
  open: boolean;
  onClose: () => void;
  viewer?: User;
  goals: VisibleGoal[];
  usersById: Record<string, User>;
}

export function YearInReviewModal({
  open,
  onClose,
  viewer,
  goals,
  usersById,
}: YearInReviewModalProps) {
  if (!open) return null;

  const my2026Goals = goals.filter(
    (g) =>
      (g.authorId === viewer?.id || g.sharedWithMeApproved) && g.board === "2026"
  );
  const achieved = my2026Goals.filter((g) => g.status === "achieved");
  const allPhotos = achieved.flatMap((g) =>
    g.updates.flatMap((u) => u.photos.map((p) => ({ photo: p, title: g.title })))
  );

  const reconnectedFriendIds = new Set<string>();
  for (const g of achieved) {
    if (g.authorId !== viewer?.id) reconnectedFriendIds.add(g.authorId);
    for (const u of g.updates) {
      for (const c of u.coCompletedWith) {
        if (c.status === "approved" && c.userId !== viewer?.id) {
          reconnectedFriendIds.add(c.userId);
        }
      }
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#26231F]/55 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#FAF7F2] w-full max-w-xl rounded-3xl border border-[#E6DDD0] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 py-6 bg-gradient-to-br from-[#26231F] via-[#3A322B] to-[#5E3828] text-[#FAF7F2] relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full text-white/70 hover:bg-white/15 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#F2C9A0]">
            <Sparkles className="w-3.5 h-3.5" />
            2026 Year in Review
          </span>
          <h2 className="font-serif-editorial text-3xl mt-1.5">
            {viewer ? `${viewer.name.split(" ")[0]}'s 2026 Chapter` : "2026 Recap"}
          </h2>
          <p className="text-xs text-[#E4D8C8] mt-1">
            A quiet look back at the goals you lived out and the friends who
            shared them with you.
          </p>

          <div className="grid grid-cols-3 gap-3 mt-5">
            <div className="bg-white/10 rounded-2xl p-3 backdrop-blur-xs">
              <div className="flex items-center gap-1.5 text-[#F2C9A0] text-xs">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Achieved
              </div>
              <div className="font-serif-editorial text-2xl mt-1">
                {achieved.length}
              </div>
            </div>
            <div className="bg-white/10 rounded-2xl p-3 backdrop-blur-xs">
              <div className="flex items-center gap-1.5 text-[#C5DEC9] text-xs">
                <HeartHandshake className="w-3.5 h-3.5" />
                Co-memories
              </div>
              <div className="font-serif-editorial text-2xl mt-1">
                {reconnectedFriendIds.size}
              </div>
            </div>
            <div className="bg-white/10 rounded-2xl p-3 backdrop-blur-xs">
              <div className="flex items-center gap-1.5 text-[#F2DFB6] text-xs">
                <Award className="w-3.5 h-3.5" />
                Still ahead
              </div>
              <div className="font-serif-editorial text-2xl mt-1">
                {Math.max(0, my2026Goals.length - achieved.length)}
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-5 overflow-y-auto flex-1">
          {allPhotos.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#7A7166] mb-2.5">
                Photo Highlights
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {allPhotos.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl overflow-hidden border border-[#E6DDD0] bg-white"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.photo}
                      alt={item.title}
                      className="w-full h-32 object-cover"
                    />
                    <div className="px-3 py-2 text-xs font-medium text-[#3D3730] truncate">
                      {item.title}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#7A7166] mb-2.5">
              Completed Milestones
            </h3>
            <div className="space-y-2.5">
              {achieved.map((g) => (
                <div
                  key={g.id}
                  className="bg-white rounded-2xl border border-[#EAE1D5] p-3.5"
                >
                  <div className="font-serif-editorial text-base text-[#26231F]">
                    {g.title}
                  </div>
                  {g.updates[0]?.reflection && (
                    <p className="text-xs text-[#686056] mt-1 italic line-clamp-2">
                      “{g.updates[0].reflection}”
                    </p>
                  )}
                </div>
              ))}
              {achieved.length === 0 && (
                <p className="text-sm text-[#7A7166]">
                  Mark a 2026 goal as achieved to start building your chapter!
                </p>
              )}
            </div>
          </div>

          {reconnectedFriendIds.size > 0 && (
            <div className="rounded-2xl bg-[#EDF3EE] border border-[#D4E3D7] p-4 text-xs text-[#2F5238]">
              Shared memories this year with{" "}
              <span className="font-semibold">
                {[...reconnectedFriendIds]
                  .map((id) => usersById[id]?.name)
                  .filter(Boolean)
                  .join(", ")}
              </span>
              .
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
