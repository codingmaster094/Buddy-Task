import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Settings from "@/models/Settings";

export async function GET() {
  try {
    await connectDB();
    let settings = await Settings.findOne({ key: "default" }).lean();
    if (!settings) {
      settings = await Settings.create({ key: "default" });
    }
    return NextResponse.json({ success: true, data: settings }, { status: 200 });
  } catch (error) {
    console.error("GET /api/settings error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch settings" },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json(
        { success: false, error: "Invalid JSON payload" },
        { status: 400 }
      );
    }

    await connectDB();
    const updated = await Settings.findOneAndUpdate(
      { key: "default" },
      {
        quietHoursEnabled: Boolean(body.quietHoursEnabled),
        quietStart: body.quietStart || "22:00",
        quietEnd: body.quietEnd || "07:00",
        ...(body.popupSize ? { popupSize: body.popupSize } : {}),
        ...(body.popupPosition ? { popupPosition: body.popupPosition } : {}),
        ...(body.popupFontColor ? { popupFontColor: body.popupFontColor } : {}),
        ...(body.popupFontFamily ? { popupFontFamily: body.popupFontFamily } : {}),
      },
      { new: true, upsert: true }
    ).lean();

    return NextResponse.json({ success: true, data: updated }, { status: 200 });
  } catch (error) {
    console.error("PUT /api/settings error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update settings" },
      { status: 500 }
    );
  }
}
