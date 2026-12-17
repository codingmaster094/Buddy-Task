import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Task from "@/models/Task";
import ReminderLog from "@/models/ReminderLog";
import { respondTaskSchema } from "@/lib/validations";
import { verifyApiKey } from "@/lib/auth";

export async function POST(request, context) {
  const authError = verifyApiKey(request);
  if (authError) return authError;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: "Invalid task ID" },
        { status: 400 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json(
        { success: false, error: "Invalid JSON payload" },
        { status: 400 }
      );
    }

    const parsed = respondTaskSchema.safeParse(body);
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

    const task = await Task.findById(id);
    if (!task) {
      return NextResponse.json(
        { success: false, error: "Task not found" },
        { status: 404 }
      );
    }

    const { action } = parsed.data;
    const now = new Date();
    let logAction = "dismissed";

    if (action === "done") {
      // Schedule next occurrence: intervalSeconds > intervalMinutes > +24h
      const delayMs = task.intervalSeconds
        ? task.intervalSeconds * 1000
        : task.intervalMinutes
        ? task.intervalMinutes * 60 * 1000
        : 24 * 60 * 60 * 1000;
      task.remindAt = new Date(now.getTime() + delayMs);
      const todayStr = now.toISOString().slice(0, 10);
      task.todayCount = task.lastCountDate === todayStr ? (task.todayCount || 0) + 1 : 1;
      task.lastCountDate = todayStr;
      if (task.dailyTarget > 1 && task.todayCount >= task.dailyTarget) {
        task.status = "completed";
      } else {
        task.status = "pending";
      }
      logAction = "completed";
    } else if (action === "snoozed") {
      // Snooze for 5 minutes from now in UTC
      const snoozeTime = new Date(now.getTime() + 5 * 60 * 1000);
      task.remindAt = snoozeTime;
      task.status = "pending";
      logAction = "snoozed";
    } else {
      task.status = "completed";
      logAction = "dismissed";
    }

    await task.save();

    await ReminderLog.create({
      taskId: task._id,
      triggeredAt: now,
      action: logAction,
    });

    return NextResponse.json(
      { success: true, data: task },
      { status: 200 }
    );
  } catch (error) {
    console.error("POST /api/tasks/[id]/respond error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to respond to task" },
      { status: 500 }
    );
  }
}
