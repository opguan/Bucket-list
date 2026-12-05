"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Circle,
  Compass,
  ListChecks,
  Plus,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { VisibleGoal } from "@/lib/types";

interface GoalGuideModalProps {
  goal: VisibleGoal | null;
  viewerId: string;
  onClose: () => void;
  onGenerateGuide: (goalId: string) => Promise<void>;
  onToggleStep: (goalId: string, stepId: string) => Promise<void>;
  onAddStep: (goalId: string, title: string) => Promise<void>;
  onJoinGoal: (goal: VisibleGoal) => void;
}

export function GoalGuideModal({
  goal,
  viewerId,
  onClose,
  onGenerateGuide,
  onToggleStep,
  onAddStep,
  onJoinGoal,
}: GoalGuideModalProps) {
  const [newStepTitle, setNewStepTitle] = useState("");
  const [busy, setBusy] = useState(false);

  if (!goal) return null;

  const isOwner = goal.authorId === viewerId;
  const guide = goal.guide;
  const completedCount = guide?.steps.filter((s) => s.done).length ?? 0;
  const totalCount = guide?.steps.length ?? 0;
  const progressPct =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleGenerate = async () => {
    setBusy(true);
    try {
      await onGenerateGuide(goal.id);
    } finally {
      setBusy(false);
    }
  };

  const handleAddStep = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStepTitle.trim() || busy) return;
    setBusy(true);
    try {
      await onAddStep(goal.id, newStepTitle.trim());
      setNewStepTitle("");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#26231F]/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#FAF7F2] w-full max-w-lg rounded-3xl border border-[#E6DDD0] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-5 bg-gradient-to-br from-[#26231F] via-[#3A312A] to-[#4E3A2F] text-[#FAF7F2] flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-[#F2C9A0]">
              <Compass className="w-3.5 h-3.5" />
              Starter Guide & Prep Plan
            </span>
            <h2 className="font-serif-editorial text-2xl mt-1 leading-snug">
              {goal.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-white/70 hover:bg-white/15 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1">
          {!guide ? (
            <div className="bg-white rounded-2xl border border-[#EAE1D5] p-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#FCECE6] text-[#C8603C] flex items-center justify-center mx-auto">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-serif-editorial text-xl text-[#26231F]">
                Build a starter roadmap for this goal
              </h3>
              <p className="text-xs text-[#686056] leading-relaxed max-w-sm mx-auto">
                Get a tailored training or prep program, a checklist of what to
                prepare, and small first steps so you can actually start this
                week.
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={handleGenerate}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#C8603C] text-white text-xs font-semibold hover:bg-[#B25130] disabled:opacity-50 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {busy ? "Building your guide..." : "Generate Starter Guide"}
              </button>
            </div>
          ) : (
            <>
              {/* Recommended Program */}
              <div className="bg-white rounded-2xl border border-[#EAE1D5] p-4 space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#9A4E31]">
                  <Sparkles className="w-3.5 h-3.5" />
                  Recommended Approach
                </div>
                <h3 className="font-serif-editorial text-lg text-[#26231F]">
                  {guide.programTitle}
                </h3>
                <p className="text-xs text-[#575047] leading-relaxed">
                  {guide.programSummary}
                </p>
              </div>

              {/* What to Prepare */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#7A7166]">
                  What to prepare
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {guide.prepItems.map((item, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1.5 rounded-xl bg-white border border-[#E6DDD0] text-xs text-[#3D3730]"
                    >
                      • {item}
                    </span>
                  ))}
                </div>
              </div>

              {/* Interactive Step-by-Step Checklist */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#7A7166]">
                    <ListChecks className="w-3.5 h-3.5" />
                    Step-by-Step Roadmap
                  </h4>
                  <span className="text-xs font-semibold text-[#2F593A]">
                    {completedCount}/{totalCount} done ({progressPct}%)
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="h-2 rounded-full bg-[#EAE1D5] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#4D6E55] transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                <div className="space-y-2">
                  {guide.steps.map((step) => (
                    <button
                      key={step.id}
                      type="button"
                      disabled={!isOwner}
                      onClick={() => isOwner && onToggleStep(goal.id, step.id)}
                      className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-start gap-3 ${
                        step.done
                          ? "bg-[#EDF4EE] border-[#CFE0D2]"
                          : "bg-white border-[#EAE1D5] hover:border-[#D6C9B6]"
                      } ${isOwner ? "cursor-pointer" : "cursor-default"}`}
                    >
                      {step.done ? (
                        <CheckCircle2 className="w-5 h-5 text-[#4D6E55] shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-5 h-5 text-[#B9AEA0] shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div
                          className={`text-sm font-semibold ${
                            step.done
                              ? "line-through text-[#4D6E55]"
                              : "text-[#26231F]"
                          }`}
                        >
                          {step.title}
                        </div>
                        <p className="text-xs text-[#686056] mt-0.5 leading-relaxed">
                          {step.detail}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Add Custom Step (Owner only) */}
                {isOwner && (
                  <form onSubmit={handleAddStep} className="flex gap-2 pt-1">
                    <input
                      type="text"
                      value={newStepTitle}
                      onChange={(e) => setNewStepTitle(e.target.value)}
                      placeholder="Add your own milestone or prep step..."
                      className="flex-1 px-3.5 py-2 rounded-full bg-white border border-[#DFD5C6] text-xs focus:outline-none focus:border-[#C8603C]"
                    />
                    <button
                      type="submit"
                      disabled={!newStepTitle.trim() || busy}
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-[#26231F] text-white text-xs font-semibold hover:bg-[#3A352E] disabled:opacity-40 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add
                    </button>
                  </form>
                )}
              </div>

              {/* Social Accountability Tip */}
              <div className="rounded-2xl bg-[#FCECE6] border border-[#F0D1C4] p-4 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#9A4021]">
                  <Users className="w-4 h-4" />
                  Better with a friend
                </div>
                <p className="text-xs text-[#6F331E] leading-relaxed">
                  {guide.socialTip}
                </p>
                {!isOwner &&
                  viewerId !== "public_visitor" &&
                  goal.intent === "looking_for_company" && (
                    <button
                      type="button"
                      onClick={() => {
                        onJoinGoal(goal);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#C8603C] text-white text-xs font-semibold hover:bg-[#B25130] cursor-pointer"
                    >
                      <Users className="w-3.5 h-3.5" />
                      I&apos;m in! Let&apos;s start Step 1 together
                    </button>
                  )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
