import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { langfuse } from "@/lib/tracing";

// Thumbs up / down on an AI answer or summary.
export async function POST(req: NextRequest) {
  const { workspaceId, userId, target, rating, comment, traceId } = await req.json();
  if (rating !== 1 && rating !== -1) {
    return NextResponse.json({ error: "rating must be 1 or -1" }, { status: 400 });
  }
  if (target !== "ask" && target !== "summary") {
    return NextResponse.json({ error: "target must be ask or summary" }, { status: 400 });
  }

  await db.query(
    "INSERT INTO ai_feedback (workspace_id, user_id, target, rating, comment) VALUES ($1, $2, $3, $4, $5)",
    [workspaceId, userId, target, rating, comment ?? null],
  );

  // With tracing on, the rating is also attached to the Langfuse trace.
  if (langfuse && traceId) {
    langfuse.score({ traceId, name: "user-feedback", value: rating, comment });
  }
  return NextResponse.json({ ok: true });
}
