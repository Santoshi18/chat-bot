import mongoose, { Schema, Document } from "mongoose";

export interface IMessage extends Document {
  userId: string;
  text: string;
  sender: "user" | "bot";
  emotion?: string;
  createdAt: Date;
}

const MessageSchema: Schema = new Schema(
  {
    userId: { type: String, required: true },
    text: { type: String, required: true },
    sender: { type: String, enum: ["user", "bot"], required: true },
    emotion: { type: String },
  },
  { timestamps: true }
);

export default mongoose.models.Message || mongoose.model<IMessage>("Message", MessageSchema);
