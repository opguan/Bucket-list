import { NextRequest, NextResponse } from "next/server";
import { readStore, writeStore } from "@/lib/store";
import { clampUpdateAudience } from "@/lib/privacy";
import { AudienceRule, GoalStatus, GoalUpdate } from "@/lib/types";
import { generateGoalGuide } from "@/lib/guide";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const body = await req.json();
  const store = readStore();
  const goal = store.goals.find((g) => g.id === id);

  if (!goal) {
    return NextResponse.json({ error: "Goal not found" }, { status: 404 });
  }

  const { action, viewerId = "maya" } = body;

  if (action === "join") {
    if (!goal.interestedUserIds.includes(viewerId)) {
      goal.interestedUserIds.push(viewerId);
    }

    // Create or append to a goal-linked chat thread with the goal's author
    let chat = store.chats.find(
      (c) =>
        c.goalId === goal.id &&
        c.participantIds.includes(viewerId) &&
        c.participantIds.includes(goal.authorId)
    );

    const now = new Date().toISOString();
    const customMsg =
      typeof body.message === "string" && body.message.trim()
        ? body.message.trim()
        : `👋 I'm in! Saw "${goal.title}" on your list — would love to do this together if you're still looking for company!`;

    if (!chat) {
      chat = {
        id: `chat_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        goalId: goal.id,
        goalTitle: goal.title,
        participantIds: [viewerId, goal.authorId],
        messages: [
          {
            id: `m_${Date.now()}`,
            senderId: viewerId,
            text: customMsg,
            createdAt: now,
            kind: "nudge",
          },
        ],
        updatedAt: now,
      };
      store.chats.unshift(chat);
    } else {
      chat.messages.push({
        id: `m_${Date.now()}`,
        senderId: viewerId,
        text: customMsg,
        createdAt: now,
        kind: "nudge",
      });
      chat.updatedAt = now;
    }

    writeStore(store);
    return NextResponse.json({ goal, chat });
  }

  if (action === "cheer") {
    const idx = goal.cheersUserIds.indexOf(viewerId);
    if (idx >= 0) {
      goal.cheersUserIds.splice(idx, 1);
    } else {
      goal.cheersUserIds.push(viewerId);
    }
    writeStore(store);
    return NextResponse.json({ goal });
  }

  if (action === "comment") {
    const text = String(body.text || "").trim();
    if (!text) {
      return NextResponse.json({ error: "Comment is empty" }, { status: 400 });
    }
    goal.comments.push({
      id: `c_${Date.now()}`,
      authorId: viewerId,
      text,
      createdAt: new Date().toISOString(),
    });
    writeStore(store);
    return NextResponse.json({ goal });
  }

  if (action === "update_meta") {
    if (body.status) {
      goal.status = body.status as GoalStatus;
      if (goal.status === "achieved" && !goal.achievedAt) {
        goal.achievedAt = new Date().toISOString();
      }
    }
    if (body.audience) {
      goal.audience = body.audience as AudienceRule;
      // Re-clamp existing updates so none become looser than the goal
      goal.updates = goal.updates.map((u) => ({
        ...u,
        audience: clampUpdateAudience(goal.audience, u.audience),
      }));
    }
    if (body.board) goal.board = body.board;
    if (body.intent) goal.intent = body.intent;
    writeStore(store);
    return NextResponse.json({ goal });
  }

  if (action === "add_update") {
    const reflection = String(body.reflection || "").trim();
    if (!reflection) {
      return NextResponse.json(
        { error: "Reflection text is required" },
        { status: 400 }
      );
    }
    const kind =
      body.kind === "progress_note" ? "progress_note" : "milestone_achieved";
    const photos: string[] = Array.isArray(body.photos) ? body.photos : [];
    const requestedAudience: AudienceRule = body.audience || goal.audience;
    const clampedAudience = clampUpdateAudience(
      goal.audience,
      requestedAudience
    );

    const coIds: string[] = Array.isArray(body.coCompletedUserIds)
      ? body.coCompletedUserIds.filter((uid: string) => uid !== viewerId)
      : [];

    const update: GoalUpdate = {
      id: `u_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      goalId: goal.id,
      authorId: viewerId,
      kind,
      reflection,
      photos,
      audience: clampedAudience,
      coCompletedWith: coIds.map((userId) => ({ userId, status: "pending" })),
      reactions: [],
      createdAt: new Date().toISOString(),
    };

    goal.updates.unshift(update);
    if (kind === "milestone_achieved") {
      goal.status = "achieved";
      goal.achievedAt = update.createdAt;
    } else if (goal.status === "dreaming") {
      goal.status = "in_progress";
    }

    writeStore(store);
    return NextResponse.json({ goal, update });
  }

  if (action === "react_update") {
    const { updateId, emoji } = body as {
      updateId: string;
      emoji: "🎉" | "💛" | "🙌";
    };
    const update = goal.updates.find((u) => u.id === updateId);
    if (!update) {
      return NextResponse.json({ error: "Update not found" }, { status: 404 });
    }
    let group = update.reactions.find((r) => r.emoji === emoji);
    if (!group) {
      group = { emoji, userIds: [] };
      update.reactions.push(group);
    }
    const idx = group.userIds.indexOf(viewerId);
    if (idx >= 0) {
      group.userIds.splice(idx, 1);
    } else {
      group.userIds.push(viewerId);
    }
    writeStore(store);
    return NextResponse.json({ goal });
  }

  if (action === "respond_co_completion") {
    const { updateId, decision } = body as {
      updateId: string;
      decision: "approved" | "declined";
    };
    const update = goal.updates.find((u) => u.id === updateId);
    if (!update) {
      return NextResponse.json({ error: "Update not found" }, { status: 404 });
    }
    const tag = update.coCompletedWith.find((c) => c.userId === viewerId);
    if (!tag) {
      return NextResponse.json(
        { error: "No co-completion invite found for viewer" },
        { status: 404 }
      );
    }
    tag.status = decision;
    writeStore(store);
    return NextResponse.json({ goal });
  }

  if (action === "generate_guide") {
    goal.guide = generateGoalGuide(goal);
    writeStore(store);
    return NextResponse.json({ goal });
  }

  if (action === "toggle_guide_step") {
    if (!goal.guide) {
      goal.guide = generateGoalGuide(goal);
    }
    const step = goal.guide.steps.find((s) => s.id === body.stepId);
    if (!step) {
      return NextResponse.json({ error: "Step not found" }, { status: 404 });
    }
    step.done = !step.done;
    if (goal.status === "dreaming" && goal.guide.steps.some((s) => s.done)) {
      goal.status = "in_progress";
    }
    writeStore(store);
    return NextResponse.json({ goal });
  }

  if (action === "add_guide_step") {
    if (!goal.guide) {
      goal.guide = generateGoalGuide(goal);
    }
    const title = String(body.title || "").trim();
    const detail = String(body.detail || "").trim();
    if (!title) {
      return NextResponse.json({ error: "Step title is required" }, { status: 400 });
    }
    goal.guide.steps.push({
      id: `step_${Date.now()}`,
      title,
      detail: detail || "Custom step added to your roadmap.",
      done: false,
    });
    writeStore(store);
    return NextResponse.json({ goal });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
