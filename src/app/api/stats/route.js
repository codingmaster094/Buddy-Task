import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import ReminderLog from "@/models/ReminderLog";

export async function GET() {
  try {
    await connectDB();

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [todayCount, totalCompleted, logs] = await Promise.all([
      ReminderLog.countDocuments({
        action: "completed",
        triggeredAt: { $gte: startOfToday },
      }),
      ReminderLog.countDocuments({ action: "completed" }),
      ReminderLog.find({ action: "completed" })
        .select("triggeredAt")
        .sort({ triggeredAt: -1 })
        .limit(500)
        .lean(),
    ]);

    // Calculate consecutive-day streak
    const daySet = new Set(
      logs.map((l) => new Date(l.triggeredAt).toISOString().slice(0, 10))
    );
    let streakDays = 0;
    const cursor = new Date();
    while (daySet.has(cursor.toISOString().slice(0, 10))) {
      streakDays += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    return NextResponse.json(
      {
        success: true,
        data: { todayCount, totalCompleted, streakDays },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/stats error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch stats" },
      { status: 500 }
    );
  }
}
