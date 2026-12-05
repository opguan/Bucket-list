"use client";

import { useState } from "react";
import { Camera, CheckCircle2, Lock, Sparkles, Users, X } from "lucide-react";
import { AudienceLevel, AudienceRule, User, VisibleGoal } from "@/lib/types";
import { formatAudienceLabel } from "@/lib/privacy";

const SAMPLE_PHOTOS = [
  { label: "Kyoto Sunset", url: "/photos/kyoto-autumn.svg" },
  { label: "Coastal Hike", url: "/photos/coastal-hike.svg" },
  { label: "Pottery Studio", url: "/photos/pottery-studio.svg" },
  { label: "Morning Run", url: "/photos/half-marathon.svg" },
  { label: "Sunday Bread", url: "/photos/sourdough-sunday.svg" },
];

interface AddUpdateModalProps {
  goal: VisibleGoal | null;
  friends: User[];
  onClose: () => void;
  onSubmit: (
    goalId: string,
    payload: {
      kind: "milestone_achieved" | "progress_note";
      reflection: string;
      photos: string[];
      audience: AudienceRule;
      coCompletedUserIds: string[];
    }
  ) => Promise<void>;
}

export function AddUpdateModal({
  goal,
  friends,
  onClose,
  onSubmit,
}: AddUpdateModalProps) {
  const [kind, setKind] = useState<"milestone_achieved" | "progress_note">(
    "milestone_achieved"
  );
  const [reflection, setReflection] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [audienceLevel, setAudienceLevel] = useState<AudienceLevel>(
    goal?.audience.level ?? "friends"
  );
  const [customIds, setCustomIds] = useState<string[]>([]);
  const [coIds, setCoIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  if (!goal) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotos((prev) => [...prev, reader.result as string]);
      }
    };
    reader.readAsDataURL(file);
  };

  const toggleSamplePhoto = (url: string) => {
    setPhotos((prev) =>
      prev.includes(url) ? prev.filter((p) => p !== url) : [...prev, url]
    );
  };

  const toggleCoUser = (uid: string) => {
    setCoIds((prev) =>
      prev.includes(uid) ? prev.filter((id) => id !== uid) : [...prev, uid]
    );
  };

  const toggleCustomUser = (uid: string) => {
    setCustomIds((prev) =>
      prev.includes(uid) ? prev.filter((id) => id !== uid) : [...prev, uid]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reflection.trim() || saving) return;
    setSaving(true);
    try {
      await onSubmit(goal.id, {
        kind,
        reflection,
        photos,
        audience:
          audienceLevel === "custom"
            ? { level: "custom", allowedUserIds: customIds }
            : { level: audienceLevel },
        coCompletedUserIds: coIds,
      });
      setReflection("");
      setPhotos([]);
      setCoIds([]);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#26231F]/45 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="bg-[#FAF7F2] w-full max-w-lg rounded-3xl border border-[#E6DDD0] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="px-6 py-4 bg-white border-b border-[#EDE5D9] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9A5B3F]">
              Journal Update
            </p>
            <h2 className="font-serif-editorial text-lg font-medium text-[#26231F] line-clamp-1">
              {goal.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-[#7A7166] hover:bg-[#F3ECE1] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-5 overflow-y-auto flex-1"
        >
          {/* Kind */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setKind("milestone_achieved")}
              className={`p-3 rounded-2xl border text-left cursor-pointer ${
                kind === "milestone_achieved"
                  ? "bg-[#E6EFE8] border-[#4D6E55] text-[#284D31]"
                  : "bg-white border-[#E6DDD0] text-[#575047]"
              }`}
            >
              <div className="flex items-center gap-1.5 text-sm font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                Mark Achieved
              </div>
              <p className="text-[11px] opacity-80 mt-0.5">
                Celebrate & add to Year in Review
              </p>
            </button>

            <button
              type="button"
              onClick={() => setKind("progress_note")}
              className={`p-3 rounded-2xl border text-left cursor-pointer ${
                kind === "progress_note"
                  ? "bg-[#FBF0DC] border-[#C9912E] text-[#7A5311]"
                  : "bg-white border-[#E6DDD0] text-[#575047]"
              }`}
            >
              <div className="flex items-center gap-1.5 text-sm font-semibold">
                <Sparkles className="w-4 h-4" />
                Progress Check-in
              </div>
              <p className="text-[11px] opacity-80 mt-0.5">
                Share a moment along the way
              </p>
            </button>
          </div>

          {/* Reflection */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#7A7166] mb-1.5">
              Your personal reflection
            </label>
            <textarea
              required
              rows={3}
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              placeholder="How did it feel? What will you remember most?"
              className="w-full px-4 py-3 rounded-2xl bg-white border border-[#DFD5C6] text-sm font-serif-editorial focus:outline-none focus:border-[#C8603C] resize-none"
            />
          </div>

          {/* Photos */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#7A7166]">
                Add photos (upload or pick a postcard)
              </label>
              <label className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-white border border-[#DFD5C6] text-[#575047] hover:bg-[#F3ECE1] cursor-pointer">
                <Camera className="w-3.5 h-3.5" />
                Upload photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {SAMPLE_PHOTOS.map((sp) => {
                const picked = photos.includes(sp.url);
                return (
                  <button
                    key={sp.url}
                    type="button"
                    onClick={() => toggleSamplePhoto(sp.url)}
                    className={`shrink-0 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                      picked
                        ? "border-[#C8603C] scale-[0.98]"
                        : "border-transparent opacity-80 hover:opacity-100"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={sp.url}
                      alt={sp.label}
                      className="w-20 h-14 object-cover"
                    />
                  </button>
                );
              })}
            </div>

            {photos.length > 0 && (
              <p className="text-[11px] text-[#4D6E55] font-medium">
                {photos.length} photo{photos.length > 1 ? "s" : ""} attached
              </p>
            )}
          </div>

          {/* Co-completed with friends */}
          <div className="p-4 rounded-2xl bg-white border border-[#EAE1D5] space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#7A7166]">
              <Users className="w-3.5 h-3.5" />
              Did you do this with a friend? (Co-completed memory)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {friends.map((f) => {
                const picked = coIds.includes(f.id);
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => toggleCoUser(f.id)}
                    className={`px-3 py-1 rounded-full text-xs font-medium border cursor-pointer ${
                      picked
                        ? "bg-[#4D6E55] text-white border-[#4D6E55]"
                        : "bg-[#FAF7F2] text-[#575047] border-[#E2D8C8]"
                    }`}
                  >
                    {picked ? "✓ " : "+ "}
                    {f.name}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-[#8C8377]">
              Tagged friends get an approval prompt before it appears on their
              timeline.
            </p>
          </div>

          {/* Layer 2 Privacy */}
          <div className="p-4 rounded-2xl bg-white border border-[#EAE1D5] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#7A7166]">
                <Lock className="w-3.5 h-3.5" />
                Who can see this reflection & photos?
              </span>
              <span className="text-[11px] text-[#9A8A76]">
                Goal is: {formatAudienceLabel(goal.audience)}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "friends", label: "All Friends" },
                  { id: "close_friends", label: "Close Friends only" },
                  { id: "custom", label: "Specific Friends" },
                  { id: "only_me", label: "Only Me (Private journal)" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAudienceLevel(opt.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer ${
                    audienceLevel === opt.id
                      ? "bg-[#FCECE6] border-[#C8603C] text-[#9A4021]"
                      : "bg-[#FAF7F2] border-[#E6DDD0] text-[#686056]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            {audienceLevel === "custom" && (
              <div className="pt-1 flex flex-wrap gap-1.5">
                {friends.map((f) => {
                  const picked = customIds.includes(f.id);
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => toggleCustomUser(f.id)}
                      className={`px-2.5 py-1 rounded-full text-xs border cursor-pointer ${
                        picked
                          ? "bg-[#4D6E55] text-white border-[#4D6E55]"
                          : "bg-white text-[#575047] border-[#DFD5C6]"
                      }`}
                    >
                      {picked ? "✓ " : "+ "}
                      {f.name}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-full text-xs font-medium text-[#686056] hover:bg-[#EDE5D9] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!reflection.trim() || saving}
              className="px-6 py-2.5 rounded-full text-xs font-semibold bg-[#C8603C] text-white hover:bg-[#B25130] disabled:opacity-40 cursor-pointer"
            >
              {saving ? "Posting..." : "Post Reflection"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
