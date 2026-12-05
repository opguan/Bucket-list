import { NextRequest, NextResponse } from "next/server";
import { readStore, writeStore } from "@/lib/store";
import { AudienceRule, Goal, GoalBoard, GoalIntent } from "@/lib/types";
import { generateGoalGuide } from "@/lib/guide";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const {
    authorId = "maya",
    title,
    note = "",
    board = "2026",
    intent = "looking_for_company",
    tags = [],
    location = "",
    timeframe = "",
    audience = { level: "friends" },
    savedFromGoalId,
    includeGuide = true,
  } = body as {
    authorId?: string;
    title: string;
    note?: string;
    board?: GoalBoard;
    intent?: GoalIntent;
    tags?: string[];
    location?: string;
    timeframe?: string;
    audience?: AudienceRule;
    savedFromGoalId?: string;
    includeGuide?: boolean;
  };

  if (!title || !title.trim()) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }

  const store = readStore();
  const cleanTags = tags.length > 0 ? tags : ["Home & Life"];
  const newGoal: Goal = {
    id: `g_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    authorId,
    title: title.trim(),
    note: note.trim(),
    board,
    intent,
    status: "dreaming",
    tags: cleanTags,
    location: location.trim() || undefined,
    timeframe: timeframe.trim() || (board === "2026" ? "2026" : "Someday"),
    audience,
    interestedUserIds: [],
    cheersUserIds: [],
    updates: [],
    comments: [],
    guide: includeGuide
      ? generateGoalGuide({
          title: title.trim(),
          note: note.trim(),
          tags: cleanTags,
          location: location.trim() || undefined,
          timeframe: timeframe.trim() || undefined,
        })
      : undefined,
    createdAt: new Date().toISOString(),
    savedFromGoalId,
  };

  store.goals.unshift(newGoal);
  writeStore(store);

  return NextResponse.json({ goal: newGoal }, { status: 201 });
}
