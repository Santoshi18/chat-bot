import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  firebaseId: string;
  email: string;
  displayName?: string;
  personalityProfile?: Record<string, number> | null;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema: Schema = new Schema(
  {
    firebaseId: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    displayName: { type: String },
    personalityProfile: { type: Schema.Types.Mixed, default: null },
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
