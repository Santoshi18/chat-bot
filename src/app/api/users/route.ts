import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb/config";
import User from "@/models/User";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const { firebaseId, email, displayName } = await req.json();

    let user = await User.findOne({ firebaseId });

    if (!user) {
      user = await User.create({
        firebaseId,
        email,
        displayName,
      });
    }

    return NextResponse.json({ user }, { status: 201 });
  } catch (error: unknown) {
    console.error("MongoDB User creation error details:", error);
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    console.log("GET /api/users request received");
    await connectDB();
    const firebaseId = req.nextUrl.searchParams.get("firebaseId");
    console.log("Searching for user with firebaseId:", firebaseId);

    if (!firebaseId) {
      return NextResponse.json({ error: "Missing firebaseId" }, { status: 400 });
    }

    const user = await User.findOne({ firebaseId });
    console.log("User found:", user ? "Yes" : "No");

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ user }, { status: 200 });
  } catch (error: unknown) {
    console.error("GET /api/users error:", error);
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await connectDB();
    const { firebaseId, personalityProfile } = await req.json();

    const user = await User.findOneAndUpdate(
      { firebaseId },
      { personalityProfile },
      { new: true }
    );

    return NextResponse.json({ user }, { status: 200 });
  } catch (error: unknown) {
    console.error("MongoDB User PATCH error details:", error);
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
