import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb/config";
import User from "@/models/User";
import Message from "@/models/Message";
import { chatModel } from "@/lib/ai/config";
import { Pinecone } from "@pinecone-database/pinecone";
import { OpenAIEmbeddings } from "@langchain/openai";
import { PineconeStore } from "@langchain/pinecone";

export async function POST(req: NextRequest) {
  try {
    const { text, userId } = await req.json();
    console.log(`POST /api/chat received from user ${userId}: ${text}`);

    await connectDB();

    // 0. Save User Message to MongoDB
    const userMessage = new Message({
      userId,
      text,
      sender: "user",
    });
    await userMessage.save();

    // 1. Get User Personality
    const user = await User.findOne({ firebaseId: userId });
    const personality = user?.personalityProfile || {};

    // 2. Memory Retrieval (Optional/Pinecone)
    let context = "";
    const isPineconeActive = process.env.PINECONE_API_KEY && process.env.PINECONE_INDEX_NAME;
    
    if (isPineconeActive) {
      try {
        const pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY! });
        const index = pc.Index(process.env.PINECONE_INDEX_NAME!);
        const vectorStore = await PineconeStore.fromExistingIndex(
          new OpenAIEmbeddings({ openAIApiKey: process.env.OPENAI_API_KEY }),
          { pineconeIndex: index, filter: { userId } }
        );
        const relevantDocs = await vectorStore.similaritySearch(text, 2);
        context = relevantDocs.map((d: any) => d.pageContent).join("\n");
      } catch (err) {
        console.warn("Pinecone memory failed:", err);
      }
    }

    // 3. AI Generation with Fallback for Quota
    let aiReply = "";
    let detectedEmotion = "Neutral";
    let responseMode = "ai";

    const systemPrompt = `You are a mental health assistant. You are talking to a user with the following personality profile: ${JSON.stringify(personality)}. 
    Past context: ${context}.
    Safety Note: Remind the user you are not a doctor if they show signs of severe distress. Answer empathetically and logically.`;

    try {
      const response = await chatModel.invoke([
        { role: "system", content: systemPrompt },
        { role: "user", content: text },
      ]);
      aiReply = response.content as string;

      const emotionResponse = await chatModel.invoke([
        { role: "system", content: "You are an emotion detector. Respond with only ONE word: Joy, Sadness, Anger, Fear, or Neutral." },
        { role: "user", content: text },
      ]);
      detectedEmotion = (emotionResponse.content as string).trim();
    } catch (aiError: any) {
      console.warn("AI Service unavailable or quota exceeded, using fallback mode.");
      responseMode = "simulation";
      
      const lowerText = text.toLowerCase();
      if (lowerText.includes("sad") || lowerText.includes("lonely") || lowerText.includes("cry")) {
        aiReply = "I'm really sorry you're feeling this way. It sounds like you're going through a tough time. I want you to know that I'm here for you and it's okay to feel sad.";
        detectedEmotion = "Sadness";
      } else if (lowerText.includes("angry") || lowerText.includes("mad") || lowerText.includes("hate")) {
        aiReply = "It sounds like you're feeling frustrated right now. It can be really hard to deal with those intense emotions. Let's take a deep breath together.";
        detectedEmotion = "Anger";
      } else if (lowerText.includes("anxious") || lowerText.includes("scared") || lowerText.includes("worry")) {
        aiReply = "I can hear that you're feeling a bit overwhelmed. It's completely normal to feel this way sometimes. Let's try to focus on one small thing at a time.";
        detectedEmotion = "Fear";
      } else {
        aiReply = "Thank you for sharing that with me. I'm listening. Can you tell me more about how that makes you feel?";
        detectedEmotion = "Neutral";
      }

      if (aiError.message.includes("429")) {
        aiReply = "[SIMULATION MODE] " + aiReply;
      }
    }

    // 4. Save Bot Response to MongoDB
    const botMessage = new Message({
      userId,
      text: aiReply,
      sender: "bot",
      emotion: detectedEmotion,
    });
    await botMessage.save();

    return NextResponse.json({ 
      reply: aiReply, 
      emotion: detectedEmotion,
      mode: responseMode 
    });

  } catch (error: any) {
    console.error("Chat API error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId");

  try {
    await connectDB();
    const messages = await Message.find({ userId }).sort({ createdAt: 1 });
    // Map _id to id for React keys
    const formattedMessages = messages.map(m => ({
      id: m._id.toString(),
      text: m.text,
      sender: m.sender,
      emotion: m.emotion,
      createdAt: m.createdAt
    }));
    return NextResponse.json({ messages: formattedMessages });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
