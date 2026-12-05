"use client";

import { useState } from "react";
import { Globe, Lock, Sparkles, Users, X } from "lucide-react";
import {
  AudienceLevel,
  AudienceRule,
  GOAL_CATEGORIES,
  GoalBoard,
  GoalIntent,
  User,
} from "@/lib/types";

interface CreateGoalModalProps {
  open: boolean;
  onClose: () => void;
  friends: User[];
  onCreate: (payload: {
    title: string;
    note: string;
    board: GoalBoard;
    intent: GoalIntent;
    tags: string[];
    location: string;
    timeframe: string;
    audience: AudienceRule;
    includeGuide: boolean;
  }) => Promise<void>;
}

export function CreateGoalModal({
  open,
  onClose,
  friends,
  onCreate,
}: CreateGoalModalProps) {
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [board, setBoard] = useState<GoalBoard>("2026");
  const [intent, setIntent] = useState<GoalIntent>("looking_for_company");
  const [tags, setTags] = useState<string[]>(["Travel"]);
  const [location, setLocation] = useState("");
  const [timeframe, setTimeframe] = useState("Summer 2026");
  const [audienceLevel, setAudienceLevel] = useState<AudienceLevel>("friends");
  const [customIds, setCustomIds] = useState<string[]>([]);
  const [includeGuide, setIncludeGuide] = useState(true);
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const toggleTag = (tag: string) => {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const toggleCustomUser = (uid: string) => {
    setCustomIds((prev) =>
      prev.includes(uid) ? prev.filter((id) => id !== uid) : [...prev, uid]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || saving) return;
    setSaving(true);
    try {
      await onCreate({
        title,
        note,
        board,
        intent,
        tags,
        location,
        timeframe,
        audience:
          audienceLevel === "custom"
            ? { level: "custom", allowedUserIds: customIds }
            : { level: audienceLevel },
        includeGuide,
      });
      setTitle("");
      setNote("");
      setLocation("");
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#26231F]/45 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="bg-[#FAF7F2] w-full max-w-lg rounded-3xl border border-[#E6DDD0] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="px-6 py-4 bg-white border-b border-[#EDE5D9] flex items-center justify-between">
          <h2 className="font-serif-editorial text-xl font-medium text-[#26231F]">
            Add to your list
          </h2>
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
          {/* Board choice */}
          <div className="grid grid-cols-2 gap-2.5">
            {(
              [
                { id: "2026", label: "2026 Board", sub: "Aiming for this year" },
                {
                  id: "someday",
                  label: "Someday Bucket List",
                  sub: "Timeless dreams",
                },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setBoard(opt.id)}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                  board === opt.id
                    ? "bg-white border-[#C8603C] ring-1 ring-[#C8603C]"
                    : "bg-white/60 border-[#E6DDD0] hover:bg-white"
                }`}
              >
                <div className="text-sm font-semibold text-[#26231F]">
                  {opt.label}
                </div>
                <div className="text-[11px] text-[#7A7166] mt-0.5">
                  {opt.sub}
                </div>
              </button>
            ))}
          </div>

          {/* Title & Note */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#7A7166] mb-1.5">
                What do you want to do or achieve?
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Weekend pottery workshop, Hike in Japan, Run a 10k..."
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#DFD5C6] text-sm focus:outline-none focus:border-[#C8603C]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#7A7166] mb-1.5">
                A little context for friends (optional)
              </label>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Why this matters to you, or what kind of company you'd love..."
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#DFD5C6] text-sm focus:outline-none focus:border-[#C8603C] resize-none"
              />
            </div>
          </div>

          {/* Intent toggle */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#7A7166] mb-2">
              How can friends show up?
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setIntent("looking_for_company")}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                  intent === "looking_for_company"
                    ? "bg-[#FCECE6] border-[#C8603C] text-[#8F3A1E]"
                    : "bg-white border-[#E6DDD0] text-[#575047]"
                }`}
              >
                <div className="flex items-center gap-1.5 text-sm font-semibold">
                  <Users className="w-4 h-4" />
                  Looking for company
                </div>
                <p className="text-[11px] opacity-80 mt-0.5">
                  Friends get an &ldquo;I&apos;m in!&rdquo; button to join you
                </p>
              </button>

              <button
                type="button"
                onClick={() => setIntent("solo_milestone")}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                  intent === "solo_milestone"
                    ? "bg-[#EDF3EE] border-[#4D6E55] text-[#2F5238]"
                    : "bg-white border-[#E6DDD0] text-[#575047]"
                }`}
              >
                <div className="flex items-center gap-1.5 text-sm font-semibold">
                  <Sparkles className="w-4 h-4" />
                  Solo milestone
                </div>
                <p className="text-[11px] opacity-80 mt-0.5">
                  Personal goal — friends can cheer you on
                </p>
              </button>
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#7A7166] mb-2">
              Categories (helps surface friend overlaps)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {GOAL_CATEGORIES.map((cat) => {
                const selected = tags.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleTag(cat)}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                      selected
                        ? "bg-[#26231F] text-[#FAF7F2] border-[#26231F]"
                        : "bg-white text-[#686056] border-[#E2D8C8] hover:bg-[#F3ECE1]"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Location & Timeframe */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#7A7166] mb-1">
                Location (optional)
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Japan, Local, NYC"
                className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#DFD5C6] text-xs focus:outline-none focus:border-[#C8603C]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#7A7166] mb-1">
                Target timeframe
              </label>
              <input
                type="text"
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
                placeholder="e.g., Autumn 2026"
                className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#DFD5C6] text-xs focus:outline-none focus:border-[#C8603C]"
              />
            </div>
          </div>

          {/* Layer 1 Privacy */}
          <div className="p-4 rounded-2xl bg-white border border-[#EAE1D5] space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#7A7166]">
              {audienceLevel === "public" ? (
                <Globe className="w-3.5 h-3.5" />
              ) : (
                <Lock className="w-3.5 h-3.5" />
              )}
              Who can see this goal?
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "friends", label: "All Friends" },
                  { id: "close_friends", label: "Close Friends" },
                  { id: "custom", label: "Custom People" },
                  { id: "public", label: "Public (Explore)" },
                  { id: "only_me", label: "Only Me" },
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
              <div className="pt-2 flex flex-wrap gap-1.5">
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
            <p className="text-[11px] text-[#8C8377]">
              You can lock individual completion reflections & photos even
              tighter later.
            </p>
          </div>

          {/* Starter Guide Toggle */}
          <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#EDF4EE] border border-[#CFE0D2] cursor-pointer">
            <input
              type="checkbox"
              checked={includeGuide}
              onChange={(e) => setIncludeGuide(e.target.checked)}
              className="mt-0.5 accent-[#4D6E55] w-4 h-4 rounded"
            />
            <div>
              <div className="text-xs font-semibold text-[#284D31]">
                ✨ Auto-generate a Starter Guide & Prep Plan
              </div>
              <p className="text-[11px] text-[#45634C] mt-0.5">
                Recommends a training or prep program, what to prepare, and
                first small steps so you can start right away.
              </p>
            </div>
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-full text-xs font-medium text-[#686056] hover:bg-[#EDE5D9] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!title.trim() || saving}
              className="px-6 py-2.5 rounded-full text-xs font-semibold bg-[#C8603C] text-white hover:bg-[#B25130] disabled:opacity-40 cursor-pointer"
            >
              {saving ? "Saving..." : "Add to Board"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
