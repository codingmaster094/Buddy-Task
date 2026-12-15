import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Category from "@/models/Category";

const DEFAULT_CATEGORIES = [
  {
    name: "Water Drinking",
    slug: "water-drinking",
    videoFile: "/clips/clip1-drink.webm",
    doneLabel: "Pee liya",
    snoozeLabel: "Baad me",
  },
  {
    name: "Lunch Break",
    slug: "lunch-break",
    videoFile: "/clips/lunch-intro.webm",
    doneLabel: "Kha liya",
    snoozeLabel: "Baad me",
  },
  {
    name: "Tea Break",
    slug: "tea-break",
    videoFile: "/clips/tea-intro.webm",
    doneLabel: "Pee liya",
    snoozeLabel: "Baad me",
  },
  {
    name: "Rest Time",
    slug: "rest-time",
    videoFile: "/clips/rest-intro.webm",
    doneLabel: "Ho gaya",
    snoozeLabel: "Baad me",
  },
];

export async function GET() {
  try {
    await connectDB();

    const count = await Category.countDocuments();
    if (count === 0) {
      await Category.insertMany(DEFAULT_CATEGORIES);
    }

    const categories = await Category.find().sort({ createdAt: 1 }).lean();
    return NextResponse.json({ success: true, data: categories }, { status: 200 });
  } catch (error) {
    console.error("GET /api/categories error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}
