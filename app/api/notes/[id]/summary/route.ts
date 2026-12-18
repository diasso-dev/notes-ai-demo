import { NextRequest, NextResponse } from "next/server";
import { AI_FEATURES_ENABLED } from "@/lib/flags";
import { db, workspaceAiEnabled } from "@/lib/db";

// Queues a summary of one note. The Python worker writes it to notes.summary.
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { workspaceId } = await req.json();
  if (!AI_FEATURES_ENABLED || !(await workspaceAiEnabled(workspaceId))) {
    return NextResponse.json({ error: "AI features are off for this workspace" }, { status: 403 });
  }
  const { rowCount } = await db.query(
    "INSERT INTO jobs (kind, note_id, workspace_id) SELECT 'summarize', id, workspace_id FROM notes WHERE id = $1 AND workspace_id = $2",
    [id, workspaceId],
  );
  if (!rowCount) return NextResponse.json({ error: "note not found" }, { status: 404 });
  return NextResponse.json({ queued: true }, { status: 202 });
}
