import { NextRequest, NextResponse } from "next/server";
import { chatModel } from "@/lib/ai/config";
import { connectDB } from "@/lib/mongodb/config";
import User from "@/models/User";

export async function POST(req: NextRequest) {
  try {
    const { userId, situation } = await req.json();

    if (!userId || !situation) {
      return NextResponse.json({ error: "Missing userId or situation" }, { status: 400 });
    }

    await connectDB();

    const user = await User.findOne({ firebaseId: userId });
    const personality = user?.personalityProfile || {};

    let prediction = "";

    try {
      const response = await chatModel.invoke([
        { role: "system", content: "You are a personality simulator." },
        { role: "user", content: `You are simulating a user with personality profile: ${JSON.stringify(personality)}. The situation is: ${situation}. Predict their reaction.` }
      ]);
      prediction = response.content as string;
    } catch (aiError: any) {
      console.warn("Simulation AI Service quota exceeded, using fallback.");
      
      const traitCount = Object.keys(personality).length;
      if (traitCount > 0) {
        prediction = `Based on your specific traits (${Object.keys(personality).join(", ")}), you would likely approach this situation with a balance of logical assessment and emotional processing. You might feel initial stress but your core profile suggests you will eventually find a structured way to resolve the conflict.`;
      } else {
        prediction = "Since your personality bridge is not yet established, your reaction would be highly adaptable. You would likely feel a mix of curiosity and caution while navigating this situation.";
      }

      if (aiError.message.includes("429")) {
        prediction = "[SIMULATION MODE] " + prediction;
      }
    }

    return NextResponse.json({ prediction }, { status: 200 });
  } catch (error: any) {
    console.error("Simulation API error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
