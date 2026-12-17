import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Task from "@/models/Task";
import "@/models/Category";
import "@/models/Character";
import { createTaskSchema } from "@/lib/validations";
import { verifyApiKey } from "@/lib/auth";

export async function GET(request) {
  const authError = verifyApiKey(request);
  if (authError) return authError;

  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const due = searchParams.get("due");

    const filter = {};
    if (status && ["pending", "triggered", "completed"].includes(status)) {
      filter.status = status;
    }

    if (due === "true") {
      filter.status = "pending";
      filter.remindAt = { $lte: new Date() };
    }

    const tasks = await Task.find(filter)
      .populate({ path: "categoryId", strictPopulate: false })
      .populate({ path: "characterId", strictPopulate: false })
      .sort({ remindAt: 1 })
      .lean();
    return NextResponse.json({ success: true, data: tasks }, { status: 200 });
  } catch (error) {
    console.error("GET /api/tasks error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch tasks" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  const authError = verifyApiKey(request);
  if (authError) return authError;

  try {
    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json(
        { success: false, error: "Invalid JSON payload" },
        { status: 400 }
      );
    }

    const parsed = createTaskSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    await connectDB();

    const task = await Task.create({
      title: parsed.data.title,
      remindAt: parsed.data.intervalMinutes
        ? new Date()
        : new Date(parsed.data.remindAt), // stored as UTC Date
      status: "pending",
      intervalMinutes: parsed.data.intervalMinutes ?? null,
      dailyTarget: parsed.data.dailyTarget ?? 1,
      intervalSeconds: parsed.data.intervalSeconds ?? null,
      daysOfWeek: parsed.data.daysOfWeek ?? [0, 1, 2, 3, 4, 5, 6],
      categoryId: parsed.data.categoryId || null,
      characterId: parsed.data.characterId || null,
    });

    return NextResponse.json({ success: true, data: task }, { status: 201 });
  } catch (error) {
    console.error("POST /api/tasks error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create task" },
      { status: 500 }
    );
  }
}
