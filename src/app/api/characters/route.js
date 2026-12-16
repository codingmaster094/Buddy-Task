import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Character from "@/models/Character";

const DEFAULT_CHARACTERS = [
  { name: "Doraemon", slug: "doraemon", avatar: "/avatars/doraemon.jpg", videoFile: "/clips/doraemon/water.mp4" },
  { name: "Courage", slug: "courage", avatar: "/avatars/courage.jpg", videoFile: "/clips/courage/water.mp4" },
  { name: "Nobita", slug: "nobita", avatar: "/avatars/nobita.jpg", videoFile: "/clips/nobita/water.mp4" },
  { name: "Shinchan", slug: "shinchan", avatar: "/avatars/shinchan.webp", videoFile: "/clips/shinchan/water.mp4" },
  { name: "Tom", slug: "tom", avatar: "/avatars/tom.jpg", videoFile: "/clips/tom/water.mp4" },
  { name: "Jerry", slug: "jerry", avatar: "/avatars/jerry.jpg", videoFile: "/clips/jerry/water.mp4" },
];

export async function GET() {
  try {
    await connectDB();

    // Remove any unimplemented placeholder characters
    await Character.deleteMany({
      slug: { $nin: DEFAULT_CHARACTERS.map((c) => c.slug) },
    });

    for (const ch of DEFAULT_CHARACTERS) {
      await Character.updateOne(
        { slug: ch.slug },
        { $set: { name: ch.name, avatar: ch.avatar, videoFile: ch.videoFile } },
        { upsert: true }
      );
    }

    const characters = await Character.find().sort({ createdAt: 1 }).lean();
    return NextResponse.json({ success: true, data: characters }, { status: 200 });
  } catch (error) {
    console.error("GET /api/characters error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch characters" },
      { status: 500 }
    );
  }
}
